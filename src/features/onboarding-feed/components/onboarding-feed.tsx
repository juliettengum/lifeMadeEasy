'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import * as Stepperize from '@stepperize/react'
import { ChevronLeftIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm, type FieldPath } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Form } from '@/components/ui/form'

import { cn } from '@/lib/utils'

import FormError from '@/components/auth/form-error'
import { profileSchema, type ProfileValues } from '@/lib/profile-schemas'

import OfferStep from '@/features/onboarding-feed/components/step-01-offer'
import NeedAvailabilityStep from '@/features/onboarding-feed/components/step-02-need-availability'
import BioStep from '@/features/onboarding-feed/components/step-03-bio'
import CompleteStep from '@/features/onboarding-feed/components/step-04-complete'

const { useStepper } = Stepperize.defineStepper(
  {
    id: 'onboarding-offer',
    title: 'What skills do you offer?',
    description: 'Tell others what you can help with — one main skill keeps your profile clear.'
  },
  {
    id: 'onboarding-need',
    title: 'What are you looking for?',
    description: "Tell us what services you'd like to find, and when you're generally available."
  },
  {
    id: 'onboarding-bio',
    title: 'Introduce yourself',
    description: "A short bio helps others decide if you're the right fit."
  },
  {
    id: 'onboarding-complete',
    title: 'Review your profile',
    description: 'Make sure everything looks right, then complete setup to head to your dashboard.'
  }
)

const stepFields: Record<string, FieldPath<ProfileValues>[]> = {
  'onboarding-offer': ['skills'],
  'onboarding-need': ['services', 'availability'],
  'onboarding-bio': ['bio'],
  'onboarding-complete': []
}

export type StepperType = ReturnType<typeof useStepper>

const OnboardingSplit = () => {
  const router = useRouter()
  const stepper = useStepper()
  const allSteps = stepper.state.all
  const currentId = stepper.state.current.data.id
  const currentIndex = stepper.lookup.getIndex(currentId)
  const currentStep = stepper.state.current.data

  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: { skills: [], services: [], availability: '', bio: '' }
  })

  const onSubmit = async (values: ProfileValues) => {
    setFormError(null)
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values)
      })
      if (res.status === 201) {
        toast.success('Profile saved', { description: 'Welcome to Life Made Easy.' })
        router.replace('/dashboard')
        return
      }
      if (res.status === 409) {
        setFormError('You already have a profile. Heading to your dashboard...')
        router.replace('/dashboard')
        return
      }
      if (res.status === 401) {
        setFormError('Your session has expired. Please sign in again.')
        return
      }
      const body = await res.json().catch(() => null)
      setFormError(body?.error ?? 'Something went wrong. Please try again.')
    } catch {
      setFormError('Network error. Please check your connection and try again.')
    }
  }

  const handleNext = async () => {
    setFormError(null)
    const fieldsForStep = stepFields[currentId] ?? []
    const ok = fieldsForStep.length === 0 ? true : await form.trigger(fieldsForStep)
    if (!ok) return
    if (stepper.state.isLast) {
      await form.handleSubmit(onSubmit)()
      return
    }
    stepper.navigation.next()
  }

  return (
    <Form {...form}>
      <Card className='bg-muted flex w-full flex-col-reverse overflow-hidden py-0 lg:min-h-145 lg:flex-row'>
        {/* Left Panel */}
        <CardContent className='flex w-full flex-col justify-start p-6 lg:w-[42%] lg:p-10'>
          {/* Back button */}
          <div className='min-h-5'>
            {!stepper.state.isFirst && (
              <Button
                type='button'
                variant='ghost'
                className='gap-1 px-0!'
                onClick={() => {
                  setFormError(null)
                  stepper.navigation.prev()
                }}
              >
                <ChevronLeftIcon className='size-4' />
                Back
              </Button>
            )}
          </div>

          {/* Title & Description */}
          <div className='flex flex-1 flex-col items-start justify-between gap-10 md:flex'>
            <div className='flex flex-col gap-3'>
              <h1 className='text-xl leading-tight font-bold tracking-tight md:text-4xl'>{currentStep.title}</h1>
              <p className='text-muted-foreground max-w-xs text-sm leading-relaxed'>{currentStep.description}</p>
            </div>
            {/* Next / Finish button + step dots */}
            <div className='flex w-full flex-col gap-5'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                loading={form.formState.isSubmitting}
                loadingIconPlacement='left'
                loadingText='Saving...'
                onClick={handleNext}
              >
                {stepper.state.isLast ? 'Complete setup' : 'Next'}
              </Button>
              {/* Step dots */}
              <div className='flex items-center justify-center gap-1.5'>
                {allSteps.map((step, i) => (
                  <button
                    type='button'
                    key={step.id}
                    onClick={() => {
                      setFormError(null)
                      stepper.navigation.goTo(step.id)
                    }}
                    className={cn(
                      'h-2 rounded-full transition-all duration-300',
                      i === currentIndex ? 'bg-primary w-5' : 'bg-muted-foreground/30 w-2'
                    )}
                    aria-label={`Go to step ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </CardContent>

        {/* Right Panel */}
        <div
          className={cn(
            'bg-background flex flex-1 items-start justify-center overflow-y-auto p-6 transition-colors duration-500 lg:p-10'
          )}
        >
          <div className='flex w-full flex-col gap-4'>
            <FormError message={formError} onDismiss={() => setFormError(null)} />
            {stepper.flow.switch({
              'onboarding-offer': () => <OfferStep />,
              'onboarding-need': () => <NeedAvailabilityStep />,
              'onboarding-bio': () => <BioStep />,
              'onboarding-complete': () => <CompleteStep />
            })}
          </div>
        </div>
      </Card>
    </Form>
  )
}

export default OnboardingSplit
