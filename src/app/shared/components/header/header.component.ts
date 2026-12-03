import { Component, ElementRef, HostListener, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ReservaService } from '../../../core/services/reserva.service';
import { SyncService } from '../../../core/services/sync.service';
import { Reserva } from '../../../core/models/baita-quadra.models';
import { ModalService } from '../../services/ui.service';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  private modal = inject(ModalService);
  private reservaService = inject(ReservaService);
  private sync = inject(SyncService);
  private router = inject(Router);
  private elemento = inject(ElementRef<HTMLElement>);
  auth = inject(AuthService);

  // O campo "Buscar cliente" só aparece com a aba Clientes aberta
  naAbaClientes = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
      map(url => url.startsWith('/clientes'))
    ),
    { initialValue: false }
  );

  menu = signal<'notificacoes' | 'usuario' | null>(null);
  proximos = signal<Reserva[]>([]);
  carregandoNotificacoes = signal(false);
  // Avisos que pedem atenção: reservas atrasadas ou em andamento ainda não pagas
  pendencias = computed(() => this.proximos().filter(r => r.status === 'ATRASADO' || (r.status === 'EM ANDAMENTO' && !r.pago)));

  constructor() {
    // Busca as próximas reservas no banco ao abrir e sempre que algum dado muda
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      effect(() => {
        this.sync.versao();
        untracked(() => this.carregarNotificacoes());
      });
    }
  }

  async carregarNotificacoes() {
    if (!this.auth.autenticado()) return;
    this.carregandoNotificacoes.set(true);
    try {
      this.proximos.set(await this.reservaService.listarProximos(8));
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
    } finally {
      this.carregandoNotificacoes.set(false);
    }
  }

  alternar(menu: 'notificacoes' | 'usuario') {
    const abrindo = this.menu() !== menu;
    this.menu.set(abrindo ? menu : null);
    if (abrindo && menu === 'notificacoes') this.carregarNotificacoes();
    if (abrindo && menu === 'usuario') this.auth.recarregarUsuario().catch(() => { /* 401 já tratado no interceptor */ });
  }

  abrirReserva(reserva: Reserva) {
    this.menu.set(null);
    this.modal.abrir({ tipo: 'detalheReserva', reserva });
  }

  configuracoes() {
    this.menu.set(null);
    this.modal.abrir({ tipo: 'configuracoes' });
  }

  sair() {
    this.menu.set(null);
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  // Enter na busca do topo abre a tela de Clientes filtrada (consulta feita no banco pela API)
  buscar(campo: HTMLInputElement) {
    const busca = campo.value.trim();
    this.router.navigate(['/clientes'], { queryParams: busca ? { busca } : {} });
  }

  novaReserva() {
    this.modal.abrir({ tipo: 'reserva' });
  }

  @HostListener('document:click', ['$event'])
  fecharAoClicarFora(evento: MouseEvent) {
    if (this.menu() && !this.elemento.nativeElement.contains(evento.target as Node)) this.menu.set(null);
  }
}
