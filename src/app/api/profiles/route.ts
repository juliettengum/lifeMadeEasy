import { NextResponse } from 'next/server'

import { db } from '@/db'
import { profile } from '@/db/schema'
import { getDiscoveryProfiles } from '@/features/discovery/queries'
import { requireApiAuth } from '@/lib/auth-utils'
import { profileSchema } from '@/lib/profile-schemas'

function isUniqueViolation(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false
  const code = (err as { code?: unknown }).code
  const cause = (err as { cause?: unknown }).cause
  if (code === '23505') return true
  if (typeof cause === 'object' && cause !== null && (cause as { code?: unknown }).code === '23505') return true
  return false
}

// SRS §18: GET /api/profiles — list all profiles. Auth-gated to match the
// rest of the authenticated surface; unauthenticated visitors land on /sign-in.
export async function GET() {
  try {
    await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  try {
    const profiles = await getDiscoveryProfiles()
    return NextResponse.json({ profiles })
  } catch (err) {
    console.error('GET /api/profiles failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}

// SRS §18: POST /api/profiles — create profile during onboarding.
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

  const parsed = profileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  try {
    const [row] = await db
      .insert(profile)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        ...parsed.data,
      })
      .returning()
    return NextResponse.json({ profile: row }, { status: 201 })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: 'PROFILE_ALREADY_EXISTS' }, { status: 409 })
    }
    console.error('POST /api/profiles failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
