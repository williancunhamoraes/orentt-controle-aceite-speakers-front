import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Participante, ParticipanteRequest } from '../models/participante.model';

@Injectable({ providedIn: 'root' })
export class ParticipantesService {
  private readonly http = inject(HttpClient);

  private url(eventoId: number): string {
    return `${environment.apiUrl}/eventos/${eventoId}/participantes`;
  }

  listar(eventoId: number): Observable<Participante[]> {
    return this.http.get<Participante[]>(this.url(eventoId));
  }

  criar(eventoId: number, req: ParticipanteRequest): Observable<Participante> {
    return this.http.post<Participante>(this.url(eventoId), req);
  }

  criarLote(eventoId: number, participantes: ParticipanteRequest[]): Observable<{ importados: number }> {
    return this.http.post<{ importados: number }>(`${this.url(eventoId)}/lote`, { participantes });
  }

  confirmar(eventoId: number, id: number, confirmado: boolean): Observable<Participante> {
    return this.http.patch<Participante>(`${this.url(eventoId)}/${id}/confirmacao`, { confirmado });
  }

  excluir(eventoId: number, id: number): Observable<void> {
    return this.http.delete<void>(`${this.url(eventoId)}/${id}`);
  }
}
