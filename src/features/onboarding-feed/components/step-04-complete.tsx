'use client'

import { useFormContext } from 'react-hook-form'

import { Badge } from '@/components/ui/badge'

import type { ProfileValues } from '@/lib/profile-schemas'

const CompleteStep = () => {
  const { watch } = useFormContext<ProfileValues>()
  const values = watch()
  const intentLabel =
    values.intent === 'offer' ? 'Offer services' : values.intent === 'need' ? 'Need help' : 'Offer and need help'
  const paymentLabel =
    values.paymentPreference === 'paid'
      ? 'Willing to pay'
      : values.paymentPreference === 'trade'
        ? 'Prefers trade'
        : 'Paid help or trade'

  return (
    <div className='relative flex flex-col gap-6'>
      <div className='flex flex-col gap-2'>
        <h2 className='text-3xl leading-tight font-bold tracking-tight md:text-4xl'>
          You&apos;re all set!{' '}
          <span role='img' aria-label='celebration'>
            🎉
          </span>
        </h2>
        <p className='text-sm leading-relaxed'>
          Take a quick look at your profile before we save it.
        </p>
      </div>

      <div className='border-card bg-card flex max-h-118 items-center justify-center rounded-xl border-12'>
        <div className='flex w-full flex-col gap-5 p-2'>
          <div className='flex flex-col gap-2'>
            <span className='text-xs font-medium tracking-wide uppercase'>
              Joining to
            </span>
            <p className='text-foreground text-sm leading-relaxed break-words'>
              {intentLabel}
            </p>
          </div>

          {(values.intent === 'offer' || values.intent === 'both') && (
            <div className='flex flex-col gap-2'>
            <span className='text-xs font-medium tracking-wide uppercase'>
              Skills you offer
            </span>
            {values.skills.length > 0 ? (
              <div className='flex flex-wrap gap-1.5'>
                {values.skills.map((s, i) => (
                  <Badge key={`${s}-${i}`} variant='secondary'>
                    {s}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className='text-sm italic'>None added yet</p>
            )}
          </div>
          )}

          {(values.intent === 'need' || values.intent === 'both') && (
            <div className='flex flex-col gap-2'>
            <span className='text-xs font-medium tracking-wide uppercase'>
              Services you need
            </span>
            {values.services.length > 0 ? (
              <div className='flex flex-wrap gap-1.5'>
                {values.services.map((s, i) => (
                  <Badge key={`${s}-${i}`} variant='secondary'>
                    {s}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className='text-sm italic'>None added yet</p>
            )}
          </div>
          )}

          {(values.intent === 'need' || values.intent === 'both') && (
            <div className='flex flex-col gap-1'>
              <span className='text-xs font-medium tracking-wide uppercase'>
                Payment preference
              </span>
              <p className='text-foreground text-sm leading-relaxed break-words'>
                {paymentLabel}
                {values.budgetNote ? ` - ${values.budgetNote}` : ''}
              </p>
            </div>
          )}

          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium tracking-wide uppercase'>
              Availability
            </span>
            <p className='text-foreground text-sm leading-relaxed break-words'>
              {values.availability || '—'}
            </p>
          </div>

          <div className='flex flex-col gap-1'>
            <span className='text-xs font-medium tracking-wide uppercase'>
              Bio
            </span>
            <p className='text-foreground text-sm leading-relaxed break-words'>
              {values.bio || '—'}
            </p>
          </div>
        </div>
      </div>

      <div className='from-background absolute bottom-0 z-1 h-1/2 w-full bg-gradient-to-t to-transparent' />
      <p className='z-2 text-center text-sm'>
        Hit <span className='text-foreground font-semibold'>Complete setup</span> on the left to save your profile.
      </p>
    </div>
  )
}

export default CompleteStep
