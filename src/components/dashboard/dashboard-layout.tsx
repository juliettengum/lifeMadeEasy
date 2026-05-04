'use client'

import type { ComponentType, ReactNode } from 'react'
import { useEffect, useRef } from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  ChevronRightIcon,
  ClipboardListIcon,
  CompassIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  SparklesIcon,
  UserIcon
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { DottedSeparator } from '@/components/ui/dotted-separator'
import { Separator } from '@/components/ui/separator'
import { TooltipProvider } from '@/components/ui/tooltip'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar
} from '@/components/ui/sidebar'

import { MonogramLogo } from '@/components/global/logos/MonogramLogo'
import { UserAvatar } from '@/components/global/user-avatar'
import { MessagesNavBadge } from '@/components/dashboard/messages-nav-badge'
import NotificationDropdown from '@/components/dashboard/notification-dropdown'
import ProfileDropdown, { type ProfileUser } from '@/components/dashboard/profile-dropdown'
import ThemeToggle from '@/components/dashboard/theme-toggle'

type MenuSubItem = {
  label: string
  href: string
  badge?: string
}

type MenuItem = {
  icon: ComponentType
  label: string
} & (
  | {
      href: string
      badge?: string
      badgeSlot?: ReactNode
      items?: never
    }
  | { href?: never; badge?: never; badgeSlot?: never; items: MenuSubItem[] }
)

const menuItems: MenuItem[] = [
  {
    icon: LayoutDashboardIcon,
    label: 'Dashboard',
    href: '/dashboard'
  }
]

const pagesItems: MenuItem[] = [
  {
    icon: MessageSquareIcon,
    label: 'Messages',
    href: '/messages',
    badgeSlot: <MessagesNavBadge />
  },
  {
    icon: ClipboardListIcon,
    label: 'Requests',
    href: '/requests'
  },
  {
    icon: UserIcon,
    label: 'Profile',
    href: '/dashboard/profile'
  }
]

const sidebarButtonClass =
  'h-10 rounded-xl px-3 text-[0.95rem] font-medium text-sidebar-foreground/82 transition hover:bg-background/55 hover:text-sidebar-foreground data-active:bg-background/70 data-active:text-sidebar-foreground data-active:shadow-sm data-active:ring-1 data-active:ring-border/70 [&_svg]:size-4.5'

const isItemActive = (pathname: string, href: string) => {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

const getHeaderCopy = (pathname: string) => {
  if (pathname.startsWith('/messages')) {
    return {
      eyebrow: 'Messages',
      title: 'Keep the conversation moving',
      status: 'Live inbox',
    }
  }
  if (pathname.startsWith('/requests')) {
    return {
      eyebrow: 'Requests',
      title: 'Track your service exchanges',
      status: 'Pending review',
    }
  }
  if (pathname.startsWith('/dashboard/profile')) {
    return {
      eyebrow: 'Profile',
      title: 'Shape how others find you',
      status: 'Editable',
    }
  }
  if (pathname.startsWith('/u/')) {
    return {
      eyebrow: 'Profile view',
      title: 'Decide if this is the right match',
      status: 'Member profile',
    }
  }
  return {
    eyebrow: 'Discover',
    title: 'Skill marketplace dashboard',
    status: '7 profiles available',
  }
}

const SidebarGroupedMenuItems = ({
  data,
  groupLabel,
  pathname,
}: {
  data: MenuItem[]
  groupLabel?: string
  pathname: string
}) => {
  return (
    <SidebarGroup>
      {groupLabel && <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {data.map(item =>
            item.items ? (
              <Collapsible className='group/collapsible' key={item.label}>
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.label}>
                      <item.icon />
                      <span>{item.label}</span>
                      <ChevronRightIcon className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map(subItem => (
                        <SidebarMenuSubItem key={subItem.label}>
                          <SidebarMenuSubButton
                            className='justify-between'
                            asChild
                            isActive={isItemActive(pathname, subItem.href)}
                          >
                            <Link href={subItem.href}>
                              {subItem.label}
                              {subItem.badge && (
                                <span className='bg-primary/10 flex h-5 min-w-5 items-center justify-center rounded-full text-xs'>
                                  {subItem.badge}
                                </span>
                              )}
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  tooltip={item.label}
                  asChild
                  isActive={isItemActive(pathname, item.href)}
                  className={sidebarButtonClass}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
                {item.badgeSlot ?? (item.badge && <SidebarMenuBadge className='bg-primary/10 rounded-full'>{item.badge}</SidebarMenuBadge>)}
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

// Closes the mobile sidebar sheet AFTER the pathname commits. Closing from a
// click handler would unmount the clicked Link mid-navigation, which crashes
// the Next.js 16 pushState patch with a `dispatchEvent` null error.
const MobileSidebarCloseOnRoute = ({ pathname }: { pathname: string }) => {
  const { isMobile, setOpenMobile } = useSidebar()
  const prevPathname = useRef(pathname)
  useEffect(() => {
    if (!isMobile) return
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname
      setOpenMobile(false)
    }
  }, [pathname, isMobile, setOpenMobile])
  return null
}

type DashboardLayoutProps = {
  children: ReactNode
  user: ProfileUser
}

const DashboardLayout = ({ children, user }: DashboardLayoutProps) => {
  const pathname = usePathname()
  const headerCopy = getHeaderCopy(pathname)

  return (
    <div className='bg-muted flex h-dvh w-full overflow-hidden'>
      <TooltipProvider delayDuration={200}>
      <SidebarProvider>
        <MobileSidebarCloseOnRoute pathname={pathname} />
        <Sidebar
          collapsible='icon'
          className='!border-r-0 [&_[data-slot=sidebar-inner]]:bg-[linear-gradient(180deg,oklch(0.985_0.006_180),oklch(0.95_0.015_170))] dark:[&_[data-slot=sidebar-inner]]:bg-[linear-gradient(180deg,oklch(0.22_0.01_170),oklch(0.17_0.008_170))]'
        >
          <SidebarHeader className='gap-3 p-4'>
            <Link
              href='/dashboard'
              className='group flex items-center gap-3 rounded-2xl border bg-background/55 p-3 shadow-sm transition hover:bg-background/75'
            >
              <span className='flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm [&_svg]:size-7'>
                <MonogramLogo />
              </span>
              <span className='min-w-0 group-data-[collapsible=icon]:hidden'>
                <span className='block text-lg font-semibold leading-tight'>Life Made Easy</span>
                <span className='text-muted-foreground block text-xs'>Skill exchange hub</span>
              </span>
            </Link>
          </SidebarHeader>
          <SidebarContent className='gap-3 px-3'>
            <SidebarGroupedMenuItems data={menuItems} pathname={pathname} />
            <DottedSeparator className='mx-3 opacity-60' />
            <SidebarGroupedMenuItems data={pagesItems} pathname={pathname} />
            <div className='mx-2 mt-3 rounded-2xl border bg-background/45 p-3 shadow-sm group-data-[collapsible=icon]:hidden'>
              <div className='mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                <SparklesIcon className='size-3.5 text-primary' />
                Today
              </div>
              <p className='text-sm leading-relaxed'>
                Find a useful match, send a thoughtful request, and keep the exchange moving.
              </p>
            </div>
          </SidebarContent>
          <SidebarFooter className='p-3'>
            <DottedSeparator className='mx-3 opacity-60' />
            <SidebarMenu>
              <SidebarMenuItem>
                <ProfileDropdown
                  user={user}
                  align='start'
                  trigger={
                    <SidebarMenuButton size='lg' className='h-auto gap-3 rounded-2xl bg-background/50 p-3 shadow-sm ring-1 ring-border/60 transition hover:bg-background/75'>
                      <UserAvatar
                        name={user.name}
                        image={user.image}
                        seed={user.id}
                        className='size-10 rounded-xl'
                      />
                      <div className='flex min-w-0 flex-col items-start text-sm leading-tight'>
                        <span className='font-semibold'>{user.name}</span>
                        <span className='text-muted-foreground max-w-[170px] truncate text-xs'>{user.email}</span>
                      </div>
                    </SidebarMenuButton>
                  }
                />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-muted/95 sticky top-0 z-50 flex h-17 items-center justify-between gap-4 border-b border-border/60 px-4 backdrop-blur sm:px-6'>
            <div className='flex min-w-0 flex-1 items-center gap-3'>
              <SidebarTrigger className='size-9 rounded-xl bg-background/60 shadow-sm ring-1 ring-border/60 hover:bg-background [&_svg]:!size-5' />
              <Separator orientation='vertical' className='hidden !h-6 sm:block' />
              <div className='flex min-w-0 items-center gap-3'>
                <div className='hidden size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 sm:flex'>
                  <CompassIcon className='size-4.5' />
                </div>
                <div className='min-w-0'>
                  <div className='text-muted-foreground hidden text-[11px] font-medium tracking-[0.16em] uppercase sm:block'>
                    {headerCopy.eyebrow}
                  </div>
                  <div className='truncate text-sm font-semibold sm:text-base'>
                    {headerCopy.title}
                  </div>
                </div>
              </div>
            </div>
            <div className='hidden items-center gap-2 rounded-full border bg-background/55 px-3 py-1.5 text-xs text-muted-foreground shadow-sm xl:flex'>
              <span className='size-1.5 rounded-full bg-primary' />
              {headerCopy.status}
            </div>
            <div className='flex items-center gap-1.5 rounded-2xl border bg-background/55 p-1 shadow-sm'>
              <ThemeToggle />
              <NotificationDropdown />
              <ProfileDropdown
                user={user}
                trigger={
                  <Button variant='ghost' size='icon' className='size-9.5'>
                    <UserAvatar
                      name={user.name}
                      image={user.image}
                      seed={user.id}
                      className='size-9.5 rounded-md'
                    />
                  </Button>
                }
              />
            </div>
          </header>
          <main className='flex min-h-0 w-full flex-1 flex-col overflow-y-auto rounded-tl-xl border-t border-l bg-[linear-gradient(180deg,var(--background),var(--background)_58%,oklch(0.97_0.015_85/0.55))] px-4 py-7 dark:bg-[linear-gradient(180deg,var(--background),var(--background)_58%,oklch(0.18_0.02_185/0.72))] sm:px-6 lg:px-7'>{children}</main>
          <footer className='hidden'>
            <p className='text-muted-foreground text-sm text-balance max-lg:text-center'>
              {`©${new Date().getFullYear()}`}{' '}
              <Link href='/' className='text-primary'>
                Life Made Easy
              </Link>
              . All rights reserved.
            </p>
            <div className='text-muted-foreground *:hover:text-primary hidden items-center gap-3 text-sm whitespace-nowrap lg:flex lg:gap-4'>
              <Link href='/privacy'>Privacy</Link>
              <Link href='/terms'>Terms</Link>
              <Link href='/help'>Help</Link>
            </div>
          </footer>
        </div>
      </SidebarProvider>
      </TooltipProvider>
    </div>
  )
}

export default DashboardLayout
