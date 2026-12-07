# Configuración de Supabase para GALAX PC REPAIR

## Variables públicas (frontend)
Edita `assets/js/config.js`:

```js
supabase: { url: 'https://jrowxzeazlehlcuewemb.supabase.co', anonKey: 'TU_CLAVE_ANON' }
```

Nunca agregues `service_role`, claves de Culqi secretas, tokens de Gemma ni contraseñas.

## Migraciones
Ejecuta en este orden en el SQL Editor de Supabase:

1. `database/supabase/001_schema_postgres.sql`
2. `database/supabase/002_seed_postgres.sql`
3. `supabase/migrations/202611260002_catalog_seed.sql`
4. `supabase/migrations/202611260003_store_backend.sql`

Si solo necesitas Auth + perfil + favoritos + carrito + pedidos, también puedes pegar
`docs/SUPABASE_AUTH_RLS.sql` (idempotente). Para la tienda completa (contenido,
festivos y RPC de catálogo) ejecuta además `202611260003_store_backend.sql`.

## Auth
- Habilita Email/Password.
- En **Authentication → URL Configuration → Redirect URLs** agrega (o usa wildcard `*`):
  - `https://galanespacial.github.io/GALAX-PC-REPAIR/cuenta.html*`
  - `https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html*`
- El cliente usa `cuenta.html?confirmado=1`, `cuenta.html?recuperar=1` y
  `cuenta.html?correo=actualizado` en el sitio principal; en `docs/galax_preview.html`
  vuelve a la misma SPA con `#/cuenta`.
- Activa confirmación de correo si quieres verificación real.

## Rol administrador
Ejecuta con la cuenta del equipo ya registrada:

```sql
update public.profiles set role = 'admin' where id = 'UUID_DEL_USUARIO';
```

No se puede promover a admin desde JavaScript; el trigger `protect_profile_role` lo impide.

## Edge Functions
Despliega `supabase/functions/*` y configura secretos:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMMA_API_URL`, `GEMMA_API_KEY`, `GEMMA_MODEL` (opcional)
- `VISION_API_URL`, `VISION_API_KEY` (opcional)
- `CULQI_PRIVATE_KEY`, `CULQI_WEBHOOK_SECRET` (para tarjetas)

## Storage
Bucket público `product-images` para imágenes cargadas por admin (opcional). El catálogo actual usa rutas locales del repositorio.
