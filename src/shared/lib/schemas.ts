import { z } from 'zod'

export const EMAIL_MAX_LENGTH = 254
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 64

const EMAIL_INVALID = 'Escribe un correo válido, por ejemplo nombre@correo.cl.'

/** Trimmed email, as the API compares it. */
export const emailSchema = z
  .string()
  .trim()
  .max(EMAIL_MAX_LENGTH, EMAIL_INVALID)
  .pipe(z.email(EMAIL_INVALID))

/** The API only asks for a length: no uppercase, digit or symbol rules. */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, 'Usa al menos 8 caracteres.')
  .max(PASSWORD_MAX_LENGTH, 'Usa como máximo 64 caracteres.')
