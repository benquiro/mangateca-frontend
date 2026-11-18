import { useEffect, useState } from 'react'

/**
 * Guards what the user wrote. While `isDirty`, closing the tab asks first (`beforeunload`), and
 * `requestClose` asks "¿Descartar…?" instead of closing a dialog: render the question while
 * `confirming` is true. Leaving the route (`useBlocker`) arrives with the first full-page form.
 */
export function useUnsavedChanges(isDirty: boolean) {
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  return {
    confirming,
    /** Closes at once when nothing was written; otherwise asks first. */
    requestClose(close: () => void) {
      if (isDirty) setConfirming(true)
      else close()
    },
    keepEditing: () => setConfirming(false),
  }
}
