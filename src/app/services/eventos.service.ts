import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Evento, EventoRequest } from '../models/evento.model';

@Injectable({ providedIn: 'root' })
export class EventosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/eventos`;

  /** Eventos que o usuário logado pode ver (usado no seletor do header). */
  readonly lista = signal<Evento[]>([]);
  /** Evento aberto na tela atual (define os links do menu lateral). */
  readonly atualId = signal<number | null>(null);
  readonly atual = computed(() => this.lista().find(e => e.id === this.atualId()) ?? null);

  carregar(): Observable<Evento[]> {
    return this.http.get<Evento[]>(this.url).pipe(tap(l => this.lista.set(l)));
  }

  buscar(id: number): Observable<Evento> {
    return this.http.get<Evento>(`${this.url}/${id}`);
  }

  criar(req: EventoRequest): Observable<Evento> {
    return this.http.post<Evento>(this.url, req);
  }

  atualizar(id: number, req: EventoRequest): Observable<Evento> {
    return this.http.put<Evento>(`${this.url}/${id}`, req);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  limpar(): void {
    this.lista.set([]);
    this.atualId.set(null);
  }
}
