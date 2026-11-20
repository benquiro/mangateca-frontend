import { useState, type ComponentProps } from 'react'

import { ProductCover } from '@/shared/domain/product/ProductCover'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'

export const HTTPS_URL = /^https:\/\/\S+$/

interface ImageUrlFieldProps {
  label: string
  hint?: string
  error?: string
  /** The address as typed: the preview follows it. */
  value: string
  /** Names the preview for screen readers: "Portada de Frieren". */
  previewAlt: string
  /** What the form library hands to the input (`register(...)`). */
  inputProps: ComponentProps<'input'>
}

/** An image address (https only) with the picture above it, shown whole as the store will show it. */
export function ImageUrlField({
  label,
  hint,
  error,
  value,
  previewAlt,
  inputProps,
}: ImageUrlFieldProps) {
  const address = value.trim()
  // An address that does not load goes back to the empty cover until it changes.
  const [broken, setBroken] = useState<string>()
  const shown = HTTPS_URL.test(address) && broken !== address
  return (
    <div className="space-y-5">
      <div className="mx-auto w-36">
        <ProductCover
          size="md"
          className="w-36"
          coverUrl={shown ? address : null}
          alt={shown ? previewAlt : undefined}
          onError={() => setBroken(address)}
        />
      </div>
      <Field label={label} hint={hint} error={error}>
        {(control) => <Input {...control} type="url" placeholder="https://" {...inputProps} />}
      </Field>
    </div>
  )
}
