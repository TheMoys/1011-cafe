'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface HeroBannerSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  caption: string;
}

interface HeroBannerSliderProps {
  slides: HeroBannerSlide[];
}

export function HeroBannerSlider({ slides }: HeroBannerSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const total = slides.length;
  const activeSlide = slides[index] ?? slides[0];

  useEffect(() => {
    if (paused || hovered || total <= 1 || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, hovered, total, prefersReducedMotion]);

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setIndex((prev) => (prev + 1) % total);

  if (!activeSlide) return null;

  const formattedIndex = String(index + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <div
      className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[0_24px_60px_-24px_rgba(22,27,32,0.20)] sm:p-3"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Galería de café de especialidad 1011 café"
    >
      {/* Unobstructed 4:3 Editorial Photograph */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[var(--bg-roast-tint)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={prefersReducedMotion ? false : { opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0.25, scale: 0.99 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
            }
            className="absolute inset-0"
          >
            <Image
              src={activeSlide.src}
              alt={activeSlide.alt}
              fill
              priority={index === 0}
              sizes="(max-width: 1024px) 100vw, 680px"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Editorial Caption & Accessible Controls Outside the Photo */}
      <div className="mt-3 space-y-3 px-2 pb-1">
        <div
          className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
          aria-live={paused || hovered ? 'polite' : 'off'}
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
              {activeSlide.eyebrow}
            </p>
            <p className="mt-0.5 font-serif text-lg font-semibold leading-snug text-[var(--ink-primary)] sm:text-xl">
              {activeSlide.title}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {activeSlide.caption}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Reanudar presentación' : 'Pausar presentación'}
              aria-pressed={paused}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-canvas)] text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            >
              {paused ? (
                <Play className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Pause className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Imagen anterior"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-canvas)] text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente imagen"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-canvas)] text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-ice)]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Slide Selector Pills (44x44px minimum hit area, >= 3:1 dot contrast) */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Seleccionar escena del banner"
          >
            {slides.map((s, idx) => {
              const active = idx === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  aria-label={`Ver escena ${idx + 1}: ${s.title}`}
                  onClick={() => setIndex(idx)}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-[var(--bg-ice)]"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-7 bg-[var(--brand-primary)]'
                        : 'w-2.5 bg-[var(--brand-steel)] hover:bg-[var(--brand-primary)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs font-semibold text-[var(--ink-secondary)]">
            {formattedIndex} / {formattedTotal}
          </span>
        </div>
      </div>
    </div>
  );
}
