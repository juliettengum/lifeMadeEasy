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
import { mapAuthError } from '@/lib/auth-errors'
import { loginSchema, type LoginValues } from '@/lib/auth-schemas'

const LoginForm = () => {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  const onSubmit = async (values: LoginValues) => {
    setFormError(null)
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
      rememberMe: values.rememberMe,
      callbackURL: '/dashboard',
    })
    if (error) {
      setFormError(mapAuthError(error))
      return
    }
    toast.success('Signed in', { description: 'Welcome back.' })
    router.replace('/dashboard')
  }

  return (
    <Form {...form}>
      <form className='space-y-4' onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormError message={formError} onDismiss={() => setFormError(null)} />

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
                    type={isVisible ? 'text' : 'password'}
                    placeholder='Enter your password'
                    className='pr-9'
                    {...field}
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={() => setIsVisible(prevState => !prevState)}
                    className='text-muted-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 rounded-l-none hover:bg-transparent'
                  >
                    {isVisible ? <EyeOffIcon /> : <EyeIcon />}
                    <span className='sr-only'>{isVisible ? 'Hide password' : 'Show password'}</span>
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Remember Me and Forgot Password */}
        <div className='flex items-center justify-between gap-y-2'>
          <FormField
            control={form.control}
            name='rememberMe'
            render={({ field }) => (
              <div className='flex items-center gap-3'>
                <Checkbox
                  id='rememberMe'
                  className='size-6'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label htmlFor='rememberMe' className='text-muted-foreground'>
                  Remember Me
                </Label>
              </div>
            )}
          />

          <Link href='/forgot-password' className='hover:underline'>
            Forgot Password?
          </Link>
        </div>

        <Button
          className='w-full'
          type='submit'
          loading={form.formState.isSubmitting}
          loadingIconPlacement='left'
          loadingText='Signing in...'
        >
          Sign in to Life Made Easy
        </Button>
      </form>
    </Form>
  )
}

export default LoginForm
