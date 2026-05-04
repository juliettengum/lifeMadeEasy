'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheckIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'

import FormError from '@/components/auth/form-error'
import { authClient } from '@/lib/auth-client'
import { mapAuthError } from '@/lib/auth-errors'
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/lib/auth-schemas'

const ForgotPasswordForm = () => {
  const [formError, setFormError] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values: ForgotPasswordValues) => {
    setFormError(null)
    const { error } = await authClient.requestPasswordReset({
      email: values.email,
      redirectTo: '/reset-password',
    })
    if (error) {
      setFormError(mapAuthError(error))
      return
    }
    setSubmittedEmail(values.email)
  }

  if (submittedEmail) {
    return (
      <div className='space-y-4 text-center'>
        <div className='bg-primary/10 text-primary mx-auto flex size-12 items-center justify-center rounded-full'>
          <MailCheckIcon className='size-6' />
        </div>
        <div className='space-y-1'>
          <p className='font-medium'>Check your inbox</p>
          <p className='text-muted-foreground text-sm leading-5'>
            If an account exists for <span className='text-foreground'>{submittedEmail}</span>, a
            reset link is on its way. The link expires in one hour.
          </p>
        </div>
        <Button
          variant='outline'
          className='w-full'
          onClick={() => {
            setSubmittedEmail(null)
            form.reset()
          }}
        >
          Use a different email
        </Button>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form className='space-y-6' onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormError message={formError} onDismiss={() => setFormError(null)} />

        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem className='space-y-1'>
              <FormLabel className='leading-5'>Email address*</FormLabel>
              <FormControl>
                <Input
                  type='email'
                  autoComplete='email'
                  placeholder='Enter your email address'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          className='w-full'
          type='submit'
          loading={form.formState.isSubmitting}
          loadingIconPlacement='left'
          loadingText='Sending reset link...'
        >
          Reset Password
        </Button>
      </form>
    </Form>
  )
}

export default ForgotPasswordForm
