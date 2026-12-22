import { NextResponse } from 'next/server';
import { isDatabaseConfigured, prisma, withPrismaRetry } from '@/lib/prisma';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_PUBLIC_SETTINGS,
  DEFAULT_SHIPPING_ZONES,
  serializeProduct,
  serializeZone,
} from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      products: DEFAULT_PRODUCTS,
      zones: DEFAULT_SHIPPING_ZONES,
      settings: DEFAULT_PUBLIC_SETTINGS,
      source: 'fallback',
    });
  }

  try {
    const [productsRaw, zonesRaw, settingsRow] = await withPrismaRetry(() =>
      Promise.all([
        prisma.product.findMany({
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        }),
        prisma.shippingZone.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: 'asc' }],
        }),
        prisma.businessSettings.findUnique({
          where: { id: 'default' },
        }),
      ])
    );

    const products =
      productsRaw.length > 0 ? productsRaw.map(serializeProduct) : DEFAULT_PRODUCTS;
    const zones =
      zonesRaw.length > 0 ? zonesRaw.map(serializeZone) : DEFAULT_SHIPPING_ZONES;

    const settings = settingsRow
      ? {
          businessName: settingsRow.businessName,
          whatsappPhone: settingsRow.whatsappPhone,
          instagramHandle: settingsRow.instagramHandle,
          freeShippingThreshold: settingsRow.freeShippingThreshold,
          orderNoticeText: settingsRow.orderNoticeText,
        }
      : DEFAULT_PUBLIC_SETTINGS;

    return NextResponse.json({
      products,
      zones,
      settings,
      source: 'database',
    });
  } catch (error) {
    console.warn('GET /api/catalog fallback:', error instanceof Error ? error.message : error);
    return NextResponse.json({
      products: DEFAULT_PRODUCTS,
      zones: DEFAULT_SHIPPING_ZONES,
      settings: DEFAULT_PUBLIC_SETTINGS,
      source: 'fallback',
    });
  }
}
