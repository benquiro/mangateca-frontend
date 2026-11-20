import { z } from 'zod'

import type {
  AdminProductDetailResponse,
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
      .array(z.object({ id: z.string(), name: z.string() }))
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
  })
  .check((context) => {
    const { seriesId, volumeNumber } = context.value
    if (seriesId && !(Number(volumeNumber) > 0)) {
      context.issues.push({
        code: 'custom',
        input: volumeNumber,
        path: ['volumeNumber'],
        message: 'Escribe un número de volumen mayor que 0.',
      })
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

export function toFormValues(product?: AdminProductDetailResponse): ProductFormValues {
  return {
    title: product?.title ?? '',
    type: product?.type ?? 'MANGA',
    synopsis: product?.synopsis ?? '',
    authors: (product?.authors ?? []).map(({ id = '', name = '' }) => ({ id, name })),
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
  }
}

export function toRequest(values: ProductFormValues, version: number): AdminProductRequest {
  const isbn = values.isbn.trim()
  return {
    title: values.title.trim(),
    type: values.type as AdminProductRequestType,
    synopsis: values.synopsis.trim(),
    authorIds: values.authors.map((author) => author.id),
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

/** Everything but the gallery: the part that `PUT /admin/products/{id}` saves. */
export function coreOf(values: ProductFormValues) {
  const core: Partial<ProductFormValues> = { ...values }
  delete core.images
  return core
}

/** Same content, whatever the order of the keys. */
export function sameValues(a: object, b: object) {
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  return [...keys].every((key) => JSON.stringify(left[key]) === JSON.stringify(right[key]))
}
