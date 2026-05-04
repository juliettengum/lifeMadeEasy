import { NextResponse } from 'next/server'
import { z } from 'zod'

import { deleteOwnMessage, updateOwnMessage } from '@/features/messages/queries'
import { requireApiAuth } from '@/lib/auth-utils'

type RouteContext = {
  params: Promise<{ messageId: string }>
}

// SRS extension (not in §18, but the UI has always supported edit/delete on
// own messages): PUT/DELETE /api/messages/item/:messageId.
// The /item/ prefix avoids a route-path clash with
// /api/messages/:conversationId.

const putSchema = z.object({
  content: z.string().trim().min(1).max(2000),
})

export async function PUT(request: Request, context: RouteContext) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { messageId } = await context.params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 })
  }

  const parsed = putSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  try {
    const result = await updateOwnMessage(messageId, session.user.id, parsed.data.content)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ message: result.row })
  } catch (err) {
    console.error(`PUT /api/messages/item/${messageId} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { messageId } = await context.params

  try {
    const result = await deleteOwnMessage(messageId, session.user.id)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(`DELETE /api/messages/item/${messageId} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
