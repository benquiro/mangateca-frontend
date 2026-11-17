import { z } from 'zod'

export const EMAIL_MAX_LENGTH = 254

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .max(EMAIL_MAX_LENGTH, 'Escribe un correo válido, por ejemplo nombre@correo.cl.')
    .pipe(z.email('Escribe un correo válido, por ejemplo nombre@correo.cl.')),
})

export type NewsletterValues = z.infer<typeof newsletterSchema>
