import { useEffect, useRef, useState } from 'react'

/**
 * Puts the focus on the page title (`h1` with `tabIndex={-1}`) after something that held it left the
 * page: a handled message, a filter tag, a cleared search. Without it the focus falls to `<body>`.
 */
export function useTitleFocus() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [requests, setRequests] = useState(0)
  useEffect(() => {
    if (requests) titleRef.current?.focus()
  }, [requests])
  return { titleRef, focusTitle: () => setRequests((count) => count + 1) }
}
