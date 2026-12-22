'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import ClickSpark from '@/components/reactbits/ClickSpark';
import CountUp from '@/components/reactbits/CountUp';
import {
  EL_SALVADOR_DEPARTMENTS,
  PAYMENT_METHOD_LABELS,
  type OrderDTO,
  type PaymentMethod,
  type PublicSettingsDTO,
  type ShippingZoneDTO,
} from '@/lib/catalog';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  subtitle: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  zones: ShippingZoneDTO[];
  settings: PublicSettingsDTO;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartCheckoutDrawer({
  open,
  onClose,
  items,
  zones,
  settings,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [zoneId, setZoneId] = useState<string>(zones[0]?.id ?? 'amss');
  const [department, setDepartment] = useState<string>(
    zones[0]?.departments[0] ?? 'San Salvador'
  );
  const [municipality, setMunicipality] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [referenceNote, setReferenceNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TRANSFER');
  const [requiresCcf, setRequiresCcf] = useState(false);
  const [ccfTaxName, setCcfTaxName] = useState('');
  const [ccfNitNrc, setCcfNitNrc] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDTO | null>(null);
  const [confirmedWhatsappUrl, setConfirmedWhatsappUrl] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);

  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === zoneId) ?? zones[0],
    [zones, zoneId]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 100
      ) / 100,
    [items]
  );

  const threshold = settings.freeShippingThreshold;
  const freeShippingApplied = subtotal >= threshold && subtotal > 0;
  const remainingForFree = Math.max(0, Math.round((threshold - subtotal) * 100) / 100);
  const progressPct = Math.min(100, Math.round((subtotal / Math.max(1, threshold)) * 100));
  const shippingCost =
    items.length === 0 || freeShippingApplied ? 0 : selectedZone?.price ?? 0;
  const total = Math.round((subtotal + shippingCost) * 100) / 100;

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
      setConfirmedWhatsappUrl('');
    }
    setErrorMsg(null);
    onClose();
  };

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }
      if (e.key === 'Tab' && drawerPanelRef.current) {
        const focusables = drawerPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleZoneSelect = (nextZoneId: string) => {
    setZoneId(nextZoneId);
    const zoneObj = zones.find((z) => z.id === nextZoneId);
    if (zoneObj && zoneObj.departments.length > 0 && !zoneObj.departments.includes(department)) {
      setDepartment(zoneObj.departments[0]);
    }
  };

  const handleDepartmentChange = (nextDept: string) => {
    setDepartment(nextDept);
    if (selectedZone && selectedZone.departments.includes(nextDept)) {
      return;
    }
    const matchingZone = zones.find((z) => z.departments.includes(nextDept));
    if (matchingZone) {
      setZoneId(matchingZone.id);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg('Agrega al menos un café antes de confirmar.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          zoneId,
          department,
          municipality,
          addressLine,
          referenceNote,
          paymentMethod,
          requiresCcf,
          ccfTaxName,
          ccfNitNrc,
          notes,
          items: items.map((item) => ({
            productId: item.productId,
            optionLabel: item.optionLabel,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo registrar el pedido.');
      }

      setConfirmedOrder(data.order as OrderDTO);
      setConfirmedWhatsappUrl(data.whatsappUrl || '');
      setStep('confirmed');
      onClearCart();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error inesperado al enviar el pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141A1F]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-heading"
    >
      <div className="fixed inset-0" onClick={handleClose} aria-hidden="true" />

      <div
        ref={drawerPanelRef}
        className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            {step === 'checkout' ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep('cart');
                }}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-ice)]"
                aria-label="Volver al resumen del pedido"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div>
              <h2 id="drawer-heading" className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
                {step === 'cart'
                  ? 'Tu pedido'
                  : step === 'checkout'
                  ? 'Dirección y zona de envío'
                  : '¡Pedido confirmado!'}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {step === 'cart'
                  ? 'Revisa tus cafés y avanza para calcular el envío'
                  : step === 'checkout'
                  ? 'Completa tus datos de entrega para El Salvador'
                  : 'Puedes dar seguimiento en línea con tu código'}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleClose}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-input)] bg-white text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            aria-label="Cerrar panel de pedido"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free-Shipping Progress Bar (only in cart step) */}
        {step === 'cart' ? (
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-ice-soft)] px-5 py-3 sm:px-6">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[var(--brand-deep)]">
                <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                {freeShippingApplied ? (
                  <span>¡Envío gratis aplicado a tu orden!</span>
                ) : (
                  <span>
                    Te faltan <span className="font-mono">${remainingForFree.toFixed(2)}</span> para envío gratis (desde ${threshold.toFixed(0)})
                  </span>
                )}
              </span>
              <span className="font-mono text-[var(--brand-primary)]">{progressPct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 'cart' ? (
            items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-ice)] text-[var(--brand-primary)]">
                  <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold text-[var(--ink-primary)]">
                  Aún no has agregado café
                </h3>
                <p className="mt-1 max-w-xs text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Explora nuestros lotes de Pacamara, Bourbon Rojo, Geisha o cajas de drip para comenzar tu orden.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
                >
                  Ver catálogo
                </button>
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-white p-3.5"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-ice-soft)]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-serif text-base font-semibold text-[var(--ink-primary)]">
                            {item.name}
                          </p>
                          <p className="text-xs font-medium text-[var(--brand-deep)]">
                            {item.optionLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--ink-secondary)] transition-colors hover:bg-rose-50 hover:text-rose-700"
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-canvas)]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-l-xl text-[var(--ink-primary)] hover:bg-[var(--bg-ice)]"
                            aria-label={`Reducir cantidad de ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center font-mono text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-xl text-[var(--ink-primary)] hover:bg-[var(--bg-ice)]"
                            aria-label={`Aumentar cantidad de ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-bold text-[var(--ink-primary)]">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : null}

          {step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-5">
              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
                >
                  {errorMsg}
                </div>
              ) : null}

              {/* Zone Selector */}
              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  1. Selecciona tu zona de envío *
                </legend>
                <div className="mt-2 space-y-2">
                  {zones.map((z) => {
                    const selected = z.id === zoneId;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => handleZoneSelect(z.id)}
                        aria-pressed={selected}
                        className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-[var(--brand-primary)] bg-[var(--bg-ice)] ring-1 ring-[var(--brand-primary)]'
                            : 'border-[var(--border-subtle)] bg-white hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--ink-primary)]">
                            {z.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {z.description}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="block font-mono text-sm font-bold text-[var(--brand-primary)]">
                            {freeShippingApplied ? '$0.00' : `$${z.price.toFixed(2)}`}
                          </span>
                          <span className="font-mono text-xs font-medium text-[var(--ink-secondary)]">
                            {z.etaLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Customer Contact */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="cust-name" className="block text-xs font-semibold text-[var(--ink-primary)]">
                    Nombre completo *
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Ana María López"
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="cust-phone" className="block text-xs font-semibold text-[var(--ink-primary)]">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ej. 7616-0640"
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cust-email" className="block text-xs font-semibold text-[var(--ink-primary)]">
                  Correo electrónico (opcional, para notificaciones)
                </label>
                <input
                  id="cust-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="tucorreo@ejemplo.com"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
                />
              </div>

              {/* Exact Delivery Address */}
              <div className="space-y-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Dirección exacta de entrega</span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="addr-dept" className="block text-xs font-semibold text-[var(--ink-primary)]">
                      Departamento *
                    </label>
                    <select
                      id="addr-dept"
                      required
                      value={department}
                      onChange={(e) => handleDepartmentChange(e.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm text-[var(--ink-primary)]"
                    >
                      {EL_SALVADOR_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="addr-muni" className="block text-xs font-semibold text-[var(--ink-primary)]">
                      Municipio / Distrito *
                    </label>
                    <input
                      id="addr-muni"
                      type="text"
                      required
                      value={municipality}
                      onChange={(e) => setMunicipality(e.target.value)}
                      placeholder="Ej. Antiguo Cuscatlán"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="addr-line" className="block text-xs font-semibold text-[var(--ink-primary)]">
                    Colonia, calle, pasaje y número de casa/edificio *
                  </label>
                  <textarea
                    id="addr-line"
                    rows={2}
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Ej. Col. Escalón, Calle El Mirador #412, Edificio Torre Blanca Apto 3B"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[var(--ink-primary)]"
                  />
                </div>

                <div>
                  <label htmlFor="addr-ref" className="block text-xs font-semibold text-[var(--ink-primary)]">
                    Punto de referencia (opcional)
                  </label>
                  <input
                    id="addr-ref"
                    type="text"
                    value={referenceNote}
                    onChange={(e) => setReferenceNote(e.target.value)}
                    placeholder="Ej. Frente a parqueo o portón azul"
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
                  />
                </div>
              </div>

              {/* Payment Preference */}
              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Forma de pago preferida (se coordina al confirmar)
                </legend>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        aria-pressed={active}
                        className={`min-h-11 cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'border-[var(--brand-primary)] bg-[var(--bg-ice)] text-[var(--brand-deep)] ring-1 ring-[var(--brand-primary)]'
                            : 'border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {PAYMENT_METHOD_LABELS[method]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="order-notes" className="block text-xs font-semibold text-[var(--ink-primary)]">
                  Notas del pedido (horario preferido, dedicatoria, etc.)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Opcional"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3.5 text-sm text-[var(--ink-primary)]"
                />
              </div>

              {/* CCF Toggle */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] p-4">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-[var(--ink-primary)]">
                  <input
                    type="checkbox"
                    checked={requiresCcf}
                    onChange={(e) => setRequiresCcf(e.target.checked)}
                    className="h-5 w-5 rounded border-[var(--border-input)] accent-[var(--brand-primary)]"
                  />
                  <span>Necesito Comprobante de Crédito Fiscal (CCF)</span>
                </label>

                {requiresCcf ? (
                  <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ccf-name" className="block text-xs font-semibold text-[var(--ink-primary)]">
                        Razón social / Nombre *
                      </label>
                      <input
                        id="ccf-name"
                        type="text"
                        required={requiresCcf}
                        value={ccfTaxName}
                        onChange={(e) => setCcfTaxName(e.target.value)}
                        className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="ccf-nit" className="block text-xs font-semibold text-[var(--ink-primary)]">
                        NIT / NRC *
                      </label>
                      <input
                        id="ccf-nit"
                        type="text"
                        required={requiresCcf}
                        value={ccfNitNrc}
                        onChange={(e) => setCcfNitNrc(e.target.value)}
                        className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </form>
          ) : null}

          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-5 py-2">
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
                <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
                  Orden registrada con éxito
                </p>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <span className="font-mono text-2xl font-bold text-[var(--ink-primary)]">
                    {confirmedOrder.code}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
                    aria-label="Copiar código de orden"
                  >
                    {copiedCode ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-emerald-900">
                  Gracias, <strong>{confirmedOrder.customerName}</strong>. Tiempo estimado para{' '}
                  <strong>{confirmedOrder.zoneName}</strong>:{' '}
                  <span className="font-mono font-semibold">{confirmedOrder.etaLabel}</span> desde la confirmación.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Resumen de entrega y pago
                </p>
                <dl className="mt-3 space-y-2">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Dirección</dt>
                    <dd className="text-right font-medium text-[var(--ink-primary)]">
                      {confirmedOrder.addressLine}, {confirmedOrder.municipality}, {confirmedOrder.department}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Pago</dt>
                    <dd className="font-semibold text-[var(--ink-primary)]">
                      {PAYMENT_METHOD_LABELS[confirmedOrder.paymentMethod]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                    <dd className="font-mono font-semibold">${confirmedOrder.subtotal.toFixed(2)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--ink-secondary)]">Envío ({confirmedOrder.zoneName})</dt>
                    <dd className="font-mono font-semibold">
                      {confirmedOrder.freeShippingApplied
                        ? 'Gratis ($0.00)'
                        : `$${confirmedOrder.shippingFee.toFixed(2)}`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 text-base">
                    <dt className="font-semibold text-[var(--ink-primary)]">Total</dt>
                    <dd className="font-mono font-bold text-[var(--brand-primary)]">
                      ${confirmedOrder.total.toFixed(2)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col gap-2.5">
                {confirmedWhatsappUrl ? (
                  <a
                    href={confirmedWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Enviar copia por WhatsApp a 1011 café</span>
                  </a>
                ) : null}

                <Link
                  href={`/seguimiento?code=${encodeURIComponent(confirmedOrder.code)}`}
                  onClick={handleClose}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ice)] px-4 text-sm font-semibold text-[var(--brand-deep)] hover:bg-[var(--bg-ice-badge)]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Ver seguimiento en línea</span>
                </Link>

                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ice)]"
                >
                  Seguir explorando el catálogo
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Sticky Footer Summary + CTA */}
        {step !== 'confirmed' && items.length > 0 ? (
          <div className="border-t border-[var(--border-subtle)] bg-white px-5 py-4 sm:px-6">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[var(--ink-secondary)]">
                <span>Subtotal productos</span>
                <span className="font-mono font-semibold text-[var(--ink-primary)]">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[var(--ink-secondary)]">
                <span>
                  {step === 'checkout' && selectedZone
                    ? `Envío (${selectedZone.name} · ${selectedZone.etaLabel})`
                    : 'Envío estimado (se calcula por zona)'}
                </span>
                <span className="font-mono font-semibold text-[var(--ink-primary)]">
                  {freeShippingApplied
                    ? 'Gratis ($0.00)'
                    : step === 'checkout'
                    ? `$${shippingCost.toFixed(2)}`
                    : `Desde $${(zones[0]?.price ?? 3).toFixed(2)}`}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--ink-primary)]">
                <span>{step === 'cart' ? 'Total estimado' : 'Total'}</span>
                <span className="font-mono text-xl text-[var(--brand-primary)]">
                  $<CountUp to={step === 'checkout' ? total : subtotal} decimals={2} duration={0.45} />
                </span>
              </div>
            </div>

            <div className="mt-4">
              {step === 'cart' ? (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] active:scale-[0.98]"
                >
                  <span>Ingresar dirección y calcular envío</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <ClickSpark
                  sparkColor={['#1E5577', '#588DAF', '#8CC0E4']}
                  sparkCount={10}
                  sparkRadius={22}
                  duration={420}
                  className="w-full"
                >
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting}
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? 'Registrando tu orden...'
                        : `Confirmar pedido · $${total.toFixed(2)}`}
                    </span>
                  </button>
                </ClickSpark>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
