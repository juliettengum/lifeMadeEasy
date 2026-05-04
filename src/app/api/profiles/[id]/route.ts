import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'

import { db } from '@/db'
import { profile } from '@/db/schema'
import { getProfileView } from '@/features/profile-view/queries'
import { requireApiAuth } from '@/lib/auth-utils'
import { profileSchema } from '@/lib/profile-schemas'

type RouteContext = {
  params: Promise<{ id: string }>
}

// SRS §18: GET /api/profiles/:id — full profile view including reviews.
// `:id` here is the *user* id, matching the URL scheme /u/[id] (which is a
// user id). This mirrors the SRS pipeline "Evaluate" stage where the viewer
// clicks through from a profile card (keyed by user).
export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { id } = await context.params

  try {
    const data = await getProfileView(id)
    if (!data) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
    }
    return NextResponse.json(data)
  } catch (err) {
    console.error(`GET /api/profiles/${id} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}

// SRS §18: PUT /api/profiles/:id — update your own profile. `:id` here is the
// *profile* row id (matches SRS literal). Ownership is enforced: you can only
// update your own profile row.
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

  const parsed = profileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  try {
    // Confirm the profile belongs to the caller before updating.
    const [existing] = await db
      .select({ id: profile.id, userId: profile.userId })
      .from(profile)
      .where(eq(profile.id, id))
      .limit(1)

    if (!existing) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
    }
    if (existing.userId !== session.user.id) {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
    }

    const [updated] = await db
      .update(profile)
      .set(parsed.data)
      .where(eq(profile.id, id))
      .returning()

    return NextResponse.json({ profile: updated })
  } catch (err) {
    console.error(`PUT /api/profiles/${id} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
