export interface Evento {
  id: number;
  nome: string;
  descricao: string | null;
  local: string | null;
  dataInicio: string;
  dataFim: string | null;
  totalParticipantes: number;
  confirmados: number;
}

export interface EventoRequest {
  nome: string;
  descricao: string | null;
  local: string | null;
  dataInicio: string;
  dataFim: string | null;
}
