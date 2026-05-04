import { NextResponse } from 'next/server'

import { getConversationDetail } from '@/features/messages/queries'
import { requireApiAuth } from '@/lib/auth-utils'

type RouteContext = {
  params: Promise<{ conversationId: string }>
}

// SRS §18: GET /api/messages/:conversationId — return the thread between the
// signed-in user and `:conversationId` (which is the other participant's
// user id in our scheme).
export async function GET(_request: Request, context: RouteContext) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { conversationId } = await context.params

  try {
    const detail = await getConversationDetail(session.user.id, conversationId)
    if (!detail) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
    }
    return NextResponse.json(detail)
  } catch (err) {
    console.error(`GET /api/messages/${conversationId} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
