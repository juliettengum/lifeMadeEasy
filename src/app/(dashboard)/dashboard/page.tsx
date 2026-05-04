import { Suspense } from 'react'

import {
  CATEGORIES,
  DiscoverySkeleton,
  DiscoveryView,
  getDiscoveryProfiles,
  type CategoryValue,
} from '@/features/discovery'
import { requireProfile } from '@/lib/auth-utils'

type DashboardPageProps = {
  searchParams: Promise<{ q?: string; category?: string }>
}

const VALID_CATEGORIES = new Set<CategoryValue>(CATEGORIES.map((c) => c.value))
const isValidCategory = (value: string | undefined): value is CategoryValue =>
  typeof value === 'string' && VALID_CATEGORIES.has(value as CategoryValue)

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const { session } = await requireProfile()
  const { q, category: rawCategory } = await searchParams

  const category = isValidCategory(rawCategory) ? rawCategory : undefined
  const keyword = q?.trim() ? q : undefined

  const profiles = await getDiscoveryProfiles({
    keyword,
    category,
    excludeUserId: session.user.id,
  })

  return (
    <Suspense fallback={<DiscoverySkeleton />}>
      <DiscoveryView
        name={session.user.name}
        profiles={profiles}
        initialKeyword={keyword ?? ''}
        activeCategory={category ?? null}
      />
    </Suspense>
  )
}
