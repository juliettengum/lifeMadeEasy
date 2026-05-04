'use client'

import { AlertCircleIcon, XIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

type FormErrorProps = {
  message?: string | null
  onDismiss?: () => void
  className?: string
}

const FormError = ({ message, onDismiss, className }: FormErrorProps) => {
  if (!message) return null

  return (
    <div
      role='alert'
      aria-live='polite'
      className={cn(
        'bg-destructive/5 text-destructive border-destructive/20 flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm',
        className
      )}
    >
      <AlertCircleIcon className='mt-0.5 size-4 shrink-0' />
      <p className='flex-1 leading-5'>{message}</p>
      {onDismiss && (
        <button
          type='button'
          onClick={onDismiss}
          className='hover:bg-destructive/10 -mr-1 rounded-sm p-0.5 transition-colors'
          aria-label='Dismiss error'
        >
          <XIcon className='size-3.5' />
        </button>
      )}
    </div>
  )
}

export default FormError
