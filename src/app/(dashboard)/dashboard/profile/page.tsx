import { ProfileEditForm } from '@/features/profile-edit'
import { requireProfile } from '@/lib/auth-utils'

export default async function ProfileEditPage() {
  const { session, profile } = await requireProfile()

  return (
    <ProfileEditForm
      profileId={profile.id}
      initialValues={{
        intent: profile.intent as 'offer' | 'need' | 'both',
        skills: profile.skills,
        services: profile.services,
        paymentPreference: profile.paymentPreference as 'trade' | 'paid' | 'either',
        budgetNote: profile.budgetNote ?? '',
        availability: profile.availability,
        bio: profile.bio,
      }}
      user={{
        id: session.user.id,
        name: session.user.name,
        image: session.user.image ?? null,
      }}
    />
  )
}
