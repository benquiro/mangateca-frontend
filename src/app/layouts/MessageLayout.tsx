import type { ReactNode } from 'react'

/** Centered column with no box, for one result screen (404, error, newsletter). */
export function MessageLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[28rem] pt-20 sm:pt-28">{children}</div>
}
