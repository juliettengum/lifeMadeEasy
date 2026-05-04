'use client'

import * as React from 'react'

import { XIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import { cn } from '@/lib/utils'

type TagInputProps = {
  value: string[]
  onChange: (value: string[]) => void
  onBlur?: () => void
  placeholder?: string
  maxTags?: number
  maxLength?: number
  className?: string
  disabled?: boolean
  id?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      value,
      onChange,
      onBlur,
      placeholder,
      maxTags = 10,
      maxLength = 80,
      className,
      disabled,
      id,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedby,
    },
    ref,
  ) => {
    const [input, setInput] = React.useState('')

    const commit = React.useCallback(() => {
      const trimmed = input.trim()
      if (!trimmed) return
      if (trimmed.length > maxLength) return
      if (value.includes(trimmed)) {
        setInput('')
        return
      }
      if (value.length >= maxTags) return
      onChange([...value, trimmed])
      setInput('')
    }, [input, onChange, value, maxLength, maxTags])

    const remove = (index: number) => {
      onChange(value.filter((_, i) => i !== index))
    }

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault()
        commit()
      } else if (e.key === 'Backspace' && !input && value.length > 0) {
        remove(value.length - 1)
      }
    }

    return (
      <div
        data-slot='tag-input'
        aria-invalid={ariaInvalid}
        className={cn(
          'border-input focus-within:border-ring focus-within:ring-ring/50 bg-background flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border px-2 py-1.5 text-sm transition-colors focus-within:ring-3',
          'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
          disabled && 'pointer-events-none opacity-50',
          className,
        )}
      >
        {value.map((tag, i) => (
          <Badge key={`${tag}-${i}`} variant='secondary' className='gap-1 pr-1'>
            <span>{tag}</span>
            <button
              type='button'
              onClick={() => remove(i)}
              className='hover:bg-muted-foreground/20 rounded-sm p-0.5'
              aria-label={`Remove ${tag}`}
            >
              <XIcon className='size-3' />
            </button>
          </Badge>
        ))}
        <input
          ref={ref}
          id={id}
          type='text'
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            commit()
            onBlur?.()
          }}
          placeholder={value.length === 0 ? placeholder : ''}
          disabled={disabled}
          aria-describedby={ariaDescribedby}
          className='placeholder:text-muted-foreground min-w-24 flex-1 bg-transparent outline-none'
        />
      </div>
    )
  },
)

TagInput.displayName = 'TagInput'
