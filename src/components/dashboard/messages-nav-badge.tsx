'use client'

import { useEffect, useState } from 'react'

import { SidebarMenuBadge } from '@/components/ui/sidebar'

import type { NotificationsPayload } from '@/features/notifications'

const POLL_INTERVAL_MS = 20_000

/**
 * Polls /api/notifications and renders the "conversations awaiting your
 * reply" count next to the Messages nav item. Pauses while the tab is
 * hidden so multiple consumers (this + the bell dropdown) aren't piling
 * requests in the background.
 */
export const MessagesNavBadge = () => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null
    let cancelled = false

    const refresh = async () => {
      try {
        const res = await fetch('/api/notifications', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as NotificationsPayload
        if (!cancelled) setCount(data.unreadMessageCount ?? 0)
      } catch {
        // swallow — we'll retry on the next tick
      }
    }

    const start = () => {
      if (timer !== null) return
      refresh()
      timer = setInterval(refresh, POLL_INTERVAL_MS)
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
      cancelled = true
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  if (count === 0) return null

  return (
    <SidebarMenuBadge className='bg-primary rounded-full font-medium !text-white peer-hover/menu-button:!text-white peer-data-active/menu-button:!text-white'>
      {count > 99 ? '99+' : count}
    </SidebarMenuBadge>
  )
}
