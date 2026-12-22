import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

async function uploadBufferToCloudinary(params: {
  buffer: Buffer;
  mimeType: string;
  filename: string;
  folder: string;
  publicId?: string;
}): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();

  const timestamp = Math.floor(Date.now() / 1000);
  const signParts: string[] = [`folder=${params.folder}`];
  if (params.publicId) {
    signParts.push(`public_id=${params.publicId}`);
  }
  signParts.push(`timestamp=${timestamp}`);
  const paramsToSign = `${signParts.sort().join('&')}${apiSecret}`;

  const signature = crypto
    .createHash('sha1')
    .update(paramsToSign)
    .digest('hex');

  const formData = new FormData();
  formData.append(
    'file',
    new Blob([new Uint8Array(params.buffer)], { type: params.mimeType }),
    params.filename
  );
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', params.folder);
  if (params.publicId) {
    formData.append('public_id', params.publicId);
  }
  formData.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error al subir imagen a Cloudinary: ${errText}`);
  }

  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}

export async function saveUploadedImage(
  file: File,
  folder = '1011-cafe'
): Promise<{ url: string; storage: 'cloudinary' | 'local' }> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error('Solo se permiten imágenes JPG, PNG o WebP.');
  }

  if (file.size > MAX_BYTES) {
    throw new Error('La imagen no debe superar los 5 MB.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (isCloudinaryConfigured()) {
    const url = await uploadBufferToCloudinary({
      buffer,
      mimeType: file.type,
      filename: `upload.${ext}`,
      folder,
    });
    return { url, storage: 'cloudinary' };
  }

  // Fallback local storage (public/uploads)
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(uploadsDir, filename);
  await fs.writeFile(fullPath, buffer);
  return { url: `/uploads/${filename}`, storage: 'local' };
}

export async function uploadLocalFileToCloudinary(
  localFilePath: string,
  publicId: string,
  folder = '1011-cafe'
): Promise<string | null> {
  if (!isCloudinaryConfigured()) return null;
  const buffer = await fs.readFile(localFilePath);
  const ext = path.extname(localFilePath).toLowerCase();
  const mimeType =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return uploadBufferToCloudinary({
    buffer,
    mimeType,
    filename: path.basename(localFilePath),
    folder,
    publicId,
  });
}
