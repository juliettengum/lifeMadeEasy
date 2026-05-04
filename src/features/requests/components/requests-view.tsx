'use client'

import { useOptimistic, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import type { RequestStatus, RequestView } from '../types'
import { RequestCard } from './request-card'
import { RequestsEmpty } from './requests-empty'

type RequestsViewProps = {
  requests: RequestView[]
}

type OptimisticStatusChange = {
  id: string
  status: Extract<RequestStatus, 'accepted' | 'declined'>
}

export const RequestsView = ({ requests }: RequestsViewProps) => {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [optimistic, applyOptimistic] = useOptimistic<
    RequestView[],
    OptimisticStatusChange
  >(requests, (state, change) =>
    state.map((r) => (r.id === change.id ? { ...r, status: change.status } : r)),
  )

  const received = optimistic.filter((r) => r.direction === 'received')
  const sent = optimistic.filter((r) => r.direction === 'sent')
  const pendingReceived = received.filter((r) => r.status === 'pending').length

  const handleStatusChange = (
    id: string,
    status: Extract<RequestStatus, 'accepted' | 'declined'>,
  ) => {
    startTransition(async () => {
      applyOptimistic({ id, status })
      try {
        const res = await fetch(`/api/requests/${id}/status`, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ status }),
        })
        if (!res.ok) {
          const body = await res.json().catch(() => null)
          const code = body?.error as string | undefined
          const msg =
            code === 'ALREADY_RESOLVED'
              ? 'This request was already resolved.'
              : code === 'FORBIDDEN'
                ? 'You can only respond to requests sent to you.'
                : 'Please try again.'
          toast.error(`Couldn't ${status === 'accepted' ? 'accept' : 'decline'} request`, {
            description: msg,
          })
          router.refresh()
          return
        }
        toast.success(
          status === 'accepted' ? 'Request accepted' : 'Request declined',
        )
        router.refresh()
      } catch {
        toast.error(`Couldn't ${status === 'accepted' ? 'accept' : 'decline'} request`, {
          description: 'Network error. Please try again.',
        })
        router.refresh()
      }
    })
  }

  return (
    <div className='mx-auto flex w-full max-w-3xl flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-2xl font-semibold tracking-tight md:text-3xl'>Requests</h1>
        <p className='text-muted-foreground text-sm'>
          Track service requests you&apos;ve sent and received. Accept or decline pending ones.
        </p>
      </div>

      <Tabs defaultValue='received' className='w-full'>
        <TabsList>
          <TabsTrigger value='received'>
            Received
            {pendingReceived > 0 ? (
              <Badge variant='secondary' className='ml-1 px-1.5 font-normal'>
                {pendingReceived}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value='sent'>
            Sent
            {sent.length > 0 ? (
              <Badge variant='secondary' className='ml-1 px-1.5 font-normal'>
                {sent.length}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value='received' className='flex flex-col gap-3 pt-4'>
          {received.length === 0 ? (
            <RequestsEmpty direction='received' />
          ) : (
            received.map((r) => (
              <RequestCard key={r.id} request={r} onStatusChange={handleStatusChange} />
            ))
          )}
        </TabsContent>

        <TabsContent value='sent' className='flex flex-col gap-3 pt-4'>
          {sent.length === 0 ? (
            <RequestsEmpty direction='sent' />
          ) : (
            sent.map((r) => (
              <RequestCard key={r.id} request={r} onStatusChange={handleStatusChange} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
