import Link from 'next/link'

import { cn } from '@/lib/utils'

import { UserAvatar } from '@/components/global/user-avatar'

import type { ConversationSummary } from '@/features/messages/types'
import { formatRelativeShort } from '@/features/messages/utils'

type ConversationListItemProps = {
  conversation: ConversationSummary
  isActive: boolean
}

export const ConversationListItem = ({ conversation, isActive }: ConversationListItemProps) => {
  const { otherUser, lastMessage, unreadCount, conversationId } = conversation
  const preview = lastMessage.isMine ? `You: ${lastMessage.content}` : lastMessage.content
  const isUnread = unreadCount > 0

  return (
    <Link
      href={`/messages/${conversationId}`}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'relative flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
        'hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isActive && 'bg-accent',
      )}
    >
      <div className='relative shrink-0'>
        <UserAvatar
          name={otherUser.name}
          image={otherUser.image}
          seed={otherUser.id}
          className='size-10 rounded-full'
        />
        <span className='ring-card absolute right-0 bottom-0 block size-2.5 rounded-full bg-green-500 ring-2' />
      </div>

      <div className='flex min-w-0 flex-1 flex-col'>
        <div className='flex items-center justify-between gap-2'>
          <span
            className={cn(
              'truncate text-sm',
              isUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground',
            )}
          >
            {otherUser.name}
          </span>
          <span className='text-muted-foreground shrink-0 text-xs'>
            {formatRelativeShort(lastMessage.timestamp)}
          </span>
        </div>
        <div className='flex items-center justify-between gap-2'>
          <span
            className={cn(
              'truncate text-xs',
              isUnread ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {preview}
          </span>
          {isUnread && (
            <span className='bg-primary text-primary-foreground flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-medium'>
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
