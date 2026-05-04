type MessageDayDividerProps = {
  label: string
}

export const MessageDayDivider = ({ label }: MessageDayDividerProps) => {
  return (
    <div
      role='separator'
      aria-label={label}
      className='my-3 flex items-center gap-3'
    >
      <div className='bg-border h-px flex-1' />
      <span className='text-muted-foreground text-[11px] font-medium tracking-wide uppercase'>
        {label}
      </span>
      <div className='bg-border h-px flex-1' />
    </div>
  )
}
