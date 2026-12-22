import { Injectable, signal } from '@angular/core';

export interface ConfirmOpcoes {
  titulo: string;
  mensagem?: string;
  /** Lista exibida abaixo da mensagem (ex.: eventos selecionados). */
  itens?: string[];
  /** Texto de atenção destacado (ex.: regra de expiração imutável). */
  aviso?: string;
  confirmarTexto?: string;
  cancelarTexto?: string;
  /** Ações destrutivas usam o botão em vermelho. */
  perigo?: boolean;
}

interface Pendente extends ConfirmOpcoes {
  resolver: (confirmado: boolean) => void;
}

/** Substitui o confirm() nativo: `if (!(await confirmacao.perguntar({...}))) return;` */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly atual = signal<Pendente | null>(null);

  perguntar(opcoes: ConfirmOpcoes): Promise<boolean> {
    // Se já houver um modal aberto, ele é cancelado para não deixar a promessa pendente.
    this.atual()?.resolver(false);
    return new Promise<boolean>(resolve => this.atual.set({ ...opcoes, resolver: resolve }));
  }

  responder(confirmado: boolean): void {
    const pendente = this.atual();
    if (!pendente) return;
    this.atual.set(null);
    pendente.resolver(confirmado);
  }
}
