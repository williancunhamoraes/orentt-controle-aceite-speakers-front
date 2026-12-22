/** Monta o link do WhatsApp Web para o telefone informado (assume Brasil quando vier sem DDI). */
export function whatsappUrl(telefone: string | undefined | null): string | null {
  let digitos = (telefone ?? '').replace(/\D/g, '');
  if (digitos.length < 10) return null;
  if (digitos.length <= 11) digitos = '55' + digitos;
  return `https://web.whatsapp.com/send?phone=${digitos}`;
}
