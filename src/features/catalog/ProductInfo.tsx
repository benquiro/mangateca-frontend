import { ChevronDown } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import type { ProductDetailResponse } from '@/shared/api/generated/model'
import { AUTHOR_ROLE_LABELS } from '@/shared/domain/product/authorRoles'
import { Stars } from '@/shared/domain/product/Stars'
import { formatDate, formatNumber, formatRating, pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

import { TYPE_LABELS } from './product-types'

/** `es` → `Español`. A value that is not a language code stays as the API wrote it. */
function languageName(code: string) {
  try {
    const name = new Intl.DisplayNames('es', { type: 'language' }).of(code)
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : code
  } catch {
    return code
  }
}

const link = 'underline-offset-4 hover:underline'

/** Series line, title, authors and the rating that leads to the reviews. */
export function ProductHeader({ product }: { product: ProductDetailResponse }) {
  const { series, volumeNumber, authors = [], rating } = product
  const count = rating?.count ?? 0
  return (
    <>
      {series?.id && (
        <Link
          to={`/series/${series.id}`}
          className={cn('text-sm font-semibold text-brand-ink', link)}
        >
          {series.name}
          {volumeNumber != null &&
            ` · Volumen ${volumeNumber}${series.volumeCount ? ` de ${series.volumeCount}` : ''}`}
        </Link>
      )}
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-balance">{product.title}</h1>
      {authors.length > 0 && (
        <p className="mt-2 text-[0.9375rem] text-muted-foreground">
          de{' '}
          {authors.map((author, index) => (
            <span key={author.id}>
              {index > 0 && (index === authors.length - 1 ? ' y ' : ', ')}
              <Link
                to={`/authors/${author.id}`}
                className={cn('font-semibold text-foreground', link)}
              >
                {author.name}
              </Link>
              {author.role && (
                <span className="text-[0.8125rem]">
                  {' '}
                  ({AUTHOR_ROLE_LABELS[author.role].toLowerCase()})
                </span>
              )}
            </span>
          ))}
        </p>
      )}
      {count > 0 && (
        <a href="#reviews" className="mt-3 inline-flex items-center gap-2 rounded-md text-sm">
          <Stars value={rating?.average ?? 0} />
          <span className="font-bold tabular-nums">{formatRating(rating?.average ?? 0)}</span>
          <span className={cn('text-muted-foreground', link)}>
            {pluralize(count, 'valoración', 'valoraciones')}
          </span>
        </a>
      )}
    </>
  )
}

/** Synopsis cut to 4 lines; "Leer más" only appears when the text is actually cut. */
export function Synopsis({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef<HTMLParagraphElement>(null)
  const [clamped, setClamped] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || open) return
    const measure = () => setClamped(element.scrollHeight > element.clientHeight)
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(element)
    window.addEventListener('resize', measure)
    void document.fonts?.ready.then(measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [text, open])

  return (
    <div className="mt-8">
      <h2 className="text-base font-bold">Sinopsis</h2>
      <p
        id={id}
        ref={ref}
        className={cn(
          'mt-2 text-[0.9375rem] leading-relaxed text-pretty whitespace-pre-line text-foreground/85',
          !open && 'line-clamp-4',
        )}
      >
        {text}
      </p>
      {(clamped || open) && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={cn(
            'mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-ink',
            link,
          )}
        >
          {open ? 'Leer menos' : 'Leer más'}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-4 transition-[rotate] duration-200 ease-(--ease-out-soft)',
              open && 'rotate-180',
            )}
          />
        </button>
      )}
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-end font-semibold">{children}</dd>
    </div>
  )
}

/** Two-column table: publisher, type, genres, language, pages, date, ISBN and series. */
export function ProductDetails({ product }: { product: ProductDetailResponse }) {
  const { publisher, genres = [], series } = product
  return (
    <div className="mt-8">
      <h2 className="text-base font-bold">Detalles</h2>
      <dl className="mt-3 grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2">
        {publisher?.id && (
          <Row label="Editorial">
            <Link to={`/publishers/${publisher.id}`} className={link}>
              {publisher.name}
            </Link>
          </Row>
        )}
        {product.type && <Row label="Tipo">{TYPE_LABELS[product.type]?.label ?? product.type}</Row>}
        {genres.length > 0 && (
          <Row label="Géneros">
            {genres.map((genre, index) => (
              <span key={genre.id}>
                {index > 0 && ', '}
                <Link to={`/catalog?genreId=${genre.id}`} className={link}>
                  {genre.name}
                </Link>
              </span>
            ))}
          </Row>
        )}
        {product.language && <Row label="Idioma">{languageName(product.language)}</Row>}
        {product.pageCount ? (
          <Row label="Páginas">
            <span className="tabular-nums">{formatNumber(product.pageCount)}</span>
          </Row>
        ) : null}
        {product.publicationDate && (
          <Row label="Publicación">
            <span className="tabular-nums">{formatDate(product.publicationDate)}</span>
          </Row>
        )}
        {product.isbn && (
          <Row label="ISBN">
            <span className="tabular-nums">{product.isbn}</span>
          </Row>
        )}
        {series?.id && (
          <Row label="Serie">
            <Link to={`/series/${series.id}`} className={link}>
              {series.name}
            </Link>
          </Row>
        )}
      </dl>
    </div>
  )
}
