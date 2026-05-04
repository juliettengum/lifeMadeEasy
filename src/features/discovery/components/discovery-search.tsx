'use client'

import { SearchIcon, XIcon } from 'lucide-react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'

type DiscoverySearchProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export const DiscoverySearch = ({
  value,
  onChange,
  placeholder = 'Search by skill or keyword',
}: DiscoverySearchProps) => {
  return (
    <InputGroup className='h-10 max-w-lg'>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type='text'
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            aria-label='Clear search'
            onClick={() => onChange('')}
            size='icon-xs'
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
