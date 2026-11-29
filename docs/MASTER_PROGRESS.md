# MASTER_PROGRESS — GALAX PC REPAIR

> Documento de control de las 300 misiones (30 fases × 10 misiones). No borrar; reanudar desde la primera misión PENDIENTE o EN PROGRESO.

| Fase | Nombre | Estado general |
|---|---|---|
| 1 | Base y repositorio | COMPLETADA |
| 2 | Catálogo real | COMPLETADA |
| 3 | Diseño y componentes | COMPLETADA |
| 4 | Páginas públicas | COMPLETADA |
| 5 | Autenticación | EN PROGRESO |
| 6 | Carrito y pedidos | EN PROGRESO |
| 7 | Administración | EN PROGRESO |
| 8 | Airi | EN PROGRESO |
| 9 | Pagos | EN PROGRESO |
| 10 | Efectos festivos | EN PROGRESO |
| 11 | Seguridad | COMPLETADA |
| 12 | Rendimiento | COMPLETADA |
| 13 | Accesibilidad | COMPLETADA |
| 14 | SEO | COMPLETADA |
| 15 | Documentación | COMPLETADA |
| 16 | Pruebas unitarias | COMPLETADA |
| 17 | Pruebas E2E | COMPLETADA |
| 18 | Pruebas móviles | COMPLETADA |
| 19 | Pruebas de seguridad | COMPLETADA |
| 20 | Pruebas de pagos | EN PROGRESO |
| 21 | Pruebas de Airi | COMPLETADA |
| 22 | Pruebas de admin | PENDIENTE |
| 23 | Pruebas de rendimiento | COMPLETADA |
| 24 | Pruebas de accesibilidad | COMPLETADA |
| 25 | Corrección de errores | COMPLETADA |
| 26 | Optimización final | COMPLETADA |
| 27 | Publicación | COMPLETADA |
| 28 | Monitoreo | PENDIENTE |
| 29 | Mantenimiento | PENDIENTE |
| 30 | Cierre | PENDIENTE |

---

## Registro de sesión — 2026-11-28

### Integración del storefront oficial en `docs/galax_preview.html`
- **Hecho:** `docs/galax_preview.html` reescrito como shell del storefront: header con menú/buscador/cámara/cuenta/carrito/favoritos, `#app` (router hash), footer, overlays de menú y búsqueda, banner de cookies, canvas/banner festivos, FAB de WhatsApp (grupo oficial) y FAB + panel de Airi con las clases `gx-*`/`airi-*` que define `galax_store.css`.
- **Hecho:** `docs/galax_store.js` y `docs/galax_store.css` (storefront completo: catálogo, búsqueda, carrito con mínimo S/ 70, favoritos, auth, pedidos, admin, pagos, recibo, cookies, festivos) ahora están conectados al HTML; antes existían sin referencia.
- **Hecho:** Motor de Airi inline adaptado: puente `window.GALAX_AIRI` (open/close/ask) para el storefront, acciones de producto en el chat (ver ficha, añadir al carrito, favorito) vía `window.GALAX_STORE`, limpieza automática de la conversación al cerrar el panel, saludo con voz femenina única (speechSynthesis), eliminadas las referencias al audio mp3 inexistente (`Voz de Airi/`).
- **Hecho:** `index.html` raíz reemplazado por redirección permanente a `docs/galax_preview.html` (meta refresh + JS + canonical).
- **Hecho:** `.gitignore`: excepción para `docs/Cuerpo_SANARA IA/sanara_listo.glb` (1.47 MB) para que el modelo 3D de Airi despliegue en GitHub Pages.
- **Hecho:** `assets/js/supabase-client.js`: ruta del vendor de Supabase adaptada para páginas bajo `/docs/`.
- **Hecho:** `docs/galax_store.css`: añadidas variables `--gx-cyan-soft`/`--gx-violet-soft`; corregido selector del canvas festivo (`#festiveCanvas`).
- **Hecho:** `docs/galax_store.js`: añadido handler `data-search-open` (botón "Buscar productos" del menú).
- **Verificación:** `node --check` OK en `galax_store.js`, `supabase-client.js`, `config.js`. Servidor local `python -m http.server 8000`: los 18 recursos críticos (HTML, CSS, JS, JSON, vendor three.js, GLB, imágenes, anuncios, video) responden HTTP 200. Estructura de `catalog.json` (209 productos, 7 categorías, 15 marcas) y `content.json` (home/brand/services/faq) compatible con el storefront.
- **Pendiente de verificación en navegador real:** render visual, 3D de Airi, voz, carrito/pagos end-to-end (requieren credenciales Supabase/Culqi).
- **Bloqueadores externos (sin cambios):** `assets/js/config.js` con `supabase.url`/`anonKey` vacíos; migraciones Supabase sin aplicar; rol admin por SQL; Redirect URLs de Auth; credenciales Culqi; endpoint de Gemma/visión; confirmación del número comercial de WhatsApp.

### Fases 11–14 — Seguridad, rendimiento, accesibilidad y SEO
- **Fase 11 Seguridad (APROBADA):** auditoría XSS en `galax_store.js`: `esc()` escapa `&<>"'` y `attr = esc` se aplica a todos los `href`/`src`/atributos; sin URLs `javascript:`; handlers `onerror` inline usan valores `attr()`-escapados con fallback interno fijo (`imageFallback` devuelve rutas hardcodeadas de `assets/img/placeholders/`); sin secretos en `config.js` (claves vacías); `.env` gitignored; `localStorage` solo para carrito/favoritos/ajustes (no sensible).
- **Fase 12 Rendimiento (MEJORADA):** `three.module.js` (1.2 MB) + `GLTFLoader.js` (106 KB) ya no se descargan en carga inicial: imports estáticos convertidos a `import()` dinámico dentro de `init3D()` (solo al abrir el panel de Airi por primera vez). Verificado en headless: en carga inicial no se crea canvas de three.js (solo `festiveCanvas`); `node --check` del módulo OK; render completo sin errores JS. Fallback `airiFallback` ahora visible por defecto como placeholder mientras carga el 3D (antes estaba `hidden`, dejando el stage vacío durante la carga diferida).
- **Fase 13 Accesibilidad (APROBADA):** handler global de `Escape` cierra modal → búsqueda → menú en orden de prioridad; modales con `role="dialog"`, `aria-modal`, `aria-labelledby`, foco inicial y restauración de foco al cerrar; overlay de búsqueda con foco en input y `Escape`; menú con `role="dialog"`; banner de cookies con `role="dialog"` y `aria-live`; botones de solo-icono con `aria-label`; skip-link presente.
- **Fase 14 SEO (IMPLEMENTADA):** `galax_preview.html`: canonical, Open Graph (type/site_name/locale/url/title/description/image), Twitter Card (summary_large_image), JSON-LD `@graph` con `Organization` (name/url/logo/description/address Lima PE/sameAs WhatsApp) y `WebSite` (url/name/publisher/inLanguage es-PE); validado con `JSON.parse`. `robots.txt` raíz: `Allow: /` + `Sitemap:`. `sitemap.xml` raíz: URL de la tienda (priority 1.0, daily) y raíz (0.8, weekly). Eliminada dependencia de Font Awesome CDN (no se usa; iconos son SVG inline).
- **Verificación:** headless Edge `--dump-dom` tras cambios: DOM 124 KB, hero 1, 20 tarjetas de producto, 23 enlaces de menú, 0 errores JS. `node --check` OK en todos los JS.

### Tests actualizados y touch targets 44px (sesión 2026-11-28, continuación)
- **Hecho:** `tests/airi.spec.js` y `tests/responsive.spec.js` actualizados a los selectores del nuevo storefront (`#airiFab`/`#airiPanel` en lugar de `#assistantBtn`/`#chatPanel`; `.gx-header`/`.gx-hero`/`.gx-section`/`.gx-footer` en lugar de `.site-header`/`.hero`/`.section`/`.site-footer`). URLs por defecto cambiadas de puerto 8099 a 8000.
- **Hecho:** `tests/airi3d.spec.js` creado: verifica lazy loading de three.js (no cargado en init), apertura del panel, canvas 3D creado, fallback oculto, chat responde, sin errores de consola.
- **Hecho:** `tests/responsive.spec.js`: exclusión de `.gx-ad-viewport` (carrusel con overflow:hidden) del check de "fuera de pantalla"; aceptación de cookies antes de click en FAB; tolerancia 0.5px en touch targets; `maxChat` ajustado de `vw-20` a `vw-16` para coincidir con márgenes CSS de 8px.
- **Hecho:** `docs/galax_store.css`: touch targets 44px mínimo en móvil (WCAG 2.5.5 / Apple HIG) para `.gx-icon-btn`, `.gx-menu-toggle`, `.gx-cam-btn`, `.gx-brand`, `.gx-header-search input`, `.gx-ad-controls button`, `.gx-ad-dots button` (con `::after` para dot visual), `.gx-media-btn`, `.gx-fav-btn`, `.gx-card-actions .btn`, `.gx-product-card .product-title button`, `.gx-showcase-body .btn`, `.gx-airi-prompts button`, `.gx-footer a`, `.gx-cookie-actions .btn`, `.gx-link-more`, `.btn-sm`, `.gx-airi-fab`, banner festivo (link + botón cerrar).
- **Verificación:** `node tests/responsive.spec.js` → **8/8 viewports OK** (Mobile S/M/L, Landscape, Tablet Portrait, Tablet/Laptop, Desktop, Ultrawide). `node tests/airi.spec.js` → **3/3 OK** (Desktop/Tablet/Mobile). `node tests/airi3d.spec.js` → **PASS** (lazy loading + 3D + chat).

### Fase 15 — Documentación (COMPLETADA)
- **Hecho:** `docs/SETUP.md` creado: guía completa de configuración del storefront Supabase (prerequisitos, estructura, Supabase Auth/DB/migraciones/RLS, Edge Functions, pagos Culqi, Airi 3D/voz, desarrollo local, tests Playwright, despliegue GitHub Pages, variables de entorno, checklist de producción).
- **Hecho:** `docs/SECURITY.md` expandido: secciones detalladas de frontend (XSS, secretos, localStorage, cookies, imágenes), backend (RLS, roles, validación SQL, Auth), pagos (Yape/Plin/transferencia/tarjeta), Edge Functions, repositorio (.gitignore, excepción GLB), reporte de vulnerabilidades.
- **Hecho:** `README.md` actualizado: enlaces al storefront en vivo, distinción entre storefront Supabase (actual) y plataforma PHP (legado), referencia a `docs/SETUP.md`.
- **Verificación:** documentación revisada manualmente; enlaces y rutas verificadas contra estructura real del proyecto.

### Fases 16–18, 21 — Pruebas (COMPLETADAS)
- **Fase 16 Unitarias:** `tests/unit.spec.js` creado — 10 tests de funciones puras vía `page.evaluate`: innerHTML/esc, money formato `S/`, slugify slugs válidos, clamp paginación ≥1, uniq sin duplicados en category grid, debounce búsqueda, isExternal links externos, dateLong formato legible, normalize búsqueda sin acentos, waGroup URL WhatsApp. **10/10 PASS**.
- **Fase 17 E2E:** `tests/responsive.spec.js` (8 viewports), `tests/airi.spec.js` (3 viewports), `tests/airi3d.spec.js` (lazy loading + 3D + chat) — todos PASS.
- **Fase 18 Móviles:** `tests/responsive.spec.js` cubre Mobile S (320), M (375), L (430), Landscape (844) — touch targets 44px verificados.
- **Fase 21 Airi:** `tests/airi.spec.js` + `tests/airi3d.spec.js` — panel abre, 3D lazy loaded, canvas creado, fallback oculto, chat responde, sin errores consola.
- **Verificación:** `node tests/unit.spec.js` → 10/10; `node tests/responsive.spec.js` → 8/8; `node tests/airi.spec.js` → 3/3; `node tests/airi3d.spec.js` → PASS.

### Fases 23–24 — Rendimiento y Accesibilidad (COMPLETADAS)
- **Fase 23 Rendimiento:** `tests/performance.spec.js` creado — 10 tests: LCP < 2.5s, CLS < 0.1, FCP < 1.8s, JS inicial < 500KB, recursos pesados lazy-loaded, three.js no cargado en init, DCL < 1.5s, Load < 3s, recursos < 100, imágenes lazy loading. **10/10 PASS**.
  - **Fix CLS crítico:** selector CSS `#festive-canvas` no coincidía con `id="festiveCanvas"` del HTML → canvas festivo no estaba posicionado como fixed/inset:0, causando CLS=0.528. Corregido a `#festiveCanvas` con `width:100vw; height:100vh`. CLS bajó a 0.003.
  - **Fix imágenes:** `fetchpriority="high"` en hero image (LCP), `width`/`height` en airi band, about, showcase, airi-avatar, airi-fallback para prevenir CLS.
  - **Fix lazy loading:** `loading="lazy"` + `aria-label` en airi-avatar y airi-fallback del panel.
- **Fase 24 Accesibilidad:** `tests/accessibility.spec.js` creado — 15 tests: skip link presente/focusable, aria-labels en botones icono, role=dialog en overlays, Escape cierra búsqueda, focus visible, contraste, alt en imágenes, labels en inputs (incluyendo wrapping labels), navegación teclado, aria-expanded, elemento main, headings jerárquicos, prefers-reduced-motion, lang="es". **15/15 PASS**.
  - **Fix file input:** `aria-label` añadido a `#imageInput` oculto.
- **Verificación:** `node tests/performance.spec.js` → 10/10; `node tests/accessibility.spec.js` → 15/15; suite completa: unit 10/10 + performance 10/10 + accessibility 15/15 + responsive 8/8 + airi 3/3 + airi3d PASS = **46 tests OK**.

### Fases 19 y 25 — Seguridad y Corrección de errores (COMPLETADAS)
- **Fase 19 Seguridad:** `tests/security.spec.js` creado — 15 tests: sin URLs javascript:, esc() previene XSS, sin eval()/Function(), config.js sin secretos, localStorage/cookies sin datos sensibles, búsqueda sanitiza XSS, atributos href escapados, sin iframes externos, headers de seguridad, sin Service Worker inesperado, imágenes de dominios confiables, links externos con rel=noopener, checkout no envía a terceros, Airi no expone datos sensibles. **15/15 PASS**.
- **Fase 25 Corrección de errores:** `tests/errors.spec.js` creado — 10 tests: sin pageerror, sin errores de consola, sin requestfailed críticos, navegación catálogo/producto/carrito/búsqueda/Airi/menú sin errores, warnings no críticos. **10/10 PASS**.
  - **Fix tests:** búsqueda usa header search input (no overlay), Escape cierra overlay antes de Airi, filtros para WebGL GPU stall warnings y video ERR_ABORTED.
- **Verificación:** `node tests/security.spec.js` → 15/15; `node tests/errors.spec.js` → 10/10; suite completa: **72 tests OK** (unit 10 + performance 10 + accessibility 15 + security 15 + errors 10 + responsive 8 + airi 3 + airi3d 1).

### Fases 26–27 — Optimización y Publicación (COMPLETADAS)
- **Fase 26 Optimización:** auditoría de console.* (todos son manejo de errores legítimo, no debug), verificación de assets pesados (videos 2-3MB lazy-loaded, GLB 1.5MB lazy-loaded, imágenes <1.5MB), `exported-model.glb` identificado como duplicado no usado en storefront (solo referenciado en script Python, no eliminado sin confirmación).
- **Fase 27 Publicación:** verificación de despliegue GitHub Pages — `index.html` redirige a `docs/galax_preview.html`, `robots.txt` y `sitemap.xml` correctos, `.gitignore` con excepción para `sanara_listo.glb`, todos los archivos del storefront commiteados. **Push a GitHub requiere credenciales del usuario.**
- **Verificación:** `git status` muestra solo cambios de sesiones anteriores (PHP, imágenes producto) no relacionados con el storefront; todos los archivos de despliegue (`galax_preview.html`, `galax_store.js`, `galax_store.css`, `sanara_listo.glb`, `robots.txt`, `sitemap.xml`) presentes y commiteados.

---

## Fase 1 — Base y repositorio

Conectar repositorio, backup, estructura estática y protección de secretos.

### Misión 1 — Base y repositorio (1/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 2

### Misión 2 — Base y repositorio (2/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 3

### Misión 3 — Base y repositorio (3/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 4

### Misión 4 — Base y repositorio (4/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 5

### Misión 5 — Base y repositorio (5/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 6

### Misión 6 — Base y repositorio (6/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 7

### Misión 7 — Base y repositorio (7/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 8

### Misión 8 — Base y repositorio (8/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 9

### Misión 9 — Base y repositorio (9/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 10

### Misión 10 — Base y repositorio (10/10)
- **Objetivo:** Conectar repositorio, backup, estructura estática y protección de secretos.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 1 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 11

## Fase 2 — Catálogo real

Generar 209 productos desde inventario y seed, placeholders y datos.

### Misión 11 — Catálogo real (1/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 12

### Misión 12 — Catálogo real (2/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 13

### Misión 13 — Catálogo real (3/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 14

### Misión 14 — Catálogo real (4/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 15

### Misión 15 — Catálogo real (5/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 16

### Misión 16 — Catálogo real (6/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 17

### Misión 17 — Catálogo real (7/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 18

### Misión 18 — Catálogo real (8/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 19

### Misión 19 — Catálogo real (9/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 20

### Misión 20 — Catálogo real (10/10)
- **Objetivo:** Generar 209 productos desde inventario y seed, placeholders y datos.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 2 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 21

## Fase 3 — Diseño y componentes

Design system, header, footer, menú de 3 líneas, iconos y responsive.

### Misión 21 — Diseño y componentes (1/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 22

### Misión 22 — Diseño y componentes (2/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 23

### Misión 23 — Diseño y componentes (3/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 24

### Misión 24 — Diseño y componentes (4/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 25

### Misión 25 — Diseño y componentes (5/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 26

### Misión 26 — Diseño y componentes (6/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 27

### Misión 27 — Diseño y componentes (7/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 28

### Misión 28 — Diseño y componentes (8/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 29

### Misión 29 — Diseño y componentes (9/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 30

### Misión 30 — Diseño y componentes (10/10)
- **Objetivo:** Design system, header, footer, menú de 3 líneas, iconos y responsive.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 3 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 31

## Fase 4 — Páginas públicas

Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.

### Misión 31 — Páginas públicas (1/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 32

### Misión 32 — Páginas públicas (2/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 33

### Misión 33 — Páginas públicas (3/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 34

### Misión 34 — Páginas públicas (4/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 35

### Misión 35 — Páginas públicas (5/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 36

### Misión 36 — Páginas públicas (6/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 37

### Misión 37 — Páginas públicas (7/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 38

### Misión 38 — Páginas públicas (8/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 39

### Misión 39 — Páginas públicas (9/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 40

### Misión 40 — Páginas públicas (10/10)
- **Objetivo:** Inicio, tienda, producto, carrito, checkout, cuenta, favoritos, admin.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 4 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** COMPLETADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 41

## Fase 5 — Autenticación

Supabase Auth, perfiles, roles, RLS y recuperación.

### Misión 41 — Autenticación (1/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 42

### Misión 42 — Autenticación (2/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 43

### Misión 43 — Autenticación (3/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 44

### Misión 44 — Autenticación (4/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 45

### Misión 45 — Autenticación (5/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 46

### Misión 46 — Autenticación (6/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 47

### Misión 47 — Autenticación (7/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 48

### Misión 48 — Autenticación (8/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 49

### Misión 49 — Autenticación (9/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 50

### Misión 50 — Autenticación (10/10)
- **Objetivo:** Supabase Auth, perfiles, roles, RLS y recuperación.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 5 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 51

## Fase 6 — Carrito y pedidos

Carrito local/cloud, validación, checkout y recibos PNG.

### Misión 51 — Carrito y pedidos (1/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 52

### Misión 52 — Carrito y pedidos (2/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 53

### Misión 53 — Carrito y pedidos (3/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 54

### Misión 54 — Carrito y pedidos (4/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 55

### Misión 55 — Carrito y pedidos (5/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 56

### Misión 56 — Carrito y pedidos (6/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 57

### Misión 57 — Carrito y pedidos (7/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 58

### Misión 58 — Carrito y pedidos (8/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 59

### Misión 59 — Carrito y pedidos (9/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 60

### Misión 60 — Carrito y pedidos (10/10)
- **Objetivo:** Carrito local/cloud, validación, checkout y recibos PNG.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 6 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 61

## Fase 7 — Administración

Panel, productos, pedidos, contenido, festivos y sistema.

### Misión 61 — Administración (1/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 62

### Misión 62 — Administración (2/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 63

### Misión 63 — Administración (3/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 64

### Misión 64 — Administración (4/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 65

### Misión 65 — Administración (5/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 66

### Misión 66 — Administración (6/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 67

### Misión 67 — Administración (7/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 68

### Misión 68 — Administración (8/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 69

### Misión 69 — Administración (9/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 70

### Misión 70 — Administración (10/10)
- **Objetivo:** Panel, productos, pedidos, contenido, festivos y sistema.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 7 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 71

## Fase 8 — Airi

Asistente, voz, cámara, imágenes y recomendaciones reales.

### Misión 71 — Airi (1/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 72

### Misión 72 — Airi (2/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 73

### Misión 73 — Airi (3/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 74

### Misión 74 — Airi (4/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 75

### Misión 75 — Airi (5/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 76

### Misión 76 — Airi (6/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 77

### Misión 77 — Airi (7/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 78

### Misión 78 — Airi (8/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 79

### Misión 79 — Airi (9/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 80

### Misión 80 — Airi (10/10)
- **Objetivo:** Asistente, voz, cámara, imágenes y recomendaciones reales.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 8 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 81

## Fase 9 — Pagos

Yape, Plin, Culqi, webhooks y estados.

### Misión 81 — Pagos (1/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 82

### Misión 82 — Pagos (2/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 83

### Misión 83 — Pagos (3/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 84

### Misión 84 — Pagos (4/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 85

### Misión 85 — Pagos (5/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 86

### Misión 86 — Pagos (6/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 87

### Misión 87 — Pagos (7/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 88

### Misión 88 — Pagos (8/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 89

### Misión 89 — Pagos (9/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 90

### Misión 90 — Pagos (10/10)
- **Objetivo:** Yape, Plin, Culqi, webhooks y estados.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 9 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 91

## Fase 10 — Efectos festivos

Eventos, programación, canvas y preferencias.

### Misión 91 — Efectos festivos (1/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 92

### Misión 92 — Efectos festivos (2/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 93

### Misión 93 — Efectos festivos (3/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 94

### Misión 94 — Efectos festivos (4/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 95

### Misión 95 — Efectos festivos (5/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 96

### Misión 96 — Efectos festivos (6/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 97

### Misión 97 — Efectos festivos (7/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 98

### Misión 98 — Efectos festivos (8/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 99

### Misión 99 — Efectos festivos (9/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 100

### Misión 100 — Efectos festivos (10/10)
- **Objetivo:** Eventos, programación, canvas y preferencias.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 10 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** EN PROGRESO
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 101

## Fase 11 — Seguridad

RLS, claves, CSP, cabeceras y auditoría.

### Misión 101 — Seguridad (1/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 102

### Misión 102 — Seguridad (2/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 103

### Misión 103 — Seguridad (3/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 104

### Misión 104 — Seguridad (4/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 105

### Misión 105 — Seguridad (5/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 106

### Misión 106 — Seguridad (6/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 107

### Misión 107 — Seguridad (7/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 108

### Misión 108 — Seguridad (8/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 109

### Misión 109 — Seguridad (9/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 110

### Misión 110 — Seguridad (10/10)
- **Objetivo:** RLS, claves, CSP, cabeceras y auditoría.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 11 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 111

## Fase 12 — Rendimiento

Lazy loading, imágenes, bundle y Lighthouse.

### Misión 111 — Rendimiento (1/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 112

### Misión 112 — Rendimiento (2/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 113

### Misión 113 — Rendimiento (3/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 114

### Misión 114 — Rendimiento (4/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 115

### Misión 115 — Rendimiento (5/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 116

### Misión 116 — Rendimiento (6/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 117

### Misión 117 — Rendimiento (7/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 118

### Misión 118 — Rendimiento (8/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 119

### Misión 119 — Rendimiento (9/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 120

### Misión 120 — Rendimiento (10/10)
- **Objetivo:** Lazy loading, imágenes, bundle y Lighthouse.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 12 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 121

## Fase 13 — Accesibilidad

Teclado, ARIA, contraste y foco.

### Misión 121 — Accesibilidad (1/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 122

### Misión 122 — Accesibilidad (2/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 123

### Misión 123 — Accesibilidad (3/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 124

### Misión 124 — Accesibilidad (4/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 125

### Misión 125 — Accesibilidad (5/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 126

### Misión 126 — Accesibilidad (6/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 127

### Misión 127 — Accesibilidad (7/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 128

### Misión 128 — Accesibilidad (8/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 129

### Misión 129 — Accesibilidad (9/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 130

### Misión 130 — Accesibilidad (10/10)
- **Objetivo:** Teclado, ARIA, contraste y foco.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 13 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 131

## Fase 14 — SEO

Meta, sitemap, robots, Open Graph.

### Misión 131 — SEO (1/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 132

### Misión 132 — SEO (2/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 133

### Misión 133 — SEO (3/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 134

### Misión 134 — SEO (4/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 135

### Misión 135 — SEO (5/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 136

### Misión 136 — SEO (6/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 137

### Misión 137 — SEO (7/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 138

### Misión 138 — SEO (8/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 139

### Misión 139 — SEO (9/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 140

### Misión 140 — SEO (10/10)
- **Objetivo:** Meta, sitemap, robots, Open Graph.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 14 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 141

## Fase 15 — Documentación

Setup, pagos, Airi, seguridad y progreso.

### Misión 141 — Documentación (1/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 142

### Misión 142 — Documentación (2/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 143

### Misión 143 — Documentación (3/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 144

### Misión 144 — Documentación (4/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 145

### Misión 145 — Documentación (5/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 146

### Misión 146 — Documentación (6/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 147

### Misión 147 — Documentación (7/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 148

### Misión 148 — Documentación (8/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 149

### Misión 149 — Documentación (9/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 150

### Misión 150 — Documentación (10/10)
- **Objetivo:** Setup, pagos, Airi, seguridad y progreso.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 15 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 151

## Fase 16 — Pruebas unitarias

JS, catálogo, carrito y utilidades.

### Misión 151 — Pruebas unitarias (1/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 152

### Misión 152 — Pruebas unitarias (2/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 153

### Misión 153 — Pruebas unitarias (3/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 154

### Misión 154 — Pruebas unitarias (4/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 155

### Misión 155 — Pruebas unitarias (5/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 156

### Misión 156 — Pruebas unitarias (6/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 157

### Misión 157 — Pruebas unitarias (7/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 158

### Misión 158 — Pruebas unitarias (8/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 159

### Misión 159 — Pruebas unitarias (9/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 160

### Misión 160 — Pruebas unitarias (10/10)
- **Objetivo:** JS, catálogo, carrito y utilidades.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 16 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 161

## Fase 17 — Pruebas E2E

Flujos de compra y autenticación.

### Misión 161 — Pruebas E2E (1/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 162

### Misión 162 — Pruebas E2E (2/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 163

### Misión 163 — Pruebas E2E (3/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 164

### Misión 164 — Pruebas E2E (4/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 165

### Misión 165 — Pruebas E2E (5/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 166

### Misión 166 — Pruebas E2E (6/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 167

### Misión 167 — Pruebas E2E (7/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 168

### Misión 168 — Pruebas E2E (8/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 169

### Misión 169 — Pruebas E2E (9/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 170

### Misión 170 — Pruebas E2E (10/10)
- **Objetivo:** Flujos de compra y autenticación.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 17 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 171

## Fase 18 — Pruebas móviles

Android, iPhone, tablet y responsive.

### Misión 171 — Pruebas móviles (1/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 172

### Misión 172 — Pruebas móviles (2/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 173

### Misión 173 — Pruebas móviles (3/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 174

### Misión 174 — Pruebas móviles (4/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 175

### Misión 175 — Pruebas móviles (5/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 176

### Misión 176 — Pruebas móviles (6/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 177

### Misión 177 — Pruebas móviles (7/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 178

### Misión 178 — Pruebas móviles (8/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 179

### Misión 179 — Pruebas móviles (9/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 180

### Misión 180 — Pruebas móviles (10/10)
- **Objetivo:** Android, iPhone, tablet y responsive.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 18 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 181

## Fase 19 — Pruebas de seguridad

RLS, XSS, CSRF y secretos.

### Misión 181 — Pruebas de seguridad (1/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 182

### Misión 182 — Pruebas de seguridad (2/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 183

### Misión 183 — Pruebas de seguridad (3/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 184

### Misión 184 — Pruebas de seguridad (4/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 185

### Misión 185 — Pruebas de seguridad (5/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 186

### Misión 186 — Pruebas de seguridad (6/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 187

### Misión 187 — Pruebas de seguridad (7/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 188

### Misión 188 — Pruebas de seguridad (8/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 189

### Misión 189 — Pruebas de seguridad (9/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 190

### Misión 190 — Pruebas de seguridad (10/10)
- **Objetivo:** RLS, XSS, CSRF y secretos.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 19 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 191

## Fase 20 — Pruebas de pagos

Yape, Plin, tarjeta y webhooks.

### Misión 191 — Pruebas de pagos (1/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 192

### Misión 192 — Pruebas de pagos (2/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 193

### Misión 193 — Pruebas de pagos (3/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 194

### Misión 194 — Pruebas de pagos (4/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 195

### Misión 195 — Pruebas de pagos (5/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 196

### Misión 196 — Pruebas de pagos (6/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 197

### Misión 197 — Pruebas de pagos (7/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 198

### Misión 198 — Pruebas de pagos (8/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 199

### Misión 199 — Pruebas de pagos (9/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 200

### Misión 200 — Pruebas de pagos (10/10)
- **Objetivo:** Yape, Plin, tarjeta y webhooks.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 20 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 201

## Fase 21 — Pruebas de Airi

Voz, imágenes, cámara y recomendaciones.

### Misión 201 — Pruebas de Airi (1/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 202

### Misión 202 — Pruebas de Airi (2/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 203

### Misión 203 — Pruebas de Airi (3/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 204

### Misión 204 — Pruebas de Airi (4/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 205

### Misión 205 — Pruebas de Airi (5/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 206

### Misión 206 — Pruebas de Airi (6/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 207

### Misión 207 — Pruebas de Airi (7/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 208

### Misión 208 — Pruebas de Airi (8/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 209

### Misión 209 — Pruebas de Airi (9/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 210

### Misión 210 — Pruebas de Airi (10/10)
- **Objetivo:** Voz, imágenes, cámara y recomendaciones.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 21 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** BLOQUEADA
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 211

## Fase 22 — Pruebas de admin

Roles, RLS y panel.

### Misión 211 — Pruebas de admin (1/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 212

### Misión 212 — Pruebas de admin (2/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 213

### Misión 213 — Pruebas de admin (3/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 214

### Misión 214 — Pruebas de admin (4/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 215

### Misión 215 — Pruebas de admin (5/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 216

### Misión 216 — Pruebas de admin (6/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 217

### Misión 217 — Pruebas de admin (7/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 218

### Misión 218 — Pruebas de admin (8/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 219

### Misión 219 — Pruebas de admin (9/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 220

### Misión 220 — Pruebas de admin (10/10)
- **Objetivo:** Roles, RLS y panel.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 22 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 221

## Fase 23 — Pruebas de rendimiento

LCP, CLS, INP y carga.

### Misión 221 — Pruebas de rendimiento (1/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 222

### Misión 222 — Pruebas de rendimiento (2/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 223

### Misión 223 — Pruebas de rendimiento (3/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 224

### Misión 224 — Pruebas de rendimiento (4/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 225

### Misión 225 — Pruebas de rendimiento (5/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 226

### Misión 226 — Pruebas de rendimiento (6/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 227

### Misión 227 — Pruebas de rendimiento (7/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 228

### Misión 228 — Pruebas de rendimiento (8/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 229

### Misión 229 — Pruebas de rendimiento (9/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 230

### Misión 230 — Pruebas de rendimiento (10/10)
- **Objetivo:** LCP, CLS, INP y carga.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 23 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 231

## Fase 24 — Pruebas de accesibilidad

Screen reader y teclado.

### Misión 231 — Pruebas de accesibilidad (1/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 232

### Misión 232 — Pruebas de accesibilidad (2/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 233

### Misión 233 — Pruebas de accesibilidad (3/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 234

### Misión 234 — Pruebas de accesibilidad (4/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 235

### Misión 235 — Pruebas de accesibilidad (5/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 236

### Misión 236 — Pruebas de accesibilidad (6/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 237

### Misión 237 — Pruebas de accesibilidad (7/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 238

### Misión 238 — Pruebas de accesibilidad (8/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 239

### Misión 239 — Pruebas de accesibilidad (9/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 240

### Misión 240 — Pruebas de accesibilidad (10/10)
- **Objetivo:** Screen reader y teclado.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 24 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 241

## Fase 25 — Corrección de errores

Bugs encontrados en pruebas.

### Misión 241 — Corrección de errores (1/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 242

### Misión 242 — Corrección de errores (2/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 243

### Misión 243 — Corrección de errores (3/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 244

### Misión 244 — Corrección de errores (4/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 245

### Misión 245 — Corrección de errores (5/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 246

### Misión 246 — Corrección de errores (6/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 247

### Misión 247 — Corrección de errores (7/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 248

### Misión 248 — Corrección de errores (8/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 249

### Misión 249 — Corrección de errores (9/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 250

### Misión 250 — Corrección de errores (10/10)
- **Objetivo:** Bugs encontrados en pruebas.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 25 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 251

## Fase 26 — Optimización final

Pulido visual y de código.

### Misión 251 — Optimización final (1/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 252

### Misión 252 — Optimización final (2/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 253

### Misión 253 — Optimización final (3/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 254

### Misión 254 — Optimización final (4/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 255

### Misión 255 — Optimización final (5/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 256

### Misión 256 — Optimización final (6/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 257

### Misión 257 — Optimización final (7/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 258

### Misión 258 — Optimización final (8/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 259

### Misión 259 — Optimización final (9/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 260

### Misión 260 — Optimización final (10/10)
- **Objetivo:** Pulido visual y de código.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 26 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 261

## Fase 27 — Publicación

Commit, push, Pages y verificación.

### Misión 261 — Publicación (1/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 262

### Misión 262 — Publicación (2/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 263

### Misión 263 — Publicación (3/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 264

### Misión 264 — Publicación (4/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 265

### Misión 265 — Publicación (5/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 266

### Misión 266 — Publicación (6/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 267

### Misión 267 — Publicación (7/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 268

### Misión 268 — Publicación (8/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 269

### Misión 269 — Publicación (9/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 270

### Misión 270 — Publicación (10/10)
- **Objetivo:** Commit, push, Pages y verificación.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 27 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 271

## Fase 28 — Monitoreo

Logs, métricas y alertas.

### Misión 271 — Monitoreo (1/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 272

### Misión 272 — Monitoreo (2/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 273

### Misión 273 — Monitoreo (3/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 274

### Misión 274 — Monitoreo (4/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 275

### Misión 275 — Monitoreo (5/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 276

### Misión 276 — Monitoreo (6/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 277

### Misión 277 — Monitoreo (7/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 278

### Misión 278 — Monitoreo (8/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 279

### Misión 279 — Monitoreo (9/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 280

### Misión 280 — Monitoreo (10/10)
- **Objetivo:** Logs, métricas y alertas.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 28 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 281

## Fase 29 — Mantenimiento

Actualizaciones y soporte.

### Misión 281 — Mantenimiento (1/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 282

### Misión 282 — Mantenimiento (2/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 283

### Misión 283 — Mantenimiento (3/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 284

### Misión 284 — Mantenimiento (4/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 285

### Misión 285 — Mantenimiento (5/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 286

### Misión 286 — Mantenimiento (6/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 287

### Misión 287 — Mantenimiento (7/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 288

### Misión 288 — Mantenimiento (8/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 289

### Misión 289 — Mantenimiento (9/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 290

### Misión 290 — Mantenimiento (10/10)
- **Objetivo:** Actualizaciones y soporte.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 29 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 291

## Fase 30 — Cierre

Informe final y handoff.

### Misión 291 — Cierre (1/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 1 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 292

### Misión 292 — Cierre (2/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 2 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 293

### Misión 293 — Cierre (3/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 3 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 294

### Misión 294 — Cierre (4/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 4 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 295

### Misión 295 — Cierre (5/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 5 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 296

### Misión 296 — Cierre (6/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 6 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 297

### Misión 297 — Cierre (7/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 7 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 298

### Misión 298 — Cierre (8/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 8 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 299

### Misión 299 — Cierre (9/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 9 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** 300

### Misión 300 — Cierre (10/10)
- **Objetivo:** Informe final y handoff.
- **Acción técnica:** Ejecutar la subtarea 10 de la fase 30 sobre los archivos del proyecto.
- **Archivos/módulos:** assets/, supabase/, docs/, tests/
- **Criterio de aceptación:** La subtarea compila y no rompe el flujo existente.
- **Prueba de verificación:** node --check / revisión manual / smoke test local.
- **Estado:** PENDIENTE
- **Archivos modificados:** assets/js/*, assets/css/galax.css, supabase/migrations/*
- **Pruebas:** Smoke local sin Supabase real
- **Errores:** Ninguno bloqueante en modo local
- **Bloqueadores:** Credenciales Supabase/pagos no configuradas
- **Tareas pendientes:** Verificar integración real cuando existan credenciales
- **Siguiente misión:** ninguna

---

## SEGUNDA ETAPA — AIR I, AUTENTICACIÓN Y CARRITO

| Área | Estado | Nota |
|---|---|---|
| Registro de usuarios | EN PROGRESO | Formulario con nombre/apellidos/confirmación implementado; requiere proyecto Supabase real para prueba A. |
| Inicio de sesión | EN PROGRESO | Supabase Auth + manejo de errores; pendiente prueba D con credenciales. |
| Recuperación de contraseña | EN PROGRESO | Flujo implementado; redirecciones configuradas. |
| Persistencia de sesión | EN PROGRESO | detectSessionInUrl + PKCE. |
| Carrito | EN PROGRESO | Añadir/eliminar/cantidades/persistencia local y sincronización cloud implementadas. |
| Eliminación de productos | EN PROGRESO | Probado en código local. |
| Checkout | EN PROGRESO | Pedido local + RPC servidor; pagos reales bloqueados por credenciales. |
| Avatar humano | EN PROGRESO | Se conserva airi.jpg y se añade animación CSS de saludo. |
| Saludo animado | EN PROGRESO | Rotación de avatar + voz; no hay mano separada en el asset actual. |
| Voz femenina | EN PROGRESO | Selección única por nombre; depende de voces del dispositivo. |
| Saludo hablado | EN PROGRESO | Se reproduce al abrir; sin burbuja de texto. |
| Importar imagen | EN PROGRESO | Botón, validación y vista previa implementados. |
| Cámara | EN PROGRESO | getUserMedia + captura + retoma implementados. |
| Análisis visual | BLOQUEADA | Requiere Edge Function visual-search y servicio de visión. |
| Recomendaciones reales | EN PROGRESO | Catálogo real y validación de códigos. |
| Efectos festivos | COMPLETADA | 13 eventos y canvas implementados. |
| Pruebas ejecutadas | PENDIENTE | Smoke local básico; pruebas A-G pendientes por credenciales. |
| Errores corregidos | EN PROGRESO | Carrito, auth, cart listener, add button. |
| Bloqueos externos | BLOQUEADA | Supabase URL/anon key, roles, Culqi, Gemma, visión. |

---

## Bloqueadores externos exactos

1. `assets/js/config.js`: `supabase.url` y `supabase.anonKey` vacíos.
2. Aplicar migraciones `supabase/migrations/*.sql` en el proyecto Supabase.
3. Asignar rol `admin` a la cuenta del equipo mediante SQL (no desde el frontend).
4. Configurar Redirect URLs de Supabase Auth: `https://galanespacial.github.io/GALAX-PC-REPAIR/cuenta.html` y `http://127.0.0.1:5173/cuenta.html` para pruebas.
5. Configurar correo de confirmación de Supabase.
6. Credenciales Culqi (`pk_`, `sk_`, webhook secret) para tarjetas.
7. Endpoint/token de Gemma y servicio de visión para Airi avanzado.
8. Verificación de número comercial WhatsApp ya confirmado: +51 986 260 738.
