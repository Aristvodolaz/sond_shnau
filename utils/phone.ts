/** tel: link from a free-text phone: "+7 911 941 2205 (с 11 до 21 мск)" -> "tel:+79119412205". Null when there is no number */
export function telUrl(raw: string): string | null {
  // Exactly 11 digits for Russian numbers, so hours written after the number are not dialled
  const number = raw.match(/(?:\+?7|8)(?:[\s()-]*\d){10}/)?.[0] ?? raw.match(/\+\d(?:[\s()-]*\d){7,14}/)?.[0]
  return number ? `tel:${number.replace(/[^\d+]/g, '')}` : null
}

/** Digits for wa.me and t.me links: "8 900 ..." -> "7900...". Null when there is no number */
export const intlDigits = (raw: string) => telUrl(raw)?.replace(/\D/g, '').replace(/^8/, '7') ?? null

/** Finds a phone however it is typed: "8900", "+7 (900)", "900-00" */
export function phoneMatches(phone: string, term: string): boolean {
  const digits = term.replace(/\D/g, '')
  if (!digits || /[^\d\s()+-]/.test(term)) return false
  const number = phone.replace(/\D/g, '').replace(/^8/, '7')
  return number.includes(digits) || number.includes(digits.replace(/^8/, '7'))
}
