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
| **Página de tarifas con cotizador** | `/es/tarifas`, `/en/rates` |
| **Panel con métricas, ingresos y agenda** | Panel → Resumen |
| **Calendario mensual del negocio** | Panel → Calendario |
| **Tarifas por ruta editables** | Panel → Tarifas |
| **Exportación de reservas a CSV** | Panel → Reservas → Descargar CSV |
| **Subida de fotos desde el panel** | Panel → Vehículos / Excursiones |
| Bloqueo de feriados y días libres | Panel → Calendario |
| Alta/edición de vehículos | Panel → Vehículos |
| Alta/edición de excursiones | Panel → Excursiones |
| Historial permanente de reservas | Tabla `bookings` en Supabase |
| Preguntas frecuentes (con JSON-LD) | `src/i18n/dictionaries/*.ts` → `faq` |
| Términos y condiciones (RNC) | `src/content/terms.ts` |
| WhatsApp Business integrado | Botón flotante, fichas y confirmaciones |
| SEO bilingüe (hreflang, sitemap, JSON-LD) | `src/app/sitemap.ts`, layout del sitio |

Los tres servicios reservables son **traslados** punto a punto, **excursiones**
y **renta de vehículo con chofer por día** (con rango de fechas).

### El panel, sección por sección

| Sección | Para qué sirve |
| --- | --- |
| **Resumen** | Lo primero es el aviso de **comprobantes por revisar**. Después: sin pagar, servicios de los próximos 7 días, ingresos del mes contra el anterior, solicitudes por día (30 días), agenda de hoy y mañana, carga de la flota y excursiones más pedidas. Avisa también de pendientes cuya fecha ya pasó. |
| **Reservas** | La primera pestaña es **Comprobantes**: la bandeja de trabajo diaria. Cada ficha enseña el screenshot, marca en rojo si el monto declarado no cuadra con lo que había que cobrar, y con un botón verifica el pago y confirma la reserva a la vez. También rechaza el comprobante con un motivo que el cliente lee, amplía el apartado 24 h, asigna vehículo y abre WhatsApp con el mensaje escrito. Contador por pestaña, búsqueda, filtros por servicio y fechas, paginación y descarga CSV. |
| **Calendario** | Rejilla del mes con lo reservado cada día, los días cerrados y los vehículos en mantenimiento. Se navega mes a mes y desde ahí se bloquean o desbloquean fechas. |
| **Tarifas** | Precio de cada ruta por tipo de vehículo. Lo que se marca como «destacada» sale en la portada. |
| **Vehículos / Excursiones** | Catálogo, con subida de fotos directa al bucket `media`. |

---

## 2. Puesta en marcha

> **Estado actual:** el proyecto `Heidy -  Transporte`
> (`gswkopgmvdsefjbtdhlw`, us-west-2) ya tiene el esquema, los datos de
> ejemplo, el registro público desactivado y un usuario de panel creado. Esta
> sección queda como referencia para reconstruirlo desde cero.

### 2.0 ⚠️ Pendiente en el proyecto que ya está en producción

La sección de **Tarifas** (panel y sitio) necesita una tabla nueva. En el
proyecto `Heidy - Transporte`, que ya existe, hay que ejecutar **una sola vez**:

> **Supabase → SQL Editor → New query** → pegar
> [`supabase/migrations/2026-07-26-transfer-routes.sql`](supabase/migrations/2026-07-26-transfer-routes.sql)
> → Run.

Crea la tabla `transfer_routes` y deja listo el bucket `media` para subir fotos
desde el panel. No toca ni borra nada de lo que ya hay. Hasta que se ejecute, el
panel avisa en Tarifas y el sitio simplemente no muestra esa sección.

Hay una **segunda migración** para el cobro por transferencia:
[`supabase/migrations/2026-07-27-pagos.sql`](supabase/migrations/2026-07-27-pagos.sql).
Añade a `bookings` el token de acceso del cliente, el estado del pago, el
comprobante y la caducidad del apartado, y crea el bucket privado
`payment-proofs`. **También ejecutada** (27/07/2026).

**Estado: ya ejecutada** (26/07/2026). La tabla existe, con RLS activo y las
diez rutas más habituales cargadas **sin precio** desde
[`supabase/seed-routes.sql`](supabase/seed-routes.sql) — origen, destino,
distancia y duración son datos geográficos, los precios los pone el cliente.
Mientras un precio esté vacío el sitio muestra «Consultar» en lugar de una
cifra. **Siguiente paso del cliente: rellenarlos en Panel → Tarifas.**

> 🚫 **No ejecutar `seed.sql` sobre el proyecto en producción.** Ese archivo es
> para un proyecto nuevo y vacío: allí no actualizaría el catálogo real (Toyota
> Fortuner, Hyundai H1, Toyota Coaster, Saona, Ciudad Colonial, Los Haitises),
> sino que añadiría vehículos y excursiones inventados junto a los del cliente.

### 2.1 Crear el proyecto en Supabase

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. Abrir **SQL Editor → New query**, pegar el contenido de
   [`supabase/schema.sql`](supabase/schema.sql) y ejecutar. Incluye ya la tabla
   de tarifas, así que un proyecto nuevo no necesita la migración de §2.0.
3. Opcional: ejecutar [`supabase/seed.sql`](supabase/seed.sql) para cargar
   vehículos, excursiones y tarifas de ejemplo.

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
- `trust` — **las cifras de la portada** (años de experiencia, viajes
  completados, valoración). ⚠️ Son afirmaciones públicas sobre el negocio:
  **hay que confirmarlas con el cliente**. Cualquiera que se deje vacía (`""`)
  desaparece de la portada en lugar de mostrar un número inventado.
- `testimonials` — reseñas de la portada. **Viene vacío a propósito**: publicar
  testimonios inventados engaña al visitante y Google penaliza las reseñas
  falsas. Rellenar solo con reseñas reales de la ficha de Google. Mientras esté
  vacío, en su lugar se muestra el mapa y el botón para dejar reseña.
- `serviceAreas` — zonas donde se presta servicio; salen en la portada y ayudan
  al posicionamiento local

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
status 'pending' · payment_status 'unpaid'      código TE-XXXXXX
la fecha queda apartada 24 h
        ↓
Va a su página privada: /es/reserva/TE-XXXXXX?t=<token>
allí ve el monto, los datos bancarios y transfiere
        ↓
Sube el screenshot          → payment_status 'proof_submitted'
        ↓
Panel → Reservas → Comprobantes → "Verificar y confirmar"
        ↓
payment_status 'verified' · status 'confirmed'  ← el día queda ocupado
```

Si el comprobante no sirve, «Rechazar» con un motivo: el cliente lo lee en su
página y vuelve a subirlo.

**El apartado caduca.** A las 24 h sin comprobante (`site.payment.holdHours`)
la fecha se libera sola en el calendario: una reserva que nadie paga no puede
bloquear un día para siempre. Basta con que el cliente suba el comprobante para
que la fecha se mantenga, aunque el administrador tarde en revisarlo. Desde el
panel se puede ampliar el plazo 24 h más.

### La página privada del cliente

`/es/reserva/TE-XXXXXX?t=<token>` ↔ `/en/reservation/…`

El código de reserva se dicta por teléfono, así que no sirve como secreto: el
acceso lo protege un `access_token` (UUID) que va en el enlace. Sin él la
página no muestra absolutamente nada de la reserva. La tabla `bookings` sigue
sin ninguna policy para anónimos; la página se sirve desde el servidor tras
comprobar código + token.

El enlace se le entrega al terminar la reserva y se puede copiar desde ahí para
mandarlo por WhatsApp. Desde el panel, cada ficha tiene «Ver la página del
cliente».

### Comprobantes de pago

Van a un bucket **privado** (`payment-proofs`), no al público del catálogo: un
comprobante lleva el nombre y el número de cuenta de quien paga. No tiene
ninguna policy para anónimos —la subida entra por una Server Action que valida
código + token— y el panel los ve mediante URLs firmadas de una hora.

Admite JPG, PNG, WebP, HEIC y PDF hasta 6 MB.

### Cobro

No hay pasarela de pago: se cobra por **transferencia bancaria**. Configuración
en `site.ts` → `payment`:

- `percentDue` — porcentaje a transferir para apartar. **100 = pago completo
  por adelantado**, que es lo configurado.
- `holdHours` — horas que se guarda la fecha sin comprobante (24).
Las **cuentas bancarias no están en el código**: este repositorio es público y
un número de cuenta quedaría indexado en GitHub y en el historial de git para
siempre. Viven en la variable de entorno `PAYMENT_ACCOUNTS` (JSON en una línea,
ver `.env.example`), que lee `src/lib/payment-accounts.ts` — un módulo
`server-only`, así que ni por error puede acabar en el bundle del navegador.

Para cambiarlas: **Vercel → Settings → Environment Variables → `PAYMENT_ACCOUNTS`**
y redesplegar. Si está vacía o mal formada, la página no muestra ninguna cuenta
y manda al cliente a pedir los datos por WhatsApp: nunca enseña una cuenta a
medias a la que alguien podría transferir de verdad.

Si el servicio todavía no tiene precio (un traslado sin ruta tarifada), la
página no inventa un monto: dice que se confirma por WhatsApp.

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
  `transfer_routes`, `blocked_dates`) es de lectura pública; la escritura exige
  sesión.
- **Los comprobantes de pago viven en un bucket privado** sin ninguna policy
  para anónimos: ni se listan ni se descargan sin sesión. El panel los abre con
  URLs firmadas que caducan en una hora.
- **La página de la reserva exige `access_token`.** El código (TE-XXXXXX) se
  dicta por teléfono y no vale como secreto; sin el token la página no revela
  nada, ni siquiera el nombre del cliente.
- **`bookings` no tiene ninguna policy para usuarios anónimos**, así que nadie
  puede leer ni listar los datos de otros clientes desde el navegador. Las
  reservas se crean desde el servidor con la clave `service_role`, que nunca
  llega al cliente.
- El panel está protegido por middleware (`src/middleware.ts`) y además por RLS:
  aunque alguien saltara el middleware, la base de datos rechazaría la escritura.
- Formulario con **honeypot** contra bots y validación con Zod en el servidor.
- `/admin` y `/api` están excluidos de `robots.txt` y marcados `noindex`.

---

## 8. Si un botón del panel «no hace nada»

Casi siempre es una pestaña abierta desde antes de un despliegue.

Next genera un identificador nuevo para cada Server Action en cada build. Una
pestaña cargada con el build anterior envía un identificador que el servidor ya
no reconoce, la petición falla y —sin red de seguridad— React no pinta nada: el
botón parece muerto. Afecta a todos los formularios del panel a la vez, que es
la pista para reconocerlo.

**Solución inmediata:** recargar con `Ctrl+Shift+R` (`Cmd+Shift+R` en Mac).

`src/app/(admin)/admin/error.tsx` ya convierte ese silencio en un mensaje con
un botón de recargar, así que no vuelve a pasar desapercibido.

**Para que no ocurra:** en Vercel, **Settings → Advanced → Skew Protection**.
Con eso, una pestaña vieja sigue hablando con el despliegue en el que se cargó
en lugar de romperse.

---

## 9. Estructura

```
src/
  app/
    (site)/[locale]/        Sitio público (es | en)
      page.tsx              Inicio
      tours/[slug]/         Excursiones
      fleet/                Flota
      rates/                Tarifas + cotizador
      booking/              Formulario de reserva
      reservation/[code]/   Página privada del cliente: pago y comprobante
      contact/  terms/
    (admin)/admin/          Panel
      page.tsx              Resumen (métricas, agenda, gráficos)
      bookings/             Lista + filtros; export/route.ts genera el CSV
      calendar/  rates/  vehicles/  tours/
    actions/                Server Actions (booking.ts, admin.ts)
    api/availability/       Días no reservables para el calendario
  components/
    site/                   Header, footer, tarjetas, secciones, cotizador
    booking/                Formulario y calendario de reserva
    admin/                  Métricas, gráficos, fichas y subida de fotos
  config/site.ts            ← datos del negocio
  content/terms.ts          ← términos y condiciones
  i18n/                     Diccionarios es/en y rutas por idioma
  lib/                      Supabase, disponibilidad, fechas, formato,
                            estadísticas del panel, filtros de reservas
  middleware.ts             Idioma por defecto + protección del panel
supabase/
  schema.sql                Tablas, RLS, Storage (proyecto nuevo)
  migrations/               Cambios sobre un proyecto ya en producción
  seed.sql                  Datos de ejemplo
```

Las URLs son propias de cada idioma (`/es/flota` ↔ `/en/fleet`) mediante las
reescrituras de `next.config.ts`, sin duplicar componentes.

---

## 10. Subir fotos

Desde el panel, en la ficha del vehículo o de la excursión: **Foto → Elegir
archivo**. La imagen se sube sola al bucket `media` de Supabase Storage y el
campo queda relleno. También se puede pegar la URL de una foto alojada en otro
sitio.

Recomendado: JPG de 1200×675 px, menos de 300 KB. El límite son 5 MB.

Si al subir aparece un error, es que falta el bucket `media`: se crea ejecutando
la migración de §2.0.

---

## 11. Precios

Hay tres precios distintos y cada uno se edita en su sitio:

| Precio | Dónde se edita | Dónde se ve |
| --- | --- | --- |
| Traslado por ruta | Panel → **Tarifas** | Página de tarifas, portada, cotizador |
| Excursión, por persona | Panel → Excursiones | Ficha de la excursión, tarifas |
| Renta por día | Panel → Vehículos → *Tarifa por día* | Flota, tarifas |

El campo *Tarifa base de traslado* del vehículo es el que usa el formulario para
estimar un traslado cuando el cliente no viene desde una ruta concreta.

Nada de esto se cobra en línea: son precios de referencia y el monto final se
acuerda por WhatsApp, tal como se definió con el cliente. Eso está dicho de
forma explícita en la página de tarifas y en el resumen del formulario.
