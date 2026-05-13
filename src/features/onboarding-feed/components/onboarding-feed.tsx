'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import * as Stepperize from '@stepperize/react'
import { ChevronLeftIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm, useWatch, type FieldPath } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Form } from '@/components/ui/form'

import { cn } from '@/lib/utils'

import FormError from '@/components/auth/form-error'
import { profileSchema, type ProfileIntent, type ProfileValues } from '@/lib/profile-schemas'

import IntentStep from '@/features/onboarding-feed/components/step-00-intent'
import OfferStep from '@/features/onboarding-feed/components/step-01-offer'
import NeedAvailabilityStep from '@/features/onboarding-feed/components/step-02-need-availability'
import BioStep from '@/features/onboarding-feed/components/step-03-bio'
import CompleteStep from '@/features/onboarding-feed/components/step-04-complete'

const { useStepper } = Stepperize.defineStepper(
  {
    id: 'onboarding-intent',
    title: 'What brings you here?',
    description: 'Set up only the parts of your profile that match what you need right now.'
  },
  {
    id: 'onboarding-offer',
    title: 'What can you offer?',
    description: 'Tell others what you can help with so they can find and request you.'
  },
  {
    id: 'onboarding-need',
    title: 'What do you need?',
    description: "Tell us what you'd like to find and whether paid help, trades, or either works."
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
  'onboarding-intent': ['intent'],
  'onboarding-offer': ['skills'],
  'onboarding-need': ['services', 'paymentPreference', 'budgetNote'],
  'onboarding-bio': ['availability', 'bio'],
  'onboarding-complete': []
}

const shouldShowStep = (stepId: string, intent: ProfileIntent) => {
  if (stepId === 'onboarding-offer') return intent === 'offer' || intent === 'both'
  if (stepId === 'onboarding-need') return intent === 'need' || intent === 'both'
  return true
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
    defaultValues: {
      intent: 'both',
      skills: [],
      services: [],
      paymentPreference: 'either',
      budgetNote: '',
      availability: '',
      bio: ''
    }
  })
  const intent = useWatch({ control: form.control, name: 'intent' })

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
    const nextStep = allSteps.slice(currentIndex + 1).find(step => shouldShowStep(step.id, intent))
    if (nextStep) {
      stepper.navigation.goTo(nextStep.id)
    }
  }

  const handleBack = () => {
    setFormError(null)
    const prevStep = allSteps.slice(0, currentIndex).reverse().find(step => shouldShowStep(step.id, intent))
    if (prevStep) {
      stepper.navigation.goTo(prevStep.id)
    }
  }

  return (
    <Form {...form}>
      <Card className='bg-muted flex w-full flex-col-reverse overflow-hidden py-0 lg:min-h-145 lg:flex-row'>
        <CardContent className='flex w-full flex-col justify-start p-6 lg:w-[42%] lg:p-10'>
          <div className='min-h-5'>
            {currentIndex > 0 && (
              <Button
                type='button'
                variant='ghost'
                className='gap-1 px-0!'
                onClick={handleBack}
              >
                <ChevronLeftIcon className='size-4' />
                Back
              </Button>
            )}
          </div>

          <div className='flex flex-1 flex-col items-start justify-between gap-10 md:flex'>
            <div className='flex flex-col gap-3'>
              <h1 className='text-xl leading-tight font-bold tracking-tight md:text-4xl'>{currentStep.title}</h1>
              <p className='text-muted-foreground max-w-xs text-sm leading-relaxed'>{currentStep.description}</p>
            </div>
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
              <div className='flex items-center justify-center gap-1.5'>
                {allSteps.map((step, i) => {
                  const isVisible = shouldShowStep(step.id, intent)
                  return (
                    <button
                      type='button'
                      key={step.id}
                      onClick={() => {
                        setFormError(null)
                        if (isVisible) stepper.navigation.goTo(step.id)
                      }}
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        !isVisible && 'hidden',
                        i === currentIndex ? 'bg-primary w-5' : 'bg-muted-foreground/30 w-2'
                      )}
                      aria-label={`Go to step ${i + 1}`}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </CardContent>

        <div className='bg-background flex flex-1 items-start justify-center overflow-y-auto p-6 transition-colors duration-500 lg:p-10'>
          <div className='flex w-full flex-col gap-4'>
            <FormError message={formError} onDismiss={() => setFormError(null)} />
            {stepper.flow.switch({
              'onboarding-intent': () => <IntentStep />,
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
