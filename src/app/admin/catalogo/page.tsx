'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import {
  formatUSD,
  GRIND_OPTIONS,
  VARIETY_OPTIONS,
  type ProductCategory,
  type ProductDTO,
  type ProductOptionType,
} from '@/lib/catalog';

interface ProductDraft {
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  description: string;
  price: number;
  weightLabel: string;
  process: string;
  roastLevel: string;
  farm: string;
  producer: string;
  altitude: string;
  harvest: string;
  lotCode: string;
  origin: string;
  tastingNotesText: string;
  imageUrl: string;
  optionType: ProductOptionType;
  optionHeading: string;
  optionsText: string;
  featured: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

function emptyDraft(): ProductDraft {
  return {
    slug: '',
    name: '',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
    description: '',
    price: 13,
    weightLabel: '340 g',
    process: 'Lavado',
    roastLevel: 'Medio',
    farm: '',
    producer: '',
    altitude: '',
    harvest: '2026',
    lotCode: '',
    origin: 'El Salvador',
    tastingNotesText: 'Chocolate, Caramelo, Cítrico',
    imageUrl: '/images/products/pacamara-bag.jpg',
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    optionsText: GRIND_OPTIONS.join('\n'),
    featured: false,
    isAvailable: true,
    sortOrder: 10,
  };
}

export default function AdminCatalogPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStorage, setUploadStorage] = useState<'cloudinary' | 'local' | null>(
    null
  );

  const loadProducts = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al cargar catálogo.');
      }
      setProducts(data.products ?? []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/products')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al cargar catálogo.');
        if (active) setProducts(data.products ?? []);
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
  }, []);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3200);
  };

  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyDraft());
    setUploadStorage(null);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEdit = (p: ProductDTO) => {
    setEditingId(p.id);
    setDraft({
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      category: p.category,
      categoryLabel: p.categoryLabel,
      description: p.description,
      price: p.price,
      weightLabel: p.weightLabel,
      process: p.process ?? '',
      roastLevel: p.roastLevel ?? '',
      farm: p.farm ?? '',
      producer: p.producer ?? '',
      altitude: p.altitude ?? '',
      harvest: p.harvest ?? '',
      lotCode: p.lotCode ?? '',
      origin: p.origin,
      tastingNotesText: p.tastingNotes.join(', '),
      imageUrl: p.imageUrl,
      optionType: p.optionType,
      optionHeading: p.optionHeading,
      optionsText: p.options.join('\n'),
      featured: p.featured,
      isAvailable: p.isAvailable,
      sortOrder: p.sortOrder,
    });
    setUploadStorage(null);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleToggleAvailable = async (p: ProductDTO) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !p.isAvailable }),
    });
    if (res.ok) {
      const data = (await res.json()) as { product: ProductDTO };
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? data.product : item))
      );
      showToast(
        `${data.product.name} marcado como ${
          data.product.isAvailable ? 'disponible' : 'agotado'
        }.`
      );
    }
  };

  const handleDelete = async (p: ProductDTO) => {
    if (!confirm(`¿Eliminar "${p.name}" del catálogo?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      showToast(`${p.name} eliminado.`);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as {
        url?: string;
        storage?: 'cloudinary' | 'local';
        error?: string;
      };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Error al subir fotografía.');
      }
      setDraft((prev) => ({ ...prev, imageUrl: data.url! }));
      setUploadStorage(data.storage ?? 'local');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al subir foto.');
    } finally {
      setUploading(false);
    }
  };

  const handleOptionTypeChange = (nextType: ProductOptionType) => {
    setDraft((prev) => ({
      ...prev,
      optionType: nextType,
      optionHeading:
        nextType === 'grind'
          ? 'Nivel de molienda'
          : nextType === 'variety'
          ? 'Elige tu variedad'
          : 'Presentación',
      optionsText:
        nextType === 'grind'
          ? GRIND_OPTIONS.join('\n')
          : nextType === 'variety'
          ? VARIETY_OPTIONS.join('\n')
          : 'Presentación estándar lista para regalar',
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const slugValue =
        draft.slug.trim() ||
        draft.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      const tastingNotes = draft.tastingNotesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const options = draft.optionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        slug: slugValue,
        name: draft.name.trim(),
        subtitle: draft.subtitle.trim(),
        category: draft.category,
        categoryLabel: draft.categoryLabel.trim(),
        description: draft.description.trim(),
        price: Number(draft.price) || 0,
        weightLabel: draft.weightLabel.trim(),
        process: draft.process.trim() || null,
        roastLevel: draft.roastLevel.trim() || null,
        farm: draft.farm.trim() || null,
        producer: draft.producer.trim() || null,
        altitude: draft.altitude.trim() || null,
        harvest: draft.harvest.trim() || null,
        lotCode: draft.lotCode.trim() || null,
        origin: draft.origin.trim() || 'El Salvador',
        tastingNotes,
        imageUrl: draft.imageUrl.trim(),
        gallery: [{ src: draft.imageUrl.trim(), label: 'Vista principal', alt: draft.name }],
        optionType: draft.optionType,
        optionHeading: draft.optionHeading.trim() || 'Presentación',
        options,
        featured: draft.featured,
        isAvailable: draft.isAvailable,
        sortOrder: Number(draft.sortOrder) || 10,
      };

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : '/api/admin/products';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo guardar el producto.');
      }
      setModalOpen(false);
      await loadProducts();
      showToast(
        editingId ? 'Producto actualizado.' : 'Producto agregado al catálogo.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Catálogo y Fotografías"
      subtitle="Edita lotes, precios, trazabilidad y sube imágenes directamente a Cloudinary."
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nuevo producto</span>
        </button>
      }
    >
      {notice ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      ) : null}

      {errorMsg && !modalOpen ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {errorMsg}
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-white p-12 text-sm text-[var(--ink-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Cargando catálogo desde Neon...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[var(--bg-ice-soft)]">
                  <Image
                    src={p.imageUrl}
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 360px"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
                        {p.name}
                      </h2>
                      <p className="text-xs text-[var(--ink-secondary)]">{p.subtitle}</p>
                    </div>
                    <span className="font-mono text-lg font-bold text-[var(--brand-primary)]">
                      {formatUSD(p.price)}
                    </span>
                  </div>

                  {p.farm ? (
                    <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                      {p.farm} · {p.producer} {p.lotCode ? `· Lote #${p.lotCode}` : ''}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
                <button
                  type="button"
                  onClick={() => void handleToggleAvailable(p)}
                  className={`min-h-11 cursor-pointer rounded-xl px-3 text-xs font-semibold ${
                    p.isAvailable
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
                  }`}
                >
                  {p.isAvailable ? 'Disponible' : 'Agotado'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white text-[var(--brand-primary)] hover:bg-[var(--bg-ice)]"
                    aria-label={`Editar ${p.name}`}
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(p)}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white text-rose-700 hover:bg-rose-50"
                    aria-label={`Eliminar ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141A1F]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <h2 id="product-modal-title" className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                {editingId ? 'Editar producto' : 'Nuevo producto'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-input)] hover:bg-[var(--bg-ice)]"
                aria-label="Cerrar modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {errorMsg ? (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {errorMsg}
              </div>
            ) : null}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {/* Image Preview & Cloudinary Upload */}
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
                  <Image
                    src={draft.imageUrl || '/images/products/pacamara-bag.jpg'}
                    alt="Vista previa"
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {uploading ? 'Subiendo...' : 'Subir foto (Cloudinary)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={draft.imageUrl}
                    onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                    aria-label="URL de la imagen"
                    className="min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-xs font-mono"
                  />
                  {uploadStorage ? (
                    <p className="text-xs font-semibold text-emerald-700">
                      Foto guardada en:{' '}
                      {uploadStorage === 'cloudinary'
                        ? 'Cloudinary (CDN)'
                        : 'almacenamiento local (configura CLOUDINARY_* para producción)'}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Subtítulo *</label>
                  <input
                    type="text"
                    required
                    value={draft.subtitle}
                    onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Categoría *</label>
                  <select
                    value={draft.category}
                    onChange={(e) => {
                      const cat = e.target.value as ProductCategory;
                      setDraft({
                        ...draft,
                        category: cat,
                        categoryLabel:
                          cat === 'roasted'
                            ? 'Café Tostado · 340 g'
                            : cat === 'drip'
                            ? 'Drip Coffee · 12 g'
                            : 'Cajas & Regalos',
                      });
                    }}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm"
                  >
                    <option value="roasted">Café Tostado (340 g)</option>
                    <option value="drip">Drip Individual (12 g)</option>
                    <option value="gift">Cajas & Regalos</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Precio USD ($) *</label>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    required
                    value={draft.price}
                    onChange={(e) =>
                      setDraft({ ...draft, price: Number(e.target.value) })
                    }
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Peso / Formato *</label>
                  <input
                    type="text"
                    required
                    value={draft.weightLabel}
                    onChange={(e) => setDraft({ ...draft, weightLabel: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Slug URL</label>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                    placeholder="Se genera automático si queda vacío"
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Descripción *</label>
                <textarea
                  rows={2}
                  required
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-input)] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold">Finca</label>
                  <input
                    type="text"
                    value={draft.farm}
                    onChange={(e) => setDraft({ ...draft, farm: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Productor</label>
                  <input
                    type="text"
                    value={draft.producer}
                    onChange={(e) => setDraft({ ...draft, producer: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Lote</label>
                  <input
                    type="text"
                    value={draft.lotCode}
                    onChange={(e) => setDraft({ ...draft, lotCode: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Altitud</label>
                  <input
                    type="text"
                    value={draft.altitude}
                    onChange={(e) => setDraft({ ...draft, altitude: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Proceso</label>
                  <input
                    type="text"
                    value={draft.process}
                    onChange={(e) => setDraft({ ...draft, process: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Nivel de tueste</label>
                  <input
                    type="text"
                    value={draft.roastLevel}
                    onChange={(e) => setDraft({ ...draft, roastLevel: e.target.value })}
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Notas de cata (separadas por coma)
                </label>
                <input
                  type="text"
                  value={draft.tastingNotesText}
                  onChange={(e) =>
                    setDraft({ ...draft, tastingNotesText: e.target.value })
                  }
                  className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Tipo de selector</label>
                  <select
                    value={draft.optionType}
                    onChange={(e) =>
                      handleOptionTypeChange(e.target.value as ProductOptionType)
                    }
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] bg-white px-3 text-sm"
                  >
                    <option value="grind">Molienda (Grano / Filtro / Prensa / Espresso)</option>
                    <option value="variety">Variedad (Pacamara / Bourbon / Geisha)</option>
                    <option value="none">Sin selector</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Orden en catálogo</label>
                  <input
                    type="number"
                    value={draft.sortOrder}
                    onChange={(e) =>
                      setDraft({ ...draft, sortOrder: Number(e.target.value) })
                    }
                    className="mt-1 min-h-11 w-full rounded-xl border border-[var(--border-input)] px-3 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Opciones disponibles (una por línea)
                </label>
                <textarea
                  rows={3}
                  value={draft.optionsText}
                  onChange={(e) => setDraft({ ...draft, optionsText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-input)] px-3 py-2 text-xs"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-[var(--border-strong)] px-4 text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  <span>Guardar producto</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
