import type { ComponentProps } from 'react'

/** Trap for bots: a person neither sees it nor reaches it with the keyboard. The backend drops filled ones. */
export function HoneypotInput(props: Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <input
      type="text"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="absolute -start-[9999px] size-0 opacity-0"
      {...props}
    />
  )
}
