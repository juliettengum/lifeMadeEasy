import { Thread, ThreadPlaceholder, getConversationDetail } from '@/features/messages'
import { requireProfile } from '@/lib/auth-utils'

type ConversationPageProps = {
  params: Promise<{ conversationId: string }>
}

export default async function ConversationPage({ params }: ConversationPageProps) {
  const { conversationId } = await params
  const { session } = await requireProfile()

  // Block self-conversations up-front — the POST endpoint rejects them too.
  if (conversationId === session.user.id) {
    return <ThreadPlaceholder reason='not-found' />
  }

  const detail = await getConversationDetail(session.user.id, conversationId)
  if (!detail) {
    return <ThreadPlaceholder reason='not-found' />
  }

  const selfUser = {
    id: session.user.id,
    name: session.user.name,
    image: session.user.image ?? null,
  }

  return <Thread detail={detail} selfUser={selfUser} />
}
