'use client'

import { useFormContext } from 'react-hook-form'

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { TagInput } from '@/components/ui/tag-input'

import type { ProfileValues } from '@/lib/profile-schemas'

const OfferStep = () => {
  const { control } = useFormContext<ProfileValues>()

  return (
    <div className='flex flex-col gap-4'>
      <FormField
        control={control}
        name='skills'
        render={({ field }) => (
          <FormItem className='space-y-1'>
            <FormLabel>Skills you offer</FormLabel>
            <FormControl>
              <TagInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder='Type a skill and press Enter'
                maxTags={10}
                maxLength={80}
              />
            </FormControl>
            <FormDescription>
              Add up to 10 skills. Press Enter or comma after each one. These help people find you in search and categories.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default OfferStep
