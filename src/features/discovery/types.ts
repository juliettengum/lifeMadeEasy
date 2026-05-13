import type { profile, user } from '@/db/schema'

export type CategoryValue =
  | 'design'
  | 'development'
  | 'writing'
  | 'marketing'
  | 'business'
  | 'photography'
  | 'music'

export type Category = {
  value: CategoryValue
  label: string
}

export const CATEGORIES: Category[] = [
  { value: 'design', label: 'Design' },
  { value: 'development', label: 'Development' },
  { value: 'writing', label: 'Writing' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'business', label: 'Business' },
  { value: 'photography', label: 'Photography' },
  { value: 'music', label: 'Music' },
]

export type UserRow = typeof user.$inferSelect
export type ProfileRow = typeof profile.$inferSelect

// Joined view consumed by the discovery grid. Profile + User fields the card
// renders, plus a `category` tag. NOTE: `category` is NOT on the SRS Profile
// entity (§16) — SRS §18 does require `GET /api/search/category/:category`
// however, so discovery surfaces need a category somewhere. We derive it from
// `skill` at query time in real API code; for mock data, it's hand-assigned.
export type DiscoveryProfile = {
  profileId: string
  userId: string
  name: string
  image: string | null
  intent: string
  skills: string[]
  services: string[]
  paymentPreference: string
  budgetNote: string | null
  availability: string
  bio: string
  rating: number
  category: CategoryValue
}
