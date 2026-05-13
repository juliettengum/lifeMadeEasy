'use client'

import { BriefcaseBusinessIcon, HandCoinsIcon, RepeatIcon } from 'lucide-react'
import { useFormContext } from 'react-hook-form'

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import type { ProfileValues } from '@/lib/profile-schemas'

const intents = [
  {
    value: 'offer',
    title: 'Offer services',
    description: 'I want people to find and request what I can do.',
    icon: BriefcaseBusinessIcon,
  },
  {
    value: 'need',
    title: 'Need help',
    description: 'I am looking for someone and may pay, trade, or both.',
    icon: HandCoinsIcon,
  },
  {
    value: 'both',
    title: 'Both',
    description: 'I can offer help and I am also looking for help.',
    icon: RepeatIcon,
  },
] as const

const IntentStep = () => {
  const { control } = useFormContext<ProfileValues>()

  return (
    <FormField
      control={control}
      name='intent'
      render={({ field }) => (
        <FormItem className='space-y-3'>
          <FormLabel>How do you want to use Life Made Easy?</FormLabel>
          <FormControl>
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              className='grid gap-3'
            >
              {intents.map((intent) => {
                const Icon = intent.icon
                return (
                  <label
                    key={intent.value}
                    className='border-input bg-background hover:bg-muted/60 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5 flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors'
                  >
                    <RadioGroupItem value={intent.value} className='mt-1' />
                    <Icon className='text-primary mt-0.5 size-5 shrink-0' />
                    <span className='grid gap-1'>
                      <span className='font-medium'>{intent.title}</span>
                      <span className='text-muted-foreground text-sm leading-relaxed'>
                        {intent.description}
                      </span>
                    </span>
                  </label>
                )
              })}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default IntentStep
