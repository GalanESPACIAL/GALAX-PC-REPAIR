# Seguridad — GALAX PC REPAIR

## Frontend (storefront estático)

- **XSS**: `esc()` escapa `&<>"'` y `attr = esc` se aplica a todos los atributos (`href`, `src`, `alt`, `data-*`). Sin URLs `javascript:`.
- **Secretos**: `assets/js/config.js` solo contiene `supabase.url` y `supabase.anonKey` (públicas por diseño). `service_role`, claves Culqi privadas, tokens Gemma y webhooks viven en Edge Functions.
- **Almacenamiento local**: `localStorage` solo para carrito, favoritos y ajustes (no sensible). `sessionStorage` para banner festivo descartado.
- **Cookies**: banner de consentimiento con opciones (aceptar todo / solo necesarias / configurar). No se cargan analíticas de terceros.
- **Imágenes**: `onerror` inline usa valores `attr()`-escapados con fallback interno fijo (`imageFallback` devuelve rutas hardcodeadas de `assets/img/placeholders/`).

## Backend (Supabase)

- **RLS**: Row Level Security activo en tablas de tienda y perfiles.
- **Roles**: asignación solo por SQL (`update profiles set role='admin'`); trigger `protect_profile_role` impide auto-promoción desde JS.
- **Validación**: `store_create_order` valida stock y precio en SQL; el frontend no puede manipular totales.
- **Auth**: Supabase Auth (Email/Password); confirmación de correo opcional; Redirect URLs configuradas.

## Pagos

- **Yape/Plin/Transferencia**: manual, pedido queda `pending` hasta confirmación del admin.
- **Tarjeta (Culqi)**: `pk_live_`/`pk_test_` pública en frontend; `CULQI_PRIVATE_KEY` solo en Edge Function. Webhook verifica firma antes de marcar pagado.
- **Datos sensibles**: nunca se guardan números completos de tarjeta ni CVV. El recibo PNG es comprobante interno, no factura SUNAT.

## Edge Functions

- `ai-chat`: proxy a Gemma con `GEMMA_API_KEY` en secreto.
- `visual-search`: proxy a visión con `VISION_API_KEY` en secreto.
- `payments`: webhook Culqi con `CULQI_WEBHOOK_SECRET` en secreto.

## Repositorio

- `.gitignore` excluye `.env`, `node_modules`, `PC`, `REPAIR`, venvs, modelos grandes.
- Excepción: `docs/Cuerpo_SANARA IA/sanara_listo.glb` (1.47 MB) para despliegue en GitHub Pages.
- No colocar contraseñas reales en código ni en este archivo.

## Reporte de vulnerabilidades

Si encuentras una vulnerabilidad, repórtala al equipo antes de hacerla pública.
