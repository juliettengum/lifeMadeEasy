import { NextResponse } from 'next/server'
import { z } from 'zod'

import { insertMessage } from '@/features/messages/queries'
import { requireApiAuth } from '@/lib/auth-utils'

const postSchema = z.object({
  receiverId: z.string().min(1),
  content: z.string().trim().min(1).max(2000),
  replyToMessageId: z.string().min(1).optional(),
})

// SRS §18: POST /api/messages — send a message. senderId is derived from the
// session; the client only sends receiverId + content.
export async function POST(request: Request) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 })
  }

  const parsed = postSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const { receiverId, content, replyToMessageId } = parsed.data
  if (receiverId === session.user.id) {
    return NextResponse.json({ error: 'CANNOT_MESSAGE_SELF' }, { status: 400 })
  }

  try {
    const row = await insertMessage(session.user.id, receiverId, content, replyToMessageId)
    if (!row) {
      return NextResponse.json({ error: 'EMPTY_CONTENT' }, { status: 400 })
    }
    return NextResponse.json({ message: row }, { status: 201 })
  } catch (err) {
    console.error('POST /api/messages failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
