import type { DiscoveryProfile } from '@/features/discovery/types'

import { ProfileCard } from './profile-card'

type ProfileGridProps = {
  profiles: DiscoveryProfile[]
}

export const ProfileGrid = ({ profiles }: ProfileGridProps) => {
  return (
    <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3'>
      {profiles.map(profile => (
        <ProfileCard key={profile.profileId} profile={profile} />
      ))}
    </div>
  )
}
