import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useBlocker, useNavigate } from 'react-router'

import { isApiError } from '@/shared/api/api-error'
import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { fieldMessages, toUserMessage } from '@/shared/api/errors'
import {
  useAdminListGenres,
  useAdminListPublishers,
} from '@/shared/api/generated/endpoints/admin-classifications/admin-classifications'
import {
  getAdminGetProductQueryKey,
  getAdminListProductsQueryKey,
  useAdminCreateProduct,
  useAdminReplaceProduct,
  useReplaceProductImages,
} from '@/shared/api/generated/endpoints/admin-products/admin-products'
import { useAdminListSeries } from '@/shared/api/generated/endpoints/admin-series/admin-series'
import type { AdminProductDetailResponse, NamedResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { SaveBar } from '@/shared/components/SaveBar'
import { useToast } from '@/shared/hooks/useToast'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { Alert } from '@/shared/ui/alert'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

import { ImageUrlField } from '@/features/admin/shared/ImageUrlField'

import { AuthorCombobox } from './AuthorCombobox'
import { ChoicePill } from './ChoicePill'
import { GalleryEditor } from './GalleryEditor'
import {
  coreOf,
  PRODUCT_FIELDS,
  productSchema,
  sameValues,
  toFormValues,
  toRequest,
  type ProductFormValues,
} from './productSchema'
import { StaleVersionNotice } from './StaleVersionNotice'

const TYPES = [
  ['MANGA', 'Manga'],
  ['COMIC', 'Cómic'],
  ['LIBRO', 'Libro'],
] as const

type Notice = { kind: 'invalid' } | { kind: 'stale' } | { kind: 'message'; text: string }

/** The list from the API plus the product's own value, so an option beyond the first page is never lost. */
function withCurrent(
  list: NamedResponse[] | undefined,
  current: (NamedResponse | null | undefined)[],
) {
  const options = new Map<string, string>()
  for (const item of [...current, ...(list ?? [])]) {
    if (item?.id && item.name) options.set(item.id, item.name)
  }
  return [...options].sort(([, a], [, b]) => a.localeCompare(b, 'es'))
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  const heading = title.toLowerCase().replaceAll(' ', '-')
  return (
    <section aria-labelledby={heading} className="rounded-2xl bg-card p-6 surface">
      <h2 id={heading} className="text-[0.9375rem] font-bold">
        {title}
      </h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}

function GroupError({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="mt-1.5 text-xs font-semibold text-destructive">
      {children}
    </p>
  ) : null
}

interface ProductFormProps {
  /** Omitted when creating: the form starts empty and ends with "Crear borrador". */
  product?: AdminProductDetailResponse
  /** Tells the page whether there is something unsaved, so it can hold back Publicar and the tabs. */
  onDirtyChange?: (dirty: boolean) => void
  /** "Recargar" after a stale-version: the page fetches the product again. */
  onReload?: () => void
}

/** The product's data (A3, "Datos"): save bar, validation as the prototype writes it, version on every save. */
export function ProductForm({ product, onDirtyChange, onReload }: ProductFormProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toasts = useToast()
  const create = useAdminCreateProduct()
  const replace = useAdminReplaceProduct()
  const replaceImages = useReplaceProductImages()
  const formElement = useRef<HTMLFormElement>(null)
  const allowLeave = useRef(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  // What the API holds for this product, section by section (see `save`).
  const [server, setServer] = useState(() => ({
    detail: product,
    values: toFormValues(product),
  }))

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    control,
    formState: { errors, isDirty, isSubmitting, isSubmitted },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product),
    shouldFocusError: false,
  })
  const authors = useWatch({ control, name: 'authors' })
  const genreIds = useWatch({ control, name: 'genreIds' })
  const seriesId = useWatch({ control, name: 'seriesId' })
  const coverUrl = useWatch({ control, name: 'coverUrl' })
  const images = useWatch({ control, name: 'images' })
  const title = useWatch({ control, name: 'title' })

  const publishers = useAdminListPublishers({ size: 100 })
  const series = useAdminListSeries({ size: 100 })
  const genres = useAdminListGenres({ size: 100 })

  useEffect(() => {
    onDirtyChange?.(isDirty)
    return () => onDirtyChange?.(false)
  }, [isDirty, onDirtyChange])

  // Closing the tab asks first; moving inside the app is the blocker below.
  useUnsavedChanges(isDirty)
  const blocker = useBlocker(() => isDirty && !allowLeave.current)

  const touch = (name: 'authors' | 'genreIds', value: ProductFormValues[typeof name]) =>
    setValue(name, value as never, { shouldDirty: true, shouldValidate: isSubmitted })

  // The fields only carry `aria-invalid` after the render that shows their error, so focus waits for it.
  const [focusRequest, setFocusRequest] = useState(0)
  useEffect(() => {
    if (focusRequest > 0) {
      formElement.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }
  }, [focusRequest])
  const focusFirstInvalid = () => setFocusRequest((count) => count + 1)

  function fieldProblem(field: keyof ProductFormValues, error: unknown) {
    setError(field, { message: toUserMessage(error) })
    setNotice({ kind: 'invalid' })
    focusFirstInvalid()
  }

  function fail(error: unknown) {
    const type = isApiError(error) ? error.type : null
    if (type === 'stale-version') setNotice({ kind: 'stale' })
    else if (type === 'isbn-already-in-use') fieldProblem('isbn', error)
    else if (type === 'volume-already-in-use') fieldProblem('volumeNumber', error)
    else {
      // The API names its own fields: authorIds and genreIds are `authors` and `genreIds` here.
      const authorsMessage = fieldMessages(error).authorIds
      if (authorsMessage) setError('authors', { message: authorsMessage })
      if (applyApiErrors(setError, error, PRODUCT_FIELDS) || authorsMessage) {
        setNotice({ kind: 'invalid' })
        focusFirstInvalid()
      } else {
        setNotice({ kind: 'message', text: toUserMessage(error) })
      }
    }
  }

  /**
   * Saves by sections, product first and then the gallery, each only if it changed. A section that
   * saved stays saved even when the next one fails: `server` remembers what the API has, so the
   * next save resends only what is left, and the form keeps what was typed.
   */
  async function save(values: ProductFormValues) {
    setNotice(null)
    let current = server
    let created = false
    try {
      if (!current.detail || !sameValues(coreOf(values), coreOf(current.values))) {
        const detail = current.detail
          ? await replace.mutateAsync({
              id: current.detail.id ?? '',
              data: toRequest(values, current.detail.version ?? 0),
            })
          : await create.mutateAsync({ data: toRequest(values, 0) })
        created = !current.detail
        current = { detail, values: { ...values, images: current.values.images } }
        setServer(current)
        reset(current.values, { keepValues: true })
      }
      if (!sameValues(values.images, current.values.images)) {
        await replaceImages.mutateAsync({
          id: current.detail?.id ?? '',
          data: { images: values.images },
        })
        current = {
          detail: { ...current.detail, images: values.images },
          values: { ...current.values, images: values.images },
        }
        setServer(current)
        reset(current.values, { keepValues: true })
      }
    } catch (error) {
      if (created) {
        // The draft exists but this page cannot retry the creation: continue on its own page.
        toasts.message(
          'Creamos el borrador, pero no se guardaron las imágenes. Añádelas desde el producto',
        )
        leave(`/admin/products/${current.detail?.id}`)
      } else {
        fail(error)
      }
      return
    }
    const detail = current.detail ?? {}
    queryClient.setQueryData(getAdminGetProductQueryKey(detail.id ?? ''), detail)
    void queryClient.invalidateQueries({ queryKey: getAdminListProductsQueryKey() })
    if (product) {
      reset(toFormValues(detail))
      toasts.message('Guardamos los cambios')
    } else {
      toasts.message('Creamos el borrador. Suma su stock y publícalo cuando esté listo')
      leave(`/admin/products/${detail.id}`)
    }
  }

  function leave(to: string) {
    allowLeave.current = true
    void navigate(to, { replace: true })
  }

  // Built in the handler, not during render: `save` writes `allowLeave`.
  const onSubmit = (event: FormEvent<HTMLFormElement>) =>
    handleSubmit(save, () => {
      setNotice({ kind: 'invalid' })
      focusFirstInvalid()
    })(event)

  const discard = () => {
    reset(server.values)
    setNotice(null)
  }

  return (
    <>
      <form ref={formElement} noValidate onSubmit={onSubmit} className="mt-6">
        {notice?.kind === 'invalid' && (
          <Alert tone="error" className="mb-6">
            Revisa los campos marcados.
          </Alert>
        )}
        {notice?.kind === 'message' && (
          <Alert tone="error" className="mb-6">
            {notice.text}
          </Alert>
        )}
        {notice?.kind === 'stale' && (
          <StaleVersionNotice className="mb-6" onReload={() => onReload?.()} />
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <Panel title="General">
              <Field
                label="Título"
                hint="Sin el número de volumen: se añade solo cuando el producto es parte de una serie."
                error={errors.title?.message}
              >
                {(c) => (
                  <Input
                    {...c}
                    maxLength={300}
                    placeholder="Por ejemplo, Frieren"
                    {...register('title')}
                  />
                )}
              </Field>
              <fieldset>
                <legend className="mb-1.5 text-[0.8125rem] font-semibold">Tipo</legend>
                <div className="flex gap-2">
                  {TYPES.map(([value, label]) => (
                    <ChoicePill
                      key={value}
                      type="radio"
                      label={label}
                      value={value}
                      {...register('type')}
                    />
                  ))}
                </div>
              </fieldset>
              <Field label="Sinopsis" error={errors.synopsis?.message}>
                {(c) => (
                  <Textarea
                    {...c}
                    rows={5}
                    placeholder="De qué trata, sin destripar el final."
                    {...register('synopsis')}
                  />
                )}
              </Field>
            </Panel>

            <Panel title="Autoría y clasificación">
              <Field label="Autores" error={errors.authors?.message}>
                {(c) => (
                  <AuthorCombobox
                    {...c}
                    value={authors}
                    onChange={(next) => touch('authors', next)}
                  />
                )}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Editorial" error={errors.publisherId?.message}>
                  {(c) => (
                    <Select {...c} variant="field" {...register('publisherId')}>
                      <option value="">Elige la editorial</option>
                      {withCurrent(publishers.data?.content, [product?.publisher]).map(
                        ([id, name]) => (
                          <option key={id} value={id}>
                            {name}
                          </option>
                        ),
                      )}
                    </Select>
                  )}
                </Field>
                <Field label="Serie" optional error={errors.seriesId?.message}>
                  {(c) => (
                    <Select
                      {...c}
                      variant="field"
                      {...register('seriesId', {
                        onChange: (event) => {
                          if (!event.target.value)
                            setValue('volumeNumber', '', { shouldDirty: true })
                        },
                      })}
                    >
                      <option value="">Sin serie</option>
                      {withCurrent(series.data?.content, [product?.series]).map(([id, name]) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              {seriesId && (
                <Field label="N.º de volumen" className="w-40" error={errors.volumeNumber?.message}>
                  {(c) => (
                    <Input
                      {...c}
                      type="number"
                      min={1}
                      inputMode="numeric"
                      className="tabular-nums"
                      {...register('volumeNumber')}
                    />
                  )}
                </Field>
              )}
              <fieldset
                tabIndex={-1}
                aria-invalid={errors.genreIds ? true : undefined}
                aria-describedby={errors.genreIds ? 'genres-error' : undefined}
                className="outline-none"
              >
                <legend className="mb-1.5 text-[0.8125rem] font-semibold">Géneros</legend>
                <div className="flex flex-wrap gap-2">
                  {withCurrent(genres.data?.content, product?.genres ?? []).map(([id, name]) => (
                    <ChoicePill
                      key={id}
                      type="checkbox"
                      label={name}
                      checked={genreIds.includes(id)}
                      onChange={(event) =>
                        touch(
                          'genreIds',
                          event.target.checked
                            ? [...genreIds, id]
                            : genreIds.filter((g) => g !== id),
                        )
                      }
                    />
                  ))}
                </div>
                <GroupError id="genres-error">{errors.genreIds?.message}</GroupError>
              </fieldset>
            </Panel>

            <Panel title="Detalles">
              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <Field label="Idioma" error={errors.language?.message}>
                  {(c) => <Input {...c} maxLength={35} {...register('language')} />}
                </Field>
                <Field label="N.º de páginas" error={errors.pageCount?.message}>
                  {(c) => (
                    <Input
                      {...c}
                      type="number"
                      min={1}
                      inputMode="numeric"
                      className="tabular-nums"
                      {...register('pageCount')}
                    />
                  )}
                </Field>
                <Field
                  label="Fecha de publicación"
                  hint="La de la edición. Si es futura, el producto aparece en Próximos lanzamientos."
                  error={errors.publicationDate?.message}
                >
                  {(c) => (
                    <Input
                      {...c}
                      type="date"
                      className="tabular-nums"
                      {...register('publicationDate')}
                    />
                  )}
                </Field>
                <Field
                  label="ISBN"
                  optional
                  hint="ISBN-10 o ISBN-13, con o sin guiones."
                  error={errors.isbn?.message}
                >
                  {(c) => (
                    <Input
                      {...c}
                      inputMode="numeric"
                      placeholder="978-84-679-6311-3"
                      className="tabular-nums"
                      {...register('isbn')}
                    />
                  )}
                </Field>
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Imágenes">
              <ImageUrlField
                label="Portada"
                hint="Dirección de la imagen, empieza por https://. Se muestra entera, sin recortar."
                error={errors.coverUrl?.message}
                value={coverUrl}
                previewAlt={`Portada de ${title.trim() || 'este producto'}`}
                inputProps={register('coverUrl')}
              />
              <GalleryEditor
                value={images}
                onChange={(next) =>
                  setValue('images', next, { shouldDirty: true, shouldValidate: isSubmitted })
                }
                productName={title}
              />
            </Panel>
            <Panel title="Precio">
              <Field
                label="Precio"
                hint="En pesos chilenos, con IVA."
                error={errors.price?.message}
              >
                {(c) => (
                  <Input
                    {...c}
                    type="number"
                    min={1}
                    inputMode="numeric"
                    prefix="$"
                    className="ps-7 tabular-nums"
                    {...register('price')}
                  />
                )}
              </Field>
            </Panel>
          </div>
        </div>

        {(!product || isDirty) && (
          <SaveBar
            message={
              product
                ? `Cambios sin guardar${product.status === 'PUBLISHED' ? ' · se verán en la tienda al guardar' : ''}`
                : 'Nuevo producto · se guarda como borrador'
            }
            secondaryLabel={product ? 'Descartar' : 'Cancelar'}
            onSecondary={product ? discard : () => void navigate('/admin/products')}
            submitLabel={product ? 'Guardar cambios' : 'Crear borrador'}
            busy={isSubmitting}
            busyLabel={product ? 'Guardando…' : 'Creando…'}
          />
        )}
      </form>

      {/* Outside the form: its buttons would submit it. */}
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="¿Descartar los cambios?"
          description="Cambiaste este producto y no lo guardaste. Si sales, se pierde lo que escribiste."
          confirmLabel="Descartar"
          busyLabel="Descartando…"
          busy={false}
          onConfirm={() => blocker.proceed()}
          onClose={() => blocker.reset()}
        />
      )}
    </>
  )
}
