'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'

import type { ConversationSummary } from '@/features/messages/types'
import { usePoll } from '@/features/messages/use-poll'

import { ConversationList } from './conversation-list'
import { MessagesEmpty } from './messages-empty'

type MessagesShellProps = {
  conversations: ConversationSummary[]
  children: ReactNode
}

/**
 * Persistent split-view. Rendered inside the route's `layout.tsx` so the
 * conversation list never unmounts when navigating between threads.
 * Conversations are server-fetched in the layout and flow down as a prop —
 * `router.refresh()` after a send/edit/delete re-hydrates the list.
 */
export const MessagesShell = ({ conversations, children }: MessagesShellProps) => {
  const pathname = usePathname()

  // Near real-time inbox refresh — covers the case where no thread is open
  // (Thread polls faster on its own when active).
  usePoll(8000)

  const segments = pathname.split('/').filter(Boolean)
  const selectedId = segments[0] === 'messages' && segments[1] ? segments[1] : null
  const hasSelection = selectedId !== null

  if (conversations.length === 0 && !hasSelection) {
    return (
      <div className='-mx-4 -my-6 flex min-h-0 flex-1 items-center justify-center rounded-lg sm:-mx-6'>
        <MessagesEmpty />
      </div>
    )
  }

  return (
    <div className='-mx-4 -my-6 flex min-h-0 flex-1 overflow-hidden rounded-lg sm:-mx-6'>
      <div
        className={cn(
          'h-full w-full min-w-0 md:block md:w-[340px] md:shrink-0',
          hasSelection && 'hidden md:block',
        )}
      >
        <ConversationList conversations={conversations} selectedId={selectedId} />
      </div>
      <div
        className={cn(
          'h-full min-w-0 flex-1 md:block',
          hasSelection ? 'block' : 'hidden md:block',
        )}
      >
        {children}
      </div>
    </div>
  )
}
