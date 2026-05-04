import 'server-only'

import { and, asc, desc, eq, inArray, isNull, or } from 'drizzle-orm'

import { db } from '@/db'
import { message, user } from '@/db/schema'

import type {
  ConversationDetail,
  ConversationSummary,
  MessageView,
  ReplyPreview,
} from './types'

// Server-side helpers for the messages surface.
//
// "Conversation" = the pair (me, other). The SRS Message entity has no
// conversation ID — we derive it from the sender/receiver pair. In the URL and
// the client types `conversationId` is literally the other participant's user
// id, same as before.
//
// Unread tracking was removed in Phase E because SRS §16 Message has no
// readAt/isRead field; restoring that UI would need either a schema deviation
// or client-only local storage. `unreadCount` is kept in the summary type for
// component-level compatibility but is always 0 from the server.

export const getConversationSummaries = async (
  userId: string,
): Promise<ConversationSummary[]> => {
  const rows = await db
    .select({
      id: message.id,
      senderId: message.senderId,
      receiverId: message.receiverId,
      content: message.content,
      timestamp: message.timestamp,
    })
    .from(message)
    .where(or(eq(message.senderId, userId), eq(message.receiverId, userId)))
    // Secondary sort by id makes ordering deterministic when timestamps
    // collide (rapid-fire sends can share a Postgres clock tick).
    .orderBy(desc(message.timestamp), desc(message.id))

  // Take the latest message per "other user" (first occurrence in the
  // desc-ordered list wins).
  const byOther = new Map<string, (typeof rows)[number]>()
  for (const row of rows) {
    const otherId = row.senderId === userId ? row.receiverId : row.senderId
    if (!byOther.has(otherId)) byOther.set(otherId, row)
  }

  const otherIds = Array.from(byOther.keys())
  if (otherIds.length === 0) return []

  const participants = await db
    .select({ id: user.id, name: user.name, image: user.image })
    .from(user)
    .where(inArray(user.id, otherIds))
  const byId = new Map(participants.map((p) => [p.id, p]))

  const summaries: ConversationSummary[] = []
  for (const [otherId, last] of byOther) {
    const participant = byId.get(otherId)
    if (!participant) continue
    summaries.push({
      conversationId: otherId,
      otherUser: participant,
      lastMessage: {
        content: last.content,
        timestamp: last.timestamp,
        isMine: last.senderId === userId,
      },
      unreadCount: 0,
    })
  }

  return summaries.sort(
    (a, b) => b.lastMessage.timestamp.getTime() - a.lastMessage.timestamp.getTime(),
  )
}

export const getConversationDetail = async (
  userId: string,
  otherUserId: string,
): Promise<ConversationDetail | null> => {
  const [participant] = await db
    .select({ id: user.id, name: user.name, image: user.image })
    .from(user)
    .where(eq(user.id, otherUserId))
    .limit(1)
  if (!participant) return null

  const rows = await db
    .select({
      id: message.id,
      senderId: message.senderId,
      content: message.content,
      timestamp: message.timestamp,
      replyToMessageId: message.replyToMessageId,
    })
    .from(message)
    .where(
      or(
        and(eq(message.senderId, userId), eq(message.receiverId, otherUserId)),
        and(eq(message.senderId, otherUserId), eq(message.receiverId, userId)),
      ),
    )
    // Id tiebreaker: rapid-fire sends can share a timestamp; without a
    // secondary sort the bubble order would be non-deterministic.
    .orderBy(asc(message.timestamp), asc(message.id))

  // Batch-fetch the reply targets in a second roundtrip. Much simpler than a
  // self-join for Drizzle's type inference and still single-digit ms in practice.
  const replyTargetIds = rows
    .map((r) => r.replyToMessageId)
    .filter((id): id is string => !!id)

  const replyTargetsById = new Map<
    string,
    { id: string; senderId: string; content: string }
  >()
  if (replyTargetIds.length > 0) {
    const targets = await db
      .select({
        id: message.id,
        senderId: message.senderId,
        content: message.content,
      })
      .from(message)
      .where(inArray(message.id, replyTargetIds))
    for (const t of targets) replyTargetsById.set(t.id, t)
  }

  const messages: MessageView[] = rows.map((r) => {
    let replyTo: ReplyPreview | undefined
    if (r.replyToMessageId) {
      const target = replyTargetsById.get(r.replyToMessageId)
      if (target) {
        replyTo = {
          id: target.id,
          content: target.content,
          fromMe: target.senderId === userId,
          senderName: target.senderId === userId ? 'You' : participant.name,
        }
      }
    }
    return {
      id: r.id,
      content: r.content,
      timestamp: r.timestamp,
      isMine: r.senderId === userId,
      replyTo,
    }
  })

  return {
    conversationId: otherUserId,
    otherUser: participant,
    messages,
  }
}

export const insertMessage = async (
  senderId: string,
  receiverId: string,
  content: string,
  replyToMessageId?: string | null,
) => {
  const trimmed = content.trim()
  if (!trimmed) return null

  // Validate the reply target belongs to this conversation — prevents
  // quoting arbitrary messages from other threads.
  let validatedReplyId: string | null = null
  if (replyToMessageId) {
    const [target] = await db
      .select({
        id: message.id,
        senderId: message.senderId,
        receiverId: message.receiverId,
      })
      .from(message)
      .where(eq(message.id, replyToMessageId))
      .limit(1)
    if (target) {
      const isPartOfConversation =
        (target.senderId === senderId && target.receiverId === receiverId) ||
        (target.senderId === receiverId && target.receiverId === senderId)
      if (isPartOfConversation) validatedReplyId = target.id
    }
  }

  const id = crypto.randomUUID()
  const [row] = await db
    .insert(message)
    .values({
      id,
      senderId,
      receiverId,
      content: trimmed,
      replyToMessageId: validatedReplyId,
    })
    .returning()
  return row
}

// Edit/delete aren't in SRS §18 but the UI already supports them. Own-message
// check is enforced server-side: only the original sender can mutate the row.
export const updateOwnMessage = async (
  messageId: string,
  userId: string,
  content: string,
) => {
  const trimmed = content.trim()
  if (!trimmed) return { ok: false as const, status: 400, error: 'EMPTY_CONTENT' }

  const [existing] = await db
    .select({ senderId: message.senderId })
    .from(message)
    .where(eq(message.id, messageId))
    .limit(1)
  if (!existing) return { ok: false as const, status: 404, error: 'NOT_FOUND' }
  if (existing.senderId !== userId) {
    return { ok: false as const, status: 403, error: 'FORBIDDEN' }
  }

  const [row] = await db
    .update(message)
    .set({ content: trimmed })
    .where(eq(message.id, messageId))
    .returning()
  return { ok: true as const, row }
}

export const deleteOwnMessage = async (messageId: string, userId: string) => {
  const [existing] = await db
    .select({ senderId: message.senderId })
    .from(message)
    .where(eq(message.id, messageId))
    .limit(1)
  if (!existing) return { ok: false as const, status: 404, error: 'NOT_FOUND' }
  if (existing.senderId !== userId) {
    return { ok: false as const, status: 403, error: 'FORBIDDEN' }
  }

  await db.delete(message).where(eq(message.id, messageId))
  return { ok: true as const }
}

// Mark all inbound messages in the conversation with `otherUserId` as read.
// Idempotent: only touches rows where read_at IS NULL. The thread component
// calls this on mount and after polling refresh so the badge clears as soon
// as the recipient opens the conversation.
export const markConversationRead = async (userId: string, otherUserId: string) => {
  const result = await db
    .update(message)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(message.senderId, otherUserId),
        eq(message.receiverId, userId),
        isNull(message.readAt),
      ),
    )
    .returning({ id: message.id })
  return { markedCount: result.length }
}
