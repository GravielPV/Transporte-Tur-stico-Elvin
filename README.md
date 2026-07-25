# Transporte Turístico Elvin — sitio web con reservas en línea

Sitio bilingüe (español / inglés) para un servicio de transporte turístico en
República Dominicana, con reservas en línea, calendario de disponibilidad y
panel de administración.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Supabase
(Postgres + Auth + Storage) · desplegado en Vercel.

---

## 1. Qué incluye

| Función | Dónde vive |
| --- | --- |
| Reservas en línea (3 servicios) | `/es/reservar`, `/en/booking` |
| Calendario con disponibilidad real | `src/lib/availability.ts` + `src/components/booking/calendar.tsx` |
| Bloqueo de feriados y días libres | Panel → Calendario |
| Alta/edición de vehículos | Panel → Vehículos |
| Alta/edición de excursiones | Panel → Excursiones |
| Historial permanente de reservas | Tabla `bookings` en Supabase |
| Términos y condiciones (RNC) | `src/content/terms.ts` |
| WhatsApp Business integrado | Botón flotante, fichas y confirmaciones |
| SEO bilingüe (hreflang, sitemap, JSON-LD) | `src/app/sitemap.ts`, layout del sitio |

Los tres servicios reservables son **traslados** punto a punto, **excursiones**
y **renta de vehículo con chofer por día** (con rango de fechas).

---

## 2. Puesta en marcha

> **Estado actual:** el proyecto `Heidy -  Transporte`
> (`gswkopgmvdsefjbtdhlw`, us-west-2) ya tiene el esquema, los datos de
> ejemplo, el registro público desactivado y un usuario de panel creado. Esta
> sección queda como referencia para reconstruirlo desde cero.

### 2.1 Crear el proyecto en Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. Abrir **SQL Editor → New query**, pegar el contenido de
   [`supabase/schema.sql`](supabase/schema.sql) y ejecutar.
3. Opcional: ejecutar [`supabase/seed.sql`](supabase/seed.sql) para cargar
   vehículos y excursiones de ejemplo.

### 2.2 Crear el usuario del panel

El panel no tiene registro público: el usuario se crea a mano.

1. **Authentication → Users → Add user**: correo del cliente + contraseña,
   marcando *Auto Confirm User*.
2. **Authentication → Sign In / Providers → Email**: desactivar
   *Allow new users to sign up*. Sin esto cualquiera podría registrarse y, al
   quedar como `authenticated`, tendría escritura sobre el catálogo y lectura
   de todas las reservas. **Este es el ajuste más importante de todo el
   proyecto.**

### 2.3 Variables de entorno

Copiar `.env.example` a `.env.local` y rellenar con los datos de
**Project Settings → Data API** y **API Keys**:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...   # sb_publishable_... (o la legacy anon)
SUPABASE_SERVICE_ROLE_KEY=...       # sb_secret_...  secreto, salta RLS
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

El proyecto usa las **claves nuevas** de Supabase (`sb_publishable_` /
`sb_secret_`), no las legacy JWT. Ambas funcionan con la app; las legacy están
en vía de deprecación. Única salvedad: los endpoints `/auth/v1/admin/*` (crear
usuarios por API) todavía **rechazan las claves nuevas** y exigen la legacy
`service_role`. La app no los usa, así que no afecta al despliegue.

### 2.4 Correr en local

```bash
npm install
npm run dev      # http://localhost:3000
```

---

## 3. Personalizar la marca

**Todo lo del negocio está en un solo archivo:**
[`src/config/site.ts`](src/config/site.ts).

Antes de publicar hay que actualizar ahí:

- `name`, `legalName` — nombre comercial y razón social
- `whatsapp` / `whatsappDisplay` — **número de WhatsApp Business**, solo dígitos
  con código de país (ej. `18095551234`)
- `email`, `address`, `hours`
- `rnc` — el RNC/RSE del cliente (aparece en Términos y en el pie de página)
- `googleMapsUrl` y `googleMapsEmbed` — enlace y `src` del iframe de la ficha de
  Google Maps (ver §6)
- `minLeadDays` — antelación mínima para reservar (por defecto 1 día)

Los textos del sitio están en `src/i18n/dictionaries/es.ts` y `en.ts`. Si falta
una clave en inglés, el proyecto **no compila**: es imposible publicar algo a
medio traducir.

⚠️ **Términos y condiciones**: `src/content/terms.ts` es un borrador redactado
según la práctica del sector (cancelaciones, esperas en aeropuerto, Ley 172-13
de datos personales). **Debe revisarlo un abogado** antes de publicar.

### Logo y recursos de marca

El original del cliente está en [`logo.jpeg`](logo.jpeg) (raíz del proyecto).
De ahí se generaron con `sharp` los recursos que usa el sitio:

| Archivo | Uso |
| --- | --- |
| `public/logo.png` | Logo completo recortado — pie de página |
| `public/logo-icon.png` | Solo el autobús — encabezado |
| `src/app/icon.png` | Favicon (el texto sería ilegible a 16 px, de ahí el recorte) |
| `src/app/apple-icon.png` | Icono al añadir a la pantalla de inicio en iPhone |
| `src/app/opengraph-image.png` | Vista previa al compartir el enlace por WhatsApp o Facebook |

La paleta del sitio sale del propio logo (colores muestreados del archivo):
azul marino `#303078` (escala `sea`), verde lima `#8cbc48` (`leaf`) y amarillo
sol `#f5b81a` (`sand`). Están definidos en
[`src/app/globals.css`](src/app/globals.css).

El logo tiene fondo blanco sólido y el autobús también es blanco, así que **no
se puede recortar el fondo** sin agujerear el dibujo. Por eso en el pie oscuro
va dentro de una tarjeta blanca. Si el cliente consigue el logo en PNG con
transparencia o en SVG, se puede simplificar.

### Idioma: español por defecto, inglés opcional

El sitio **siempre abre en español**, para cualquier visitante. `/` redirige a
`/es` sin mirar el idioma del navegador: si se mirara, un turista con el
navegador en inglés vería el sitio en inglés sin haberlo pedido.

El inglés es una **opción**, no un idioma automático. Se llega por el
conmutador `ES | EN` del encabezado —que conserva la página en la que estás
(`/es/flota` → `/en/fleet`)— o entrando directo a `/en`. El `hreflang`
`x-default` apunta a español, así que Google también trata el español como
versión principal.

Para cambiar el idioma por defecto: `defaultLocale` en
[`src/i18n/config.ts`](src/i18n/config.ts).

---

## 4. Desplegar en Vercel

1. Subir el repositorio a GitHub.
2. En Vercel: **Add New → Project** e importar el repositorio (Next.js se
   detecta solo, no hay que configurar comandos).
3. **Settings → Environment Variables**: añadir las cuatro variables para
   *Production* y *Preview*. `NEXT_PUBLIC_SITE_URL` debe ser el dominio final
   (ej. `https://transporteturisticoelvin.com`), sin barra al final.
4. **Settings → Domains**: añadir el dominio comprado y apuntar los DNS según
   las instrucciones de Vercel.
5. Redespliegar después de tocar variables de entorno: Next las inyecta en el
   build, no en caliente.

---

## 5. Cómo funciona la disponibilidad

Un día aparece bloqueado en el calendario si:

1. hay un **bloqueo global** para esa fecha (feriado o día libre del negocio), o
2. hay un **bloqueo del vehículo** concreto (mantenimiento), o
3. una reserva `pending` o `confirmed` ya tiene ese vehículo asignado ese día.

Las excursiones no consumen un vehículo concreto salvo que el cliente elija uno
— varias personas pueden ir en el mismo tour —, así que solo las bloquean los
feriados globales.

La comprobación se hace **dos veces**: al pintar el calendario y otra vez al
guardar la reserva (`src/app/actions/booking.ts`). Si alguien reserva el mismo
vehículo mientras el cliente rellena el formulario, la segunda comprobación lo
detecta y muestra el aviso en lugar de crear una reserva imposible.

### Flujo de una reserva

```
Cliente rellena el formulario
        ↓
bookings.status = 'pending'   ← se guarda con código TE-XXXXXX
        ↓
Panel → Reservas → "Confirmar" (+ asignar vehículo y precio final)
        ↓
bookings.status = 'confirmed' ← el día queda ocupado en el calendario
```

No hay cobro en línea: el precio mostrado es un **estimado** y el monto final se
acuerda por WhatsApp, tal como se definió con el cliente.

---

## 6. Ficha de Google Maps

1. Crear el perfil en [business.google.com](https://business.google.com) con el
   nombre comercial, categoría *Servicio de transporte turístico*, teléfono de
   WhatsApp Business y horario.
2. Verificar el negocio (Google envía código por teléfono o postal).
3. Copiar el enlace corto de la ficha → `site.googleMapsUrl`.
4. En Google Maps: **Compartir → Insertar un mapa**, copiar solo el valor de
   `src="..."` → `site.googleMapsEmbed`. Si se deja vacío, el sitio muestra la
   dirección en texto en lugar del mapa.

Con `googleMapsUrl` configurado, el botón «Dejar una reseña» del sitio lleva
directo a la ficha: es la vía para acumular reseñas y ganar posiciones locales.

---

## 7. Seguridad

- **RLS activo en todas las tablas.** El catálogo (`vehicles`, `tours`,
  `blocked_dates`) es de lectura pública; la escritura exige sesión.
- **`bookings` no tiene ninguna policy para usuarios anónimos**, así que nadie
  puede leer ni listar los datos de otros clientes desde el navegador. Las
  reservas se crean desde el servidor con la clave `service_role`, que nunca
  llega al cliente.
- El panel está protegido por middleware (`src/middleware.ts`) y además por RLS:
  aunque alguien saltara el middleware, la base de datos rechazaría la escritura.
- Formulario con **honeypot** contra bots y validación con Zod en el servidor.
- `/admin` y `/api` están excluidos de `robots.txt` y marcados `noindex`.

---

## 8. Estructura

```
src/
  app/
    (site)/[locale]/        Sitio público (es | en)
      page.tsx              Inicio
      tours/[slug]/         Excursiones
      fleet/                Flota
      booking/success/      Reserva + confirmación
      contact/  terms/
    (admin)/admin/          Panel (Reservas, Calendario, Vehículos, Excursiones)
    actions/                Server Actions (booking.ts, admin.ts)
    api/availability/       Días no reservables para el calendario
  components/               UI: header, footer, tarjetas, calendario, formulario
  config/site.ts            ← datos del negocio
  content/terms.ts          ← términos y condiciones
  i18n/                     Diccionarios es/en y rutas por idioma
  lib/                      Supabase, disponibilidad, fechas, formato
  middleware.ts             Idioma por defecto + protección del panel
supabase/
  schema.sql                Tablas, RLS, Storage
  seed.sql                  Datos de ejemplo
```

Las URLs son propias de cada idioma (`/es/flota` ↔ `/en/fleet`) mediante las
reescrituras de `next.config.ts`, sin duplicar componentes.

---

## 9. Subir fotos

**Supabase → Storage → bucket `media`** (lo crea `schema.sql`). Subir la imagen,
copiar la URL pública y pegarla en el campo *URL de la foto* del vehículo o la
excursión en el panel. Recomendado: JPG de 1200×675 px, menos de 300 KB.
