import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { getShippingConfig } from '@/lib/db';
import { StorefrontClient } from '@/components/store/StorefrontClient';

async function DynamicStorefront() {
  await connection();
  const initialShippingConfig = getShippingConfig();
  return <StorefrontClient initialShippingConfig={initialShippingConfig} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm font-medium text-[var(--ink-secondary)]">
          Cargando 1011 café...
        </div>
      }
    >
      <DynamicStorefront />
    </Suspense>
  );
}
