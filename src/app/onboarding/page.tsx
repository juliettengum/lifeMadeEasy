import { redirect } from "next/navigation";

import OnboardingFeed from "@/features/onboarding-feed/components/onboarding-feed";
import { getProfileByUserId, requireAuth } from "@/lib/auth-utils";

export default async function OnboardingPage() {
  const session = await requireAuth();
  const existing = await getProfileByUserId(session.user.id);
  if (existing) {
    redirect("/dashboard");
  }
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <OnboardingFeed />
        </div>
      </div>
    </div>
  )
}
