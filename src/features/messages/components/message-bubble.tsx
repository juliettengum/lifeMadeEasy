'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  CornerUpLeftIcon,
  MoreHorizontalIcon,
  PencilIcon,
  ReplyIcon,
  Trash2Icon,
} from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

import { UserAvatar } from '@/components/global/user-avatar'

import type { ChatParticipant, MessageView } from '@/features/messages/types'
import { formatClockTime } from '@/features/messages/utils'

type MessageBubbleProps = {
  message: MessageView
  otherUser: ChatParticipant
  selfUser: ChatParticipant
  showAvatar: boolean
  showTimestamp: boolean
  onReply: (message: MessageView) => void
  onEdit: (id: string, content: string) => void
  onDelete: (id: string) => void
}

export const MessageBubble = ({
  message,
  otherUser,
  selfUser,
  showAvatar,
  showTimestamp,
  onReply,
  onEdit,
  onDelete,
}: MessageBubbleProps) => {
  const { isMine, content, timestamp, id, replyTo } = message

  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(content)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const editRef = useRef<HTMLTextAreaElement>(null)

  const startEditing = () => {
    setDraft(content)
    setIsEditing(true)
  }

  useEffect(() => {
    if (!isEditing) return
    requestAnimationFrame(() => {
      editRef.current?.focus()
      editRef.current?.setSelectionRange(content.length, content.length)
    })
  }, [isEditing, content])

  const saveEdit = () => {
    const trimmed = draft.trim()
    if (!trimmed || trimmed === content) {
      setIsEditing(false)
      return
    }
    onEdit(id, trimmed)
    setIsEditing(false)
  }

  const cancelEdit = () => setIsEditing(false)

  const handleEditKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      saveEdit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      cancelEdit()
    }
  }

  const handleDelete = () => {
    onDelete(id)
    setConfirmDelete(false)
  }

  const handleReply = () => onReply(message)

  return (
    <div
      className={cn(
        'group/bubble flex w-full items-end gap-2',
        isMine ? 'justify-end' : 'justify-start',
      )}
    >
      {!isMine && (
        <div className='w-8 shrink-0'>
          {showAvatar && (
            <UserAvatar
              name={otherUser.name}
              image={otherUser.image}
              seed={otherUser.id}
              className='size-8 rounded-full'
            />
          )}
        </div>
      )}

      <div className={cn('flex max-w-[75%] flex-col gap-1', isMine ? 'items-end' : 'items-start')}>
        <div className={cn('flex items-center gap-1', isMine ? 'flex-row' : 'flex-row-reverse')}>
          {!isEditing && (
            <MessageActions
              isMine={isMine}
              onReply={handleReply}
              onEdit={startEditing}
              onDelete={() => setConfirmDelete(true)}
            />
          )}

          {isEditing ? (
            <div className='bg-card flex min-w-[240px] flex-col gap-2 rounded-2xl border p-2'>
              <Textarea
                ref={editRef}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={handleEditKeyDown}
                className='bg-background field-sizing-content max-h-40 min-h-10 resize-none text-sm'
                rows={1}
                aria-label='Edit message'
              />
              <div className='flex justify-end gap-1.5'>
                <Button variant='ghost' size='sm' onClick={cancelEdit}>
                  Cancel
                </Button>
                <Button size='sm' onClick={saveEdit} disabled={!draft.trim()}>
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'flex flex-col gap-1 rounded-2xl px-3 py-2 text-sm leading-relaxed break-words',
                isMine
                  ? 'bg-primary text-primary-foreground rounded-br-md'
                  : 'bg-muted text-foreground rounded-bl-md',
              )}
            >
              {replyTo && <QuotedReply preview={replyTo} isMine={isMine} />}
              <div className='px-1'>{content}</div>
            </div>
          )}
        </div>

        {showTimestamp && !isEditing && (
          <span className='text-muted-foreground flex items-center gap-1.5 px-1 text-[11px]'>
            <span>{formatClockTime(timestamp)}</span>
            {isMine && <span aria-label='Sent'>✓</span>}
          </span>
        )}
      </div>

      {isMine && (
        <div className='w-8 shrink-0'>
          {showAvatar && (
            <UserAvatar
              name={selfUser.name}
              image={selfUser.image}
              seed={selfUser.id}
              className='size-8 rounded-full'
            />
          )}
        </div>
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>
              This can&apos;t be undone. The message will be removed from this conversation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// Rendered inside the bubble when a message has a reply target. Colors invert
// based on whose bubble it lives in so it reads well against either bg.
const QuotedReply = ({
  preview,
  isMine,
}: {
  preview: NonNullable<MessageView['replyTo']>
  isMine: boolean
}) => (
  <div
    className={cn(
      'flex flex-col gap-0.5 rounded-md border-l-2 px-2 py-1 text-xs',
      isMine
        ? 'border-primary-foreground/70 bg-primary-foreground/10 text-primary-foreground/90'
        : 'border-primary/60 bg-background/60 text-foreground/80',
    )}
  >
    <span className='flex items-center gap-1 font-medium'>
      <CornerUpLeftIcon className='size-3' />
      {preview.senderName}
    </span>
    <span className='line-clamp-2 opacity-85'>{preview.content}</span>
  </div>
)

type MessageActionsProps = {
  isMine: boolean
  onReply: () => void
  onEdit: () => void
  onDelete: () => void
}

const MessageActions = ({ isMine, onReply, onEdit, onDelete }: MessageActionsProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label='Message options'
          className='text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring inline-flex size-7 items-center justify-center rounded-full opacity-0 transition-opacity group-hover/bubble:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 data-[state=open]:opacity-100'
        >
          <MoreHorizontalIcon className='size-4' />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-36'>
        <DropdownMenuItem onSelect={onReply}>
          <ReplyIcon />
          <span>Reply</span>
        </DropdownMenuItem>
        {isMine && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onEdit}>
              <PencilIcon />
              <span>Edit</span>
            </DropdownMenuItem>
            <DropdownMenuItem variant='destructive' onSelect={onDelete}>
              <Trash2Icon />
              <span>Delete</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
