/* =====================================================================
   GALAX PC REPAIR — i18n ES/EN (interfaz estática + storefront docs).
   Traduce textos de UI por coincidencia exacta; el contenido de catálogo
   (nombres de productos, categorías, descripciones) se conserva en español.
   Preferencia persistida en localStorage['galax_lang'].
   ===================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'galax_lang';
  const LANGS = { es: 'Español', en: 'English' };

  /* Diccionario ES -> EN. Claves normalizadas (espacios simples, trim). */
  const DICT = {
    /* Navegación / header */
    'Inicio': 'Home', 'Catálogo': 'Catalog', 'Servicios': 'Services', 'Nosotros': 'About us', 'Contacto': 'Contact',
    'Todo el catálogo': 'Full catalog', 'Servicios técnicos': 'Technical services', 'Sobre GALAX': 'About GALAX',
    'Mi cuenta': 'My account', 'Mi cuenta / ingresar': 'My account / sign in', 'Acceso de equipo': 'Team access',
    'Favoritos': 'Favorites', 'Carrito': 'Cart', 'Carrito de compras': 'Shopping cart', 'Mis pedidos': 'My orders',
    'Buscar': 'Search', 'Buscar en el catálogo': 'Search the catalog', 'Buscar productos': 'Search products',
    'Abrir menú': 'Open menu', 'Cerrar menú': 'Close menu', 'Cerrar': 'Close', 'Menú': 'Menu',
    'Venta y servicio técnico en Perú': 'Sales and technical service in Peru', 'Catálogo con stock real': 'Catalog with real stock',
    'WhatsApp': 'WhatsApp', 'Servicio técnico': 'Technical service', 'Airi · asistente IA': 'Airi · AI assistant',
    'Hablar con Airi': 'Talk to Airi', 'Grupo oficial': 'Official group', 'Ingresar': 'Sign in', 'Crear cuenta': 'Create account',
    'Iniciar sesión': 'Sign in', 'Cerrar sesión': 'Sign out', 'Recuperar': 'Recover', 'Panel': 'Dashboard',
    /* Menú lateral */
    'Menú de GALAX PC REPAIR': 'GALAX PC REPAIR menu', 'Tienda, cuenta, servicio técnico y políticas en un solo lugar.': 'Store, account, technical service and policies in one place.',
    'Tienda': 'Store', 'Tu cuenta': 'Your account', 'Información': 'Information', 'Políticas': 'Policies', 'Preferencias': 'Preferences',
    'Todos los productos': 'All products', 'Solicitar diagnóstico': 'Request diagnosis', 'Sobre nosotros': 'About us',
    'Contacto y WhatsApp': 'Contact and WhatsApp', 'Métodos de pago': 'Payment methods', 'Acerca de GALAX PC REPAIR': 'About GALAX PC REPAIR',
    'Soporte': 'Support', 'Términos y condiciones': 'Terms and conditions', 'Política de privacidad': 'Privacy policy',
    'Cambios y devoluciones': 'Returns and exchanges', 'Política de envíos': 'Shipping policy', 'Cookies': 'Cookies',
    'Efectos festivos': 'Festive effects', 'Reducir movimiento': 'Reduce motion', 'Configurar cookies': 'Cookie settings',
    'Ayuda y soporte': 'Help and support', '¿Necesitas ayuda ahora?': 'Need help now?',
    'El grupo oficial de WhatsApp está fuera del menú, siempre visible. Airi también puede ayudarte con el catálogo real.': 'The official WhatsApp group is outside the menu, always visible. Airi can also help you with the real catalog.',
    /* Botones comunes */
    'Añadir al carrito': 'Add to cart', 'Agregar al carrito': 'Add to cart', 'Comprar ahora': 'Buy now', 'Ver catálogo': 'View catalog',
    'Ver todo': 'View all', 'Ver detalle': 'View details', 'Ocultar detalle': 'Hide details', 'Seguir comprando': 'Keep shopping',
    'Finalizar compra': 'Checkout', 'Vaciar': 'Clear', 'Limpiar': 'Clear', 'Limpiar filtros': 'Clear filters', 'Aplicar precio': 'Apply price',
    'Anterior': 'Previous', 'Siguiente': 'Next', 'Primera página': 'First page', 'Última página': 'Last page', 'Página': 'Page',
    'de': 'of', 'Descargar recibo PNG': 'Download PNG receipt', 'Coordinar por WhatsApp': 'Coordinate via WhatsApp',
    'Consultar': 'Ask', 'Consultar por WhatsApp': 'Ask via WhatsApp', 'Consultar disponibilidad': 'Check availability',
    'Guardar datos': 'Save data', 'Enviar pedido (pendiente de pago)': 'Send order (payment pending)', 'Enviar pedido': 'Send order',
    'Preparar mensaje de WhatsApp': 'Prepare WhatsApp message', 'Otros canales': 'Other channels', 'Volver a la tienda': 'Back to store',
    'Ir a mi cuenta': 'Go to my account', 'Ver mi cuenta': 'View my account', 'Seguir explorando': 'Keep exploring',
    'Ver ficha': 'View product', 'Añadir': 'Add', 'Quitar': 'Remove', 'Eliminar': 'Delete', 'Editar': 'Edit', 'Actualizar': 'Refresh',
    'Exportar CSV': 'Export CSV', 'Sí, vaciar': 'Yes, clear', 'Sí, borrar': 'Yes, delete', 'Cancelar': 'Cancel', 'Aceptar': 'OK',
    'Confirmar': 'Confirm', 'Enviar': 'Send', 'Copiar': 'Copy', 'Descargar': 'Download', 'Ver pedido': 'View order',
    /* Estados / stock */
    'Agotado': 'Out of stock', 'Disponible': 'Available', 'Últimas unidades': 'Last units', 'Stock disponible': 'Stock available',
    'Foto real': 'Real photo', 'Foto real del producto': 'Real product photo', 'Imagen referencial': 'Reference image', 'Referencial': 'Reference',
    'Nuevo': 'New', 'Precio': 'Price', 'Precio en soles': 'Price in soles', 'Incluye IGV cuando corresponde': 'Includes VAT when applicable',
    'Se valida al crear el pedido': 'Validated when creating the order', 'Se valida al confirmar': 'Validated on confirmation',
    /* Carrito / checkout */
    'Tu carrito': 'Your cart', 'Tu carrito está vacío': 'Your cart is empty', 'Explora el catálogo con stock real y agrega el equipo que buscas.': 'Browse the catalog with real stock and add the gear you need.',
    'Productos': 'Products', 'Resumen': 'Summary', 'Subtotal': 'Subtotal', 'Descuentos': 'Discounts', 'Envío': 'Shipping',
    'Total referencial': 'Reference total', 'Total': 'Total', 'Envío Lima': 'Lima shipping', 'Recojo en taller': 'Workshop pickup',
    'Envío provincia (por cotizar)': 'Province shipping (to quote)', 'Por cotizar': 'To quote', 'Se calcula en el checkout': 'Calculated at checkout',
    'Sin costo de envío': 'No shipping cost', 'Envío en Lima — S/ 12': 'Lima shipping — S/ 12', 'Recojo en el taller — sin costo de envío': 'Workshop pickup — no shipping cost',
    'Provincia — envío por cotizar': 'Province — shipping to quote', 'Datos de contacto': 'Contact details', 'Entrega': 'Delivery',
    'Forma de pago': 'Payment method', 'Completar pedido': 'Complete order', 'Carrito': 'Cart', 'Checkout': 'Checkout', 'Confirmación': 'Confirmation',
    'Nombre y apellidos': 'Full name', 'WhatsApp / teléfono': 'WhatsApp / phone', 'Correo electrónico': 'Email', 'Documento (opcional)': 'Document (optional)',
    'Notas del pedido': 'Order notes', 'Dirección de entrega': 'Delivery address', 'Ciudad / distrito': 'City / district', 'Departamento': 'Department',
    'Yape': 'Yape', 'Plin': 'Plin', 'Transferencia bancaria': 'Bank transfer', 'Tarjeta Visa / Mastercard': 'Visa / Mastercard',
    'He revisado el pedido y acepto que las imágenes referenciales no garantizan el acabado exacto, que el stock se valida al confirmar y que este recibo no es una factura SUNAT.': 'I have reviewed the order and accept that reference images do not guarantee the exact finish, that stock is validated on confirmation, and that this receipt is not a SUNAT invoice.',
    'No se procesa ningún pago automáticamente. Yape, Plin y transferencia quedan pendientes de confirmación.': 'No payment is processed automatically. Yape, Plin and transfer remain pending confirmation.',
    'Tu pedido': 'Your order', 'Qué pasa después': 'What happens next', 'Recibes un código de pedido y el recibo PNG.': 'You receive an order code and the PNG receipt.',
    'Coordinamos stock y pago por WhatsApp.': 'We coordinate stock and payment via WhatsApp.', 'El pedido se marca confirmado solo cuando el equipo verifica el pago.': 'The order is marked confirmed only when the team verifies payment.',
    'Pedido registrado': 'Order registered', 'Gracias': 'Thank you', 'Tu pedido quedó': 'Your order is', 'pendiente de confirmación de stock y pago': 'pending stock and payment confirmation',
    'No se ha cobrado nada automáticamente.': 'Nothing has been charged automatically.', 'Estado': 'Status', 'Pago': 'Payment', 'Entrega': 'Delivery',
    'Pendiente': 'Pending', 'Confirmado': 'Confirmed', 'Pagado': 'Paid', 'Enviado': 'Shipped', 'Entregado': 'Delivered', 'Cancelado': 'Cancelled', 'Rechazado': 'Rejected',
    'El recibo PNG es un comprobante comercial interno, no una factura electrónica SUNAT.': 'The PNG receipt is an internal commercial proof, not a SUNAT electronic invoice.',
    'Coordinar': 'Coordinate', 'Ver detalle': 'View details', 'Recibo PNG': 'PNG receipt', 'productos': 'products', 'líneas': 'lines',
    /* Cuenta */
    'Mi cuenta': 'My account', 'Accede a tu cuenta GALAX PC REPAIR, revisa tus pedidos y descarga tus recibos, o guarda tu perfil en este dispositivo.': 'Access your GALAX PC REPAIR account, review your orders and download receipts, or save your profile on this device.',
    'Consulta tus pedidos, descarga tus recibos y administra tus datos. La cuenta en la nube se habilita cuando Supabase está configurado.': 'Check your orders, download receipts and manage your data. The cloud account is enabled when Supabase is configured.',
    'Mis datos': 'My details', 'Favoritos': 'Favorites', 'Seguridad': 'Security', 'Perfil': 'Profile', 'Pedidos': 'Orders',
    'Aún no hay pedidos': 'No orders yet', 'Cuando completes un pedido, aparecerá aquí con su recibo descargable.': 'When you complete an order, it will appear here with a downloadable receipt.',
    'Los pedidos locales se guardan en este navegador. Los pedidos con Supabase solo se muestran a la cuenta dueña.': 'Local orders are stored in this browser. Supabase orders are only shown to the owner account.',
    'Nombre y apellidos': 'Full name', 'Correo': 'Email', 'Dirección de entrega': 'Delivery address', 'Guardar datos': 'Save data',
    'Perfil actualizado en tu cuenta y en este dispositivo.': 'Profile updated in your account and on this device.', 'Datos guardados en este dispositivo.': 'Data saved on this device.',
    'Cuenta Supabase conectada': 'Supabase account connected', 'Perfil de este dispositivo': 'This device profile',
    /* Servicios */
    'Servicio técnico': 'Technical service', 'Diagnóstico, reparación y mantenimiento. Cada caso se evalúa antes de cotizar; no publicamos precios de servicio que no estén confirmados.': 'Diagnosis, repair and maintenance. Each case is evaluated before quoting; we do not publish unconfirmed service prices.',
    'Servicios disponibles': 'Available services', 'Solicitar diagnóstico': 'Request diagnosis', 'Cómo trabajamos': 'How we work', 'De la consulta al equipo funcionando': 'From inquiry to working device',
    'Cuéntanos el problema': 'Tell us the problem', 'Evaluación': 'Evaluation', 'Cotización': 'Quote', 'Reparación y prueba': 'Repair and testing', 'Entrega y seguimiento': 'Delivery and follow-up',
    'Alcance': 'Scope', 'Qué podemos revisar': 'What we can check', 'Importante': 'Important', 'No prometemos recuperar datos ni reparar todos los equipos.': 'We do not promise data recovery or repairing every device.',
    'Cuéntanos qué pasa con tu equipo': 'Tell us what is wrong with your device', 'El formulario prepara un mensaje de WhatsApp con tus datos. No se envía ni se guarda en un servidor desde esta página.': 'The form prepares a WhatsApp message with your data. It is not sent or stored on a server from this page.',
    'Tipo de equipo': 'Device type', 'Servicio de interés': 'Service of interest', 'Describe la falla': 'Describe the fault', 'No estoy seguro': 'Not sure',
    'Acepto que mis datos se usen para responder esta solicitud por WhatsApp.': 'I accept that my data is used to respond to this request via WhatsApp.',
    'Antes de escribir': 'Before writing', 'Datos útiles': 'Useful data', 'No envíes contraseñas ni datos de tarjeta por chat.': 'Do not send passwords or card data via chat.',
    'Dudas frecuentes': 'Frequently asked questions', 'Sobre el servicio técnico': 'About technical service',
    /* Filtros catálogo */
    'Filtros': 'Filters', 'Categoría': 'Category', 'Marca': 'Brand', 'Precio (S/)': 'Price (S/)', 'Disponibilidad': 'Availability',
    'Solo con stock': 'In stock only', 'Solo con foto real': 'Real photo only', 'Relevancia': 'Relevance', 'Menor precio': 'Lowest price', 'Mayor precio': 'Highest price',
    'Nombre A–Z': 'Name A–Z', 'Novedades': 'Newest', 'Mayor stock': 'Highest stock', 'Cargando catálogo…': 'Loading catalog…',
    'Sin resultados': 'No results', 'No encontramos productos con esos filtros. Prueba con otra marca, presupuesto o búsqueda.': 'We found no products with those filters. Try another brand, budget or search.',
    'Búsqueda': 'Search', 'Con stock': 'In stock', 'Foto real': 'Real photo', 'Limpiar todo': 'Clear all',
    'producto': 'product', 'productos': 'products', 'para': 'for', 'página': 'page', 'de': 'of',
    /* Producto */
    'Producto': 'Product', 'Ficha de producto del catálogo GALAX PC REPAIR. Precio en soles, stock y especificaciones registradas.': 'Product sheet from the GALAX PC REPAIR catalog. Price in soles, stock and registered specifications.',
    'Código': 'Code', 'Marca': 'Brand', 'Categoría': 'Category', 'Descripción y condiciones': 'Description and conditions', 'Pagos y comprobante': 'Payments and receipt',
    'Envíos, recojo y garantía': 'Shipping, pickup and warranty', 'Importante': 'Important', 'las imágenes referenciales son ilustraciones de categoría; no garantizan el color o acabado exacto.': 'reference images are category illustrations; they do not guarantee exact color or finish.',
    'Las fotos reales están marcadas. El stock mostrado se valida nuevamente al crear el pedido.': 'Real photos are marked. The shown stock is validated again when creating the order.',
    'También te puede interesar': 'You may also like', 'Misma categoría': 'Same category', 'Ver catálogo': 'View catalog',
    'Producto no encontrado': 'Product not found', 'El código no existe en el catálogo publicado o el producto ya no está disponible.': 'The code does not exist in the published catalog or the product is no longer available.',
    /* Footer */
    'Venta de computadoras, laptops y componentes; reparación y soporte técnico. La tienda conserva el catálogo real y la identidad del proyecto original.': 'Sales of computers, laptops and components; repair and technical support. The store keeps the real catalog and the original project identity.',
    'Atención': 'Support', 'Atención online': 'Online support', 'Lima, Perú': 'Lima, Peru', 'Atención online y coordinación de servicio técnico': 'Online support and technical service coordination',
    'Coordinación de citas por WhatsApp': 'Appointment coordination via WhatsApp', 'Lima, Perú · envíos coordinados': 'Lima, Peru · coordinated shipping',
    'Yape': 'Yape', 'Plin': 'Plin', 'Transferencia': 'Transfer', 'Tarjeta*': 'Card*', '*Tarjeta sujeta a habilitación de la pasarela oficial. El recibo PNG es un comprobante interno, no una factura SUNAT.': '*Card subject to official gateway enablement. The PNG receipt is an internal proof, not a SUNAT invoice.',
    'Aviso legal': 'Legal notice', 'Privacidad': 'Privacy', 'Libro de reclamaciones': 'Complaints book', 'Configuración': 'Settings',
    'Precios en soles peruanos (PEN). Imágenes referenciales señaladas como tales.': 'Prices in Peruvian soles (PEN). Reference images marked as such.',
    'TECNOLOGÍA & SERVICIO': 'TECHNOLOGY & SERVICE', 'Tecnología que funciona. Servicio en el que confía.': 'Technology that works. Service you can trust.',
    /* Configuración */
    'Preferencias del dispositivo': 'Device preferences', 'Accesibilidad': 'Accessibility', 'Datos locales': 'Local data', 'Asistente Airi': 'Airi assistant',
    'Borrar datos locales': 'Clear local data', 'Se borrarán carrito, favoritos, perfil y pedidos guardados en este navegador.': 'Cart, favorites, profile and orders saved in this browser will be cleared.',
    'Historial de Airi borrado.': 'Airi history cleared.', 'Airi intentará leer sus respuestas en voz alta.': 'Airi will try to read its responses aloud.', 'Lectura en voz alta desactivada.': 'Voice reading disabled.',
    /* Contacto */
    'Contacto': 'Contact', 'Canales de atención': 'Support channels', 'Este sitio no publica correo, teléfono fijo ni dirección no verificados.': 'This site does not publish unverified email, landline or address.',
    'El único canal público confirmado es el WhatsApp': 'The only confirmed public channel is WhatsApp', 'Escríbenos': 'Write to us',
    'Motivo de contacto': 'Contact reason', 'Tu consulta': 'Your inquiry', 'Se abrirá WhatsApp con tu mensaje preparado. Recuerda enviarlo desde la aplicación.': 'WhatsApp will open with your prepared message. Remember to send it from the app.',
    /* Legal */
    'Aviso legal': 'Legal notice', 'Política de privacidad': 'Privacy policy', 'Libro de reclamaciones': 'Complaints book', 'Términos y condiciones': 'Terms and conditions',
    'Última actualización': 'Last updated', 'Responsable': 'Controller', 'Finalidad': 'Purpose', 'Conservación': 'Retention', 'Tus derechos': 'Your rights',
    'Aceptación': 'Acceptance', 'Modificaciones': 'Changes', 'Reclamaciones': 'Complaints', 'Procedimiento': 'Procedure', 'Plazos': 'Deadlines',
    /* Admin */
    'Panel del equipo': 'Team panel', 'Acceso restringido': 'Restricted access', 'Administración': 'Administration', 'Resumen': 'Summary', 'Pedidos': 'Orders', 'Productos': 'Products', 'Contenido': 'Content', 'Efectos festivos': 'Festive effects', 'Sistema': 'System',
    'Sesión': 'Session', 'Rol': 'Role', 'RLS activo': 'RLS active', 'Ver tienda': 'View store', 'Cargando panel…': 'Loading panel…',
    'Ventas confirmadas': 'Confirmed sales', 'Solo pedidos confirmados/pagados': 'Only confirmed/paid orders', 'Stock bajo': 'Low stock', '≤ 3 unidades': '≤ 3 units',
    'Accesos rápidos': 'Quick access', 'Revisar pedidos': 'Review orders', 'Editar stock y precios': 'Edit stock and prices', 'Editar contenido': 'Edit content',
    'Buenas prácticas': 'Best practices', 'No cambies un pedido a pagado sin verificar la transferencia.': 'Do not mark an order as paid without verifying the transfer.',
    'Los recibos PNG son internos; no son facturas SUNAT.': 'PNG receipts are internal; they are not SUNAT invoices.', 'No publiques datos personales de clientes.': 'Do not publish customer personal data.',
    'Revisa el borrador antes de publicar contenido.': 'Review the draft before publishing content.', 'Estado del pedido': 'Order status', 'Cliente': 'Customer', 'Fecha': 'Date',
    'No hay pedidos en la nube todavía.': 'There are no orders in the cloud yet.', 'Los pedidos hechos en modo local no llegan a este panel hasta que el cliente los coordine o Supabase esté configurado.': 'Local orders do not reach this panel until the customer coordinates them or Supabase is configured.',
    'Código': 'Code', 'Producto': 'Product', 'Precio': 'Price', 'Stock': 'Stock', 'Estado': 'Status', 'Buscar producto': 'Search product',
    /* Airi / misc */
    'Asistente del catálogo real': 'Real catalog assistant', 'Escribe tu consulta…': 'Type your query…', 'Enviar': 'Send', 'Imagen': 'Image', 'Cámara': 'Camera', 'Micrófono': 'Microphone',
    'Escuchar saludo': 'Play greeting', 'Silenciar': 'Mute', 'Limpiar chat': 'Clear chat', 'Cerrar chat': 'Close chat',
    'Hola! Soy Airi, tu chatbot asistente oficial de GALAX PC REPAIR.': 'Hi! I am Airi, your official assistant chatbot for GALAX PC REPAIR.',
    '¿En qué puedo ayudarte hoy?': 'How can I help you today?', 'Escribe un mensaje…': 'Type a message…',
    'Modo local': 'Local mode', 'Supabase no está configurado en este despliegue.': 'Supabase is not configured in this deployment.',
    'El catálogo se muestra desde los datos locales del proyecto.': 'The catalog is shown from the project local data.',
    'Idioma': 'Language', 'Español': 'Spanish', 'English': 'English', 'Cambiar idioma': 'Change language',
    /* Storefront docs (galax_preview.html) */
    'MENÚ': 'MENU', 'Acerca de': 'About', 'Venta · Reparación · Soporte': 'Sales · Repair · Support',
    'Tecnología que funciona. Servicio en el que confía.': 'Technology that works. Service you can trust.',
    'Explorar catálogo': 'Browse catalog', 'Reparar mi equipo': 'Repair my device', 'Ver todos': 'View all',
    'Ver producto': 'View product', 'Añadir al carrito': 'Add to cart', 'Comprar': 'Buy', 'Pedido': 'Order',
    'Mis pedidos': 'My orders', 'Mi cuenta': 'My account', 'Cerrar sesión': 'Sign out', 'Iniciar sesión': 'Sign in',
    'Crear cuenta': 'Create account', 'Recuperar contraseña': 'Recover password', 'Correo electrónico': 'Email',
    'Contraseña': 'Password', 'Confirmar contraseña': 'Confirm password', 'Nombre': 'Name', 'Apellidos': 'Last name',
    'Teléfono': 'Phone', 'Dirección': 'Address', 'Ciudad': 'City', 'Notas': 'Notes', 'Enviar': 'Send',
    'Catálogo': 'Catalog', 'Inicio': 'Home', 'Servicios': 'Services', 'Contacto': 'Contact', 'Soporte': 'Support',
    'Pagos': 'Payments', 'Envíos': 'Shipping', 'Devoluciones': 'Returns', 'Términos': 'Terms', 'Privacidad': 'Privacy',
    'Cookies': 'Cookies', 'Favoritos': 'Favorites', 'Carrito': 'Cart', 'Buscar productos': 'Search products',
    'Todos los productos': 'All products', 'Destacados': 'Featured', 'Novedades': 'New arrivals', 'Ofertas': 'Deals',
    'Precio': 'Price', 'Stock': 'Stock', 'Disponible': 'Available', 'Agotado': 'Out of stock', 'Últimas unidades': 'Last units',
    'Añadir': 'Add', 'Quitar': 'Remove', 'Ver más': 'See more', 'Cargando…': 'Loading…', 'Cargando': 'Loading',
    'Sin resultados': 'No results', 'No encontramos productos': 'We found no products', 'Intentar de nuevo': 'Try again',
    'Error': 'Error', 'Éxito': 'Success', 'Atención': 'Attention', 'Información': 'Information',
    'Aceptar': 'OK', 'Cancelar': 'Cancel', 'Guardar': 'Save', 'Eliminar': 'Delete', 'Editar': 'Edit', 'Cerrar': 'Close',
    'Volver': 'Back', 'Siguiente': 'Next', 'Anterior': 'Previous', 'Finalizar': 'Finish', 'Confirmar': 'Confirm',
    'Descargar': 'Download', 'Imprimir': 'Print', 'Compartir': 'Share', 'Copiar': 'Copy', 'Ver': 'View',
    'Idioma': 'Language', 'ES': 'ES', 'EN': 'EN'
  };

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  const LOOKUP = {};
  Object.keys(DICT).forEach((k) => { LOOKUP[norm(k)] = DICT[k]; });

  function getLang() {
    try { const v = localStorage.getItem(LS_KEY); if (v === 'en' || v === 'es') return v; } catch {}
    return 'es';
  }
  let lang = getLang();
  const listeners = new Set();

  function t(str) {
    const key = norm(str);
    if (!key) return str;
    if (lang === 'en') return LOOKUP[key] || str;
    return str;
  }

  function translateValue(value) {
    if (lang === 'es') return value;
    const key = norm(value);
    return LOOKUP[key] || value;
  }

  function applyToNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (node.parentElement && /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(node.parentElement.tagName)) return;
    if (node.__gxLang === lang) return;
    if (node.__gxOrig === undefined) node.__gxOrig = node.nodeValue;
    const next = translateValue(node.__gxOrig);
    if (node.nodeValue !== next) node.nodeValue = next;
    node.__gxLang = lang;
  }

  const ATTRS = ['placeholder', 'aria-label', 'title', 'value'];
  function applyToElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(el.tagName)) return;
    ATTRS.forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      const storeKey = '__gxOrig_' + attr;
      if (el[storeKey] === undefined) el[storeKey] = el.getAttribute(attr);
      const next = translateValue(el[storeKey]);
      if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
    });
    // data-i18n explícito
    const di = el.getAttribute('data-i18n');
    if (di) {
      const storeKey = '__gxOrig_html';
      if (el[storeKey] === undefined) el[storeKey] = el.innerHTML;
      // Solo traduce si el contenido es texto plano conocido; si no, deja el original.
      const plain = norm(el.textContent);
      const translated = translateValue(plain);
      if (translated !== plain && el.childNodes.length === 1 && el.firstChild.nodeType === 3) {
        el.firstChild.nodeValue = translated;
      }
    }
  }

  function apply(root) {
    const scope = root && root.nodeType ? root : document.body;
    if (!scope) return;
    if (scope.nodeType === 3) { applyToNode(scope); return; }
    if (scope.nodeType === 1) applyToElement(scope);
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) applyToNode(n);
    const els = scope.querySelectorAll ? scope.querySelectorAll('*') : [];
    for (let i = 0; i < els.length; i++) applyToElement(els[i]);
  }

  function setLang(next, opts) {
    next = next === 'en' ? 'en' : 'es';
    if (next === lang && !opts || (next === lang && opts && !opts.force)) {
      if (next === lang) { try { localStorage.setItem(LS_KEY, next); } catch {} return; }
    }
    lang = next;
    try { localStorage.setItem(LS_KEY, lang); } catch {}
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'es');
    apply(document.documentElement);
    renderSwitcher();
    document.dispatchEvent(new CustomEvent('galax:lang', { detail: { lang } }));
    window.dispatchEvent(new CustomEvent('galax:lang', { detail: { lang } }));
  }

  /* Selector ES/EN */
  let switcher = null;
  function renderSwitcher() {
    if (!switcher) return;
    switcher.querySelectorAll('button[data-lang]').forEach((b) => {
      const active = b.getAttribute('data-lang') === lang;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }
  function closeLangMenu() {
    if (!switcher) return;
    const menu = switcher.querySelector('.gx-lang-menu');
    const btn = switcher.querySelector('.gx-lang-btn');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
    switcher.classList.remove('is-open');
  }
  function toggleLangMenu() {
    if (!switcher) return;
    const menu = switcher.querySelector('.gx-lang-menu');
    const btn = switcher.querySelector('.gx-lang-btn');
    if (!menu) return;
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    if (btn) btn.setAttribute('aria-expanded', String(willOpen));
    switcher.classList.toggle('is-open', willOpen);
  }
  function buildSwitcher() {
    const wrap = document.createElement('div');
    wrap.className = 'gx-lang';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Idioma / Language');
    wrap.innerHTML =
      '<button type="button" class="gx-lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Cambiar idioma / Change language">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.9 5.7 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.7-3.9-9S9.4 5.6 12 3Z"/></svg>' +
        '<span class="gx-lang-label">Language</span>' +
        '<svg class="gx-lang-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
      '</button>' +
      '<div class="gx-lang-menu" hidden>' +
        '<button type="button" data-lang="es" aria-label="Español">Español</button>' +
        '<button type="button" data-lang="en" aria-label="English">English</button>' +
      '</div>';
    wrap.addEventListener('click', (e) => {
      const langBtn = e.target.closest('button[data-lang]');
      if (langBtn) { setLang(langBtn.getAttribute('data-lang')); closeLangMenu(); return; }
      if (e.target.closest('.gx-lang-btn')) { toggleLangMenu(); }
    });
    document.addEventListener('click', (e) => { if (switcher && !switcher.contains(e.target)) closeLangMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLangMenu(); });
    return wrap;
  }
  function mount() {
    if (switcher && document.contains(switcher)) return switcher;
    // Estático: .topbar-inner ; Storefront docs: .gx-topbar-inner
    const hosts = [
      document.querySelector('.topbar-inner'),
      document.querySelector('.gx-topbar-inner'),
      document.querySelector('.gx-topbar-right'),
      document.querySelector('.topbar-right')
    ].filter(Boolean);
    if (!hosts.length) return null;
    const host = hosts[0];
    // Evita duplicados
    host.querySelectorAll('.gx-lang').forEach((n) => n.remove());
    switcher = buildSwitcher();
    // Insertar al final del host (o antes del primer grupo derecho si existe)
    const right = host.querySelector('.topbar-group:last-child, .gx-topbar-right, .topbar-right');
    if (right && right.parentElement === host) host.insertBefore(switcher, right);
    else host.appendChild(switcher);
    renderSwitcher();
    return switcher;
  }

  /* Estilos mínimos inyectados */
  function injectStyles() {
    if (document.getElementById('gx-i18n-style')) return;
    const style = document.createElement('style');
    style.id = 'gx-i18n-style';
    style.textContent =
      '.gx-lang{position:relative;display:inline-flex;align-items:center}' +
      '.gx-lang-btn{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);color:inherit;font:inherit;font-size:.72rem;font-weight:700;letter-spacing:.04em;padding:5px 11px;border-radius:999px;cursor:pointer;opacity:.95;white-space:nowrap;line-height:1}' +
      '.gx-lang-btn:hover,.gx-lang-btn[aria-expanded="true"],.gx-lang.is-open .gx-lang-btn{opacity:1;border-color:#22d3ee}' +
      '.gx-lang-btn svg{width:13px;height:13px;flex:none}' +
      '.gx-lang-caret{transition:transform .18s ease}' +
      '.gx-lang.is-open .gx-lang-caret{transform:rotate(180deg)}' +
      '.gx-lang-menu{position:absolute;top:calc(100% + 6px);right:0;min-width:128px;background:#0b1220;border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:4px;display:flex;flex-direction:column;gap:2px;box-shadow:0 14px 34px rgba(0,0,0,.5);z-index:80}' +
      '.gx-lang-menu[hidden]{display:none}' +
      '.gx-lang-menu button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:transparent;border:0;color:inherit;font:inherit;font-size:.78rem;padding:8px 10px;border-radius:7px;cursor:pointer;opacity:.85}' +
      '.gx-lang-menu button:hover{background:rgba(34,211,238,.12);opacity:1}' +
      '.gx-lang-menu button.is-active{color:#22d3ee;opacity:1;font-weight:700}' +
      '@media (max-width:767px){.gx-lang-btn{padding:6px 9px;font-size:.68rem}.gx-lang-menu{right:auto;left:0;min-width:112px}}';
    document.head.appendChild(style);
  }

  /* Observador para contenido dinámico (SPA, carritos, búsquedas) */
  let observer = null;
  function startObserver() {
    if (observer || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver((mutations) => {
      if (lang === 'es') return; // en español no hay nada que traducir
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const node = m.addedNodes[j];
            if (node.nodeType === 1 && node.classList && node.classList.contains('gx-lang')) continue;
            apply(node);
          }
        } else if (m.type === 'characterData') {
          applyToNode(m.target);
        }
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    injectStyles();
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'es');
    apply(document.documentElement);
    mount();
    startObserver();
    // Reintentar montaje cuando el header se renderice después (SPA / core.js)
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => { if (!switcher || !document.contains(switcher)) mount(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener('galax:ready', () => { apply(document.body); mount(); });
    document.addEventListener('galax:lang', () => { apply(document.body); });
  }

  window.GALAX_I18N = {
    lang: () => lang,
    setLang,
    t,
    apply,
    mount,
    init,
    dict: DICT
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
