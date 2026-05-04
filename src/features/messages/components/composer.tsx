'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CornerUpLeftIcon, SendHorizonalIcon, SmileIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

import type { ChatParticipant, ReplyPreview } from '@/features/messages/types'

type ComposerProps = {
  otherUser: ChatParticipant
  onSend: (content: string) => void
  replyingTo: ReplyPreview | null
  onCancelReply: () => void
}

const QUICK_EMOJIS = [
  '👍', '🙏', '🎉', '🔥', '❤️', '👏', '✨', '💯',
  '😊', '😂', '😅', '🤔', '🤝', '👀', '🙌', '💪',
  '📝', '✅', '❌', '⏰', '📎', '💡', '🚀', '👋',
]

export const Composer = ({ otherUser, onSend, replyingTo, onCancelReply }: ComposerProps) => {
  const [value, setValue] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Focus the composer when a reply target is picked so the user can type
  // immediately. Not a state sync — just imperative DOM work.
  useEffect(() => {
    if (replyingTo) textareaRef.current?.focus()
  }, [replyingTo])

  const firstName = otherUser.name.trim().split(/\s+/)[0] ?? otherUser.name
  const canSend = value.trim().length > 0

  const handleSend = () => {
    if (!canSend) return
    onSend(value)
    setValue('')
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    } else if (e.key === 'Escape' && replyingTo) {
      e.preventDefault()
      onCancelReply()
    }
  }

  const insertEmoji = (emoji: string) => {
    const el = textareaRef.current
    if (!el) {
      setValue(prev => prev + emoji)
      return
    }
    const start = el.selectionStart ?? value.length
    const end = el.selectionEnd ?? value.length
    const next = value.slice(0, start) + emoji + value.slice(end)
    setValue(next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + emoji.length
      el.setSelectionRange(pos, pos)
    })
  }

  return (
    <div className='bg-card shrink-0 border-t'>
      {replyingTo && (
        <div className='bg-muted/40 flex items-start gap-2 border-b px-3 py-2'>
          <CornerUpLeftIcon className='text-muted-foreground mt-0.5 size-4 shrink-0' />
          <div className='flex min-w-0 flex-1 flex-col gap-0.5 border-l-2 border-primary/60 pl-2'>
            <span className='text-xs font-medium'>
              Replying to {replyingTo.fromMe ? 'yourself' : replyingTo.senderName}
            </span>
            <p className='text-muted-foreground truncate text-xs'>
              {replyingTo.content}
            </p>
          </div>
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            onClick={onCancelReply}
            aria-label='Cancel reply'
          >
            <XIcon />
          </Button>
        </div>
      )}

      <div className='flex items-end gap-2 p-3'>
        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
          <PopoverTrigger asChild>
            <Button variant='ghost' size='icon' aria-label='Add emoji'>
              <SmileIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent align='start' side='top' className='w-64 p-2'>
            <div className='grid grid-cols-8 gap-1'>
              {QUICK_EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  type='button'
                  onClick={() => {
                    insertEmoji(emoji)
                    setEmojiOpen(false)
                  }}
                  className='hover:bg-accent focus-visible:ring-ring flex size-7 items-center justify-center rounded-md text-base transition-colors focus-visible:outline-none focus-visible:ring-2'
                >
                  {emoji}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Textarea
          ref={textareaRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={replyingTo ? `Reply to ${firstName}...` : `Message ${firstName}...`}
          className={cn(
            'bg-background max-h-40 min-h-10 resize-none py-2',
            'field-sizing-content',
          )}
          rows={1}
          aria-label='Message'
        />

        <Button
          size='icon'
          onClick={handleSend}
          disabled={!canSend}
          aria-label='Send message'
        >
          <SendHorizonalIcon />
        </Button>
      </div>
    </div>
  )
}
