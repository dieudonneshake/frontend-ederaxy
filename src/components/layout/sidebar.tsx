'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home, Compass, LayoutDashboard, Upload, Shield, Settings,
  History, BookmarkCheck, ThumbsUp, Video,
} from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth.store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/',           label: 'Home',        icon: Home,            roles: ['all'] },
  { href: '/browse',     label: 'Explore',     icon: Compass,         roles: ['all'] },
  { href: '/library',    label: 'My Library',  icon: BookmarkCheck,   roles: ['STUDENT'] },
  { href: '/courses',    label: 'My Courses',  icon: Video,           roles: ['STUDENT'] },
  { href: '/dashboard',  label: 'My Progress', icon: LayoutDashboard, roles: ['STUDENT'] },
  { href: '/dashboard',  label: 'Dashboard',   icon: LayoutDashboard, roles: ['TEACHER'] },
  { href: '/upload',     label: 'Upload',      icon: Upload,          roles: ['TEACHER', 'ADMIN'] },
  { href: '/history',    label: 'History',     icon: History,         roles: ['STUDENT'] },
  { href: '/admin',      label: 'Admin',       icon: Shield,          roles: ['ADMIN'] },
  { href: '/settings',   label: 'Settings',    icon: Settings,        roles: ['all'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const role = user?.role;

  const visible = navItems.filter((item) => {
    if (item.roles.includes('all')) return true;
    if (!role) return false;
    return item.roles.includes(role);
  });

  // Deduplicate by href (TEACHER and STUDENT both have a Dashboard item)
  const deduped = visible.filter((item, idx, arr) =>
    arr.findIndex((x) => x.href === item.href) === idx
  );

  return (
    <aside className="w-[240px] hidden md:flex flex-col h-full border-r border-border bg-background shrink-0 overflow-y-auto py-3">
      {deduped.map((item) => {
        const active = item.href === '/'
          ? pathname === '/' || pathname === '/home'
          : pathname.startsWith(item.href);
        return (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            className={cn(
              'flex items-center gap-5 h-10 px-6 mx-2 rounded-lg text-sm transition-colors',
              active
                ? 'bg-secondary font-bold text-foreground'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            <item.icon className={cn('h-5 w-5 flex-shrink-0', active && 'text-[#009639]')} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </aside>
  );
}
