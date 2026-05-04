import Link from 'next/link'
import { UserXIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export const ProfileNotFound = () => (
  <div className='mx-auto flex w-full max-w-3xl flex-col gap-6'>
    <Empty className='border'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <UserXIcon />
        </EmptyMedia>
        <EmptyTitle>Profile not found</EmptyTitle>
        <EmptyDescription>
          This profile doesn&apos;t exist or isn&apos;t available. Head back and try another.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size='sm' asChild>
          <Link href='/dashboard'>Back to discover</Link>
        </Button>
      </EmptyContent>
    </Empty>
  </div>
)
