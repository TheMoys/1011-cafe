'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
  Truck,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import CountUp from '@/components/reactbits/CountUp';
import {
  formatUSD,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  type OrderDTO,
  type OrderStats,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from '@/lib/catalog';

const STATUS_FILTERS: Array<{ id: 'ALL' | OrderStatus; label: string }> = [
  { id: 'ALL', label: 'Todos' },
  { id: 'PENDING', label: 'Pendientes' },
  { id: 'ACCEPTED', label: 'Confirmados' },
  { id: 'IN_PREPARATION', label: 'En preparación' },
  { id: 'OUT_FOR_DELIVERY', label: 'En camino' },
  { id: 'DELIVERED', label: 'Entregados' },
  { id: 'REJECTED', label: 'Rechazados' },
];

const WORKFLOW_STATUSES: OrderStatus[] = [
  'PENDING',
  'ACCEPTED',
  'IN_PREPARATION',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'REJECTED',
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    pendingOrders: 0,
    activeOrders: 0,
    deliveredOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Per-order editable fields
  const [finalTotalInput, setFinalTotalInput] = useState('');
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [customerWhatsappUrl, setCustomerWhatsappUrl] = useState<string | null>(
    null
  );

  const showNotice = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner(null), 3200);
  };

  const syncDraftsFromOrder = useCallback((order: OrderDTO | null) => {
    if (!order) return;
    setFinalTotalInput(
      order.finalTotal !== null ? String(order.finalTotal) : ''
    );
    setAdminNotesInput(order.adminNotes ?? '');
    setRejectionReasonInput(order.rejectionReason ?? '');
    setCustomerWhatsappUrl(null);
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al cargar pedidos.');
      }
      const list = (data.orders ?? []) as OrderDTO[];
      setOrders(list);
      if (data.stats) setStats(data.stats);
      const target = list.find((o) => o.id === selectedOrderId) ?? list[0] ?? null;
      if (target) {
        setSelectedOrderId(target.id);
        syncDraftsFromOrder(target);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [selectedOrderId, syncDraftsFromOrder]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/orders')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al cargar pedidos.');
        if (!active) return;
        const list = (data.orders ?? []) as OrderDTO[];
        setOrders(list);
        if (data.stats) setStats(data.stats);
        if (list[0]) {
          setSelectedOrderId(list[0].id);
          syncDraftsFromOrder(list[0]);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Error inesperado.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [syncDraftsFromOrder]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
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

  const handleUpdateOrder = async (
    orderId: string,
    payload: {
      status?: OrderStatus;
      paymentStatus?: PaymentStatus;
      finalTotal?: number | null;
      adminNotes?: string | null;
      rejectionReason?: string | null;
    }
  ) => {
    if (payload.status === 'REJECTED' && !rejectionReasonInput.trim()) {
      setErrorMsg('Escribe el motivo del rechazo antes de marcar como rechazado.');
      return;
    }

    setUpdatingId(orderId);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          ...(payload.status === 'REJECTED' && {
            rejectionReason: rejectionReasonInput.trim(),
          }),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al actualizar pedido.');
      }
      if (data.customerWhatsappUrl) {
        setCustomerWhatsappUrl(data.customerWhatsappUrl);
      }
      await loadOrders();
      showNotice(`Orden ${data.order.code} actualizada.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al actualizar.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminShell
      title="Pedidos recibidos"
      subtitle="Administra confirmaciones, coordinación de transferencias, notas internas y seguimiento por zona."
      actions={
        <button
          type="button"
          onClick={() => void loadOrders()}
          disabled={loading}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Actualizar</span>
        </button>
      }
    >
      {feedbackBanner ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{feedbackBanner}</span>
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* KPIs */}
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

      {/* Filters */}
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
            No hay pedidos en esta vista
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Los pedidos nuevos enviados desde la tienda pública aparecerán aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Orders List */}
          <div className="space-y-3 lg:col-span-7">
            {filteredOrders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              const meta =
                ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.PENDING;
              const itemUnits = order.items.reduce((s, it) => s + it.quantity, 0);
              const effectiveTotal = order.finalTotal ?? order.total;

              return (
                <button
                  key={order.id}
                  type="button"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => {
                    setSelectedOrderId(order.id);
                    syncDraftsFromOrder(order);
                  }}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-white ring-2 ring-[var(--brand-primary)]/20 shadow-sm'
                      : 'border-[var(--border-subtle)] bg-white hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[var(--brand-primary)]">
                        {order.code}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        {meta.label}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          order.paymentStatus === 'PAID'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-[var(--bg-ice)] text-[var(--brand-deep)]'
                        }`}
                      >
                        {order.paymentStatus === 'PAID' ? 'Pagado' : 'Por coordinar'}
                      </span>
                    </div>
                    <span className="font-mono text-lg font-bold text-[var(--ink-primary)]">
                      {formatUSD(effectiveTotal)}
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

          {/* Inspector */}
          {selectedOrder ? (
            <aside className="lg:col-span-5">
              <div className="sticky top-6 space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm sm:p-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
                <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                      Orden {selectedOrder.code}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                      {selectedOrder.customerName}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      Recibido: {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                  <span className="font-mono text-2xl font-bold text-[var(--brand-primary)]">
                    {formatUSD(selectedOrder.finalTotal ?? selectedOrder.total)}
                  </span>
                </div>

                {/* Status Workflow */}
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
                            void handleUpdateOrder(selectedOrder.id, { status: st })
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

                {/* Consolidated Sheet */}
                <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  {/* Payment */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                        Pago (
                        {PAYMENT_METHOD_LABELS[
                          selectedOrder.paymentMethod as PaymentMethod
                        ] ?? selectedOrder.paymentMethod}
                        )
                      </p>
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {selectedOrder.paymentStatus === 'PAID'
                          ? 'Confirmado como pagado'
                          : 'Pendiente de coordinar'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={updatingId === selectedOrder.id}
                      onClick={() =>
                        void handleUpdateOrder(selectedOrder.id, {
                          paymentStatus:
                            selectedOrder.paymentStatus === 'PAID'
                              ? 'PENDING'
                              : 'PAID',
                        })
                      }
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                        selectedOrder.paymentStatus === 'PAID'
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                          : 'bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {selectedOrder.paymentStatus === 'PAID'
                          ? 'Marcar pendiente'
                          : 'Marcar pagado'}
                      </span>
                    </button>
                  </div>

                  {/* Contact + Smart WhatsApp */}
                  <div className="space-y-2 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        Tel: {selectedOrder.customerPhone}
                      </span>
                      <a
                        href={
                          customerWhatsappUrl ||
                          `https://wa.me/503${selectedOrder.customerPhone
                            .replace(/\D/g, '')
                            .replace(/^503/, '')}?text=${encodeURIComponent(
                            `Hola ${selectedOrder.customerName}, te escribimos de 1011 café respecto a tu orden ${selectedOrder.code} por ${formatUSD(
                              selectedOrder.finalTotal ?? selectedOrder.total
                            )}.`
                          )}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--bg-ice)] px-3 text-xs font-semibold text-[var(--brand-deep)] hover:bg-[var(--bg-ice-badge)]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {customerWhatsappUrl
                            ? 'Enviar actualización WhatsApp'
                            : 'WhatsApp cliente'}
                        </span>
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

                  {/* CCF & Customer Notes */}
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
                          Nota cliente: {selectedOrder.notes}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {/* Items */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Detalle para tueste y empaque
                  </p>
                  <ul className="mt-2 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)]">
                    {selectedOrder.items.map((item) => (
                      <li
                        key={item.id}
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
                          {formatUSD(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-3 space-y-1 text-sm">
                    <div className="flex justify-between text-[var(--ink-secondary)]">
                      <dt>Subtotal</dt>
                      <dd className="font-mono">{formatUSD(selectedOrder.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between text-[var(--ink-secondary)]">
                      <dt>Envío ({selectedOrder.zoneName})</dt>
                      <dd className="font-mono">
                        {selectedOrder.freeShippingApplied
                          ? 'Gratis ($0.00)'
                          : formatUSD(selectedOrder.shippingFee)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--ink-primary)]">
                      <dt>Total</dt>
                      <dd className="font-mono text-[var(--brand-primary)]">
                        {formatUSD(selectedOrder.finalTotal ?? selectedOrder.total)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Admin Notes, Final Total & Rejection Reason */}
                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="final-total"
                        className="block text-xs font-semibold text-[var(--ink-primary)]"
                      >
                        Ajustar total final ($)
                      </label>
                      <input
                        id="final-total"
                        type="number"
                        step="0.25"
                        min="0"
                        placeholder={selectedOrder.total.toFixed(2)}
                        value={finalTotalInput}
                        onChange={(e) => setFinalTotalInput(e.target.value)}
                        className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reject-reason"
                        className="block text-xs font-semibold text-[var(--ink-primary)]"
                      >
                        Motivo rechazo (si aplica)
                      </label>
                      <input
                        id="reject-reason"
                        type="text"
                        value={rejectionReasonInput}
                        onChange={(e) => setRejectionReasonInput(e.target.value)}
                        placeholder="Ej. Lote agotado"
                        className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-notes"
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      Notas internas del tostador
                    </label>
                    <input
                      id="admin-notes"
                      type="text"
                      value={adminNotesInput}
                      onChange={(e) => setAdminNotesInput(e.target.value)}
                      placeholder="Ej. Tostar mañana 8 AM, enviar con mensajero"
                      className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={updatingId === selectedOrder.id}
                    onClick={() =>
                      void handleUpdateOrder(selectedOrder.id, {
                        finalTotal: finalTotalInput.trim()
                          ? Number(finalTotalInput)
                          : null,
                        adminNotes: adminNotesInput.trim() || null,
                        rejectionReason: rejectionReasonInput.trim() || null,
                      })
                    }
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ice)] text-xs font-semibold text-[var(--brand-deep)] hover:bg-[var(--bg-ice-badge)] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Guardar notas y ajuste de total</span>
                  </button>
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      )}
    </AdminShell>
  );
}
