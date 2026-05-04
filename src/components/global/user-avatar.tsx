import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { cn } from '@/lib/utils'

import { GeneratedAvatar } from '@/components/global/generated-avatar'

type UserAvatarProps = {
  name: string
  image?: string | null
  seed?: string | null
  className?: string
  variant?: 'botttsNeutral' | 'initials'
}

export const UserAvatar = ({ name, image, seed, className, variant = 'initials' }: UserAvatarProps) => {
  if (image) {
    const fallbackInitial = name?.charAt(0).toUpperCase() || '?'
    return (
      <Avatar className={cn(className)}>
        <AvatarImage src={image} alt={name} />
        <AvatarFallback>{fallbackInitial}</AvatarFallback>
      </Avatar>
    )
  }

  const actualSeed = variant === 'botttsNeutral' ? (seed || name) : name

  return <GeneratedAvatar seed={actualSeed} variant={variant} className={className} />
}
