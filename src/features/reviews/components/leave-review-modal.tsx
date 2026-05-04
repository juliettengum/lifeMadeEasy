'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SendIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

import { StarRatingInput } from './star-rating-input'

type LeaveReviewModalProps = {
  profileId: string
  recipient: {
    id: string
    name: string
  }
  trigger: React.ReactNode
}

const MAX_COMMENT_LENGTH = 500
const MIN_COMMENT_LENGTH = 10

type FieldErrors = {
  rating?: string
  comment?: string
}

const validate = (rating: number, comment: string): FieldErrors => {
  const errors: FieldErrors = {}
  if (rating < 1 || rating > 5) {
    errors.rating = 'Pick a rating from 1 to 5 stars.'
  }
  const trimmed = comment.trim()
  if (trimmed.length === 0) {
    errors.comment = 'Share a short comment.'
  } else if (trimmed.length < MIN_COMMENT_LENGTH) {
    errors.comment = `At least ${MIN_COMMENT_LENGTH} characters - give some context.`
  }
  return errors
}

export const LeaveReviewModal = ({
  profileId,
  recipient,
  trigger,
}: LeaveReviewModalProps) => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const errors = validate(rating, comment)
  const hasErrors = Object.keys(errors).length > 0
  const showErrors = submitted

  const resetState = () => {
    setRating(0)
    setComment('')
    setSubmitted(false)
    setSubmitting(false)
  }

  const handleOpenChange = (next: boolean) => {
    if (submitting && !next) return
    setOpen(next)
    if (!next) resetState()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (hasErrors || submitting) return

    setSubmitting(true)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          profileId,
          rating,
          comment: comment.trim(),
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        const code = body?.error as string | undefined
        const msg =
          code === 'CANNOT_REVIEW_SELF'
            ? "You can't review your own profile."
            : code === 'PROFILE_NOT_FOUND'
              ? 'This profile no longer exists.'
              : code === 'VALIDATION'
                ? 'Some fields look off - please review and try again.'
                : 'Please try again.'
        toast.error("Review didn't post", { description: msg })
        setSubmitting(false)
        return
      }
      toast.success(`Review posted for ${recipient.name}`, {
        description: 'Thanks - your rating will help others decide.',
      })
      setOpen(false)
      resetState()
      router.refresh()
    } catch {
      toast.error("Review didn't post", {
        description: 'Network error. Please try again.',
      })
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={handleSubmit} className='flex flex-col gap-5' noValidate>
          <DialogHeader>
            <DialogTitle className='text-xl leading-tight'>
              Review {recipient.name}
            </DialogTitle>
            <DialogDescription>
              Rate your experience and leave a short note. Your review is public.
            </DialogDescription>
          </DialogHeader>

          <Field data-invalid={showErrors && !!errors.rating ? true : undefined}>
            <FieldLabel id='review-rating-label'>Rating</FieldLabel>
            <StarRatingInput
              value={rating}
              onChange={setRating}
              disabled={submitting}
              size='lg'
              aria-labelledby='review-rating-label'
              aria-invalid={showErrors && !!errors.rating}
            />
            {showErrors && errors.rating ? <FieldError>{errors.rating}</FieldError> : null}
          </Field>

          <Field data-invalid={showErrors && !!errors.comment ? true : undefined}>
            <FieldLabel htmlFor='review-comment'>Comment</FieldLabel>
            <Textarea
              id='review-comment'
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT_LENGTH))}
              placeholder='What was it like working with them?'
              rows={4}
              maxLength={MAX_COMMENT_LENGTH}
              aria-invalid={showErrors && !!errors.comment}
              disabled={submitting}
            />
            <div className='flex items-center justify-between'>
              <div className='text-destructive text-sm'>
                {showErrors && errors.comment ? errors.comment : null}
              </div>
              <div className='text-muted-foreground text-xs'>
                {comment.length}/{MAX_COMMENT_LENGTH}
              </div>
            </div>
          </Field>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              loading={submitting}
              loadingIconPlacement='right'
            >
              <SendIcon />
              {submitting ? 'Posting...' : 'Post review'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
