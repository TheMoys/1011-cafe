import { NextResponse } from 'next/server';
import { getShippingConfig, updateShippingConfig } from '@/lib/db';

export async function GET() {
  try {
    const config = getShippingConfig();
    return NextResponse.json(config);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al obtener tarifas de envío' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const updated = updateShippingConfig({
      freeShippingThreshold:
        typeof body.freeShippingThreshold === 'number'
          ? body.freeShippingThreshold
          : undefined,
      zones: Array.isArray(body.zones) ? body.zones : undefined,
    });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al actualizar tarifas de envío' },
      { status: 400 }
    );
  }
}
