import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { z } from 'zod'

import { useSession } from '@/app/session/useSession'
import { isApiError } from '@/shared/api/api-error'
import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { toUserMessage } from '@/shared/api/errors'
import { useSendContactMessage } from '@/shared/api/generated/endpoints/contact/contact'
import { useListMyOrders } from '@/shared/api/generated/endpoints/orders/orders'
import type { SendContactMessageRequestSubject } from '@/shared/api/generated/model'
import { Breadcrumb } from '@/shared/ui/breadcrumb'
import { HoneypotInput } from '@/shared/domain/contact/HoneypotInput'
import { MESSAGE_MAX_LENGTH, messageSchema } from '@/shared/domain/contact/message-schema'
import { formatDayMonth, formatOrderRef } from '@/shared/lib/format'
import { emailSchema } from '@/shared/lib/schemas'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { CharacterCounter } from '@/shared/ui/character-counter'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

// The first three are about an order: they show the order field (guide, "Contacto").
const SUBJECTS: readonly (readonly [SendContactMessageRequestSubject, string, boolean])[] = [
  ['ORDER', 'Un pedido que hice', true],
  ['SHIPPING', 'Envíos y entregas', true],
  ['RETURN', 'Devoluciones y cambios', true],
  ['PRODUCT', 'Un producto o su disponibilidad', false],
  ['ACCOUNT', 'Mi cuenta', false],
  ['OTHER', 'Otro tema', false],
]
const ORDER_SUBJECTS = new Set<string>(SUBJECTS.filter(([, , order]) => order).map(([v]) => v))

const schema = z.object({
  name: z.string().trim().min(1, 'Escribe tu nombre.'),
  email: emailSchema,
  subject: z.string().min(1, 'Elige un tema.'),
  orderId: z.string(),
  message: messageSchema,
  website: z.string(),
})
type Values = z.infer<typeof schema>

const LINK = 'font-semibold text-foreground underline-offset-4 hover:underline'

/** `/contact` (T29): the contact form on its own page, for the footer, Help and email links. */
export function ContactPage() {
  const { status } = useSession()
  return (
    <>
      <title>Mangateca · Contacto</title>
      <div className="pt-6">
        <Breadcrumb items={[{ label: 'Inicio', to: '/' }, { label: 'Contacto' }]} />
      </div>
      <div className="mx-auto max-w-xl pt-12 pb-16">
        <h1 className="text-[2rem] font-extrabold tracking-tight">Contacto</h1>
        <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">
          Escríbenos y te responderemos por correo. Para envíos y devoluciones, quizá ya esté en{' '}
          <Link to="/help/faq" className={LINK}>
            Ayuda
          </Link>
          .
        </p>
        <div className="mt-8 rounded-2xl bg-card p-8 shadow-border">
          {/* The form starts filled from the account, so it waits for the session to be known. */}
          {status !== 'loading' && <ContactBox />}
        </div>
      </div>
    </>
  )
}

function ContactBox() {
  const { status, user } = useSession()
  const account = status === 'authenticated' && user !== null
  const [params] = useSearchParams()
  // `?order=` only counts with a session: the API ignores `orderId` without one.
  const linkedOrder = account ? (params.get('order') ?? '') : ''
  const send = useSendContactMessage()
  const orders = useListMyOrders({ page: 0, size: 10 }, { query: { enabled: account } })
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: account ? user.displayName : '',
      email: account ? user.email : '',
      subject: linkedOrder ? 'ORDER' : '',
      orderId: linkedOrder,
      message: '',
      website: '',
    },
  })
  const text = useWatch({ control, name: 'message' })
  const subject = useWatch({ control, name: 'subject' })
  const email = useWatch({ control, name: 'email' })
  // The list arrives after the form: React swaps the options and the browser drops the chosen one.
  const ordersReady = account && !orders.isPending
  useEffect(() => {
    if (linkedOrder && ordersReady) setValue('orderId', linkedOrder)
  }, [linkedOrder, ordersReady, setValue])
  const sentTitle = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (send.isSuccess) sentTitle.current?.focus()
  }, [send.isSuccess])

  if (send.isSuccess) {
    return (
      <div className="py-6 text-center motion-safe:animate-enter">
        <span
          aria-hidden="true"
          className="mx-auto grid size-12 place-content-center rounded-full bg-primary text-primary-foreground"
        >
          <Check className="size-6" />
        </span>
        <h2 ref={sentTitle} tabIndex={-1} className="mt-5 text-xl font-bold outline-none">
          Recibimos tu mensaje
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-pretty text-muted-foreground">
          Te responderemos a <span className="font-semibold text-foreground">{email.trim()}</span>.
          Si no ves nuestra respuesta, revisa la carpeta de spam.
        </p>
        <Button asChild variant="secondary" size="lg" className="mt-8">
          <Link to="/">Volver a la tienda</Link>
        </Button>
        <p className="mt-4 text-[0.8125rem]">
          <button
            type="button"
            className="font-semibold text-brand-ink underline-offset-4 hover:underline"
            onClick={() => {
              send.reset()
              reset()
            }}
          >
            Escribir otro mensaje
          </button>
        </p>
      </div>
    )
  }

  const submit = handleSubmit(
    (values) =>
      send
        .mutateAsync({
          data: {
            name: values.name,
            email: values.email,
            subject: values.subject as SendContactMessageRequestSubject,
            message: values.message,
            website: values.website,
            ...(account && ORDER_SUBJECTS.has(values.subject) && values.orderId
              ? { orderId: values.orderId }
              : {}),
          },
        })
        .catch((error: unknown) => {
          if (isApiError(error) && error.status === 400 && 'orderId' in fieldErrors(error)) {
            setError('orderId', { message: 'Elige uno de tus pedidos.' })
          }
          applyApiErrors(setError, error, ['name', 'email', 'message'])
        }),
    (invalid) => {
      const first = (['name', 'email', 'subject', 'message'] as const).find((f) => invalid[f])
      if (first) setFocus(first)
    },
  )

  const orderOpen = ORDER_SUBJECTS.has(subject)
  const fieldError = Boolean(
    errors.name ?? errors.email ?? errors.subject ?? errors.orderId ?? errors.message,
  )
  const list = orders.data?.content ?? []
  const listed = list.some(({ id }) => id === linkedOrder)

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="motion-safe:animate-enter">
      {send.isError && !fieldError && (
        <Alert tone="error" className="mb-6">
          {toUserMessage(send.error, { form: 'contact' })}
        </Alert>
      )}
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" error={errors.name?.message}>
            {(field) => <Input autoComplete="name" {...field} {...register('name')} />}
          </Field>
          <Field label="Correo" hint="Aquí te llegará la respuesta." error={errors.email?.message}>
            {(field) => (
              <Input type="email" autoComplete="email" {...field} {...register('email')} />
            )}
          </Field>
        </div>
        <Field label="Asunto" error={errors.subject?.message}>
          {(field) => (
            <Select variant="field" {...field} {...register('subject')}>
              <option value="" disabled>
                Elige un tema
              </option>
              {SUBJECTS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {/* Opens under the subject for the three order topics (300 ms); closed, it leaves the tab order. */}
        <div
          inert={!orderOpen}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
            orderOpen ? 'grid-rows-[1fr] opacity-100' : '-mt-5 grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="-m-0.5 overflow-hidden p-0.5">
            {account ? (
              <Field
                label="N.º de pedido"
                optional
                hint="Tus últimos pedidos. Si es otro, indícalo en el mensaje."
                error={errors.orderId?.message}
              >
                {(field) => (
                  <Select variant="field" {...field} {...register('orderId')}>
                    <option value="">Ninguno en particular</option>
                    {linkedOrder && ordersReady && !listed && (
                      <option value={linkedOrder}>Pedido {formatOrderRef(linkedOrder)}</option>
                    )}
                    {list.map(({ id, createdAt }) => (
                      <option key={id} value={id}>
                        Pedido {formatOrderRef(id ?? '')}
                        {createdAt ? ` · ${formatDayMonth(createdAt)}` : ''}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            ) : (
              <p className="text-xs text-muted-foreground">
                Si es sobre un pedido, escribe su número en el mensaje. Está en el correo de
                confirmación de tu compra.
              </p>
            )}
          </div>
        </div>
        <Field
          label="Mensaje"
          error={errors.message?.message}
          aside={<CharacterCounter length={text.length} max={MESSAGE_MAX_LENGTH} />}
        >
          {(field) => (
            <Textarea
              rows={6}
              maxLength={MESSAGE_MAX_LENGTH}
              placeholder="Cuéntanos qué pasó o qué necesitas."
              {...field}
              {...register('message')}
            />
          )}
        </Field>
      </div>
      <HoneypotInput {...register('website')} />
      <Button type="submit" size="lg" fullWidth className="mt-8" disabled={send.isPending}>
        {send.isPending ? 'Enviando…' : 'Enviar mensaje'}
      </Button>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Usamos tus datos solo para responderte.{' '}
        <Link to="/help/privacy" className={LINK}>
          Política de privacidad
        </Link>
      </p>
    </form>
  )
}

function fieldErrors(error: { errors: { field: string }[] }) {
  return Object.fromEntries(error.errors.map(({ field }) => [field, true]))
}
