import { NextResponse } from 'next/server';
import { createOrder, listOrders, type CreateOrderInput } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') ?? undefined;
    const query = searchParams.get('q') ?? undefined;
    const result = listOrders({ status, query });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al consultar pedidos' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderInput;
    const order = createOrder(body);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'No se pudo procesar el pedido' },
      { status: 400 }
    );
  }
}
