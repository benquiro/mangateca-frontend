import { z } from 'zod'

import type {
  AdminProductDetailResponse,
  AdminProductOfferRequest,
  AdminProductOfferResponse,
  AdminProductRequest,
  AdminProductRequestType,
} from '@/shared/api/generated/model'

/** ISBN-10 (check digit 0-9 or X) or ISBN-13, with or without hyphens and spaces. */
export function isbnValid(value: string) {
  const digits = value.replace(/[-\s]/g, '').toUpperCase()
  if (/^\d{9}[\dX]$/.test(digits)) {
    const sum = [...digits].reduce(
      (total, char, index) => total + (char === 'X' ? 10 : Number(char)) * (10 - index),
      0,
    )
    return sum % 11 === 0
  }
  if (/^\d{13}$/.test(digits)) {
    const sum = [...digits].reduce(
      (total, char, index) => total + Number(char) * (index % 2 === 0 ? 1 : 3),
      0,
    )
    return sum % 10 === 0
  }
  return false
}

const positive = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => Number(value) > 0, message)

/** Messages as the prototype writes them (`18-admin-producto.html`, `validate`). */
export const productSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Escribe el título.')
      .max(300, 'Usa como máximo 300 caracteres.'),
    type: z.enum(['MANGA', 'COMIC', 'LIBRO']),
    synopsis: z.string().trim().min(1, 'Escribe la sinopsis.'),
    authors: z
      .array(z.object({ id: z.string(), name: z.string(), role: z.string() }))
      .min(1, 'Elige al menos un autor.'),
    publisherId: z.string().min(1, 'Elige la editorial.'),
    seriesId: z.string(),
    volumeNumber: z.string(),
    genreIds: z.array(z.string()).min(1, 'Elige al menos un género.'),
    language: z
      .string()
      .trim()
      .min(1, 'Escribe el idioma.')
      .max(35, 'Usa como máximo 35 caracteres.'),
    pageCount: positive('Escribe un número de páginas mayor que 0.'),
    publicationDate: z.string().min(1, 'Elige la fecha de publicación.'),
    isbn: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || isbnValid(value),
        'Revisa el ISBN: no es un ISBN-10 ni un ISBN-13 válido.',
      ),
    coverUrl: z
      .string()
      .trim()
      .regex(
        /^https:\/\/\S+$/,
        'Escribe la dirección de la portada; tiene que empezar por https://.',
      ),
    price: positive('Escribe un precio mayor que 0.'),
    images: z
      .array(z.object({ url: z.string(), altText: z.string() }))
      .max(10, 'Puedes añadir hasta 10 imágenes.'),
    onSale: z.boolean(),
    salePrice: z.string(),
    previousPrice: z.string(),
    saleFrom: z.string(),
    saleTo: z.string(),
  })
  .check((context) => {
    const { seriesId, volumeNumber } = context.value
    const problem = (path: string, message: string, input: unknown) =>
      context.issues.push({ code: 'custom', input, path: [path], message })
    if (seriesId && !(Number(volumeNumber) > 0)) {
      problem('volumeNumber', 'Escribe un número de volumen mayor que 0.', volumeNumber)
    }
    const sale = context.value
    if (sale.onSale) {
      if (!(Number(sale.salePrice) > 0)) {
        problem('salePrice', 'Escribe el precio de oferta.', sale.salePrice)
      }
      if (!(Number(sale.previousPrice) > Number(sale.salePrice))) {
        problem(
          'previousPrice',
          'El precio anterior tiene que ser mayor que el de oferta.',
          sale.previousPrice,
        )
      }
      if (!sale.saleFrom) problem('saleFrom', 'Elige desde cuándo está en oferta.', sale.saleFrom)
      if (!sale.saleTo) problem('saleTo', 'Elige hasta cuándo está en oferta.', sale.saleTo)
      else if (sale.saleFrom && sale.saleTo <= sale.saleFrom) {
        problem('saleTo', 'Tiene que ser posterior al inicio.', sale.saleTo)
      }
    }
  })

export type ProductFormValues = z.infer<typeof productSchema>

/** Field names the API can name in a 400, as they are called in the form. */
export const PRODUCT_FIELDS = [
  'title',
  'type',
  'synopsis',
  'publisherId',
  'seriesId',
  'volumeNumber',
  'language',
  'pageCount',
  'publicationDate',
  'isbn',
  'coverUrl',
  'price',
] as const satisfies readonly (keyof ProductFormValues)[]

/** Calendar days are sent as the start of that day in the browser's time zone (Chile for the admins). */
export function dayToInstant(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date).toISOString()
}

export function instantToDay(instant: string) {
  const date = new Date(instant)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** The offer the form edits: the one in force, or else the next one to start. Finished offers are left alone. */
export function pickOffer(offers: AdminProductOfferResponse[] | undefined) {
  const now = Date.now()
  return (
    offers?.find((offer) => offer.active) ??
    offers
      ?.filter((offer) => offer.startsAt && new Date(offer.startsAt).getTime() > now)
      .sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''))[0]
  )
}

export function toFormValues(
  product?: AdminProductDetailResponse,
  offer?: AdminProductOfferResponse,
): ProductFormValues {
  return {
    title: product?.title ?? '',
    type: product?.type ?? 'MANGA',
    synopsis: product?.synopsis ?? '',
    authors: (product?.authors ?? []).map(({ id = '', name = '' }) => ({
      id,
      name,
      role: product?.authorRoles?.[id] ?? '',
    })),
    publisherId: product?.publisher?.id ?? '',
    seriesId: product?.series?.id ?? '',
    volumeNumber: product?.volumeNumber == null ? '' : String(product.volumeNumber),
    genreIds: (product?.genres ?? []).map((genre) => genre.id ?? ''),
    language: product?.language ?? '',
    pageCount: product?.pageCount == null ? '' : String(product.pageCount),
    publicationDate: product?.publicationDate ?? '',
    isbn: product?.isbn ?? '',
    coverUrl: product?.coverUrl ?? '',
    price: product?.price == null ? '' : String(product.price),
    images: (product?.images ?? []).map(({ url = '', altText = '' }) => ({ url, altText })),
    onSale: Boolean(offer),
    salePrice: offer?.salePrice == null ? '' : String(offer.salePrice),
    previousPrice: offer?.previousPrice == null ? '' : String(offer.previousPrice),
    saleFrom: offer?.startsAt ? instantToDay(offer.startsAt) : '',
    saleTo: offer?.endsAt ? instantToDay(offer.endsAt) : '',
  }
}

export function toRequest(values: ProductFormValues, version: number): AdminProductRequest {
  const isbn = values.isbn.trim()
  // An author without a role has no entry; leaving the map out removes every role.
  const entries = values.authors.flatMap(({ id, role }) => (role ? [[id, role]] : []))
  const roles = entries.length
    ? (Object.fromEntries(entries) as AdminProductRequest['authorRoles'])
    : undefined
  return {
    title: values.title.trim(),
    type: values.type as AdminProductRequestType,
    synopsis: values.synopsis.trim(),
    authorIds: values.authors.map((author) => author.id),
    ...(roles && { authorRoles: roles }),
    publisherId: values.publisherId,
    ...(values.seriesId && {
      seriesId: values.seriesId,
      volumeNumber: Number(values.volumeNumber),
    }),
    genreIds: values.genreIds,
    language: values.language.trim(),
    pageCount: Number(values.pageCount),
    publicationDate: values.publicationDate,
    ...(isbn && { isbn }),
    coverUrl: values.coverUrl.trim(),
    price: Number(values.price),
    version,
  }
}

export function offerToRequest(values: ProductFormValues): AdminProductOfferRequest {
  return {
    salePrice: Number(values.salePrice),
    previousPrice: Number(values.previousPrice),
    startsAt: dayToInstant(values.saleFrom),
    endsAt: dayToInstant(values.saleTo),
  }
}

export const imagesOf = (values: ProductFormValues) => ({ images: values.images })

export const offerFieldsOf = ({
  onSale,
  salePrice,
  previousPrice,
  saleFrom,
  saleTo,
}: ProductFormValues) => ({ onSale, salePrice, previousPrice, saleFrom, saleTo })

/** The offer part of the form; with the switch off, whatever was typed in it does not count. */
export function offerOf(values: ProductFormValues) {
  return values.onSale ? offerFieldsOf(values) : { onSale: false }
}

/** What `PUT /admin/products/{id}` saves: everything but the gallery and the offer, which have their own calls. */
export function coreOf(values: ProductFormValues) {
  const core: Partial<ProductFormValues> = { ...values }
  for (const key of [
    'images',
    'onSale',
    'salePrice',
    'previousPrice',
    'saleFrom',
    'saleTo',
  ] as const) {
    delete core[key]
  }
  return core
}

/** Same content, whatever the order of the keys. */
export function sameValues(a: object, b: object) {
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  return [...keys].every((key) => JSON.stringify(left[key]) === JSON.stringify(right[key]))
}
