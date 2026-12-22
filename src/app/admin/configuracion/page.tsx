'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import type { AdminSettingsDTO, ShippingZoneDTO } from '@/lib/catalog';

interface ZoneEdit extends ShippingZoneDTO {
  priceInput: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettingsDTO | null>(null);
  const [zones, setZones] = useState<ZoneEdit[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al cargar ajustes.');
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.zones)) {
          setZones(
            (data.zones as ShippingZoneDTO[]).map((z) => ({
              ...z,
              priceInput: z.price.toFixed(2),
            }))
          );
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Error al cargar.');
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedOk(false);
    setError(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...settings,
          freeShippingThreshold: Number(settings.freeShippingThreshold) || 0,
          zones: zones.map((z) => ({
            id: z.id,
            name: z.name,
            etaLabel: z.etaLabel,
            price: Math.max(0, Number(z.priceInput) || 0),
            isActive: z.isActive,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo guardar la configuración.');
      }
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.zones)) {
        setZones(
          (data.zones as ShippingZoneDTO[]).map((z) => ({
            ...z,
            priceInput: z.price.toFixed(2),
          }))
        );
      }
      setSavedOk(true);
      window.setTimeout(() => setSavedOk(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Zonas de Envío y Configuración"
      subtitle="Ajusta tarifas por zona, umbral de envío gratis, WhatsApp oficial y datos bancarios privados para transferencias."
    >
      {savedOk ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>Configuración guardada en Neon.</span>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
        >
          {error}
        </div>
      ) : null}

      {!settings ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-white p-12 text-sm text-[var(--ink-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Cargando configuración...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contact & Bank */}
          <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
            <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
              Contacto y Datos Bancarios (privados para mensajes de confirmación)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="set-name" className="mb-1 block text-xs font-semibold">
                  Nombre de la marca
                </label>
                <input
                  id="set-name"
                  type="text"
                  required
                  value={settings.businessName}
                  onChange={(e) =>
                    setSettings({ ...settings, businessName: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="set-wa" className="mb-1 block text-xs font-semibold">
                  WhatsApp oficial (ej. 50376160640)
                </label>
                <input
                  id="set-wa"
                  type="text"
                  required
                  value={settings.whatsappPhone}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappPhone: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 font-mono text-sm"
                />
              </div>

              <div>
                <label htmlFor="set-bank" className="mb-1 block text-xs font-semibold">
                  Banco
                </label>
                <input
                  id="set-bank"
                  type="text"
                  required
                  value={settings.bankName}
                  onChange={(e) =>
                    setSettings({ ...settings, bankName: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="set-btype" className="mb-1 block text-xs font-semibold">
                  Tipo de cuenta
                </label>
                <input
                  id="set-btype"
                  type="text"
                  required
                  value={settings.bankAccountType}
                  onChange={(e) =>
                    setSettings({ ...settings, bankAccountType: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="set-bnum" className="mb-1 block text-xs font-semibold">
                  Número de cuenta
                </label>
                <input
                  id="set-bnum"
                  type="text"
                  required
                  value={settings.bankAccountNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, bankAccountNumber: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 font-mono text-sm"
                />
              </div>

              <div>
                <label htmlFor="set-bholder" className="mb-1 block text-xs font-semibold">
                  Titular de la cuenta
                </label>
                <input
                  id="set-bholder"
                  type="text"
                  required
                  value={settings.bankAccountHolder}
                  onChange={(e) =>
                    setSettings({ ...settings, bankAccountHolder: e.target.value })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Shipping Zones & Free Threshold */}
          <section className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                  Tarifas de envío por zona
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Actualiza los precios por zona y el monto mínimo para envío gratis.
                </p>
              </div>
              <div className="w-full sm:w-64">
                <label
                  htmlFor="set-threshold"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
                >
                  Envío gratis desde ($)
                </label>
                <input
                  id="set-threshold"
                  type="number"
                  step="0.5"
                  min="0"
                  value={settings.freeShippingThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeShippingThreshold: Number(e.target.value),
                    })
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3.5 font-mono text-base font-semibold"
                />
              </div>
            </div>

            <div className="space-y-3">
              {zones.map((zone, idx) => (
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
                        setZones((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, etaLabel: val } : item
                          )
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
                      Tarifa ($)
                    </label>
                    <input
                      id={`price-${zone.id}`}
                      type="number"
                      step="0.25"
                      min="0"
                      value={zone.priceInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setZones((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, priceInput: val } : item
                          )
                        );
                      }}
                      className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 font-mono text-sm font-semibold"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Guardar toda la configuración</span>
            </button>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
