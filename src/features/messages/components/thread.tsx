'use client'

import { useEffect, useState, useOptimistic, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import type {
  ChatParticipant,
  ConversationDetail,
  MessageView,
  ReplyPreview,
} from '@/features/messages/types'
import { usePoll } from '@/features/messages/use-poll'

import { Composer } from './composer'
import { MessageList } from './message-list'
import { ThreadHeader } from './thread-header'

type ThreadProps = {
  detail: ConversationDetail
  selfUser: ChatParticipant
}

type OptimisticAction =
  | { type: 'add'; message: MessageView }
  | { type: 'edit'; id: string; content: string }
  | { type: 'delete'; id: string }

const applyOptimistic = (state: MessageView[], action: OptimisticAction): MessageView[] => {
  switch (action.type) {
    case 'add':
      return [...state, action.message]
    case 'edit':
      return state.map((m) =>
        m.id === action.id ? { ...m, content: action.content } : m,
      )
    case 'delete':
      return state.filter((m) => m.id !== action.id)
  }
}

const buildReplyPreview = (
  target: MessageView,
  otherUser: ChatParticipant,
): ReplyPreview => ({
  id: target.id,
  content: target.content,
  fromMe: target.isMine,
  senderName: target.isMine ? 'You' : otherUser.name,
})

export const Thread = ({ detail, selfUser }: ThreadProps) => {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [replyingTo, setReplyingTo] = useState<ReplyPreview | null>(null)

  // Near real-time: re-fetch the thread every 3s while open so messages from
  // the other side appear without a manual refresh.
  usePoll(3000)

  // Mark inbound messages read whenever the thread mounts or the server
  // detail changes (each poll delivers a new `detail.messages` array
  // reference even when contents are equal — good enough for debouncing).
  // Endpoint is idempotent; if nothing's unread, it's a cheap no-op UPDATE.
  const otherUserId = detail.otherUser.id
  const latestInboundId = detail.messages
    .filter((m) => !m.isMine)
    .at(-1)?.id
  useEffect(() => {
    if (!latestInboundId) return
    const controller = new AbortController()
    fetch(`/api/messages/${otherUserId}/read`, {
      method: 'POST',
      signal: controller.signal,
    }).catch(() => {
      // Best-effort — a missed mark-read will be retried on the next poll.
    })
    return () => controller.abort()
  }, [otherUserId, latestInboundId])

  const [optimisticMessages, dispatchOptimistic] = useOptimistic<
    MessageView[],
    OptimisticAction
  >(detail.messages, applyOptimistic)

  const handleReply = (target: MessageView) => {
    setReplyingTo(buildReplyPreview(target, detail.otherUser))
  }

  const handleCancelReply = () => setReplyingTo(null)

  const handleSend = async (content: string) => {
    const trimmed = content.trim()
    if (!trimmed) return
    const tempId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const replyContext = replyingTo

    startTransition(async () => {
      dispatchOptimistic({
        type: 'add',
        message: {
          id: tempId,
          content: trimmed,
          timestamp: new Date(),
          isMine: true,
          replyTo: replyContext ?? undefined,
        },
      })

      try {
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            receiverId: detail.otherUser.id,
            content: trimmed,
            replyToMessageId: replyContext?.id,
          }),
        })
        if (!res.ok) {
          toast.error("Message didn't send", {
            description: 'Please try again.',
          })
          return
        }
        setReplyingTo(null)
        router.refresh()
      } catch {
        toast.error("Message didn't send", {
          description: 'Network error. Please try again.',
        })
      }
    })
  }

  const handleEdit = async (id: string, content: string) => {
    const trimmed = content.trim()
    if (!trimmed) return

    startTransition(async () => {
      dispatchOptimistic({ type: 'edit', id, content: trimmed })
      try {
        const res = await fetch(`/api/messages/item/${id}`, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ content: trimmed }),
        })
        if (!res.ok) {
          toast.error("Couldn't edit message", { description: 'Please try again.' })
          return
        }
        router.refresh()
      } catch {
        toast.error("Couldn't edit message", {
          description: 'Network error. Please try again.',
        })
      }
    })
  }

  const handleDelete = async (id: string) => {
    startTransition(async () => {
      dispatchOptimistic({ type: 'delete', id })
      try {
        const res = await fetch(`/api/messages/item/${id}`, { method: 'DELETE' })
        if (!res.ok) {
          toast.error("Couldn't delete message", { description: 'Please try again.' })
          return
        }
        // If the deleted message was the one being replied to, clear the draft.
        if (replyingTo?.id === id) setReplyingTo(null)
        router.refresh()
      } catch {
        toast.error("Couldn't delete message", {
          description: 'Network error. Please try again.',
        })
      }
    })
  }

  return (
    <div className='flex h-full min-h-0 min-w-0 flex-col'>
      <ThreadHeader otherUser={detail.otherUser} />
      <MessageList
        messages={optimisticMessages}
        otherUser={detail.otherUser}
        selfUser={selfUser}
        onReply={handleReply}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
      <Composer
        otherUser={detail.otherUser}
        onSend={handleSend}
        replyingTo={replyingTo}
        onCancelReply={handleCancelReply}
      />
    </div>
  )
}
