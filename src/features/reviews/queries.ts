import 'server-only'

import { eq, sql } from 'drizzle-orm'

import { db } from '@/db'
import { profile, review } from '@/db/schema'

// Reviews have no dedicated endpoints in SRS §18 but §17 defines the entity
// and FLOW.md §3.14 requires "The rating feeds into the profile's aggregate
// `rating` field". This helper does the insert AND the aggregate recompute
// together so callers can't forget one.

type InsertReviewInput = {
  profileId: string
  reviewerId: string
  rating: number
  comment: string
}

export const insertReview = async ({
  profileId,
  reviewerId,
  rating,
  comment,
}: InsertReviewInput) => {
  const trimmed = comment.trim()
  if (!trimmed) {
    return { ok: false as const, status: 400, error: 'EMPTY_COMMENT' }
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false as const, status: 400, error: 'INVALID_RATING' }
  }

  const [profileRow] = await db
    .select({ id: profile.id, userId: profile.userId })
    .from(profile)
    .where(eq(profile.id, profileId))
    .limit(1)
  if (!profileRow) {
    return { ok: false as const, status: 404, error: 'PROFILE_NOT_FOUND' }
  }
  if (profileRow.userId === reviewerId) {
    return { ok: false as const, status: 400, error: 'CANNOT_REVIEW_SELF' }
  }

  const id = crypto.randomUUID()
  const [row] = await db
    .insert(review)
    .values({ id, profileId, reviewerId, rating, comment: trimmed })
    .returning()

  // Recompute the aggregate rating from all reviews on this profile. Using AVG
  // in SQL keeps this correct even under concurrent inserts.
  await db
    .update(profile)
    .set({
      rating: sql`(
        SELECT COALESCE(AVG(${review.rating})::numeric(3,2), 0)
        FROM ${review}
        WHERE ${review.profileId} = ${profileId}
      )`,
    })
    .where(eq(profile.id, profileId))

  return { ok: true as const, row }
}
