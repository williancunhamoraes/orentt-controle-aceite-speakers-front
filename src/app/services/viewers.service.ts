import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NovosAcessosRequest, Viewer, ViewerRequest } from '../models/viewer.model';

@Injectable({ providedIn: 'root' })
export class ViewersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/viewers`;

  listar(): Observable<Viewer[]> {
    return this.http.get<Viewer[]>(this.url);
  }

  criar(req: ViewerRequest): Observable<Viewer> {
    return this.http.post<Viewer>(this.url, req);
  }

  atualizarNome(id: number, nome: string): Observable<Viewer> {
    return this.http.put<Viewer>(`${this.url}/${id}`, { nome });
  }

  adicionarAcessos(id: number, req: NovosAcessosRequest): Observable<Viewer> {
    return this.http.post<Viewer>(`${this.url}/${id}/acessos`, req);
  }

  revogar(id: number, acessoId: number): Observable<Viewer> {
    return this.http.delete<Viewer>(`${this.url}/${id}/acessos/${acessoId}`);
  }

  reenviarSenha(id: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${id}/reenviar-senha`, {});
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
