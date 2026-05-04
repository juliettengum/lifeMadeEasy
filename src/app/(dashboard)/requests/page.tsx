import { RequestsView, getRequestsForUser } from '@/features/requests'
import { requireProfile } from '@/lib/auth-utils'

export default async function RequestsPage() {
  const { session } = await requireProfile()
  const requests = await getRequestsForUser(session.user.id)
  return <RequestsView requests={requests} />
}
