import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { toUserMessage } from '@/shared/api/errors'
import { FormDialog } from '@/shared/components/FormDialog'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { CharacterCounter } from '@/shared/ui/character-counter'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'

import { StarRatingInput } from './StarRatingInput'

const TITLE_MAX = 100
const COMMENT_MAX = 2000

const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Elige de 1 a 5 estrellas.').max(5),
  title: z.string().trim().max(TITLE_MAX, 'Usa como máximo 100 caracteres.'),
  comment: z.string().trim().max(COMMENT_MAX, 'Usa como máximo 2.000 caracteres.'),
})

/** What the API takes: empty title and comment are left out (on an edit that clears them). */
export interface ReviewValues {
  rating: number
  title?: string
  comment?: string
}

interface ReviewDialogProps {
  product: { title: string; coverUrl?: string }
  /** The review being edited; without it the dialog writes a new one. */
  review?: { rating?: number; title?: string; comment?: string }
  onSave: (values: ReviewValues) => Promise<void>
  onClose: () => void
}

/** Write or edit a review: stars (required), title and comment (optional). */
export function ReviewDialog({ product, review, onSave, onClose }: ReviewDialogProps) {
  const [failure, setFailure] = useState<unknown>(null)
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<z.infer<typeof reviewSchema>>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: review?.rating ?? 0,
      title: review?.title ?? '',
      comment: review?.comment ?? '',
    },
  })
  const rating = useController({ control, name: 'rating' })
  const comment = useWatch({ control, name: 'comment' }) ?? ''

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null)
    try {
      await onSave({
        rating: values.rating,
        ...(values.title && { title: values.title }),
        ...(values.comment && { comment: values.comment }),
      })
    } catch (error) {
      if (!applyApiErrors(setError, error, ['rating', 'title', 'comment'])) setFailure(error)
    }
  })

  return (
    <FormDialog
      title={review ? 'Editar tu reseña' : 'Escribe tu reseña'}
      description={product.title}
      media={<ProductCover coverUrl={product.coverUrl} size="thumb" className="shrink-0" />}
      dirty={isDirty}
      discardSubject="reseña"
      submitLabel={review ? 'Guardar cambios' : 'Publicar reseña'}
      busy={isSubmitting}
      busyLabel={review ? 'Guardando…' : 'Publicando…'}
      error={failure !== null ? toUserMessage(failure) : undefined}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <StarRatingInput
        value={rating.field.value}
        onChange={rating.field.onChange}
        error={errors.rating?.message}
      />
      <Field label="Título" optional error={errors.title?.message}>
        {(field) => (
          <Input
            {...field}
            maxLength={TITLE_MAX}
            placeholder="Resúmelo en una frase"
            autoComplete="off"
            {...register('title')}
          />
        )}
      </Field>
      <Field
        label="Comentario"
        optional
        error={errors.comment?.message}
        aside={<CharacterCounter length={comment.length} max={COMMENT_MAX} />}
      >
        {(field) => (
          <Textarea
            {...field}
            rows={5}
            maxLength={COMMENT_MAX}
            placeholder="¿Qué te gustó? ¿Lo recomendarías?"
            {...register('comment')}
          />
        )}
      </Field>
      <p className="text-[0.8125rem] text-pretty text-muted-foreground">
        Se publica al instante en la ficha del producto, con tu nombre.
      </p>
    </FormDialog>
  )
}
