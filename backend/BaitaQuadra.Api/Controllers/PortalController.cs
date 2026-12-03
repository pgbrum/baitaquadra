using System.Globalization;
using System.Security.Claims;
using BaitaQuadra.Api.Data;
using BaitaQuadra.Api.Dtos;
using BaitaQuadra.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BaitaQuadra.Api.Controllers;

/// <summary>
/// Portal do cliente: horários das quadras (sem expor quem reservou), reservas próprias e saldo.
/// Só aceita usuários com papel "cliente"; o cliente vem do token, nunca da requisição.
/// </summary>
[ApiController]
[Route("api/portal")]
[Authorize(Policy = Politicas.Cliente)]
public class PortalController(AppDbContext db, IConfiguration config) : ControllerBase
{
    private static readonly CultureInfo PtBr = new("pt-BR");
    private int Abertura => config.GetValue("Funcionamento:Abertura", 8);
    private int Fechamento => config.GetValue("Funcionamento:Fechamento", 22);

    /// <summary>Quadras e a situação de cada horário do dia: livre, ocupada, manutencao, passado ou minha.</summary>
    [HttpGet("agenda")]
    public async Task<ActionResult<PortalAgendaDto>> Agenda([FromQuery] DateOnly? data)
    {
        var clienteId = await ClienteLogado();
        if (clienteId is null) return Forbid();

        var dia = data ?? DateOnly.FromDateTime(DateTime.Today);
        var ini = dia.ToDateTime(TimeOnly.MinValue);
        var fim = ini.AddDays(1);
        var agora = DateTime.Now;
        var horas = Enumerable.Range(Abertura, Math.Max(Fechamento - Abertura, 1)).ToList();

        var quadras = await db.Quadras.AsNoTracking().OrderBy(q => q.Nome).ToListAsync();
        // Só o necessário para saber se o horário está tomado (sem nomes)
        var reservas = await db.Reservas.AsNoTracking()
            .Where(r => r.Inicio < fim && r.Fim > ini && r.Status != StatusReserva.Cancelado)
            .Select(r => new { r.QuadraId, r.ClienteId, r.Inicio, r.Fim })
            .ToListAsync();

        var lista = quadras.Select(q => new PortalQuadraDto(
            q.Id, q.Nome, q.Tipo, q.Esporte, q.Iluminacao, q.Dimensoes, q.ValorHora, q.Status,
            horas.Select(h =>
            {
                var slotIni = ini.AddHours(h);
                var slotFim = slotIni.AddHours(1);
                var ocupante = reservas.FirstOrDefault(r => r.QuadraId == q.Id && r.Inicio < slotFim && r.Fim > slotIni);
                var situacao =
                    q.Status == StatusQuadra.Manutencao ? "manutencao" :
                    ocupante is not null && ocupante.ClienteId == clienteId ? "minha" :
                    ocupante is not null ? "ocupada" :
                    slotIni <= agora ? "passado" :
                    "livre";
                return new PortalHorarioDto($"{h:00}:00", situacao);
            }).ToList())).ToList();

        return new PortalAgendaDto(dia, horas.Select(h => $"{h:00}:00").ToList(), lista);
    }

    /// <summary>Reserva um horário livre pagando com o saldo da conta.</summary>
    [HttpPost("reservas")]
    public async Task<ActionResult<PortalReservaDto>> Reservar(PortalReservaInput input)
    {
        var clienteId = await ClienteLogado();
        if (clienteId is null) return Forbid();

        var inicio = new DateTime(input.Inicio.Year, input.Inicio.Month, input.Inicio.Day, input.Inicio.Hour, 0, 0);
        var fim = inicio.AddHours(input.Horas);
        if (inicio <= DateTime.Now) return Erro("inicio", "Escolha um horário futuro.");
        if (inicio.Hour < Abertura || fim > inicio.Date.AddHours(Fechamento))
            return Erro("inicio", $"A arena funciona das {Abertura:00}:00 às {Fechamento:00}:00.");

        var quadra = await db.Quadras.FindAsync(input.QuadraId);
        if (quadra is null) return Erro("quadraId", "Quadra não encontrada.");
        if (quadra.Status == StatusQuadra.Manutencao) return Erro("quadraId", "A quadra está em manutenção.");

        var conflito = await db.Reservas.AnyAsync(x =>
            x.QuadraId == quadra.Id && x.Status != StatusReserva.Cancelado && x.Inicio < fim && x.Fim > inicio);
        if (conflito) return Conflict(new ProblemDetails { Title = "Esse horário acabou de ser reservado. Escolha outro.", Status = 409 });

        var cliente = await db.Clientes.FindAsync(clienteId);
        if (cliente is null) return Forbid();
        var valor = Math.Round(quadra.ValorHora * input.Horas, 2);
        if (cliente.Saldo < valor)
            return Erro("saldo", $"Saldo insuficiente: a reserva custa {valor.ToString("C", PtBr)} e seu saldo é {cliente.Saldo.ToString("C", PtBr)}. Adicione saldo para continuar.");

        var reserva = new Reserva
        {
            QuadraId = quadra.Id, ClienteId = cliente.Id, Tipo = TipoReserva.Locacao,
            Inicio = inicio, Fim = fim, Valor = valor, Pago = true, Descricao = "Reservado pelo portal do cliente",
        };
        cliente.Saldo -= valor;
        db.Reservas.Add(reserva);
        if (valor > 0)
            db.SaldoMovimentos.Add(new SaldoMovimento { ClienteId = cliente.Id, Valor = -valor, Descricao = $"Reserva {quadra.Nome} • {inicio:dd/MM HH:mm}" });
        await db.SaveChangesAsync();

        reserva.Quadra = quadra;
        return ToDto(reserva);
    }

    /// <summary>Reservas do cliente: próximas primeiro, depois as últimas 10 passadas/canceladas.</summary>
    [HttpGet("reservas")]
    public async Task<ActionResult<IEnumerable<PortalReservaDto>>> MinhasReservas()
    {
        var clienteId = await ClienteLogado();
        if (clienteId is null) return Forbid();
        var agora = DateTime.Now;
        var todas = await db.Reservas.AsNoTracking().Include(r => r.Quadra)
            .Where(r => r.ClienteId == clienteId)
            .OrderByDescending(r => r.Inicio).Take(50).ToListAsync();
        var proximas = todas.Where(r => r.Fim > agora && r.Status != StatusReserva.Cancelado).OrderBy(r => r.Inicio);
        var anteriores = todas.Except(proximas).Take(10);
        return Ok(proximas.Concat(anteriores).Select(ToDto));
    }

    /// <summary>Cancela uma reserva futura do próprio cliente e devolve o valor ao saldo.</summary>
    [HttpPost("reservas/{id:guid}/cancelar")]
    public async Task<ActionResult<PortalReservaDto>> Cancelar(Guid id)
    {
        var clienteId = await ClienteLogado();
        if (clienteId is null) return Forbid();
        var r = await db.Reservas.Include(x => x.Quadra).FirstOrDefaultAsync(x => x.Id == id && x.ClienteId == clienteId);
        if (r is null) return NotFound();
        if (!PodeCancelar(r)) return Erro("id", "Só é possível cancelar reservas que ainda não começaram.");

        r.Status = StatusReserva.Cancelado;
        if (r.Pago && r.Valor > 0 && await db.Clientes.FindAsync(clienteId) is { } cliente)
        {
            cliente.Saldo += r.Valor;
            db.SaldoMovimentos.Add(new SaldoMovimento { ClienteId = cliente.Id, Valor = r.Valor, Descricao = $"Estorno {r.Quadra?.Nome} • {r.Inicio:dd/MM HH:mm}" });
        }
        await db.SaveChangesAsync();
        return ToDto(r);
    }

    /// <summary>Saldo atual e extrato.</summary>
    [HttpGet("saldo")]
    public async Task<ActionResult<PortalSaldoDto>> Saldo()
    {
        var u = await UsuarioLogado();
        if (u?.Cliente is null) return Forbid();
        var movimentos = await db.SaldoMovimentos.AsNoTracking()
            .Where(m => m.ClienteId == u.Cliente.Id)
            .OrderByDescending(m => m.CriadoEm).Take(30)
            .Select(m => new SaldoMovimentoDto(m.Id, m.Valor, m.Descricao, m.CriadoEm))
            .ToListAsync();
        return new PortalSaldoDto(u.Cliente.Nome, u.Email, u.Cliente.Contato, u.Cliente.Saldo, movimentos);
    }

    /// <summary>Adiciona saldo à conta. Não há gateway de pagamento: o valor é creditado direto.</summary>
    [HttpPost("saldo")]
    public async Task<ActionResult<PortalSaldoDto>> Recarregar(RecargaInput input)
    {
        var clienteId = await ClienteLogado();
        if (clienteId is null || await db.Clientes.FindAsync(clienteId) is not { } cliente) return Forbid();
        var valor = Math.Round(input.Valor, 2);
        cliente.Saldo += valor;
        db.SaldoMovimentos.Add(new SaldoMovimento { ClienteId = cliente.Id, Valor = valor, Descricao = "Recarga de saldo" });
        await db.SaveChangesAsync();
        return await Saldo();
    }

    private static bool PodeCancelar(Reserva r) => r.Status != StatusReserva.Cancelado && r.Inicio > DateTime.Now;

    private static PortalReservaDto ToDto(Reserva r) => new(
        r.Id, r.QuadraId, r.Quadra?.Nome ?? "Quadra", r.Inicio, r.Fim, $"{r.Inicio:HH:mm} - {r.Fim:HH:mm}",
        Services.Mapeamento.StatusEfetivo(r, DateTime.Now), r.Valor, r.Pago, PodeCancelar(r));

    private async Task<Usuario?> UsuarioLogado()
    {
        var id = User.FindFirstValue("sub") ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(id, out var guid)
            ? await db.Usuarios.Include(u => u.Cliente).FirstOrDefaultAsync(u => u.Id == guid)
            : null;
    }

    private async Task<Guid?> ClienteLogado() => (await UsuarioLogado())?.ClienteId;

    private ActionResult Erro(string campo, string mensagem) =>
        ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]> { [campo] = [mensagem] }));
}
