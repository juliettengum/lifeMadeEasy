import { NextResponse } from 'next/server'

import { getDiscoveryProfiles } from '@/features/discovery/queries'
import { requireApiAuth } from '@/lib/auth-utils'

// SRS §18: GET /api/search?keyword=
// Auth-gated. Returns the same DiscoveryProfile shape as /api/profiles so the
// client can render search results with the existing grid component.
export async function GET(request: Request) {
  try {
    await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { searchParams } = new URL(request.url)
  const keyword = searchParams.get('keyword') ?? undefined

  try {
    const profiles = await getDiscoveryProfiles({ keyword })
    return NextResponse.json({ profiles })
  } catch (err) {
    console.error('GET /api/search failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
