'use client';

import Link from 'next/link';
import { Home, User, Bookmark, Search, PlusSquare, ChefHat } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/create', label: 'Create', icon: PlusSquare },
    { href: '/saved', label: 'Saved', icon: Bookmark },
  ];

const mobileNavItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/create', label: 'Create', icon: PlusSquare },
    { href: '/saved', label: 'Saved', icon: Bookmark },
    { href: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
        <TooltipProvider>
          <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
            <Link
              href="/"
              className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
            >
              <ChefHatIcon className="h-4 w-4 transition-all group-hover:scale-110" />
              <span className="sr-only">RasoiBook</span>
            </Link>
            {navItems.map((item) => {
              const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Tooltip key={item.label}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8',
                        isActive && 'bg-accent text-accent-foreground'
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="sr-only">{item.label}</span>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              );
            })}
          </nav>
          <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/profile"
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8',
                    pathname === '/profile' && 'bg-accent text-accent-foreground'
                  )}
                >
                  <User className="h-5 w-5" />
                  <span className="sr-only">Profile</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Profile</TooltipContent>
            </Tooltip>
          </nav>
        </TooltipProvider>
      </aside>
      <nav className="fixed bottom-0 left-0 z-50 w-full border-t bg-background sm:hidden">
        <div className="grid h-16 grid-cols-5">
          {mobileNavItems.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary',
                  isActive && 'text-primary'
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

function ChefHatIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5.5 20a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Z" />
        <path d="M7 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
        <path d="M17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
        <path d="M18.5 20a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Z" />
        <path d="M22 13a1.47 1.47 0 0 0-1-1.39 3.32 3.32 0 0 0-2.8-2.31A3.27 3.27 0 0 0 15.5 7V4a2 2 0 0 0-2-2h-3a2 2 0 0 0-2 2v3a3.27 3.27 0 0 0-2.7 2.31 3.32 3.32 0 0 0-2.8 2.31A1.47 1.47 0 0 0 2 13a1.53 1.53 0 0 0 1.5 1.5h17A1.53 1.53 0 0 0 22 13Z" />
        <path d="M22 14.5v.19a2.31 2.31 0 0 1-2.31 2.31H4.31A2.31 2.31 0 0 1 2 14.69V14.5" />
      </svg>
    )
  }
