import type { ReviewRow } from './types'

const t = (iso: string) => new Date(iso)

export const mockReviews: ReviewRow[] = [
  // Alex Morgan — designer
  {
    id: 'review_01',
    profileId: 'profile_alex',
    reviewerId: 'user_priya',
    comment:
      'Alex completely rethought my dashboard IA in a single session. Clear, fast, and generous with feedback.',
    rating: 5,
    createdAt: t('2026-02-20T10:00:00Z'),
  },
  {
    id: 'review_02',
    profileId: 'profile_alex',
    reviewerId: 'user_samuel',
    comment: 'Tight Figma file, very structured. Easy to hand off to devs.',
    rating: 5,
    createdAt: t('2026-03-05T14:15:00Z'),
  },
  {
    id: 'review_03',
    profileId: 'profile_alex',
    reviewerId: 'user_daniel',
    comment: 'Solid design thinking. Took my deck from a 6 to a 9.',
    rating: 4,
    createdAt: t('2026-03-22T09:00:00Z'),
  },

  // Priya Kapoor — developer
  {
    id: 'review_04',
    profileId: 'profile_priya',
    reviewerId: 'user_alex',
    comment:
      'Shipped our onboarding flow in a weekend. Clean code, pragmatic trade-offs.',
    rating: 5,
    createdAt: t('2026-01-30T11:30:00Z'),
  },
  {
    id: 'review_05',
    profileId: 'profile_priya',
    reviewerId: 'user_lucia',
    comment: 'Great communicator. Translated fuzzy requirements into shippable tickets.',
    rating: 5,
    createdAt: t('2026-02-14T08:45:00Z'),
  },

  // Samuel Okafor — writer
  {
    id: 'review_06',
    profileId: 'profile_samuel',
    reviewerId: 'user_amara',
    comment:
      'Turned my rambling draft into something I was actually proud to publish. Fast turnaround too.',
    rating: 5,
    createdAt: t('2026-03-10T16:00:00Z'),
  },
  {
    id: 'review_07',
    profileId: 'profile_samuel',
    reviewerId: 'user_jonas',
    comment: 'Good editor. Cuts were sharp but respectful of the voice.',
    rating: 4,
    createdAt: t('2026-03-28T12:00:00Z'),
  },

  // Lucía Fernández — marketer
  {
    id: 'review_08',
    profileId: 'profile_lucia',
    reviewerId: 'user_daniel',
    comment: 'Knows her numbers cold. Set up our analytics properly for the first time.',
    rating: 5,
    createdAt: t('2026-02-28T13:20:00Z'),
  },
  {
    id: 'review_09',
    profileId: 'profile_lucia',
    reviewerId: 'user_alex',
    comment: 'Helpful with ad creative feedback — grounded in data, not vibes.',
    rating: 4,
    createdAt: t('2026-03-18T17:45:00Z'),
  },

  // Daniel Cho — strategy
  {
    id: 'review_10',
    profileId: 'profile_daniel',
    reviewerId: 'user_lucia',
    comment: 'Sharpened our pitch in two calls. Would absolutely work with again.',
    rating: 5,
    createdAt: t('2026-03-02T09:30:00Z'),
  },
  {
    id: 'review_11',
    profileId: 'profile_daniel',
    reviewerId: 'user_jonas',
    comment: 'Patient. Walked me through a finance model without making me feel dumb.',
    rating: 4,
    createdAt: t('2026-04-01T15:00:00Z'),
  },

  // Amara Bello — photographer
  {
    id: 'review_12',
    profileId: 'profile_amara',
    reviewerId: 'user_samuel',
    comment: 'Best product shots we have ever had. Full stop.',
    rating: 5,
    createdAt: t('2026-03-12T10:10:00Z'),
  },
  {
    id: 'review_13',
    profileId: 'profile_amara',
    reviewerId: 'user_priya',
    comment: 'Portraits were flattering without being fake. Great eye.',
    rating: 5,
    createdAt: t('2026-04-02T11:00:00Z'),
  },

  // Jonas Berg — audio
  {
    id: 'review_14',
    profileId: 'profile_jonas',
    reviewerId: 'user_samuel',
    comment: 'Saved a recording that I thought was unusable. Wizard-level mixing.',
    rating: 5,
    createdAt: t('2026-03-25T19:00:00Z'),
  },
  {
    id: 'review_15',
    profileId: 'profile_jonas',
    reviewerId: 'user_amara',
    comment: 'Reliable, communicative. Delivered a day early.',
    rating: 4,
    createdAt: t('2026-04-10T14:30:00Z'),
  },
]

