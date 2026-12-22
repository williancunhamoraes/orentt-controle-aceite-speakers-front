export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER';

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: 'Super admin',
  ADMIN: 'Admin',
  VIEWER: 'Viewer',
};

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  role: Role;
  ativo: boolean;
  criadoEm: string;
}

export interface AdminRequest {
  nome: string;
  email: string;
}
