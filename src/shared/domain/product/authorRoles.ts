import type { AuthorCreditResponseRole } from '@/shared/api/generated/model'

type AuthorRole = NonNullable<AuthorCreditResponseRole>

/** What an author did on a product: the API's `role`, in words. */
export const AUTHOR_ROLE_LABELS: Record<AuthorRole, string> = {
  STORY: 'Guion',
  ART: 'Dibujo',
  STORY_AND_ART: 'Guion y dibujo',
}

export const AUTHOR_ROLES = Object.keys(AUTHOR_ROLE_LABELS) as AuthorRole[]
