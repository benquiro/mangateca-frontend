import { useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'

import { ApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  getGetAdminCollectionQueryKey,
  getListAdminCollectionsQueryKey,
  useCreateCollection,
  useGetAdminCollection,
  useReplaceCollectionProducts,
  useUpdateCollection,
} from '@/shared/api/generated/endpoints/admin-collections/admin-collections'
import type { AdminCollectionResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { useToast } from '@/shared/hooks/useToast'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { CharacterCounter } from '@/shared/ui/character-counter'
import { Dialog } from '@/shared/ui/dialog'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Skeleton } from '@/shared/ui/skeleton'
import { Textarea } from '@/shared/ui/textarea'

import { fieldErrors, focusFirstError } from '../orders/orderActions'
import { HTTPS_URL, ImageUrlField } from '../shared/ImageUrlField'
import { ProductPicker, type PickedProduct } from './ProductPicker'
import { slugify, SLUG_MAX } from './slug'

const TITLE_MAX = 80
const TEXT_MAX = 2000
const PRODUCTS_MAX = 50
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const FIELDS = ['title', 'slug', 'imageUrl', 'description', 'productIds'] as const

interface DialogProps {
  /** The row being edited; without it the dialog creates a new, hidden collection. */
  collection?: AdminCollectionResponse
  /** Place a new collection takes: after the last one. */
  nextPosition: number
  onClose: () => void
}

/**
 * Creates or edits a collection: its texts, its image and its products, in the order they were
 * added. The list answer has no products, so editing reads the detail first.
 */
export function CollectionDialog({ collection, nextPosition, onClose }: DialogProps) {
  const detail = useGetAdminCollection(collection?.id ?? '', {
    query: { enabled: Boolean(collection) },
  })

  if (collection && !detail.isSuccess) {
    return (
      <Dialog
        size="xl"
        title="Editar colección"
        onCancel={onClose}
        footer={
          <Button variant="secondary" onClick={onClose}>
            Volver
          </Button>
        }
      >
        {detail.isError ? (
          <Alert
            tone="error"
            action={
              <Button variant="ghost" size="sm" onClick={() => void detail.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(detail.error, { intent: 'load' })}
          </Alert>
        ) : (
          <>
            <p role="status" className="sr-only">
              Cargando…
            </p>
            <Skeleton className="h-48 rounded-xl" />
          </>
        )}
      </Dialog>
    )
  }

  const products = (detail.data?.products ?? []).flatMap(({ id, title, coverUrl }) =>
    id ? [{ id, title: title ?? '', coverUrl }] : [],
  )
  return (
    <CollectionForm
      collection={collection}
      initialProducts={products}
      nextPosition={nextPosition}
      onClose={onClose}
    />
  )
}

function CollectionForm({
  collection,
  initialProducts,
  nextPosition,
  onClose,
}: DialogProps & { initialProducts: PickedProduct[] }) {
  const queryClient = useQueryClient()
  const create = useCreateCollection()
  const update = useUpdateCollection()
  const replace = useReplaceCollectionProducts()
  const toasts = useToast()

  const [title, setTitle] = useState(collection?.title ?? '')
  const [slug, setSlug] = useState(collection?.slug ?? '')
  // A new collection's address follows its title until the address is typed by hand.
  const [slugTyped, setSlugTyped] = useState(Boolean(collection))
  const [imageUrl, setImageUrl] = useState(collection?.imageUrl ?? '')
  const [text, setText] = useState(collection?.description ?? '')
  const [products, setProducts] = useState(initialProducts)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()
  // A save is up to two calls. What already went through is kept so that trying again does not
  // repeat it (a second "create" would be a duplicate).
  const done = useRef({ id: collection?.id ?? '', saved: false, details: false })

  const sameProducts =
    products.length === initialProducts.length &&
    products.every((product, index) => product.id === initialProducts[index].id)
  const dirty =
    title.trim() !== (collection?.title ?? '') ||
    slug !== (collection?.slug ?? '') ||
    imageUrl.trim() !== (collection?.imageUrl ?? '') ||
    text.trim() !== (collection?.description ?? '') ||
    !sameProducts

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = {
      title: title.trim(),
      slug: slug.trim(),
      imageUrl: imageUrl.trim() || null,
      description: text.trim() || null,
    }
    const invalid: Record<string, string> = {}
    if (!data.title) invalid.title = 'Escribe el título.'
    if (!data.slug) invalid.slug = 'Escribe la dirección.'
    else if (!SLUG.test(data.slug))
      invalid.slug = 'Usa solo minúsculas, números y guiones, sin espacios.'
    if (data.imageUrl && !HTTPS_URL.test(data.imageUrl))
      invalid.imageUrl = 'La URL de la imagen tiene que empezar por https://.'
    setFailure(undefined)
    setErrors(invalid)
    if (Object.keys(invalid).length > 0) return focusFirstError(form, invalid, FIELDS)

    try {
      if (!done.current.details) {
        if (!done.current.id) {
          const created = await create.mutateAsync({ data: { ...data, position: nextPosition } })
          done.current.id = created.id ?? ''
        } else {
          const changed =
            data.title !== collection?.title ||
            data.slug !== collection?.slug ||
            data.imageUrl !== (collection?.imageUrl ?? null) ||
            data.description !== (collection?.description ?? null)
          // The position is kept: ordering is done from the list.
          if (changed)
            await update.mutateAsync({
              id: done.current.id,
              data: { ...data, position: collection?.position ?? nextPosition },
            })
        }
        done.current.saved = true
        done.current.details = true
      }

      const needed = collection ? !sameProducts : products.length > 0
      if (needed) {
        await replace.mutateAsync({
          id: done.current.id,
          data: { productIds: products.map((product) => product.id) },
        })
        done.current.saved = true
      }

      toasts.message(collection ? 'Cambios guardados' : 'Colección creada')
      onClose()
    } catch (error) {
      const fields = fieldErrors(error, FIELDS)
      const taken = error instanceof ApiError && error.type === 'collection-slug-taken'
      if (taken) fields.slug = toUserMessage(error)
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, FIELDS)
    } finally {
      void queryClient.invalidateQueries({ queryKey: getListAdminCollectionsQueryKey() })
      if (done.current.id)
        void queryClient.invalidateQueries({
          queryKey: getGetAdminCollectionQueryKey(done.current.id),
        })
    }
  }

  return (
    <FormDialog
      size="xl"
      title={collection ? 'Editar colección' : 'Nueva colección'}
      description={
        collection
          ? 'Los cambios se ven en su página y en el inicio.'
          : 'Se crea oculta; actívala en el inicio cuando esté lista.'
      }
      dirty={dirty}
      discardSubject="cambio"
      cancelLabel="Volver"
      submitLabel={collection ? 'Guardar cambios' : 'Crear colección'}
      busy={create.isPending || update.isPending || replace.isPending}
      busyLabel="Guardando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Título" error={errors.title}>
            {(control) => (
              <Input
                {...control}
                name="title"
                maxLength={TITLE_MAX}
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value)
                  if (!slugTyped) setSlug(slugify(event.target.value))
                }}
              />
            )}
          </Field>
          <Field
            label="Dirección"
            hint={`mangateca.cl/collections/${slug || '…'}`}
            error={errors.slug}
          >
            {(control) => (
              <Input
                {...control}
                name="slug"
                maxLength={SLUG_MAX}
                value={slug}
                onChange={(event) => {
                  setSlugTyped(true)
                  setSlug(event.target.value)
                }}
              />
            )}
          </Field>
        </div>
        <ImageUrlField
          inline="wide"
          label="Imagen"
          hint="URL de la imagen, empieza por https://. Se muestra en el inicio."
          error={errors.imageUrl}
          value={imageUrl}
          previewAlt={`Imagen de ${title.trim() || 'la colección'}`}
          inputProps={{
            name: 'imageUrl',
            value: imageUrl,
            onChange: (event) => setImageUrl(event.target.value),
          }}
        />
        <Field
          label="Texto"
          error={errors.description}
          aside={<CharacterCounter length={text.length} max={TEXT_MAX} />}
        >
          {(control) => (
            <Textarea
              {...control}
              name="description"
              rows={3}
              maxLength={TEXT_MAX}
              placeholder="Una o dos frases que inviten a ver la colección"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          )}
        </Field>
        <Field
          label={`Productos · ${products.length}`}
          hint={
            products.length === 0
              ? 'Aún no tiene productos. Se muestran en el orden en que los añades.'
              : products.length >= PRODUCTS_MAX
                ? `Una colección admite hasta ${PRODUCTS_MAX} productos.`
                : undefined
          }
          error={errors.productIds}
        >
          {(control) => (
            <>
              <ProductPicker
                {...control}
                name="productIds"
                chosen={products}
                disabled={products.length >= PRODUCTS_MAX}
                onAdd={(product) => setProducts((current) => [...current, product])}
              />
              {products.length > 0 && (
                <ol className="mt-1 divide-y rounded-lg border">
                  {products.map((product, index) => (
                    <li key={product.id} className="flex items-center gap-3 px-3 py-1.5 text-sm">
                      <span
                        aria-hidden="true"
                        className="w-5 text-xs text-muted-foreground tabular-nums"
                      >
                        {index + 1}
                      </span>
                      <ProductCover coverUrl={product.coverUrl} size="thumb" className="w-6" />
                      <span className="min-w-0 flex-1 truncate">{product.title}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="size-7 px-0"
                        aria-label={`Quitar ${product.title}`}
                        onClick={() =>
                          setProducts((current) => current.filter(({ id }) => id !== product.id))
                        }
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </Field>
      </div>
    </FormDialog>
  )
}
