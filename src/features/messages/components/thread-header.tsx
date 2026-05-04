'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeftIcon, MoreVerticalIcon, UserIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { UserAvatar } from '@/components/global/user-avatar'

import type { ChatParticipant } from '@/features/messages/types'
import { RequestServiceModal } from '@/features/requests/components/request-service-modal'

type ThreadHeaderProps = {
  otherUser: ChatParticipant
}

export const ThreadHeader = ({ otherUser }: ThreadHeaderProps) => {
  const router = useRouter()

  return (
    <div className='bg-card flex shrink-0 items-center gap-3 border-b px-4 py-3'>
      <Button
        variant='outline'
        size='icon'
        onClick={() => router.push('/messages')}
        aria-label='Back to conversations'
        className='bg-muted hover:bg-muted/80 shrink-0 md:hidden'
      >
        <ChevronLeftIcon />
      </Button>

      <Link
        href={`/u/${otherUser.id}`}
        className='hover:bg-accent/60 focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-1 -mx-2 focus-visible:outline-none focus-visible:ring-2'
      >
        <div className='relative shrink-0'>
          <UserAvatar
            name={otherUser.name}
            image={otherUser.image}
            seed={otherUser.id}
            className='size-10 rounded-full'
          />
          <span className='ring-card absolute right-0 bottom-0 block size-2.5 rounded-full bg-green-500 ring-2' />
        </div>
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-sm font-semibold'>{otherUser.name}</span>
          <span className='text-muted-foreground truncate text-xs'>
            Usually replies within a day
          </span>
        </div>
      </Link>

      <div className='flex items-center gap-1.5'>
        <RequestServiceModal
          recipient={{ id: otherUser.id, name: otherUser.name }}
          trigger={
            <Button variant='outline' size='sm' className='hidden sm:inline-flex'>
              Request service
            </Button>
          }
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' aria-label='Conversation options'>
              <MoreVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-44'>
            <DropdownMenuItem asChild>
              <Link href={`/u/${otherUser.id}`}>
                <UserIcon />
                <span>View profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => toast('Mute coming soon', {
                description: 'You\'ll be able to silence notifications from this conversation.',
              })}
            >
              Mute
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => toast('Block coming soon', {
                description: 'You\'ll be able to block this user from messaging you.',
              })}
            >
              Block
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
