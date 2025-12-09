'use client';

import { Home, Search, Bookmark, User, Scan, CalendarDays, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/create', label: 'Create', icon: Plus, loggedIn: true },
  { href: '/planner', label: 'Planner', icon: CalendarDays },
  { href: '/saved', label: 'Saved', icon: Bookmark },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useUser();

  const visibleNavItems = navItems.filter(item => !item.loggedIn || (item.loggedIn && user));
  const gridColsClass = `grid-cols-${visibleNavItems.length}`;


  return (
    <nav className="fixed bottom-0 left-1/2 z-40 h-16 w-full max-w-2xl -translate-x-1/2 border-t bg-background/80 backdrop-blur-sm">
      <div className={cn("grid h-full", `grid-cols-${visibleNavItems.length}`)}>
        {visibleNavItems.map((item) => {
          const isActive =
            item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary',
                isActive && 'text-primary'
              )}
            >
              <item.icon className="h-6 w-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
