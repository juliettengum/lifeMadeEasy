'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SendIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { REQUEST_TYPES, type RequestType } from '../types'

type RequestServiceModalProps = {
  recipient: {
    id: string
    name: string
  }
  trigger: React.ReactNode
}

const MAX_NOTE_LENGTH = 500
const MAX_CUSTOM_TYPE_LENGTH = 40
const MIN_NOTE_LENGTH = 10

type FieldErrors = {
  type?: string
  customType?: string
  note?: string
}

const validate = (type: RequestType | undefined, customType: string, note: string): FieldErrors => {
  const errors: FieldErrors = {}
  if (!type) {
    errors.type = 'Pick a request type.'
  }
  if (type === 'other') {
    const trimmed = customType.trim()
    if (trimmed.length === 0) errors.customType = 'Describe your request type.'
    else if (trimmed.length < 2) errors.customType = 'At least 2 characters.'
  }
  const trimmedNote = note.trim()
  if (trimmedNote.length === 0) {
    errors.note = 'Add a short note.'
  } else if (trimmedNote.length < MIN_NOTE_LENGTH) {
    errors.note = `At least ${MIN_NOTE_LENGTH} characters - give some context.`
  }
  return errors
}

export const RequestServiceModal = ({ recipient, trigger }: RequestServiceModalProps) => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<RequestType | undefined>(undefined)
  const [customType, setCustomType] = useState('')
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const errors = validate(type, customType, note)
  const hasErrors = Object.keys(errors).length > 0
  const showErrors = submitted

  const resetState = () => {
    setType(undefined)
    setCustomType('')
    setNote('')
    setSubmitted(false)
    setSubmitting(false)
  }

  const handleOpenChange = (next: boolean) => {
    // Block close while the request is in flight.
    if (submitting && !next) return
    setOpen(next)
    if (!next) resetState()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (hasErrors || submitting) return

    setSubmitting(true)

    const finalType = type as RequestType
    const finalNote =
      finalType === 'other' ? `[${customType.trim()}] ${note.trim()}` : note.trim()

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          receiverId: recipient.id,
          type: finalType,
          note: finalNote,
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        const code = body?.error as string | undefined
        const msg =
          code === 'CANNOT_REQUEST_SELF'
            ? "You can't send a request to yourself."
            : code === 'VALIDATION'
              ? 'Some fields look off - please review and try again.'
              : 'Please try again.'
        toast.error("Request didn't send", { description: msg })
        setSubmitting(false)
        return
      }
      toast.success(`Request sent to ${recipient.name}`, {
        description: "They'll see it in their received requests.",
      })
      setOpen(false)
      resetState()
      // Refresh so /requests reflects the new row if the user navigates there.
      router.refresh()
    } catch {
      toast.error("Request didn't send", {
        description: 'Network error. Please try again.',
      })
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={handleSubmit} className='flex flex-col gap-5' noValidate>
          <DialogHeader>
            <DialogTitle className='text-xl leading-tight'>
              Request service from {recipient.name}
            </DialogTitle>
            <DialogDescription>
              Pick a request type and add a short note. {recipient.name} can accept or decline.
            </DialogDescription>
          </DialogHeader>

          <Field data-invalid={showErrors && !!errors.type ? true : undefined}>
            <FieldLabel htmlFor='request-type'>Type</FieldLabel>
            <Select
              value={type}
              onValueChange={(v) => setType(v as RequestType)}
              disabled={submitting}
            >
              <SelectTrigger
                id='request-type'
                className='w-full'
                aria-invalid={showErrors && !!errors.type}
              >
                <SelectValue placeholder='Select a type' />
              </SelectTrigger>
              <SelectContent>
                {REQUEST_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {showErrors && errors.type ? <FieldError>{errors.type}</FieldError> : null}
          </Field>

          {type === 'other' ? (
            <Field data-invalid={showErrors && !!errors.customType ? true : undefined}>
              <FieldLabel htmlFor='request-custom-type'>Describe the type</FieldLabel>
              <Input
                id='request-custom-type'
                value={customType}
                onChange={(e) => setCustomType(e.target.value.slice(0, MAX_CUSTOM_TYPE_LENGTH))}
                placeholder='e.g. Portfolio review, Resume feedback'
                maxLength={MAX_CUSTOM_TYPE_LENGTH}
                aria-invalid={showErrors && !!errors.customType}
                disabled={submitting}
              />
              {showErrors && errors.customType ? (
                <FieldError>{errors.customType}</FieldError>
              ) : null}
            </Field>
          ) : null}

          <Field data-invalid={showErrors && !!errors.note ? true : undefined}>
            <FieldLabel htmlFor='request-note'>Note</FieldLabel>
            <Textarea
              id='request-note'
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE_LENGTH))}
              placeholder="Briefly describe what you'd like help with..."
              rows={4}
              maxLength={MAX_NOTE_LENGTH}
              aria-invalid={showErrors && !!errors.note}
              disabled={submitting}
            />
            <div className='flex items-center justify-between'>
              <div className='text-destructive text-sm'>
                {showErrors && errors.note ? errors.note : null}
              </div>
              <div className='text-muted-foreground text-xs'>
                {note.length}/{MAX_NOTE_LENGTH}
              </div>
            </div>
          </Field>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              loading={submitting}
              loadingIconPlacement='right'
            >
              <SendIcon />
              {submitting ? 'Sending...' : 'Send request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
