import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PortalAgenda, PortalReserva, PortalSaldo } from '../models/baita-quadra.models';
import { API_URL } from '../api.config';

// Chamadas do portal do cliente (/api/portal). O cliente é identificado pelo token, nunca por parâmetro.
@Injectable({ providedIn: 'root' })
export class PortalService {
  private http = inject(HttpClient);

  // Saldo atual, mostrado no topo do portal e atualizado após reservas, cancelamentos e recargas
  saldo = signal<number | null>(null);

  obterAgenda(data: string) {
    return firstValueFrom(this.http.get<PortalAgenda>(`${API_URL}/portal/agenda`, { params: { data } }));
  }

  async reservar(quadraId: string, inicio: string, horas: number) {
    const r = await firstValueFrom(this.http.post<PortalReserva>(`${API_URL}/portal/reservas`, { quadraId, inicio, horas }));
    await this.carregarSaldo();
    return r;
  }

  minhasReservas() {
    return firstValueFrom(this.http.get<PortalReserva[]>(`${API_URL}/portal/reservas`));
  }

  async cancelar(id: string) {
    const r = await firstValueFrom(this.http.post<PortalReserva>(`${API_URL}/portal/reservas/${id}/cancelar`, {}));
    await this.carregarSaldo();
    return r;
  }

  async carregarSaldo() {
    const s = await firstValueFrom(this.http.get<PortalSaldo>(`${API_URL}/portal/saldo`));
    this.saldo.set(s.saldo);
    return s;
  }

  async recarregar(valor: number) {
    const s = await firstValueFrom(this.http.post<PortalSaldo>(`${API_URL}/portal/saldo`, { valor }));
    this.saldo.set(s.saldo);
    return s;
  }
}
