import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { mensagemErro } from '../../core/services/sync.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // "entrar" = login; "cadastro" = cliente criando a própria conta
  modo = signal<'entrar' | 'cadastro'>('entrar');

  email = '';
  senha = '';
  lembrar = false;

  nome = '';
  contato = '';
  confirmacao = '';

  carregando = signal(false);
  erro = signal<string | null>(null);

  alternarModo(modo: 'entrar' | 'cadastro') {
    this.modo.set(modo);
    this.erro.set(null);
    this.senha = '';
    this.confirmacao = '';
  }

  async entrar() {
    if (!this.email || !this.senha) {
      this.erro.set('Informe e-mail e senha.');
      return;
    }
    this.carregando.set(true);
    this.erro.set(null);
    try {
      await this.auth.login(this.email.trim(), this.senha, this.lembrar);
      await this.irParaInicio();
    } catch (e) {
      const status = (e as HttpErrorResponse).status;
      this.erro.set(status === 401 || status === 400
        ? 'E-mail ou senha inválidos.'
        : 'Não foi possível conectar ao servidor. Tente novamente.');
    } finally {
      this.carregando.set(false);
    }
  }

  async cadastrar() {
    this.erro.set(null);
    if (!this.nome.trim()) return this.erro.set('Informe seu nome.');
    if (!this.email.trim()) return this.erro.set('Informe seu e-mail.');
    if (this.senha.length < 6) return this.erro.set('A senha precisa ter pelo menos 6 caracteres.');
    if (this.senha !== this.confirmacao) return this.erro.set('A confirmação não confere com a senha.');
    this.carregando.set(true);
    try {
      await this.auth.registrar({ nome: this.nome.trim(), email: this.email.trim(), contato: this.contato.trim(), senha: this.senha });
      await this.router.navigateByUrl('/portal');
    } catch (e) {
      this.erro.set(mensagemErro(e));
    } finally {
      this.carregando.set(false);
    }
  }

  // Máscara simples de telefone: (51) 99999-9999
  mascararContato(evento: Event) {
    const campo = evento.target as HTMLInputElement;
    const d = campo.value.replace(/\D/g, '').slice(0, 11);
    this.contato =
      d.length <= 2 ? (d.length ? `(${d}` : '') :
      d.length <= 6 ? `(${d.slice(0, 2)}) ${d.slice(2)}` :
      d.length <= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` :
      `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    campo.value = this.contato;
  }

  // Volta para a página que o usuário tentou abrir, se for da área dele; senão vai para a página inicial do papel
  private async irParaInicio() {
    const inicio = this.auth.rotaInicial();
    const retorno = this.route.snapshot.queryParamMap.get('retorno');
    const daArea = !!retorno && retorno.startsWith('/') && !retorno.startsWith('/login') &&
      (inicio === '/portal') === retorno.startsWith('/portal');
    await this.router.navigateByUrl(daArea ? retorno! : inicio);
  }
}
