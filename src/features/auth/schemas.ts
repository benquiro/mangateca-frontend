import { z } from 'zod'

import { emailSchema, passwordSchema } from '@/shared/lib/schemas'

export const loginSchema = z.object({
  email: emailSchema,
  // Sign-in never judges the length: a wrong password is the API's answer, not a form error.
  password: z.string().min(1, 'Escribe tu contraseña.').max(128),
})

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Escribe tu nombre.')
    .max(100, 'Usa como máximo 100 caracteres.'),
  email: emailSchema,
  password: passwordSchema,
})

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z.object({ newPassword: passwordSchema })

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
