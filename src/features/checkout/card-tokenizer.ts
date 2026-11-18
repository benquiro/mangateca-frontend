import { cardDigits } from './card'

export interface CardData {
  number: string
  name: string
  expiry: string
  cvc: string
}

/**
 * Turns the card into the `paymentToken` the API takes. The card never leaves this function: only the
 * token goes to the backend. When the backend connects a real gateway, only the implementation changes.
 */
export interface CardTokenizer {
  tokenize(card: CardData): Promise<string>
}

/** Tokens the simulated gateway understands, by the last four digits of the number. */
const SIMULATED_TOKENS: Record<string, string> = {
  '0002': 'tok_declined',
  '0003': 'tok_timeout',
  '0004': 'tok_pending',
  '0005': 'tok_duplicate_webhook',
}

/** Simulated gateway (`docs/arquitectura-frontend.md`, "Tarjetas de prueba"): the last four digits pick the outcome. */
export const simulatedTokenizer: CardTokenizer = {
  async tokenize(card) {
    const lastFour = cardDigits(card.number).slice(-4)
    return SIMULATED_TOKENS[lastFour] ?? `tok_${crypto.randomUUID()}`
  },
}
