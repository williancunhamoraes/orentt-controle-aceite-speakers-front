export interface Voo {
  companhia: string | null;
  numeroVoo: string | null;
  origem: string | null;
  destino: string | null;
  idaDataHora: string | null;
  voltaDataHora: string | null;
}

export interface Participante {
  id: number;
  eventoId: number;
  nome: string;
  crm: string | null;
  empresa: string | null;
  email: string | null;
  telefone: string | null;
  cpf: string | null;
  dataNascimento: string | null;
  especialidade: string | null;
  cidade: string | null;
  uf: string | null;
  confirmado: boolean;
  viagem: boolean;
  voo: Voo | null;
}

export type ParticipanteRequest = Omit<Participante, 'id' | 'eventoId'>;
