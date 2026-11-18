import type { ReactNode } from 'react'

/** Centered column with no box, for one result screen (404, error, newsletter). */
export function MessageLayout({ children }: { children: ReactNode }) {
  return (
    <div data-slot="message-layout" className="mx-auto max-w-[28rem] py-24">
      {children}
    </div>
  )
}
