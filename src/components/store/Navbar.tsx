'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { Logo1011 } from '@/components/BrandLogo';

interface NavbarProps {
  itemCount: number;
  subtotal: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#proposito', label: 'Propósito' },
  { href: '#proceso', label: 'Cómo pedir y envíos' },
  { href: '#eventos', label: 'Eventos' },
];

export function Navbar({ itemCount, subtotal, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[#FCFBF8]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#inicio"
          className="inline-flex min-h-11 items-center rounded-xl px-1 transition-opacity hover:opacity-85"
          aria-label="1011 café — Ir al inicio"
        >
          <Logo1011 compact />
        </a>

        <nav className="hidden items-center gap-2 lg:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-ice)] hover:text-[var(--brand-primary)]"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/seguimiento"
            className="inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-ice)] hover:text-[var(--brand-primary)]"
          >
            Seguimiento
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/admin"
            className="hidden min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)] sm:inline-flex"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Panel Admin</span>
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[var(--brand-primary-hover)] active:scale-[0.98]"
            aria-label={`Abrir pedido actual con ${itemCount} artículos`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tu pedido</span>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-white/20 px-2 py-0.5 font-mono text-xs font-semibold">
              {itemCount}
            </span>
            {subtotal > 0 ? (
              <span className="hidden font-mono text-xs text-sky-100 md:inline">
                · ${subtotal.toFixed(2)}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-ice)] lg:hidden"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Menú móvil">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-ice)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/seguimiento"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-ice)]"
            >
              Seguimiento de orden
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ice)] px-3 text-base font-semibold text-[var(--brand-primary)]"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Panel Admin · Pedidos y Envíos</span>
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
