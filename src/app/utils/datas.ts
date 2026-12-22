/** "2027-03-10" ou "2027-03-10T08:30" -> "10/03/2027" */
export function formatarData(valor: string | null | undefined): string {
  if (!valor) return '-';
  const [ano, mes, dia] = valor.substring(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

/** "2027-03-10T08:30" -> "10/03/2027 às 08:30" */
export function formatarDataHora(valor: string | null | undefined): string {
  if (!valor) return '-';
  const hora = valor.substring(11, 16);
  return hora ? `${formatarData(valor)} às ${hora}` : formatarData(valor);
}

/** Data de hoje no formato yyyy-MM-dd (fuso local). */
export function hojeIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function vazioParaNull(valor: string | null | undefined): string | null {
  const t = (valor ?? '').trim();
  return t ? t : null;
}
