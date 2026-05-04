'use client'

import { ChevronDownIcon } from 'lucide-react'

type NewMessagePillProps = {
  count: number
  onClick: () => void
}

export const NewMessagePill = ({ count, onClick }: NewMessagePillProps) => {
  return (
    <button
      type='button'
      onClick={onClick}
      className='bg-primary text-primary-foreground ring-background hover:bg-primary/90 focus-visible:ring-ring absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-lg ring-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2'
    >
      <ChevronDownIcon className='size-3.5' />
      {count} new message{count === 1 ? '' : 's'}
    </button>
  )
}
