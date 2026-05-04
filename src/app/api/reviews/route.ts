import { NextResponse } from 'next/server'
import { z } from 'zod'

import { insertReview } from '@/features/reviews/queries'
import { requireApiAuth } from '@/lib/auth-utils'

const postSchema = z.object({
  profileId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000),
})

// SRS §17 defines the Review entity. SRS §18 doesn't list a review endpoint
// explicitly, but posting reviews is required to fulfill FLOW.md §3.14
// ("Leaving a review [...] rating feeds into the profile's aggregate
// `rating` field"). Treat this as a documented extension of §18.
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

  try {
    const result = await insertReview({
      profileId: parsed.data.profileId,
      reviewerId: session.user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ review: result.row }, { status: 201 })
  } catch (err) {
    console.error('POST /api/reviews failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
