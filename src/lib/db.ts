import fs from 'node:fs';
import path from 'node:path';
import {
  getProductById,
  validateOption,
  type Order,
  type OrderItem,
  type OrderStats,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
  type ShippingConfig,
  type ShippingZone,
} from './catalog';

interface SqliteStatement {
  run: (...params: unknown[]) => { lastInsertRowid: number | bigint; changes: number };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

const globalForDb = globalThis as unknown as {
  __cafe1011Db?: SqliteDatabase;
};

const DEFAULT_ZONES: ShippingZone[] = [
  {
    id: 'amss',
    name: 'San Salvador Metropolitano (AMSS)',
    description: 'San Salvador, Antiguo Cuscatlán, Santa Tecla, Soyapango, Mejicanos y alrededores.',
    departments: ['San Salvador', 'La Libertad'],
    etaLabel: '24 h',
    price: 3.0,
    sortOrder: 1,
  },
  {
    id: 'periferia',
    name: 'San Salvador Periferia y La Libertad',
    description: 'Lourdes Colón, Zaragoza, Nuevo Cuscatlán, Surf City / La Libertad y norte de San Salvador.',
    departments: ['La Libertad', 'San Salvador'],
    etaLabel: '24 h',
    price: 3.5,
    sortOrder: 2,
  },
  {
    id: 'occidente',
    name: 'Zona Occidental',
    description: 'Santa Ana, Sonsonate (Juayúa, Nahuizalco, Sonsonate) y Ahuachapán.',
    departments: ['Santa Ana', 'Sonsonate', 'Ahuachapán'],
    etaLabel: '48–72 h',
    price: 4.25,
    sortOrder: 3,
  },
  {
    id: 'central',
    name: 'Zona Central y Paracentral',
    description: 'Chalatenango (La Palma), Cuscatlán, La Paz, Cabañas y San Vicente.',
    departments: ['Chalatenango', 'Cuscatlán', 'La Paz', 'Cabañas', 'San Vicente'],
    etaLabel: '48–72 h',
    price: 4.5,
    sortOrder: 4,
  },
  {
    id: 'oriente',
    name: 'Zona Oriental',
    description: 'San Miguel, Usulután, Morazán y La Unión.',
    departments: ['San Miguel', 'Usulután', 'Morazán', 'La Unión'],
    etaLabel: '48–72 h',
    price: 5.25,
    sortOrder: 5,
  },
];

function getSqliteModule(): { DatabaseSync: new (dbPath: string) => SqliteDatabase } {
  const proc = process as unknown as {
    getBuiltinModule?: (name: string) => { DatabaseSync: new (dbPath: string) => SqliteDatabase };
  };
  if (typeof proc.getBuiltinModule === 'function') {
    const mod = proc.getBuiltinModule('node:sqlite');
    if (mod?.DatabaseSync) {
      return mod;
    }
  }
  throw new Error('node:sqlite no está disponible en este entorno Node.js');
}

function initDatabase(): SqliteDatabase {
  const dataDir = path.join(process.cwd(), 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, '1011cafe.sqlite');
  const { DatabaseSync } = getSqliteModule();
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS shipping_zones (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      departments_json TEXT NOT NULL,
      eta_label TEXT NOT NULL,
      price REAL NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      zone_id TEXT NOT NULL,
      zone_name TEXT NOT NULL,
      eta_label TEXT NOT NULL,
      department TEXT NOT NULL,
      municipality TEXT NOT NULL,
      address_line TEXT NOT NULL,
      reference_note TEXT DEFAULT '',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'por_coordinar',
      status TEXT NOT NULL DEFAULT 'pendiente',
      requires_ccf INTEGER NOT NULL DEFAULT 0,
      ccf_tax_name TEXT DEFAULT '',
      ccf_nit_nrc TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping_cost REAL NOT NULL,
      free_shipping_applied INTEGER NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  db.prepare(
    `INSERT OR IGNORE INTO store_settings (key, value) VALUES ('free_shipping_threshold', '50')`
  ).run();

  const countRow = db.prepare(`SELECT COUNT(*) AS cnt FROM shipping_zones`).get();
  if (Number(countRow?.cnt ?? 0) === 0) {
    const insertZone = db.prepare(`
      INSERT INTO shipping_zones (id, name, description, departments_json, eta_label, price, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const z of DEFAULT_ZONES) {
      insertZone.run(
        z.id,
        z.name,
        z.description,
        JSON.stringify(z.departments),
        z.etaLabel,
        z.price,
        z.sortOrder
      );
    }
  }

  return db;
}

export function getDb(): SqliteDatabase {
  if (!globalForDb.__cafe1011Db) {
    globalForDb.__cafe1011Db = initDatabase();
  }
  return globalForDb.__cafe1011Db;
}

function parseZoneRow(row: Record<string, unknown>): ShippingZone {
  let departments: string[] = [];
  try {
    departments = JSON.parse(String(row.departments_json ?? '[]'));
  } catch {
    departments = [];
  }
  return {
    id: String(row.id),
    name: String(row.name),
    description: String(row.description ?? ''),
    departments,
    etaLabel: String(row.eta_label),
    price: Number(row.price),
    sortOrder: Number(row.sort_order),
  };
}

function parseOrderRow(row: Record<string, unknown>): Order {
  let items: OrderItem[] = [];
  try {
    items = JSON.parse(String(row.items_json ?? '[]'));
  } catch {
    items = [];
  }
  return {
    id: Number(row.id),
    orderCode: String(row.order_code),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    customerEmail: String(row.customer_email ?? ''),
    zoneId: String(row.zone_id),
    zoneName: String(row.zone_name),
    etaLabel: String(row.eta_label),
    department: String(row.department),
    municipality: String(row.municipality),
    addressLine: String(row.address_line),
    referenceNote: String(row.reference_note ?? ''),
    paymentMethod: String(row.payment_method) as PaymentMethod,
    paymentStatus: String(row.payment_status) as PaymentStatus,
    status: String(row.status) as OrderStatus,
    requiresCcf: Boolean(row.requires_ccf),
    ccfTaxName: String(row.ccf_tax_name ?? ''),
    ccfNitNrc: String(row.ccf_nit_nrc ?? ''),
    notes: String(row.notes ?? ''),
    items,
    subtotal: Number(row.subtotal),
    shippingCost: Number(row.shipping_cost),
    freeShippingApplied: Boolean(row.free_shipping_applied),
    total: Number(row.total),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function getShippingConfig(): ShippingConfig {
  const db = getDb();
  const thresholdRow = db
    .prepare(`SELECT value FROM store_settings WHERE key = 'free_shipping_threshold'`)
    .get();
  const freeShippingThreshold = Number(thresholdRow?.value ?? 50);
  const zoneRows = db
    .prepare(`SELECT * FROM shipping_zones ORDER BY sort_order ASC`)
    .all();
  return {
    freeShippingThreshold: Number.isFinite(freeShippingThreshold) ? freeShippingThreshold : 50,
    zones: zoneRows.map(parseZoneRow),
  };
}

export function updateShippingConfig(input: {
  freeShippingThreshold?: number;
  zones?: Array<{ id: string; price: number; etaLabel?: string; name?: string }>;
}): ShippingConfig {
  const db = getDb();

  if (typeof input.freeShippingThreshold === 'number' && input.freeShippingThreshold >= 0) {
    const cleanThreshold = Math.round(input.freeShippingThreshold * 100) / 100;
    db.prepare(
      `INSERT INTO store_settings (key, value) VALUES ('free_shipping_threshold', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    ).run(String(cleanThreshold));
  }

  if (Array.isArray(input.zones)) {
    const stmt = db.prepare(`
      UPDATE shipping_zones
      SET price = ?, eta_label = COALESCE(?, eta_label), name = COALESCE(?, name)
      WHERE id = ?
    `);
    for (const z of input.zones) {
      if (!z.id || typeof z.price !== 'number' || z.price < 0 || !Number.isFinite(z.price)) {
        continue;
      }
      const cleanPrice = Math.round(z.price * 100) / 100;
      stmt.run(cleanPrice, z.etaLabel?.trim() || null, z.name?.trim() || null, z.id);
    }
  }

  return getShippingConfig();
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  zoneId: string;
  department: string;
  municipality: string;
  addressLine: string;
  referenceNote?: string;
  paymentMethod: PaymentMethod;
  requiresCcf?: boolean;
  ccfTaxName?: string;
  ccfNitNrc?: string;
  notes?: string;
  items: Array<{
    productId: string;
    optionLabel?: string;
    quantity: number;
  }>;
}

const VALID_PAYMENT_METHODS = new Set<PaymentMethod>(['transferencia', 'link_pago', 'efectivo']);
const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'pendiente',
  'confirmado',
  'preparando',
  'enviado',
  'entregado',
  'cancelado',
]);
const VALID_PAYMENT_STATUSES = new Set<PaymentStatus>(['por_coordinar', 'pagado']);

export function createOrder(input: CreateOrderInput): Order {
  const db = getDb();

  const customerName = String(input.customerName ?? '').trim();
  const customerPhone = String(input.customerPhone ?? '').trim();
  const customerEmail = String(input.customerEmail ?? '').trim();
  const department = String(input.department ?? '').trim();
  const municipality = String(input.municipality ?? '').trim();
  const addressLine = String(input.addressLine ?? '').trim();
  const referenceNote = String(input.referenceNote ?? '').trim();
  const notes = String(input.notes ?? '').trim();
  const requiresCcf = Boolean(input.requiresCcf);
  const ccfTaxName = String(input.ccfTaxName ?? '').trim();
  const ccfNitNrc = String(input.ccfNitNrc ?? '').trim();

  if (customerName.length < 2) {
    throw new Error('Ingresa tu nombre completo.');
  }
  if (customerPhone.length < 7) {
    throw new Error('Ingresa un número de teléfono o WhatsApp válido.');
  }
  if (!department || !municipality || addressLine.length < 5) {
    throw new Error('Completa el departamento, municipio y dirección exacta de entrega.');
  }
  if (requiresCcf && (!ccfTaxName || !ccfNitNrc)) {
    throw new Error('Para emitir CCF ingresa el nombre o razón social y NIT/NRC.');
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error('Tu pedido debe incluir al menos un producto.');
  }

  const paymentMethod: PaymentMethod = VALID_PAYMENT_METHODS.has(input.paymentMethod)
    ? input.paymentMethod
    : 'transferencia';

  const zoneRow = db
    .prepare(`SELECT * FROM shipping_zones WHERE id = ?`)
    .get(String(input.zoneId ?? ''));
  if (!zoneRow) {
    throw new Error('La zona de envío seleccionada no es válida.');
  }
  const zone = parseZoneRow(zoneRow);

  const normalizedItems: OrderItem[] = [];
  for (const rawItem of input.items) {
    const product = getProductById(String(rawItem.productId ?? ''));
    if (!product) {
      throw new Error(`Producto no encontrado: ${rawItem.productId}`);
    }
    const qty = Math.floor(Number(rawItem.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      throw new Error(`Cantidad inválida para ${product.name}.`);
    }
    const optionLabel = validateOption(product, rawItem.optionLabel);
    const unitPrice = Math.round(product.price * 100) / 100;
    const lineTotal = Math.round(unitPrice * qty * 100) / 100;
    normalizedItems.push({
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle,
      optionLabel,
      quantity: qty,
      unitPrice,
      lineTotal,
      image: product.images[0]?.src ?? '/images/products/pacamara-bag.jpg',
    });
  }

  const subtotal =
    Math.round(normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;

  const { freeShippingThreshold } = getShippingConfig();
  const freeShippingApplied = subtotal >= freeShippingThreshold;
  const shippingCost = freeShippingApplied ? 0 : Math.round(zone.price * 100) / 100;
  const total = Math.round((subtotal + shippingCost) * 100) / 100;

  const now = new Date().toISOString();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const orderCode = `1011-${suffix}`;

  const result = db
    .prepare(
      `INSERT INTO orders (
        order_code, customer_name, customer_phone, customer_email,
        zone_id, zone_name, eta_label, department, municipality, address_line, reference_note,
        payment_method, payment_status, status,
        requires_ccf, ccf_tax_name, ccf_nit_nrc, notes,
        items_json, subtotal, shipping_cost, free_shipping_applied, total,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'por_coordinar', 'pendiente', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      orderCode,
      customerName,
      customerPhone,
      customerEmail,
      zone.id,
      zone.name,
      zone.etaLabel,
      department,
      municipality,
      addressLine,
      referenceNote,
      paymentMethod,
      requiresCcf ? 1 : 0,
      ccfTaxName,
      ccfNitNrc,
      notes,
      JSON.stringify(normalizedItems),
      subtotal,
      shippingCost,
      freeShippingApplied ? 1 : 0,
      total,
      now,
      now
    );

  const inserted = db
    .prepare(`SELECT * FROM orders WHERE id = ?`)
    .get(Number(result.lastInsertRowid));
  if (!inserted) {
    throw new Error('No se pudo recuperar la orden recién creada.');
  }
  return parseOrderRow(inserted);
}

export function listOrders(filters?: { status?: string; query?: string }): {
  orders: Order[];
  stats: OrderStats;
} {
  const db = getDb();
  const allRows = db.prepare(`SELECT * FROM orders ORDER BY id DESC`).all();
  const allOrders = allRows.map(parseOrderRow);

  const stats: OrderStats = {
    totalOrders: allOrders.length,
    pendingOrders: allOrders.filter((o) => o.status === 'pendiente').length,
    activeOrders: allOrders.filter((o) =>
      ['confirmado', 'preparando', 'enviado'].includes(o.status)
    ).length,
    deliveredOrders: allOrders.filter((o) => o.status === 'entregado').length,
    totalRevenue:
      Math.round(
        allOrders
          .filter((o) => o.status !== 'cancelado')
          .reduce((acc, o) => acc + o.total, 0) * 100
      ) / 100,
  };

  let filtered = allOrders;
  const statusFilter = filters?.status?.trim();
  if (statusFilter && statusFilter !== 'todos') {
    filtered = filtered.filter((o) => o.status === statusFilter);
  }

  const q = filters?.query?.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(
      (o) =>
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.department.toLowerCase().includes(q) ||
        o.municipality.toLowerCase().includes(q) ||
        o.zoneName.toLowerCase().includes(q)
    );
  }

  return { orders: filtered, stats };
}

export function updateOrderStatus(
  id: number,
  updates: { status?: OrderStatus; paymentStatus?: PaymentStatus }
): Order | null {
  const db = getDb();
  const existing = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id);
  if (!existing) {
    return null;
  }

  const nextStatus =
    updates.status && VALID_ORDER_STATUSES.has(updates.status)
      ? updates.status
      : (String(existing.status) as OrderStatus);

  const nextPaymentStatus =
    updates.paymentStatus && VALID_PAYMENT_STATUSES.has(updates.paymentStatus)
      ? updates.paymentStatus
      : (String(existing.payment_status) as PaymentStatus);

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE id = ?`
  ).run(nextStatus, nextPaymentStatus, now, id);

  const updated = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id);
  return updated ? parseOrderRow(updated) : null;
}
