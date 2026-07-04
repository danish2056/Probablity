'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { Moon, Sun, Menu, X, BarChart3, History, DollarSign, ShieldAlert, LogOut, User } from 'lucide-react';

export default function NavBar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Sync theme state on mount
  useEffect(() => {
    const isDarkClass = document.documentElement.classList.contains('dark');
    setIsDark(isDarkClass);

    // Initial check
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { href: '/analysis/new', label: 'Workspace', icon: BarChart3, requiresAuth: true },
  ];

  return (
    <nav className="border-b border-border bg-card text-card-foreground sticky top-0 z-40 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-semibold text-lg tracking-tight hover:opacity-90">
              <span className="p-1.5 rounded-md bg-primary text-white">
                <BarChart3 className="w-5 h-5" />
              </span>
              <span>ProbabilityTool</span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden sm:flex sm:ml-8 sm:space-x-1">
              {navLinks.map((link) => {
                if (link.requiresAuth && !user) return null;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md gap-1.5 transition-colors ${
                      isActive(link.href)
                        ? 'bg-accent text-foreground'
                        : 'text-muted hover:text-foreground hover:bg-accent/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Desktop Right Panel */}
          <div className="hidden sm:flex sm:items-center sm:gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md hover:bg-accent text-muted hover:text-foreground"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <div className="flex flex-col text-right">
                    <span className="text-sm font-medium leading-none">{user.email.split('@')[0]}</span>
                    <span className="text-xs text-muted mt-0.5 capitalize">{user.role.toLowerCase()}</span>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center border border-border">
                    <User className="w-4 h-4 text-foreground" />
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-md hover:bg-red-500/10 text-muted hover:text-red-500 transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-2 text-sm font-medium rounded-md hover:bg-accent text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-3 py-2 text-sm font-medium rounded-md bg-primary hover:bg-primary-hover text-white transition-colors shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center sm:hidden gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md hover:bg-accent text-muted hover:text-foreground"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md hover:bg-accent text-muted hover:text-foreground"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMenuOpen && (
        <div className="sm:hidden border-t border-border bg-card px-2 pt-2 pb-3 space-y-1 shadow-lg">
          {navLinks.map((link) => {
            if (link.requiresAuth && !user) return null;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center px-3 py-2.5 rounded-md text-base font-medium gap-2 transition-colors ${
                  isActive(link.href)
                    ? 'bg-accent text-foreground'
                    : 'text-muted hover:text-foreground hover:bg-accent/50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            );
          })}

          <div className="border-t border-border mt-3 pt-3 px-3">
            {user ? (
              <div className="space-y-3">
                <Link
                  href="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 hover:bg-accent/40 p-1.5 rounded-md transition-colors"
                >
                  <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
                    <User className="w-4 h-4 text-foreground" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{user.email}</div>
                    <div className="text-xs text-muted capitalize">{user.role.toLowerCase()}</div>
                  </div>
                </Link>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-base font-medium text-red-500 rounded-md hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-base font-medium rounded-md hover:bg-accent border border-border"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-base font-medium rounded-md bg-primary text-white hover:bg-primary-hover shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
