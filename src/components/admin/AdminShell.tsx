'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ClipboardList,
  Coffee,
  ExternalLink,
  Loader2,
  LogOut,
  Settings,
} from 'lucide-react';
import { Logo1011 } from '@/components/BrandLogo';

const NAV_ITEMS = [
  { href: '/admin', label: 'Pedidos', shortLabel: 'Pedidos', icon: ClipboardList },
  {
    href: '/admin/catalogo',
    label: 'Catálogo y Fotos',
    shortLabel: 'Catálogo',
    icon: Coffee,
  },
  {
    href: '/admin/configuracion',
    label: 'Zonas y Ajustes',
    shortLabel: 'Ajustes',
    icon: Settings,
  },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [adminName, setAdminName] = useState('1011 Admin');

  useEffect(() => {
    fetch('/api/admin/auth/me')
      .then(async (res) => {
        if (!res.ok) {
          router.replace('/admin/login');
          return;
        }
        const data = (await res.json()) as { user?: { name: string } };
        if (data.user?.name) setAdminName(data.user.name);
        setChecking(false);
      })
      .catch(() => {
        router.replace('/admin/login');
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)]">
        <div className="flex items-center gap-2.5 font-semibold text-[var(--brand-primary)]">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>Verificando sesión de 1011 café...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col justify-between bg-[#153F59] text-white lg:w-64">
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-white/15 p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1">
                <Logo1011 className="h-9 w-9" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-semibold text-white">
                  1011 café
                </p>
                <p className="truncate text-xs text-sky-100/90">
                  Hola, {adminName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-sky-100 hover:bg-white/10"
              >
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
                <span>Tienda</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>Salir</span>
              </button>
            </div>
          </div>

          <nav
            aria-label="Navegación de administración"
            className="flex flex-wrap gap-2 p-3 lg:flex-col"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#1E5577] text-white ring-1 ring-white/25 shadow-sm'
                      : 'text-sky-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.shortLabel}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden flex-col gap-2 border-t border-white/15 p-3 lg:flex">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-medium text-sky-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
            <span>Ver tienda pública</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-left text-sm font-medium text-rose-200 transition-colors hover:bg-rose-500/20 hover:text-white"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h1 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
                {title}
              </h1>
              {subtitle ? (
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {subtitle}
                </p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
