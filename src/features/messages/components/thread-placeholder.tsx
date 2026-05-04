import Link from 'next/link'
import { MessageSquareIcon, SearchXIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

type ThreadPlaceholderProps = {
  reason: 'pick' | 'not-found'
}

export const ThreadPlaceholder = ({ reason }: ThreadPlaceholderProps) => {
  if (reason === 'not-found') {
    return (
      <div className='flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center'>
        <div className='bg-muted text-muted-foreground rounded-full p-3'>
          <SearchXIcon className='size-6' />
        </div>
        <h2 className='text-base font-semibold'>Conversation not found</h2>
        <p className='text-muted-foreground max-w-sm text-sm'>
          This conversation doesn&apos;t exist or may have been removed. Pick another from the list.
        </p>
        <Button asChild variant='outline' size='sm'>
          <Link href='/messages'>Back to conversations</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className='flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center'>
      <div className='bg-muted text-muted-foreground rounded-full p-3'>
        <MessageSquareIcon className='size-6' />
      </div>
      <h2 className='text-base font-semibold'>Pick a conversation</h2>
      <p className='text-muted-foreground max-w-sm text-sm'>
        Select someone from the list to see your chat history.
      </p>
    </div>
  )
}
