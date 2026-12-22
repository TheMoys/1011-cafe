import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import {
  DEFAULT_PUBLIC_SETTINGS,
  generateOrderCode,
  roundCurrency,
  serializeProduct,
  validateOption,
} from '@/lib/catalog';
import {
  buildCustomerToRoasteryMessage,
  buildWhatsappLink,
} from '@/lib/whatsapp';
import { sendNewOrderAdminEmail } from '@/lib/email';

const CreateOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Ingresa tu nombre completo.').max(120),
  customerPhone: z
    .string()
    .trim()
    .min(7, 'Ingresa un teléfono o WhatsApp válido.')
    .max(25),
  customerEmail: z
    .string()
    .trim()
    .email('Correo electrónico inválido.')
    .optional()
    .or(z.literal('')),
  zoneId: z.string().trim().min(1, 'Selecciona una zona de envío.'),
  department: z.string().trim().min(2, 'Selecciona un departamento.'),
  municipality: z.string().trim().min(2, 'Ingresa el municipio o distrito.').max(120),
  addressLine: z.string().trim().min(5, 'Ingresa la dirección exacta.').max(350),
  referenceNote: z.string().trim().max(250).optional().default(''),
  paymentMethod: z.enum(['TRANSFER', 'PAYMENT_LINK', 'CASH']).default('TRANSFER'),
  requiresCcf: z.boolean().optional().default(false),
  ccfTaxName: z.string().trim().max(150).optional().default(''),
  ccfNitNrc: z.string().trim().max(60).optional().default(''),
  notes: z.string().trim().max(400).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        optionLabel: z.string().optional(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, 'Agrega al menos un producto a tu pedido.'),
});

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Base de datos Neon no conectada aún. Configura DATABASE_URL en .env y ejecuta npm run db:push && npm run db:seed.',
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = CreateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos de pedido inválidos.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.requiresCcf && (!d.ccfTaxName.trim() || !d.ccfNitNrc.trim())) {
      return NextResponse.json(
        { error: 'Para emitir CCF ingresa la razón social y el NIT/NRC.' },
        { status: 400 }
      );
    }

    const [zone, settingsRow, dbProducts] = await Promise.all([
      prisma.shippingZone.findUnique({ where: { id: d.zoneId } }),
      prisma.businessSettings.findUnique({ where: { id: 'default' } }),
      prisma.product.findMany({ where: { isAvailable: true } }),
    ]);

    if (!zone || !zone.isActive) {
      return NextResponse.json(
        { error: 'La zona de envío seleccionada no está disponible.' },
        { status: 400 }
      );
    }

    const productByIdOrSlug = new Map<string, ReturnType<typeof serializeProduct>>();
    for (const raw of dbProducts) {
      const dto = serializeProduct(raw);
      productByIdOrSlug.set(dto.id, dto);
      productByIdOrSlug.set(dto.slug, dto);
    }

    const normalizedItems: Array<{
      productId: string;
      name: string;
      subtitle: string;
      optionLabel: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      imageUrl: string;
    }> = [];

    for (const item of d.items) {
      const product = productByIdOrSlug.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Producto no disponible o inexistente (${item.productId}).` },
          { status: 400 }
        );
      }

      const optionLabel = validateOption(product.options, item.optionLabel);
      const unitPrice = roundCurrency(product.price);
      const lineTotal = roundCurrency(unitPrice * item.quantity);

      normalizedItems.push({
        productId: product.id,
        name: product.name,
        subtitle: product.subtitle,
        optionLabel,
        quantity: item.quantity,
        unitPrice,
        lineTotal,
        imageUrl: product.imageUrl,
      });
    }

    const subtotal = roundCurrency(
      normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0)
    );
    const threshold =
      settingsRow?.freeShippingThreshold ?? DEFAULT_PUBLIC_SETTINGS.freeShippingThreshold;
    const freeShippingApplied = subtotal >= threshold;
    const shippingFee = freeShippingApplied ? 0 : roundCurrency(zone.price);
    const total = roundCurrency(subtotal + shippingFee);

    let code = generateOrderCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.order.findUnique({ where: { code } });
      if (!exists) break;
      code = generateOrderCode();
    }

    const created = await prisma.order.create({
      data: {
        code,
        status: 'PENDING',
        customerName: d.customerName,
        customerPhone: d.customerPhone,
        customerEmail: d.customerEmail ? d.customerEmail : null,
        zoneId: zone.id,
        zoneName: zone.name,
        etaLabel: zone.etaLabel,
        department: d.department,
        municipality: d.municipality,
        addressLine: d.addressLine,
        referenceNote: d.referenceNote || null,
        paymentMethod: d.paymentMethod,
        paymentStatus: 'PENDING',
        requiresCcf: d.requiresCcf,
        ccfTaxName: d.requiresCcf ? d.ccfTaxName : null,
        ccfNitNrc: d.requiresCcf ? d.ccfNitNrc : null,
        notes: d.notes || null,
        subtotal,
        shippingFee,
        freeShippingApplied,
        total,
        items: {
          create: normalizedItems,
        },
      },
      include: { items: true },
    });

    const whatsappPhone =
      settingsRow?.whatsappPhone ?? DEFAULT_PUBLIC_SETTINGS.whatsappPhone;
    const whatsappMessage = buildCustomerToRoasteryMessage(created);
    const whatsappUrl = buildWhatsappLink(whatsappPhone, whatsappMessage);

    // Fire-and-forget notification email when Gmail SMTP is configured
    void sendNewOrderAdminEmail(created);

    return NextResponse.json({ order: created, whatsappUrl }, { status: 201 });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      {
        error:
          'No se pudo registrar el pedido. Verifica la conexión a Neon PostgreSQL.',
      },
      { status: 500 }
    );
  }
}
