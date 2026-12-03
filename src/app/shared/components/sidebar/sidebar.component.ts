import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ModalService } from '../../services/ui.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private modal = inject(ModalService);

  configuracoes() {
    this.modal.abrir({ tipo: 'configuracoes' });
  }

  sair() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
