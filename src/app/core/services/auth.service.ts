import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LoginResponse, Papel, RegistroInput, Usuario } from '../models/baita-quadra.models';
import { API_URL } from '../api.config';

const CHAVE_SESSAO = 'baitaquadra.sessao';

interface Sessao {
  token: string;
  expiraEm: string;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private noNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  private sessao = signal<Sessao | null>(this.lerSessao());

  usuario = computed(() => this.sessao()?.usuario ?? null);
  papel = computed<Papel | null>(() => (this.autenticado() ? this.sessao()!.usuario.papel : null));
  autenticado = computed(() => this.sessaoValida(this.sessao()));

  get token(): string | null {
    const s = this.sessao();
    return this.sessaoValida(s) ? s!.token : null;
  }

  // "Lembrar de mim" guarda no localStorage; senão a sessão termina ao fechar o navegador
  async login(email: string, senha: string, lembrar: boolean): Promise<void> {
    const resp = await firstValueFrom(
      this.http.post<LoginResponse>(`${API_URL}/auth/login`, { email, senha }, { params: { lembrar } })
    );
    this.iniciarSessao(resp, lembrar);
  }

  // "Criar conta" na tela de login: cadastra o cliente e já entra no portal
  async registrar(input: RegistroInput): Promise<void> {
    const resp = await firstValueFrom(this.http.post<LoginResponse>(`${API_URL}/auth/registrar`, input));
    this.iniciarSessao(resp, false);
  }

  // Página inicial de cada tipo de usuário
  rotaInicial(): string {
    return this.papel() === 'cliente' ? '/portal' : '/dashboard';
  }

  private iniciarSessao(resp: LoginResponse, lembrar: boolean) {
    const sessao: Sessao = { token: resp.token, expiraEm: resp.expiraEm, usuario: resp.usuario };
    this.limparArmazenamento();
    if (this.noNavegador) {
      (lembrar ? localStorage : sessionStorage).setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    }
    this.sessao.set(sessao);
  }

  // Atualiza os dados do usuário logado a partir do banco (GET /auth/me)
  async recarregarUsuario() {
    const usuario = await firstValueFrom(this.http.get<Usuario>(`${API_URL}/auth/me`));
    this.atualizarUsuarioNaSessao(usuario);
    return usuario;
  }

  async atualizarPerfil(nome: string, email: string) {
    const usuario = await firstValueFrom(this.http.put<Usuario>(`${API_URL}/auth/perfil`, { nome, email }));
    this.atualizarUsuarioNaSessao(usuario);
    return usuario;
  }

  alterarSenha(senhaAtual: string, novaSenha: string) {
    return firstValueFrom(this.http.put<void>(`${API_URL}/auth/senha`, { senhaAtual, novaSenha }));
  }

  logout() {
    this.limparArmazenamento();
    this.sessao.set(null);
  }

  private atualizarUsuarioNaSessao(usuario: Usuario) {
    const atual = this.sessao();
    if (!atual) return;
    const sessao = { ...atual, usuario };
    if (this.noNavegador) {
      try {
        const armazenamento = localStorage.getItem(CHAVE_SESSAO) ? localStorage : sessionStorage;
        armazenamento.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
      } catch { /* armazenamento indisponível */ }
    }
    this.sessao.set(sessao);
  }

  private sessaoValida(s: Sessao | null): boolean {
    return !!s && !!s.usuario?.papel && new Date(s.expiraEm).getTime() > Date.now();
  }

  private lerSessao(): Sessao | null {
    if (!this.noNavegador) return null;
    try {
      const bruto = localStorage.getItem(CHAVE_SESSAO) ?? sessionStorage.getItem(CHAVE_SESSAO);
      return bruto ? (JSON.parse(bruto) as Sessao) : null;
    } catch {
      return null;
    }
  }

  private limparArmazenamento() {
    if (!this.noNavegador) return;
    try {
      localStorage.removeItem(CHAVE_SESSAO);
      sessionStorage.removeItem(CHAVE_SESSAO);
    } catch { /* armazenamento indisponível */ }
  }
}
