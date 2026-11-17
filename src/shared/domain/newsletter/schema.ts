import { z } from 'zod'

import { emailSchema } from '@/shared/lib/schemas'

export const newsletterSchema = z.object({ email: emailSchema })

export type NewsletterValues = z.infer<typeof newsletterSchema>
