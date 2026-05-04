'use client'

import { useFormContext } from 'react-hook-form'

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { TagInput } from '@/components/ui/tag-input'

import type { ProfileValues } from '@/lib/profile-schemas'

const NeedAvailabilityStep = () => {
  const { control } = useFormContext<ProfileValues>()

  return (
    <div className='flex flex-col gap-5'>
      <FormField
        control={control}
        name='services'
        render={({ field }) => (
          <FormItem className='space-y-1'>
            <FormLabel>Services you need</FormLabel>
            <FormControl>
              <TagInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder='Type a service and press Enter'
                maxTags={10}
                maxLength={80}
              />
            </FormControl>
            <FormDescription>
              Add up to 10 services you&apos;re looking to find. Press Enter or comma after each one.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name='availability'
        render={({ field }) => (
          <FormItem className='space-y-1'>
            <FormLabel>Availability</FormLabel>
            <FormControl>
              <Input
                type='text'
                placeholder='e.g. Weekday evenings, Weekends, Flexible'
                className='bg-background'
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
    </div>
  )
}

export default NeedAvailabilityStep
