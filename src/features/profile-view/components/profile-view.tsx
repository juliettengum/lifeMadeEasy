import Link from 'next/link'
import {
  ArrowLeftIcon,
  CalendarClockIcon,
  HeartHandshakeIcon,
  MessageCircleIcon,
  PencilIcon,
  SearchIcon,
  SendIcon,
  SparklesIcon,
  StarIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import { UserAvatar } from '@/components/global/user-avatar'

import { cn } from '@/lib/utils'

import { CATEGORIES, type CategoryValue } from '@/features/discovery/types'
import { RequestServiceModal } from '@/features/requests'
import { LeaveReviewModal } from '@/features/reviews'

import { ProfileReviews } from './profile-reviews'

import type { ProfileViewData } from '@/features/profile-view/types'

type ProfileViewProps = {
  data: ProfileViewData
  isSelf: boolean
  category?: CategoryValue
}

const categoryAccents: Record<CategoryValue, string> = {
  design: 'from-fuchsia-500/24 via-fuchsia-500/8 to-transparent',
  development: 'from-sky-500/24 via-sky-500/8 to-transparent',
  writing: 'from-emerald-500/24 via-emerald-500/8 to-transparent',
  marketing: 'from-amber-500/28 via-amber-500/8 to-transparent',
  business: 'from-violet-500/24 via-violet-500/8 to-transparent',
  photography: 'from-rose-500/24 via-rose-500/8 to-transparent',
  music: 'from-lime-500/24 via-lime-500/8 to-transparent',
}

const SectionTitle = ({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ElementType
  title: string
  subtitle?: string
}) => (
  <div className='flex items-start gap-3'>
    <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
      <Icon className='size-4' />
    </div>
    <div>
      <h2 className='font-heading text-base font-semibold tracking-tight'>{title}</h2>
      {subtitle ? <p className='text-sm text-muted-foreground'>{subtitle}</p> : null}
    </div>
  </div>
)

const TagList = ({ tags }: { tags: string[] }) => (
  <div className='flex flex-wrap gap-1.5'>
    {tags.map((tag) => (
      <Badge key={tag} variant='secondary' className='h-6 rounded-md px-2.5 font-normal'>
        {tag}
      </Badge>
    ))}
  </div>
)

const linkButtonBase =
  'group/button inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-transparent bg-clip-padding text-sm font-medium transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4'

const linkButtonDefault =
  `${linkButtonBase} h-8 bg-primary px-2.5 text-primary-foreground hover:bg-primary/80`

const linkButtonGhost =
  `${linkButtonBase} h-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] hover:bg-accent hover:text-accent-foreground [&_svg:not([class*=size-])]:size-3.5`

export const ProfileView = ({ data, isSelf, category }: ProfileViewProps) => {
  const { user, profile, reviews, reviewCount } = data
  const rating = Number(profile.rating)
  const categoryMeta = category ? CATEGORIES.find((c) => c.value === category) : undefined
  const accent = category ? categoryAccents[category] : 'from-primary/20 via-primary/8 to-transparent'
  const intentLabel =
    profile.intent === 'offer' ? 'Offering services' : profile.intent === 'need' ? 'Looking for help' : 'Offering and looking'
  const paymentLabel =
    profile.paymentPreference === 'paid'
      ? 'Willing to pay'
      : profile.paymentPreference === 'trade'
        ? 'Prefers trade'
        : 'Paid help or trade'
  const reviewAction = isSelf ? null : (
    <LeaveReviewModal
      profileId={profile.id}
      recipient={{ id: user.id, name: user.name }}
      trigger={
        <Button variant='outline' size='sm'>
          <StarIcon />
          Leave a review
        </Button>
      }
    />
  )

  return (
    <div className='mx-auto flex w-full max-w-6xl flex-col gap-5'>
      <Link
        href='/dashboard'
        className={cn(linkButtonGhost, 'w-fit -ml-2')}
      >
          <ArrowLeftIcon />
          Back to discover
      </Link>

      <section className='overflow-hidden rounded-xl border bg-card'>
        <div className={`bg-gradient-to-br ${accent} p-5 sm:p-6`}>
          <div className='flex flex-col gap-5 md:flex-row md:items-end md:justify-between'>
            <div className='flex flex-col gap-4 sm:flex-row sm:items-start'>
              <UserAvatar
                name={user.name}
                image={user.image}
                seed={user.id}
                variant='initials'
                className='size-20 rounded-2xl ring-4 ring-background sm:size-24'
              />
              <div className='flex min-w-0 flex-1 flex-col gap-3'>
                <div className='flex flex-wrap items-center gap-2'>
                  {categoryMeta ? (
                    <Badge variant='outline' className='border-foreground/20 bg-background/55 font-normal'>
                      <SparklesIcon />
                      {categoryMeta.label}
                    </Badge>
                  ) : null}
                  <Badge variant='secondary' className='bg-background/55 font-normal'>
                    <CalendarClockIcon />
                    {profile.availability}
                  </Badge>
                  <Badge variant='secondary' className='bg-background/55 font-normal'>
                    <HeartHandshakeIcon />
                    {intentLabel}
                  </Badge>
                </div>
                <div>
                  <h1 className='text-3xl font-semibold tracking-tight text-balance md:text-4xl'>
                    {user.name}
                  </h1>
                  <p className='mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base'>
                    {profile.bio}
                  </p>
                </div>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-2 sm:min-w-[220px]'>
              <div className='rounded-lg border bg-background/65 p-3 backdrop-blur'>
                <div className='flex items-center gap-1 text-amber-500'>
                  <StarIcon className='size-4 fill-current' />
                  <span className='font-heading text-2xl font-semibold text-foreground'>
                    {rating.toFixed(1)}
                  </span>
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>{reviewCount} reviews</p>
              </div>
              <div className='rounded-lg border bg-background/65 p-3 backdrop-blur'>
                <div className='font-heading text-2xl font-semibold'>
                  {profile.intent === 'need' ? profile.services.length : profile.skills.length}
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  {profile.intent === 'need' ? 'services needed' : 'skills offered'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className='grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start'>
        <div className='grid gap-5'>
          {(profile.intent === 'offer' || profile.intent === 'both') && (
            <section className='rounded-xl border bg-card/85 p-5'>
              <div className='flex flex-col gap-4'>
                <SectionTitle
                  icon={HeartHandshakeIcon}
                  title='Can help with'
                  subtitle='Skills and strengths this member is offering.'
                />
                <TagList tags={profile.skills} />
              </div>
            </section>
          )}

          {(profile.intent === 'need' || profile.intent === 'both') && (
            <section className='rounded-xl border bg-card/85 p-5'>
              <div className='flex flex-col gap-4'>
                <SectionTitle
                  icon={SearchIcon}
                  title='Looking for'
                  subtitle='Services this member would like to request.'
                />
                <TagList tags={profile.services} />
                <div className='rounded-lg border bg-muted/45 p-3'>
                  <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                    Payment preference
                  </p>
                  <p className='mt-1 text-sm font-medium'>
                    {paymentLabel}
                    {profile.budgetNote ? ` - ${profile.budgetNote}` : ''}
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className='rounded-xl border bg-card/85 p-5'>
            {!isSelf ? (
              <div className='mb-4 flex flex-col gap-3 rounded-lg border bg-primary/8 p-4 sm:flex-row sm:items-center sm:justify-between'>
                <div>
                  <h2 className='font-heading text-base font-semibold tracking-tight'>
                    Worked with {user.name.split(/\s+/)[0]}?
                  </h2>
                  <p className='mt-1 text-sm text-muted-foreground'>
                    Leave a rating and a short public note for the next person.
                  </p>
                </div>
                {reviewAction}
              </div>
            ) : null}
            <ProfileReviews reviews={reviews} action={reviews.length > 0 ? reviewAction : undefined} />
          </section>
        </div>

        <aside className='rounded-xl border bg-card/90 p-4 lg:sticky lg:top-20'>
          <div className='flex flex-col gap-4'>
            <div>
              <h2 className='font-heading text-base font-semibold'>
                {isSelf ? 'This is your public profile' : `Start with ${user.name.split(/\s+/)[0]}`}
              </h2>
              <p className='mt-1 text-sm leading-relaxed text-muted-foreground'>
                {isSelf
                  ? 'Others see this page when they discover you. Keep it clear, warm, and specific.'
                  : 'Send a message, make a request, or leave a review after working together.'}
              </p>
            </div>

            <div className='grid gap-2'>
              {isSelf ? (
                <>
                  <Link
                    href='/dashboard/profile'
                    className={cn(linkButtonDefault, 'w-full justify-start')}
                  >
                      <PencilIcon />
                      Edit profile
                  </Link>
                  <div className='rounded-lg border bg-muted/45 p-3 text-sm leading-relaxed text-muted-foreground'>
                    You cannot message, request, or review yourself. Those actions appear when viewing another member.
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href={`/messages/${user.id}`}
                    className={cn(linkButtonDefault, 'w-full justify-start')}
                  >
                      <MessageCircleIcon />
                      Message
                  </Link>
                  <RequestServiceModal
                    recipient={{ id: user.id, name: user.name }}
                    trigger={
                      <Button variant='outline' className='w-full justify-start'>
                        <SendIcon />
                        Request service
                      </Button>
                    }
                  />
                  <LeaveReviewModal
                    profileId={profile.id}
                    recipient={{ id: user.id, name: user.name }}
                    trigger={
                      <Button variant='outline' className='w-full justify-start'>
                        <StarIcon />
                        Leave a review
                      </Button>
                    }
                  />
                </>
              )}
            </div>

            <div className='rounded-lg border bg-muted/45 p-3'>
              <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                Availability
              </p>
              <p className='mt-1 text-sm font-medium'>{profile.availability}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
