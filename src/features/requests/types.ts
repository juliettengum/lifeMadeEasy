// Phase F — backed by the real `request` table (SRS §16).
//
// `type` is stored as free text in the DB so users can extend beyond our
// predefined enum via the modal's "Other" option; for known enum values we
// look up a pretty label, for anything else the raw string is shown as-is.

export type RequestStatus = 'pending' | 'accepted' | 'declined'
export type RequestDirection = 'sent' | 'received'

export const REQUEST_TYPES = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'design-review', label: 'Design review' },
  { value: 'code-pairing', label: 'Code pairing' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'other', label: 'Other' },
] as const

export type RequestType = (typeof REQUEST_TYPES)[number]['value']

export type RequestParticipant = {
  id: string
  name: string
  image: string | null
}

export type RequestView = {
  id: string
  otherUser: RequestParticipant
  type: RequestType
  typeLabel: string
  note: string
  status: RequestStatus
  direction: RequestDirection
  timestamp: Date
}
