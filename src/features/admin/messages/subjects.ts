import type { ContactMessageSummaryResponseSubject } from '@/shared/api/generated/model'

/** The six subjects of the contact form, short (prototype 29). */
export const SUBJECT_LABEL: Record<ContactMessageSummaryResponseSubject, string> = {
  ORDER: 'Un pedido',
  SHIPPING: 'Envíos',
  RETURN: 'Devoluciones',
  PRODUCT: 'Un producto',
  ACCOUNT: 'Mi cuenta',
  OTHER: 'Otro tema',
}
