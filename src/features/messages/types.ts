// Phase E — backed by the real `message` table.
//
// SRS §16 Message(id, senderId, receiverId, content, timestamp). These types
// mirror the DB shape for the UI — `direction`/`isMine` is derived at query
// time from sender == session.user.id.
//
// `unreadCount` is retained on ConversationSummary for component-level shape
// compatibility but is always 0 from the server (Phase E dropped unread
// tracking — see queries.ts header comment).

export type ChatParticipant = {
  id: string
  name: string
  image: string | null
}

export type ReplyPreview = {
  id: string
  content: string
  fromMe: boolean
  senderName: string
}

export type MessageView = {
  id: string
  content: string
  timestamp: Date
  isMine: boolean
  replyTo?: ReplyPreview
}

export type ConversationSummary = {
  conversationId: string
  otherUser: ChatParticipant
  lastMessage: {
    content: string
    timestamp: Date
    isMine: boolean
  }
  unreadCount: number
}

export type ConversationDetail = {
  conversationId: string
  otherUser: ChatParticipant
  messages: MessageView[]
}
