'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  PlusCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/Avatar';
import { getErrorMessage } from '@/lib/utils';

const MENU_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/add-studio', label: 'Add New Studio', icon: PlusCircle },
  { href: '/my-listings', label: 'My Studio Listings', icon: Building2 },
  { href: '/my-bookings', label: 'My Bookings', icon: CalendarCheck },
];

export function UserMenu() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const handleOpen = () => {
    clearClose();
    setOpen(true);
  };

  const scheduleClose = () => {
    clearClose();
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => () => clearClose(), []);

  if (!user) return null;

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      toast.success('You have been signed out.');
      setOpen(false);
      router.push('/');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not sign you out. Please try again.'));
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleOpen}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => {
          clearClose();
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open account menu"
        className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 text-left transition hover:border-accent/40"
      >
        <Avatar src={user.photoURL} name={user.name} size="sm" />
        <span className="hidden max-w-[7.5rem] truncate text-[0.82rem] font-semibold text-ink xl:block">
          {user.name.split(' ')[0]}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-[80] pt-2.5">
          <div
            role="menu"
            aria-label="Account"
            className="w-[17rem] overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-lift"
          >
            <div className="flex items-center gap-3 rounded-xl bg-elevated/60 px-3 py-3">
              <Avatar src={user.photoURL} name={user.name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>

            <div className="my-1 h-px bg-line" />

            <div className="px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-muted">
              Account
            </div>

            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.86rem] font-medium text-ink outline-none transition hover:bg-elevated focus-visible:bg-elevated"
                >
                  <Icon className="h-4 w-4 text-muted" strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}

            <div className="my-1 h-px bg-line" />

            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              onClick={() => {
                if (!signingOut) void handleLogout();
              }}
              className="flex w-full cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[0.86rem] font-medium text-rose-600 outline-none transition hover:bg-elevated focus-visible:bg-elevated disabled:pointer-events-none disabled:opacity-40 dark:text-rose-400"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.8} />
              {signingOut ? 'Signing out…' : 'Logout'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
