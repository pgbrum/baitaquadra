import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { CurrencyPipe, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { PortalService } from '../core/services/portal.service';
import { ModalService } from '../shared/services/ui.service';
import { ModalHostComponent } from '../shared/components/modais/modal-host.component';
import { ToastComponent } from '../shared/components/toast/toast.component';

// Moldura do portal do cliente: navegação superior, saldo e conta
@Component({
  selector: 'app-portal-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CurrencyPipe, ModalHostComponent, ToastComponent],
  templateUrl: './portal-layout.component.html'
})
export class PortalLayoutComponent implements OnInit {
  auth = inject(AuthService);
  portal = inject(PortalService);
  private modal = inject(ModalService);
  private router = inject(Router);
  private noNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  ngOnInit() {
    if (this.noNavegador) this.portal.carregarSaldo().catch(() => { /* 401 tratado no interceptor */ });
  }

  minhaConta() {
    this.modal.abrir({ tipo: 'configuracoes' });
  }

  sair() {
    this.auth.logout();
    this.portal.saldo.set(null);
    this.router.navigate(['/login']);
  }
}
