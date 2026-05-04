// Phase 1 — mock-only. Review types live in features/profile-view because the
// profile page is the canonical read surface; this module owns the mutation
// path (Leave Review modal) and the client store. Re-exported here so
// consumers can import everything review-related from one place.
export type { ReviewRow, ReviewWithReviewer } from '@/features/profile-view/types'

export type ReviewSummary = {
  count: number
  average: number
}
