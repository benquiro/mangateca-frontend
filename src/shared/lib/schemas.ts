import { z } from 'zod'

import { REGION_CODES } from './chile'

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

const PHONE_INVALID = 'Ingresa un teléfono, por ejemplo +56 9 1234 5678.'

/** International format as the API asks: `+` and 8 to 15 digits; spaces, dashes, dots and brackets are ignored. */
export const isPhone = (value: string) => /^\+\d{8,15}$/.test(value.replace(/[\s\-.()]/g, ''))

export const phoneSchema = z.string().trim().refine(isPhone, PHONE_INVALID)

/** One address, for the checkout and for "Mis direcciones". Region is the code the API takes. */
export const addressSchema = z.object({
  recipient: z
    .string()
    .trim()
    .min(1, 'Ingresa el nombre de quien recibe.')
    .max(100, 'Usa como máximo 100 caracteres.'),
  phone: phoneSchema,
  region: z.enum(REGION_CODES, 'Elige una región.'),
  commune: z.string().trim().min(1, 'Elige una comuna.'),
  street: z
    .string()
    .trim()
    .min(1, 'Ingresa la calle y el número.')
    .max(150, 'Usa como máximo 150 caracteres.'),
  complement: z.string().trim().max(100, 'Usa como máximo 100 caracteres.'),
  postalCode: z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d{7}$/.test(value), 'El código postal tiene 7 dígitos.'),
})

export type AddressValues = z.infer<typeof addressSchema>

/** The address form of the checkout: the address plus its two options. */
export const addressFormSchema = addressSchema.extend({
  save: z.boolean(),
  makeDefault: z.boolean(),
})

export type AddressFormValues = z.infer<typeof addressFormSchema>
