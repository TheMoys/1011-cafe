'use client';

import React from 'react';
import { ArrowDown, ArrowRight, MapPin, PackageCheck, Sparkles, Truck } from 'lucide-react';
import BlurText from '@/components/reactbits/BlurText';
import ShinyText from '@/components/reactbits/ShinyText';
import StarBorder from '@/components/reactbits/StarBorder';
import { HeroCoffeeBackdropSvg } from '@/components/store/CoffeeIllustrations';
import {
  HeroBannerSlider,
  type HeroBannerSlide,
} from '@/components/store/HeroBannerSlider';

interface HeroSectionProps {
  freeShippingThreshold: number;
}

const HERO_SLIDES: HeroBannerSlide[] = [
  {
    id: 'mesa-artesanal',
    src: '/images/hero/hero-mesa-artesanal.jpg',
    alt: 'Bolsa de café 1011 café Pacamara Finca Génesis sobre mesa artesanal junto a taza humeante y granos tostados',
    eyebrow: 'La Palma · Chalatenango',
    title: 'De finca salvadoreña a tu mesa.',
    caption: 'Pequeños lotes tostados artesanalmente cada semana para conservar dulzor y aroma.',
  },
  {
    id: 'ritual-filtrado',
    src: '/images/hero/hero-ritual-filtrado.jpg',
    alt: 'Extracción en método filtrado V60 junto a bolsa Geisha Finca Mileydi de 1011 café en barra de madera',
    eyebrow: 'Tueste con propósito',
    title: 'Cada origen, su mejor expresión.',
    caption: 'Perfiles medidos de tueste para métodos filtrados, prensa francesa o espresso.',
  },
  {
    id: 'drip-pausa',
    src: '/images/hero/hero-drip-pausa.jpg',
    alt: 'Caja de drips 1011 café micro roasters y taza con drip coffee recién preparado frente a jardín',
    eyebrow: 'Drip Coffee · 12 g',
    title: 'Listo para acompañar una pausa especial.',
    caption: 'Café de especialidad portátil en sobres individuales: solo agrega agua caliente.',
  },
  {
    id: 'microtueste-origen',
    src: '/images/hero/hero-microtueste-origen.jpg',
    alt: 'Bolsa Bourbon Rojo Rancho Monte Hebrón de 1011 café junto a bandeja de granos tostados y taza con crema',
    eyebrow: 'Apaneca-Ilamatepec',
    title: 'Trazabilidad real en cada etiqueta.',
    caption: 'Productor, altitud, lote y fecha de tueste anotados a mano en cada empaque.',
  },
];

export function HeroSection({ freeShippingThreshold }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#F9F6F0] via-[#F4EFE6] to-[#E9F0F6]"
    >
      <div className="coffee-grain-overlay pointer-events-none absolute inset-0 opacity-[0.04]" />
      <HeroCoffeeBackdropSvg className="absolute inset-0 h-full w-full" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left column: Brand narrative, single kinetic H1, CTA & grounded facts */}
        <div className="lg:col-span-5">
          <div className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 px-3.5 py-1.5 shadow-xs backdrop-blur-xs">
            <Sparkles className="h-4 w-4 text-[var(--accent-crema)]" aria-hidden="true" />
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
            <strong className="font-semibold text-[var(--ink-primary)]">Apaneca-Ilamatepec</strong>, tostado por nosotros en pequeños lotes para que disfrutes cada taza.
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
                <span>Explorar nuestros cafés</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </span>
            </StarBorder>

            <a
              href="#proceso"
              className="inline-flex min-h-12 items-center gap-2 rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            >
              <span>Ver zonas y envíos</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <dl className="mt-9 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-surface)]/85 p-3 ring-1 ring-[var(--border-subtle)]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Trazabilidad
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
                  3 fincas locales
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-surface)]/85 p-3 ring-1 ring-[var(--border-subtle)]">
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

            <div className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-surface)]/85 p-3 ring-1 ring-[var(--border-subtle)]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Envío gratis
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
                  Desde ${freeShippingThreshold.toFixed(0)}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Right column: Editorial Brand Lifestyle Banner Slider */}
        <div className="lg:col-span-7">
          <HeroBannerSlider slides={HERO_SLIDES} />
        </div>
      </div>
    </section>
  );
}
