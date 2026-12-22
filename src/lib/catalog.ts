export type ProductCategory = 'roasted' | 'drip' | 'gift';
export type ProductOptionType = 'grind' | 'variety' | 'none';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  weightLabel: string;
  process?: string;
  roastLevel?: string;
  farm?: string;
  producer?: string;
  altitude?: string;
  harvest?: string;
  lotCode?: string;
  origin?: string;
  tastingNotes: string[];
  description: string;
  optionType: ProductOptionType;
  optionHeading: string;
  options: string[];
  images: { src: string; label: string; alt: string }[];
  featured?: boolean;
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

export const PRODUCTS: Product[] = [
  {
    id: 'pacamara-340',
    name: 'Pacamara',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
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
    description:
      'Lote de altura cultivado en La Palma, Chalatenango. Balance dulce con acidez cítrica brillante a mandarina y un cuerpo sedoso limpio.',
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    options: GRIND_OPTIONS,
    images: [
      {
        src: '/images/products/pacamara-bag.jpg',
        label: 'Bolsa 340 g',
        alt: 'Bolsa de café tostado 1011 café Pacamara Finca Génesis 340 g',
      },
    ],
    featured: true,
  },
  {
    id: 'bourbon-rojo-340',
    name: 'Bourbon Rojo',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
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
    description:
      'Cultivado en la cordillera Apaneca-Ilamatepec. Cuerpo limpio, jugoso y cremoso con notas de miel, caramelo y fruta de hueso, con resabio largo.',
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    options: GRIND_OPTIONS,
    images: [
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
    featured: true,
  },
  {
    id: 'geisha-340',
    name: 'Geisha',
    subtitle: 'Café Tostado · 340 g',
    category: 'roasted',
    categoryLabel: 'Café Tostado · 340 g',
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
    description:
      'Proceso natural de micro-lote en Finca Mileydi. Taza aromática y expresiva con notas tropicales a maracuyá, mandarina y té floral.',
    optionType: 'grind',
    optionHeading: 'Nivel de molienda',
    options: GRIND_OPTIONS,
    images: [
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
    featured: true,
  },
  {
    id: 'drip-individual',
    name: 'Drip Coffee Individual',
    subtitle: 'Sobre individual · 12 g',
    category: 'drip',
    categoryLabel: 'Drip Coffee · 12 g',
    price: 2.0,
    weightLabel: '12 g',
    origin: 'Pequeños lotes · El Salvador',
    tastingNotes: ['Listo en 2 minutos', '180–200 ml de agua', 'Sin equipo adicional'],
    description:
      'Sobre individual de filtro portátil (12 g). Colócalo en tu taza, vierte agua caliente y disfruta café de especialidad en cualquier lugar.',
    optionType: 'variety',
    optionHeading: 'Elige tu variedad',
    options: VARIETY_OPTIONS,
    images: [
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
  },
  {
    id: 'caja-5-drips',
    name: 'Caja de 5 Drips',
    subtitle: '5 sobres individuales · 12 g c/u',
    category: 'gift',
    categoryLabel: 'Cajas & Regalos',
    price: 10.0,
    weightLabel: '5 × 12 g',
    origin: 'Pequeños lotes · El Salvador',
    tastingNotes: ['5 sobres de 12 g', 'Guía de preparación impresa', 'Ideal para viaje u oficina'],
    description:
      'Caja presentación con 5 sobres individuales de drip coffee (12 g c/u). Selecciona tu variedad favorita para acompañar una pausa especial.',
    optionType: 'variety',
    optionHeading: 'Elige la variedad de tu caja',
    options: VARIETY_OPTIONS,
    images: [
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
  },
  {
    id: 'regalo-corporativo',
    name: 'Regalo Corporativo',
    subtitle: 'Prensa 350 ml + 5 drips 23 g + flores',
    category: 'gift',
    categoryLabel: 'Cajas & Regalos',
    price: 45.0,
    weightLabel: 'Set completo',
    origin: 'Presentación lista para regalar · Emitimos CCF',
    tastingNotes: ['Prensa 350 ml', '5 drips de 23 g (2 tazas c/u)', 'Ramo de flores secas'],
    description:
      'Un detalle que se comparte. Incluye prensa de café de 350 ml, 5 drips de 23 g cada uno para 2 tazas y ramo de flores secas en caja lista para regalar.',
    optionType: 'none',
    optionHeading: 'Presentación',
    options: ['Presentación estándar lista para regalar'],
    images: [
      {
        src: '/images/products/corporate-gift.jpg',
        label: 'Caja de regalo',
        alt: 'Set de regalo corporativo 1011 café con prensa francesa, drips y flores secas',
      },
    ],
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function validateOption(product: Product, optionLabel?: string): string {
  if (!optionLabel) {
    return product.options[0];
  }
  const exact = product.options.find((opt) => opt === optionLabel);
  return exact ?? product.options[0];
}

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

export interface ShippingZone {
  id: string;
  name: string;
  description: string;
  departments: string[];
  etaLabel: string;
  price: number;
  sortOrder: number;
}

export interface ShippingConfig {
  freeShippingThreshold: number;
  zones: ShippingZone[];
}

export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'preparando'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export type PaymentMethod = 'transferencia' | 'link_pago' | 'efectivo';
export type PaymentStatus = 'por_coordinar' | 'pagado';

export interface OrderItem {
  productId: string;
  name: string;
  subtitle: string;
  optionLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  image: string;
}

export interface Order {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  zoneId: string;
  zoneName: string;
  etaLabel: string;
  department: string;
  municipality: string;
  addressLine: string;
  referenceNote: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  requiresCcf: boolean;
  ccfTaxName: string;
  ccfNitNrc: string;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  freeShippingApplied: boolean;
  total: number;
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

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  pendiente: {
    label: 'Pendiente',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
  },
  confirmado: {
    label: 'Confirmado',
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
  },
  preparando: {
    label: 'En tueste / empaque',
    bg: 'bg-blue-50',
    text: 'text-blue-900',
    border: 'border-blue-200',
  },
  enviado: {
    label: 'En camino',
    bg: 'bg-indigo-50',
    text: 'text-indigo-900',
    border: 'border-indigo-200',
  },
  entregado: {
    label: 'Entregado',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
  },
  cancelado: {
    label: 'Cancelado',
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  transferencia: 'Transferencia bancaria',
  link_pago: 'Link de pago (Visa / Mastercard)',
  efectivo: 'Efectivo al recibir',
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
