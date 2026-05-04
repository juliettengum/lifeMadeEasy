import 'server-only'

import { and, desc, eq, inArray, or } from 'drizzle-orm'

import { db } from '@/db'
import { request, user } from '@/db/schema'

import type {
  RequestParticipant,
  RequestStatus,
  RequestType,
  RequestView,
} from './types'
import { REQUEST_TYPES } from './types'

const typeLabelByValue = new Map<string, string>(
  REQUEST_TYPES.map((t) => [t.value, t.label]),
)
const getTypeLabel = (value: string) => typeLabelByValue.get(value) ?? value

// SRS §16: Request(id, senderId, receiverId, type, note, status, timestamp).
// The UI thinks in sent/received relative to the signed-in user; we derive
// that on the way out of the query. Status is a pgEnum constrained to
// pending | accepted | declined (FLOW-DIAGRAM.md §4).

type RequestRow = {
  id: string
  senderId: string
  receiverId: string
  type: string
  note: string
  status: RequestStatus
  timestamp: Date
}

const toView = (
  row: RequestRow,
  selfId: string,
  participant: RequestParticipant,
): RequestView => {
  const isSent = row.senderId === selfId
  return {
    id: row.id,
    otherUser: participant,
    type: row.type as RequestType,
    typeLabel: getTypeLabel(row.type),
    note: row.note,
    status: row.status,
    direction: isSent ? 'sent' : 'received',
    timestamp: row.timestamp,
  }
}

export const getRequestsForUser = async (
  userId: string,
): Promise<RequestView[]> => {
  const rows = await db
    .select({
      id: request.id,
      senderId: request.senderId,
      receiverId: request.receiverId,
      type: request.type,
      note: request.note,
      status: request.status,
      timestamp: request.timestamp,
    })
    .from(request)
    .where(or(eq(request.senderId, userId), eq(request.receiverId, userId)))
    .orderBy(desc(request.timestamp))

  if (rows.length === 0) return []

  const otherIds = new Set<string>()
  for (const row of rows) {
    const otherId = row.senderId === userId ? row.receiverId : row.senderId
    otherIds.add(otherId)
  }

  const participants = await db
    .select({ id: user.id, name: user.name, image: user.image })
    .from(user)
    .where(inArray(user.id, Array.from(otherIds)))
  const byId = new Map(participants.map((p) => [p.id, p]))

  const views: RequestView[] = []
  for (const row of rows) {
    const otherId = row.senderId === userId ? row.receiverId : row.senderId
    const participant = byId.get(otherId)
    if (!participant) continue
    views.push(toView(row, userId, participant))
  }
  return views
}

export const insertRequest = async (
  senderId: string,
  receiverId: string,
  type: string,
  note: string,
) => {
  const trimmedNote = note.trim()
  if (!trimmedNote) return null
  const trimmedType = type.trim()
  if (!trimmedType) return null

  const id = crypto.randomUUID()
  const [row] = await db
    .insert(request)
    .values({
      id,
      senderId,
      receiverId,
      type: trimmedType,
      note: trimmedNote,
      // status defaults to 'pending' in the DB.
    })
    .returning()
  return row
}

// Only the receiver of a request can flip its status. Status transitions are
// constrained to pending → accepted|declined (FLOW-DIAGRAM.md §4).
export const updateRequestStatus = async (
  requestId: string,
  userId: string,
  nextStatus: RequestStatus,
) => {
  if (nextStatus === 'pending') {
    return { ok: false as const, status: 400, error: 'INVALID_STATUS' }
  }

  const [existing] = await db
    .select({
      id: request.id,
      receiverId: request.receiverId,
      currentStatus: request.status,
    })
    .from(request)
    .where(eq(request.id, requestId))
    .limit(1)
  if (!existing) return { ok: false as const, status: 404, error: 'NOT_FOUND' }
  if (existing.receiverId !== userId) {
    return { ok: false as const, status: 403, error: 'FORBIDDEN' }
  }
  if (existing.currentStatus !== 'pending') {
    return { ok: false as const, status: 409, error: 'ALREADY_RESOLVED' }
  }

  const [row] = await db
    .update(request)
    .set({ status: nextStatus })
    .where(and(eq(request.id, requestId), eq(request.status, 'pending')))
    .returning()
  if (!row) {
    return { ok: false as const, status: 409, error: 'ALREADY_RESOLVED' }
  }
  return { ok: true as const, row }
}
