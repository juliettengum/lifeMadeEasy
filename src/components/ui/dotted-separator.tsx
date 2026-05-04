import { cn } from '@/lib/utils'

type DottedSeparatorProps = {
  className?: string
  orientation?: 'horizontal' | 'vertical'
}

const DOT_SIZE = 2
const DOT_GAP = 10

export const DottedSeparator = ({ className, orientation = 'horizontal' }: DottedSeparatorProps) => {
  const isHorizontal = orientation === 'horizontal'
  const step = DOT_SIZE + DOT_GAP

  return (
    <div
      aria-hidden
      className={cn(
        isHorizontal ? 'w-full bg-repeat-x' : 'h-full bg-repeat-y',
        className,
      )}
      style={{
        height: isHorizontal ? DOT_SIZE : undefined,
        width: isHorizontal ? undefined : DOT_SIZE,
        backgroundImage: `radial-gradient(circle, var(--color-muted-foreground) ${DOT_SIZE / 2}px, transparent ${DOT_SIZE / 2}px)`,
        backgroundSize: isHorizontal ? `${step}px ${DOT_SIZE}px` : `${DOT_SIZE}px ${step}px`,
        backgroundPosition: 'center',
        opacity: 0.4,
      }}
    />
  )
}
