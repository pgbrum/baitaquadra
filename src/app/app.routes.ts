import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/layout/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AgendaComponent } from './pages/agenda/agenda.component';
import { QuadrasComponent } from './pages/quadras/quadras.component';
import { ClientesComponent } from './pages/clientes/clientes.component';
import { LoginComponent } from './pages/login/login.component';
import { PortalLayoutComponent } from './portal/portal-layout.component';
import { PortalHorariosComponent } from './portal/horarios/portal-horarios.component';
import { PortalReservasComponent } from './portal/reservas/portal-reservas.component';
import { PortalSaldoComponent } from './portal/saldo/portal-saldo.component';
import { authGuard, clienteGuard, visitanteGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  // Rota Pública (login e cadastro de cliente)
  { path: 'login', component: LoginComponent, canActivate: [visitanteGuard] },

  // Portal do cliente
  {
    path: 'portal',
    component: PortalLayoutComponent,
    canActivate: [clienteGuard],
    children: [
      { path: '', redirectTo: 'horarios', pathMatch: 'full' },
      { path: 'horarios', component: PortalHorariosComponent },
      { path: 'reservas', component: PortalReservasComponent },
      { path: 'saldo', component: PortalSaldoComponent },
    ]
  },

  // Gestão da arena (Dentro do Layout) - exige login de administrador
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'agenda', component: AgendaComponent },
      { path: 'quadras', component: QuadrasComponent },
      { path: 'clientes', component: ClientesComponent },
    ]
  },

  // Rota de fallback (Se digitar uma URL que não existe, vai pro login)
  { path: '**', redirectTo: 'login' }
];
