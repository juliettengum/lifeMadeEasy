import 'server-only'

import { and, count, desc, eq, gt, inArray, isNull } from 'drizzle-orm'

import { db } from '@/db'
import { message, profile, request, review, user } from '@/db/schema'

import { REQUEST_TYPES } from '@/features/requests/types'

import type {
  MessageNotification,
  NotificationUser,
  NotificationsPayload,
  RequestNotification,
  ReviewNotification,
} from './types'

const MESSAGE_WINDOW_MS = 24 * 60 * 60 * 1000 // 24h
const REVIEW_WINDOW_MS = 7 * 24 * 60 * 60 * 1000 // 7d

const PENDING_REQUEST_LIMIT = 5
const RECENT_MESSAGE_LIMIT = 5
const RECENT_REVIEW_LIMIT = 5

const typeLabelByValue = new Map<string, string>(
  REQUEST_TYPES.map((t) => [t.value, t.label]),
)
const getTypeLabel = (value: string) => typeLabelByValue.get(value) ?? value

const fetchUsers = async (ids: string[]) => {
  if (ids.length === 0) return new Map<string, NotificationUser>()
  const rows = await db
    .select({ id: user.id, name: user.name, image: user.image })
    .from(user)
    .where(inArray(user.id, ids))
  return new Map(rows.map((u) => [u.id, u]))
}

export const getNotifications = async (
  userId: string,
): Promise<NotificationsPayload> => {
  const now = Date.now()
  const messageCutoff = new Date(now - MESSAGE_WINDOW_MS)
  const reviewCutoff = new Date(now - REVIEW_WINDOW_MS)

  // Run the base queries in parallel; we can't join across them cleanly.
  const [requestRows, messageRows, reviewRows, allUserMessages] = await Promise.all([
    db
      .select({
        id: request.id,
        senderId: request.senderId,
        type: request.type,
        note: request.note,
        timestamp: request.timestamp,
      })
      .from(request)
      .where(and(eq(request.receiverId, userId), eq(request.status, 'pending')))
      .orderBy(desc(request.timestamp))
      .limit(PENDING_REQUEST_LIMIT),
    db
      .select({
        id: message.id,
        senderId: message.senderId,
        content: message.content,
        timestamp: message.timestamp,
      })
      .from(message)
      .where(
        and(eq(message.receiverId, userId), gt(message.timestamp, messageCutoff)),
      )
      .orderBy(desc(message.timestamp)),
    // Join review → profile so we only get reviews on the caller's profile.
    db
      .select({
        id: review.id,
        reviewerId: review.reviewerId,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      })
      .from(review)
      .innerJoin(profile, eq(review.profileId, profile.id))
      .where(
        and(eq(profile.userId, userId), gt(review.createdAt, reviewCutoff)),
      )
      .orderBy(desc(review.createdAt))
      .limit(RECENT_REVIEW_LIMIT),
    // Unread inbound messages — the actual per-message count, WhatsApp-style.
    // Clears when the recipient opens the thread (Thread calls markConversationRead).
    db
      .select({ value: count() })
      .from(message)
      .where(and(eq(message.receiverId, userId), isNull(message.readAt))),
  ])

  const unreadMessageCount = allUserMessages[0]?.value ?? 0

  // De-dupe messages by sender, keeping the latest (rows are already desc).
  const latestBySender = new Map<string, (typeof messageRows)[number]>()
  for (const row of messageRows) {
    if (!latestBySender.has(row.senderId)) latestBySender.set(row.senderId, row)
    if (latestBySender.size >= RECENT_MESSAGE_LIMIT) break
  }
  const dedupedMessages = Array.from(latestBySender.values())

  // Collect all participant IDs in one batch.
  const ids = new Set<string>()
  for (const r of requestRows) ids.add(r.senderId)
  for (const m of dedupedMessages) ids.add(m.senderId)
  for (const r of reviewRows) ids.add(r.reviewerId)
  const byId = await fetchUsers(Array.from(ids))

  const pendingRequests: RequestNotification[] = []
  for (const r of requestRows) {
    const from = byId.get(r.senderId)
    if (!from) continue
    pendingRequests.push({
      kind: 'request',
      id: r.id,
      from,
      type: r.type,
      typeLabel: getTypeLabel(r.type),
      note: r.note,
      timestamp: r.timestamp,
    })
  }

  const recentMessages: MessageNotification[] = []
  for (const m of dedupedMessages) {
    const from = byId.get(m.senderId)
    if (!from) continue
    recentMessages.push({
      kind: 'message',
      id: m.id,
      from,
      preview: m.content,
      conversationId: m.senderId,
      timestamp: m.timestamp,
    })
  }

  const recentReviews: ReviewNotification[] = []
  for (const r of reviewRows) {
    const from = byId.get(r.reviewerId)
    if (!from) continue
    recentReviews.push({
      kind: 'review',
      id: r.id,
      from,
      rating: r.rating,
      comment: r.comment,
      timestamp: r.createdAt,
    })
  }

  return { pendingRequests, recentMessages, recentReviews, unreadMessageCount }
}
