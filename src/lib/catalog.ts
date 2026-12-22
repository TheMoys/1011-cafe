export type ProductCategory = 'roasted' | 'drip' | 'gift';
export type ProductOptionType = 'grind' | 'variety' | 'none';

export interface ProductGalleryImage {
  src: string;
  label: string;
  alt: string;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  description: string;
  price: number;
  weightLabel: string;
  process: string | null;
  roastLevel: string | null;
  farm: string | null;
  producer: string | null;
  altitude: string | null;
  harvest: string | null;
  lotCode: string | null;
  origin: string;
  tastingNotes: string[];
  imageUrl: string;
  gallery: ProductGalleryImage[];
  optionType: ProductOptionType;
  optionHeading: string;
  options: string[];
  featured: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

export interface ShippingZoneDTO {
  id: string;
  name: string;
  description: string;
  departments: string[];
  etaLabel: string;
  price: number;
  sortOrder: number;
  isActive: boolean;
}

export interface PublicSettingsDTO {
  businessName: string;
  whatsappPhone: string;
  instagramHandle: string;
  freeShippingThreshold: number;
  orderNoticeText: string;
}

export interface AdminSettingsDTO extends PublicSettingsDTO {
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'IN_PREPARATION'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'REJECTED';

export type PaymentMethod = 'TRANSFER' | 'PAYMENT_LINK' | 'CASH';
export type PaymentStatus = 'PENDING' | 'PAID';

export interface OrderItemDTO {
  id: string;
  productId: string | null;
  name: string;
  subtitle: string;
  optionLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl: string;
}

export interface OrderDTO {
  id: string;
  code: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  zoneId: string;
  zoneName: string;
  etaLabel: string;
  department: string;
  municipality: string;
  addressLine: string;
  referenceNote: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  requiresCcf: boolean;
  ccfTaxName: string | null;
  ccfNitNrc: string | null;
  notes: string | null;
  adminNotes: string | null;
  rejectionReason: string | null;
  subtotal: number;
  shippingFee: number;
  freeShippingApplied: boolean;
  total: number;
  finalTotal: number | null;
  items: OrderItemDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  activeOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

export const GRIND_OPTIONS: string[] = [
  'En grano (Whole Bean)',
  'Molido medio (Filtro / V60)',
  'Molido grueso (Prensa / Cold Brew)',
  'Molido fino (Espresso / Moka)',
];

export const VARIETY_OPTIONS: string[] = [
  'Pacamara · Lavado',
  'Bourbon Rojo · Lavado',
  'Geisha · Natural',
];

export const EL_SALVADOR_DEPARTMENTS: string[] = [
  'San Salvador',
  'La Libertad',
  'Santa Ana',
  'Sonsonate',
  'Ahuachapán',
  'Chalatenango',
  'Cuscatlán',
  'La Paz',
  'Cabañas',
  'San Vicente',
  'San Miguel',
  'Usulután',
  'Morazán',
  'La Unión',
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  PENDING: {
    label: 'Pendiente',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
  },
  ACCEPTED: {
    label: 'Confirmado',
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
  },
  IN_PREPARATION: {
    label: 'En tueste / empaque',
    bg: 'bg-blue-50',
    text: 'text-blue-900',
    border: 'border-blue-200',
  },
  OUT_FOR_DELIVERY: {
    label: 'En camino',
    bg: 'bg-indigo-50',
    text: 'text-indigo-900',
    border: 'border-indigo-200',
  },
  DELIVERED: {
    label: 'Entregado',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
  },
  REJECTED: {
    label: 'Rechazado',
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  TRANSFER: 'Transferencia bancaria',
  PAYMENT_LINK: 'Link de pago (Visa / Mastercard)',
  CASH: 'Efectivo al recibir',
};

export const BRAND_CONTACT = {
  name: '1011 café',
  tagline: 'Nosotros lo tostamos, tú disfrutas cada taza.',
  instagramHandle: '@1011cafe.sv',
  instagramUrl: 'https://www.instagram.com/1011cafe.sv/',
  phoneDisplay: '7616-0640',
  phoneRaw: '50376160640',
  whatsappUrl: 'https://wa.me/50376160640',
  country: 'El Salvador',
};

export const DEFAULT_PUBLIC_SETTINGS: PublicSettingsDTO = {
  businessName: '1011 café',
  whatsappPhone: '50376160640',
  instagramHandle: '@1011cafe.sv',
  freeShippingThreshold: 50,
  orderNoticeText:
    'Coordinamos tu pago por transferencia, link de pago Visa/Mastercard o efectivo. Envío gratis en pedidos desde $50.',
};

export const DEFAULT_SHIPPING_ZONES: ShippingZoneDTO[] = [
  {
    id: 'amss',
    name: 'San Salvador Metropolitano (AMSS)',
    description:
      'San Salvador, Antiguo Cuscatlán, Santa Tecla, Soyapango, Mejicanos y alrededores.',
    departments: ['San Salvador', 'La Libertad'],
    etaLabel: '24 h',
    price: 3.0,
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'periferia',
    name: 'San Salvador Periferia y La Libertad',
    description:
      'Lourdes Colón, Zaragoza, Nuevo Cuscatlán, Surf City / La Libertad y norte de San Salvador.',
    departments: ['La Libertad', 'San Salvador'],
    etaLabel: '24 h',
    price: 3.5,
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'occidente',
    name: 'Zona Occidental',
    description: 'Santa Ana, Sonsonate (Juayúa, Nahuizalco, Sonsonate) y Ahuachapán.',
    departments: ['Santa Ana', 'Sonsonate', 'Ahuachapán'],
    etaLabel: '48–72 h',
    price: 4.25,
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'central',
    name: 'Zona Central y Paracentral',
    description: 'Chalatenango (La Palma), Cuscatlán, La Paz, Cabañas y San Vicente.',
    departments: ['Chalatenango', 'Cuscatlán', 'La Paz', 'Cabañas', 'San Vicente'],
    etaLabel: '48–72 h',
    price: 4.5,
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'oriente',
    name: 'Zona Oriental',
    description: 'San Miguel, Usulután, Morazán y La Unión.',
    departments: ['San Miguel', 'Usulután', 'Morazán', 'La Unión'],
    etaLabel: '48–72 h',
    price: 5.25,
    sortOrder: 5,
    isActive: true,
  },
];

export const DEFAULT_PRODUCTS: ProductDTO[] = [
  {
    id: 'pacamara-340',
    slug: 'pacamara-340',
    name: 'Pacamara',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
    description:
      'Lote de altura cultivado en La Palma, Chalatenango. Balance dulce con acidez cítrica brillante a mandarina y un cuerpo sedoso limpio.',
    price: 13.0,
    weightLabel: '340 g',
    process: 'Lavado',
    roastLevel: 'Medio',
    farm: 'Finca Génesis',
    producer: 'Leonel Vásquez',
    altitude: '1,550 m s. n. m.',
    harvest: '2026',
    lotCode: '1026-087',
    origin: 'La Palma, Chalatenango · Alotepec-Metapán, El Salvador',
    tastingNotes: ['Panela', 'Chocolate', 'Cítrico a mandarina', 'Cuerpo sedoso'],
    imageUrl: '/images/products/pacamara-bag.jpg',
    gallery: [
      {
        src: '/images/products/pacamara-bag.jpg',
        label: 'Bolsa 340 g',
        alt: 'Bolsa de café tostado 1011 café Pacamara Finca Génesis 340 g',
      },
    ],
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    options: GRIND_OPTIONS,
    featured: true,
    isAvailable: true,
    sortOrder: 1,
  },
  {
    id: 'bourbon-rojo-340',
    slug: 'bourbon-rojo-340',
    name: 'Bourbon Rojo',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
    description:
      'Cultivado en la cordillera Apaneca-Ilamatepec. Cuerpo limpio, jugoso y cremoso con notas de miel, caramelo y fruta de hueso, con resabio largo.',
    price: 13.0,
    weightLabel: '340 g',
    process: 'Lavado',
    roastLevel: 'Medio',
    farm: 'Rancho Monte Hebrón',
    producer: 'Yohalmo Díaz',
    altitude: '1,040 m s. n. m. aprox.',
    harvest: '2026',
    lotCode: '1026-090',
    origin: 'Juayúa, Sonsonate · Cordillera Apaneca-Ilamatepec, El Salvador',
    tastingNotes: ['Dulce de panela', 'Chocolate', 'Caramelo y miel', 'Granada y manzana'],
    imageUrl: '/images/products/bourbon-bag.jpg',
    gallery: [
      {
        src: '/images/products/bourbon-bag.jpg',
        label: 'Bolsa 340 g',
        alt: 'Bolsa de café tostado 1011 café Bourbon Rojo Rancho Monte Hebrón 340 g',
      },
      {
        src: '/images/products/bourbon-beans.jpg',
        label: 'Granos tostados',
        alt: 'Detalle de granos tostados de Bourbon Rojo 1011 café',
      },
    ],
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    options: GRIND_OPTIONS,
    featured: true,
    isAvailable: true,
    sortOrder: 2,
  },
  {
    id: 'geisha-340',
    slug: 'geisha-340',
    name: 'Geisha',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
    description:
      'Proceso natural de micro-lote en Finca Mileydi. Taza aromática y expresiva con notas tropicales a maracuyá, mandarina y té floral.',
    price: 14.0,
    weightLabel: '340 g',
    process: 'Natural',
    roastLevel: 'Medio',
    farm: 'Finca Mileydi',
    producer: 'Norelvia Elías',
    altitude: '1,350 m s. n. m.',
    harvest: '2026',
    lotCode: '1026-023',
    origin: 'La Palma, Chalatenango · Alotepec-Metapán, El Salvador',
    tastingNotes: ['Mandarina', 'Maracuyá', 'Té de flores'],
    imageUrl: '/images/products/geisha-bag.jpg',
    gallery: [
      {
        src: '/images/products/geisha-bag.jpg',
        label: 'Bolsa 340 g',
        alt: 'Bolsa de café tostado 1011 café Geisha Finca Mileydi 340 g',
      },
      {
        src: '/images/products/geisha-beans.jpg',
        label: 'Granos tostados',
        alt: 'Detalle de granos tostados de Geisha Natural 1011 café',
      },
    ],
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    options: GRIND_OPTIONS,
    featured: true,
    isAvailable: true,
    sortOrder: 3,
  },
  {
    id: 'drip-individual',
    slug: 'drip-individual',
    name: 'Drip Coffee Individual',
    subtitle: 'Sobre individual · 12 g',
    category: 'drip',
    categoryLabel: 'Drip Coffee · 12 g',
    description:
      'Sobre individual de filtro portátil (12 g). Colócalo en tu taza, vierte agua caliente y disfruta café de especialidad en cualquier lugar.',
    price: 2.0,
    weightLabel: '12 g',
    process: null,
    roastLevel: null,
    farm: null,
    producer: null,
    altitude: null,
    harvest: null,
    lotCode: null,
    origin: 'Pequeños lotes · El Salvador',
    tastingNotes: ['Listo en 2 minutos', '180–200 ml de agua', 'Sin equipo adicional'],
    imageUrl: '/images/products/drip-box-inside.jpg',
    gallery: [
      {
        src: '/images/products/drip-box-inside.jpg',
        label: 'Sobres individuales',
        alt: 'Sobres individuales de drip coffee 1011 café por variedad',
      },
      {
        src: '/images/products/drip-box-back.jpg',
        label: 'Guía de preparación',
        alt: 'Instrucciones de preparación de drip coffee 1011 café',
      },
    ],
    optionType: 'variety',
    optionHeading: 'Elige tu variedad',
    options: VARIETY_OPTIONS,
    featured: false,
    isAvailable: true,
    sortOrder: 4,
  },
  {
    id: 'caja-5-drips',
    slug: 'caja-5-drips',
    name: 'Caja de 5 Drips',
    subtitle: '5 sobres individuales · 12 g c/u',
    category: 'gift',
    categoryLabel: 'Cajas & Regalos',
    description:
      'Caja presentación con 5 sobres individuales de drip coffee (12 g c/u). Selecciona tu variedad favorita para acompañar una pausa especial.',
    price: 10.0,
    weightLabel: '5 × 12 g',
    process: null,
    roastLevel: null,
    farm: null,
    producer: null,
    altitude: null,
    harvest: null,
    lotCode: null,
    origin: 'Pequeños lotes · El Salvador',
    tastingNotes: ['5 sobres de 12 g', 'Guía de preparación impresa', 'Ideal para viaje u oficina'],
    imageUrl: '/images/products/drip-box-front.jpg',
    gallery: [
      {
        src: '/images/products/drip-box-front.jpg',
        label: 'Presentación',
        alt: 'Caja de 5 drips 1011 café vista frontal',
      },
      {
        src: '/images/products/drip-box-back.jpg',
        label: 'Preparación',
        alt: 'Caja de 5 drips 1011 café guía de preparación trasera',
      },
      {
        src: '/images/products/drip-box-inside.jpg',
        label: 'Interior',
        alt: 'Interior de caja de 5 drips 1011 café con sobres individuales',
      },
    ],
    optionType: 'variety',
    optionHeading: 'Elige la variedad de tu caja',
    options: VARIETY_OPTIONS,
    featured: false,
    isAvailable: true,
    sortOrder: 5,
  },
  {
    id: 'regalo-corporativo',
    slug: 'regalo-corporativo',
    name: 'Regalo Corporativo',
    subtitle: 'Prensa 350 ml + 5 drips 23 g + flores',
    category: 'gift',
    categoryLabel: 'Cajas & Regalos',
    description:
      'Un detalle que se comparte. Incluye prensa de café de 350 ml, 5 drips de 23 g cada uno para 2 tazas y ramo de flores secas en caja lista para regalar.',
    price: 45.0,
    weightLabel: 'Set completo',
    process: null,
    roastLevel: null,
    farm: null,
    producer: null,
    altitude: null,
    harvest: null,
    lotCode: null,
    origin: 'Presentación lista para regalar · Emitimos CCF',
    tastingNotes: ['Prensa 350 ml', '5 drips de 23 g (2 tazas c/u)', 'Ramo de flores secas'],
    imageUrl: '/images/products/corporate-gift.jpg',
    gallery: [
      {
        src: '/images/products/corporate-gift.jpg',
        label: 'Caja de regalo',
        alt: 'Set de regalo corporativo 1011 café con prensa francesa, drips y flores secas',
      },
    ],
    optionType: 'none',
    optionHeading: 'Presentación',
    options: ['Presentación estándar lista para regalar'],
    featured: false,
    isAvailable: true,
    sortOrder: 6,
  },
];

export function formatUSD(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function validateOption(options: string[], optionLabel?: string): string {
  if (!options.length) return 'Estándar';
  if (!optionLabel) return options[0];
  return options.find((opt) => opt === optionLabel) ?? options[0];
}

// El Salvador is UTC-6 year-round
const SV_OFFSET_MS = -6 * 60 * 60 * 1000;

export function generateOrderCode(): string {
  const svNow = new Date(Date.now() + SV_OFFSET_MS);
  const year = svNow.getUTCFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `1011-${year}-${suffix}`;
}

export function serializeProduct(row: {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  description: string;
  price: number;
  weightLabel: string;
  process: string | null;
  roastLevel: string | null;
  farm: string | null;
  producer: string | null;
  altitude: string | null;
  harvest: string | null;
  lotCode: string | null;
  origin: string;
  tastingNotesJson: string;
  imageUrl: string;
  galleryJson: string;
  optionType: string;
  optionHeading: string;
  optionsJson: string;
  featured: boolean;
  isAvailable: boolean;
  sortOrder: number;
}): ProductDTO {
  const parsedGallery = safeJsonParse<ProductGalleryImage[]>(row.galleryJson, []);
  const gallery =
    parsedGallery.length > 0
      ? parsedGallery
      : [{ src: row.imageUrl, label: 'Vista principal', alt: row.name }];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    category: (row.category as ProductCategory) || 'roasted',
    categoryLabel: row.categoryLabel,
    description: row.description,
    price: row.price,
    weightLabel: row.weightLabel,
    process: row.process,
    roastLevel: row.roastLevel,
    farm: row.farm,
    producer: row.producer,
    altitude: row.altitude,
    harvest: row.harvest,
    lotCode: row.lotCode,
    origin: row.origin,
    tastingNotes: safeJsonParse<string[]>(row.tastingNotesJson, []),
    imageUrl: row.imageUrl,
    gallery,
    optionType: (row.optionType as ProductOptionType) || 'none',
    optionHeading: row.optionHeading,
    options: safeJsonParse<string[]>(row.optionsJson, []),
    featured: row.featured,
    isAvailable: row.isAvailable,
    sortOrder: row.sortOrder,
  };
}

export function serializeZone(row: {
  id: string;
  name: string;
  description: string;
  departmentsJson: string;
  etaLabel: string;
  price: number;
  sortOrder: number;
  isActive: boolean;
}): ShippingZoneDTO {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    departments: safeJsonParse<string[]>(row.departmentsJson, []),
    etaLabel: row.etaLabel,
    price: row.price,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
  };
}
