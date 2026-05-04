import type { ProfileRow, UserRow } from '@/features/discovery/types'

export type { ProfileRow, UserRow }

// Matches SRS `Review(id, profileId, reviewerId, comment, rating)` — `createdAt`
// added so reviews sort deterministically on the profile page.
export type ReviewRow = {
  id: string
  profileId: string
  reviewerId: string
  comment: string
  rating: number
  createdAt: Date
}

// Review hydrated with the reviewer's user row so the UI can render name + avatar
// without a second lookup.
export type ReviewWithReviewer = ReviewRow & {
  reviewer: Pick<UserRow, 'id' | 'name' | 'image'>
}

export type ProfileViewData = {
  user: UserRow
  profile: ProfileRow
  reviews: ReviewWithReviewer[]
  reviewCount: number
}
