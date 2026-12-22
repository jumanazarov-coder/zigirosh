'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ClipboardList,
  Eye,
  EyeOff,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { AdminRoleId } from '@/types/database';
import { BrandLogo } from '@/components/BrandLogo';

export interface AdminInfo {
  email: string;
  fullName: string;
  roleId: AdminRoleId;
}

const ADMIN_NAV = [
  { href: '/admin', label: 'Boşqaruv paneli', icon: LayoutDashboard },
  { href: '/admin/buyurtmalar', label: 'Buyurtmalar', icon: ClipboardList },
  { href: '/admin/taomlar', label: 'Taomlar', icon: UtensilsCrossed },
  { href: '/admin/sozlamalar', label: 'Sozlamalar', icon: Settings },
];

export function AdminShell({
  initialAdmin,
  dbStatus,
  telegramConfigured,
  title,
  children,
}: {
  initialAdmin: AdminInfo | null;
  dbStatus?: { mode: string; connected: boolean; labelUz: string };
  telegramConfigured?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminInfo | null>(initialAdmin);
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    setPendingPath(null);
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('zigir_admin_login');
      if (saved) setLoginEmail(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      try {
        if (rememberMe) {
          localStorage.setItem('zigir_admin_login', loginEmail.trim());
        } else {
          localStorage.removeItem('zigir_admin_login');
        }
      } catch {
        // ignore
      }
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'Login yoki parol notöğri.');
        setLoginLoading(false);
        return;
      }
      setAdmin(data.admin);
      window.location.assign(pathname || '/admin');
    } catch {
      setLoginError('Internet aloqasini tekşiring.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAdmin(null);
    router.refresh();
  };

  if (!admin) {
    return (
      <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#0B0A09] p-4 text-[#FAF6F0]">
        {/* Soft radial gold ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4A017]/10 blur-3xl"
        />

        <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#D4A017]/25 bg-[#161311]/95 p-7 shadow-2xl sm:p-9">
          <div className="text-center">
            <img
              src="/images/logo.png"
              alt="Urganç Ziğir Oşi Markazi"
              className="mx-auto mb-4 h-16 w-16 rounded-full object-contain drop-shadow-[0_4px_16px_rgba(212,160,23,0.3)]"
            />
            <h1 className="font-editorial text-3xl font-bold text-[#FAF6F0]">
              Boşqaruv paneli
            </h1>
            <p className="mt-1.5 text-sm text-[#D5C6B1]">
              Urganç Ziğir Oşi Markazi — xodimlar uçun
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            {loginError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {loginError}
              </p>
            )}

            <div>
              <label htmlFor="adm-email" className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Login
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D5C6B1]/60"
                  aria-hidden="true"
                />
                <input
                  id="adm-email"
                  name="username"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="mansurbek"
                  className="min-h-[48px] w-full rounded-xl border border-[#D4A017]/25 bg-[#0B0A09] pr-4 pl-10 text-sm text-[#FAF6F0] placeholder:text-[#D5C6B1]/45 focus:border-[#D4A017] focus:ring-2 focus:ring-[#D4A017]/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-pass" className="mb-1.5 block text-xs font-semibold text-[#D5C6B1]">
                Parol
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D5C6B1]/60"
                  aria-hidden="true"
                />
                <input
                  id="adm-pass"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-[48px] w-full rounded-xl border border-[#D4A017]/25 bg-[#0B0A09] pr-12 pl-10 text-sm text-[#FAF6F0] placeholder:text-[#D5C6B1]/45 focus:border-[#D4A017] focus:ring-2 focus:ring-[#D4A017]/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Parolni yaşiriş' : 'Parolni körsatiş'}
                  className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#D5C6B1]/70 transition-colors hover:text-[#F5C144]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D5C6B1]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D4A017]/40 bg-[#0B0A09] accent-[#D4A017]"
                />
                <span>Loginni eslab qoliş</span>
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#D5C6B1]/70">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D4A017]/80" aria-hidden="true" />
                <span>Himoyalangan</span>
              </span>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4A017] via-[#E5B53B] to-[#C89116] px-6 py-3 text-sm font-semibold text-[#120F0D] transition-all hover:shadow-[0_0_24px_rgba(212,160,23,0.35)] active:scale-[0.99] disabled:opacity-60"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Kirilmoqda...</span>
                </>
              ) : (
                <span>Kiriş</span>
              )}
            </button>

            <Link
              href="/"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4A017]/30 bg-[#0B0A09]/70 px-5 py-2.5 text-sm font-semibold text-[#D5C6B1] transition-colors hover:border-[#D4A017] hover:text-[#F5C144]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Asosiy saytga qaytiş</span>
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#0B0A09] text-[#FAF6F0]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#D4A017]/20 bg-[#161311] lg:flex">
        <div className="border-b border-[#D4A017]/20 p-5">
          <BrandLogo businessName="Urganç Ziğir Oşi Markazi" variant="admin" />
        </div>

        <nav aria-label="Admin navigatsiya" className="flex-1 space-y-1.5 p-3">
          {ADMIN_NAV.map((item) => {
            const isActive = (pendingPath || pathname) === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setPendingPath(item.href)}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#D4A017] font-bold text-[#0B0A09]'
                    : 'text-[#D5C6B1] hover:bg-[#0B0A09]/70 hover:text-[#FAF6F0]'
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {pendingPath === item.href && pendingPath !== pathname && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#D4A017]/20 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-rose-300 hover:bg-rose-950/40"
          >
            <LogOut className="h-4 w-4" />
            <span>Çiqiş</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#D4A017]/20 bg-[#161311]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Menyuni oçiş"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D4A017]/30 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo businessName="Urganç Ziğir Oşi Markazi" variant="admin" />
            </div>
            <h1 className="hidden font-display-serif text-xl font-bold lg:block">{title}</h1>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#D4A017]/30 bg-[#0B0A09] px-4 text-xs font-semibold text-[#F5C144] hover:border-[#D4A017]"
          >
            Saytni köriş
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="flex w-72 flex-col bg-[#161311] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#D4A017]/20 pb-3">
              <BrandLogo businessName="Urganç Ziğir Oşi Markazi" variant="admin" />
              <button
                type="button"
                aria-label="Yopiş"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5">
              {ADMIN_NAV.map((item) => {
                const isActive = (pendingPath || pathname) === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() => {
                      setPendingPath(item.href);
                      setMobileNavOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium ${
                      isActive ? 'bg-[#D4A017] font-bold text-[#0B0A09]' : 'text-[#D5C6B1]'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-sm font-semibold text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span>Çiqiş</span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
