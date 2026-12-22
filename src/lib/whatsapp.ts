import {
  formatUSD,
  PAYMENT_METHOD_LABELS,
  type OrderStatus,
  type PaymentMethod,
} from './catalog';

export function normalizeWhatsappPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 8) {
    return `503${digits}`;
  }
  return digits;
}

export function buildWhatsappLink(phone: string, message: string): string {
  const normalized = normalizeWhatsappPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export interface WhatsappOrderSummary {
  code: string;
  customerName: string;
  customerPhone: string;
  zoneName: string;
  etaLabel: string;
  department: string;
  municipality: string;
  addressLine: string;
  referenceNote?: string | null;
  paymentMethod: string;
  requiresCcf: boolean;
  ccfTaxName?: string | null;
  ccfNitNrc?: string | null;
  subtotal: number;
  shippingFee: number;
  freeShippingApplied: boolean;
  total: number;
  finalTotal?: number | null;
  rejectionReason?: string | null;
  items: Array<{
    name: string;
    optionLabel: string;
    quantity: number;
    lineTotal: number;
  }>;
}

function formatOrderItems(items: WhatsappOrderSummary['items']): string {
  return items
    .map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${item.optionLabel}) — ${formatUSD(item.lineTotal)}`
    )
    .join('\n');
}

export function buildCustomerToRoasteryMessage(order: WhatsappOrderSummary): string {
  const payLabel =
    PAYMENT_METHOD_LABELS[order.paymentMethod as PaymentMethod] ?? order.paymentMethod;
  const shippingText = order.freeShippingApplied
    ? 'Envío gratis ($0.00)'
    : `${formatUSD(order.shippingFee)}`;

  const lines = [
    `¡Hola 1011 café! Acabo de enviar mi pedido:`,
    ``,
    `Código: *${order.code}*`,
    `Cliente: ${order.customerName} (${order.customerPhone})`,
    `Zona: ${order.zoneName} (${order.etaLabel})`,
    `Dirección: ${order.addressLine}, ${order.municipality}, ${order.department}${
      order.referenceNote ? ` (Ref: ${order.referenceNote})` : ''
    }`,
    `Pago preferido: ${payLabel}`,
    ``,
    `*Detalle:*`,
    formatOrderItems(order.items),
    ``,
    `Subtotal: ${formatUSD(order.subtotal)}`,
    `Envío: ${shippingText}`,
    `Total: *${formatUSD(order.finalTotal ?? order.total)}*`,
  ];

  if (order.requiresCcf && order.ccfTaxName) {
    lines.push(`CCF: ${order.ccfTaxName} (${order.ccfNitNrc || ''})`);
  }

  lines.push(``, `Quedo atento a la confirmación. ¡Gracias!`);
  return lines.join('\n');
}

export function buildRoasteryToCustomerMessage(params: {
  order: WhatsappOrderSummary;
  status: OrderStatus | string;
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  trackingUrl?: string;
}): string {
  const {
    order,
    status,
    bankName,
    bankAccountType,
    bankAccountNumber,
    bankAccountHolder,
    trackingUrl,
  } = params;

  const effectiveTotal = order.finalTotal ?? order.total;

  if (status === 'REJECTED') {
    return [
      `Hola ${order.customerName}, te saludamos de *1011 café* ☕`,
      ``,
      `Revisamos tu orden *${order.code}*, pero lamentablemente no podremos procesarla en este momento.`,
      order.rejectionReason ? `Motivo: ${order.rejectionReason}` : '',
      ``,
      `Escríbenos por aquí si deseas ajustar el pedido.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (status === 'ACCEPTED') {
    const lines = [
      `¡Hola ${order.customerName}! Tu pedido *${order.code}* en *1011 café* fue confirmado.`,
      ``,
      `Total a pagar: *${formatUSD(effectiveTotal)}*`,
      `Tiempo estimado de entrega (${order.zoneName}): *${order.etaLabel}*`,
    ];

    if (order.paymentMethod === 'TRANSFER') {
      lines.push(
        ``,
        `*Datos para transferencia bancaria:*`,
        `Banco: ${bankName}`,
        `Tipo: ${bankAccountType}`,
        `Cuenta: ${bankAccountNumber}`,
        `Titular: ${bankAccountHolder}`,
        `Envíanos tu comprobante por aquí para coordinar el despacho.`
      );
    } else if (order.paymentMethod === 'PAYMENT_LINK') {
      lines.push(``, `En breve te compartimos tu link de pago Visa / Mastercard.`);
    } else {
      lines.push(``, `Pago en efectivo al momento de la entrega.`);
    }

    if (trackingUrl) {
      lines.push(``, `Sigue tu orden aquí: ${trackingUrl}`);
    }
    return lines.join('\n');
  }

  if (status === 'IN_PREPARATION') {
    return [
      `Hola ${order.customerName} ☕`,
      `Tu pedido *${order.code}* ya está en tueste y empaque.`,
      trackingUrl ? `Seguimiento: ${trackingUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (status === 'OUT_FOR_DELIVERY') {
    return [
      `¡Hola ${order.customerName}! Tu café de *1011 café* (*${order.code}*) ya va en camino hacia ${order.municipality}, ${order.department}.`,
      trackingUrl ? `Seguimiento: ${trackingUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (status === 'DELIVERED') {
    return `¡Gracias por tu compra, ${order.customerName}! Esperamos que disfrutes tu orden *${order.code}*. Nosotros lo tostamos, tú disfrutas cada taza.`;
  }

  return [
    `Hola ${order.customerName}, recibimos tu pedido *${order.code}* en *1011 café* por *${formatUSD(effectiveTotal)}*.`,
    trackingUrl ? `Seguimiento: ${trackingUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
