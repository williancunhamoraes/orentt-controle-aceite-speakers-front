export interface AcessoViewer {
  id: number;
  eventoId: number;
  eventoNome: string;
  expiraEm: string;
  ativo: boolean;
  criadoEm: string;
  criadoPor: string | null;
}

export interface Viewer {
  id: number;
  nome: string;
  email: string;
  criadoEm: string;
  acessos: AcessoViewer[];
}

export interface ViewerRequest {
  nome: string;
  email: string;
  expiraEm: string;
  eventoIds: number[];
}

export interface NovosAcessosRequest {
  expiraEm: string;
  eventoIds: number[];
}
