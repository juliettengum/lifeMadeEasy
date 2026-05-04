import { Skeleton } from '@/components/ui/skeleton'

const ConversationListSkeleton = () => {
  return (
    <div className='bg-card flex h-full w-full flex-col border-r md:w-[340px] md:shrink-0'>
      <div className='flex flex-col gap-3 border-b p-4'>
        <Skeleton className='h-6 w-28' />
        <Skeleton className='h-9 w-full' />
      </div>
      <div className='flex flex-1 flex-col gap-1 overflow-hidden p-2'>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className='flex items-center gap-3 px-3 py-2.5'>
            <Skeleton className='size-10 shrink-0 rounded-full' />
            <div className='flex flex-1 flex-col gap-2'>
              <div className='flex items-center justify-between'>
                <Skeleton className='h-3.5 w-24' />
                <Skeleton className='h-3 w-8' />
              </div>
              <Skeleton className='h-3 w-4/5' />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const ThreadSkeleton = () => {
  const widths = ['w-48', 'w-64', 'w-40', 'w-72', 'w-56', 'w-52', 'w-60']
  return (
    <div className='flex h-full min-w-0 flex-1 flex-col'>
      <div className='bg-card flex items-center gap-3 border-b px-4 py-3'>
        <Skeleton className='size-10 rounded-full' />
        <div className='flex flex-1 flex-col gap-2'>
          <Skeleton className='h-4 w-32' />
          <Skeleton className='h-3 w-40' />
        </div>
        <Skeleton className='size-9 rounded-md' />
      </div>
      <div className='flex flex-1 flex-col gap-3 overflow-hidden px-4 py-6 sm:px-6'>
        {widths.map((w, i) => (
          <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
            <Skeleton className={`h-10 ${w} rounded-2xl`} />
          </div>
        ))}
      </div>
      <div className='bg-card border-t p-3'>
        <Skeleton className='h-10 w-full' />
      </div>
    </div>
  )
}

export const MessagesSkeleton = () => {
  return (
    <div className='-mx-4 -my-6 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg sm:-mx-6 md:flex-row'>
      <ConversationListSkeleton />
      <ThreadSkeleton />
    </div>
  )
}
