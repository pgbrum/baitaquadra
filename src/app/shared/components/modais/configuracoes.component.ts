import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { mensagemErro } from '../../../core/services/sync.service';
import { ModalService, ToastService } from '../../services/ui.service';

// Configurações da conta: dados do usuário e troca de senha, gravados no banco pela API (/auth/perfil e /auth/senha)
@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './configuracoes.component.html'
})
export class ConfiguracoesComponent implements OnInit {
  private auth = inject(AuthService);
  private modal = inject(ModalService);
  private toast = inject(ToastService);

  nome = '';
  email = '';
  senhaAtual = '';
  novaSenha = '';
  confirmacao = '';

  carregando = signal(true);
  salvandoPerfil = signal(false);
  salvandoSenha = signal(false);
  erroPerfil = signal<string | null>(null);
  erroSenha = signal<string | null>(null);

  async ngOnInit() {
    const local = this.auth.usuario();
    this.nome = local?.nome ?? '';
    this.email = local?.email ?? '';
    try {
      const u = await this.auth.recarregarUsuario();
      this.nome = u.nome;
      this.email = u.email;
    } catch (e) {
      this.erroPerfil.set(mensagemErro(e));
    } finally {
      this.carregando.set(false);
    }
  }

  async salvarPerfil() {
    this.erroPerfil.set(null);
    if (!this.nome.trim()) return this.erroPerfil.set('Informe o nome.');
    if (!this.email.trim()) return this.erroPerfil.set('Informe o e-mail.');
    this.salvandoPerfil.set(true);
    try {
      await this.auth.atualizarPerfil(this.nome.trim(), this.email.trim());
      this.toast.sucesso('Dados da conta atualizados.');
    } catch (e) {
      this.erroPerfil.set(mensagemErro(e));
    } finally {
      this.salvandoPerfil.set(false);
    }
  }

  async salvarSenha() {
    this.erroSenha.set(null);
    if (!this.senhaAtual) return this.erroSenha.set('Informe a senha atual.');
    if (this.novaSenha.length < 6) return this.erroSenha.set('A nova senha precisa ter pelo menos 6 caracteres.');
    if (this.novaSenha !== this.confirmacao) return this.erroSenha.set('A confirmação não confere com a nova senha.');
    this.salvandoSenha.set(true);
    try {
      await this.auth.alterarSenha(this.senhaAtual, this.novaSenha);
      this.senhaAtual = this.novaSenha = this.confirmacao = '';
      this.toast.sucesso('Senha alterada.');
    } catch (e) {
      this.erroSenha.set(mensagemErro(e));
    } finally {
      this.salvandoSenha.set(false);
    }
  }

  fechar() {
    this.modal.fechar();
  }
}
