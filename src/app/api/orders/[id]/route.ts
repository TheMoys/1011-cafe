import { NextResponse } from 'next/server';
import { updateOrderStatus } from '@/lib/db';
import type { OrderStatus, PaymentStatus } from '@/lib/catalog';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'ID de orden inválido' }, { status: 400 });
    }

    const body = (await request.json()) as {
      status?: OrderStatus;
      paymentStatus?: PaymentStatus;
    };

    const updated = updateOrderStatus(numericId, {
      status: body.status,
      paymentStatus: body.paymentStatus,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al actualizar orden' },
      { status: 400 }
    );
  }
}
