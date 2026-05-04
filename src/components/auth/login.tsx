import Link from 'next/link'
import { BellIcon, ClipboardCheckIcon, MessageSquareIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import { Logo } from '@/components/global/Logo'
import GoogleButton from '@/components/auth/google-button'
import LoginForm from '@/components/auth/login-form'

const Login = () => {
  return (
    <main className='relative min-h-screen overflow-hidden bg-background text-foreground'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_center,oklch(0.511_0.096_186.391/0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_78%)]'
      />

      <div className='relative mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-[0.9fr_440px] lg:px-8'>
        <section className='hidden flex-col gap-8 lg:flex'>
          <Logo variant='full' size={34} href='/' />
          <div className='max-w-xl'>
            <Badge variant='secondary' className='mb-5 rounded-md font-mono text-[10px] tracking-[0.18em] uppercase'>
              Welcome back
            </Badge>
            <h1 className='font-heading text-5xl font-semibold leading-tight tracking-tight text-balance'>
              Pick up your exchanges where you left off.
            </h1>
            <p className='mt-5 text-lg leading-relaxed text-muted-foreground'>
              Return to your messages, requests, reviews, and profile from one calm workspace.
            </p>
          </div>

          <div className='grid max-w-2xl grid-cols-3 gap-3'>
            {[
              { icon: MessageSquareIcon, label: 'Messages' },
              { icon: ClipboardCheckIcon, label: 'Requests' },
              { icon: BellIcon, label: 'Updates' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className='rounded-xl border bg-card/70 p-4'>
                  <div className='mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                    <Icon className='size-4' />
                  </div>
                  <span className='text-sm font-medium'>{item.label}</span>
                </div>
              )
            })}
          </div>
        </section>

        <Card className='relative mx-auto w-full max-w-md overflow-hidden border bg-card/95 shadow-2xl shadow-primary/10'>
          <div className='absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/18 to-transparent' />
          <CardHeader className='relative gap-6 pt-8 text-center'>
            <div className='flex justify-center lg:hidden'>
              <Logo variant='full' size={30} href='/' />
            </div>
            <div>
              <CardTitle className='mb-1.5 text-2xl'>Sign in</CardTitle>
              <CardDescription className='text-base'>
                Access your marketplace dashboard.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className='relative'>
            <div className='mb-6 flex items-center gap-2.5'>
              <GoogleButton callbackURL='/dashboard' />
            </div>

            <div className='mb-6 flex items-center gap-4'>
              <Separator className='flex-1' />
              <p className='text-xs uppercase tracking-wide text-muted-foreground'>or</p>
              <Separator className='flex-1' />
            </div>

            <LoginForm />

            <p className='text-muted-foreground mt-5 text-center text-sm'>
              New here?{' '}
              <Link href='/sign-up' className='font-medium text-foreground hover:underline'>
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

export default Login
