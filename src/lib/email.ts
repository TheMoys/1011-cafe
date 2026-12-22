import nodemailer from 'nodemailer';
import { formatUSD, PAYMENT_METHOD_LABELS, type PaymentMethod } from './catalog';

export interface EmailSendResult {
  attempted: boolean;
  sent: boolean;
  skippedReason?:
    | 'SMTP_NOT_CONFIGURED'
    | 'NO_CUSTOMER_EMAIL'
    | 'STATUS_NOT_NOTIFIABLE';
  error?: string;
}

export interface EmailOrderPayload {
  code: string;
  status: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  zoneName: string;
  etaLabel: string;
  department: string;
  municipality: string;
  addressLine: string;
  paymentMethod: string;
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

export function getSiteBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  return 'http://localhost:3000';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGmailCredentials(): {
  user: string;
  pass: string;
  adminEmail: string;
} | null {
  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  const adminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || user).trim();

  if (!user || !pass) return null;
  return { user, pass, adminEmail };
}

export async function sendNewOrderAdminEmail(
  order: EmailOrderPayload
): Promise<EmailSendResult> {
  const creds = getGmailCredentials();
  if (!creds) {
    return { attempted: false, sent: false, skippedReason: 'SMTP_NOT_CONFIGURED' };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: creds.user, pass: creds.pass },
    });

    const itemsRows = order.items
      .map(
        (it) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #DCE7F1;"><strong>${it.quantity}× ${escapeHtml(
            it.name
          )}</strong><br><span style="color:#445464;font-size:12px;">${escapeHtml(
            it.optionLabel
          )}</span></td><td style="padding:8px 0;border-bottom:1px solid #DCE7F1;text-align:right;font-family:monospace;">${formatUSD(
            it.lineTotal
          )}</td></tr>`
      )
      .join('');

    const adminUrl = `${getSiteBaseUrl()}/admin`;
    const payLabel =
      PAYMENT_METHOD_LABELS[order.paymentMethod as PaymentMethod] ?? order.paymentMethod;

    await transporter.sendMail({
      from: `"1011 café" <${creds.user}>`,
      to: creds.adminEmail,
      subject: `Nuevo pedido ${order.code} — ${order.customerName} (${formatUSD(order.total)})`,
      html: `
        <div style="font-family:system-ui,sans-serif;background:#FAFBFD;padding:24px;color:#141A1F;">
          <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DCE7F1;border-radius:16px;padding:24px;">
            <p style="margin:0;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#1E5577;font-weight:700;">1011 café · Nuevo Pedido</p>
            <h1 style="margin:8px 0 16px;font-size:22px;">Orden ${escapeHtml(order.code)}</h1>
            <p style="margin:0 0 8px;"><strong>Cliente:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerPhone)})</p>
            <p style="margin:0 0 8px;"><strong>Zona:</strong> ${escapeHtml(order.zoneName)} · ${escapeHtml(order.etaLabel)}</p>
            <p style="margin:0 0 8px;"><strong>Dirección:</strong> ${escapeHtml(order.addressLine)}, ${escapeHtml(order.municipality)}, ${escapeHtml(order.department)}</p>
            <p style="margin:0 0 16px;"><strong>Pago:</strong> ${escapeHtml(payLabel)}</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;">${itemsRows}</table>
            <p style="margin:16px 0 0;font-size:16px;font-weight:700;color:#1E5577;">Total: ${formatUSD(order.total)}</p>
            <p style="margin:20px 0 0;"><a href="${adminUrl}" style="display:inline-block;background:#1E5577;color:#FFFFFF;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;">Abrir Panel Admin</a></p>
          </div>
        </div>
      `,
    });

    return { attempted: true, sent: true };
  } catch (err) {
    return {
      attempted: true,
      sent: false,
      error: err instanceof Error ? err.message : 'Error SMTP',
    };
  }
}

export async function sendOrderStatusCustomerEmail(params: {
  order: EmailOrderPayload;
  status: string;
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}): Promise<EmailSendResult> {
  const { order, status } = params;
  if (!order.customerEmail?.trim()) {
    return { attempted: false, sent: false, skippedReason: 'NO_CUSTOMER_EMAIL' };
  }
  if (!['ACCEPTED', 'REJECTED', 'OUT_FOR_DELIVERY'].includes(status)) {
    return { attempted: false, sent: false, skippedReason: 'STATUS_NOT_NOTIFIABLE' };
  }

  const creds = getGmailCredentials();
  if (!creds) {
    return { attempted: false, sent: false, skippedReason: 'SMTP_NOT_CONFIGURED' };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: creds.user, pass: creds.pass },
    });

    const effectiveTotal = order.finalTotal ?? order.total;
    const trackUrl = `${getSiteBaseUrl()}/seguimiento?code=${encodeURIComponent(order.code)}`;

    let headline = `Actualización de tu orden ${order.code}`;
    let bodyCopy = '';
    if (status === 'ACCEPTED') {
      headline = `¡Tu pedido ${order.code} fue confirmado!`;
      bodyCopy = `<p>Confirmamos tu orden por <strong>${formatUSD(
        effectiveTotal
      )}</strong> (${escapeHtml(order.zoneName)} · ${escapeHtml(order.etaLabel)}).</p>`;
      if (order.paymentMethod === 'TRANSFER') {
        bodyCopy += `<div style="background:#EEF5FB;border-radius:12px;padding:14px;margin:14px 0;"><strong>Datos para transferencia:</strong><br>${escapeHtml(
          params.bankName
        )} · ${escapeHtml(params.bankAccountType)}<br>Cuenta: <strong>${escapeHtml(
          params.bankAccountNumber
        )}</strong><br>Titular: ${escapeHtml(params.bankAccountHolder)}</div>`;
      }
    } else if (status === 'OUT_FOR_DELIVERY') {
      headline = `Tu pedido ${order.code} va en camino`;
      bodyCopy = `<p>Nuestro repartidor va rumbo a ${escapeHtml(order.municipality)}, ${escapeHtml(
        order.department
      )}.</p>`;
    } else {
      headline = `Actualización sobre tu solicitud ${order.code}`;
      bodyCopy = `<p>No pudimos procesar esta solicitud.${
        order.rejectionReason ? ` Motivo: ${escapeHtml(order.rejectionReason)}` : ''
      }</p>`;
    }

    await transporter.sendMail({
      from: `"1011 café" <${creds.user}>`,
      to: order.customerEmail,
      subject: `1011 café — ${headline}`,
      html: `
        <div style="font-family:system-ui,sans-serif;background:#FAFBFD;padding:24px;color:#141A1F;">
          <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DCE7F1;border-radius:16px;padding:24px;">
            <p style="margin:0;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#1E5577;font-weight:700;">1011 café · Micro Roasters</p>
            <h1 style="margin:8px 0 16px;font-size:22px;">${escapeHtml(headline)}</h1>
            ${bodyCopy}
            <p style="margin:20px 0 0;"><a href="${trackUrl}" style="display:inline-block;background:#1E5577;color:#FFFFFF;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600;">Ver seguimiento de orden</a></p>
          </div>
        </div>
      `,
    });

    return { attempted: true, sent: true };
  } catch (err) {
    return {
      attempted: true,
      sent: false,
      error: err instanceof Error ? err.message : 'Error SMTP',
    };
  }
}
