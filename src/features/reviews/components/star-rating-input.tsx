'use client'

import { useState } from 'react'
import { StarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

type StarRatingInputProps = {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
  max?: number
  size?: 'default' | 'lg'
  'aria-labelledby'?: string
  'aria-invalid'?: boolean
}

// Accessible 1–5 star input. Keyboard: each star is a button with an aria-label
// so SR users can hear "3 out of 5 stars" and Enter/Space to pick. Hover shows
// a preview rating independent of the committed `value` so users can scrub.
export const StarRatingInput = ({
  value,
  onChange,
  disabled = false,
  max = 5,
  size = 'default',
  'aria-labelledby': ariaLabelledBy,
  'aria-invalid': ariaInvalid,
}: StarRatingInputProps) => {
  const [hover, setHover] = useState<number | null>(null)
  const shown = hover ?? value

  const iconSize = size === 'lg' ? 'size-8' : 'size-6'

  return (
    <div
      role='radiogroup'
      aria-labelledby={ariaLabelledBy}
      aria-invalid={ariaInvalid}
      className='flex items-center gap-1'
      onMouseLeave={() => setHover(null)}
    >
      {Array.from({ length: max }).map((_, i) => {
        const n = i + 1
        const filled = n <= shown
        return (
          <button
            key={n}
            type='button'
            role='radio'
            aria-checked={value === n}
            aria-label={`${n} out of ${max} stars`}
            disabled={disabled}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(null)}
            className={cn(
              'focus-visible:ring-ring rounded-sm p-0.5 transition-transform outline-none focus-visible:ring-2',
              !disabled && 'hover:scale-110',
              disabled && 'cursor-not-allowed opacity-60',
            )}
          >
            <StarIcon
              className={cn(
                iconSize,
                'transition-colors',
                filled
                  ? 'fill-amber-400 stroke-amber-400'
                  : 'fill-none stroke-muted-foreground/40',
              )}
            />
          </button>
        )
      })}
      {shown > 0 && (
        <span className='text-muted-foreground ml-2 text-sm'>
          {shown} / {max}
        </span>
      )}
    </div>
  )
}
