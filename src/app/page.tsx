import React from 'react';
import { isDatabaseConfigured, prisma, withPrismaRetry } from '@/lib/prisma';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_PUBLIC_SETTINGS,
  DEFAULT_SHIPPING_ZONES,
  serializeProduct,
  serializeZone,
} from '@/lib/catalog';
import { StorefrontClient } from '@/components/store/StorefrontClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let products = DEFAULT_PRODUCTS;
  let zones = DEFAULT_SHIPPING_ZONES;
  let settings = DEFAULT_PUBLIC_SETTINGS;
  let source: 'database' | 'fallback' = 'fallback';

  if (isDatabaseConfigured()) {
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
          prisma.businessSettings.findUnique({ where: { id: 'default' } }),
        ])
      );

      if (productsRaw.length > 0) products = productsRaw.map(serializeProduct);
      if (zonesRaw.length > 0) zones = zonesRaw.map(serializeZone);
      if (settingsRow) {
        settings = {
          businessName: settingsRow.businessName,
          whatsappPhone: settingsRow.whatsappPhone,
          instagramHandle: settingsRow.instagramHandle,
          freeShippingThreshold: settingsRow.freeShippingThreshold,
          orderNoticeText: settingsRow.orderNoticeText,
        };
      }
      source = 'database';
    } catch (error) {
      console.warn('HomePage DB fallback:', error instanceof Error ? error.message : error);
    }
  }

  return (
    <StorefrontClient
      initialProducts={products}
      initialZones={zones}
      initialSettings={settings}
      initialSource={source}
    />
  );
}
