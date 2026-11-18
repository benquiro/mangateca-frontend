import { zodResolver } from '@hookform/resolvers/zod'
import { Check, MessageCircle, Package } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { useSession } from '@/app/session/useSession'
import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { toUserMessage } from '@/shared/api/errors'
import { useSendContactMessage } from '@/shared/api/generated/endpoints/contact/contact'
import { FormDialog } from '@/shared/components/FormDialog'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { emailSchema } from '@/shared/lib/schemas'
import { Button } from '@/shared/ui/button'
import { CharacterCounter } from '@/shared/ui/character-counter'
import { Dialog } from '@/shared/ui/dialog'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'

export const MESSAGE_MAX_LENGTH = 2000

const message = z
  .string()
  .trim()
  .min(1, 'Escribe tu mensaje.')
  .max(MESSAGE_MAX_LENGTH, 'Usa como máximo 2.000 caracteres.')
const visitorSchema = z.object({
  name: z.string().trim().min(1, 'Escribe tu nombre.'),
  email: emailSchema,
  message,
  website: z.string(),
})
const accountSchema = z.object({
  name: z.string(),
  email: z.string(),
  message,
  website: z.string(),
})
type Values = z.infer<typeof visitorSchema>

/** What the message is about. It fixes the subject and the id the API receives. */
export type ContactContext =
  | {
      kind: 'product'
      productId: string
      /** `Frieren, Vol. 11` → "Sobre Frieren, Vol. 11". */
      title: string
      coverUrl?: string
    }
  | {
      kind: 'order'
      orderId: string
      /** `#6F1276B7` → "Sobre el pedido #6F1276B7". */
      label: string
    }

/**
 * The contact form in a modal, for places where the subject is already known. Signed in, only the
 * message is asked (the reply goes to the account's email); a visitor also gives name and email.
 * The hidden `website` field is the antispam trap the backend checks.
 */
export function ContactDialog({
  context,
  onClose,
}: {
  context: ContactContext
  onClose: () => void
}) {
  const { status, user } = useSession()
  const account = status === 'authenticated' && user !== null
  const send = useSendContactMessage()
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(account ? accountSchema : visitorSchema),
    defaultValues: { name: '', email: '', message: '', website: '' },
  })
  const text = useWatch({ control, name: 'message' })
  const typedEmail = useWatch({ control, name: 'email' })
  const replyTo = account ? user.email : typedEmail.trim()

  if (send.isSuccess) {
    return (
      <Dialog title="Recibimos tu mensaje" onCancel={onClose}>
        <p className="mt-4 flex items-start gap-3 text-sm text-pretty text-muted-foreground">
          <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-ink" />
          <span>
            Te responderemos a {replyTo}. Si no ves nuestra respuesta, revisa la carpeta de spam.
          </span>
        </p>
        <div className="mt-6 flex justify-end">
          <Button autoFocus onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </Dialog>
    )
  }

  const submit = handleSubmit(
    (values) =>
      send
        .mutateAsync({
          data: {
            name: account ? user.displayName : values.name,
            email: account ? user.email : values.email,
            ...(context.kind === 'order'
              ? { subject: 'ORDER' as const, orderId: context.orderId }
              : { subject: 'PRODUCT' as const, productId: context.productId }),
            message: values.message,
            website: values.website,
          },
        })
        .catch((error: unknown) => {
          applyApiErrors(setError, error, ['name', 'email', 'message'])
        }),
    (invalid) => {
      const first = (['name', 'email', 'message'] as const).find((field) => invalid[field])
      if (first) setFocus(first)
    },
  )
  const fieldError = Boolean(errors.name ?? errors.email ?? errors.message)

  return (
    <FormDialog
      title="Escríbenos"
      description={
        <span className="flex items-center gap-2.5">
          {context.kind === 'order' ? (
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-md bg-accent text-brand-ink"
            >
              <Package className="size-4" />
            </span>
          ) : context.coverUrl ? (
            <ProductCover coverUrl={context.coverUrl} size="thumb" className="w-7" />
          ) : (
            <MessageCircle aria-hidden="true" className="size-5" />
          )}
          {context.kind === 'order' ? `Sobre el pedido ${context.label}` : `Sobre ${context.title}`}
        </span>
      }
      dirty={text.trim() !== ''}
      submitLabel="Enviar mensaje"
      busy={send.isPending}
      error={send.isError && !fieldError ? toUserMessage(send.error, { form: 'contact' }) : null}
      onSubmit={(event) => void submit(event)}
      onClose={onClose}
    >
      {!account && (
        <>
          <Field label="Nombre" error={errors.name?.message}>
            {(field) => <Input autoComplete="name" {...field} {...register('name')} />}
          </Field>
          <Field label="Correo electrónico" error={errors.email?.message}>
            {(field) => (
              <Input type="email" autoComplete="email" {...field} {...register('email')} />
            )}
          </Field>
        </>
      )}
      <Field
        label="Mensaje"
        error={errors.message?.message}
        hint={
          context.kind === 'order'
            ? 'Cuéntanos qué pasó con tu pedido.'
            : '¿Qué quieres saber de este producto?'
        }
        aside={<CharacterCounter length={text.length} max={MESSAGE_MAX_LENGTH} />}
      >
        {(field) => (
          <Textarea rows={5} maxLength={MESSAGE_MAX_LENGTH} {...field} {...register('message')} />
        )}
      </Field>
      {account && <p className="text-xs text-muted-foreground">Te responderemos a {user.email}.</p>}
      {/* Trap for bots: a person neither sees it nor reaches it with the keyboard. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -start-[9999px] size-0 opacity-0"
        {...register('website')}
      />
    </FormDialog>
  )
}
