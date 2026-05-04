import { NextResponse } from 'next/server'
import { z } from 'zod'

import { insertRequest } from '@/features/requests/queries'
import { requireApiAuth } from '@/lib/auth-utils'

const postSchema = z.object({
  receiverId: z.string().min(1),
  type: z.string().trim().min(1).max(80),
  note: z.string().trim().min(1).max(2000),
})

// SRS §18: POST /api/requests — create a request. senderId is derived from
// the session. Initial status defaults to pending (per the DB column default
// and SRS acceptance criterion "status is set to pending").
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

  const { receiverId, type, note } = parsed.data
  if (receiverId === session.user.id) {
    return NextResponse.json({ error: 'CANNOT_REQUEST_SELF' }, { status: 400 })
  }

  try {
    const row = await insertRequest(session.user.id, receiverId, type, note)
    if (!row) {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 })
    }
    return NextResponse.json({ request: row }, { status: 201 })
  } catch (err) {
    console.error('POST /api/requests failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
