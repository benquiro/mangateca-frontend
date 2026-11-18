import { useEffect, useState } from 'react'

/**
 * Whole seconds left until `deadline` (an ISO instant), recalculated each second from the clock
 * so a sleeping tab catches up. `null` while there is no deadline; never below 0.
 */
export function useCountdown(deadline?: string | null) {
  const target = deadline ? new Date(deadline).getTime() : null
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (target === null) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [target])

  if (target === null || Number.isNaN(target)) return null
  return Math.max(0, Math.ceil((target - now) / 1000))
}
