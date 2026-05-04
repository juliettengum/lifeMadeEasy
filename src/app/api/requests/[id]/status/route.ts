import { NextResponse } from 'next/server'
import { z } from 'zod'

import { updateRequestStatus } from '@/features/requests/queries'
import { requireApiAuth } from '@/lib/auth-utils'

type RouteContext = {
  params: Promise<{ id: string }>
}

const putSchema = z.object({
  status: z.enum(['accepted', 'declined']),
})

// SRS §18: PUT /api/requests/:id/status — only the receiver can transition
// a pending request to accepted|declined. Per FLOW-DIAGRAM.md §4, `pending` is
// the only valid source state.
export async function PUT(request: Request, context: RouteContext) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { id } = await context.params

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
    const result = await updateRequestStatus(id, session.user.id, parsed.data.status)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ request: result.row })
  } catch (err) {
    console.error(`PUT /api/requests/${id}/status failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
