'use client'

import type { ReactNode } from 'react'
import { useCallback, useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  BellIcon,
  BellOffIcon,
  CheckIcon,
  MessageCircleIcon,
  StarIcon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { UserAvatar } from '@/components/global/user-avatar'
import { cn } from '@/lib/utils'

import type {
  MessageNotification,
  NotificationsPayload,
  RequestNotification,
  ReviewNotification,
} from '@/features/notifications'

const POLL_INTERVAL_MS = 20_000

const MS_MINUTE = 60_000
const MS_HOUR = 60 * MS_MINUTE
const MS_DAY = 24 * MS_HOUR

const formatRelative = (date: Date, now: Date = new Date()) => {
  const diff = now.getTime() - date.getTime()
  if (diff < MS_MINUTE) return 'Just now'
  if (diff < MS_HOUR) return `${Math.floor(diff / MS_MINUTE)}m ago`
  if (diff < MS_DAY) return `${Math.floor(diff / MS_HOUR)}h ago`
  const days = Math.floor(diff / MS_DAY)
  return `${days}d ago`
}

const reviveTimestamps = (payload: NotificationsPayload): NotificationsPayload => ({
  pendingRequests: payload.pendingRequests.map((r) => ({
    ...r,
    timestamp: new Date(r.timestamp),
  })),
  recentMessages: payload.recentMessages.map((m) => ({
    ...m,
    timestamp: new Date(m.timestamp),
  })),
  recentReviews: payload.recentReviews.map((r) => ({
    ...r,
    timestamp: new Date(r.timestamp),
  })),
  unreadMessageCount: payload.unreadMessageCount ?? 0,
})

type Props = {
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const NotificationDropdown = ({ defaultOpen, align = 'end' }: Props) => {
  const router = useRouter()
  const [payload, setPayload] = useState<NotificationsPayload | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' })
      if (!res.ok) {
        setPayload({
          pendingRequests: [],
          recentMessages: [],
          recentReviews: [],
          unreadMessageCount: 0,
        })
        return
      }
      const data = (await res.json()) as NotificationsPayload
      setPayload(reviveTimestamps(data))
    } catch {
      // Network blip — keep the last payload so the UI doesn't flash empty.
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load + polling, paused while the tab is hidden.
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null

    const start = () => {
      if (timer !== null) return
      refresh()
      timer = setInterval(refresh, POLL_INTERVAL_MS)
    }
    const stop = () => {
      if (timer === null) return
      clearInterval(timer)
      timer = null
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') stop()
      else start()
    }

    if (document.visibilityState === 'visible') start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [refresh])

  const totalCount =
    (payload?.pendingRequests.length ?? 0) +
    (payload?.recentMessages.length ?? 0) +
    (payload?.recentReviews.length ?? 0)

  const hasAny = totalCount > 0
  const pendingCount = payload?.pendingRequests.length ?? 0

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon' aria-label='Notifications'>
          <span className='relative inline-flex'>
            <BellIcon />
            {hasAny && (
              <span className='bg-destructive ring-muted absolute -top-0.5 -right-0.5 size-2 rounded-full ring-2' />
            )}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='max-h-[32rem] w-[22rem] overflow-y-auto p-0 sm:w-[26rem]'
        align={align}
      >
        <DropdownMenuLabel className='flex items-center justify-between gap-6 border-b p-3'>
          <span className='text-foreground text-base font-semibold'>Notifications</span>
          {pendingCount > 0 && (
            <Badge variant='secondary' className='bg-primary/10 text-primary font-normal'>
              {pendingCount} pending
            </Badge>
          )}
        </DropdownMenuLabel>

        {loading && !payload ? (
          <div className='text-muted-foreground px-4 py-8 text-center text-sm'>
            Loading…
          </div>
        ) : !hasAny ? (
          <EmptyState />
        ) : (
          <>
            {payload!.pendingRequests.length > 0 && (
              <Section title='Pending requests'>
                {payload!.pendingRequests.map((item) => (
                  <RequestRow key={item.id} item={item} onChanged={refresh} />
                ))}
              </Section>
            )}
            {payload!.recentMessages.length > 0 && (
              <Section title='New messages'>
                {payload!.recentMessages.map((item) => (
                  <MessageRow key={item.id} item={item} onNavigate={() => router.push(`/messages/${item.conversationId}`)} />
                ))}
              </Section>
            )}
            {payload!.recentReviews.length > 0 && (
              <Section title='Recent reviews on you'>
                {payload!.recentReviews.map((item) => (
                  <ReviewRow key={item.id} item={item} />
                ))}
              </Section>
            )}
          </>
        )}

        <DropdownMenuSeparator className='m-0' />
        <div className='flex items-center justify-between gap-2 p-2'>
          <Button size='sm' variant='ghost' asChild>
            <Link href='/requests'>View all requests</Link>
          </Button>
          <Button size='sm' variant='ghost' asChild>
            <Link href='/messages'>Open messages</Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className='flex flex-col'>
    <div className='bg-muted/50 px-3 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase'>
      {title}
    </div>
    <div className='flex flex-col'>{children}</div>
  </div>
)

const EmptyState = () => (
  <div className='flex flex-col items-center gap-2 px-4 py-10 text-center'>
    <div className='bg-muted text-muted-foreground rounded-full p-3'>
      <BellOffIcon className='size-5' />
    </div>
    <p className='text-sm font-medium'>You&apos;re all caught up</p>
    <p className='text-muted-foreground max-w-[16rem] text-xs'>
      No pending requests, new messages, or recent reviews right now.
    </p>
  </div>
)

const SOLID_PRIMARY_CLASS =
  'bg-primary/90! text-primary-foreground hover:bg-primary! dark:bg-primary/90! dark:hover:bg-primary!'
const SOLID_DESTRUCTIVE_CLASS =
  'bg-destructive/90! text-white! hover:bg-destructive! dark:bg-destructive/90! dark:hover:bg-destructive!'

type RequestRowProps = {
  item: RequestNotification
  onChanged: () => void | Promise<void>
}

const RequestRow = ({ item, onChanged }: RequestRowProps) => {
  const [pending, startTransition] = useTransition()

  const respond = (status: 'accepted' | 'declined') => {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/requests/${item.id}/status`, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ status }),
        })
        if (!res.ok) {
          toast.error(`Couldn't ${status === 'accepted' ? 'accept' : 'decline'} request`, {
            description: 'Please try again.',
          })
          return
        }
        toast.success(
          status === 'accepted' ? 'Request accepted' : 'Request declined',
        )
        await onChanged()
      } catch {
        toast.error(`Couldn't ${status === 'accepted' ? 'accept' : 'decline'} request`, {
          description: 'Network error. Please try again.',
        })
      }
    })
  }

  return (
    <div className='flex flex-col gap-2 border-b px-3 py-3 last:border-b-0'>
      <div className='flex items-start gap-3'>
        <Link href={`/u/${item.from.id}`} className='shrink-0'>
          <UserAvatar
            name={item.from.name}
            image={item.from.image}
            seed={item.from.id}
            className='size-9 rounded-full'
          />
        </Link>
        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <div className='flex flex-wrap items-baseline gap-x-1.5 text-sm'>
            <Link
              href={`/u/${item.from.id}`}
              className='truncate font-medium hover:underline'
            >
              {item.from.name}
            </Link>
            <span className='text-muted-foreground'>
              sent a {item.typeLabel.toLowerCase()} request
            </span>
          </div>
          <p className='text-muted-foreground line-clamp-2 text-xs'>
            &ldquo;{item.note}&rdquo;
          </p>
          <span className='text-muted-foreground text-[11px]'>
            {formatRelative(item.timestamp)}
          </span>
        </div>
      </div>
      <div className='flex items-center justify-end gap-2'>
        <Button
          size='sm'
          variant='outline'
          onClick={() => respond('declined')}
          disabled={pending}
          className={cn(SOLID_DESTRUCTIVE_CLASS, 'border-transparent')}
        >
          <XIcon />
          Decline
        </Button>
        <Button
          size='sm'
          onClick={() => respond('accepted')}
          disabled={pending}
          className={SOLID_PRIMARY_CLASS}
        >
          <CheckIcon />
          Accept
        </Button>
      </div>
    </div>
  )
}

type MessageRowProps = {
  item: MessageNotification
  onNavigate: () => void
}

const MessageRow = ({ item, onNavigate }: MessageRowProps) => (
  <button
    type='button'
    onClick={onNavigate}
    className='hover:bg-accent/40 flex w-full items-start gap-3 border-b px-3 py-3 text-left last:border-b-0'
  >
    <UserAvatar
      name={item.from.name}
      image={item.from.image}
      seed={item.from.id}
      className='size-9 shrink-0 rounded-full'
    />
    <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
      <div className='flex items-baseline gap-1.5'>
        <span className='truncate text-sm font-medium'>{item.from.name}</span>
        <span className='text-muted-foreground text-xs'>messaged you</span>
      </div>
      <p className='text-muted-foreground line-clamp-2 text-xs'>{item.preview}</p>
      <span className='text-muted-foreground text-[11px]'>
        {formatRelative(item.timestamp)}
      </span>
    </div>
    <MessageCircleIcon className='text-muted-foreground mt-0.5 size-4 shrink-0' />
  </button>
)

const ReviewRow = ({ item }: { item: ReviewNotification }) => (
  <Link
    href={`/u/${item.from.id}`}
    className='hover:bg-accent/40 flex w-full items-start gap-3 border-b px-3 py-3 last:border-b-0'
  >
    <UserAvatar
      name={item.from.name}
      image={item.from.image}
      seed={item.from.id}
      className='size-9 shrink-0 rounded-full'
    />
    <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
      <div className='flex items-center gap-1.5'>
        <span className='truncate text-sm font-medium'>{item.from.name}</span>
        <span className='flex items-center gap-0.5'>
          {Array.from({ length: 5 }).map((_, i) => (
            <StarIcon
              key={i}
              className={cn(
                'size-3',
                i < item.rating
                  ? 'fill-amber-400 stroke-amber-400'
                  : 'fill-none stroke-muted-foreground/40',
              )}
            />
          ))}
        </span>
      </div>
      <p className='text-muted-foreground line-clamp-2 text-xs'>
        &ldquo;{item.comment}&rdquo;
      </p>
      <span className='text-muted-foreground text-[11px]'>
        {formatRelative(item.timestamp)}
      </span>
    </div>
  </Link>
)

export default NotificationDropdown
