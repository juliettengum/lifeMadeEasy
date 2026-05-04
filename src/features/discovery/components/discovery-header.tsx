import { HandshakeIcon, MessageSquareIcon, SparklesIcon, StarIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

type DiscoveryHeaderProps = {
  name: string
  profileCount?: number
}

export const DiscoveryHeader = ({ name, profileCount = 0 }: DiscoveryHeaderProps) => {
  const firstName = name.trim().split(/\s+/)[0]
  return (
    <div className='overflow-hidden rounded-xl border bg-[linear-gradient(135deg,var(--card),oklch(0.93_0.04_85/0.72),oklch(0.9_0.045_185/0.52))] dark:bg-[linear-gradient(135deg,oklch(0.19_0_0),oklch(0.24_0.035_65/0.72),oklch(0.22_0.04_185/0.6))]'>
      <div className='grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-end'>
        <div className='flex flex-col gap-3'>
          <Badge variant='outline' className='w-fit border-foreground/20 bg-background/45 font-mono text-[10px] tracking-[0.16em] uppercase'>
            <SparklesIcon />
            Today&apos;s exchange board
          </Badge>
          <div className='space-y-1.5'>
            <h1 className='text-2xl font-semibold tracking-tight text-balance md:text-[2rem]'>
              Hi {firstName}, find the right person for the next thing.
            </h1>
            <p className='max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base'>
              Browse people by skill, compare reviews, and start with a request when the fit feels right.
            </p>
          </div>
        </div>

        <div className='grid grid-cols-3 gap-2 sm:min-w-[360px]'>
          {[
            { icon: HandshakeIcon, label: 'profiles', value: profileCount },
            { icon: StarIcon, label: 'reviewed', value: '4.7 avg' },
            { icon: MessageSquareIcon, label: 'ready', value: 'chat' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className='rounded-lg border bg-background/55 px-3 py-2.5 backdrop-blur'>
                <div className='mb-2 flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary'>
                  <Icon className='size-3.5' />
                </div>
                <div className='font-heading text-lg font-semibold leading-none'>{item.value}</div>
                <div className='mt-1 text-[11px] text-muted-foreground'>{item.label}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
