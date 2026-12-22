import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_SHIPPING_ZONES,
} from '../src/lib/catalog';
import {
  isCloudinaryConfigured,
  uploadLocalFileToCloudinary,
} from '../src/lib/upload';

try {
  process.loadEnvFile?.('.env');
} catch {
  // .env may not exist when env vars are injected directly by the host
}

const prisma = new PrismaClient();

async function resolveImageUrl(localSrc: string, publicId: string): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return localSrc;
  }
  const cleanRel = localSrc.replace(/^\/+/, '');
  const fullPath = path.join(process.cwd(), 'public', cleanRel);
  const uploadedUrl = await uploadLocalFileToCloudinary(
    fullPath,
    publicId,
    '1011-cafe'
  );
  return uploadedUrl ?? localSrc;
}

async function main() {
  const adminEmail = (
    process.env.ADMIN_EMAIL || 'admin@1011cafe.sv'
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Cafe1011!';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: '1011 Admin',
      passwordHash,
    },
    create: {
      email: adminEmail,
      name: '1011 Admin',
      passwordHash,
    },
  });

  await prisma.businessSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      businessName: '1011 café',
      whatsappPhone: '50376160640',
      instagramHandle: '@1011cafe.sv',
      bankName: 'Banco Agrícola',
      bankAccountType: 'Cuenta de Ahorros',
      bankAccountNumber: '0000-0000-0000 (Actualizar en Admin)',
      bankAccountHolder: '1011 café',
      freeShippingThreshold: 50,
      orderNoticeText:
        'Coordinamos tu pago por transferencia, link de pago Visa/Mastercard o efectivo. Envío gratis en pedidos desde $50.',
    },
  });

  for (const zone of DEFAULT_SHIPPING_ZONES) {
    await prisma.shippingZone.upsert({
      where: { id: zone.id },
      update: {
        name: zone.name,
        description: zone.description,
        departmentsJson: JSON.stringify(zone.departments),
        etaLabel: zone.etaLabel,
        price: zone.price,
        sortOrder: zone.sortOrder,
        isActive: zone.isActive,
      },
      create: {
        id: zone.id,
        name: zone.name,
        description: zone.description,
        departmentsJson: JSON.stringify(zone.departments),
        etaLabel: zone.etaLabel,
        price: zone.price,
        sortOrder: zone.sortOrder,
        isActive: zone.isActive,
      },
    });
  }

  const useCloudinary = isCloudinaryConfigured();
  if (useCloudinary) {
    console.log('Cloudinary configurado: subiendo imágenes del catálogo...');
  }

  const imageCache = new Map<string, string>();
  const getCachedImage = async (localSrc: string) => {
    if (imageCache.has(localSrc)) return imageCache.get(localSrc)!;
    const baseName = path.basename(localSrc, path.extname(localSrc));
    const url = await resolveImageUrl(localSrc, baseName);
    imageCache.set(localSrc, url);
    return url;
  };

  for (const product of DEFAULT_PRODUCTS) {
    const mainImageUrl = await getCachedImage(product.imageUrl);
    const resolvedGallery = [];
    for (const img of product.gallery) {
      resolvedGallery.push({
        ...img,
        src: await getCachedImage(img.src),
      });
    }

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        subtitle: product.subtitle,
        category: product.category,
        categoryLabel: product.categoryLabel,
        description: product.description,
        price: product.price,
        weightLabel: product.weightLabel,
        process: product.process,
        roastLevel: product.roastLevel,
        farm: product.farm,
        producer: product.producer,
        altitude: product.altitude,
        harvest: product.harvest,
        lotCode: product.lotCode,
        origin: product.origin,
        tastingNotesJson: JSON.stringify(product.tastingNotes),
        imageUrl: mainImageUrl,
        galleryJson: JSON.stringify(resolvedGallery),
        optionType: product.optionType,
        optionHeading: product.optionHeading,
        optionsJson: JSON.stringify(product.options),
        featured: product.featured,
        isAvailable: product.isAvailable,
        sortOrder: product.sortOrder,
      },
      create: {
        slug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        category: product.category,
        categoryLabel: product.categoryLabel,
        description: product.description,
        price: product.price,
        weightLabel: product.weightLabel,
        process: product.process,
        roastLevel: product.roastLevel,
        farm: product.farm,
        producer: product.producer,
        altitude: product.altitude,
        harvest: product.harvest,
        lotCode: product.lotCode,
        origin: product.origin,
        tastingNotesJson: JSON.stringify(product.tastingNotes),
        imageUrl: mainImageUrl,
        galleryJson: JSON.stringify(resolvedGallery),
        optionType: product.optionType,
        optionHeading: product.optionHeading,
        optionsJson: JSON.stringify(product.options),
        featured: product.featured,
        isAvailable: product.isAvailable,
        sortOrder: product.sortOrder,
      },
    });
  }

  console.log(
    `Seed completado (${DEFAULT_PRODUCTS.length} productos, ${DEFAULT_SHIPPING_ZONES.length} zonas, admin ${adminEmail}).`
  );
}

main()
  .catch((e) => {
    console.error('Error ejecutando seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
