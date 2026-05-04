"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight,
  ClipboardCheck,
  MessageSquare,
  Search,
  Star,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import { Logo } from "@/components/global/Logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Separator } from "@/components/ui/separator"

const rotating = ["designer", "developer", "tutor", "chef", "photographer", "writer"]

const featuredProfiles = [
  {
    name: "Alex Morgan",
    role: "Brand designer",
    availability: "Weeknights",
    rating: "4.9",
    skills: ["Logo systems", "Pitch decks", "Figma"],
    initial: "A",
  },
  {
    name: "Priya Kapoor",
    role: "Full-stack developer",
    availability: "Weekends",
    rating: "4.8",
    skills: ["React", "APIs", "Debugging"],
    initial: "P",
  },
  {
    name: "Samuel Okafor",
    role: "Writing coach",
    availability: "Flexible",
    rating: "5.0",
    skills: ["Resumes", "Editing", "Essays"],
    initial: "S",
  },
]

type Step = {
  n: number
  label: string
  icon: LucideIcon
  description: string
  preview: React.ReactNode
}

const steps: Step[] = [
  {
    n: 1,
    label: "Join",
    icon: UserPlus,
    description: "Create a profile describing what you offer and what you need.",
    preview: (
      <div className="flex items-center gap-2.5">
        <div className="size-8 rounded-full bg-primary/15 ring-1 ring-primary/25" />
        <div className="flex flex-col">
          <span className="font-heading text-sm font-medium">New profile</span>
          <span className="text-xs text-muted-foreground">Skills - services - availability</span>
        </div>
      </div>
    ),
  },
  {
    n: 2,
    label: "Discover",
    icon: Search,
    description: "Browse by category or search for specific skills.",
    preview: (
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="outline">Design</Badge>
        <Badge variant="outline">Dev</Badge>
        <Badge variant="outline">Writing</Badge>
        <Badge variant="outline">Tutoring</Badge>
      </div>
    ),
  },
  {
    n: 3,
    label: "Evaluate",
    icon: Star,
    description: "Read profiles and reviews to decide who's a fit.",
    preview: (
      <div className="flex flex-col gap-1">
        <span className="font-heading text-sm font-medium">Alex Morgan</span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="size-3 fill-primary text-primary" />
          <Star className="size-3 fill-primary text-primary" />
          <Star className="size-3 fill-primary text-primary" />
          <Star className="size-3 fill-primary text-primary" />
          <Star className="size-3 fill-primary text-primary" />
          <span className="ml-1">4.8 - 24 reviews</span>
        </div>
      </div>
    ),
  },
  {
    n: 4,
    label: "Communicate",
    icon: MessageSquare,
    description: "Chat to clarify expectations before committing.",
    preview: (
      <div className="flex flex-col gap-1.5">
        <div className="self-start rounded-xl rounded-bl-sm bg-muted px-2.5 py-1 text-xs">Hi - are you free next week?</div>
        <div className="self-end rounded-xl rounded-br-sm bg-primary/10 px-2.5 py-1 text-xs text-foreground">
          Sure, what do you have in mind?
        </div>
      </div>
    ),
  },
  {
    n: 5,
    label: "Request",
    icon: ClipboardCheck,
    description: "Submit a formal service request and track its status.",
    preview: (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="font-heading text-sm font-medium">Design review</span>
          <Badge variant="secondary" className="font-mono text-[10px] uppercase">
            pending
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground">From Priya - submitted just now</span>
      </div>
    ),
  },
]

export default function Landing() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % rotating.length), 3200)
    return () => clearInterval(id)
  }, [])

  return (
    <main className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_center,oklch(0.511_0.096_186.391/0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_75%)]"
      />

      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 sm:px-8">
        <Logo variant="compact" href={null} className="md:hidden" />
        <Logo variant="full" size={28} href={null} className="hidden md:inline-flex" />
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="hidden gap-1.5 font-mono text-[10px] tracking-wide uppercase sm:inline-flex">
            <span className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
            Live marketplace
          </Badge>
          <Button asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <section className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-6 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(420px,1fr)]">
        <div className="flex flex-col items-start">
          <Badge variant="secondary" className="mb-5 rounded-md font-mono text-[10px] tracking-[0.18em] uppercase">
            Skills in motion
          </Badge>
          <h1 className="font-heading max-w-4xl text-4xl leading-[1.04] font-semibold tracking-tight text-balance sm:text-6xl md:text-7xl">
            Find a{" "}
            <span className="relative inline-flex h-[1em] min-w-[7.4em] align-baseline">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={rotating[i]}
                  initial={{ y: "40%", opacity: 0, filter: "blur(6px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: "-40%", opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute text-primary"
                >
                  {rotating[i]}
                </motion.span>
              </AnimatePresence>
            </span>
            <br />
            <span className="text-muted-foreground">offer what you know.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Life Made Easy connects people who can help each other with real services, clear profiles, messages, reviews, and requests.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button
              asChild
              size="lg"
              effect="expandIcon"
              icon={ArrowRight}
              iconPlacement="right"
              className="h-12 px-7 text-base ring-1 ring-primary/40"
            >
              <Link href="/sign-up">Get started</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6">
              <Link href="/login">Browse profiles</Link>
            </Button>
          </div>

          <dl className="mt-10 grid w-full max-w-xl grid-cols-3 gap-4">
            {[
              ["7", "sample profiles"],
              ["15", "seeded reviews"],
              ["5", "request types"],
            ].map(([value, label]) => (
              <div key={label} className="border-l border-border pl-4">
                <dt className="font-heading text-2xl font-semibold">{value}</dt>
                <dd className="text-xs text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="rounded-2xl border bg-background/95 p-3 shadow-2xl shadow-primary/10 backdrop-blur">
            <div className="flex items-center justify-between border-b px-2 pb-3">
              <div>
                <p className="font-heading text-sm font-semibold">Discovery</p>
                <p className="text-xs text-muted-foreground">People ready to trade skills</p>
              </div>
              <Badge variant="outline" className="font-mono text-[10px] uppercase">
                live
              </Badge>
            </div>

            <div className="mt-3 grid gap-3">
              {featuredProfiles.map((profile, index) => (
                <motion.div
                  key={profile.name}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 * index, duration: 0.5 }}
                  className="rounded-xl border bg-card p-4 transition-colors hover:bg-muted/60"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-heading font-semibold text-primary ring-1 ring-primary/20">
                      {profile.initial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-medium leading-tight">{profile.name}</p>
                          <p className="text-xs text-muted-foreground">{profile.role}</p>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-medium">{profile.rating}</span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {profile.skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="font-normal">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-muted/70 px-3 py-2 text-xs">
                    <span className="text-muted-foreground">Available</span>
                    <span className="font-medium">{profile.availability}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-heading text-sm font-semibold">Request sent</p>
                  <p className="text-xs text-muted-foreground">Website audit with Priya</p>
                </div>
                <Badge className="font-mono text-[10px] uppercase">pending</Badge>
              </div>
              <div className="mt-3 grid gap-1.5">
                <div className="max-w-[78%] rounded-xl rounded-bl-sm bg-background px-3 py-2 text-xs shadow-sm">
                  Can you review my landing page this week?
                </div>
                <div className="ml-auto max-w-[78%] rounded-xl rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground">
                  Yes. Send the link and your goals.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-t border-border bg-background/60 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
          <div className="mb-10 flex flex-col items-center gap-2 text-center">
            <Badge variant="outline" className="font-mono text-[10px] tracking-[0.2em] uppercase">
              How it works
            </Badge>
            <h2 className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">
              One clear path from profile to request
            </h2>
          </div>

          <div className="relative">
            <div
              aria-hidden
              className="absolute top-6 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
            />

            <ol className="grid gap-8 md:grid-cols-5 md:gap-3">
              {steps.map((s) => {
                const Icon = s.icon
                return (
                  <li key={s.n} className="flex flex-col items-start md:items-center md:text-center">
                    <HoverCard openDelay={80} closeDelay={80}>
                      <HoverCardTrigger asChild>
                        <button
                          type="button"
                          className="relative flex size-12 items-center justify-center rounded-full bg-background ring-1 ring-border transition-all hover:ring-2 hover:ring-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                          aria-label={`${s.label} - ${s.description}`}
                        >
                          <Icon className="size-4 text-primary" strokeWidth={1.75} />
                        </button>
                      </HoverCardTrigger>
                      <HoverCardContent className="w-64" sideOffset={10}>
                        {s.preview}
                      </HoverCardContent>
                    </HoverCard>

                    <div className="mt-4 font-mono text-[11px] tracking-widest text-muted-foreground">
                      {String(s.n).padStart(2, "0")}
                    </div>
                    <div className="font-heading mt-1 text-base font-medium">{s.label}</div>
                    <p className="mt-2 max-w-[220px] text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </section>

      <footer className="relative mt-auto border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-col gap-1">
            <Logo variant="compact" href={null} className="md:hidden" />
            <Logo variant="full" size={28} href={null} className="hidden md:inline-flex" />
            <p className="text-sm text-muted-foreground">A marketplace for skills, requests, messages, and reviews.</p>
          </div>
          <Button
            asChild
            size="lg"
            effect="expandIcon"
            icon={ArrowRight}
            iconPlacement="right"
            className="h-11 px-6 ring-1 ring-primary/40"
          >
            <Link href="/sign-up">Get started</Link>
          </Button>
        </div>
        <Separator />
        <div className="mx-auto w-full max-w-6xl px-6 py-5 sm:px-8">
          <p className="text-xs text-muted-foreground">(c) 2026 Life Made Easy</p>
        </div>
      </footer>
    </main>
  )
}
