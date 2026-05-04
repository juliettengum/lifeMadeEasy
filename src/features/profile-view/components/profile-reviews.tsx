import { StarIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { UserAvatar } from '@/components/global/user-avatar'

import { cn } from '@/lib/utils'

import type { ReviewWithReviewer } from '@/features/profile-view/types'

type ProfileReviewsProps = {
  reviews: ReviewWithReviewer[]
  action?: ReactNode
}

const MAX_STARS = 5

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
})

const StarRating = ({ rating }: { rating: number }) => (
  <div className='flex items-center gap-0.5' aria-label={`${rating} out of ${MAX_STARS} stars`}>
    {Array.from({ length: MAX_STARS }).map((_, i) => {
      const filled = i < rating
      return (
        <StarIcon
          key={i}
          className={cn(
            'size-3.5',
            filled ? 'fill-amber-400 stroke-amber-400' : 'fill-none stroke-muted-foreground/40',
          )}
        />
      )
    })}
  </div>
)

export const ProfileReviews = ({ reviews, action }: ProfileReviewsProps) => {
  if (reviews.length === 0) {
    return (
      <div className='flex flex-col gap-4 rounded-lg border border-dashed bg-background/35 p-5 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h2 className='font-heading text-base font-semibold tracking-tight'>Reviews</h2>
          <p className='mt-1 text-muted-foreground text-sm'>
            No reviews yet. Be the first to share how it went.
          </p>
        </div>
        {action ? <div className='shrink-0'>{action}</div> : null}
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-baseline gap-2'>
          <h2 className='font-heading text-base font-semibold tracking-tight'>What people say</h2>
          <span className='text-muted-foreground text-sm'>({reviews.length})</span>
        </div>
        {action ? <div className='shrink-0'>{action}</div> : null}
      </div>
      <div className='grid gap-3'>
        {reviews.map((review) => (
          <article key={review.id} className='rounded-lg border bg-background/45 p-4'>
            <div className='flex flex-row items-center gap-3'>
              <UserAvatar
                name={review.reviewer.name}
                image={review.reviewer.image}
                seed={review.reviewer.id}
                variant='initials'
                className='size-9 rounded-lg'
              />
              <div className='flex flex-1 flex-col'>
                <span className='text-sm font-medium'>{review.reviewer.name}</span>
                <span className='text-muted-foreground text-xs'>
                  {dateFormatter.format(review.createdAt)}
                </span>
              </div>
              <StarRating rating={review.rating} />
            </div>
            <p className='mt-3 text-sm leading-relaxed'>{review.comment}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
