import { z } from 'zod'

// SRS §16 Profile(id, userId, skill, service, availability, bio, rating).
// `skill`/`service` are stored multi-value (see db/schema.ts for the rationale);
// each entry is capped at 80 chars, up to 10 entries per dimension.
const tag = z
  .string()
  .trim()
  .min(1, 'Each entry needs at least 1 character')
  .max(80, 'Keep each entry under 80 characters')

export const profileIntentSchema = z.enum(['offer', 'need', 'both'])
export const paymentPreferenceSchema = z.enum(['trade', 'paid', 'either'])

export const profileSchema = z
  .object({
    intent: profileIntentSchema,
    skills: z.array(tag).max(10, 'Up to 10 skills'),
    services: z.array(tag).max(10, 'Up to 10 services'),
    paymentPreference: paymentPreferenceSchema,
    budgetNote: z.string().trim().max(160, 'Keep it under 160 characters').optional().nullable(),
    availability: z
      .string()
      .min(1, 'Please share your availability')
      .max(120, 'Keep it under 120 characters'),
    bio: z
      .string()
      .min(10, 'At least 10 characters')
      .max(500, 'Max 500 characters'),
  })
  .superRefine((value, ctx) => {
    if ((value.intent === 'offer' || value.intent === 'both') && value.skills.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['skills'],
        message: 'Add at least one skill you can offer',
      })
    }

    if ((value.intent === 'need' || value.intent === 'both') && value.services.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['services'],
        message: 'Add at least one service you need',
      })
    }
  })

export type ProfileValues = z.infer<typeof profileSchema>
export type ProfileIntent = z.infer<typeof profileIntentSchema>
export type PaymentPreference = z.infer<typeof paymentPreferenceSchema>
