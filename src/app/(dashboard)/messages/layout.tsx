import type { ReactNode } from 'react'

import { MessagesShell, getConversationSummaries } from '@/features/messages'
import { requireProfile } from '@/lib/auth-utils'

export default async function MessagesLayout({ children }: { children: ReactNode }) {
  const { session } = await requireProfile()
  const conversations = await getConversationSummaries(session.user.id)
  return <MessagesShell conversations={conversations}>{children}</MessagesShell>
}
