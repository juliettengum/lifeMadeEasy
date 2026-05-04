import { NextResponse } from 'next/server'

import { getNotifications } from '@/features/notifications/queries'
import { requireApiAuth } from '@/lib/auth-utils'

// Aggregate endpoint for the header bell. Not in SRS §18 explicitly, but
// sources all data from SRS entities (request/message/review) so we're not
// inventing a new signal — just a convenient server-side aggregation for the
// notifications UI.
export async function GET() {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  try {
    const payload = await getNotifications(session.user.id)
    return NextResponse.json(payload)
  } catch (err) {
    console.error('GET /api/notifications failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
