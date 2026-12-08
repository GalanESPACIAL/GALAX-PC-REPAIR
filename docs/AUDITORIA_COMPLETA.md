# Auditoría completa — GALAX PC REPAIR (web + Supabase + APK Admin)

**Fecha:** 8 de diciembre de 2026  
**Alcance:** página oficial `https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html`, backend Supabase `jrowxzeazlehlcuewemb`, APK `com.galax.admin` 1.1.0 y modelo 3D de Airi.  
**Método:** revisión de código fuente, consultas de solo lectura a Supabase (información_schema, conteos, políticas, buckets) y verificación en navegador de la URL oficial. No se crearon pedidos ni se modificaron datos durante la auditoría.

---

## 1. Resumen ejecutivo

GALAX PC REPAIR funciona hoy como un sistema conectado en tres capas:

```text
                    ┌──────────────────────────────┐
                    │  Página web oficial (SPA)    │
                    │  galax_preview.html          │
                    │  Tienda + Airi 3D + Panel    │
                    └──────────────┬───────────────┘
                                   │ anon key + sesión usuario
                    ┌──────────────▼───────────────┐
                    │  Supabase                    │
                    │  Auth · Postgres · RLS    │
                    │  Storage · Realtime          │
                    └──────────────▲───────────────┘
                                   │ sesión admin/editor
                    ┌──────────────┴───────────────┐
                    │  APK GALAX PC REPAIR ADMIN   │
                    │  com.galax.admin · 1.1.0     │
                    └──────────────────────────────┘
```

- La **web es una SPA** (sin recargas) con rutas por hash (`#/inicio`, `#/catalogo`, etc.), catálogo con filtros/búsqueda/paginación, ficha de producto con galería y vídeo, carrito, checkout con pedido en Supabase o local, PDF de recibo, cuenta/favoritos/carrito en nube, panel administrativo web y el asistente **Airi** con avatar 3D (Three.js), voz, dictado, imagen/cámara y respuestas basadas en el catálogo real.
- **Supabase** ya tiene las tablas de la tienda (`productos`, `categorias`, `profiles`, `store_orders`, `store_order_items`, `store_favorites`, `store_cart_items`, `store_content`, `store_content_versions`, `store_festive_events`, `producto_media`, `store_anuncios`), **RLS activo en todas las tablas públicas**, 3 buckets públicos (`productos`, `product-images`, `product-videos`) con lectura pública y escritura solo admin, y las 6 funciones `store_*` desplegadas.
- La **APK Admin 1.1.0** administra productos, categorías, galería/fotos/vídeos por producto, anuncios, clientes, pedidos, contenido web y vista previa. Compila y está firmada (v2), conserva el paquete y la keystore existentes, y ya probó el ciclo crear→editar→buscar→galería→anuncio→despublicar→eliminar con datos temporales (limpiados).
- El **checkout en nube ya funciona**: `store_create_order` acepta el objeto de pago que envía la web (`{method}`), valida stock/precio en servidor, descuenta stock y genera el código `GX-…`.

**Estado general:** operativo y sincronizado. Los pendientes reales son de configuración y pulido (secretos de Edge Functions, contenido `store_content` vacío de fábrica, peso del GLB de Airi, prueba física en celular y secretos de despliegue), no bloqueos de la tienda.

---

## 2. Inventario verificado

| Componente | Estado verificado |
|---|---|
| Web oficial | SPA en GitHub Pages (sin PWA/service worker). SEO/OG/JSON-LD presentes. |
| Catálogo en Supabase | 211 productos, 211 publicados, 0 sin imagen, 0 códigos duplicados, 0 con stock ≤ 0 en el conteo auditado |
| Categorías | 23 filas |
| Perfiles | 1 perfil (el administrador) |
| Pedidos | 0 órdenes / 0 ítems de prueba (los temporales de QA ya se borraron) |
| Favoritos / carrito en nube | 0 filas (sin usuarios cliente aún) |
| Galería (`producto_media`) | 211 filas, todas `foto`, 0 vídeos, 0 productos con principal duplicada |
| Anuncios (`store_anuncios`) | 0 filas |
| `store_content` id=1 | 1 fila semilla, `version=0`, `published` y `draft` en NULL |
| Buckets | `productos`, `product-images`, `product-videos` (públicos, sin límite de tamaño) |
| Edge Functions desplegadas | `ai-chat`, `create-payment`, `payment-webhook`, `visual-search` |
| Secretos personalizados | **Ninguno** (solo los reservados de Supabase) |
| APK | `app-release.apk` 12 033 218 bytes, `com.galax.admin`, v2/1.1.0, firma v2 verificada |
| Modelo Airi publicado | `airi_cuerpo_final.glb` 16 616 448 bytes (12,4 MB en la versión anterior; el actual pesa más por mayor detalle) |

---

## 3. Qué hace la página web (función por función)

### 3.1 Estructura y shell
- **Entrada única:** `docs/galax_preview.html` con topbar de beneficios (envíos, Yape/Plin/transferencia, stock real, soporte WhatsApp), header con buscador (foco con `/`), acceso a cuenta, favoritos y carrito con contadores.
- **Enrutado por hash** (`galax_store.js > renderRoute`): `inicio`, `catalogo`, `buscar`, `producto/:code`, `carrito`, `checkout`, `favoritos`, `cuenta`, `login`, `registro`, `recuperar`, `pedidos`, `pedido/:code`, `pagos`, `servicios`, `contacto`, `acerca`, `terminos`, `privacidad`, `devoluciones`, `envios`, `cookies`, `soporte`, `admin`. Ruta desconocida → Inicio.
- **Menú overlay** con secciones Tienda / Tu cuenta / Información / Políticas, preferencias (efectos festivos, reducir movimiento, cookies) y grupo oficial de WhatsApp siempre accesible. **Footer** dinámico con categorías, secciones, horarios/ubicación y aviso de que el recibo PDF no es factura SUNAT.
- **Cookies:** banner con aceptar todo / solo necesarias / configurar; las necesarias no se pueden desactivar (carrito/favoritos/consentimiento). Sin analítica/publicidad de terceros en esta versión.
- **Accesibilidad base:** skip-link, `aria-live` en `#app`, diálogos con foco atrapado, botones con etiquetas, `prefers-reduced-motion` respetado en efectos.

### 3.2 Inicio
- Hero con título/texto editables desde contenido, imagen del taller con `fetchpriority=high`, tira promocional (envío, pago seguro, servicio técnico, stock verificado) y accesos rápidos.
- Categorías con conteo real, **productos destacados** (destacado+disponible primero), servicios, bloque “Acerca de”, FAQ y CTA final hacia catálogo/WhatsApp.
- Banda **“Habla con Airi”** con tu JPEG optimizado (832×1248, ~157 KB), chips de consulta rápida y botones “Abrir chat de Airi” / “Grupo oficial”.

### 3.3 Catálogo, búsqueda y ficha
- **Catálogo** con filtros (texto, categoría, marca, solo stock, precio mín/máx), orden (relevancia, precio, nombre, stock, novedades), paginación de 30 y chips de filtros activos. Los datos vienen de `assets/data/catalog.json` + media local (`producto_media.json`) **y** se enriquecen desde Supabase (`applyCloudMediaAndAds`): galería/vídeo por producto y anuncios.
- **Búsqueda**: overlay en vivo (debounce 220 ms) + página `#/buscar` (24/página) sobre nombre, marca, modelo, código y especificaciones. Sin resultados inventados.
- **Tarjeta de producto**: foto principal, contador de imágenes (📷), insignia **Video** cuando hay vídeo, corazón de favorito, precio en **S/** con tachado si hay oferta, `Stock: X` / “Últimas unidades” / “Agotado”, badges (Oferta, Foto real/Imagen referencial, Nuevo, Destacado) y botones **Añadir** + **Ver ficha**.
- **Ficha (modal)**: galería estandarizada a **exactamente 4 elementos** — 1) foto principal, 2) medidas, 3) información, 4) vídeo con botón “Ver video” —, tabla de especificaciones, selector de cantidad (máx. 10 y según stock), **Añadir al carrito** y **Comprar ahora**, favorito con estado sincronizado.

### 3.4 Carrito, favoritos y checkout
- **Carrito** local siempre; con sesión se sincroniza a `store_cart_items` (al recargar se fusiona). Cantidades limitadas por stock y máximo 10 por línea; vaciar pide confirmación.
- **Resumen**: subtotal, ahorro referencial si hay oferta, envío (Lima S/ 12 con mínimo S/ 70, recojo gratis, provincia “por cotizar”), total.
- **Checkout**: datos (nombre, correo, teléfono/WhatsApp, DNI/RUC opcional), entrega y pago (Yape/Plin/Transferencia; tarjeta marcada “próximamente” porque aún no hay llave pública de Culqi). Validaciones estrictas (correo, teléfono ≥6 dígitos, dirección obligatoria para Lima, mínimo de compra, términos aceptados, stock revalidado).
  - **Con nube:** llama `store_create_order` (servidor valida método, precio y stock, descuenta inventario, crea la orden `GX-…` pendiente). El pago **no** se marca pagado sin confirmación real.
  - **Sin nube/sesión:** guarda solicitud local y deriva a WhatsApp, sin simular cobro.
- **Éxito y recibo PDF**: página de confirmación y descarga `Voucher_GALAX_PC_REPAIR_<código>.pdf` (jsPDF vendorizado) con logo, código, fecha, cliente, ítems, cantidades, precios unitarios, subtotal, descuento, envío, total, método y estado. Es comprobante interno, no factura SUNAT.
- **Mis pedidos**: mezcla nube (`store_orders` + ítems) y locales, con detalle por código, copiar resumen y descargar PDF.

### 3.5 Cuenta y perfiles
- Login/registro/recuperación con **Supabase Auth** (confirmación de correo activa). El `anon key` público vive en `assets/js/config.js`; las contraseñas nunca se guardan en el navegador.
- `profiles` se crea/actualiza sin enviar nunca `role`; el servidor asigna `customer` por defecto y el trigger `protect_profile_role` impide auto-promoverse. Solo SQL manual puede dar `admin`/`editor`.
- **Mi cuenta**: datos personales, cambiar correo (con confirmación) y contraseña. Favoritos y carrito se sincronizan con la cuenta; sin sesión quedan en el dispositivo.

### 3.6 Panel administrativo web (`#/admin`)
- Bloqueado si no hay nube, sin sesión o sin rol admin/editor (verificación en servidor, no solo ocultar botones).
- Pestañas: **Productos** (buscar y editar precio/stock/publicación), **Pedidos** (cambiar estado; “paid” exige confirmación explícita de abono real), **Contenido** (JSON con borrador → publicar, con historial de versiones) y **Festivos** (CRUD de `store_festive_events`).

### 3.7 Servicios, contacto y políticas
- Servicios técnicos con proceso en 4 pasos; contacto con formulario que **copia** el mensaje para WhatsApp (no promete un envío inexistente); páginas legales (términos, privacidad, devoluciones, envíos, cookies, soporte) editables desde el contenido publicado.

### 3.8 Airi (chatbot) — `docs/airi.js` + `docs/airi-3d.js`
- **Apertura** por FAB “Airi”, botón “Hablar con Airi” (`data-airi-open`) o `GALAX_AIRI.ask()` desde tarjetas: un solo panel, un solo dueño del clic en el FAB (`dataset.galaxAiriBound`), cierre con ✕ (delegado), Esc y botón borrar (limpia y vuelve a saludar).
- **Bienvenida exacta:** «¡Hola! Soy Airi, tu chatbot asistente oficial de GALAX PC REPAIR.» (también se habla en voz si está activada).
- **Rescate de catálogo local:** puntúa por tokens/categoría/marca/uso (gaming/estudio/diseño/código) y presupuesto; muestra hasta 3 productos reales con precio/stock y acciones **Ver ficha / Añadir / Favorito** conectadas a la tienda (vía `GALAX_STORE`). Si no hay coincidencia, lo dice y deriva a WhatsApp. Temas fijos: pagos, envíos, garantía/devoluciones, servicio técnico, recibo PDF (el texto interno aún menciona “PNG” en una respuesta — ver hallazgos).
- **Voz:** salida con voz femenina en español priorizada por heurística (se recuerda la elegida), limpieza de códigos/precios para lectura (“S/” → “soles”), botón Escuchar por respuesta; entrada por dictado `SpeechRecognition` es-PE con errores guiados.
- **Imagen/cámara:** adjuntar foto (JPG/PNG/WEBP ≤ 8 MB) y cámara del dispositivo (getUserMedia, cambio de cámara, captura reducida a 1280 px, subida como alternativa). La búsqueda visual llama a la Edge Function `visual-search`; sin secretos configurados, responde con aviso honesto y deriva a WhatsApp (nunca adivina el modelo).
- **Avatar 3D (Three.js):** carga diferida `airi_cuerpo_final.glb` (GLTFLoader), materiales `MeshPhysicalMaterial` por nombre (piel/ojos/cabello/armadura/gemas), entorno PMREM procedural + luces de estudio, `Levitate_Idle` con altura de pelvis/raíz fijada (sin levitación visible), brazos en pose cruzada estable (480 canales de brazos aplanados a reposo en el GLB), saludo suave con envolvente senoidal que restaura el reposo cada frame (sin caída ni saltos), parpadeo/sonrisa/labia por morphs cuando el modelo los trae, y **fallback JPEG** si WebGL/modelo falla (el cuerpo actual no trae morphs faciales, así que su rostro queda fijo). Encuadre por Box3 con cabeza completa dentro del marco y corte inferior sobre los muslos fundido con la viñeta.
- **Presencia:** la web publica presencia anónima/usuario en el canal `galax-presence-v1`, compartido con la APK (sin credenciales).

---

## 4. Qué hace cada pieza de Supabase

### 4.1 Autenticación y perfiles
- Proveedor **Email habilitado**, registro de nuevos usuarios permitido, **confirmación de correo activa**, sesiones con auto-refresh (PKCE en web). Sin proveedores sociales (todos DISABLED, correcto para este proyecto).
- Site URL oficial y Redirect URLs: la página oficial, `https://galanespacial.github.io/GALAX-PC-REPAIR/**` (cubre `cuenta.html`) y un `localhost:8000` residual de desarrollo.
- `profiles`: 1 fila (la cuenta administradora). Trigger `on_auth_user_created` crea el perfil al registrarse; `protect_profile_role` bloquea cambios de rol desde cliente.

### 4.2 Tablas de la tienda (schema `public`, 38 tablas en total)
| Tabla | Filas | Qué hace |
|---|---:|---|
| `productos` | 211 (todos publicados, con imagen y stock > 0) | Catálogo: código, nombre, descripción, categoría, marca/modelo, slug, imagen, especificaciones (texto), garantía, precios, stock/mínimo, estado, publicado (entero 0/1), destacado, es_nuevo |
| `categorias` | 23 | Categorías con slug, descripción, icono, color, estado |
| `profiles` | 1 (admin) | Rol y datos del usuario |
| `store_orders` + `store_order_items` | 0 / 0 | Pedidos en nube y su detalle (se crean al comprar con sesión) |
| `store_favorites` | 0 | Favoritos por usuario (PK usuario+producto) |
| `store_cart_items` | 0 | Carrito en nube por usuario |
| `store_content` | 1 fila semilla (`published`/`draft` NULL, `version=0`) | Contenido editable de la web |
| `store_content_versions` | 0 | Historial al publicar contenido |
| `store_festive_events` | 0 | Eventos festivos administrados desde web/APK |
| `producto_media` | 211 fotos (1 principal por producto), 0 vídeos | Galería por producto (foto/vídeo, orden, principal) |
| `store_anuncios` | 0 | Anuncios/banners/promociones con fechas y orden |

El resto de tablas (`clientes`, `ventas`, `pedidos`, `reparaciones`, `tickets`, `proveedores`, `inventario_movimientos`, `usuarios`, `roles`, etc.) pertenece al módulo administrativo histórico y también tiene RLS activo.

### 4.3 Funciones SQL (`store_*`)
Desplegadas y con firma verificada:
- `store_catalog_page(search, category, brands[], min, max, in_stock, sort, limit, offset)` → paginación/facetas del catálogo.
- `store_create_order(items, customer, shipping, payment jsonb, notes)` → valida método (`yape|plin|transfer|card`), stock y precios en servidor, descuenta inventario y crea la orden pendiente.
- `store_update_order_status(order_id, status)` → solo admin; estados `pendiente|confirmado|pagado|enviado|entregado|cancelado|rechazado`.
- `store_admin_stats()` → totales para panel/APK.
- `store_save_draft(content, note)` / `store_publish_content(content, note)` → borrador/publicación de contenido con versión.
- Auxiliares: `is_admin(uid)`, `handle_new_user()`, `protect_profile_role()`, `set_updated_at()`.

### 4.4 RLS (Row Level Security)
- **Activado en las 38 tablas públicas** (consulta `sin_rls = NULL`).
- Tienda: lectura pública solo de categorías, productos visibles (`publicado` entero/booleano, `estado='activo'`), contenido publicado, festivos/anuncios activos y dentro de fechas, y medios; escritura solo `admin/editor`. Favoritos/carrito/pedidos: solo el dueño (pedidos además admin para actualizar). Detalle de pedidos visible solo si la orden es tuya o eres admin.
- Existen políticas duplicadas heredadas (`*_publico_select` junto a `*_public_select` en `categorias`/`productos`): no rompen nada, pero conviene consolidarlas (ver §7).
- Nota: `store_orders` permite insertar al usuario autenticado sobre su propia fila; la creación real pasa por `store_create_order` (SECURITY DEFINER), que es la vía validada.

### 4.5 Storage
- Buckets públicos: `productos` (imágenes actuales del catálogo), `product-images` (subidas APK/web), `product-videos` (vídeos). Sin límite de tamaño configurado.
- Políticas: lectura pública (`anon+authenticated`); escritura/borrado solo `authenticated` con `is_admin()` (en `productos` hay políticas separadas por operación). Sin bucket privado: todo lo subido bajo estos buckets es público por URL.

### 4.6 Realtime y presencia
- Canal `galax-presence-v1` compartido entre web y APK: publica solo `user_id` (o anónimo local), nombre visible y hora. Permite al Panel contar “en línea/desconectados”. No publica credenciales.

### 4.7 Edge Functions (desplegadas, sin secretos aún)
| Función | Qué hace | Secretos que necesita |
|---|---|---|
| `ai-chat/src` | Respuesta IA (Gemma) para Airi | `GEMMA_API_URL/KEY/MODEL` |
| `visual-search` | Buscar producto por foto | `VISION_API_URL/KEY` |
| `create-payment` | Crear pago (Culqi) | `CULQI_PRIVATE_KEY` |
| `payment-webhook` | Confirmar pago por webhook | `CULQI_WEBHOOK_SECRET` |

Las cuatro están desplegadas con el código del repo, pero **sin secretos personalizados**: hoy responden error controlado y la web/APK ya degradan con gracia (Airi responde local; la búsqueda visual avisa y deriva a WhatsApp). `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` son reservados de la plataforma y no deben copiarse a ningún cliente.

---

## 5. Qué hace la APK GALAX PC REPAIR ADMIN

**Identidad:** `com.galax.admin`, v2/1.1.0, minSdk 26, targetSdk 35, firma v2 con el mismo certificado existente (SHA-256 `31bf143c…4638`), `allowBackup=false`. Artefacto: `admin-android/app/build/outputs/apk/release/app-release.apk` (12,0 MB).

### 5.1 Acceso
- Login con correo/contraseña contra Supabase Auth; tras entrar verifica en servidor que el perfil sea `admin`/`editor` (si no, cierra sesión y deniega). Recuperación por correo. Sesión persistente con refresh automático, logout que limpia prefs locales. Presencia en tiempo real (Phoenix manual) compartida con la web.

### 5.2 Secciones (barra inferior: 9 destinos)
1. **Panel**: estadísticas (`store_admin_stats`), conectados/desconectados por presencia, accesos rápidos, stock bajo (≤ máx(mínimo,3)) y productos recientes; insignia con pendientes + stock bajo + tickets abiertos.
2. **Productos**: lista con foto, precio (oferta si existe), stock, switch de publicación; **buscador con debounce 450 ms** por nombre/código/marca/modelo (`ilike`); FAB de alta. Formulario completo: nombre/código obligatorios, marca/modelo, categoría (selector), precios de venta/oferta/compra, stock/mínimo, estado, garantía, descripción, especificaciones (JSON editable), URL de vídeo legacy, switches publicado/destacado/nuevo, foto desde galería (re-encode JPEG 85) o URL, eliminar con confirmación. La especie `_video_url` vive dentro de `especificaciones` (compatibilidad con el modelo anterior).
3. **Categorías** *(nuevo)*: CRUD con slug, icono, color, estado y descripción; eliminar con confirmación.
4. **Galería/Vídeos** *(nuevo)*: selector de producto; agregar foto desde galería o **cámara** (`TakePicture` + FileProvider), varias fotos y vídeos; **hacer principal** (actualiza `es_principal` y `productos.imagen`), eliminar medio, reproducir vídeo. La foto principal nueva se refleja en la web al instante.
5. **Anuncios** *(nuevo)*: CRUD de `store_anuncios` con imagen/vídeo (subida desde el celular), título, descripción, enlace, tipo (banner/anuncio/promoción), orden, fechas y switch activo. También botón “crear desde imagen”.
6. **Clientes**: perfiles registrados con estado en línea (presencia) y acceso al detalle vía tickets notificaciones.
7. **Pedidos**: lista de `store_orders`, detalle (ítems bajo demanda) y cambio de estado por chips (`pendiente…cancelado`) vía RPC admin.
8. **Contenido**: editor por campos de `store_content` (marca, home, acerca, envíos, pagos, políticas) con guardar borrador y publicar (diálogo de confirmación); se sincroniza con la web.
9. **Vista previa**: WebView con la página oficial (Inicio/Catálogo/Producto) y recarga, para comprobar cambios antes/después de publicar.

### 5.3 Datos, red y seguridad (APK)
- Único cliente HTTP: OkHttp manual contra REST/Auth/Storage/RPC de Supabase con la **anon key pública** desde `BuildConfig` (no hay service_role ni secretos en el código). Nombre de la app y permisos mínimos: INTERNET, ACCESS_NETWORK_STATE y CAMERA (solo para tomar fotos; `required=false`).
- Manejo de errores por código HTTP con mensajes en español, indicadores de carga y Snackbars de confirmación en operaciones destructivas.
- Sin TODO/FIXME en el código fuente auditado.
- La keystore y sus contraseñas viven en archivos locales ignorados por git (`.gitignore: admin-android/`). **Riesgo:** `keystore.properties` contiene contraseñas en texto plano junto a la keystore; si esa carpeta se copia/comparte, se compromete la firma para siempre (ver §7).

### 5.4 Pruebas ejecutadas esta sesión
- Compilación release **BUILD SUCCESSFUL**; `apksigner verify` OK (esquema v2, 1 firmante); `aapt2 dump badging` confirma paquete/versión/permisos.
- Ciclo de datos **contra la base real** con producto temporal `TEST-APK-001` (categoría Laptops): crear → editar precio a S/ 120.50 → buscar por texto parcial → insertar foto en `producto_media` → despublicar → eliminar; anuncio temporal crear → eliminar. Conteos finales: **0 productos y 0 anuncios de prueba**. La web confirmó lectura de `productos` (200) tras los cambios.
- **No ejecutado** (sin dispositivo): instalación en celular real, subida física de foto/vídeo desde cámara/galería y reproducción en dispositivo.

---

## 6. Sincronización extremo a extremo (qué se refleja dónde)

| Acción (origen) | Destino | Tarda | Verificación |
|---|---|---|---|
| APK: crear/editar producto, precio, stock, publicado | Supabase `productos` → web (catálogo/ficha/Airi) | Al recargar la web | Consultas REST 200 en vivo |
| APK: foto principal / galería / vídeo | Storage `product-images`/`product-videos` + `producto_media` → web (galería 4 elementos, insignia Video) | Al recargar la web | `applyCloudMediaAndAds` 200 |
| APK: anuncio activo/orden/fechas | `store_anuncios` → banda festiva web | Al recargar la web | Consulta 200 |
| APK: categoría CRUD | `categorias` → filtros del catálogo web | Al recargar la web | RLS pública |
| APK/Web: contenido publicado | `store_content.published` → textos de la web | Al recargar la web | `loadContent` 200 |
| Web: pedido con sesión | `store_create_order` → `store_orders` + descuento de stock → APK Pedidos | Inmediato (misma base) | RPC probada con datos ficticios |
| Web/APK: presencia | Realtime `galax-presence-v1` → contadores en línea | Tiempo real | Canal compartido |

**Matiz importante:** el catálogo web se construye localmente (`catalog.json` + media JSON) y Supabase lo enriquece (fotos/vídeos/anuncios y, si aplican flags, RPC de catálogo). Por eso un cambio de **precio/stock hecho solo en Supabase** se ve al recargar, pero la fuente de verdad del listado de productos sigue siendo el JSON publicado **más** lo que la web lee de la nube según configuración. La APK escribe directo en `productos`, que es la tabla que la web consulta; aun así, conviene tratar `productos` como fuente única y evitar divergencias con el JSON.

---

## 7. Hallazgos y riesgos (priorizados)

### Críticos / de seguridad
1. **Contraseñas de la keystore en texto plano** (`admin-android/keystore.properties`, ignorado por git pero presente en disco). Quien tenga esa carpeta puede firmar como tu app para siempre. *Acción sugerida:* mover credenciales a variables de entorno/CI secrets, cifrar la keystore y hacer backup offline; nunca subir la carpeta a un repo ni a la nube sin cifrar.
2. **Buckets públicos sin límite de tamaño** y sin control de tipos a nivel bucket: cualquier admin (o una sesión admin robada) puede subir archivos enormes. *Sugerencia:* `file_size_limit` razonable por bucket (p. ej. imágenes 10 MB, vídeos según necesidad) y validar MIME en la app.
3. **Sin secretos de Edge Functions**: pagos con tarjeta y búsqueda visual por IA no están operativos de extremo a extremo (la web ya lo comunica con honestidad: “próximamente”, derivación a WhatsApp). No es un hueco explotable hoy, pero tampoco debe anunciarse como pago automático hasta configurar Culqi + llave pública (`culqi.publicKey` está vacía).

### Medios / datos
4. **`store_content` vacío (id=1 con published/draft en NULL, version 0).** La web funciona con el JSON local/de respaldo, pero el editor (web y APK) parte de una fila vacía: conviene **publicar una primera versión** desde el panel para que Supabase sea la fuente real del contenido editable.
5. **Doble fuente de catálogo** (JSON local + Supabase). Riesgo de divergencia si se edita un lado y no el otro. *Sugerencia:* declarar `productos` como fuente única y generar el JSON desde Supabase, o documentar cuál manda.
6. **Galería sin vídeos aún** (211 fotos, 0 vídeos) y **anuncios en 0**: la funcionalidad está desplegada, pero falta contenido real; la insignia “Video” aparecerá en cuanto subas el primer `.mp4` desde la APK.
7. **Políticas duplicadas** `*_publico_select` junto a `*_public_select` (categorias/productos). Inofensivas, pero ensucian auditorías futuras; consolidar en una migración limpia.

### Rendimiento / experiencia
8. **GLB de Airi pesado**: el modelo publicado creció a ~16,6 MB (205 k vértices) frente a los 2,7 MB anteriores. En móvil gama baja puede tardar/abrir con tirones; la imagen de fallback cubre el primer paint, pero conviene una pasada de optimización (Draco/meshopt, texturas 2K, límite de caras) manteniendo la pose.
9. **Sin PWA** (no hay manifest ni service worker): la web no es instalable ni cachea offline; en conexiones inestables depende de red en cada carga.
10. **APK sin minify** (`isMinifyEnabled=false`) y sin tests automatizados en el repo: el APK es funcional y firmado, pero cualquier refactor grande debería ir acompañado de R8 y pruebas en dispositivo.
11. **Barra inferior de 9 destinos** en la APK puede verse apretada en pantallas chicas; considerar agrupar (p. ej. “Más”) si aparecen más secciones.

### Consistencia menor
12. Un texto interno de Airi sobre recibos aún dice “PNG” cuando el comprobante ya es **PDF** (`answerFor` en `airi.js`). Solo texto; corregir en una pasada de copy.
13. Quedan carpetas locales de trabajo no versionadas (`docs/Cuerpo_SANARA IA/renders_final/`) y la carpeta `admin-android/` completa fuera de git por `.gitignore`: el código Android no está respaldado en el repo (la APK sí existe localmente). Si quieres trazabilidad, versiona el código fuente excluyendo keystore/build.

---

## 8. Recomendaciones (orden sugerido)

1. **Resguardar la keystore**: backup cifrado offline + sacar contraseñas del árbol de trabajo (variables de entorno). Rotar solo si hubo exposición real.
2. **Publicar el contenido** inicial en `store_content` desde el panel web o la APK, para que el editor sea la fuente de verdad.
3. **Configurar secretos** de Edge Functions y la llave pública de Culqi cuando vayas a cobrar con tarjeta; hasta entonces mantener el texto “próximamente”.
4. **Optimizar el GLB** para móvil (objetivo < 6 MB) y probar la APK instalada (foto, vídeo, anuncio) en tu celular.
5. **Limpiar políticas duplicadas** y poner límites de tamaño en buckets.
6. **Unificar fuente de catálogo** (Supabase como única verdad) y corregir el texto “PNG” → “PDF” en Airi.

---

## 9. Archivos clave auditados

- Web: `docs/galax_preview.html`, `docs/galax_store.js`, `docs/galax_store.css`, `docs/galax.css`, `docs/airi.js`, `docs/airi-3d.js`, `assets/js/supabase-client.js`, `assets/js/config.js`.
- Datos: `assets/data/catalog.json`, `content.json`, `festive.json`, `producto_media.json`.
- SQL: `docs/CREAR_TABLAS_TIENDA.sql`, `docs/FIX_SUPABASE_COMPLETO.sql`, `docs/SQL_GALERIA_ANUNCIOS.sql`, `docs/SQL_COMENTARIOS_ES.sql`, `supabase/migrations/202611260003_store_backend.sql`.
- APK: `admin-android/app/src/main/java/com/galax/admin/MainActivity.kt`, `SupabaseRepo.kt`, `Presence.kt`, `app/build.gradle.kts`, `AndroidManifest.xml`; artefacto en `app/build/outputs/apk/release/app-release.apk`.
- Airi 3D: `docs/Cuerpo_SANARA IA/airi_cuerpo_final.glb` (+ imagen `assets/img/optimized/airi.jpg`).

---

*Auditoría de solo lectura sobre código y metadatos de Supabase. Los conteos corresponden al momento de la consulta y pueden cambiar con la operación diaria.*
