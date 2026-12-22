import { HttpErrorResponse } from '@angular/common/http';

/** Extrai uma mensagem amigável do ProblemDetail retornado pela API. */
export function mensagemErro(err: unknown, padrao = 'Não foi possível concluir a operação.'): string {
  if (!(err instanceof HttpErrorResponse)) return padrao;
  if (err.status === 0) {
    return 'Não foi possível conectar à API. Se estiver no plano gratuito do Render, aguarde alguns segundos e tente de novo.';
  }
  const corpo = err.error;
  const erros = corpo?.erros ? Object.values(corpo.erros as Record<string, string>) : [];
  if (erros.length) return `${corpo.detail ?? 'Dados inválidos.'} ${erros.join(' ')}`;
  return corpo?.detail ?? padrao;
}
