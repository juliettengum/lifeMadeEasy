import { NextResponse } from 'next/server'

import { getDiscoveryProfiles } from '@/features/discovery/queries'
import { CATEGORIES, type CategoryValue } from '@/features/discovery/types'
import { requireApiAuth } from '@/lib/auth-utils'

type RouteContext = {
  params: Promise<{ category: string }>
}

const VALID_CATEGORIES = new Set<CategoryValue>(CATEGORIES.map((c) => c.value))
const isValidCategory = (v: string): v is CategoryValue =>
  VALID_CATEGORIES.has(v as CategoryValue)

// SRS §18: GET /api/search/category/:category
export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  const { category } = await context.params
  if (!isValidCategory(category)) {
    return NextResponse.json({ error: 'INVALID_CATEGORY' }, { status: 400 })
  }

  try {
    const profiles = await getDiscoveryProfiles({ category })
    return NextResponse.json({ profiles })
  } catch (err) {
    console.error(`GET /api/search/category/${category} failed:`, err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
