import Link from 'next/link'
import { ArrowUpRightIcon, HeartHandshakeIcon, SearchIcon, StarIcon } from 'lucide-react'

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import { UserAvatar } from '@/components/global/user-avatar'

import { CATEGORIES, type DiscoveryProfile } from '@/features/discovery/types'
import { cn } from '@/lib/utils'

type ProfileCardProps = {
  profile: DiscoveryProfile
}

const MAX_VISIBLE_SKILLS = 3
const MAX_VISIBLE_SERVICES = 2

const categoryAccents: Record<DiscoveryProfile['category'], string> = {
  design: 'from-fuchsia-500/24 via-fuchsia-500/7 to-transparent border-t-fuchsia-400/40',
  development: 'from-sky-500/24 via-sky-500/7 to-transparent border-t-sky-400/40',
  writing: 'from-emerald-500/24 via-emerald-500/7 to-transparent border-t-emerald-400/40',
  marketing: 'from-amber-500/28 via-amber-500/8 to-transparent border-t-amber-400/45',
  business: 'from-violet-500/24 via-violet-500/7 to-transparent border-t-violet-400/40',
  photography: 'from-rose-500/24 via-rose-500/7 to-transparent border-t-rose-400/40',
  music: 'from-lime-500/24 via-lime-500/7 to-transparent border-t-lime-400/40',
}

export const ProfileCard = ({ profile }: ProfileCardProps) => {
  const category = CATEGORIES.find(c => c.value === profile.category)
  const visibleSkills = profile.skills.slice(0, MAX_VISIBLE_SKILLS)
  const extraSkills = profile.skills.length - visibleSkills.length
  const visibleServices = profile.services.slice(0, MAX_VISIBLE_SERVICES)
  const isRequester = profile.intent === 'need'
  const paymentLabel =
    profile.paymentPreference === 'paid'
      ? 'Willing to pay'
      : profile.paymentPreference === 'trade'
        ? 'Open to trade'
        : 'Pay or trade'

  return (
    <Link
      href={`/u/${profile.userId}`}
      className='focus-visible:ring-ring rounded-lg outline-none transition-transform focus-visible:ring-2 focus-visible:ring-offset-2 hover:-translate-y-0.5'
    >
      <Card className={cn('group h-full gap-0 overflow-hidden border-border/80 border-t-2 bg-card/85 transition hover:-translate-y-0.5 hover:border-primary/35 hover:bg-muted/60', categoryAccents[profile.category])}>
        <CardHeader className='relative flex flex-row items-start gap-3 overflow-hidden p-4 pb-3'>
          <div aria-hidden className={cn('absolute inset-x-0 top-0 h-20 bg-gradient-to-b', categoryAccents[profile.category])} />
          <UserAvatar
            name={profile.name}
            image={profile.image}
            seed={profile.userId}
            variant='initials'
            className='relative size-11 rounded-xl ring-2 ring-background'
          />
          <div className='relative flex min-w-0 flex-1 flex-col'>
            <span className='font-medium leading-tight'>{profile.name}</span>
            <span className='text-muted-foreground text-xs'>{profile.availability}</span>
          </div>
          <div className='relative flex items-center gap-1 rounded-full bg-background/70 px-2 py-1 text-sm backdrop-blur'>
            <StarIcon className='size-3.5 fill-amber-400 stroke-amber-400' />
            <span className='text-foreground font-medium'>{profile.rating.toFixed(1)}</span>
          </div>
        </CardHeader>
        <CardContent className='flex flex-col gap-3 px-4 pb-4'>
          <p className='line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed'>{profile.bio}</p>

          <div className='space-y-2'>
            <div className='flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground'>
              <HeartHandshakeIcon className='size-3.5 text-primary' />
              Offers
            </div>
            <div className='flex flex-wrap gap-1.5'>
              {visibleSkills.length > 0 ? (
                visibleSkills.map(skill => (
                  <Badge key={skill} variant='secondary' className='h-5 rounded-md px-2 text-[11px] font-normal'>
                    {skill}
                  </Badge>
                ))
              ) : (
                <Badge variant='outline' className='h-5 rounded-md px-2 text-[11px] font-normal'>
                  Requester
                </Badge>
              )}
              {extraSkills > 0 && (
                <Badge variant='outline' className='h-5 rounded-md px-2 text-[11px] font-normal'>
                  +{extraSkills}
                </Badge>
              )}
            </div>
          </div>

          <div className='space-y-2 rounded-lg border bg-background/45 p-3'>
            <div className='flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground'>
              <SearchIcon className='size-3.5 text-primary' />
              {isRequester ? paymentLabel : 'Looking for'}
            </div>
            <p className='line-clamp-1 text-xs text-foreground/85'>
              {visibleServices.length > 0 ? visibleServices.join(', ') : 'Open to requests'}
            </p>
          </div>
        </CardContent>
        <CardFooter className='flex items-center justify-between border-t bg-muted/35 px-4 py-3'>
          {category && (
            <Badge variant='outline' className='h-5 rounded-md border-foreground/40 px-2 text-[11px] font-normal'>
              {category.label}
            </Badge>
          )}
          <span className='inline-flex items-center gap-1 text-xs font-medium text-primary opacity-80 transition group-hover:opacity-100'>
            View
            <ArrowUpRightIcon className='size-3.5' />
          </span>
        </CardFooter>
      </Card>
    </Link>
  )
}
