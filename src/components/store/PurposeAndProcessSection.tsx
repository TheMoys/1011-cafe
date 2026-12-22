import React from 'react';
import {
  Building2,
  CheckCircle2,
  Coffee,
  CreditCard,
  Home,
  MapPin,
  Package,
  RefreshCw,
  Tag,
  Truck,
} from 'lucide-react';
import type { ShippingZoneDTO } from '@/lib/catalog';

interface PurposeAndProcessSectionProps {
  zones: ShippingZoneDTO[];
  freeShippingThreshold: number;
}

const ORDER_STEPS = [
  {
    icon: Coffee,
    title: '1. Elige tu café',
    desc: 'Consulta las variedades salvadoreñas disponibles y selecciona grano o molienda.',
  },
  {
    icon: MapPin,
    title: '2. Ingresa tu dirección y zona',
    desc: 'Calculamos automáticamente la tarifa y tiempo de entrega según tu departamento.',
  },
  {
    icon: CheckCircle2,
    title: '3. Confirma tu pedido',
    desc: 'Generamos tu orden y coordinamos el pago por transferencia, link o efectivo.',
  },
  {
    icon: Package,
    title: '4. ¡Listo!',
    desc: 'Tostamos o preparamos tu lote y lo enviamos hasta donde nos indiques.',
  },
];

const PAYMENT_OPTIONS = [
  'Tarjeta Visa y Mastercard (Link de pago)',
  'Transferencia bancaria',
  'Efectivo contra entrega',
];

export function PurposeAndProcessSection({
  zones,
  freeShippingThreshold,
}: PurposeAndProcessSectionProps) {
  return (
    <>
      {/* Brand Purpose & Audience — Symmetrical 6/6 side-by-side cards */}
      <section
        id="proposito"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-ice-soft)] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left: Tostamos con propósito */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
                  Nuestra filosofía
                </span>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
                  Tostamos con propósito.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                  Somos microtostadores de café de especialidad salvadoreño. Cada origen recibe un perfil cuidado para expresar lo mejor de su finca.
                </p>

                <div className="mt-6 divide-y divide-[var(--border-subtle)]">
                  <div className="flex items-start gap-4 pb-5">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                      <Tag className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                        Trazabilidad completa
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        Identificamos el origen, el productor, el lote y la fecha exacta de tueste en cada bolsa.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-5">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                      <RefreshCw className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                        Reproducibilidad
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        Trabajamos con perfiles de tueste medidos para lograr resultados consistentes taza tras taza.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[var(--bg-ice)] px-4 py-3.5 text-center">
                <p className="font-serif text-base italic text-[var(--brand-deep)]">
                  “Cada origen, su mejor expresión.”
                </p>
              </div>
            </div>

            {/* Right: ¿Para quién tostamos? */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
                  Comunidad y aliados
                </span>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
                  ¿Para quién tostamos?
                </h2>

                <div className="mt-6 divide-y divide-[var(--border-subtle)]">
                  <div className="flex items-start gap-4 pb-5">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                      <Home className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                        Amantes del café
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        Para disfrutar y preparar tu café en casa en V60, prensa francesa, espresso o drip portátil.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-5">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                      <Coffee className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                        Cafeterías
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        Para barras y negocios que buscan un microtostador local aliado con lotes consistentes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-5">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                        Eventos especiales y corporativos
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        Café para compartir en tus ocasiones, regalos empresariales y encuentros especiales. Emitimos CCF.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[var(--bg-ice)] px-4 py-3.5 text-center">
                <p className="font-serif text-base italic text-[var(--brand-deep)]">
                  “Nosotros lo tostamos, tú disfrutas cada taza.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Order Steps & National Shipping Zones — Symmetrical 6/6 side-by-side */}
      <section id="proceso" className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left: How to Order + Payment Methods */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
                  Proceso simple
                </span>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)]">
                  ¿Cómo hacer tu pedido?
                </h2>

                <ol className="mt-6 divide-y divide-[var(--border-subtle)]">
                  {ORDER_STEPS.map((step) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.title} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-ice-badge)] text-[var(--brand-deep)]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                            {step.title}
                          </h3>
                          <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                            {step.desc}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-ice)] p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--brand-deep)]">
                  <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Métodos de pago disponibles al coordinar tu orden</span>
                </div>
                <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <li key={opt} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right: Zone-Based Shipping Table & Free Shipping Banner */}
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
                      Cobertura nacional · El Salvador
                    </span>
                    <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)]">
                      Tu café, hasta donde estés.
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-[var(--bg-ice-badge)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-deep)]">
                    <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Envío gratis desde ${freeShippingThreshold.toFixed(0)}
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Tarifas de envío por zona (pedidos menores a ${freeShippingThreshold.toFixed(0)})
                  </h3>
                  <div className="mt-3 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
                    {zones.map((zone) => (
                      <div
                        key={zone.id}
                        className="flex flex-col justify-between gap-2 bg-white px-4 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--ink-primary)]">
                            {zone.name}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {zone.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="rounded-lg bg-[var(--bg-ice)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--brand-deep)]">
                            {zone.etaLabel}
                          </span>
                          <span className="min-w-16 text-right font-mono text-base font-bold text-[var(--brand-primary)]">
                            ${zone.price.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Los tiempos de entrega (24 h en San Salvador y 48–72 h en otros departamentos) cuentan desde la confirmación de tu pedido.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
