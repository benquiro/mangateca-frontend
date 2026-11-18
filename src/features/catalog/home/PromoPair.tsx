import { ArrowRight, Bell } from 'lucide-react'
import { Link } from 'react-router'

import { useGetCollection } from '@/shared/api/generated/endpoints/collections/collections'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'

import { COLLECTOR_SLUG } from './queries'

const TILT = ['-rotate-[8deg] translate-y-6', '-translate-y-2', 'rotate-[8deg] translate-y-8']

/** The dark promotion card: the collector collection's title, text and three covers. */
function CollectorCard() {
  const collection = useGetCollection(COLLECTOR_SLUG)
  const covers = (collection.data?.products ?? []).slice(0, TILT.length)
  if (!collection.data || covers.length === 0) return null
  return (
    <Link
      to={`/collections/${COLLECTOR_SLUG}`}
      className="group relative flex min-h-72 overflow-hidden rounded-2xl bg-[oklch(0.2_0.01_170)] p-8 text-white shadow-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:p-10"
    >
      <div className="relative z-10 max-w-[15rem]">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">Coleccionismo</p>
        <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-balance">
          {collection.data.title}
        </h2>
        {collection.data.description && (
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            {collection.data.description}
          </p>
        )}
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold">
          Ver ediciones
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-[translate] duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
          />
        </span>
      </div>
      <div aria-hidden="true" className="absolute end-8 -bottom-10 hidden items-end gap-4 md:flex">
        {covers.map((product, index) => (
          <ProductCover
            key={product.id}
            coverUrl={product.coverUrl}
            className={cn(
              'w-28 shadow-lift transition-[translate,rotate] duration-500 ease-out-soft motion-safe:group-hover:-translate-y-4',
              TILT[index],
            )}
          />
        ))}
      </div>
    </Link>
  )
}

/** Promotions: the collector editions (hidden if the collection is missing) and restock alerts. */
export function PromoPair() {
  return (
    <section
      aria-label="Promociones"
      className="mt-20 grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:[&:has(>:only-child)]:grid-cols-1"
    >
      <CollectorCard />
      <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-card p-8 shadow-border md:p-10">
        <div
          aria-hidden="true"
          className="absolute -end-10 -top-10 size-48 rounded-full bg-primary/15 blur-2xl"
        />
        <div className="relative">
          <span className="grid size-11 place-items-center rounded-lg bg-accent text-brand-ink">
            <Bell aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-5 text-2xl leading-tight font-bold tracking-tight text-balance">
            ¿Se agotó lo que buscabas? Te avisamos en cuanto vuelva
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Activa un aviso desde la ficha de cualquier título agotado y te llega un correo.
          </p>
        </div>
        <Button asChild variant="secondary" className="relative mt-6 self-start">
          <Link to="/account/profile">Elegir mis correos</Link>
        </Button>
      </div>
    </section>
  )
}
