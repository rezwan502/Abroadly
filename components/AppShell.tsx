'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  GraduationCap,
  LayoutDashboard,
  Landmark,
  Users,
  Kanban,
  FolderOpen,
  CalendarClock,
  Mail,
  Moon,
  Sun,
  Menu,
  X,
  RotateCcw,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useScholar } from './ScholarProvider';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, theme, isApiMode, signOut, toggleTheme, resetDemoData } = useScholar();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const pendingDeadlinesCount = useMemo(() => {
    const activeApps = data.applications.filter(
      (a) => a.stage !== 'Submitted' && a.stage !== 'Interview'
    ).length;
    const pendingCustom = data.customDeadlines.filter((d) => !d.completed).length;
    return activeApps + pendingCustom;
  }, [data.applications, data.customDeadlines]);

  const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard, count: null, highlightCount: false },
    {
      href: '/universities',
      label: 'Universities',
      icon: Landmark,
      count: data.universities.length,
      highlightCount: false,
    },
    {
      href: '/professors',
      label: 'Professors',
      icon: Users,
      count: data.professors.length,
      highlightCount: false,
    },
    {
      href: '/tracker',
      label: 'Tracker',
      icon: Kanban,
      count: data.applications.length,
      highlightCount: false,
    },
    { href: '/documents', label: 'Documents', icon: FolderOpen, count: null, highlightCount: false },
    {
      href: '/deadlines',
      label: 'Deadlines',
      icon: CalendarClock,
      count: pendingDeadlinesCount,
      highlightCount: pendingDeadlinesCount > 0,
    },
    { href: '/send-mail', label: 'Outreach Mail', icon: Mail, count: null, highlightCount: false },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 dark:bg-black/60 lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Left Sidebar Rail */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-56 flex flex-col justify-between border-r border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/80 dark:bg-dark-surface-container-low backdrop-blur-sm transform transition-transform duration-200 ease-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col">
          <div className="h-14 px-4 flex items-center justify-between shrink-0">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-md"
            >
              <div className="w-7 h-7 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </div>
              <span className="text-[15px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap truncate">
                Abroadly
              </span>
            </Link>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[12px] font-medium tabular-nums text-light-secondary dark:text-dark-secondary whitespace-nowrap">
                2027
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="lg:hidden w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav aria-label="Primary navigation" className="px-2.5 py-2 flex flex-col gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap',
                    active
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-lowest/70 dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface font-medium'
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={active ? 2 : 1.75} aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== null && (
                    <span
                      className={cn(
                        'text-[12px] font-medium tabular-nums shrink-0',
                        item.highlightCount
                          ? 'text-light-warning dark:text-dark-warning'
                          : active
                            ? 'text-light-primary/80 dark:text-dark-primary/80'
                            : 'text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80'
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Profile Footer */}
        <div className="relative p-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 min-w-0 rounded-md px-1 py-1 -ml-1 hover:bg-light-surface-container-lowest dark:hover:bg-dark-surface-container transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            aria-expanded={menuOpen}
            aria-label="Account options"
          >
            <div className="w-7 h-7 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center shrink-0">
              <span className="text-[11px] font-semibold">{data.profileInitials}</span>
            </div>
            <span className="text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
              {data.profileName}
            </span>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="w-8 h-8 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-lowest dark:hover:bg-dark-surface-container flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
              className="w-8 h-8 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error dark:focus-visible:ring-dark-error"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.14 }}
                className="absolute bottom-14 left-3 right-3 rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-high p-2 shadow-sm z-50"
              >
                <p className="px-2 py-1 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {data.profileEmail}
                </p>
                <div className="my-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60" />
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest transition-colors text-left"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>{isApiMode ? 'Clear my workspace' : 'Reset sample data'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[12px] font-medium text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 transition-colors text-left mt-0.5"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Top Bar (< 15% viewport height) */}
        <header className="lg:hidden sticky top-0 z-20 h-12 px-4 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="inline-flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface min-h-[40px] whitespace-nowrap shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            <span className="text-[15px] font-semibold">Abroadly</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 flex flex-col min-w-0"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
