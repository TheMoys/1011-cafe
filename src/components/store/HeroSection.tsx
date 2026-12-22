'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowRight, MapPin, PackageCheck, Sparkles, Truck } from 'lucide-react';
import BlurText from '@/components/reactbits/BlurText';
import ShinyText from '@/components/reactbits/ShinyText';
import StarBorder from '@/components/reactbits/StarBorder';
import type { ProductDTO } from '@/lib/catalog';

interface HeroSectionProps {
  products: ProductDTO[];
  freeShippingThreshold: number;
  onQuickAdd: (product: ProductDTO, optionLabel: string) => void;
}

export function HeroSection({
  products,
  freeShippingThreshold,
  onQuickAdd,
}: HeroSectionProps) {
  const featuredOrigins = products.filter(
    (p) => p.category === 'roasted' && p.isAvailable
  );
  const showcaseList =
    featuredOrigins.length > 0
      ? featuredOrigins
      : products.filter((p) => p.isAvailable);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeLot = showcaseList[selectedIdx] ?? showcaseList[0];

  return (
    <section
      id="inicio"
      className="relative border-b border-[var(--border-subtle)] bg-gradient-to-b from-white via-[var(--bg-canvas)] to-[var(--bg-ice-soft)]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left column: Value proposition, single kinetic H1, CTA & grounded facts */}
        <div className="lg:col-span-6">
          <div className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-ice)] px-3.5 py-1.5">
            <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <ShinyText
              text="MICRO ROASTERS · EL SALVADOR · COSECHA 2026"
              color="#1E5577"
              shineColor="#153F59"
              trigger="view"
              speed={3.2}
              className="text-xs font-semibold tracking-[0.12em]"
            />
          </div>

          <h1 className="mt-5 font-serif text-4xl leading-[1.12] font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            <BlurText
              text="Café de especialidad salvadoreño, tostado con propósito."
              delay={55}
              animateBy="words"
              direction="bottom"
              trigger="load"
            />
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            De productores locales en <strong className="font-semibold text-[var(--ink-primary)]">Alotepec-Metapán</strong> y{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">Apaneca-Ilamatepec</strong>, tostado por nosotros en pequeños lotes para que disfrutes cada taza en casa o en tu negocio.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <StarBorder
              as="a"
              href="#catalogo"
              theme="light"
              color="#8CC0E4"
              trailColor="#588DAF"
              backgroundColor="#1E5577"
              textColor="#FFFFFF"
              borderColor="#1E5577"
              hover="brighten"
              radius={14}
              duration={4}
              className="min-h-12 font-sans text-sm font-semibold shadow-sm"
            >
              <span className="inline-flex items-center gap-2 px-1.5 py-0.5">
                <span>Descubrir cafés y pedir</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </span>
            </StarBorder>

            <a
              href="#proceso"
              className="inline-flex min-h-12 items-center gap-2 rounded-[14px] border border-[var(--border-strong)] bg-white px-5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            >
              <span>Ver zonas y tarifas de envío</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <dl className="mt-9 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-[var(--border-subtle)]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Trazabilidad
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
                  3 fincas salvadoreñas
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-[var(--border-subtle)]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <Truck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  San Salvador
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
                  Entrega en 24 h
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-[var(--border-subtle)]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Envío gratis
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
                  Desde ${freeShippingThreshold.toFixed(0)} en orden
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Right column: Interactive Real-Photo Origin Showcase */}
        {activeLot ? (
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-white shadow-[0_24px_54px_-28px_rgba(30,85,119,0.28)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-ice)] px-4 py-3 sm:px-5">
                <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-deep)]">
                  Lotes · 340 g
                </span>
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Variedades de lote">
                  {showcaseList.map((lot, index) => {
                    const active = index === selectedIdx;
                    return (
                      <button
                        key={lot.id}
                        id={`hero-tab-${lot.id}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls={`hero-panel-${lot.id}`}
                        onClick={() => setSelectedIdx(index)}
                        className={`min-h-11 cursor-pointer rounded-xl px-3 text-xs font-semibold transition-all duration-200 ${
                          active
                            ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                            : 'bg-white text-[var(--ink-secondary)] ring-1 ring-[var(--border-subtle)] hover:bg-white/90 hover:text-[var(--brand-primary)]'
                        }`}
                      >
                        {lot.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                id={`hero-panel-${activeLot.id}`}
                role="tabpanel"
                aria-labelledby={`hero-tab-${activeLot.id}`}
                className="grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="group relative aspect-[3/4] overflow-hidden bg-[var(--bg-ice-soft)] sm:col-span-6 sm:aspect-auto sm:min-h-[360px]">
                  <Image
                    src={activeLot.gallery[0]?.src ?? activeLot.imageUrl}
                    alt={activeLot.gallery[0]?.alt ?? activeLot.name}
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 320px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-col justify-between p-5 sm:col-span-6 sm:p-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                        {activeLot.name}
                      </h2>
                      <span className="font-mono text-xl font-bold text-[var(--brand-primary)]">
                        ${activeLot.price.toFixed(2)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
                      {activeLot.process ? `${activeLot.process} · ` : ''}
                      {activeLot.weightLabel}
                      {activeLot.roastLevel ? ` · Tueste ${activeLot.roastLevel}` : ''}
                    </p>

                    <dl className="mt-4 space-y-2 border-y border-[var(--border-subtle)] py-3.5 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--ink-secondary)]">Finca</dt>
                        <dd className="font-semibold text-[var(--ink-primary)]">{activeLot.farm ?? '1011 café'}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--ink-secondary)]">Productor</dt>
                        <dd className="font-semibold text-[var(--ink-primary)]">{activeLot.producer ?? 'El Salvador'}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--ink-secondary)]">Altitud</dt>
                        <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                          {activeLot.altitude ?? 'Altura'}
                        </dd>
                      </div>
                      {activeLot.lotCode ? (
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--ink-secondary)]">Lote</dt>
                          <dd className="font-mono text-xs font-semibold text-[var(--brand-primary)]">
                            #{activeLot.lotCode}
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {activeLot.tastingNotes.slice(0, 3).map((note) => (
                        <span
                          key={note}
                          className="rounded-lg bg-[var(--bg-ice)] px-2.5 py-1 text-xs font-medium text-[var(--brand-deep)]"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickAdd(activeLot, activeLot.options[0] ?? 'Estándar')}
                    className="mt-5 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)] active:scale-[0.98]"
                  >
                    <span>Agregar en grano · ${activeLot.price.toFixed(2)}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
