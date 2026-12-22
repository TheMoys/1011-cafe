import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { serializeProduct } from '@/lib/catalog';

const PatchProductSchema = z.object({
  slug: z.string().trim().min(2).max(100).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().min(2).max(120).optional(),
  category: z.enum(['roasted', 'drip', 'gift']).optional(),
  categoryLabel: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(2).max(600).optional(),
  price: z.number().min(0).max(5000).optional(),
  weightLabel: z.string().trim().min(1).max(60).optional(),
  process: z.string().trim().max(80).nullable().optional(),
  roastLevel: z.string().trim().max(80).nullable().optional(),
  farm: z.string().trim().max(120).nullable().optional(),
  producer: z.string().trim().max(120).nullable().optional(),
  altitude: z.string().trim().max(80).nullable().optional(),
  harvest: z.string().trim().max(40).nullable().optional(),
  lotCode: z.string().trim().max(60).nullable().optional(),
  origin: z.string().trim().max(160).optional(),
  tastingNotes: z.array(z.string().trim().min(1)).optional(),
  imageUrl: z.string().trim().min(1).max(500).optional(),
  gallery: z
    .array(
      z.object({
        src: z.string().min(1),
        label: z.string().min(1),
        alt: z.string().min(1),
      })
    )
    .optional(),
  optionType: z.enum(['grind', 'variety', 'none']).optional(),
  optionHeading: z.string().trim().max(80).optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  featured: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = PatchProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos inválidos.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(d.slug !== undefined && { slug: d.slug }),
        ...(d.name !== undefined && { name: d.name }),
        ...(d.subtitle !== undefined && { subtitle: d.subtitle }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.categoryLabel !== undefined && { categoryLabel: d.categoryLabel }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.price !== undefined && { price: d.price }),
        ...(d.weightLabel !== undefined && { weightLabel: d.weightLabel }),
        ...(d.process !== undefined && { process: d.process || null }),
        ...(d.roastLevel !== undefined && { roastLevel: d.roastLevel || null }),
        ...(d.farm !== undefined && { farm: d.farm || null }),
        ...(d.producer !== undefined && { producer: d.producer || null }),
        ...(d.altitude !== undefined && { altitude: d.altitude || null }),
        ...(d.harvest !== undefined && { harvest: d.harvest || null }),
        ...(d.lotCode !== undefined && { lotCode: d.lotCode || null }),
        ...(d.origin !== undefined && { origin: d.origin }),
        ...(d.tastingNotes !== undefined && {
          tastingNotesJson: JSON.stringify(d.tastingNotes),
        }),
        ...(d.imageUrl !== undefined && { imageUrl: d.imageUrl }),
        ...(d.gallery !== undefined && {
          galleryJson: JSON.stringify(d.gallery),
        }),
        ...(d.optionType !== undefined && { optionType: d.optionType }),
        ...(d.optionHeading !== undefined && { optionHeading: d.optionHeading }),
        ...(d.options !== undefined && {
          optionsJson: JSON.stringify(d.options),
        }),
        ...(d.featured !== undefined && { featured: d.featured }),
        ...(d.isAvailable !== undefined && { isAvailable: d.isAvailable }),
        ...(d.sortOrder !== undefined && { sortOrder: d.sortOrder }),
      },
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'No se pudo actualizar el producto.' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'No se pudo eliminar el producto.' },
      { status: 400 }
    );
  }
}
