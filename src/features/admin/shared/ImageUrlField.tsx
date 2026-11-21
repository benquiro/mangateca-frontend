import { ImageIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'

import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'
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
  /**
   * Shows a small preview beside the field instead of the book cover above it: round (authors),
   * square (publishers) or wide, 16:9 (collections). Without it the preview is the product cover.
   */
  inline?: 'round' | 'square' | 'wide'
}

const INLINE = {
  round: 'size-16 rounded-full',
  square: 'size-16 rounded-lg',
  wide: 'aspect-video w-28 rounded-md',
} as const

/** An image address (https only) with the picture above it, shown whole as the store will show it. */
export function ImageUrlField({
  label,
  hint,
  error,
  value,
  previewAlt,
  inputProps,
  inline,
}: ImageUrlFieldProps) {
  const address = value.trim()
  // An address that does not load goes back to the empty cover until it changes.
  const [broken, setBroken] = useState<string>()
  const shown = HTTPS_URL.test(address) && broken !== address
  if (inline) {
    return (
      <div className="grid items-end gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
        <span
          className={cn(
            'relative grid shrink-0 place-items-center overflow-hidden bg-muted text-muted-foreground sm:mb-0.5',
            // The same inner outline as the product covers.
            "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:outline-1 after:-outline-offset-1 after:outline-(--image-outline) after:content-['']",
            INLINE[inline],
          )}
        >
          {shown ? (
            <img
              src={address}
              alt={previewAlt}
              className="size-full object-cover"
              onError={() => setBroken(address)}
            />
          ) : (
            <ImageIcon aria-hidden="true" className="size-5" />
          )}
        </span>
        <Field label={label} hint={hint} error={error}>
          {(control) => <Input {...control} type="url" placeholder="https://" {...inputProps} />}
        </Field>
      </div>
    )
  }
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
