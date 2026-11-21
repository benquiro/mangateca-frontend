import { useRef, useState, type FormEvent } from 'react'

import { ApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  useGetAuthor,
  useGetPublisher,
} from '@/shared/api/generated/endpoints/classifications/classifications'
import type { AdminClassificationResponse } from '@/shared/api/generated/model'
import { FormDialog } from '@/shared/components/FormDialog'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { CharacterCounter } from '@/shared/ui/character-counter'
import { Dialog } from '@/shared/ui/dialog'
import { Field } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Skeleton } from '@/shared/ui/skeleton'
import { Textarea } from '@/shared/ui/textarea'

import { HTTPS_URL, ImageUrlField } from '../shared/ImageUrlField'
import { fieldErrors, focusFirstError } from '../orders/orderActions'
import { useSaveClassification, WORDS, type ClassificationKind, type ProfileFields } from './kinds'

const NAME_MAX = 100
const ABOUT_MAX = 1000

interface DialogProps {
  kind: ClassificationKind
  /** The row being edited; without it the dialog creates a new one. */
  item?: AdminClassificationResponse
  /** `changed` is true when something was saved. */
  onClose: (changed: boolean) => void
}

/**
 * Creates or edits a genre, an author or a publisher. An author or a publisher also has an image
 * and a text (the API's `biography` or `description`); the admin list does not carry them, so
 * editing reads the public profile first: saving a profile without them would erase them.
 */
export function ClassificationDialog({ kind, item, onClose }: DialogProps) {
  const rich = kind !== 'genres'
  const id = item?.id ?? ''
  const author = useGetAuthor(id, { query: { enabled: Boolean(item) && kind === 'authors' } })
  const publisher = useGetPublisher(id, {
    query: { enabled: Boolean(item) && kind === 'publishers' },
  })
  const profile = kind === 'authors' ? author : publisher

  if (rich && item && !profile.isSuccess) {
    return (
      <Dialog
        size="md"
        title={`Editar ${WORDS[kind].one}`}
        onCancel={() => onClose(false)}
        footer={
          <Button variant="secondary" onClick={() => onClose(false)}>
            Volver
          </Button>
        }
      >
        {profile.isError ? (
          <Alert
            tone="error"
            action={
              <Button variant="ghost" size="sm" onClick={() => void profile.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(profile.error, { intent: 'load' })}
          </Alert>
        ) : (
          <>
            <p role="status" className="sr-only">
              Cargando…
            </p>
            <Skeleton className="h-40 rounded-xl" />
          </>
        )}
      </Dialog>
    )
  }

  const initial: ProfileFields = {
    about: (kind === 'authors' ? author.data?.biography : publisher.data?.description) ?? null,
    imageUrl: profile.data?.imageUrl ?? null,
  }
  return <ClassificationForm kind={kind} item={item} initial={initial} onClose={onClose} />
}

function ClassificationForm({
  kind,
  item,
  initial,
  onClose,
}: DialogProps & { initial: ProfileFields }) {
  const words = WORDS[kind]
  const rich = kind !== 'genres'
  const aboutName = kind === 'publishers' ? 'description' : 'biography'
  const save = useSaveClassification(kind)
  const toasts = useToast()

  const [name, setName] = useState(item?.name ?? '')
  const [imageUrl, setImageUrl] = useState(initial.imageUrl ?? '')
  const [about, setAbout] = useState(initial.about ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()
  // A save is up to two calls. What already went through is kept so that trying again does not
  // repeat it (a second "create" would be a duplicate).
  const done = useRef({ id: item?.id ?? '', named: false, profiled: false, saved: false })

  const used = item?.productCount ?? 0
  const description = item
    ? used === 0
      ? `Ningún producto ${words.it} usa todavía.`
      : `Los cambios se ven en ${used === 1 ? 'su producto' : `sus ${formatNumber(used)} productos`}.`
    : undefined
  const aboutKind = kind === 'publishers' ? 'la editorial' : 'el autor'

  const order = ['name', 'imageUrl', aboutName]
  const dirty =
    name.trim() !== (item?.name ?? '') ||
    imageUrl.trim() !== (initial.imageUrl ?? '') ||
    about.trim() !== (initial.about ?? '')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const text = name.trim()
    const url = imageUrl.trim()
    const invalid: Record<string, string> = {}
    if (!text) invalid.name = 'Escribe el nombre.'
    if (url && !HTTPS_URL.test(url))
      invalid.imageUrl = 'La URL de la imagen tiene que empezar por https://.'
    setFailure(undefined)
    setErrors(invalid)
    if (Object.keys(invalid).length > 0) return focusFirstError(form, invalid, order)

    let step: 'name' | 'profile' = 'name'
    try {
      if (!done.current.id) {
        done.current.id = await save.create(text)
        done.current.saved = true
      } else if (!done.current.named && text !== item?.name) {
        await save.rename(done.current.id, text)
        done.current.saved = true
      }
      done.current.named = true

      step = 'profile'
      const profile: ProfileFields = { about: about.trim() || null, imageUrl: url || null }
      const changed = item
        ? profile.about !== initial.about || profile.imageUrl !== initial.imageUrl
        : Boolean(profile.about || profile.imageUrl)
      if (rich && changed && !done.current.profiled) {
        await save.saveProfile(done.current.id, profile)
        done.current.saved = true
      }
      done.current.profiled = true

      toasts.message(item ? 'Cambios guardados' : words.created)
      onClose(true)
    } catch (error) {
      const taken = error instanceof ApiError && error.type === 'classification-name-already-in-use'
      const fields = taken
        ? { name: toUserMessage(error, { subject: words.subject }) }
        : fieldErrors(error, step === 'name' ? ['name'] : [aboutName, 'imageUrl'])
      if (Object.keys(fields).length === 0)
        return setFailure(toUserMessage(error, { audience: 'admin' }))
      setErrors(fields)
      focusFirstError(form, fields, order)
    }
  }

  return (
    <FormDialog
      size={rich ? 'md' : 'sm'}
      title={item ? `Editar ${words.one}` : words.newLabel}
      description={description}
      dirty={dirty}
      discardSubject="cambio"
      cancelLabel="Volver"
      submitLabel={item ? 'Guardar cambios' : `Crear ${words.one}`}
      busy={save.busy}
      busyLabel="Guardando…"
      error={failure}
      onSubmit={(event) => void submit(event)}
      onClose={() => onClose(done.current.saved)}
    >
      <div className="space-y-5">
        <Field
          label="Nombre"
          hint={kind === 'authors' ? 'Puede haber dos autores con el mismo nombre.' : undefined}
          error={errors.name}
        >
          {(control) => (
            <Input
              {...control}
              name="name"
              maxLength={NAME_MAX}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
        {rich && (
          <>
            <ImageUrlField
              inline={kind === 'authors' ? 'round' : 'square'}
              label="Imagen (opcional, URL)"
              error={errors.imageUrl}
              value={imageUrl}
              previewAlt={`Imagen de ${name.trim() || aboutKind}`}
              inputProps={{
                name: 'imageUrl',
                value: imageUrl,
                onChange: (event) => setImageUrl(event.target.value),
              }}
            />
            <Field
              label="Biografía"
              optional
              hint={`Se muestra en su página de la tienda. Hasta ${formatNumber(ABOUT_MAX)} caracteres.`}
              error={errors[aboutName]}
              aside={<CharacterCounter length={about.length} max={ABOUT_MAX} />}
            >
              {(control) => (
                <Textarea
                  {...control}
                  name={aboutName}
                  rows={4}
                  maxLength={ABOUT_MAX}
                  placeholder={`Unas líneas sobre ${aboutKind}${kind === 'authors' ? ' y sus obras' : ''}`}
                  value={about}
                  onChange={(event) => setAbout(event.target.value)}
                />
              )}
            </Field>
          </>
        )}
      </div>
    </FormDialog>
  )
}
