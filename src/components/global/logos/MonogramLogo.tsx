import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
  size?: number
}

export const MonogramLogo = ({ className, size = 28 }: LogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-label="Life Made Easy"
      role="img"
    >
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="8"
        className="fill-primary"
      />
      <path
        d="M11 8.5 V 21 H 21.5"
        stroke="white"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="21.5" cy="10.75" r="1.75" fill="white" fillOpacity="0.85" />
    </svg>
  )
}
