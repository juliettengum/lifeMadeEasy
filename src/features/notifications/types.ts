// Notifications aggregate three signal sources from SRS entities so the
// header bell can show "things relevant to me right now" without inventing
// new schema. All data is derived from request/message/review tables.

export type NotificationUser = {
  id: string
  name: string
  image: string | null
}

export type RequestNotification = {
  kind: 'request'
  id: string
  from: NotificationUser
  type: string
  typeLabel: string
  note: string
  timestamp: Date
}

export type MessageNotification = {
  kind: 'message'
  id: string
  from: NotificationUser
  preview: string
  conversationId: string
  timestamp: Date
}

export type ReviewNotification = {
  kind: 'review'
  id: string
  from: NotificationUser
  rating: number
  comment: string
  timestamp: Date
}

export type NotificationsPayload = {
  pendingRequests: RequestNotification[]
  recentMessages: MessageNotification[]
  recentReviews: ReviewNotification[]
  // Count of inbound messages that haven't been marked read yet — drives
  // the Messages sidebar badge. Clears as soon as the recipient opens the
  // thread (Thread component calls POST /api/messages/[id]/read on mount).
  unreadMessageCount: number
}
