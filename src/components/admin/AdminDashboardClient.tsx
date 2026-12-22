'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  Save,
  Search,
  Settings2,
  Truck,
} from 'lucide-react';
import { Logo1011 } from '@/components/BrandLogo';
import CountUp from '@/components/reactbits/CountUp';
import {
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  type Order,
  type OrderStats,
  type OrderStatus,
  type PaymentStatus,
  type ShippingConfig,
} from '@/lib/catalog';

interface AdminDashboardClientProps {
  initialOrders: Order[];
  initialStats: OrderStats;
  initialShippingConfig: ShippingConfig;
}

const STATUS_FILTERS: Array<{ id: 'todos' | OrderStatus; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'confirmado', label: 'Confirmados' },
  { id: 'preparando', label: 'En preparación' },
  { id: 'enviado', label: 'En camino' },
  { id: 'entregado', label: 'Entregados' },
  { id: 'cancelado', label: 'Cancelados' },
];

const WORKFLOW_STATUSES: OrderStatus[] = [
  'pendiente',
  'confirmado',
  'preparando',
  'enviado',
  'entregado',
  'cancelado',
];

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-SV', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboardClient({
  initialOrders,
  initialStats,
  initialShippingConfig,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'shipping'>('orders');
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [stats, setStats] = useState<OrderStats>(initialStats);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(
    initialOrders[0]?.id ?? null
  );

  const [statusFilter, setStatusFilter] = useState<'todos' | OrderStatus>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [thresholdInput, setThresholdInput] = useState<string>(
    String(initialShippingConfig.freeShippingThreshold)
  );
  const [zoneEdits, setZoneEdits] = useState(
    initialShippingConfig.zones.map((z) => ({
      ...z,
      priceInput: z.price.toFixed(2),
    }))
  );
  const [savingShipping, setSavingShipping] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'todos' && o.status !== statusFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.department.toLowerCase().includes(q) ||
        o.municipality.toLowerCase().includes(q) ||
        o.zoneName.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const selectedOrder = useMemo(
    () =>
      filteredOrders.find((o) => o.id === selectedOrderId) ??
      filteredOrders[0] ??
      null,
    [filteredOrders, selectedOrderId]
  );

  const showNotice = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner(null), 3000);
  };

  const refreshData = async () => {
    setRefreshing(true);
    try {
      const [ordersRes, shipRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/shipping'),
      ]);
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders ?? []);
        setStats(data.stats ?? initialStats);
      }
      if (shipRes.ok) {
        const shipData = (await shipRes.json()) as ShippingConfig;
        setThresholdInput(String(shipData.freeShippingThreshold));
        setZoneEdits(
          shipData.zones.map((z) => ({ ...z, priceInput: z.price.toFixed(2) }))
        );
      }
      showNotice('Datos actualizados.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleUpdateOrder = async (
    orderId: number,
    payload: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return;
      const { order: updated } = (await res.json()) as { order: Order };
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));

      const listRes = await fetch('/api/orders');
      if (listRes.ok) {
        const listData = await listRes.json();
        setOrders(listData.orders ?? []);
        setStats(listData.stats ?? stats);
      }
      showNotice(`Orden ${updated.orderCode} actualizada.`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingShipping(true);
    try {
      const thresholdNum = Math.max(0, Number(thresholdInput) || 0);
      const res = await fetch('/api/shipping', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freeShippingThreshold: thresholdNum,
          zones: zoneEdits.map((z) => ({
            id: z.id,
            name: z.name,
            etaLabel: z.etaLabel,
            price: Math.max(0, Number(z.priceInput) || 0),
          })),
        }),
      });
      if (res.ok) {
        const updated = (await res.json()) as ShippingConfig;
        setThresholdInput(String(updated.freeShippingThreshold));
        setZoneEdits(
          updated.zones.map((z) => ({ ...z, priceInput: z.price.toFixed(2) }))
        );
        showNotice('Tarifas de envío guardadas correctamente.');
      }
    } finally {
      setSavingShipping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Tienda</span>
            </Link>
            <div className="flex items-center gap-3">
              <Logo1011 compact />
              <span className="hidden rounded-lg bg-[var(--bg-ice)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-deep)] md:inline-block">
                Panel Administrativo
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={refreshData}
            disabled={refreshing}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Actualizar</span>
          </button>
        </div>
      </header>

      {/* Non-CLS Floating Toast Feedback */}
      {feedbackBanner ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{feedbackBanner}</span>
        </div>
      ) : null}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
            Pedidos y zonas de envío
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Gestiona órdenes recibidas, confirma pagos y ajusta las tarifas de entrega para El Salvador.
          </p>
        </div>

        {/* KPI Summary Row */}
        <section aria-label="Resumen de pedidos" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                Pedidos totales
              </span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-[var(--ink-primary)]">
              <CountUp to={stats.totalOrders} duration={0.6} />
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                Por confirmar
              </span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-[var(--ink-primary)]">
              <CountUp to={stats.pendingOrders} duration={0.6} />
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                En tueste / ruta
              </span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <Truck className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-[var(--ink-primary)]">
              <CountUp to={stats.activeOrders} duration={0.6} />
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                Ventas activas
              </span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <DollarSign className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-[var(--brand-primary)]">
              $<CountUp to={stats.totalRevenue} decimals={2} duration={0.7} />
            </p>
          </div>
        </section>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Secciones del panel administrativo"
          className="mt-8 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4"
        >
          <button
            id="admin-tab-orders"
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => setActiveTab('orders')}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              activeTab === 'orders'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'border border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:text-[var(--brand-primary)]'
            }`}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>Pedidos recibidos ({orders.length})</span>
          </button>

          <button
            id="admin-tab-shipping"
            type="button"
            role="tab"
            aria-selected={activeTab === 'shipping'}
            onClick={() => setActiveTab('shipping')}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              activeTab === 'shipping'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'border border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:text-[var(--brand-primary)]'
            }`}
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            <span>Tarifas de envío por zona</span>
          </button>
        </div>

        {activeTab === 'orders' ? (
          <div className="mt-6 space-y-6">
            {/* Search & Status Filters */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por código, cliente, teléfono o zona..."
                  aria-label="Buscar pedidos"
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white pl-10 pr-4 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
                {STATUS_FILTERS.map((f) => {
                  const active = statusFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(f.id)}
                      className={`min-h-11 cursor-pointer rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'border border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-12 text-center">
                <Package className="mx-auto h-10 w-10 text-[var(--brand-steel)]" aria-hidden="true" />
                <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                  No hay pedidos que coincidan
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Cuando los clientes realicen un pedido desde la tienda, aparecerá aquí al instante con su dirección, zona y molienda.
                </p>
                <Link
                  href="/"
                  className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
                >
                  Ir a la tienda para probar un pedido
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column: Orders List */}
                <div className="space-y-3 lg:col-span-7">
                  {filteredOrders.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    const meta = ORDER_STATUS_META[order.status];
                    const itemUnits = order.items.reduce((s, it) => s + it.quantity, 0);

                    return (
                      <button
                        key={order.id}
                        type="button"
                        aria-current={isSelected ? 'true' : undefined}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                          isSelected
                            ? 'border-[var(--brand-primary)] bg-white ring-2 ring-[var(--brand-primary)]/20 shadow-sm'
                            : 'border-[var(--border-subtle)] bg-white hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-[var(--brand-primary)]">
                              {order.orderCode}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                            >
                              {meta.label}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                order.paymentStatus === 'pagado'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-[var(--bg-ice)] text-[var(--brand-deep)]'
                              }`}
                            >
                              {order.paymentStatus === 'pagado' ? 'Pagado' : 'Por coordinar'}
                            </span>
                          </div>
                          <span className="font-mono text-lg font-bold text-[var(--ink-primary)]">
                            ${order.total.toFixed(2)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div>
                            <p className="text-base font-semibold text-[var(--ink-primary)]">
                              {order.customerName}
                            </p>
                            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                              {order.zoneName} · {order.municipality}, {order.department}
                            </p>
                          </div>
                          <div className="text-xs text-[var(--ink-secondary)] sm:text-right">
                            <p className="font-semibold text-[var(--ink-primary)]">
                              {itemUnits} {itemUnits === 1 ? 'artículo' : 'artículos'}
                            </p>
                            <p>{formatDate(order.createdAt)}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Selected Order Inspector */}
                {selectedOrder ? (
                  <aside className="lg:col-span-5">
                    <div className="sticky top-24 space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm sm:p-6 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
                      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                        <div>
                          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                            Orden {selectedOrder.orderCode}
                          </p>
                          <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                            {selectedOrder.customerName}
                          </h2>
                          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                            Recibido: {formatDate(selectedOrder.createdAt)}
                          </p>
                        </div>
                        <span className="font-mono text-2xl font-bold text-[var(--brand-primary)]">
                          ${selectedOrder.total.toFixed(2)}
                        </span>
                      </div>

                      {/* Status Controls */}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                          Estado del pedido
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {WORKFLOW_STATUSES.map((st) => {
                            const active = selectedOrder.status === st;
                            const stMeta = ORDER_STATUS_META[st];
                            return (
                              <button
                                key={st}
                                type="button"
                                aria-pressed={active}
                                disabled={updatingId === selectedOrder.id}
                                onClick={() =>
                                  handleUpdateOrder(selectedOrder.id, { status: st })
                                }
                                className={`min-h-11 cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                                  active
                                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                                    : `${stMeta.bg} ${stMeta.text} ${stMeta.border} hover:opacity-85`
                                }`}
                              >
                                {stMeta.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Consolidated Customer, Payment, Delivery & CCF Sheet */}
                      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                        {/* Payment */}
                        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                          <div>
                            <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                              Pago ({PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod]})
                            </p>
                            <p className="text-sm font-semibold text-[var(--ink-primary)]">
                              {selectedOrder.paymentStatus === 'pagado'
                                ? 'Confirmado como pagado'
                                : 'Pendiente de coordinar'}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={updatingId === selectedOrder.id}
                            onClick={() =>
                              handleUpdateOrder(selectedOrder.id, {
                                paymentStatus:
                                  selectedOrder.paymentStatus === 'pagado'
                                    ? 'por_coordinar'
                                    : 'pagado',
                              })
                            }
                            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                              selectedOrder.paymentStatus === 'pagado'
                                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                                : 'bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {selectedOrder.paymentStatus === 'pagado'
                                ? 'Marcar por coordinar'
                                : 'Marcar pagado'}
                            </span>
                          </button>
                        </div>

                        {/* Customer */}
                        <div className="space-y-1 p-4 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--ink-primary)]">
                              Tel: {selectedOrder.customerPhone}
                            </span>
                            <a
                              href={`https://wa.me/503${selectedOrder.customerPhone.replace(/\D/g, '').replace(/^503/, '')}?text=${encodeURIComponent(
                                `Hola ${selectedOrder.customerName}, te escribimos de 1011 café respecto a tu orden ${selectedOrder.orderCode} por $${selectedOrder.total.toFixed(2)}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--bg-ice)] px-3 text-xs font-semibold text-[var(--brand-deep)] hover:bg-[var(--bg-ice-badge)]"
                            >
                              <MessageCircle className="h-4 w-4" aria-hidden="true" />
                              <span>WhatsApp cliente</span>
                            </a>
                          </div>
                          {selectedOrder.customerEmail ? (
                            <p className="text-xs text-[var(--ink-secondary)]">
                              Correo: {selectedOrder.customerEmail}
                            </p>
                          ) : null}
                        </div>

                        {/* Delivery */}
                        <div className="space-y-1.5 p-4 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                              <MapPin className="h-4 w-4" aria-hidden="true" />
                              <span>{selectedOrder.zoneName}</span>
                            </span>
                            <span className="rounded-lg bg-[var(--bg-ice)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--brand-deep)]">
                              {selectedOrder.etaLabel}
                            </span>
                          </div>
                          <p className="font-semibold text-[var(--ink-primary)]">
                            {selectedOrder.municipality}, {selectedOrder.department}
                          </p>
                          <p className="leading-relaxed text-[var(--ink-secondary)]">
                            {selectedOrder.addressLine}
                          </p>
                          {selectedOrder.referenceNote ? (
                            <p className="text-xs text-[var(--ink-secondary)]">
                              Ref: {selectedOrder.referenceNote}
                            </p>
                          ) : null}
                        </div>

                        {/* CCF / Notes */}
                        {selectedOrder.requiresCcf || selectedOrder.notes ? (
                          <div className="space-y-1.5 p-4 text-xs">
                            {selectedOrder.requiresCcf ? (
                              <p className="flex items-center gap-1.5 font-semibold text-[var(--brand-deep)]">
                                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>
                                  CCF: {selectedOrder.ccfTaxName} · {selectedOrder.ccfNitNrc}
                                </span>
                              </p>
                            ) : null}
                            {selectedOrder.notes ? (
                              <p className="leading-relaxed text-[var(--ink-secondary)]">
                                Nota: {selectedOrder.notes}
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>

                      {/* Roaster Preparation Items */}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                          Detalle para tueste y empaque
                        </p>
                        <ul className="mt-2 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)]">
                          {selectedOrder.items.map((item, idx) => (
                            <li
                              key={`${item.productId}-${idx}`}
                              className="flex items-start justify-between gap-3 p-3.5 text-sm"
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
                                ${item.lineTotal.toFixed(2)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <dl className="mt-3 space-y-1 text-sm">
                          <div className="flex justify-between text-[var(--ink-secondary)]">
                            <dt>Subtotal</dt>
                            <dd className="font-mono">${selectedOrder.subtotal.toFixed(2)}</dd>
                          </div>
                          <div className="flex justify-between text-[var(--ink-secondary)]">
                            <dt>Envío ({selectedOrder.zoneName})</dt>
                            <dd className="font-mono">
                              {selectedOrder.freeShippingApplied
                                ? 'Gratis ($0.00)'
                                : `$${selectedOrder.shippingCost.toFixed(2)}`}
                            </dd>
                          </div>
                          <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--ink-primary)]">
                            <dt>Total</dt>
                            <dd className="font-mono text-[var(--brand-primary)]">
                              ${selectedOrder.total.toFixed(2)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </aside>
                ) : null}
              </div>
            )}
          </div>
        ) : (
          /* Tab 2: Shipping Zone & Free Shipping Configuration */
          <form
            onSubmit={handleSaveShipping}
            className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                  Tarifas por zona y umbral de envío gratis
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Los cambios se reflejan inmediatamente en el catálogo y en el cálculo de envío del cliente.
                </p>
              </div>
              <div className="w-full sm:w-64">
                <label
                  htmlFor="free-threshold"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
                >
                  Envío gratis a partir de ($)
                </label>
                <input
                  id="free-threshold"
                  type="number"
                  step="0.5"
                  min="0"
                  value={thresholdInput}
                  onChange={(e) => setThresholdInput(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 font-mono text-base font-semibold text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {zoneEdits.map((zone, idx) => (
                <div
                  key={zone.id}
                  className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 md:grid-cols-12"
                >
                  <div className="md:col-span-6">
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {zone.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {zone.description}
                    </p>
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor={`eta-${zone.id}`}
                      className="block text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      Tiempo estimado
                    </label>
                    <input
                      id={`eta-${zone.id}`}
                      type="text"
                      value={zone.etaLabel}
                      onChange={(e) => {
                        const val = e.target.value;
                        setZoneEdits((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, etaLabel: val } : item))
                        );
                      }}
                      className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 font-mono text-sm"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor={`price-${zone.id}`}
                      className="block text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      Tarifa de envío ($)
                    </label>
                    <input
                      id={`price-${zone.id}`}
                      type="number"
                      step="0.25"
                      min="0"
                      value={zone.priceInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setZoneEdits((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, priceInput: val } : item))
                        );
                      }}
                      className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 font-mono text-sm font-semibold"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={savingShipping}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savingShipping ? 'Guardando...' : 'Guardar tarifas de envío'}</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
