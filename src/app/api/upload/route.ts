import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { saveUploadedImage } from '@/lib/upload';

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Debes adjuntar un archivo de imagen.' },
        { status: 400 }
      );
    }

    const result = await saveUploadedImage(file, '1011-cafe');
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : 'Error al subir la imagen.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
