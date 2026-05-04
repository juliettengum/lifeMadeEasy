import { Suspense } from 'react'

import { inferCategory } from '@/features/discovery'
import {
  ProfileNotFound,
  ProfileView,
  ProfileViewSkeleton,
  getProfileView,
} from '@/features/profile-view'
import { requireProfile } from '@/lib/auth-utils'

type PublicProfilePageProps = {
  params: Promise<{ id: string }>
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { id } = await params
  const { session } = await requireProfile()

  const data = await getProfileView(id)

  if (!data) {
    return <ProfileNotFound />
  }

  const category = inferCategory(data.profile.skills)
  const isSelf = data.user.id === session.user.id || data.profile.userId === session.user.id

  return (
    <Suspense fallback={<ProfileViewSkeleton />}>
      <ProfileView data={data} isSelf={isSelf} category={category} />
    </Suspense>
  )
}
