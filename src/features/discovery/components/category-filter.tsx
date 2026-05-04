'use client'

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

import { CATEGORIES, type CategoryValue } from '@/features/discovery/types'
import { cn } from '@/lib/utils'

export const ALL_CATEGORIES_VALUE = 'all'

type CategoryFilterValue = typeof ALL_CATEGORIES_VALUE | CategoryValue

type CategoryFilterProps = {
  value: CategoryFilterValue
  onChange: (value: CategoryFilterValue) => void
}

const categoryStyles: Record<CategoryFilterValue, string> = {
  all: 'data-[state=on]:border-primary/40 data-[state=on]:bg-primary/15 data-[state=on]:text-foreground',
  design: 'data-[state=on]:border-fuchsia-400/45 data-[state=on]:bg-fuchsia-400/15 data-[state=on]:text-fuchsia-950 dark:data-[state=on]:text-fuchsia-100',
  development: 'data-[state=on]:border-sky-400/45 data-[state=on]:bg-sky-400/15 data-[state=on]:text-sky-950 dark:data-[state=on]:text-sky-100',
  writing: 'data-[state=on]:border-emerald-400/45 data-[state=on]:bg-emerald-400/15 data-[state=on]:text-emerald-950 dark:data-[state=on]:text-emerald-100',
  marketing: 'data-[state=on]:border-amber-400/50 data-[state=on]:bg-amber-400/18 data-[state=on]:text-amber-950 dark:data-[state=on]:text-amber-100',
  business: 'data-[state=on]:border-violet-400/45 data-[state=on]:bg-violet-400/15 data-[state=on]:text-violet-950 dark:data-[state=on]:text-violet-100',
  photography: 'data-[state=on]:border-rose-400/45 data-[state=on]:bg-rose-400/15 data-[state=on]:text-rose-950 dark:data-[state=on]:text-rose-100',
  music: 'data-[state=on]:border-lime-400/45 data-[state=on]:bg-lime-400/15 data-[state=on]:text-lime-950 dark:data-[state=on]:text-lime-100',
}

export const CategoryFilter = ({ value, onChange }: CategoryFilterProps) => {
  return (
    <ScrollArea className='w-full whitespace-nowrap'>
      <ToggleGroup
        type='single'
        value={value}
        onValueChange={next => {
          if (!next) return
          onChange(next as CategoryFilterValue)
        }}
        variant='outline'
        spacing={1}
        className='w-max gap-1.5'
      >
        <ToggleGroupItem
          value={ALL_CATEGORIES_VALUE}
          aria-label='Show all profiles'
          className={cn('rounded-full bg-background/60 px-3.5', categoryStyles.all)}
        >
          All
        </ToggleGroupItem>
        {CATEGORIES.map(category => (
          <ToggleGroupItem
            key={category.value}
            value={category.value}
            aria-label={`Filter by ${category.label}`}
            className={cn('rounded-full bg-background/60 px-3.5', categoryStyles[category.value])}
          >
            {category.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ScrollBar orientation='horizontal' className='h-1.5' />
    </ScrollArea>
  )
}
