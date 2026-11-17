import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

import { fieldMessages } from './errors'

/**
 * Puts the per-field messages of a 400 under their form fields.
 * Returns `false` when none of them belongs to the form, so the caller shows the form notice.
 */
export function applyApiErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  error: unknown,
  fields: readonly Path<T>[],
): boolean {
  const messages = fieldMessages(error)
  let applied = false
  for (const field of fields) {
    if (Object.hasOwn(messages, field)) {
      setError(field, { message: messages[field] })
      applied = true
    }
  }
  return applied
}
