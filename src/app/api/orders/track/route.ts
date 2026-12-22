import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Base de datos Neon no conectada aún. Configura DATABASE_URL en .env.',
      },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code')?.trim().toUpperCase();

    if (!code) {
      return NextResponse.json(
        { error: 'Ingresa un código de pedido para consultar.' },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { code },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'No encontramos ningún pedido con ese código.' },
        { status: 404 }
      );
    }

    // Sanitized public tracking payload (excludes adminNotes and bank account details)
    return NextResponse.json({
      order: {
        code: order.code,
        status: order.status,
        customerName: order.customerName,
        zoneName: order.zoneName,
        etaLabel: order.etaLabel,
        department: order.department,
        municipality: order.municipality,
        addressLine: order.addressLine,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotal: order.subtotal,
        shippingFee: order.shippingFee,
        freeShippingApplied: order.freeShippingApplied,
        total: order.total,
        finalTotal: order.finalTotal,
        rejectionReason: order.rejectionReason,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: order.items,
      },
    });
  } catch (error) {
    console.error('GET /api/orders/track error:', error);
    return NextResponse.json(
      { error: 'Error al consultar el estado del pedido.' },
      { status: 500 }
    );
  }
}
