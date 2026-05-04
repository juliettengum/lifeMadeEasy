import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

export const ProfileViewSkeleton = () => (
  <div className='mx-auto flex w-full max-w-3xl flex-col gap-6'>
    <Skeleton className='h-7 w-32' />

    <div className='flex flex-col gap-6 sm:flex-row sm:items-start'>
      <Skeleton className='size-20 rounded-xl' />
      <div className='flex flex-1 flex-col gap-3'>
        <div className='flex flex-col gap-2'>
          <Skeleton className='h-7 w-48' />
          <Skeleton className='h-4 w-40' />
        </div>
        <div className='flex gap-2'>
          <Skeleton className='h-8 w-28 rounded-lg' />
          <Skeleton className='h-8 w-36 rounded-lg' />
        </div>
      </div>
    </div>

    <Separator />

    {Array.from({ length: 2 }).map((_, i) => (
      <div key={i} className='flex flex-col gap-2'>
        <Skeleton className='h-5 w-32' />
        <div className='flex gap-1.5'>
          <Skeleton className='h-5 w-16 rounded-full' />
          <Skeleton className='h-5 w-20 rounded-full' />
          <Skeleton className='h-5 w-14 rounded-full' />
        </div>
      </div>
    ))}

    <div className='flex flex-col gap-2'>
      <Skeleton className='h-5 w-16' />
      <Skeleton className='h-3 w-full' />
      <Skeleton className='h-3 w-11/12' />
      <Skeleton className='h-3 w-3/4' />
    </div>

    <Separator />

    <div className='flex flex-col gap-3'>
      <Skeleton className='h-5 w-28' />
      {Array.from({ length: 2 }).map((_, i) => (
        <Card key={i} size='sm'>
          <CardHeader className='flex flex-row items-center gap-3'>
            <Skeleton className='size-9 rounded-lg' />
            <div className='flex flex-1 flex-col gap-1.5'>
              <Skeleton className='h-3.5 w-28' />
              <Skeleton className='h-3 w-16' />
            </div>
            <Skeleton className='h-3.5 w-20' />
          </CardHeader>
          <CardContent className='flex flex-col gap-2'>
            <Skeleton className='h-3 w-full' />
            <Skeleton className='h-3 w-4/5' />
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
)
