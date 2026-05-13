'use client'

import { type ChangeEvent, useRef, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { SaveIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type SubmitErrorHandler, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { TagInput } from '@/components/ui/tag-input'
import { Textarea } from '@/components/ui/textarea'

import { UserAvatar } from '@/components/global/user-avatar'

import { profileSchema, type ProfileValues } from '@/lib/profile-schemas'

const MAX_AVATAR_SIZE = 512
const AVATAR_QUALITY = 0.9

const readImageAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read image file'))
    reader.readAsDataURL(file)
  })

const resizeAvatar = async (file: File) => {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose an image file.')
  }

  const source = await readImageAsDataUrl(file)
  const image = new Image()
  image.src = source
  await image.decode()

  const scale = Math.min(1, MAX_AVATAR_SIZE / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Could not process image.')
  }
  context.drawImage(image, 0, 0, width, height)

  return canvas.toDataURL('image/webp', AVATAR_QUALITY)
}

type ProfileEditFormProps = {
  profileId: string
  initialValues: ProfileValues
  user: {
    id: string
    name: string
    image: string | null
  }
}

export const ProfileEditForm = ({ profileId, initialValues, user }: ProfileEditFormProps) => {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submitting, setSubmitting] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarImage, setAvatarImage] = useState(user.image)

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: initialValues,
    shouldFocusError: true,
  })

  const bioLength = form.watch('bio')?.length ?? 0
  const intent = form.watch('intent')

  const onSubmit = async (values: ProfileValues) => {
    if (submitting) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/profiles/${profileId}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        const code = body?.error as string | undefined
        const msg =
          code === 'VALIDATION'
            ? 'Some fields look off — please review and try again.'
            : code === 'FORBIDDEN'
              ? 'You can only edit your own profile.'
              : code === 'NOT_FOUND'
                ? 'Your profile could not be found.'
                : 'Something went wrong. Please try again.'
        toast.error('Profile not saved', { description: msg })
        setSubmitting(false)
        return
      }
      toast.success('Profile updated', {
        description: 'Your changes are visible on your public profile.',
      })
      form.reset(values)
      // Re-fetch any server data that depends on the profile (e.g. the
      // /u/[id] page cache) so the public profile reflects the new values.
      router.refresh()
    } catch {
      toast.error('Profile not saved', {
        description: 'Network error. Please check your connection and try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const onInvalid: SubmitErrorHandler<ProfileValues> = (errors) => {
    const firstError = Object.values(errors)[0]
    const description =
      typeof firstError?.message === 'string'
        ? firstError.message
        : 'Please review the highlighted fields and try again.'

    toast.error('Profile not saved', { description })
  }

  const onAvatarSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || avatarUploading) return

    setAvatarUploading(true)
    try {
      const image = await resizeAvatar(file)
      const res = await fetch('/api/users/me/avatar', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image }),
      })

      if (!res.ok) {
        toast.error('Photo not saved', {
          description: 'Please choose a PNG, JPEG, or WebP image under 1 MB after resizing.',
        })
        return
      }

      setAvatarImage(image)
      toast.success('Photo updated', {
        description: 'Your new photo is visible on your profile and in discovery.',
      })
      router.refresh()
    } catch (err) {
      toast.error('Photo not saved', {
        description: err instanceof Error ? err.message : 'Please try a different image.',
      })
    } finally {
      setAvatarUploading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
        className='mx-auto flex w-full max-w-3xl flex-col gap-6'
      >
        <div className='flex flex-col gap-1'>
          <h1 className='text-2xl font-semibold tracking-tight md:text-3xl'>Edit profile</h1>
          <p className='text-muted-foreground text-sm'>
            Update how you appear on your public profile and in discovery.
          </p>
        </div>

        <Separator />

        <div className='flex flex-col gap-3'>
          <FormLabel>Avatar</FormLabel>
          <div className='flex items-center gap-4'>
            <UserAvatar
              name={user.name}
              image={avatarImage}
              seed={user.id}
              variant='initials'
              className='size-16 rounded-xl'
            />
            <input
              ref={fileInputRef}
              type='file'
              accept='image/png,image/jpeg,image/webp'
              className='hidden'
              onChange={onAvatarSelected}
            />
            <Button
              type='button'
              variant='outline'
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting || avatarUploading}
              loading={avatarUploading}
            >
              {avatarUploading ? 'Uploading...' : 'Change photo'}
            </Button>
          </div>
          <p className='text-muted-foreground text-xs'>
            PNG, JPEG, or WebP. Large images are resized before upload.
          </p>
        </div>

        <Separator />

        <FormField
          control={form.control}
          name='intent'
          render={({ field }) => (
            <FormItem className='space-y-1'>
              <FormLabel>Profile type</FormLabel>
              <FormControl>
                <Select value={field.value} onValueChange={field.onChange} disabled={submitting}>
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Choose profile type' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='offer'>Offer services</SelectItem>
                    <SelectItem value='need'>Need help</SelectItem>
                    <SelectItem value='both'>Offer and need help</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormDescription>
                This controls which parts of your profile are emphasized.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {(intent === 'offer' || intent === 'both') && (
          <FormField
            control={form.control}
            name='skills'
            render={({ field }) => (
              <FormItem className='space-y-1'>
                <FormLabel>Skills offered</FormLabel>
                <FormControl>
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder='Type a skill and press Enter'
                    maxTags={10}
                    maxLength={80}
                    disabled={submitting}
                  />
                </FormControl>
                <FormDescription>
                  Up to 10 skills. Press Enter or comma after each one.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {(intent === 'need' || intent === 'both') && (
          <>
            <FormField
              control={form.control}
              name='services'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Services needed</FormLabel>
                  <FormControl>
                    <TagInput
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder='Type a service and press Enter'
                      maxTags={10}
                      maxLength={80}
                      disabled={submitting}
                    />
                  </FormControl>
                  <FormDescription>
                    What you&apos;re looking to find from other members.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='paymentPreference'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Payment or trade preference</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange} disabled={submitting}>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Choose a preference' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='either'>Either paid help or trade</SelectItem>
                        <SelectItem value='paid'>I am willing to pay</SelectItem>
                        <SelectItem value='trade'>I prefer to trade services</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormDescription>
                    Shown when people view what you&apos;re looking for.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='budgetNote'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Budget or request note</FormLabel>
                  <FormControl>
                    <Input
                      type='text'
                      placeholder='e.g. Around $50, flexible, or open to a trade'
                      disabled={submitting}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional. Keep it broad and discuss details later.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}

        <FormField
          control={form.control}
          name='availability'
          render={({ field }) => (
            <FormItem className='space-y-1'>
              <FormLabel>Availability or timeline</FormLabel>
              <FormControl>
                <Input
                  type='text'
                  placeholder='e.g. Weekday evenings, Weekends, Flexible'
                  disabled={submitting}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                When you&apos;re generally free to take on work or collaborate.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='bio'
          render={({ field }) => (
            <FormItem className='flex flex-col gap-1.5'>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Share a little about your background, how you like to work, and what you enjoy.'
                  className='min-h-32'
                  disabled={submitting}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                {bioLength}/500 characters. Minimum 10. Shown on your public profile.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />

        <div className='flex items-center justify-end gap-2'>
          <Button
            type='button'
            variant='outline'
            onClick={() => form.reset(initialValues)}
            disabled={submitting || !form.formState.isDirty}
          >
            Discard changes
          </Button>
          <Button
            type='submit'
            loading={submitting}
            loadingIconPlacement='right'
            disabled={!form.formState.isDirty && !submitting}
          >
            <SaveIcon />
            {submitting ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
