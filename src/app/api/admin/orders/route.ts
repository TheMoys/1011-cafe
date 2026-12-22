import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { roundCurrency, type OrderStats } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status')?.trim();
    const search = searchParams.get('search')?.trim();

    const allOrders = await prisma.order.findMany({
      include: { items: true },
      orderBy: [{ createdAt: 'desc' }],
    });

    const stats: OrderStats = {
      totalOrders: allOrders.length,
      pendingOrders: allOrders.filter((o) => o.status === 'PENDING').length,
      activeOrders: allOrders.filter((o) =>
        ['ACCEPTED', 'IN_PREPARATION', 'OUT_FOR_DELIVERY'].includes(o.status)
      ).length,
      deliveredOrders: allOrders.filter((o) => o.status === 'DELIVERED').length,
      totalRevenue: roundCurrency(
        allOrders
          .filter((o) => o.status !== 'REJECTED')
          .reduce((sum, o) => sum + (o.finalTotal ?? o.total), 0)
      ),
    };

    let filtered = allOrders;
    if (status && status !== 'ALL') {
      filtered = filtered.filter((o) => o.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.code.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          o.department.toLowerCase().includes(q) ||
          o.municipality.toLowerCase().includes(q) ||
          o.zoneName.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ orders: filtered, stats });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    console.error('GET /api/admin/orders error:', error);
    return NextResponse.json(
      { error: 'Error al cargar pedidos.' },
      { status: 500 }
    );
  }
}
