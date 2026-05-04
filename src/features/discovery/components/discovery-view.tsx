'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  CATEGORIES,
  type CategoryValue,
  type DiscoveryProfile,
} from '@/features/discovery/types'

import { CategoryFilter, ALL_CATEGORIES_VALUE } from './category-filter'
import { DiscoveryEmpty, type DiscoveryEmptyReason } from './discovery-empty'
import { DiscoveryHeader } from './discovery-header'
import { DiscoverySearch } from './discovery-search'
import { ProfileGrid } from './profile-grid'

type DiscoveryViewProps = {
  name: string
  profiles: DiscoveryProfile[]
  initialKeyword: string
  activeCategory: CategoryValue | null
}

const SEARCH_DEBOUNCE_MS = 300

// Server-driven discovery surface: `profiles` is already filtered by whatever
// the URL specifies (?q= / ?category=). This view's only job is to keep the
// search input snappy (locally controlled, debounced push to URL) and route
// category-chip clicks through the URL so results stay shareable.
export const DiscoveryView = ({
  name,
  profiles,
  initialKeyword,
  activeCategory,
}: DiscoveryViewProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [searchInput, setSearchInput] = useState(initialKeyword)

  useEffect(() => {
    setSearchInput(initialKeyword)
  }, [initialKeyword])

  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === initialKeyword.trim()) return
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (trimmed) {
        params.set('q', trimmed)
        params.delete('category')
      } else {
        params.delete('q')
      }
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [searchInput, initialKeyword, searchParams, pathname, router])

  const handleCategoryChange = (next: string) => {
    const params = new URLSearchParams()
    if (next !== ALL_CATEGORIES_VALUE) {
      params.set('category', next)
    }
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const handleReset = () => {
    setSearchInput('')
    router.replace(pathname, { scroll: false })
  }

  const filterMode: 'idle' | 'category' | 'search' = activeCategory
    ? 'category'
    : initialKeyword.trim()
      ? 'search'
      : 'idle'

  const emptyReason: DiscoveryEmptyReason | null = (() => {
    if (profiles.length > 0) return null
    if (filterMode === 'search') return 'no-search-matches'
    if (filterMode === 'category') return 'no-category-matches'
    return 'no-profiles'
  })()

  const activeCategoryLabel = activeCategory
    ? CATEGORIES.find((c) => c.value === activeCategory)?.label
    : undefined

  return (
    <div className='mx-auto flex w-full max-w-7xl flex-col gap-6'>
      <DiscoveryHeader name={name} profileCount={profiles.length} />
      <div className='flex flex-col gap-3'>
        <DiscoverySearch value={searchInput} onChange={setSearchInput} />
        <CategoryFilter
          value={activeCategory ?? ALL_CATEGORIES_VALUE}
          onChange={handleCategoryChange}
        />
      </div>
      {emptyReason ? (
        <DiscoveryEmpty
          reason={emptyReason}
          query={filterMode === 'search' ? initialKeyword : undefined}
          categoryLabel={activeCategoryLabel}
          onReset={filterMode === 'idle' ? undefined : handleReset}
        />
      ) : (
        <ProfileGrid profiles={profiles} />
      )}
    </div>
  )
}
