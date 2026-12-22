import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, FileText, Gift, MessageCircle } from 'lucide-react';
import { Logo1011 } from '@/components/BrandLogo';
import { BRAND_CONTACT } from '@/lib/catalog';

export function EventsAndFooter() {
  return (
    <>
      <section
        id="eventos"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-ice-soft)] py-14 sm:py-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Eventos privados y empresas
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
              Café para eventos privados.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
              Estamos disponibles los fines de semana para acompañar bodas, celebraciones y encuentros corporativos con barras de especialidad o detalles personalizados.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  Servicio de stand
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Montamos un stand para eventos privados y servimos café filtrado, cold brew e iced latte en vivo.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  Detalle para invitados
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Entregamos coffee drips o presentaciones de 250 g para ofrecer un recuerdo especial alrededor del café.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border-strong)] bg-white p-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  Cotizaciones para empresas y eventos
                </p>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Emitimos Comprobante de Crédito Fiscal (CCF).
                </p>
              </div>
              <a
                href={`${BRAND_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  'Hola 1011 café, me gustaría solicitar una cotización para evento privado o regalo corporativo.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-primary-hover)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Cotizar por WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-white shadow-sm sm:aspect-[5/4] lg:aspect-auto lg:h-full lg:min-h-[400px]">
              <Image
                src="/images/products/drip-stand.jpg"
                alt="Stand de 1011 café Micro Roasters en evento al aire libre con lotes de especialidad"
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-center gap-5">
            <Logo1011 className="h-24 w-20 shrink-0" />
            <div>
              <p className="font-serif text-xl italic text-[var(--ink-primary)]">
                “{BRAND_CONTACT.tagline}”
              </p>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                1011 café · Micro Roasters · Pequeños lotes · El Salvador
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={BRAND_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span>{BRAND_CONTACT.instagramHandle}</span>
            </a>

            <a
              href={BRAND_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp {BRAND_CONTACT.phoneDisplay}</span>
            </a>

            <a
              href="#catalogo"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>Catálogo</span>
            </a>

            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              Panel Admin
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
