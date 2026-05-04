'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

import { authClient } from '@/lib/auth-client'
import { mapAuthError } from '@/lib/auth-errors'

type GoogleButtonProps = {
  callbackURL?: string
  label?: string
}

const GoogleButton = ({
  callbackURL = '/onboarding',
  label = 'Continue with Google',
}: GoogleButtonProps) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleClick = async () => {
    setIsLoading(true)
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL,
    })
    if (error) {
      setIsLoading(false)
      toast.error('Google sign-in failed', { description: mapAuthError(error) })
    }
  }

  return (
    <Button
      type='button'
      variant='outline'
      className='grow'
      onClick={handleClick}
      loading={isLoading}
      loadingIconPlacement='left'
      loadingText='Redirecting to Google...'
    >
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png'
        alt='google icon'
        className='size-5'
      />
      {label}
    </Button>
  )
}

export default GoogleButton
