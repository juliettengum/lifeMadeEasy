'use client'

import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, UIEvent } from 'react'

import { cn } from '@/lib/utils'

import { NewMessagePill } from './new-message-pill'

type ThreadScrollProps = {
  children: ReactNode
  className?: string
  /** Changes when the conversation changes — triggers an instant jump to bottom. */
  conversationKey: string
  /** Identifies the newest message. Used to decide auto-scroll vs. show pill. */
  lastMessageId: string | null
  /** Whether the newest message was sent by the current user — always auto-scrolls. */
  lastMessageIsMine: boolean
}

const BOTTOM_THRESHOLD_PX = 24

/**
 * Scroll container for a thread.
 * - Content sticks to the bottom (against the composer) even when the thread
 *   is short, via `min-h-full` + `justify-end` on the inner wrapper. This
 *   works reliably when content grows beyond the container too (scrolls
 *   normally, with the latest message at the bottom).
 * - Instant jump to bottom when the conversation changes (before paint).
 * - Auto-scroll to bottom on new message when the user is already near the
 *   bottom, or when they sent it themselves. Otherwise surfaces a floating
 *   pill indicating unread below.
 */
export const ThreadScroll = ({
  children,
  className,
  conversationKey,
  lastMessageId,
  lastMessageIsMine,
}: ThreadScrollProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const isAtBottomRef = useRef(true)
  const prevLastIdRef = useRef<string | null>(null)
  const [pendingBelow, setPendingBelow] = useState(0)

  const scrollToBottom = useCallback((smooth = false) => {
    const el = ref.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
  }, [])

  useLayoutEffect(() => {
    scrollToBottom(false)
    isAtBottomRef.current = true
    prevLastIdRef.current = lastMessageId
    // setState inside useLayoutEffect is the idiomatic way to sync to an
    // imperative DOM side-effect (scroll position) — not a cascading-render
    // anti-pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingBelow(0)
  }, [conversationKey, scrollToBottom, lastMessageId])

  useLayoutEffect(() => {
    if (lastMessageId === prevLastIdRef.current) return
    prevLastIdRef.current = lastMessageId

    if (lastMessageIsMine || isAtBottomRef.current) {
      scrollToBottom(true)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPendingBelow(0)
    } else {
      setPendingBelow(prev => prev + 1)
    }
  }, [lastMessageId, lastMessageIsMine, scrollToBottom])

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight
    const atBottom = distance < BOTTOM_THRESHOLD_PX
    isAtBottomRef.current = atBottom
    if (atBottom && pendingBelow > 0) setPendingBelow(0)
  }

  const handlePillClick = () => {
    scrollToBottom(true)
    setPendingBelow(0)
  }

  return (
    <div className='relative flex min-h-0 flex-1 flex-col'>
      <div
        ref={ref}
        onScroll={handleScroll}
        className='flex-1 overflow-y-auto overscroll-contain'
      >
        <div
          aria-live='polite'
          aria-relevant='additions text'
          className={cn('flex min-h-full flex-col justify-end', className)}
        >
          {children}
        </div>
      </div>
      {pendingBelow > 0 && <NewMessagePill count={pendingBelow} onClick={handlePillClick} />}
    </div>
  )
}
