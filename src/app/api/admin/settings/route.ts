import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { serializeZone } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

const UpdateSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120).optional(),
  whatsappPhone: z.string().trim().min(8).max(25).optional(),
  instagramHandle: z.string().trim().min(2).max(60).optional(),
  bankName: z.string().trim().min(2).max(120).optional(),
  bankAccountType: z.string().trim().min(2).max(120).optional(),
  bankAccountNumber: z.string().trim().min(2).max(120).optional(),
  bankAccountHolder: z.string().trim().min(2).max(120).optional(),
  freeShippingThreshold: z.number().min(0).max(5000).optional(),
  orderNoticeText: z.string().trim().min(5).max(500).optional(),
  zones: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().trim().min(2).max(120).optional(),
        etaLabel: z.string().trim().min(1).max(40).optional(),
        price: z.number().min(0).max(200),
        isActive: z.boolean().optional(),
      })
    )
    .optional(),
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

    const [settings, zones] = await Promise.all([
      prisma.businessSettings.findUnique({ where: { id: 'default' } }),
      prisma.shippingZone.findMany({ orderBy: [{ sortOrder: 'asc' }] }),
    ]);

    if (!settings) {
      return NextResponse.json(
        { error: 'Configuración no inicializada. Ejecuta npm run db:seed.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      settings,
      zones: zones.map(serializeZone),
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Error al cargar configuración.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = UpdateSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos inválidos.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const settings = await prisma.businessSettings.upsert({
      where: { id: 'default' },
      update: {
        ...(d.businessName !== undefined && { businessName: d.businessName }),
        ...(d.whatsappPhone !== undefined && { whatsappPhone: d.whatsappPhone }),
        ...(d.instagramHandle !== undefined && {
          instagramHandle: d.instagramHandle,
        }),
        ...(d.bankName !== undefined && { bankName: d.bankName }),
        ...(d.bankAccountType !== undefined && {
          bankAccountType: d.bankAccountType,
        }),
        ...(d.bankAccountNumber !== undefined && {
          bankAccountNumber: d.bankAccountNumber,
        }),
        ...(d.bankAccountHolder !== undefined && {
          bankAccountHolder: d.bankAccountHolder,
        }),
        ...(d.freeShippingThreshold !== undefined && {
          freeShippingThreshold: d.freeShippingThreshold,
        }),
        ...(d.orderNoticeText !== undefined && {
          orderNoticeText: d.orderNoticeText,
        }),
      },
      create: {
        id: 'default',
        businessName: d.businessName ?? '1011 café',
        whatsappPhone: d.whatsappPhone ?? '50376160640',
        instagramHandle: d.instagramHandle ?? '@1011cafe.sv',
        bankName: d.bankName ?? 'Banco Agrícola',
        bankAccountType: d.bankAccountType ?? 'Cuenta de Ahorros',
        bankAccountNumber: d.bankAccountNumber ?? '0000-0000-0000',
        bankAccountHolder: d.bankAccountHolder ?? '1011 café',
        freeShippingThreshold: d.freeShippingThreshold ?? 50,
        orderNoticeText:
          d.orderNoticeText ??
          'Coordinamos tu pago por transferencia, link de pago Visa/Mastercard o efectivo. Envío gratis en pedidos desde $50.',
      },
    });

    if (Array.isArray(d.zones)) {
      for (const z of d.zones) {
        await prisma.shippingZone.update({
          where: { id: z.id },
          data: {
            price: z.price,
            ...(z.name !== undefined && { name: z.name }),
            ...(z.etaLabel !== undefined && { etaLabel: z.etaLabel }),
            ...(z.isActive !== undefined && { isActive: z.isActive }),
          },
        });
      }
    }

    const zones = await prisma.shippingZone.findMany({
      orderBy: [{ sortOrder: 'asc' }],
    });

    return NextResponse.json({
      settings,
      zones: zones.map(serializeZone),
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    console.error('PATCH /api/admin/settings error:', error);
    return NextResponse.json(
      { error: 'No se pudo guardar la configuración.' },
      { status: 500 }
    );
  }
}
