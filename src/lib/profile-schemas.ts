import { z } from 'zod'

// SRS §16 Profile(id, userId, skill, service, availability, bio, rating).
// `skill`/`service` are stored multi-value (see db/schema.ts for the rationale);
// each entry is capped at 80 chars, up to 10 entries per dimension.
const tag = z
  .string()
  .trim()
  .min(1, 'Each entry needs at least 1 character')
  .max(80, 'Keep each entry under 80 characters')

export const profileSchema = z.object({
  skills: z
    .array(tag)
    .min(1, 'Add at least one skill')
    .max(10, 'Up to 10 skills'),
  services: z
    .array(tag)
    .min(1, 'Add at least one service')
    .max(10, 'Up to 10 services'),
  availability: z
    .string()
    .min(1, 'Please share your availability')
    .max(120, 'Keep it under 120 characters'),
  bio: z
    .string()
    .min(10, 'At least 10 characters')
    .max(500, 'Max 500 characters'),
})

export type ProfileValues = z.infer<typeof profileSchema>
