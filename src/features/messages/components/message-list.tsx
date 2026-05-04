import type { ChatParticipant, MessageView } from '@/features/messages/types'
import { formatDayDivider, isSameDay } from '@/features/messages/utils'

import { MessageBubble } from './message-bubble'
import { MessageDayDivider } from './message-day-divider'
import { ThreadScroll } from './thread-scroll'

type MessageListProps = {
  messages: MessageView[]
  otherUser: ChatParticipant
  selfUser: ChatParticipant
  onReply: (message: MessageView) => void
  onEdit: (id: string, content: string) => void
  onDelete: (id: string) => void
}

// Consecutive messages from the same sender within a short window render as a
// single burst: one avatar, one trailing timestamp.
const BURST_WINDOW_MS = 5 * 60_000

type RenderRow =
  | { kind: 'divider'; id: string; label: string }
  | {
      kind: 'bubble'
      id: string
      message: MessageView
      showAvatar: boolean
      showTimestamp: boolean
    }

const buildRows = (messages: MessageView[]): RenderRow[] => {
  const rows: RenderRow[] = []
  for (let i = 0; i < messages.length; i++) {
    const current = messages[i]!
    const prev = messages[i - 1]
    const next = messages[i + 1]

    const isDayBoundary = !prev || !isSameDay(prev.timestamp, current.timestamp)
    if (isDayBoundary) {
      rows.push({
        kind: 'divider',
        id: `divider-${current.id}`,
        label: formatDayDivider(current.timestamp),
      })
    }

    const endsBurst =
      !next ||
      next.isMine !== current.isMine ||
      !isSameDay(next.timestamp, current.timestamp) ||
      next.timestamp.getTime() - current.timestamp.getTime() > BURST_WINDOW_MS

    rows.push({
      kind: 'bubble',
      id: current.id,
      message: current,
      showAvatar: endsBurst,
      showTimestamp: endsBurst,
    })
  }
  return rows
}

export const MessageList = ({ messages, otherUser, selfUser, onReply, onEdit, onDelete }: MessageListProps) => {
  const firstName = otherUser.name.trim().split(/\s+/)[0]
  const lastMessage = messages[messages.length - 1]

  if (messages.length === 0) {
    return (
      <div className='flex flex-1 items-center justify-center px-6 py-10'>
        <p className='text-muted-foreground text-sm'>
          Say hi to {firstName} — start the conversation.
        </p>
      </div>
    )
  }

  const rows = buildRows(messages)

  return (
    <ThreadScroll
      className='gap-1 px-4 py-6 sm:px-6'
      conversationKey={otherUser.id}
      lastMessageId={lastMessage ? lastMessage.id : null}
      lastMessageIsMine={lastMessage ? lastMessage.isMine : false}
    >
      {rows.map(row =>
        row.kind === 'divider' ? (
          <MessageDayDivider key={row.id} label={row.label} />
        ) : (
          <MessageBubble
            key={row.id}
            message={row.message}
            otherUser={otherUser}
            selfUser={selfUser}
            showAvatar={row.showAvatar}
            showTimestamp={row.showTimestamp}
            onReply={onReply}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
      )}
    </ThreadScroll>
  )
}
