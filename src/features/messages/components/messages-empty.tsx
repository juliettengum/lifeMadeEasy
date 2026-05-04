import Link from 'next/link'
import { MessageSquareIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

export const MessagesEmpty = () => {
  return (
    <div className='flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center'>
      <div className='bg-muted text-muted-foreground rounded-full p-4'>
        <MessageSquareIcon className='size-7' />
      </div>
      <div className='flex flex-col gap-1'>
        <h2 className='text-lg font-semibold'>No conversations yet</h2>
        <p className='text-muted-foreground max-w-sm text-sm'>
          Find someone whose skills match what you need and start a conversation.
        </p>
      </div>
      <Button asChild>
        <Link href='/dashboard'>Find people</Link>
      </Button>
    </div>
  )
}
