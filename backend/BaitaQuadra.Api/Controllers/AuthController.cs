using System.Security.Claims;
using BaitaQuadra.Api.Data;
using BaitaQuadra.Api.Dtos;
using BaitaQuadra.Api.Models;
using BaitaQuadra.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BaitaQuadra.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, TokenService tokens) : ControllerBase
{
    private static readonly PasswordHasher<Usuario> Hasher = new();

    /// <summary>Login da tela /login (e-mail + senha). Retorna um JWT Bearer com o papel (admin ou cliente).</summary>
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest req, [FromQuery] bool lembrar = false)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        var usuario = await db.Usuarios.FirstOrDefaultAsync(u => u.Email == email);
        if (usuario is null || Hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, req.Senha) == PasswordVerificationResult.Failed)
            return Unauthorized(new ProblemDetails { Title = "E-mail ou senha inválidos.", Status = 401 });

        return Resposta(usuario, lembrar);
    }

    /// <summary>"Criar conta" na tela de login: cadastra o cliente e já devolve a sessão.</summary>
    [AllowAnonymous]
    [HttpPost("registrar")]
    public async Task<ActionResult<LoginResponse>> Registrar(RegistroInput input)
    {
        var email = input.Email.Trim().ToLowerInvariant();
        if (await db.Usuarios.AnyAsync(u => u.Email == email))
            return Conflict(new ProblemDetails { Title = "Já existe uma conta com este e-mail.", Status = 409 });

        var cliente = new Cliente { Nome = input.Nome.Trim(), Contato = input.Contato?.Trim() ?? "" };
        var usuario = new Usuario { Nome = cliente.Nome, Email = email, Papel = Papel.Cliente, Cliente = cliente };
        usuario.SenhaHash = Hasher.HashPassword(usuario, input.Senha);
        db.Usuarios.Add(usuario);
        await db.SaveChangesAsync();

        return Resposta(usuario, false);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UsuarioDto>> Me()
    {
        var u = await UsuarioLogado();
        return u is null ? Unauthorized() : ToDto(u);
    }

    /// <summary>Tela Configurações: altera nome e e-mail do usuário logado.</summary>
    [Authorize]
    [HttpPut("perfil")]
    public async Task<ActionResult<UsuarioDto>> AtualizarPerfil(PerfilInput input)
    {
        var u = await UsuarioLogado();
        if (u is null) return Unauthorized();

        var email = input.Email.Trim().ToLowerInvariant();
        if (await db.Usuarios.AnyAsync(x => x.Email == email && x.Id != u.Id))
            return Conflict(new ProblemDetails { Title = "Este e-mail já está em uso.", Status = 409 });

        u.Nome = input.Nome.Trim();
        u.Email = email;
        // Mantém o nome do cadastro de cliente igual ao da conta
        if (u.ClienteId is { } clienteId && await db.Clientes.FindAsync(clienteId) is { } cliente)
            cliente.Nome = u.Nome;
        await db.SaveChangesAsync();
        return ToDto(u);
    }

    /// <summary>Tela Configurações: troca a senha conferindo a senha atual.</summary>
    [Authorize]
    [HttpPut("senha")]
    public async Task<IActionResult> AlterarSenha(SenhaInput input)
    {
        var u = await UsuarioLogado();
        if (u is null) return Unauthorized();

        if (Hasher.VerifyHashedPassword(u, u.SenhaHash, input.SenhaAtual) == PasswordVerificationResult.Failed)
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["senhaAtual"] = ["Senha atual incorreta."],
            }));

        u.SenhaHash = Hasher.HashPassword(u, input.NovaSenha);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private LoginResponse Resposta(Usuario usuario, bool lembrar)
    {
        var (token, expira) = tokens.Gerar(usuario, lembrar);
        return new LoginResponse(token, expira, ToDto(usuario));
    }

    private static UsuarioDto ToDto(Usuario u) => new(u.Id, u.Nome, u.Email, u.Papel);

    private async Task<Usuario?> UsuarioLogado()
    {
        var id = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(id, out var guid) ? await db.Usuarios.FindAsync(guid) : null;
    }
}
