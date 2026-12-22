'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { Logo1011 } from '@/components/BrandLogo';
import {
  BRAND_CONTACT,
  formatUSD,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  type OrderDTO,
  type OrderStatus,
  type PaymentMethod,
} from '@/lib/catalog';

const PROGRESS_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'PENDING', label: 'Recibido' },
  { status: 'ACCEPTED', label: 'Confirmado' },
  { status: 'IN_PREPARATION', label: 'En tueste' },
  { status: 'OUT_FOR_DELIVERY', label: 'En camino' },
  { status: 'DELIVERED', label: 'Entregado' },
];

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') ?? '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderDTO | null>(null);

  const lookupOrder = useCallback(async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?code=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok || !data.order) {
        setOrder(null);
        throw new Error(data.error || 'No encontramos ese código de orden.');
      }
      setOrder(data.order as OrderDTO);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar orden.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const clean = initialCode.trim().toUpperCase();
    if (!clean) return undefined;
    let active = true;
    fetch(`/api/orders/track?code=${encodeURIComponent(clean)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.order) {
          throw new Error(data.error || 'No encontramos ese código de orden.');
        }
        if (active) setOrder(data.order as OrderDTO);
      })
      .catch((err) => {
        if (active) {
          setOrder(null);
          setError(err instanceof Error ? err.message : 'Error al consultar orden.');
        }
      });
    return () => {
      active = false;
    };
  }, [initialCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void lookupOrder(codeInput);
  };

  const statusMeta = order
    ? ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.PENDING
    : null;
  const activeStepIdx = order
    ? PROGRESS_STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--bg-ice)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver a la tienda</span>
          </Link>
          <Logo1011 compact />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-sm sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
            Seguimiento de pedidos
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)]">
            Consulta el estado de tu café
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Ingresa el código que recibiste al confirmar tu pedido (ejemplo:{' '}
            <span className="font-mono font-semibold text-[var(--ink-primary)]">
              1011-2026-XXXX
            </span>
            ).
          </p>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]"
                aria-hidden="true"
              />
              <input
                type="text"
                required
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="1011-2026-XXXX"
                aria-label="Código de orden"
                className="min-h-12 w-full rounded-xl border border-[var(--border-input)] bg-white pl-10 pr-4 font-mono text-sm uppercase text-[var(--ink-primary)]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Package className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Buscar pedido</span>
            </button>
          </form>

          {error ? (
            <div
              role="alert"
              className="mt-5 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}
        </div>

        {order && statusMeta ? (
          <div className="mt-6 space-y-6 rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <div>
                <p className="font-mono text-sm font-bold text-[var(--brand-primary)]">
                  {order.code}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                  Hola, {order.customerName}
                </h2>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-3.5 py-1 text-sm font-semibold ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
              >
                {statusMeta.label}
              </span>
            </div>

            {order.status === 'REJECTED' ? (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Pedido no procesado</p>
                  {order.rejectionReason ? (
                    <p className="mt-1 leading-relaxed">{order.rejectionReason}</p>
                  ) : null}
                </div>
              </div>
            ) : (
              <ol className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {PROGRESS_STEPS.map((st, idx) => {
                  const completed = activeStepIdx >= idx;
                  return (
                    <li
                      key={st.status}
                      className={`rounded-2xl border p-3 text-center ${
                        completed
                          ? 'border-[var(--brand-primary)] bg-[var(--bg-ice)] text-[var(--brand-deep)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      <CheckCircle2
                        className={`mx-auto h-5 w-5 ${
                          completed ? 'text-[var(--brand-primary)]' : 'opacity-35'
                        }`}
                        aria-hidden="true"
                      />
                      <p className="mt-1.5 text-xs font-semibold">{st.label}</p>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-2">
              <div className="space-y-1 text-sm">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>{order.zoneName}</span>
                </p>
                <p className="font-semibold text-[var(--ink-primary)]">
                  {order.municipality}, {order.department}
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {order.addressLine}
                </p>
              </div>
              <div className="space-y-1 text-sm">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  <span>Entrega y pago</span>
                </p>
                <p className="font-semibold text-[var(--ink-primary)]">
                  Tiempo estimado: {order.etaLabel}
                </p>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod as PaymentMethod] ??
                    order.paymentMethod}{' '}
                  · {order.paymentStatus === 'PAID' ? 'Pago confirmado' : 'Por coordinar'}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                Detalle de cafés
              </h3>
              <ul className="mt-2 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)]">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3.5 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[var(--ink-primary)]">
                        {item.quantity} × {item.name}
                      </p>
                      <span className="mt-1 inline-block rounded-lg bg-[var(--bg-ice)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-deep)]">
                        {item.optionLabel}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-[var(--ink-primary)]">
                      {formatUSD(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <dt>Subtotal</dt>
                  <dd className="font-mono">{formatUSD(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <dt>Envío ({order.zoneName})</dt>
                  <dd className="font-mono">
                    {order.freeShippingApplied
                      ? 'Gratis ($0.00)'
                      : formatUSD(order.shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--ink-primary)]">
                  <dt>Total</dt>
                  <dd className="font-mono text-[var(--brand-primary)]">
                    {formatUSD(order.finalTotal ?? order.total)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-2">
              <a
                href={`${BRAND_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  `Hola 1011 café, consulto por mi orden ${order.code}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ice)] px-4 text-sm font-semibold text-[var(--brand-deep)] hover:bg-[var(--bg-ice-badge)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Escribir por WhatsApp sobre esta orden</span>
              </a>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm font-medium text-[var(--ink-secondary)]">
          Cargando seguimiento...
        </div>
      }
    >
      <TrackingContent />
    </Suspense>
  );
}
