import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'

import { NotFoundPage } from '@/app/routes/NotFoundPage'
import { SideNav } from '@/shared/components/SideNav'
import { Breadcrumb } from '@/shared/ui/breadcrumb'

import { HELP_TOPIC_IDS, HELP_TOPICS, type HelpTopicId } from './help-topics'

const NAV_ITEMS = HELP_TOPIC_IDS.map((id) => ({
  label: HELP_TOPICS[id].label,
  to: `/help/${id}`,
  icon: HELP_TOPICS[id].icon,
}))

// The prototype's `.prose-help`: long text at reading width.
const PROSE =
  'text-[0.9375rem] leading-[1.7] text-muted-foreground [&_a]:font-semibold [&_a]:text-foreground [&_a]:underline [&_a]:decoration-border [&_a]:underline-offset-4 hover:[&_a]:decoration-current [&_h2]:mt-10 [&_h2]:scroll-mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-foreground [&_h2:first-child]:mt-0 [&_li+li]:mt-1.5 [&_li::marker]:text-muted-foreground [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:mt-3 [&_p]:text-pretty [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-5'

function isTopic(value: string | undefined): value is HelpTopicId {
  return HELP_TOPIC_IDS.some((id) => id === value)
}

/** `/help/:topic` (T30): static help with a side navigation. An unknown topic is the 404. */
export function HelpPage() {
  const { topic } = useParams()
  const { hash } = useLocation()
  const known = isTopic(topic)

  // A link such as `/help/privacy#cookies` lands on its section (the router does not scroll).
  useEffect(() => {
    if (known && hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [known, topic, hash])

  if (!known) return <NotFoundPage />
  const { label, intro, updated, body } = HELP_TOPICS[topic]

  return (
    <>
      <title>{`Mangateca · ${label}`}</title>
      <div className="pt-6">
        <Breadcrumb
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Ayuda', to: '/help/shipping' },
            { label },
          ]}
        />
      </div>
      <div className="grid items-start gap-6 pt-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
        <SideNav
          label="Temas de ayuda"
          header={<p className="px-3 text-sm font-bold">Ayuda</p>}
          items={NAV_ITEMS}
        />
        <article
          aria-labelledby="topic-title"
          className="max-w-2xl min-w-0 motion-safe:animate-enter"
        >
          <h1 id="topic-title" className="text-[2rem] font-extrabold tracking-tight">
            {label}
          </h1>
          <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">{intro}</p>
          {updated && (
            <p className="mt-1 text-[0.8125rem] text-muted-foreground">Actualizado el {updated}</p>
          )}
          <div className={`mt-10 ${PROSE}`}>{body}</div>
          <p className="mt-14 border-t pt-6 text-sm text-muted-foreground">
            ¿No encontraste lo que buscabas?{' '}
            <Link
              to="/contact"
              className="font-semibold text-foreground underline decoration-border underline-offset-4 hover:decoration-current"
            >
              Escríbenos
            </Link>
          </p>
        </article>
      </div>
    </>
  )
}
