import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Papel } from '../models/baita-quadra.models';

// Libera a rota só para quem está logado com o papel certo; o outro papel vai para a sua página inicial
function exigirPapel(papel: Papel): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.autenticado()) return router.createUrlTree(['/login'], { queryParams: { retorno: state.url } });
    return auth.papel() === papel ? true : router.createUrlTree([auth.rotaInicial()]);
  };
}

// Gestão da arena (Dashboard, Agenda, Quadras, Clientes)
export const authGuard = exigirPapel('admin');

// Portal do cliente (horários, reservas e saldo)
export const clienteGuard = exigirPapel('cliente');

// Quem já está logado e abre /login vai direto para a sua página inicial
export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.autenticado() ? inject(Router).createUrlTree([auth.rotaInicial()]) : true;
};
