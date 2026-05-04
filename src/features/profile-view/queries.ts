import 'server-only'

import { desc, eq } from 'drizzle-orm'

import { db } from '@/db'
import { profile, review, user } from '@/db/schema'

import type { ProfileViewData, ReviewWithReviewer } from './types'

// Server-side helper used by both /u/[id] and GET /api/profiles/:id.
// Returns null if no user or no profile exists for the given userId — callers
// render a not-found state.
export const getProfileView = async (userId: string): Promise<ProfileViewData | null> => {
  const [userRow] = await db.select().from(user).where(eq(user.id, userId)).limit(1)
  if (!userRow) return null

  const [profileRow] = await db
    .select()
    .from(profile)
    .where(eq(profile.userId, userId))
    .limit(1)
  if (!profileRow) return null

  const reviewerUser = { id: user.id, name: user.name, image: user.image }

  const rows = await db
    .select({
      id: review.id,
      profileId: review.profileId,
      reviewerId: review.reviewerId,
      comment: review.comment,
      rating: review.rating,
      createdAt: review.createdAt,
      reviewer: reviewerUser,
    })
    .from(review)
    .innerJoin(user, eq(review.reviewerId, user.id))
    .where(eq(review.profileId, profileRow.id))
    .orderBy(desc(review.createdAt))

  const reviews: ReviewWithReviewer[] = rows.map((r) => ({
    id: r.id,
    profileId: r.profileId,
    reviewerId: r.reviewerId,
    comment: r.comment,
    rating: r.rating,
    createdAt: r.createdAt,
    reviewer: r.reviewer,
  }))

  return {
    user: userRow,
    profile: profileRow,
    reviews,
    reviewCount: reviews.length,
  }
}
