import type { ReactNode } from 'react'

import { Carousel } from '@/shared/components/Carousel'
import { Reveal } from '@/shared/components/Reveal'
import { SectionHeader } from '@/shared/components/SectionHeader'
import { cn } from '@/shared/lib/utils'

/** One slide of a product row: a card 11.5rem wide. `current` outlines the cover of the title being read. */
export function ProductSlide({
  current = false,
  children,
}: {
  current?: boolean
  children: ReactNode
}) {
  return (
    <li
      data-current={current ? '' : undefined}
      className={cn(
        'w-[11.5rem] shrink-0 snap-start pt-2',
        current &&
          '[&_.product-card-cover]:outline-2 [&_.product-card-cover]:outline-offset-[3px] [&_.product-card-cover]:outline-foreground',
      )}
    >
      {children}
      {current && <p className="sr-only">(estás viendo este volumen)</p>}
    </li>
  )
}

/** Section of a product page or the home: header, arrows and a row of `ProductSlide`s. */
export function ProductCarouselSection({
  eyebrow,
  title,
  link,
  toolbar,
  children,
}: {
  eyebrow: string
  title: string
  link?: { label: string; to: string }
  toolbar?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="mt-20 scroll-mt-6">
      <Reveal>
        <Carousel
          label={title}
          toolbar={toolbar}
          header={<SectionHeader eyebrow={eyebrow} title={title} action={link} />}
        >
          {children}
        </Carousel>
      </Reveal>
    </section>
  )
}
