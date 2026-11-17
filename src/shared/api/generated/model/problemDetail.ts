import type { ProblemDetailErrorsItem } from './problemDetailErrorsItem';
import type { ProblemDetailProperties } from './problemDetailProperties';

export interface ProblemDetail {
  detail?: string;
  /** Solo en los 400 de validación: un elemento por campo inválido. */
  errors?: ProblemDetailErrorsItem[];
  instance?: string;
  properties?: ProblemDetailProperties;
  /** @maxLength 64 */
  requestId?: string;
  status?: number;
  title?: string;
  type?: string;
}
