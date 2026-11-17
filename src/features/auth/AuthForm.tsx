import type { ReactNode } from 'react'

/** Title and body of a sign-in form; it fades in like the prototype (8px, 300 ms). */
export function AuthForm({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="motion-safe:animate-enter">
      <title>{`Mangateca · ${title}`}</title>
      <h1 className="mb-7 text-3xl font-extrabold tracking-tight">{title}</h1>
      {children}
    </div>
  )
}
