'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { CatalogSection } from './CatalogSection';
import { PurposeAndProcessSection } from './PurposeAndProcessSection';
import { EventsAndFooter } from './EventsAndFooter';
import { CartCheckoutDrawer, type CartItem } from './CartCheckoutDrawer';
import type {
  ProductDTO,
  PublicSettingsDTO,
  ShippingZoneDTO,
} from '@/lib/catalog';

const CART_STORAGE_KEY = 'cafe1011_cart_v1';

interface StorefrontClientProps {
  initialProducts: ProductDTO[];
  initialZones: ShippingZoneDTO[];
  initialSettings: PublicSettingsDTO;
  initialSource?: 'database' | 'fallback';
}

export function StorefrontClient({
  initialProducts,
  initialZones,
  initialSettings,
  initialSource = 'database',
}: StorefrontClientProps) {
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [zones, setZones] = useState<ShippingZoneDTO[]>(initialZones);
  const [settings, setSettings] = useState<PublicSettingsDTO>(initialSettings);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        }
      } catch {
        // Ignore malformed storage
      }
      setHydrated(true);
    }, 0);

    if (initialSource === 'fallback') {
      fetch('/api/catalog')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.products?.length) setProducts(data.products);
          if (data?.zones?.length) setZones(data.zones);
          if (data?.settings) setSettings(data.settings);
        })
        .catch(() => {});
    }

    return () => window.clearTimeout(hydrateTimer);
  }, [initialSource]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart, hydrated]);

  const addToCart = (product: ProductDTO, optionLabel: string, quantity = 1) => {
    const key = `${product.id}__${optionLabel}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(50, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          subtitle: product.subtitle,
          optionLabel,
          unitPrice: product.price,
          quantity,
          image: product.gallery[0]?.src ?? product.imageUrl,
        },
      ];
    });
  };

  const handleQuickAddFromHero = (product: ProductDTO, optionLabel: string) => {
    addToCart(product, optionLabel, 1);
    setDrawerOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, Math.min(50, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 100
      ) / 100,
    [cart]
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        itemCount={itemCount}
        subtotal={subtotal}
        onOpenCart={() => setDrawerOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          products={products}
          freeShippingThreshold={settings.freeShippingThreshold}
          onQuickAdd={handleQuickAddFromHero}
        />
        <CatalogSection products={products} onAddToCart={addToCart} />
        <PurposeAndProcessSection
          zones={zones}
          freeShippingThreshold={settings.freeShippingThreshold}
        />
        <EventsAndFooter />
      </main>

      <CartCheckoutDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={cart}
        zones={zones}
        settings={settings}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
