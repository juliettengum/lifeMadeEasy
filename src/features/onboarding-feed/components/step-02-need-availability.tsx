'use client'

import { useFormContext } from 'react-hook-form'

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
        name='paymentPreference'
        render={({ field }) => (
          <FormItem className='space-y-1'>
            <FormLabel>Payment or trade preference</FormLabel>
            <FormControl>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className='bg-background w-full'>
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
              This helps people understand what kind of request you are likely to send.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name='budgetNote'
        render={({ field }) => (
          <FormItem className='space-y-1'>
            <FormLabel>Budget or request note</FormLabel>
            <FormControl>
              <Input
                type='text'
                placeholder='e.g. Around $50, flexible, or open to a trade'
                className='bg-background'
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            </FormControl>
            <FormDescription>
              Optional. You can keep this broad and discuss details later.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default NeedAvailabilityStep
