# 1011 café · Micro Roasters

Plataforma web de pedidos bajo demanda (sin pasarela de pagos en línea) y panel de administración para **1011 café** (El Salvador), replicando la arquitectura de **Debbie's Bakery** con **Next.js App Router + Prisma + Neon PostgreSQL + Cloudinary + React Bits**.

## Características principales

- **Catálogo de pequeños lotes:** Pacamara (Finca Génesis), Bourbon Rojo (Rancho Monte Hebrón), Geisha (Finca Mileydi), Drip Coffee individual, Caja de 5 Drips y Regalo Corporativo, con selector de molienda o variedad y múltiples vistas fotográficas.
- **Envío por zonas de El Salvador:** Cálculo automático según zona (`AMSS $3.00`, `Periferia y La Libertad $3.50`, `Occidental $4.25`, `Central y Paracentral $4.50`, `Oriental $5.25`) y envío gratis automático a partir de **$50.00** (configurable desde `/admin/configuracion`).
- **Seguimiento en línea (`/seguimiento`):** Código único por orden (`1011-YYYY-XXXX`), barra de progreso del pedido y coordinación directa por WhatsApp (`7616-0640`).
- **Panel administrativo autenticado (`/admin`):**
  - `/admin/login`: Acceso protegido con `bcryptjs` y cookie HMAC-SHA256.
  - `/admin`: Gestión de pedidos, ciclo de estados (`PENDING → ACCEPTED → IN_PREPARATION → OUT_FOR_DELIVERY → DELIVERED | REJECTED`), estado de pago, notas del tostador y enlace de WhatsApp al cliente con datos bancarios al confirmar.
  - `/admin/catalogo`: CRUD completo de productos con subida de fotografías directamente a **Cloudinary** (`/api/upload`).
  - `/admin/configuracion`: Edición de tarifas/tiempos por zona, umbral de envío gratis, WhatsApp oficial y cuenta bancaria privada para transferencias.

---

## Arranque local y conexión con Neon + Cloudinary

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar variables de entorno (si no existe .env)
cp .env.example .env
```

### 1. Configurar Neon PostgreSQL
1. Crea un proyecto gratuito en [https://neon.tech](https://neon.tech) y copia el **Connection String** (con `?sslmode=require`).
2. Pégalo en `DATABASE_URL` dentro de `.env`.
3. Sincroniza el esquema y carga los datos iniciales:

```bash
npx prisma generate
npm run db:push
npm run db:seed
```

### 2. Configurar Cloudinary (imágenes en la nube)
1. Crea una cuenta gratuita en [https://cloudinary.com](https://cloudinary.com).
2. Copia `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en `.env`.
3. Si ejecutas `npm run db:seed` con estas variables configuradas, las 10 fotos iniciales del catálogo se subirán automáticamente a la carpeta `1011-cafe` en Cloudinary y sus URLs quedarán guardadas en Neon. *(Si las dejas vacías en local, se usan `/images/products/` y `/public/uploads/`).*

### 3. Iniciar servidor de desarrollo

```bash
npm run dev
```

- **Tienda pública:** [http://localhost:3000](http://localhost:3000)
- **Seguimiento de orden:** [http://localhost:3000/seguimiento](http://localhost:3000/seguimiento)
- **Panel administrativo:** [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

#### Credenciales iniciales de `/admin` (definidas en `.env`)
- **Correo:** `admin@1011cafe.sv`
- **Contraseña:** `Cafe1011!`

*(Cámbialas en `.env` y en Vercel antes de pasar a producción).*

---

## Despliegue en Vercel ($0/mes)

1. Sube este repositorio a GitHub (`git push -u origin main`).
2. Importa el proyecto en Vercel y agrega las variables de entorno:
   - `DATABASE_URL` (Neon)
   - `ADMIN_SESSION_SECRET` (cadena aleatoria larga)
   - `ADMIN_EMAIL` y `ADMIN_PASSWORD`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - *(Opcional)* `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_NOTIFICATION_EMAIL`, `NEXT_PUBLIC_SITE_URL`
3. Vercel ejecutará `npm run build` (`prisma generate && next build`) automáticamente.
