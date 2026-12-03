import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortalSaldo } from '../../core/models/baita-quadra.models';
import { PortalService } from '../../core/services/portal.service';
import { mensagemErro } from '../../core/services/sync.service';
import { ToastService } from '../../shared/services/ui.service';

const MINIMO = 1;
const MAXIMO = 5000;

// Saldo da conta do cliente: recarga e extrato (gravados no banco em clientes.saldo e saldo_movimentos)
@Component({
  selector: 'app-portal-saldo',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './portal-saldo.component.html'
})
export class PortalSaldoComponent implements OnInit {
  private portal = inject(PortalService);
  private toast = inject(ToastService);

  readonly sugestoes = [50, 100, 200, 300];
  readonly minimo = MINIMO;
  readonly maximo = MAXIMO;

  dados = signal<PortalSaldo | null>(null);
  valor: number | null = 100;
  salvando = signal(false);
  erro = signal<string | null>(null);

  ngOnInit() {
    this.carregar();
  }

  async carregar() {
    try {
      this.dados.set(await this.portal.carregarSaldo());
    } catch (e) {
      this.erro.set(mensagemErro(e));
    }
  }

  escolher(v: number) {
    this.valor = v;
    this.erro.set(null);
  }

  async adicionar() {
    this.erro.set(null);
    const valor = Math.round(Number(this.valor) * 100) / 100;
    if (!valor || valor < MINIMO || valor > MAXIMO) {
      return this.erro.set(`Informe um valor entre R$ ${MINIMO} e R$ ${MAXIMO.toLocaleString('pt-BR')}.`);
    }
    this.salvando.set(true);
    try {
      this.dados.set(await this.portal.recarregar(valor));
      this.toast.sucesso(`${valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} adicionados ao seu saldo.`);
    } catch (e) {
      this.erro.set(mensagemErro(e));
    } finally {
      this.salvando.set(false);
    }
  }
}
