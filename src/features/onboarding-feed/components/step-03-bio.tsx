'use client'

import { useFormContext } from 'react-hook-form'

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'

import type { ProfileValues } from '@/lib/profile-schemas'

const BioStep = () => {
  const { control } = useFormContext<ProfileValues>()

  return (
    <div className='flex flex-col gap-5'>
      <FormField
        control={control}
        name='bio'
        render={({ field }) => (
          <FormItem className='flex flex-col gap-1.5'>
            <FormLabel>Short bio</FormLabel>
            <FormControl>
              <Textarea
                placeholder='Share a little about your background, how you like to work, and what you enjoy.'
                className='bg-background min-h-32'
                {...field}
              />
            </FormControl>
            <FormDescription>
              Between 10 and 500 characters. This appears on your public profile.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default BioStep

