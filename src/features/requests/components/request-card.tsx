'use client'

import Link from 'next/link'
import { CheckIcon, MessageCircleIcon, XIcon } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { UserAvatar } from '@/components/global/user-avatar'
import { cn } from '@/lib/utils'

import type { RequestStatus, RequestView } from '../types'
import { formatRequestTimestamp } from '../utils'
import { StatusBadge } from './status-badge'

type RequestCardProps = {
  request: RequestView
  onStatusChange: (requestId: string, status: Extract<RequestStatus, 'accepted' | 'declined'>) => void
}

type ConfirmKind = 'accept' | 'decline'

// Resting tone is /90 (the softer color the user preferred on both), hover
// deepens to the full tone for affordance. Same pattern for Accept (primary)
// and Decline (destructive).
//
// Important (`!`) is required because `AlertDialogAction` wraps `Button` with
// `variant="default"` via `asChild` — Radix Slot concatenates classNames
// without tailwind-merge, so without `!` our `bg-destructive/90` can lose to
// the variant's `bg-primary` depending on generated CSS order (which is how
// the dialog's Decline button was rendering green).
const SOLID_PRIMARY_CLASS =
  'bg-primary/90! text-primary-foreground hover:bg-primary! dark:bg-primary/90! dark:hover:bg-primary!'
const SOLID_DESTRUCTIVE_CLASS =
  'bg-destructive/90! text-white! hover:bg-destructive! dark:bg-destructive/90! dark:hover:bg-destructive!'

const CONFIRM_COPY: Record<
  ConfirmKind,
  {
    title: string
    description: (name: string) => string
    confirmLabel: string
    confirmClassName: string
  }
> = {
  accept: {
    title: 'Accept this request?',
    description: (name) =>
      `${name} will be notified. You can follow up directly in Messages.`,
    confirmLabel: 'Accept',
    confirmClassName: SOLID_PRIMARY_CLASS,
  },
  decline: {
    title: 'Decline this request?',
    description: (name) => `${name} will be notified that you're not available.`,
    confirmLabel: 'Decline',
    confirmClassName: SOLID_DESTRUCTIVE_CLASS,
  },
}

export const RequestCard = ({ request, onStatusChange }: RequestCardProps) => {
  const { otherUser, typeLabel, note, status, direction, timestamp } = request
  const isReceived = direction === 'received'
  const isPending = status === 'pending'
  const showActions = isReceived && isPending

  const handleConfirm = (kind: ConfirmKind) => {
    const nextStatus = kind === 'accept' ? 'accepted' : 'declined'
    onStatusChange(request.id, nextStatus)
  }

  return (
    <Card className='gap-0'>
      <CardContent className='flex flex-col gap-4 p-4'>
        <div className='flex items-start gap-3'>
          <Link href={`/u/${otherUser.id}`} className='shrink-0'>
            <UserAvatar
              name={otherUser.name}
              image={otherUser.image}
              seed={otherUser.id}
              className='size-10 rounded-full'
            />
          </Link>
          <div className='flex min-w-0 flex-1 flex-col gap-1'>
            <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
              <Link
                href={`/u/${otherUser.id}`}
                className='text-sm font-semibold hover:underline'
              >
                {otherUser.name}
              </Link>
              <span className='text-muted-foreground text-xs'>
                {isReceived ? 'sent you a request' : 'you requested'}
              </span>
            </div>
            <div className='text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs'>
              <span className='font-medium'>{typeLabel}</span>
              <span aria-hidden>•</span>
              <span>{formatRequestTimestamp(timestamp)}</span>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        <p className='text-sm leading-relaxed whitespace-pre-wrap'>{note}</p>

        <div className='flex flex-wrap items-center gap-2'>
          {showActions ? (
            <>
              <ConfirmAction
                kind='accept'
                otherUser={otherUser}
                typeLabel={typeLabel}
                note={note}
                onConfirm={() => handleConfirm('accept')}
              >
                <Button size='sm' className={SOLID_PRIMARY_CLASS}>
                  <CheckIcon />
                  Accept
                </Button>
              </ConfirmAction>
              <ConfirmAction
                kind='decline'
                otherUser={otherUser}
                typeLabel={typeLabel}
                note={note}
                onConfirm={() => handleConfirm('decline')}
              >
                <Button size='sm' className={SOLID_DESTRUCTIVE_CLASS}>
                  <XIcon />
                  Decline
                </Button>
              </ConfirmAction>
            </>
          ) : null}
          <Button size='sm' variant='ghost' asChild className='ml-auto'>
            <Link href={`/messages/${otherUser.id}`}>
              <MessageCircleIcon />
              Message
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

type ConfirmActionProps = {
  kind: ConfirmKind
  otherUser: RequestView['otherUser']
  typeLabel: string
  note: string
  onConfirm: () => void
  children: React.ReactNode
}

const ConfirmAction = ({
  kind,
  otherUser,
  typeLabel,
  note,
  onConfirm,
  children,
}: ConfirmActionProps) => {
  const copy = CONFIRM_COPY[kind]
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className='sm:max-w-md'>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title}</AlertDialogTitle>
          <AlertDialogDescription>{copy.description(otherUser.name)}</AlertDialogDescription>
        </AlertDialogHeader>

        <div className='flex items-start gap-3 pt-1'>
          <UserAvatar
            name={otherUser.name}
            image={otherUser.image}
            seed={otherUser.id}
            className='size-9 shrink-0 rounded-full'
          />
          <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='text-sm font-medium'>{otherUser.name}</span>
              <Badge variant='secondary' className='font-normal'>
                {typeLabel}
              </Badge>
            </div>
            <p className='text-muted-foreground line-clamp-3 text-sm leading-relaxed'>
              &ldquo;{note}&rdquo;
            </p>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={cn(copy.confirmClassName)}
          >
            {copy.confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
