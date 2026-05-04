import Link from "next/link"

import { MonogramLogo } from "@/components/global/logos/MonogramLogo"
import { cn } from "@/lib/utils"

type LogoProps = {
  variant?: "compact" | "full" | "mark"
  size?: number
  href?: string | null
  className?: string
}

export const Logo = ({
  variant = "compact",
  size = 26,
  href = "/",
  className,
}: LogoProps) => {
  const wrapperClasses = cn(
    "inline-flex items-center select-none",
    variant === "compact" ? "gap-1.5" : "gap-2",
    className,
  )

  const children = (
    <>
      <MonogramLogo size={size} />
      {variant !== "mark" && (
        <span
          className="font-logo leading-none font-semibold tracking-tight"
          style={{ fontSize: Math.round(size * 0.72) }}
        >
          {variant === "full" ? "Life Made Easy" : "LME"}
        </span>
      )}
    </>
  )

  if (href === null) {
    return <span className={wrapperClasses}>{children}</span>
  }

  return (
    <Link href={href} aria-label="Life Made Easy home" className={wrapperClasses}>
      {children}
    </Link>
  )
}
