import { NextResponse } from 'next/server'

import { markConversationRead } from '@/features/messages/queries'
import { requireApiAuth } from '@/lib/auth-utils'

type RouteContext = {
  params: Promise<{ conversationId: string }>
}

// Mark all inbound messages in the conversation as read. `conversationId` here
// is the other participant's user id (same scheme as /api/messages/[id]).
// Idempotent — safe to call on every mount / poll tick.
export async function POST(_request: Request, context: RouteContext) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { conversationId } = await context.params
  if (conversationId === session.user.id) {
    return NextResponse.json({ error: 'CANNOT_READ_SELF' }, { status: 400 })
  }

  try {
    const { markedCount } = await markConversationRead(session.user.id, conversationId)
    return NextResponse.json({ markedCount })
  } catch (err) {
    console.error(`POST /api/messages/${conversationId}/read failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
