import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PortalQuadra, SituacaoHorario } from '../../core/models/baita-quadra.models';
import { PortalService } from '../../core/services/portal.service';
import { mensagemErro } from '../../core/services/sync.service';
import { ToastService } from '../../shared/services/ui.service';

const DIAS_A_FRENTE = 30;

function dataIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function somarDias(iso: string, dias: number) {
  const [a, m, d] = iso.split('-').map(Number);
  return dataIso(new Date(a, m - 1, d + dias));
}

interface Selecao {
  quadra: PortalQuadra;
  indice: number; // posição do horário escolhido em quadra.horarios
}

// Portal do cliente: escolhe a quadra e o horário. Só mostra a situação (livre/ocupada/manutenção), nunca quem reservou.
@Component({
  selector: 'app-portal-horarios',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './portal-horarios.component.html'
})
export class PortalHorariosComponent {
  private portal = inject(PortalService);
  private toast = inject(ToastService);

  readonly hoje = dataIso(new Date());
  readonly limite = somarDias(this.hoje, DIAS_A_FRENTE);

  data = signal(this.hoje);
  quadras = signal<PortalQuadra[]>([]);
  carregando = signal(true);
  erro = signal<string | null>(null);
  filtroEsporte = signal('');

  selecao = signal<Selecao | null>(null);
  horas = signal(1);
  reservando = signal(false);
  erroReserva = signal<string | null>(null);

  saldo = this.portal.saldo;

  esportes = computed(() => [...new Set(this.quadras().map(q => q.esporte).filter(Boolean))].sort());
  quadrasVisiveis = computed(() => this.quadras().filter(q => !this.filtroEsporte() || q.esporte === this.filtroEsporte()));

  // Quantas horas seguidas estão livres a partir do horário escolhido (máx. 4)
  duracoes = computed(() => {
    const s = this.selecao();
    if (!s) return [1];
    let n = 0;
    while (n < 4 && s.quadra.horarios[s.indice + n]?.situacao === 'livre') n++;
    return Array.from({ length: Math.max(n, 1) }, (_, i) => i + 1);
  });

  total = computed(() => (this.selecao()?.quadra.valorHora ?? 0) * this.horas());
  saldoInsuficiente = computed(() => this.saldo() !== null && this.saldo()! < this.total());

  constructor() {
    effect(() => {
      const data = this.data();
      untracked(() => this.carregar(data));
    });
  }

  async carregar(data = this.data()) {
    this.carregando.set(true);
    this.erro.set(null);
    try {
      const agenda = await this.portal.obterAgenda(data);
      this.quadras.set(agenda.quadras);
    } catch (e) {
      this.erro.set(mensagemErro(e));
      this.quadras.set([]);
    } finally {
      this.carregando.set(false);
    }
  }

  mudarDia(delta: number) {
    const nova = somarDias(this.data(), delta);
    if (nova >= this.hoje && nova <= this.limite) this.data.set(nova);
  }

  escolherData(valor: string) {
    if (valor && valor >= this.hoje && valor <= this.limite) this.data.set(valor);
  }

  rotuloData() {
    const [a, m, d] = this.data().split('-').map(Number);
    const texto = new Date(a, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
    return this.data() === this.hoje ? `Hoje, ${texto}` : texto;
  }

  livres(q: PortalQuadra) {
    return q.horarios.filter(h => h.situacao === 'livre').length;
  }

  selecionar(quadra: PortalQuadra, indice: number) {
    if (quadra.horarios[indice].situacao !== 'livre') return;
    this.selecao.set({ quadra, indice });
    this.horas.set(1);
    this.erroReserva.set(null);
  }

  fecharSelecao() {
    this.selecao.set(null);
  }

  horarioSelecionado() {
    const s = this.selecao();
    if (!s) return '';
    const ini = s.quadra.horarios[s.indice].hora;
    const fimHora = Number(ini.slice(0, 2)) + this.horas();
    return `${ini} às ${String(fimHora).padStart(2, '0')}:00`;
  }

  async confirmar() {
    const s = this.selecao();
    if (!s) return;
    this.reservando.set(true);
    this.erroReserva.set(null);
    try {
      await this.portal.reservar(s.quadra.id, `${this.data()}T${s.quadra.horarios[s.indice].hora}:00`, this.horas());
      this.toast.sucesso(`Reserva confirmada: ${s.quadra.nome}, ${this.horarioSelecionado()}.`);
      this.selecao.set(null);
      await this.carregar();
    } catch (e) {
      this.erroReserva.set(mensagemErro(e));
      await this.carregar();
    } finally {
      this.reservando.set(false);
    }
  }

  classeHorario(situacao: SituacaoHorario) {
    switch (situacao) {
      case 'livre': return 'bg-green-50 border-green-200 text-primary hover:bg-primary hover:text-white hover:border-primary cursor-pointer';
      case 'minha': return 'bg-tertiary/30 border-yellow-300 text-yellow-800 cursor-default';
      case 'ocupada': return 'bg-red-50 border-red-100 text-secondary/70 cursor-not-allowed';
      case 'manutencao': return 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through';
      default: return 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed';
    }
  }

  rotuloSituacao(situacao: SituacaoHorario) {
    return { livre: 'Livre', ocupada: 'Ocupada', manutencao: 'Em manutenção', passado: 'Encerrado', minha: 'Sua reserva' }[situacao];
  }
}
