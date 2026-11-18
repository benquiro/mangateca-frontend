import type { ReactNode } from 'react'

import { Carousel } from '@/shared/components/Carousel'
import { SectionHeader } from '@/shared/components/SectionHeader'
import { cn } from '@/shared/lib/utils'

/** One slide of a product row: a card 11.5rem wide. `current` marks the title being read. */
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
        'w-[11.5rem] shrink-0 snap-start rounded-sm pt-2',
        current && 'outline-2 outline-offset-4 outline-foreground',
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
      <Carousel
        label={title}
        toolbar={toolbar}
        header={<SectionHeader eyebrow={eyebrow} title={title} action={link} />}
      >
        {children}
      </Carousel>
    </section>
  )
}
