import { SearchXIcon, UsersIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export type DiscoveryEmptyReason = 'no-profiles' | 'no-search-matches' | 'no-category-matches'

type DiscoveryEmptyProps = {
  reason: DiscoveryEmptyReason
  query?: string
  categoryLabel?: string
  onReset?: () => void
}

const copy: Record<DiscoveryEmptyReason, { title: string; description: (ctx: { query?: string; categoryLabel?: string }) => string }> = {
  'no-profiles': {
    title: 'No profiles yet',
    description: () => 'Nobody has set up a profile yet. Check back soon.',
  },
  'no-search-matches': {
    title: 'No matches',
    description: ({ query }) => `We couldn't find anyone matching "${query}". Try a different keyword.`,
  },
  'no-category-matches': {
    title: 'No profiles in this category',
    description: ({ categoryLabel }) => `Nobody is offering ${categoryLabel} work right now. Try another category.`,
  },
}

export const DiscoveryEmpty = ({ reason, query, categoryLabel, onReset }: DiscoveryEmptyProps) => {
  const { title, description } = copy[reason]
  const Icon = reason === 'no-search-matches' ? SearchXIcon : UsersIcon

  return (
    <Empty className='border'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description({ query, categoryLabel })}</EmptyDescription>
      </EmptyHeader>
      {onReset && (
        <EmptyContent>
          <Button variant='outline' size='sm' onClick={onReset}>
            Clear filter
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}
