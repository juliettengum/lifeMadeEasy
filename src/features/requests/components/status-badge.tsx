import { CheckCircle2Icon, ClockIcon, XCircleIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import type { RequestStatus } from '../types'

const STATUS_META: Record<
  RequestStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  pending: {
    label: 'Pending',
    icon: ClockIcon,
    className:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
  accepted: {
    label: 'Accepted',
    icon: CheckCircle2Icon,
    className:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  declined: {
    label: 'Declined',
    icon: XCircleIcon,
    className: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
}

export const StatusBadge = ({ status }: { status: RequestStatus }) => {
  const meta = STATUS_META[status]
  const Icon = meta.icon
  return (
    <Badge variant='outline' className={cn('gap-1 font-normal', meta.className)}>
      <Icon className='size-3.5' />
      <span>{meta.label}</span>
    </Badge>
  )
}
