import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import {
  buildRoasteryToCustomerMessage,
  buildWhatsappLink,
} from '@/lib/whatsapp';
import {
  getSiteBaseUrl,
  sendOrderStatusCustomerEmail,
} from '@/lib/email';

const UpdateOrderSchema = z.object({
  status: z
    .enum([
      'PENDING',
      'ACCEPTED',
      'IN_PREPARATION',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'REJECTED',
    ])
    .optional(),
  paymentStatus: z.enum(['PENDING', 'PAID']).optional(),
  finalTotal: z.number().min(0).max(10000).nullable().optional(),
  adminNotes: z.string().max(1000).nullable().optional(),
  rejectionReason: z.string().max(500).nullable().optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido no encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Error al obtener el pedido.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = UpdateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos al actualizar pedido.' },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Pedido no encontrado.' },
        { status: 404 }
      );
    }

    const d = parsed.data;
    if (
      d.status === 'REJECTED' &&
      !(d.rejectionReason ?? existing.rejectionReason)?.trim()
    ) {
      return NextResponse.json(
        { error: 'Indica el motivo del rechazo para avisar al cliente.' },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(d.status !== undefined && { status: d.status }),
        ...(d.paymentStatus !== undefined && { paymentStatus: d.paymentStatus }),
        ...(d.finalTotal !== undefined && { finalTotal: d.finalTotal }),
        ...(d.adminNotes !== undefined && { adminNotes: d.adminNotes }),
        ...(d.rejectionReason !== undefined && {
          rejectionReason: d.rejectionReason,
        }),
      },
      include: { items: true },
    });

    const settings = await prisma.businessSettings.findUnique({
      where: { id: 'default' },
    });

    const bankInfo = {
      bankName: settings?.bankName ?? 'Banco Agrícola',
      bankAccountType: settings?.bankAccountType ?? 'Cuenta de Ahorros',
      bankAccountNumber:
        settings?.bankAccountNumber ?? '0000-0000-0000 (Configurar en Admin)',
      bankAccountHolder: settings?.bankAccountHolder ?? '1011 café',
    };

    const trackingUrl = `${getSiteBaseUrl()}/seguimiento?code=${encodeURIComponent(
      updated.code
    )}`;

    const whatsappMessage = buildRoasteryToCustomerMessage({
      order: updated,
      status: updated.status,
      ...bankInfo,
      trackingUrl,
    });
    const customerWhatsappUrl = buildWhatsappLink(
      updated.customerPhone,
      whatsappMessage
    );

    const statusChanged = d.status !== undefined && d.status !== existing.status;
    const emailNotification = statusChanged
      ? await sendOrderStatusCustomerEmail({
          order: updated,
          status: updated.status,
          ...bankInfo,
        })
      : { attempted: false, sent: false };

    return NextResponse.json({
      order: updated,
      customerWhatsappUrl,
      emailNotification,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    console.error('PATCH /api/admin/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el pedido.' },
      { status: 500 }
    );
  }
}
