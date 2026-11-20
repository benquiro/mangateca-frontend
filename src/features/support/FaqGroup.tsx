import { ChevronDown } from 'lucide-react'
import { useId, type ReactNode } from 'react'

/** A group of questions in one white card; each is a `<details>`, so several can be open at once. */
export function FaqGroup({
  title,
  items,
}: {
  title: string
  items: readonly (readonly [question: string, answer: ReactNode])[]
}) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="!text-base font-bold !text-foreground">
        {title}
      </h2>
      <div className="mt-3 divide-y rounded-2xl bg-card px-5 shadow-border">
        {items.map(([question, answer]) => (
          <details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-[0.9375rem] leading-normal font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-(--ease-out-soft) group-open:rotate-180"
              />
            </summary>
            <div className="-mt-1 pb-5 motion-safe:group-open:animate-enter">{answer}</div>
          </details>
        ))}
      </div>
    </section>
  )
}
