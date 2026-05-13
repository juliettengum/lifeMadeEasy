import 'server-only'

import { and, desc, eq, ilike, ne, or, sql } from 'drizzle-orm'

import { db } from '@/db'
import { profile, user } from '@/db/schema'

import { inferCategory } from './category'
import type { CategoryValue, DiscoveryProfile } from './types'

type DiscoveryFilters = {
  keyword?: string
  category?: CategoryValue
  // Drop the current user's own profile from the results. The dashboard
  // passes this; API routes don't, so `GET /api/profiles` still returns
  // everyone per SRS literal.
  excludeUserId?: string
}

// Server-side helper used both by the API route (SRS §18 GET /api/profiles +
// GET /api/search) and directly by the dashboard server component.
//
// Keyword filtering runs in SQL via ILIKE on name, bio, and the array columns
// (using array_to_string so tokens embedded in individual tags match too).
// Category filtering runs post-query in JS because SRS §16 has no category
// column — we derive it from skills via `inferCategory`. Fine at current data
// scale; would need a column for proper index support later.
export const getDiscoveryProfiles = async (
  filters: DiscoveryFilters = {},
): Promise<DiscoveryProfile[]> => {
  const keyword = filters.keyword?.trim()
  const hasKeyword = !!keyword && keyword.length > 0

  const keywordClause = hasKeyword
    ? (() => {
        const pattern = `%${keyword}%`
        return or(
          ilike(user.name, pattern),
          ilike(profile.bio, pattern),
          ilike(sql`array_to_string(${profile.skills}, ' ')`, pattern),
          ilike(sql`array_to_string(${profile.services}, ' ')`, pattern),
        )
      })()
    : undefined

  const excludeClause = filters.excludeUserId
    ? ne(profile.userId, filters.excludeUserId)
    : undefined

  const whereClause =
    keywordClause && excludeClause
      ? and(keywordClause, excludeClause)
      : keywordClause ?? excludeClause

  const base = db
    .select({
      profileId: profile.id,
      userId: user.id,
      name: user.name,
      image: user.image,
      intent: profile.intent,
      skills: profile.skills,
      services: profile.services,
      paymentPreference: profile.paymentPreference,
      budgetNote: profile.budgetNote,
      availability: profile.availability,
      bio: profile.bio,
      rating: profile.rating,
      createdAt: profile.createdAt,
    })
    .from(profile)
    .innerJoin(user, eq(profile.userId, user.id))
    .orderBy(desc(profile.createdAt))

  const rows = await (whereClause ? base.where(whereClause) : base)

  const hydrated: DiscoveryProfile[] = rows.map((row) => ({
    profileId: row.profileId,
    userId: row.userId,
    name: row.name,
    image: row.image,
    intent: row.intent,
    skills: row.skills,
    services: row.services,
    paymentPreference: row.paymentPreference,
    budgetNote: row.budgetNote,
    availability: row.availability,
    bio: row.bio,
    rating: Number(row.rating),
    category: inferCategory(row.skills),
  }))

  if (filters.category) {
    return hydrated.filter((p) => p.category === filters.category)
  }
  return hydrated
}
