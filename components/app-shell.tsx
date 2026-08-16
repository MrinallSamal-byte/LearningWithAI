'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Brain, LayoutDashboard, GraduationCap, Code2, User, Sun, Moon, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function RedirectToSignIn() {
  const router = useRouter();
  useEffect(() => { router.push('/signin'); }, [router]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-6 h-6 rounded-md border border-foreground/20 animate-pulse" />
    </div>
  );
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/learn', label: 'Learn', icon: GraduationCap },
  { href: '/practice', label: 'Practice', icon: Code2 },
  { href: '/profile', label: 'Profile', icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, signOut, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-6 h-6 rounded-md border border-foreground/20 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return <RedirectToSignIn />;
  }

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-52 flex-col border-r border-border/50">
        <div className="h-14 flex items-center px-5 border-b border-border/50">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md border border-foreground/20 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-sm">CodeMentor</span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href}
                className={cn('flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all',
                  active ? 'bg-foreground/5 text-foreground font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-foreground/3')}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border/50 space-y-0.5">
          <button onClick={toggleTheme}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/3 transition-all">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-destructive transition-all">
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-12 flex items-center justify-between px-4 border-b border-border/50 bg-background/90 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md border border-foreground/20 flex items-center justify-center">
            <Brain className="w-3.5 h-3.5" />
          </div>
          <span className="font-medium text-sm">CodeMentor</span>
        </Link>
        <div className="flex items-center gap-1">
          <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-foreground/5">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-md hover:bg-foreground/5">
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 top-12 z-30 bg-background" onClick={() => setMobileOpen(false)}>
          <nav className="p-4 space-y-0.5">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname?.startsWith(item.href + '/');
              return (
                <Link key={item.href} href={item.href}
                  className={cn('flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm transition-all',
                    active ? 'bg-foreground/5 text-foreground font-medium' : 'text-muted-foreground hover:text-foreground')}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
            <button onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </nav>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-auto pt-12 md:pt-0">{children}</main>
      </div>
    </div>
  );
}
