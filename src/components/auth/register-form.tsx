'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import FormError from '@/components/auth/form-error'
import { authClient } from '@/lib/auth-client'
import { registerSchema, type RegisterValues } from '@/lib/auth-schemas'
import { mapAuthError } from '@/lib/auth-errors'

const RegisterForm = () => {
  const router = useRouter()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  })

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null)
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: '/onboarding',
    })
    if (error) {
      setFormError(mapAuthError(error))
      return
    }
    toast.success('Account created', { description: 'Finish setting up your profile.' })
    router.replace('/onboarding')
  }

  return (
    <Form {...form}>
      <form className='space-y-4' onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormError message={formError} onDismiss={() => setFormError(null)} />

        {/* Name */}
        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem className='space-y-1'>
              <FormLabel className='leading-5'>Full name*</FormLabel>
              <FormControl>
                <Input type='text' autoComplete='name' placeholder='Jane Doe' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Email */}
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem className='space-y-1'>
              <FormLabel className='leading-5'>Email address*</FormLabel>
              <FormControl>
                <Input type='email' placeholder='Enter your email address' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Password */}
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem className='w-full space-y-1'>
              <FormLabel className='leading-5'>Password*</FormLabel>
              <FormControl>
                <div className='relative'>
                  <Input
                    type={isPasswordVisible ? 'text' : 'password'}
                    placeholder='Enter a password'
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
                    <span className='sr-only'>{isPasswordVisible ? 'Hide password' : 'Show password'}</span>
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
              <FormLabel className='leading-5'>Confirm Password*</FormLabel>
              <FormControl>
                <div className='relative'>
                  <Input
                    type={isConfirmPasswordVisible ? 'text' : 'password'}
                    placeholder='Confirm your password'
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

        {/* Privacy policy */}
        <FormField
          control={form.control}
          name='acceptTerms'
          render={({ field }) => (
            <FormItem className='space-y-1'>
              <div className='flex items-center gap-3'>
                <Checkbox
                  id='acceptTerms'
                  className='size-6'
                  checked={field.value}
                  onCheckedChange={checked => field.onChange(checked === true)}
                />
                <Label htmlFor='acceptTerms'>
                  <span className='text-muted-foreground'>I agree to</span>{' '}
                  <Link href='/privacy'>privacy policy & terms</Link>
                </Label>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          className='w-full'
          type='submit'
          loading={form.formState.isSubmitting}
          loadingIconPlacement='left'
          loadingText='Creating account...'
        >
          Sign up to Life Made Easy
        </Button>
      </form>
    </Form>
  )
}

export default RegisterForm

