import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { getShippingConfig, listOrders } from '@/lib/db';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

async function DynamicAdminDashboard() {
  await connection();
  const { orders, stats } = listOrders();
  const shippingConfig = getShippingConfig();

  return (
    <AdminDashboardClient
      initialOrders={orders}
      initialStats={stats}
      initialShippingConfig={shippingConfig}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm font-medium text-[var(--ink-secondary)]">
          Cargando panel de pedidos...
        </div>
      }
    >
      <DynamicAdminDashboard />
    </Suspense>
  );
}
