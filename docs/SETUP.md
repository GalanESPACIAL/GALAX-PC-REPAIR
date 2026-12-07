# SETUP — GALAX PC REPAIR (Storefront Supabase)

Guía de configuración del storefront estático (`docs/galax_preview.html`) con Supabase, pagos y Airi.

## 1. Prerequisitos

- Node.js 18+ (para tests con Playwright)
- Python 3.10+ (opcional, para servidor local)
- Cuenta de Supabase (https://supabase.com)
- Cuenta de Culqi (https://www.culqi.com) — solo para tarjetas
- GitHub Pages (despliegue)

## 2. Estructura del storefront

```
docs/
  galax_preview.html   Shell principal (SEO, Airi 3D, overlays)
  galax_store.js       Lógica: catálogo, carrito, auth, pedidos, admin, pagos
  galax_store.css      Estilos: header, grid, modales, Airi, responsive
  vendor/              three.js + GLTFLoader (lazy loaded)
  Cuerpo_SANARA IA/    Modelo 3D de Airi (sanara_listo.glb)
assets/
  data/catalog.json    209 productos reales
  data/content.json    Home, marca, servicios, FAQ
  js/config.js         Credenciales públicas (Supabase, Culqi)
  js/supabase-client.js Cliente Supabase
supabase/
  migrations/          SQL: schema, seed, store backend
  functions/           Edge Functions: ai-chat, visual-search, payments
```

## 3. Supabase

### 3.1 Crear proyecto

1. Ve a https://supabase.com → New project
2. Anota `Project URL` y `anon public key`

### 3.2 Configurar credenciales

Edita `assets/js/config.js`:

```js
window.GALAX_CONFIG = {
  siteUrl: 'https://galanespacial.github.io/GALAX-PC-REPAIR/',
  supabase: {
    url: 'https://TU-PROYECTO.supabase.co',
    anonKey: 'TU_ANON_KEY' // clave pública (publishable/anon); nunca service_role
  },
  culqi: {
    publicKey: 'pk_test_...' // o pk_live_... cuando esté listo
  }
};
```

**Nunca** pongas `service_role`, claves privadas de Culqi, ni tokens de IA en este archivo.

### 3.3 Ejecutar migraciones

En el SQL Editor de Supabase, en orden:

1. `database/supabase/001_schema_postgres.sql`
2. `database/supabase/002_seed_postgres.sql`
3. `supabase/migrations/202611260002_catalog_seed.sql`
4. `supabase/migrations/202611260003_store_backend.sql`

### 3.4 Auth

1. Authentication → Providers → Email: habilitar
2. Redirect URLs (Authentication → URL Configuration):
   - `https://galanespacial.github.io/GALAX-PC-REPAIR/cuenta.html*`
   - `https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html*`
3. Confirmación de correo: opcional

### 3.5 Rol admin

```sql
update public.profiles set role = 'admin' where id = 'UUID_DEL_USUARIO';
```

El trigger `protect_profile_role` impide auto-promoción desde JS.

### 3.6 Edge Functions

Despliega `supabase/functions/*` y configura secretos:

```bash
supabase functions deploy ai-chat
supabase functions deploy visual-search
supabase functions deploy payments
```

Secretos necesarios:
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- `GEMMA_API_URL`, `GEMMA_API_KEY`, `GEMMA_MODEL` (opcional)
- `VISION_API_URL`, `VISION_API_KEY` (opcional)
- `CULQI_PRIVATE_KEY`, `CULQI_WEBHOOK_SECRET` (tarjetas)

## 4. Pagos

Ver `docs/PAGOS.md` para reglas completas. Resumen:

- **Yape/Plin/Transferencia**: manual, el pedido queda `pending` hasta confirmación
- **Tarjeta**: Culqi.js con `publicKey`; webhook verifica firma antes de marcar pagado
- **Recibo PNG**: comprobante interno, no factura SUNAT

## 5. Airi (asistente)

Ver `docs/AIRI.md` para detalles. Resumen:

- Modelo 3D: `docs/Cuerpo_SANARA IA/sanara_listo.glb` (lazy loaded al abrir panel)
- Voz: Web Speech API (es-PE, voz femenina); saludo usa speechSynthesis
- Chat: catálogo real (`assets/data/catalog.json`) + Edge Function `ai-chat` (Gemma)
- Cámara/imagen: `getUserMedia` + Edge Function `visual-search`

## 6. URL oficial

La única URL pública del storefront es:

`https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html`

No se mantienen URLs alternativas ni rutas de desarrollo en la documentación
del proyecto.

## 7. Tests

```bash
npm install --no-save playwright@1.65.1

# Responsive (8 viewports)
node tests/responsive.spec.js

# Airi panel
node tests/airi.spec.js

# Airi 3D lazy loading
node tests/airi3d.spec.js
```

URL por defecto: `https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html`
Override: `GALAX_TEST_URL=https://... node tests/...`

## 8. Despliegue (GitHub Pages)

1. Push a `main`.
2. GitHub → Settings → Pages → Source: `Deploy from a branch` → `main` / `/ (root)`.
3. URL: `https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html`

**Importante**: el archivo `.nojekyll` en la raíz evita que Jekyll procese el
sitio y garantiza que `docs/`, `assets/` y los archivos con espacios se sirvan
tal cual. El modelo 3D (`sanara_listo.glb`, 1.47 MB) está excluido de
`.gitignore` mediante una excepción para que se publique.

## 9. Variables de entorno (servidor)

| Variable | Uso |
|---|---|
| `SUPABASE_URL` | Edge Functions |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Functions (nunca en frontend) |
| `GEMMA_API_URL` | Edge Function ai-chat |
| `GEMMA_API_KEY` | Edge Function ai-chat |
| `VISION_API_URL` | Edge Function visual-search |
| `CULQI_PRIVATE_KEY` | Edge Function payments |
| `CULQI_WEBHOOK_SECRET` | Verificación webhook |

## 10. Checklist de producción

- [ ] `config.js` con credenciales reales
- [ ] Migraciones Supabase ejecutadas
- [ ] Auth configurado (Redirect URLs)
- [ ] Rol admin asignado por SQL
- [ ] Edge Functions desplegadas + secretos
- [ ] Culqi `pk_live_` configurado (si tarjetas)
- [ ] Webhook Culqi verificado
- [ ] `robots.txt` y `sitemap.xml` en raíz
- [ ] Tests pasando (responsive, airi, airi3d)
- [ ] GitHub Pages desplegado
