'use client'

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { SearchIcon } from 'lucide-react'

import { Input } from '@/components/ui/input'

import type { ConversationSummary } from '@/features/messages/types'

import { ConversationListItem } from './conversation-list-item'

type ConversationListProps = {
  conversations: ConversationSummary[]
  selectedId: string | null
}

const matches = (c: ConversationSummary, q: string) => {
  const lower = q.toLowerCase()
  return (
    c.otherUser.name.toLowerCase().includes(lower) ||
    c.lastMessage.content.toLowerCase().includes(lower)
  )
}

export const ConversationList = ({ conversations, selectedId }: ConversationListProps) => {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const searchRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = deferredQuery.trim()
    if (!q) return conversations
    return conversations.filter(c => matches(c, q))
  }, [conversations, deferredQuery])

  // `/` focuses the conversation search from anywhere in the messages surface,
  // unless the user is already typing somewhere else.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== '/') return
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      const isEditable = target?.isContentEditable
      if (tag === 'INPUT' || tag === 'TEXTAREA' || isEditable) return
      e.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const hasConversations = conversations.length > 0
  const trimmedQuery = deferredQuery.trim()

  return (
    <div className='bg-card flex h-full w-full flex-col border-r'>
      <div className='flex flex-col gap-3 border-b p-4'>
        <h2 className='text-lg font-semibold'>Messages</h2>
        {hasConversations && (
          <div className='relative'>
            <SearchIcon className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
            <Input
              ref={searchRef}
              type='search'
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder='Search conversations'
              className='bg-background h-9 pl-8'
              aria-label='Search conversations'
            />
          </div>
        )}
      </div>

      <div className='flex-1 overflow-y-auto p-2'>
        {!hasConversations ? (
          <p className='text-muted-foreground px-3 py-6 text-center text-sm'>
            No conversations yet. Send a message from someone&apos;s profile to start one.
          </p>
        ) : filtered.length === 0 ? (
          <p className='text-muted-foreground px-3 py-6 text-center text-sm'>
            No matches for &ldquo;{trimmedQuery}&rdquo;
          </p>
        ) : (
          <ul className='flex flex-col gap-1.5'>
            {filtered.map(conversation => (
              <li key={conversation.conversationId}>
                <ConversationListItem
                  conversation={conversation}
                  isActive={selectedId === conversation.conversationId}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
