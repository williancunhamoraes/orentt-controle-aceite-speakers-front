import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../models/usuario.model';

interface Sessao {
  token: string;
  expiraEm: string;
  usuario: Usuario;
}

// sessionStorage: a sessão some ao fechar o navegador.
const STORAGE_KEY = 'orentt-sessao';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly sessao = signal<Sessao | null>(this.carregar());

  readonly usuario = computed(() => this.sessao()?.usuario ?? null);
  readonly isAdmin = computed(() => ['ADMIN', 'SUPER_ADMIN'].includes(this.usuario()?.role ?? ''));
  readonly isSuperAdmin = computed(() => this.usuario()?.role === 'SUPER_ADMIN');

  logado(): boolean {
    const s = this.sessao();
    return !!s && new Date(s.expiraEm).getTime() > Date.now();
  }

  token(): string | null {
    return this.logado() ? this.sessao()!.token : null;
  }

  login(email: string, senha: string): Observable<Sessao> {
    return this.http
      .post<Sessao>(`${environment.apiUrl}/auth/login`, { email, senha })
      .pipe(tap(s => this.salvar(s)));
  }

  trocarSenha(senhaAtual: string, novaSenha: string): Observable<void> {
    return this.http.put<void>(`${environment.apiUrl}/auth/senha`, { senhaAtual, novaSenha });
  }

  logout(expirou = false): void {
    this.salvar(null);
    this.router.navigate(['/login'], expirou ? { queryParams: { expirou: 1 } } : {});
  }

  private salvar(s: Sessao | null): void {
    this.sessao.set(s);
    if (s) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(STORAGE_KEY);
  }

  private carregar(): Sessao | null {
    try {
      const s = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Sessao | null;
      return s && new Date(s.expiraEm).getTime() > Date.now() ? s : null;
    } catch {
      return null;
    }
  }
}
