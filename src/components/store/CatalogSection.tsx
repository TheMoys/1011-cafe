'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Check, Coffee, Minus, Plus, ShoppingBag } from 'lucide-react';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import ClickSpark from '@/components/reactbits/ClickSpark';
import {
  BeanSectionDivider,
  CoffeeBranchWatermark,
} from '@/components/store/CoffeeIllustrations';
import type { ProductCategory, ProductDTO } from '@/lib/catalog';

interface CatalogSectionProps {
  products: ProductDTO[];
  onAddToCart: (product: ProductDTO, optionLabel: string, quantity: number) => void;
}

const CATEGORIES: Array<{ id: 'all' | ProductCategory; label: string }> = [
  { id: 'all', label: 'Todos los productos' },
  { id: 'roasted', label: 'Café Tostado · 340 g' },
  { id: 'drip', label: 'Drip Individual · 12 g' },
  { id: 'gift', label: 'Cajas & Regalos' },
];

function ProductCard({
  product,
  onAddToCart,
}: {
  product: ProductDTO;
  onAddToCart: (product: ProductDTO, optionLabel: string, quantity: number) => void;
}) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(
    product.options[0] ?? 'Estándar'
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const gallery =
    product.gallery.length > 0
      ? product.gallery
      : [{ src: product.imageUrl, label: 'Vista', alt: product.name }];
  const activeImage = gallery[activeImageIdx] ?? gallery[0];

  const handleAdd = () => {
    onAddToCart(product, selectedOption, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <SpotlightCard
      theme="light"
      spotlightColor="#588DAF"
      intensity={0.14}
      borderGlow={0.5}
      className="flex h-full flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] !p-0 shadow-[0_12px_32px_-20px_rgba(22,27,32,0.18)] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div>
        {/* Product Photograph + Embedded 44px Angle Switcher */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-ice-soft)]">
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
            className="object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
          {gallery.length > 1 ? (
            <div
              className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap gap-2"
              role="group"
              aria-label={`Vistas de ${product.name}`}
            >
              {gallery.map((img, idx) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-pressed={idx === activeImageIdx}
                  className={`min-h-11 cursor-pointer rounded-xl px-3 text-xs font-semibold shadow-sm backdrop-blur-sm transition-colors ${
                    idx === activeImageIdx
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-white/95 text-[var(--ink-primary)] hover:bg-white'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Product Info */}
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                {product.name}
              </h3>
              <p className="mt-0.5 text-sm font-medium leading-relaxed text-[var(--ink-secondary)]">
                {product.process ? `${product.process} · ` : ''}
                {product.weightLabel}
                {product.roastLevel ? ` · Tueste ${product.roastLevel}` : ''}
              </p>
            </div>
            <span className="shrink-0 font-mono text-xl font-bold text-[var(--brand-primary)]">
              ${product.price.toFixed(2)}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {product.description}
          </p>

          {/* Clean Traceability Strip */}
          {product.farm ? (
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-[var(--border-subtle)] py-3 text-xs">
              <div>
                <dt className="text-[var(--ink-secondary)]">Finca · Productor</dt>
                <dd className="font-semibold text-[var(--ink-primary)]">
                  {product.farm} · {product.producer}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-secondary)]">Altitud · Lote</dt>
                <dd className="font-mono font-semibold text-[var(--ink-primary)]">
                  {product.altitude} · #{product.lotCode}
                </dd>
              </div>
            </dl>
          ) : null}

          {/* Tasting Notes / Highlights (max 3) */}
          <div className="mt-3.5 flex flex-wrap gap-2">
            {product.tastingNotes.slice(0, 3).map((note) => (
              <span
                key={note}
                className="rounded-lg bg-[var(--bg-ice)] px-2.5 py-1 text-xs font-medium text-[var(--brand-deep)]"
              >
                {note}
              </span>
            ))}
          </div>

          {/* Grind / Variety Selector (only when selectable options exist) */}
          {product.optionType !== 'none' ? (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                {product.optionHeading}
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {product.options.map((opt) => {
                  const selected = selectedOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      aria-pressed={selected}
                      className={`min-h-11 cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-semibold leading-snug transition-all ${
                        selected
                          ? 'border-[var(--brand-primary)] bg-[var(--bg-ice)] text-[var(--brand-deep)] ring-1 ring-[var(--brand-primary)]'
                          : 'border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Quantity Stepper + Add to Cart CTA */}
      <div className="flex items-center gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:px-6">
        <div
          className="inline-flex items-center rounded-xl border border-[var(--border-input)] bg-white"
          role="group"
          aria-label={`Cantidad para ${product.name}`}
        >
          <button
            type="button"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-l-xl text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-ice)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Disminuir cantidad"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-8 text-center font-mono text-sm font-semibold text-[var(--ink-primary)]">
            {quantity}
          </span>
          <button
            type="button"
            disabled={quantity >= 25}
            onClick={() => setQuantity((q) => Math.min(25, q + 1))}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-xl text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-ice)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Aumentar cantidad"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ClickSpark
          sparkColor={['#1E5577', '#588DAF', '#8CC0E4']}
          sparkCount={8}
          sparkRadius={18}
          duration={380}
          className="flex-1"
        >
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] active:scale-[0.98]"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Agregado al pedido</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Agregar · ${(product.price * quantity).toFixed(2)}</span>
              </>
            )}
          </button>
        </ClickSpark>
      </div>
    </SpotlightCard>
  );
}

export function CatalogSection({ products, onAddToCart }: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');

  const availableProducts = products.filter((p) => p.isAvailable);
  const filteredProducts =
    activeCategory === 'all'
      ? availableProducts
      : availableProducts.filter((p) => p.category === activeCategory);

  return (
    <section id="catalogo" className="relative overflow-hidden py-14 sm:py-20">
      <CoffeeBranchWatermark className="absolute -right-8 top-4 hidden h-80 w-80 lg:block" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              <Coffee className="h-4 w-4" aria-hidden="true" />
              Catálogo de pequeños lotes
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
              Tu próximo café
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)]">
              Disponible en grano o molido al instante según tu método de extracción, en sobres drip individuales, cajas de 5 o presentación para regalo corporativo.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filtrar catálogo por formato"
            onKeyDown={(e) => {
              const currentIdx = CATEGORIES.findIndex((c) => c.id === activeCategory);
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                const next = CATEGORIES[(currentIdx + 1) % CATEGORIES.length];
                setActiveCategory(next.id);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                const prev =
                  CATEGORIES[(currentIdx - 1 + CATEGORIES.length) % CATEGORIES.length];
                setActiveCategory(prev.id);
              }
            }}
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`cat-tab-${cat.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="catalog-grid"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-h-11 cursor-pointer rounded-xl px-4 text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                      : 'border border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="catalog-grid"
          role="tabpanel"
          aria-labelledby={`cat-tab-${activeCategory}`}
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </div>
      <BeanSectionDivider className="mt-14 sm:mt-20" />
    </section>
  );
}
