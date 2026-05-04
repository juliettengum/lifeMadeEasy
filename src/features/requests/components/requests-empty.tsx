import { InboxIcon, SendIcon } from 'lucide-react'

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

type RequestsEmptyProps = {
  direction: 'received' | 'sent'
}

export const RequestsEmpty = ({ direction }: RequestsEmptyProps) => {
  const isReceived = direction === 'received'
  const Icon = isReceived ? InboxIcon : SendIcon

  return (
    <Empty className='border'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <Icon />
        </EmptyMedia>
        <EmptyTitle>
          {isReceived ? 'No requests yet' : "You haven't sent any requests"}
        </EmptyTitle>
        <EmptyDescription>
          {isReceived
            ? "When someone requests your help, you'll see it here."
            : 'Find someone on the dashboard and send them a service request.'}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
