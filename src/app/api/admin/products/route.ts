import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { serializeProduct } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

const ProductSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().min(2).max(120),
  category: z.enum(['roasted', 'drip', 'gift']),
  categoryLabel: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(600),
  price: z.number().min(0).max(5000),
  weightLabel: z.string().trim().min(1).max(60),
  process: z.string().trim().max(80).nullable().optional(),
  roastLevel: z.string().trim().max(80).nullable().optional(),
  farm: z.string().trim().max(120).nullable().optional(),
  producer: z.string().trim().max(120).nullable().optional(),
  altitude: z.string().trim().max(80).nullable().optional(),
  harvest: z.string().trim().max(40).nullable().optional(),
  lotCode: z.string().trim().max(60).nullable().optional(),
  origin: z.string().trim().max(160).default('El Salvador'),
  tastingNotes: z.array(z.string().trim().min(1)).default([]),
  imageUrl: z.string().trim().min(1).max(500),
  gallery: z
    .array(
      z.object({
        src: z.string().min(1),
        label: z.string().min(1),
        alt: z.string().min(1),
      })
    )
    .default([]),
  optionType: z.enum(['grind', 'variety', 'none']).default('none'),
  optionHeading: z.string().trim().max(80).default('Presentación'),
  options: z.array(z.string().trim().min(1)).default([]),
  featured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  sortOrder: z.number().int().default(10),
});

export async function GET() {
  try {
    await requireAdmin();
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            'Base de datos Neon no conectada aún. Configura DATABASE_URL en .env y ejecuta npm run db:push && npm run db:seed.',
        },
        { status: 503 }
      );
    }

    const products = await prisma.product.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return NextResponse.json({ products: products.map(serializeProduct) });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Error al listar productos.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = ProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos inválidos.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const gallery =
      d.gallery.length > 0
        ? d.gallery
        : [{ src: d.imageUrl, label: 'Vista principal', alt: d.name }];

    const created = await prisma.product.create({
      data: {
        slug: d.slug,
        name: d.name,
        subtitle: d.subtitle,
        category: d.category,
        categoryLabel: d.categoryLabel,
        description: d.description,
        price: d.price,
        weightLabel: d.weightLabel,
        process: d.process || null,
        roastLevel: d.roastLevel || null,
        farm: d.farm || null,
        producer: d.producer || null,
        altitude: d.altitude || null,
        harvest: d.harvest || null,
        lotCode: d.lotCode || null,
        origin: d.origin,
        tastingNotesJson: JSON.stringify(d.tastingNotes),
        imageUrl: d.imageUrl,
        galleryJson: JSON.stringify(gallery),
        optionType: d.optionType,
        optionHeading: d.optionHeading,
        optionsJson: JSON.stringify(d.options),
        featured: d.featured,
        isAvailable: d.isAvailable,
        sortOrder: d.sortOrder,
      },
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    console.error('POST /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'No se pudo crear el producto (verifica que el slug sea único).' },
      { status: 400 }
    );
  }
}
