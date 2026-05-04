'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

import {
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MessageSquareIcon,
  SquarePenIcon,
  UserIcon
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/new-spinner'

import { UserAvatar } from '@/components/global/user-avatar'
import { authClient } from '@/lib/auth-client'

export type ProfileUser = {
  id: string
  name: string
  email: string
  image?: string | null
}

type Props = {
  trigger: ReactNode
  user: ProfileUser
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const ProfileDropdown = ({ trigger, user, defaultOpen = false, align = 'end' }: Props) => {
  const router = useRouter()
  const [open, setOpen] = useState(defaultOpen)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const navigate = (href: string) => (event: Event) => {
    event.preventDefault()
    setOpen(false)
    router.push(href)
  }

  const handleLogout = async (event: Event) => {
    event.preventDefault()
    if (isLoggingOut) return
    setIsLoggingOut(true)
    const { error } = await authClient.signOut()
    if (error) {
      setIsLoggingOut(false)
      toast.error('Sign out failed', { description: error.message ?? 'Please try again.' })
      return
    }
    router.replace('/')
  }

  return (
    <DropdownMenu
      open={open}
      onOpenChange={next => {
        if (isLoggingOut) return
        setOpen(next)
      }}
    >
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className='w-80 overflow-hidden p-2' align={align || 'end'}>
        <DropdownMenuLabel className='flex items-center gap-4 rounded-xl bg-muted/45 px-4 py-3 font-normal'>
          <div className='relative'>
            <UserAvatar
              name={user.name}
              image={user.image}
              seed={user.id}
              className='size-10'
            />
            <span className='ring-card absolute right-0 bottom-0 block size-2 rounded-full bg-green-600 ring-2' />
          </div>
          <div className='flex flex-1 flex-col items-start'>
            <span className='text-foreground text-lg font-semibold'>{user.name}</span>
            <span className='text-muted-foreground max-w-[190px] truncate text-sm'>{user.email}</span>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem className='px-3 py-2.5 text-sm' onSelect={navigate('/dashboard')}>
            <LayoutDashboardIcon className='text-foreground size-4.5' />
            <span>Discover people</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='px-3 py-2.5 text-sm' onSelect={navigate(`/u/${user.id}`)}>
            <UserIcon className='text-foreground size-5' />
            <span>View public profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='px-3 py-2.5 text-sm' onSelect={navigate('/dashboard/profile')}>
            <SquarePenIcon className='text-foreground size-5' />
            <span>Edit skill profile</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem className='px-3 py-2.5 text-sm' onSelect={navigate('/messages')}>
            <MessageSquareIcon className='text-foreground size-5' />
            <span>Messages</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='px-3 py-2.5 text-sm' onSelect={navigate('/requests')}>
            <ClipboardListIcon className='text-foreground size-5' />
            <span>Requests</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant='destructive'
          className='px-3 py-2.5 text-sm'
          disabled={isLoggingOut}
          onSelect={handleLogout}
        >
          {isLoggingOut ? <Spinner variant='destructive' className='size-5' /> : <LogOutIcon className='size-5' />}
          <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileDropdown
