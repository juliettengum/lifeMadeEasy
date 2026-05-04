import { NextResponse } from 'next/server'

import { getRequestsForUser } from '@/features/requests/queries'
import { requireApiAuth } from '@/lib/auth-utils'

type RouteContext = {
  params: Promise<{ id: string }>
}

// SRS §18: GET /api/requests/user/:id — list all requests (sent + received)
// for a user. Restricted to the caller's own records; requesting anyone else's
// request history is 403.
export async function GET(_request: Request, context: RouteContext) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { id } = await context.params

  if (id !== session.user.id) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
  }

  try {
    const requests = await getRequestsForUser(id)
    return NextResponse.json({ requests })
  } catch (err) {
    console.error(`GET /api/requests/user/${id} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
