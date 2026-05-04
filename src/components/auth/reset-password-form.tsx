'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'

import FormError from '@/components/auth/form-error'
import { authClient } from '@/lib/auth-client'
import { mapAuthError } from '@/lib/auth-errors'
import { resetPasswordSchema, type ResetPasswordValues } from '@/lib/auth-schemas'

const ResetPasswordForm = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const linkError = searchParams.get('error')

  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)
  const [formError, setFormError] = useState<string | null>(
    linkError ? mapAuthError({ code: linkError }) : null,
  )

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormError(null)
    if (!token) {
      setFormError(mapAuthError({ code: 'INVALID_TOKEN' }))
      return
    }
    const { error } = await authClient.resetPassword({
      newPassword: values.password,
      token,
    })
    if (error) {
      setFormError(mapAuthError(error))
      return
    }
    toast.success('Password updated', { description: 'Sign in with your new password.' })
    router.replace('/login')
  }

  const disabled = !token && !linkError ? false : !token

  return (
    <Form {...form}>
      <form className='space-y-4' onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormError message={formError} onDismiss={() => setFormError(null)} />

        {/* Password */}
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem className='w-full space-y-1'>
              <FormLabel className='leading-5'>New Password*</FormLabel>
              <FormControl>
                <div className='relative'>
                  <Input
                    type={isPasswordVisible ? 'text' : 'password'}
                    autoComplete='new-password'
                    placeholder='••••••••••••••••'
                    className='pr-9'
                    {...field}
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={() => setIsPasswordVisible(prevState => !prevState)}
                    className='text-muted-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 rounded-l-none hover:bg-transparent'
                  >
                    {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                    <span className='sr-only'>
                      {isPasswordVisible ? 'Hide password' : 'Show password'}
                    </span>
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Confirm Password */}
        <FormField
          control={form.control}
          name='confirmPassword'
          render={({ field }) => (
            <FormItem className='w-full space-y-1'>
              <FormLabel className='leading-5'>Confirm New Password*</FormLabel>
              <FormControl>
                <div className='relative'>
                  <Input
                    type={isConfirmPasswordVisible ? 'text' : 'password'}
                    autoComplete='new-password'
                    placeholder='••••••••••••••••'
                    className='pr-9'
                    {...field}
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={() => setIsConfirmPasswordVisible(prevState => !prevState)}
                    className='text-muted-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 rounded-l-none hover:bg-transparent'
                  >
                    {isConfirmPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                    <span className='sr-only'>
                      {isConfirmPasswordVisible ? 'Hide password' : 'Show password'}
                    </span>
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          className='w-full'
          type='submit'
          disabled={disabled}
          loading={form.formState.isSubmitting}
          loadingIconPlacement='left'
          loadingText='Updating password...'
        >
          Update Password
        </Button>
      </form>
    </Form>
  )
}

export default ResetPasswordForm
