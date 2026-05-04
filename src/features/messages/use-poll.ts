'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Re-fetches the route's server data at a fixed interval via router.refresh()
 * so server-rendered surfaces feel near real-time without sockets. Pauses
 * while the tab is hidden so we don't waste requests when the user is away.
 *
 * useOptimistic state in consumers is preserved across refreshes — Next.js
 * just streams new server props into the existing client tree.
 */
export const usePoll = (intervalMs: number) => {
  const router = useRouter()

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null

    const start = () => {
      if (timer !== null) return
      timer = setInterval(() => router.refresh(), intervalMs)
    }
    const stop = () => {
      if (timer === null) return
      clearInterval(timer)
      timer = null
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') stop()
      else start()
    }

    if (document.visibilityState === 'visible') start()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [router, intervalMs])
}
