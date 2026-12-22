'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { Logo1011 } from '@/components/BrandLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Credenciales inválidas.');
      }
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No pudimos iniciar sesión.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] p-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--bg-ice)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver a la tienda</span>
        </Link>

        <div className="space-y-6 rounded-3xl border border-[var(--border-strong)] bg-white p-7 shadow-sm sm:p-9">
          <div className="space-y-3 text-center">
            <div className="flex justify-center">
              <Logo1011 className="h-28 w-24" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
                Panel de Administración
              </span>
              <h1 className="mt-1 font-serif text-3xl font-semibold text-[var(--ink-primary)]">
                1011 café
              </h1>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
              >
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@1011cafe.sv"
                className="min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink-primary)]"
              >
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--brand-primary-hover)] active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Ingresar al panel</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
