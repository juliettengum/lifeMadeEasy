import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

type DiscoverySkeletonProps = {
  count?: number
}

export const DiscoverySkeleton = ({ count = 6 }: DiscoverySkeletonProps) => {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <CardHeader className='flex flex-row items-center gap-3'>
            <Skeleton className='size-12 rounded-lg' />
            <div className='flex flex-1 flex-col gap-1.5'>
              <Skeleton className='h-4 w-32' />
              <Skeleton className='h-3 w-20' />
            </div>
            <Skeleton className='h-4 w-10' />
          </CardHeader>
          <CardContent className='flex flex-col gap-3'>
            <Skeleton className='h-3 w-full' />
            <Skeleton className='h-3 w-4/5' />
            <div className='flex gap-1.5'>
              <Skeleton className='h-5 w-14 rounded-full' />
              <Skeleton className='h-5 w-16 rounded-full' />
              <Skeleton className='h-5 w-12 rounded-full' />
            </div>
          </CardContent>
          <CardFooter className='px-4'>
            <Skeleton className='h-5 w-20 rounded-full' />
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
