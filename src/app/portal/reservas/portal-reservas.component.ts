import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PortalReserva } from '../../core/models/baita-quadra.models';
import { PortalService } from '../../core/services/portal.service';
import { mensagemErro } from '../../core/services/sync.service';
import { ToastService } from '../../shared/services/ui.service';

// Reservas do próprio cliente, com cancelamento (o valor volta para o saldo)
@Component({
  selector: 'app-portal-reservas',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './portal-reservas.component.html'
})
export class PortalReservasComponent implements OnInit {
  private portal = inject(PortalService);
  private toast = inject(ToastService);

  reservas = signal<PortalReserva[]>([]);
  carregando = signal(true);
  erro = signal<string | null>(null);
  confirmandoId = signal<string | null>(null);
  cancelandoId = signal<string | null>(null);

  ngOnInit() {
    this.carregar();
  }

  async carregar() {
    this.carregando.set(true);
    try {
      this.reservas.set(await this.portal.minhasReservas());
      this.erro.set(null);
    } catch (e) {
      this.erro.set(mensagemErro(e));
    } finally {
      this.carregando.set(false);
    }
  }

  proximas() {
    return this.reservas().filter(r => r.status !== 'CANCELADO' && new Date(r.fim) > new Date());
  }

  anteriores() {
    const prox = new Set(this.proximas().map(r => r.id));
    return this.reservas().filter(r => !prox.has(r.id));
  }

  data(r: PortalReserva) {
    return new Date(r.inicio).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
  }

  async cancelar(r: PortalReserva) {
    if (this.confirmandoId() !== r.id) return this.confirmandoId.set(r.id);
    this.cancelandoId.set(r.id);
    try {
      await this.portal.cancelar(r.id);
      this.toast.sucesso(r.valor > 0 ? 'Reserva cancelada. O valor voltou para o seu saldo.' : 'Reserva cancelada.');
      await this.carregar();
    } catch (e) {
      this.toast.erro(mensagemErro(e));
    } finally {
      this.cancelandoId.set(null);
      this.confirmandoId.set(null);
    }
  }
}
