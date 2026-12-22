/* =====================================================================
   GALAX PC REPAIR — Storefront oficial (docs/galax_preview.html)
   Catálogo local verificado + Supabase cuando esté configurado.
   Sin frameworks, sin datos inventados y sin pagos simulados.
   ===================================================================== */
(function () {
  'use strict';

  const CFG = window.GALAX_CONFIG || {};
  const CLOUD = window.GalaxCloud || null;
  const WA_GROUP = 'https://chat.whatsapp.com/I7Syor85Jia6lfE6oIJ7tX?s=cl&p=a&iam=2';
  const HOME_MIN = 70;
  const SHIPPING_LIMA = Number((CFG.commerce && CFG.commerce.shippingLima) || 12) || 12;
  const MAX_QTY = Number((CFG.commerce && CFG.commerce.maxQtyPerLine) || 10) || 10;
  const PAGE_SIZE = 30;
  const SEARCH_PAGE_SIZE = 24;
  const PATHS = {
    catalog: '../assets/data/catalog.json?v=20261211a',
    content: '../assets/data/content.json?v=20261211a',
    festive: '../assets/data/festive.json',
    media: '../assets/data/producto_media.json'
  };
  const LS = {
    cartGuest: 'galax_store_cart_guest_v1',
    favsGuest: 'galax_store_favs_guest_v1',
    cartSession: 'galax_store_cart_session_v1',
    favsSession: 'galax_store_favs_session_v1',
    settings: 'galax_store_settings_v1',
    consent: 'galax_store_cookie_consent_v1',
    localOrders: 'galax_store_local_orders_v1',
    voice: 'galax_airi_voice_out_v1',
    compare: 'galax_compare_v1'
  };

  /* ------------------------------------------------------------------ */
  /* Iconos SVG inline                                                  */
  /* ------------------------------------------------------------------ */
  const ICONS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    cart: '<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 7H6"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    play: '<path d="m8 5 11 7-11 7Z"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    chevronLeft: '<path d="M15 6l-6 6 6 6"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3 4 6v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    creditCard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    wrench: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6l-2.5 2.5-3-3 2.5-2.5Z"/>',
    sparkles: '<path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM5 14l.7 1.8L7.5 16l-1.8.7L5 18.5l-.7-1.8L2.5 16l1.8-.2L5 14Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20l-2-4H4l-2 4Z"/>',
    desktop: '<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M8 21h8M12 15v6"/>',
    monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="7" rx="1"/><rect x="18" y="13" width="4" height="7" rx="1"/>',
    box: '<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21h-4v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3v-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V3h4v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    send: '<path d="m3 11 18-8-8 18-2-8-8-2Z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M17 8a5 5 0 0 1 0 8M20 5a9 9 0 0 1 0 14"/>',
    volumeOff: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 9 4 6M21 9l-4 6"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H5V6h6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="m3 3 18 18M10.6 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.2 6.2A17.6 17.6 0 0 0 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.7-4M4 4v5h5M4 13a8 8 0 0 0 14.7 4M20 20v-5h-5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
    package: '<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    chat: '<path d="M21 12a8 8 0 0 1-8 8H5l-3 3V12a8 8 0 0 1 8-8h3a8 8 0 0 1 8 8Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    store: '<path d="M3 9 5 3h14l2 6M3 9v12h18V9M3 9h18"/><path d="M9 21v-7h6v7"/>',
    whatsapp: '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.79.97-.15.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.17 1.73 2.64 4.19 3.7.59.25 1.05.4 1.41.51.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z"/>'
  };
  const BRAND_ICONS = new Set(['whatsapp']);

  function icon(name, cls) {
    const body = ICONS[name] || ICONS.box;
    const brand = BRAND_ICONS.has(name);
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ' +
      (brand ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"') +
      '>' + body + '</svg>';
  }

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                         */
  /* ------------------------------------------------------------------ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const attr = esc;
  const money = (value) => {
    const n = (value == null || value === '') ? NaN : Number(value);
    if (!Number.isFinite(n)) return 'Consultar precio';
    const decimals = Math.abs(n % 1) > 0.001 ? 2 : 0;
    return 'S/ ' + new Intl.NumberFormat('es-PE', { minimumFractionDigits: decimals, maximumFractionDigits: 2 }).format(n);
  };
  const dateLong = (value) => {
    try { return new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Lima' }).format(new Date(value)); }
    catch { return String(value || ''); }
  };
  const dateShort = (value) => {
    try { return new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' }).format(new Date(value)); }
    catch { return String(value || ''); }
  };
  const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const slugify = (value) => normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  function debounce(fn, wait) {
    let timer;
    return function debounced() {
      const args = arguments, ctx = this;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(ctx, args), wait);
    };
  }
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { console.warn('[GALAX] Almacenamiento local no disponible:', error.message); }
  }
  function removeKey(key) { try { localStorage.removeItem(key); } catch {} }
  function fixPath(path) {
    if (!path) return '';
    let p = String(path).trim().replace(/\\/g, '/');
    if (/^(https?:)?\/\//i.test(p) || /^data:/i.test(p)) return p;
    if (p.startsWith('docs/')) p = './' + p.slice(5);
    else if (p.startsWith('assets/')) p = '../' + p;
    else if (!p.startsWith('./') && !p.startsWith('../') && !p.startsWith('/')) p = '../' + p;
    return p.replace(/ /g, '%20').replace(/#/g, '%23');
  }
  function uniq(list) { return Array.from(new Set((list || []).filter(Boolean))); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function isExternal(url) { return /^(https?:)?\/\//i.test(String(url || '')); }
  function waGroup() { return WA_GROUP; }
  function scrollTop(smooth) {
    try { window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); } catch { window.scrollTo(0, 0); }
  }

  function toast(message, type) {
    let stack = $('#toastStack');
    if (!stack) { stack = document.createElement('div'); stack.id = 'toastStack'; stack.className = 'toast-stack'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack); }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'checkCircle') + '<span>' + esc(message) + '</span>';
    stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; setTimeout(() => el.remove(), 260); }, 3800);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
      } catch { return false; }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Estado                                                             */
  /* ------------------------------------------------------------------ */
  function readInitialFavorites() {
    return uniq([].concat(readJSON(LS.favsGuest, []), readJSON(LS.favsSession, [])));
  }
  function readInitialCart() {
    const out = readJSON(LS.cartGuest, []).slice();
    readJSON(LS.cartSession, []).forEach((item) => {
      const ex = out.find((x) => String(x.code) === String(item.code));
      if (ex) ex.qty = Math.max(Number(ex.qty) || 0, Number(item.qty) || 0);
      else out.push(item);
    });
    return out;
  }
  const state = {
    catalog: null,
    content: null,
    festive: null,
    products: [],
    productMap: new Map(),
    categories: [],
    brands: [],
    dataError: null,
    loading: true,
    route: { name: 'inicio', params: new URLSearchParams(), path: '' },
    routeToken: 0,
    cloudConfigured: false,
    cloudReady: false,
    user: null,
    profile: null,
    isAdmin: false,
    favorites: readInitialFavorites(),
    guestFavorites: readJSON(LS.favsGuest, []),
    cart: readInitialCart(),
    guestCart: readJSON(LS.cartGuest, []),
    localOrders: readJSON(LS.localOrders, []),
    settings: Object.assign({ effects: true, motion: true }, readJSON(LS.settings, {})),
    consent: readJSON(LS.consent, null),
    shipping: 'lima',
    lastOrder: null,
    productModal: null,
    catalog: { page: 1, items: [], total: 0, loading: false, error: null, source: 'local', notice: '' },
    media: null,
    sections: [],
    catalogFilters: { q: '', category: '', brand: '', min: '', max: '', inStock: false, sort: 'relevance', cpu: '', ram: '', storage: '', screen: '', gpu: '', use: '' },
    search: { page: 1, items: [], total: 0, loading: false, error: null, query: '', filters: { category: '', brand: '', min: '', max: '', inStock: false, sort: 'relevance' } },
    overlaySearch: { query: '', items: [], loading: false, error: null, source: 'local', token: 0 },
    ads: { index: 0, paused: false, timer: null, ready: false },
    menuOpen: false,
    searchOpen: false,
    modalOpen: false,
    lastFocus: null,
    busy: false
  };

  /* ------------------------------------------------------------------ */
  /* Datos reales                                                       */
  /* ------------------------------------------------------------------ */
  const FALLBACK_CONTENT = {
    version: 'fallback',
    brand: {
      name: 'GALAX PC REPAIR',
      tagline: 'Tecnología que funciona. Servicio en el que confía.',
      description: 'Tienda de computadoras, laptops y componentes; reparación técnica, diagnóstico y asistencia con Airi.',
      phone: '', whatsapp: '', whatsappDisplay: '',
      whatsappGroup: WA_GROUP, email: '', location: 'Lima, Perú',
      hours: 'Atención online y coordinación de servicio técnico',
      siteUrl: 'https://galanespacial.github.io/GALAX-PC-REPAIR/',
      logo: 'assets/img/logo.jpeg'
    },
    home: {
      kicker: 'Venta · Reparación · Asistencia',
      title: 'Tecnología que', highlight: 'sí funciona',
      text: 'Equipos con stock real, componentes seleccionados y servicio técnico especializado. Airi te ayuda a elegir con datos del catálogo, sin inventar precios ni disponibilidad.',
      primaryText: 'Explorar catálogo', secondaryText: 'Reparar mi equipo',
      promoTitle: 'Equipos para trabajo, estudio y gaming',
      promoText: 'Catálogo con inventario real de GALAX PC REPAIR.',
      aboutTitle: 'Soluciones reales en tecnología y servicio técnico',
      aboutText: 'GALAX PC REPAIR nace con un propósito claro: ofrecer soluciones reales en tecnología y servicio técnico. Nos especializamos en la venta de computadoras, laptops, monitores y componentes, además de brindar reparación, mantenimiento y soporte especializado. Mantenemos nuestra esencia y nuestra identidad del lobo y los circuitos, combinando experiencia técnica con una atención moderna, rápida y transparente.',
      servicesTitle: 'Servicio técnico con seguimiento',
      servicesText: 'Diagnóstico, reparación, mantenimiento y configuración de redes.'
    },
    about: {
      title: 'Sobre GALAX PC REPAIR',
      subtitle: 'Soluciones reales en tecnología y servicio técnico',
      paragraphs: [
        'GALAX PC REPAIR nace con un propósito claro: ofrecer soluciones reales en tecnología y servicio técnico. Nos especializamos en la venta de computadoras, laptops, monitores y componentes, además de brindar reparación, mantenimiento y soporte especializado.',
        'Mantenemos nuestra esencia y nuestra identidad del lobo y los circuitos, combinando experiencia técnica con una atención moderna, rápida y transparente para que encuentres el equipo ideal o recuperes el rendimiento de tu PC.',
        'Compra con total confianza: contamos con stock actualizado, asesoría personalizada y soporte directo antes y después de tu compra.'
      ],
      image: 'assets/img/store/galax-store.jpg'
    },
    payments: { methods: ['Yape', 'Plin', 'Transferencia bancaria', 'Tarjeta cuando esté disponible'], note: 'Los pagos con tarjeta se procesan con un proveedor seguro cuando están disponibles. GALAX PC REPAIR nunca solicita el número completo de tarjeta ni el CVV por chat.', yapePlinNote: 'Para Yape o Plin, el pedido queda pendiente hasta que el equipo confirme la transferencia. No se marca como pagado por presionar un botón.' },
    shipping: { note: 'Envíos coordinados a todo el Perú. En Lima, el costo de envío a domicilio es S/ 12. Para otras regiones se cotiza según destino y courier.', pickup: 'Recojo coordinado en el taller (sin costo de envío).', time: 'El plazo se confirma al validar stock y destino.' },
    policies: {
      terms: 'El uso de esta tienda implica aceptar las condiciones comerciales de GALAX PC REPAIR. Los precios están expresados en soles peruanos (PEN) e incluyen IGV cuando corresponde. La disponibilidad se valida al confirmar el pedido. Las imágenes referenciales no sustituyen una verificación del producto.',
      privacy: 'Usamos los datos que proporcionas (nombre, contacto, dirección y datos del pedido) para gestionar la compra, la entrega y el soporte. No vendemos datos personales. El historial de Airi se mantiene en memoria y se limpia al cerrar el chat.',
      returns: 'Los cambios y devoluciones se evalúan según el estado del producto, la garantía del fabricante y la normativa peruana aplicable. Coordina cualquier caso por WhatsApp o desde tu cuenta con el número de pedido.',
      warranty: 'La garantía depende del fabricante y del producto. GALAX PC REPAIR brinda soporte para canalizar la garantía; no se promete una cobertura distinta a la ofrecida por el fabricante.',
      receipt: 'El recibo PDF es un comprobante comercial interno generado con los datos del pedido. No sustituye automáticamente una factura electrónica SUNAT.'
    },
    services: [],
    faq: []
  };

  const EXTRA_MEDIA = {
    'PC-001': {
      images: ['assets/img/productos/LAP-001.webp', 'assets/img/optimized/laptop-hp.jpg'],
      video: 'docs/producto/Laptop/Laptop-HP-Pavilion-15/Laptop-HP-Pavilion-15_video01.mp4'
    },
    'PC-041': {
      images: ['assets/img/productos/LAP-002.webp', 'assets/img/optimized/laptop-lenovo.jpg', 'docs/producto/Laptop/Laptop-Lenovo-IdeaPad-3/Laptop-Lenovo-IdeaPad-3_01.webp', 'docs/producto/Laptop/Laptop-Lenovo-IdeaPad-3/Laptop-Lenovo-IdeaPad-3_02.jpg'],
      video: null
    }
  };

  function normalizeProduct(raw) {
    const p = Object.assign({}, raw);
    const extra = EXTRA_MEDIA[p.code] || null;
    const images = uniq([].concat(extra && extra.images ? extra.images : [], p.images && p.images.length ? p.images : [], p.image ? [p.image] : []).map(fixPath));
    p.images = images.length ? images : [fixPath('../assets/img/placeholders/' + (p.category === 'computadoras' ? 'desktop' : p.category === 'monitores' ? 'monitor' : 'laptop') + '.svg')];
    p.image = p.images[0];
    p.video = fixPath(extra && extra.video ? extra.video : (p.video || ''));
    if (!p.video && p.specs && typeof p.specs === 'object' && p.specs._video_url) p.video = fixPath(p.specs._video_url);
    const pn = Number(p.price);
    p.price = (p.price == null || !Number.isFinite(pn) || pn <= 0) ? null : pn;
    p.compareAt = p.compareAt != null && p.price != null && Number(p.compareAt) > p.price ? Number(p.compareAt) : null;
    p.stock = p.stock == null ? null : (Number(p.stock) || 0);
    p.stockMin = Number(p.stockMin) || 0;
    p.published = p.published !== false;
    p.available = p.stock > 0 && p.published;
    p.specList = Array.isArray(p.specList) ? p.specList.filter((s) => s && s.label && s.value) : [];
    if (!p.specList.length && p.specs && typeof p.specs === 'object') {
      p.specList = Object.keys(p.specs).filter((k) => p.specs[k] && !k.startsWith('_')).map((k) => ({ label: k, value: String(p.specs[k]) }));
    }
    p.searchBlob = normalize([p.name, p.brand, p.model, p.code, p.description, p.specText, p.categoryName, p.specList.map((s) => s.label + ' ' + s.value).join(' ')].join(' '));
    return p;
  }

  /* Secciones y medios reales desde docs/producto (assets/data/producto_media.json).
     Las carpetas con `match` aportan fotos reales a productos del catálogo.
     Las carpetas sin producto equivalente se publican como fichas de consulta
     (precio/stock null -> "Consultar"), sin inventar datos comerciales. */
  const SECTION_CATEGORY = { laptop: 'laptops', monitores: 'monitores', teclado: 'perifericos', fuentes: 'componentes', placas: 'componentes', ram: 'componentes', almacenamiento: 'componentes', gabinete: 'componentes', procesador: 'componentes', mause: 'perifericos' };
  /* Galeria estandarizada: exactamente 3 imagenes unicas por producto
     (1 principal, 2 medidas, 3 informacion). El video va como 4.º elemento. */
  function standardizeGalleryImages() {
    state.products.forEach((p) => {
      const code = String(p.code || '');
      if (!code) return;
      const medidas = '../assets/img/galeria/' + code + '_medidas.jpg';
      const info = '../assets/img/galeria/' + code + '_info.jpg';
      const actuales = (p.images || []).filter((src) => src && src !== medidas && src !== info);
      const main = actuales[0] || p.image || imageFallback(p);
      p.images = uniq([main, medidas, info]);
      p.image = p.images[0];
    });
  }

  function applyProductoMedia() {
    const media = state.media;
    if (!media || !Array.isArray(media.sections)) { state.sections = []; return; }
    // Quita fichas de consulta inyectadas en pasadas anteriores.
    state.products.filter((p) => p.source === 'docs/producto').forEach((p) => state.productMap.delete(String(p.code)));
    state.products = state.products.filter((p) => p.source !== 'docs/producto');
    const injected = [];
    const sectionsOut = [];
    (media.sections || []).forEach((sec) => {
      const folders = (sec.folders || []).filter((f) => f && Array.isArray(f.images) && f.images.length);
      if (!folders.length) return;
      let matched = 0;
      folders.forEach((folder, fi) => {
        const images = folder.images.map(fixPath);
        const video = folder.video ? fixPath(folder.video) : '';
        const codes = Array.isArray(folder.match) ? folder.match.filter(Boolean) : [];
        let attached = false;
        codes.forEach((code) => {
          const p = state.productMap.get(String(code));
          if (!p) return;
          const merged = uniq(images.concat(p.images || []));
          p.images = merged.length ? merged : p.images;
          p.image = p.images[0];
          if (!p.video && video) p.video = video;
          if (p.imageKind !== 'foto') p.imageKind = 'foto';
          p.section = sec.slug;
          p.sectionName = sec.name;
          attached = true; matched++;
        });
        if (!attached) {
          const seq = String(fi + 1).padStart(2, '0');
          const raw = normalizeProduct({
            id: null,
            code: 'DOC-' + String(sec.slug || 'sec').toUpperCase() + '-' + seq,
            name: folder.label || folder.name,
            model: '',
            brand: '',
            category: SECTION_CATEGORY[sec.slug] || 'componentes',
            categoryName: sec.name,
            categoryId: null,
            price: null,
            compareAt: null,
            purchase: null,
            stock: null,
            stockMin: 0,
            description: 'Producto documentado con fotografía real en el inventario de GALAX PC REPAIR. Precio, stock y compatibilidad se confirman por WhatsApp antes de cualquier pedido; no se puede añadir al carrito desde la web.',
            specText: '',
            specs: {},
            specList: [],
            image: images[0],
            images: images,
            imageKind: 'foto',
            featured: false,
            isNew: false,
            published: true,
            video: video || null,
            slug: slugify('doc-' + sec.slug + '-' + seq),
            section: sec.slug,
            sectionName: sec.name,
            consult: true,
            source: 'docs/producto'
          });
          raw.available = false;
          raw.stockLabel = 'Stock: 0';
          injected.push(raw);
        }
      });
      sectionsOut.push({ slug: sec.slug, name: sec.name, count: folders.length, matched: matched });
    });
    if (injected.length) {
      state.products = state.products.concat(injected);
      injected.forEach((p) => state.productMap.set(String(p.code), p));
    }
    state.sections = sectionsOut.map((s) => Object.assign({}, s, { count: state.products.filter((p) => p.section === s.slug).length }));
    standardizeGalleryImages();
  }

  function prepareCatalog(catalog) {
    const products = (catalog.products || []).map(normalizeProduct).filter((p) => p.published);
    const map = new Map(products.map((p) => [String(p.code), p]));
    const categories = (catalog.categories || []).map((c) => Object.assign({}, c, {
      count: products.filter((p) => p.category === c.slug).length || Number(c.count) || 0
    }));
    const brands = (catalog.brands || []).map((b) => Object.assign({}, b, {
      count: products.filter((p) => p.brand === b.name).length || Number(b.count) || 0
    })).filter((b) => b.name);
    return { products, map, categories, brands };
  }

  async function fetchJSON(path, fallback) {
    if (fallback !== undefined && typeof location !== 'undefined' && location.protocol === 'file:') return fallback;
    try {
      const response = await fetch(path, { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return await response.json();
    } catch (err) {
      if (fallback !== undefined) return fallback;
      throw new Error('No se pudo cargar el contenido en este momento.');
    }
  }

  let localDataPromise = null;
  function ensureLocalData() {
    if (typeof window !== 'undefined' && window.GALAX_LOCAL_DATA) return Promise.resolve(window.GALAX_LOCAL_DATA);
    if (!localDataPromise) {
      localDataPromise = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = '../assets/data/galax_data.js';
        script.onload = () => resolve((typeof window !== 'undefined' && window.GALAX_LOCAL_DATA) || {});
        script.onerror = () => resolve({});
        document.head.appendChild(script);
      });
    }
    return localDataPromise;
  }

  async function loadData() {
    state.loading = true;
    state.dataError = null;
    let local = (typeof window !== 'undefined' && window.GALAX_LOCAL_DATA) || null;
    if (!local && typeof location !== 'undefined' && location.protocol === 'file:') local = await ensureLocalData();
    const results = await Promise.allSettled([
      fetchJSON(PATHS.catalog, local ? local.catalog : undefined),
      fetchJSON(PATHS.content, local ? local.content : undefined),
      fetchJSON(PATHS.festive, local ? local.festive : undefined),
      fetchJSON(PATHS.media, { version: 1, sections: [] })
    ]);
    if ((results[0].status !== 'fulfilled' || results[1].status !== 'fulfilled') && !(window.GALAX_LOCAL_DATA && window.GALAX_LOCAL_DATA.catalog)) {
      const loaded = await ensureLocalData();
      if (loaded && loaded.catalog) {
        if (results[0].status !== 'fulfilled') results[0] = { status: 'fulfilled', value: loaded.catalog };
        if (results[1].status !== 'fulfilled') results[1] = { status: 'fulfilled', value: loaded.content || FALLBACK_CONTENT };
      }
    }
    if (results[0].status === 'fulfilled') {
      state.catalog = results[0].value;
      const prepared = prepareCatalog(state.catalog);
      state.products = prepared.products;
      state.productMap = prepared.map;
      state.categories = prepared.categories;
      state.brands = prepared.brands;
    } else {
      state.dataError = 'No se pudo cargar el catálogo en este momento. Intenta recargar la página.';
      state.catalog = { meta: { productCount: 0, priceMin: 0, priceMax: 0 }, products: [], categories: [], brands: [], showcase: [] };
      state.products = [];
      state.productMap = new Map();
      state.categories = [];
      state.brands = [];
    }
    state.content = results[1].status === 'fulfilled' ? results[1].value : FALLBACK_CONTENT;
    state.festive = results[2].status === 'fulfilled' ? results[2].value : { events: [] };
    state.media = results[3].status === 'fulfilled' && results[3].value ? results[3].value : { version: 1, sections: [] };
    applyProductoMedia();
    state.festive.events = (state.festive.events || []).map(normalizeFestiveEvent);
    state.loading = false;
    // Sincronización nube (APK ADMIN -> Supabase -> Web): galería/vídeos
    // por producto y anuncios. Best-effort: si falla, se conserva lo local.
    try { await applyCloudMediaAndAds(); } catch (e) { /* silencioso por diseño */ }
  }

  /* Une la galería/vídeos de producto_media y los anuncios de
     store_anuncios administrados desde la APK con el catálogo ya cargado.
     Mantiene el estándar de galería (principal + medidas + info + vídeo). */
  async function applyCloudMediaAndAds() {
    if (!CLOUD || !state.products) return;
    const base = (CFG && CFG.supabase && CFG.supabase.url) || '';
    const key = (CFG && CFG.supabase && CFG.supabase.anonKey) || '';
    if (!base || !key) return;
    // fetch directo REST (anon, lectura publica por RLS)
    const headers = { apikey: key, Authorization: 'Bearer ' + key };
    const mediaRes = await fetch(base + '/rest/v1/producto_media?select=producto_id,tipo,url,orden,es_principal&order=producto_id.asc,orden.asc&limit=2000', { headers: headers });
    if (mediaRes.ok) {
      const rows = await mediaRes.json();
      const byProduct = new Map();
      (rows || []).forEach((r) => {
        if (!r || !r.url) return;
        const list = byProduct.get(String(r.producto_id)) || { fotos: [], videos: [] };
        if (r.tipo === 'video') list.videos.push(r.url);
        else if (r.es_principal) list.fotos.unshift(r.url);
        else list.fotos.push(r.url);
        byProduct.set(String(r.producto_id), list);
      });
      state.products.forEach((p) => {
        if (p.id == null) return;
        const m = byProduct.get(String(p.id));
        if (!m) return;
        const uniq = (arr) => arr.filter((v, i) => arr.indexOf(v) === i);
        if (m.fotos.length) {
          p.images = uniq(m.fotos.concat(p.images || []));
          p.image = p.images[0];
        }
        if (m.videos.length && !p.video) p.video = m.videos[0];
        if (m.fotos.length) p.imageKind = 'foto';
      });
      standardizeGalleryImages();
    }
    const adsRes = await fetch(base + '/rest/v1/store_anuncios?select=titulo,descripcion,imagen_url,video_url,enlace_url,tipo,orden&activo=eq.true&order=orden.asc&limit=50', { headers: headers });
    if (adsRes.ok) {
      const ads = await adsRes.json();
      if (Array.isArray(ads) && ads.length) {
        const now = Date.now();
        const mapped = ads.filter((a) => a && a.titulo).map((a) => ({
          id: 'db-' + a.id,
          name: a.titulo,
          theme: a.tipo || 'banner',
          effect: a.video_url ? 'video' : 'festive',
          message: a.descripcion || '',
          cta: { text: 'Ver más', url: a.enlace_url || '#/catalogo' },
          link: a.enlace_url || '',
          image: a.imagen_url || '',
          video: a.video_url || '',
          colors: null,
          density: 45,
          priority: 50,
          start: null,
          end: null,
          start_at: null,
          end_at: null,
          enabled: true
        }));
        state.festive.events = mapped.concat(state.festive.events || []);
      }
    }
  }

  function normalizeFestiveEvent(event) {
    const cta = event.cta || {};
    let url = cta.url || '';
    if (/^tienda\.html/i.test(url)) url = '#/catalogo';
    else if (/^nosotros\.html/i.test(url)) url = '#/acerca';
    else if (/^servicios\.html/i.test(url)) url = '#/servicios';
    else if (/^contacto\.html/i.test(url)) url = '#/contacto';
    else if (url && !/^#\//.test(url) && !isExternal(url)) url = '#/catalogo';
    return Object.assign({}, event, { cta: { text: cta.text || '', url: url } });
  }

  function getProduct(code) { return state.productMap.get(String(code || '')) || null; }
  function productImage(p) { return p && p.images && p.images.length ? p.images[0] : '../assets/img/placeholders/laptop.svg'; }
  function productSpecs(p) {
    if (!p) return [];
    if (p.specList && p.specList.length) return p.specList.slice(0, 3).map((s) => s.value);
    const labels = ['cpu', 'ram', 'storage', 'gpu', 'screen'];
    return labels.map((k) => p.specs && p.specs[k]).filter(Boolean).slice(0, 3);
  }
  function stockInfo(p) {
    if (!p) return { text: 'Agotado', cls: 'is-out', raw: 'Agotado' };
    if (p.stock == null) return { text: 'Stock: 0', cls: 'is-low', raw: 'Stock: 0' };
    if (p.stock <= 0) return { text: 'Stock: 0', cls: 'is-out', raw: 'Agotado' };
    if (p.stock <= 3) return { text: 'Últimas ' + p.stock + ' unidades', cls: 'is-low', raw: 'Últimas ' + p.stock + ' unidades' };
    return { text: 'Stock: ' + p.stock, cls: '', raw: 'Stock disponible: ' + p.stock };
  }
  function categoryName(slug) {
    const c = state.categories.find((x) => x.slug === slug) || state.sections.find((x) => x.slug === slug);
    return c ? c.name : (slug || '');
  }
  function catalogMeta() {
    const prices = state.products.map((p) => p.price).filter((n) => Number.isFinite(n) && n > 0);
    return {
      productCount: state.products.length,
      categoryCount: state.categories.length,
      brandCount: state.brands.length,
      priceMin: prices.length ? Math.min.apply(null, prices) : 0,
      priceMax: prices.length ? Math.max.apply(null, prices) : 0
    };
  }

  /* ------------------------------------------------------------------ */
  /* Carrito y favoritos (persistencia local + nube opcional)           */
  /* ------------------------------------------------------------------ */
  function isLoggedIn() { return Boolean(state.user); }
  function cartKey() { return isLoggedIn() ? LS.cartSession : LS.cartGuest; }
  function favKey() { return isLoggedIn() ? LS.favsSession : LS.favsGuest; }
  function saveCart() {
    writeJSON(cartKey(), state.cart);
    if (!isLoggedIn()) state.guestCart = state.cart.slice();
    updateBadges();
    if (isLoggedIn()) pushCloudCart();
  }
  function saveFavorites() {
    writeJSON(favKey(), state.favorites);
    if (!isLoggedIn()) state.guestFavorites = state.favorites.slice();
    updateBadges();
    refreshFavButtons();
  }
  function cartLines() {
    return state.cart.map((item) => {
      const p = getProduct(item.code);
      return p ? { product: p, qty: item.qty, subtotal: p.price * item.qty } : null;
    }).filter(Boolean);
  }
  function cartCount() { return cartLines().reduce((n, line) => n + (Number(line.qty) || 0), 0); }
  function cartSubtotal() { return cartLines().reduce((n, line) => n + line.subtotal, 0); }
  function isFavorite(code) { return state.favorites.includes(String(code)); }
  function shippingCost() {
    if (state.shipping === 'lima') return SHIPPING_LIMA;
    if (state.shipping === 'pickup') return 0;
    return null;
  }
  function cartTotals() {
    const subtotal = cartSubtotal();
    const shipping = shippingCost();
    return { subtotal, shipping, total: shipping == null ? null : subtotal + shipping, minimum: HOME_MIN, meetsMinimum: subtotal >= HOME_MIN };
  }
  function addToCart(code, qty) {
    const p = getProduct(code);
    if (!p) { toast('Producto no encontrado en el catálogo.', 'error'); return false; }
    if (!p.available || p.stock <= 0) { toast('Este producto está agotado. Consulta disponibilidad en el grupo de WhatsApp.', 'error'); return false; }
    const existing = state.cart.find((x) => String(x.code) === String(code));
    const add = Math.max(1, Number(qty) || 1);
    const next = (existing ? Number(existing.qty) : 0) + add;
    if (next > p.stock) { toast('Solo hay ' + p.stock + ' unidades disponibles de este producto.', 'error'); return false; }
    if (next > MAX_QTY) { toast('Puedes agregar hasta ' + MAX_QTY + ' unidades por producto.', 'error'); return false; }
    if (existing) existing.qty = next;
    else state.cart.push({ code: String(code), qty: add });
    saveCart();
    toast((p.model || p.name).split(' — ')[0] + ' se agregó al carrito.', 'success');
    return true;
  }
  function setCartQty(code, qty) {
    const p = getProduct(code);
    const item = state.cart.find((x) => String(x.code) === String(code));
    if (!p || !item) return;
    const next = clamp(Number(qty) || 0, 0, Math.min(p.stock, MAX_QTY));
    if (next <= 0) state.cart = state.cart.filter((x) => String(x.code) !== String(code));
    else item.qty = next;
    saveCart();
    if (state.route.name === 'carrito' || state.route.name === 'checkout') renderRoute();
  }
  function removeFromCart(code) {
    state.cart = state.cart.filter((x) => String(x.code) !== String(code));
    saveCart();
    toast('Producto retirado del carrito.', 'info');
    if (state.route.name === 'carrito' || state.route.name === 'checkout') renderRoute();
  }
  function clearCart() {
    state.cart = [];
    saveCart();
    if (isLoggedIn() && CLOUD && CLOUD.configured()) { try { CLOUD.clearCloudCart(); } catch {} }
  }
  function toggleFavorite(code) {
    const p = getProduct(code);
    if (!p) return;
    const adding = !isFavorite(code);
    if (adding) state.favorites.unshift(String(code));
    else state.favorites = state.favorites.filter((x) => x !== String(code));
    saveFavorites();
    if (isLoggedIn() && CLOUD && CLOUD.configured()) {
      const call = adding ? CLOUD.addFavorite(String(code)) : CLOUD.removeFavorite(String(code));
      Promise.resolve(call).catch((error) => {
        console.warn('[GALAX] Favoritos en la nube:', error.message);
        toast('Se guardó en este dispositivo. No se pudo sincronizar tu cuenta.', 'info');
      });
    }
    toast(adding ? 'Agregado a favoritos.' : 'Retirado de favoritos.', adding ? 'success' : 'info');
  }
  function refreshFavButtons() {
    $$('[data-fav]').forEach((btn) => {
      const code = btn.getAttribute('data-fav');
      const active = isFavorite(code);
      btn.classList.toggle('is-fav', active);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.setAttribute('aria-label', active ? 'Quitar de favoritos' : 'Agregar a favoritos');
      btn.title = active ? 'Quitar de favoritos' : 'Agregar a favoritos';
    });
  }
  /* ------------------------------------------------------------------ */
  /* Comparador de productos (hasta 4)                                  */
  /* ------------------------------------------------------------------ */
  const COMPARE_MAX = 4;
  let compareList = uniq(readJSON(LS.compare, [])).slice(0, COMPARE_MAX);
  function saveCompare() { writeJSON(LS.compare, compareList); }
  function isComparing(code) { return compareList.indexOf(String(code)) >= 0; }
  function toggleCompare(code) {
    const c = String(code || '');
    if (!c || !getProduct(c)) return;
    if (isComparing(c)) {
      compareList = compareList.filter((x) => x !== c);
      toast('Producto retirado del comparador.', 'info');
    } else {
      if (compareList.length >= COMPARE_MAX) { toast('Puedes comparar hasta ' + COMPARE_MAX + ' productos. Quita uno para agregar otro.', 'info'); return; }
      compareList.push(c);
      toast('Agregado al comparador (' + compareList.length + '/' + COMPARE_MAX + ').', 'success');
    }
    saveCompare();
    refreshCompareButtons();
    renderCompareBar();
  }
  function clearCompare() {
    compareList = [];
    saveCompare();
    refreshCompareButtons();
    renderCompareBar();
  }
  function refreshCompareButtons() {
    $$('[data-compare-toggle]').forEach((btn) => {
      const on = isComparing(btn.getAttribute('data-compare-toggle'));
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML = icon('grid', 'icon-sm') + '<span>' + (on ? 'Comparando' : 'Comparar') + '</span>';
    });
  }
  function renderCompareBar() {
    let bar = $('#compareBar');
    if (!compareList.length) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'compareBar';
      bar.className = 'gx-compare-bar';
      document.body.appendChild(bar);
    }
    const names = compareList.map((c) => { const p = getProduct(c); return p ? (p.model || p.name).split(' — ')[0] : c; });
    bar.innerHTML = '<span class="gx-compare-count">' + icon('grid', 'icon-sm') + ' ' + compareList.length + ' en el comparador</span>' +
      '<span class="gx-compare-names">' + esc(names.join(' · ')) + '</span>' +
      '<button type="button" class="btn btn-primary btn-sm" data-compare-open' + (compareList.length < 2 ? ' disabled' : '') + '>Comparar</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-compare-clear>Limpiar</button>';
  }
  function openCompare() {
    const items = compareList.map((c) => getProduct(c)).filter(Boolean);
    if (items.length < 2) { toast('Elige al menos 2 productos para comparar.', 'info'); return; }
    const specLabels = [];
    items.forEach((p) => (p.specList || []).forEach((s) => { if (specLabels.indexOf(s.label) < 0) specLabels.push(s.label); }));
    const pct = (p) => p.compareAt && p.price != null && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
    const cell = (fn) => items.map(fn).join('');
    const head = '<tr><th></th>' + cell((p) => '<th><img src="' + attr(productImage(p)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'"><div>' + esc(p.name) + '</div><small class="gx-muted">' + esc(p.code) + '</small></th>') + '</tr>';
    const row = (label, fn) => '<tr><th class="gx-compare-attr">' + esc(label) + '</th>' + cell((p) => '<td>' + fn(p) + '</td>') + '</tr>';
    const body =
      row('Precio', (p) => '<strong>' + money(p.price) + '</strong>' + (p.compareAt ? ' <del>' + money(p.compareAt) + '</del>' : '') + (pct(p) ? ' <span class="badge badge-red">-' + pct(p) + '%</span>' : '')) +
      row('Stock', (p) => esc(stockInfo(p).text) + ' <span class="gx-muted">(' + p.stock + ' uds.)</span>') +
      row('Marca', (p) => esc(p.brand || '—')) +
      row('Categoría', (p) => esc(p.categoryName || categoryName(p.category))) +
      row('Garantía', (p) => esc(p.garantia || 'Consulta con el equipo')) +
      specLabels.map((label) => row(label, (p) => { const s = (p.specList || []).find((x) => x.label === label); return s ? esc(s.value) : '<span class="gx-muted">—</span>'; })).join('') +
      row('', (p) => '<div class="gx-flex gx-wrap"><button type="button" class="btn btn-primary btn-sm" data-compare-add="' + attr(p.code) + '" ' + (p.available ? '' : 'disabled') + '>' + icon('cart', 'icon-sm') + 'Añadir</button><button type="button" class="btn btn-ghost btn-sm" data-compare-fav="' + attr(p.code) + '" aria-pressed="' + isFavorite(p.code) + '">' + icon('heart', 'icon-sm') + (isFavorite(p.code) ? 'En favoritos' : 'Favorito') + '</button><button type="button" class="btn btn-soft btn-sm" data-compare-view="' + attr(p.code) + '">Ver ficha</button></div>');
    openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="compareTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar comparador">' + icon('close') + '</button><h2 id="compareTitle">Comparar productos</h2><p class="gx-muted gx-small">Datos reales del catálogo registrado. El precio y el stock se validan al crear el pedido.</p><div class="gx-compare-wrap"><table class="gx-compare-table"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div></div></div>');
    $$('#modalRoot [data-compare-add]').forEach((btn) => btn.addEventListener('click', function () { addToCart(btn.getAttribute('data-compare-add'), 1); }));
    $$('#modalRoot [data-compare-fav]').forEach((btn) => btn.addEventListener('click', function () {
      const code = btn.getAttribute('data-compare-fav');
      toggleFavorite(code);
      const on = isFavorite(code);
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML = icon('heart', 'icon-sm') + (on ? 'En favoritos' : 'Favorito');
    }));
    $$('#modalRoot [data-compare-view]').forEach((btn) => btn.addEventListener('click', function () { openProduct(btn.getAttribute('data-compare-view')); }));
  }

  function updateBadges() {
    const count = cartCount();
    $$('[data-cart-count]').forEach((el) => { el.textContent = String(count); el.classList.toggle('is-empty', count === 0); });
    $$('[data-fav-count]').forEach((el) => { el.textContent = String(state.favorites.length); el.classList.toggle('is-empty', state.favorites.length === 0); });
  }
  async function pushCloudCart() {
    if (!isLoggedIn() || !CLOUD || !CLOUD.configured()) return;
    try { await CLOUD.pushCart(state.cart.map((x) => ({ code: x.code, qty: x.qty }))); }
    catch (error) { console.warn('[GALAX] Carrito en la nube:', error.message); }
  }

  /* ------------------------------------------------------------------ */
  /* Búsqueda local                                                     */
  /* ------------------------------------------------------------------ */
  function specHay(p) {
    return normalize([p.name, p.model, p.brand, p.description, p.specText, (p.specList || []).map((s) => s.label + ' ' + s.value).join(' ')].join(' '));
  }
  function specValue(p, labelRe) {
    const hit = (p.specList || []).find((s) => labelRe.test(normalize(s.label)));
    return hit ? String(hit.value) : '';
  }
  function productCpu(p) {
    const hay = specHay(p);
    if (/\bamd\b|ryzen|athlon/.test(hay)) return 'amd';
    if (/intel|core i[3579]|celeron|pentium/.test(hay)) return 'intel';
    return '';
  }
  function productRamGB(p) {
    let m = specValue(p, /ram|memoria/).match(/(\d+)\s*gb/i);
    if (m) return Number(m[1]);
    const hay = specHay(p);
    m = hay.match(/(\d+)\s*gb\s*(?:de\s*)?(?:ram|memoria)/) || hay.match(/(?:ram|memoria)\s*(\d+)\s*gb/);
    return m ? Number(m[1]) : null;
  }
  function productStorageGB(p) {
    const parse = (txt) => { const m = String(txt || '').match(/(\d+(?:[.,]\d+)?)\s*(tb|gb)/i); return m ? Math.round(parseFloat(m[1].replace(',', '.')) * (/tb/i.test(m[2]) ? 1024 : 1)) : null; };
    const fromSpec = parse(specValue(p, /ssd|almacenamiento|disco|storage/));
    if (fromSpec != null) return fromSpec;
    const hay = specHay(p);
    return parse((hay.match(/(\d+(?:[.,]\d+)?\s*(?:tb|gb)\s*(?:ssd|hdd|nvme)?)/i) || [])[1] || (hay.match(/(?:ssd|hdd|nvme)\s*(\d+(?:[.,]\d+)?\s*(?:tb|gb))/i) || [])[0] || '');
  }
  function productScreenInches(p) {
    const fromSpec = specValue(p, /pantalla|display|panel/);
    let m = String(fromSpec || '').match(/(\d+(?:[.,]\d+)?)/);
    if (m) return parseFloat(m[1].replace(',', '.'));
    const hay = specHay(p);
    m = hay.match(/(\d{2}(?:[.,]\d)?)\s*\\?\s*(?:"|pulgadas|pulg|inch|fhd|qhd|uhd|ips|oled)/);
    if (m) return parseFloat(m[1].replace(',', '.'));
    m = hay.match(/\b(17|18)(?:[.,]\d)?\s*(?:gaming|strix|omen|legion|nitro|tuf|zephyrus|vivobook|zenbook|envy|alienware|pro|slim|chronos)/);
    return m ? parseFloat(m[1]) : null;
  }
  function productGpuDedicated(p) {
    return /\b(rtx|gtx|geforce|radeon rx)\b|gpu dedicada|video dedicada|graficos dedicados/.test(specHay(p));
  }
  function productMatchesUse(p, use) {
    if (use === 'gaming') return productGpuDedicated(p);
    if (use === 'study') return p.category === 'laptops' && p.price != null && p.price <= 3500;
    if (use === 'office') return (p.category === 'laptops' || p.category === 'computadoras') && !productGpuDedicated(p);
    return true;
  }

  function localSearch(query, options) {
    const opts = options || {};
    const q = normalize(query);
    const tokens = q.split(/\s+/).filter(Boolean);
    let list = state.products.filter((p) => p.published);
    if (opts.category) list = list.filter((p) => p.category === opts.category || p.section === opts.category);
    if (opts.brand) list = list.filter((p) => p.brand === opts.brand);
    if (opts.min != null && opts.min !== '') list = list.filter((p) => p.price >= Number(opts.min));
    if (opts.max != null && opts.max !== '') list = list.filter((p) => p.price <= Number(opts.max));
    if (opts.inStock) list = list.filter((p) => p.stock > 0);
    if (opts.cpu) list = list.filter((p) => productCpu(p) === opts.cpu);
    if (opts.ram) list = list.filter((p) => productRamGB(p) === Number(opts.ram));
    if (opts.storage) list = list.filter((p) => { const v = productStorageGB(p); return v != null && v >= Number(opts.storage); });
    if (opts.screen) list = list.filter((p) => {
      const v = productScreenInches(p);
      if (v == null) return false;
      if (opts.screen === 'le14') return v <= 14.5;
      if (opts.screen === '15-16') return v > 14.5 && v <= 16.5;
      if (opts.screen === '17plus') return v > 16.5;
      return true;
    });
    if (opts.gpu === 'dedicada') list = list.filter((p) => productGpuDedicated(p));
    if (opts.use) list = list.filter((p) => productMatchesUse(p, opts.use));
    if (tokens.length) {
      list = list.filter((p) => tokens.every((token) => p.searchBlob.includes(token)));
    }
    const sort = opts.sort || 'relevance';
    if (sort === 'price-asc') list.sort((a, b) => (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price));
    else if (sort === 'price-desc') list.sort((a, b) => (b.price == null ? -Infinity : b.price) - (a.price == null ? -Infinity : a.price));
    else if (sort === 'name') list.sort((a, b) => normalize(a.name).localeCompare(normalize(b.name), 'es'));
    else if (sort === 'stock' || sort === 'stock-desc') list.sort((a, b) => (b.stock == null ? -1 : b.stock) - (a.stock == null ? -1 : a.stock));
    else if (sort === 'stock-asc') list.sort((a, b) => (a.stock == null ? Infinity : a.stock) - (b.stock == null ? Infinity : b.stock));
    else if (sort === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || (Number(b.id) || 0) - (Number(a.id) || 0));
    else {
      list.sort((a, b) => {
        const score = (p) => {
          let n = 0;
          if (normalize(p.code) === q) n += 60;
          if (normalize(p.name) === q) n += 50;
          if (normalize(p.name).includes(q)) n += 18;
          if (normalize(p.model).includes(q)) n += 14;
          if (normalize(p.brand) === q) n += 10;
          if (p.featured) n += 4;
          if (p.stock > 0) n += 3;
          return n;
        };
        return score(b) - score(a) || (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price);
      });
    }
    return list;
  }

  /* ------------------------------------------------------------------ */
  /* Enrutado                                                           */
  /* ------------------------------------------------------------------ */
  const ROUTE_ALIASES = {
    '': 'inicio', inicio: 'inicio', home: 'inicio',
    catalogo: 'catalogo', tienda: 'catalogo',
    buscar: 'buscar', producto: 'producto', product: 'producto',
    carrito: 'carrito', checkout: 'checkout',
    favoritos: 'favoritos', cuenta: 'cuenta', login: 'login', 'iniciar-sesion': 'login',
    'crear-cuenta': 'registro', registro: 'registro', recuperar: 'recuperar',
    pedidos: 'pedidos', pedido: 'pedido', pagos: 'pagos', 'metodos-de-pago': 'pagos',
    servicios: 'servicios', 'servicios-tecnicos': 'servicios', contacto: 'contacto',
    acerca: 'acerca', nosotros: 'acerca', terminos: 'terminos', privacidad: 'privacidad',
    devoluciones: 'devoluciones', envios: 'envios', cookies: 'cookies', soporte: 'soporte',
    garantia: 'garantia', reclamaciones: 'reclamaciones', 'libro-de-reclamaciones': 'reclamaciones', seguimiento: 'seguimiento',
    admin: 'admin'
  };
  const ROUTE_TITLES = {
    inicio: 'Inicio', catalogo: 'Catálogo', buscar: 'Buscar productos', carrito: 'Carrito de compras',
    checkout: 'Finalizar compra', favoritos: 'Favoritos', cuenta: 'Mi cuenta', login: 'Iniciar sesión',
    registro: 'Crear cuenta', recuperar: 'Recuperar contraseña', pedidos: 'Mis pedidos', pedido: 'Detalle del pedido',
    pagos: 'Métodos de pago', servicios: 'Servicios técnicos', contacto: 'Contacto', acerca: 'Acerca de GALAX PC REPAIR',
    terminos: 'Términos y condiciones', privacidad: 'Política de privacidad', devoluciones: 'Cambios y devoluciones',
    envios: 'Política de envíos', cookies: 'Política de cookies', soporte: 'Soporte', garantia: 'Garantía',
    reclamaciones: 'Libro de reclamaciones', seguimiento: 'Seguimiento de pedido', admin: 'Panel administrativo', producto: 'Producto'
  };

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const split = raw.split('?');
    const path = split[0] || '';
    const params = new URLSearchParams(split.slice(1).join('?') || '');
    const parts = path.split('/').filter(Boolean);
    const key = parts[0] || '';
    const name = ROUTE_ALIASES[key] || 'inicio';
    if (name === 'producto') return { name: 'producto', code: decodeURIComponent(parts[1] || ''), params, path: raw };
    if (name === 'pedido') return { name: 'pedido', code: decodeURIComponent(parts[1] || ''), params, path: raw };
    return { name, params, path: raw, sub: parts[1] || '' };
  }
  function navigate(path) {
    const next = '#/' + String(path || 'inicio').replace(/^#?\/?/, '');
    if (location.hash === next) { renderRoute(); return; }
    location.hash = next;
  }
  function routeLink(path, label, cls, attrs) {
    return '<a href="#/' + esc(path) + '" class="' + (cls || '') + '" ' + (attrs || '') + '>' + label + '</a>';
  }

  /* ------------------------------------------------------------------ */
  /* Shell: menú, pie y utilidades visuales                             */
  /* ------------------------------------------------------------------ */
  function brand() { return (state.content && state.content.brand) || FALLBACK_CONTENT.brand; }
  function homeContent() { return (state.content && state.content.home) || FALLBACK_CONTENT.home; }
  function logoPath() { return '../assets/img/logo.jpeg'; }

  function renderMenu() {
    const host = $('#menuOverlay');
    if (!host) return;
    const userLine = state.user
      ? '<button type="button" class="gx-menu-link" data-logout>' + icon('logout') + 'Cerrar sesión<span class="gx-menu-badge">' + esc(state.user.email || '') + '</span></button>'
      : '<a class="gx-menu-link" href="#/login">' + icon('user') + 'Iniciar sesión</a><a class="gx-menu-link" href="#/registro">' + icon('user') + 'Crear cuenta</a>';
    const adminLink = state.isAdmin ? '<a class="gx-menu-link" href="#/admin">' + icon('lock') + 'Panel administrativo<span class="gx-menu-badge">Admin</span></a>' : '';
    host.innerHTML =
      '<div class="gx-menu-card" role="dialog" aria-modal="true" aria-labelledby="menuTitle">' +
        '<div class="gx-menu-head"><div><h2 id="menuTitle">Menú de GALAX PC REPAIR</h2><p>Tienda, cuenta, servicio técnico y políticas en un solo lugar.</p></div><button type="button" class="gx-icon-btn" data-menu-close aria-label="Cerrar menú">' + icon('close') + '</button></div>' +
        '<div class="gx-menu-grid">' +
          '<div class="gx-menu-section"><h3>Tienda</h3>' +
            '<a class="gx-menu-link" href="#/inicio">' + icon('home') + 'Inicio</a>' +
            '<a class="gx-menu-link" href="#/catalogo">' + icon('grid') + 'Catálogo<span class="gx-menu-badge">' + state.products.length + '</span></a>' +
            '<button type="button" class="gx-menu-link" data-search-open>' + icon('search') + 'Buscar productos</button>' +
            '<a class="gx-menu-link" href="#/carrito">' + icon('cart') + 'Carrito de compras<span class="gx-menu-badge" data-cart-count>0</span></a>' +
            '<a class="gx-menu-link" href="#/favoritos">' + icon('heart') + 'Favoritos<span class="gx-menu-badge" data-fav-count>0</span></a>' +
          '</div>' +
          '<div class="gx-menu-section"><h3>Tu cuenta</h3>' +
            '<a class="gx-menu-link" href="#/cuenta">' + icon('user') + 'Mi cuenta</a>' +
            '<a class="gx-menu-link" href="#/pedidos">' + icon('receipt') + 'Mis pedidos</a>' +
            userLine + adminLink +
          '</div>' +
          '<div class="gx-menu-section"><h3>Información</h3>' +
            '<a class="gx-menu-link" href="#/pagos">' + icon('creditCard') + 'Métodos de pago</a>' +
            '<a class="gx-menu-link" href="#/servicios">' + icon('wrench') + 'Servicios técnicos</a>' +
            '<a class="gx-menu-link" href="#/contacto">' + icon('phone') + 'Contacto</a>' +
            '<a class="gx-menu-link" href="#/acerca">' + icon('store') + 'Acerca de GALAX PC REPAIR</a>' +
            '<a class="gx-menu-link" href="#/soporte">' + icon('chat') + 'Soporte</a>' +
          '</div>' +
          '<div class="gx-menu-section"><h3>Políticas</h3>' +
            '<a class="gx-menu-link" href="#/terminos">' + icon('receipt') + 'Términos y condiciones</a>' +
            '<a class="gx-menu-link" href="#/privacidad">' + icon('shield') + 'Política de privacidad</a>' +
            '<a class="gx-menu-link" href="#/devoluciones">' + icon('refresh') + 'Cambios y devoluciones</a>' +
            '<a class="gx-menu-link" href="#/envios">' + icon('truck') + 'Política de envíos</a>' +
            '<a class="gx-menu-link" href="#/cookies">' + icon('info') + 'Cookies</a>' +
          '</div>' +
          '<div class="gx-menu-contact">' +
            '<strong>¿Necesitas ayuda ahora?</strong><p>El grupo oficial de WhatsApp está fuera del menú, siempre visible. Airi también puede ayudarte con el catálogo real.</p>' +
            '<div class="gx-flex gx-wrap"><a class="btn btn-primary btn-sm" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Grupo oficial</a><button type="button" class="btn btn-ghost btn-sm" data-airi-open>' + icon('sparkles', 'icon-sm') + 'Hablar con Airi</button></div>' +
          '</div>' +
          '<div class="gx-menu-section"><h3>Preferencias</h3><div class="gx-menu-settings">' +
            '<label class="gx-switch"><span>Efectos festivos</span><input type="checkbox" data-setting="effects" ' + (state.settings.effects ? 'checked' : '') + '></label>' +
            '<label class="gx-switch"><span>Reducir movimiento</span><input type="checkbox" data-setting="motion" ' + (state.settings.motion ? 'checked' : '') + '></label>' +
            '<button type="button" class="gx-menu-link" data-cookie-config>' + icon('settings') + 'Configurar cookies</button>' +
            '<a class="gx-menu-link" href="#/soporte">' + icon('info') + 'Ayuda y soporte</a>' +
          '</div></div>' +
        '</div>' +
      '</div>';
  }

  function renderFooter() {
    const host = $('#site-footer');
    if (!host) return;
    const b = brand();
    const cats = state.categories.map((c) => '<a href="#/catalogo?cat=' + encodeURIComponent(c.slug) + '">' + esc(c.name) + ' <span class="gx-muted">(' + c.count + ')</span></a>').join('');
    const secs = (state.sections || []).map((s) => '<a href="#/catalogo?cat=' + encodeURIComponent(s.slug) + '">' + esc(s.name) + ' <span class="gx-muted">(' + s.count + ')</span></a>').join('');
    host.innerHTML =
      '<footer class="gx-footer"><div class="container">' +
        '<div class="gx-footer-grid">' +
          '<div><div class="gx-footer-brand"><img src="' + attr(logoPath()) + '" alt="Logo GALAX PC REPAIR" width="40" height="40"><strong>GALAX PC REPAIR</strong></div>' +
            '<p class="gx-tiny gx-muted" style="line-height:1.6;max-width:340px">' + esc(b.description || '') + '</p>' +
            '<div class="gx-payment-chips"><span>Yape</span><span>Plin</span><span>Transferencia</span><span>Tarjeta*</span></div>' +
            '<p class="gx-tiny gx-muted" style="margin-top:7px">*Tarjeta sujeta a habilitación de la pasarela oficial. El recibo PDF es un comprobante interno, no una factura SUNAT.</p>' +
          '</div>' +
          '<div><h3>Catálogo</h3>' + cats + '<a href="#/catalogo">Ver todo</a></div>' +
          (secs ? '<div><h3>Secciones</h3>' + secs + '</div>' : '') +
          '<div><h3>GALAX</h3><a href="#/acerca">Acerca de</a><a href="#/servicios">Servicios técnicos</a><a href="#/contacto">Contacto</a><a href="#/cuenta">Mi cuenta</a><a href="#/favoritos">Favoritos</a><a href="#/pedidos">Mis pedidos</a><a href="#/terminos">Términos</a><a href="#/privacidad">Privacidad</a><a href="#/cookies">Cookies</a><a href="#/devoluciones">Devoluciones</a><a href="#/garantia">Garantía</a><a href="#/seguimiento">Seguimiento</a><a href="#/reclamaciones">Libro de reclamaciones</a></div>' +
          '<div><h3>Atención</h3><a href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Grupo oficial de WhatsApp</a><span>' + icon('clock', 'icon-sm') + ' ' + esc(b.hours || 'Atención online') + '</span><span>' + icon('mapPin', 'icon-sm') + ' ' + esc(b.location || 'Lima, Perú') + '</span>' +
            '<div class="gx-flex gx-wrap" style="margin-top:8px"><a class="btn btn-soft btn-sm" href="#/contacto">' + icon('mail', 'icon-sm') + 'Contacto</a><a class="btn btn-ghost btn-sm" href="#/soporte">' + icon('chat', 'icon-sm') + 'Soporte</a></div>' +
          '</div>' +
        '</div>' +
        '<div class="gx-footer-bottom"><span>© ' + new Date().getFullYear() + ' GALAX PC REPAIR. Precios en soles peruanos (PEN). Imágenes referenciales señaladas como tales.</span></div>' +
      '</div></footer>';
  }

  function setDocumentTitle(name) {
    const title = ROUTE_TITLES[name] || 'Tienda';
    document.title = title + ' — GALAX PC REPAIR';
  }

  function renderView(html, after) {
    const app = $('#app');
    if (!app) return;
    app.className = 'gx-view is-active';
    app.innerHTML = html;
    updateBadges();
    refreshFavButtons();
    observeReveals(app);
    if (typeof after === 'function') after();
  }

  /* ------------------------------------------------------------------ */
  /* Reveal on scroll + progreso de scroll + volver arriba              */
  /* ------------------------------------------------------------------ */
  let revealObserver = null;
  function observeReveals(scope) {
    if (revealObserver) { revealObserver.disconnect(); revealObserver = null; }
    if (!scope || reducedMotion()) return;
    const items = scope.querySelectorAll(
      '.gx-page-head, .gx-hero-grid, .gx-ads, .gx-promo-strip, .gx-trust-grid, .gx-section, .gx-section-tight, ' +
      '.gx-cat-card, .gx-product-card, .gx-service-card, .gx-faq-item, .gx-showcase-card, ' +
      '.gx-order-card, .gx-contact-card, .gx-auth-card, .gx-summary-card, .gx-cart-lines, ' +
      '.gx-account-nav, .gx-account-body, .gx-legal-wrap, .gx-checkout-grid, .gx-order-success'
    );
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('gx-reveal', 'in'));
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        entry.target.style.transitionDelay = '';
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (el) {
      const parent = el.parentElement;
      const idx = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
      el.classList.add('gx-reveal');
      el.style.transitionDelay = Math.min(Math.max(idx, 0), 10) * 45 + 'ms';
      revealObserver.observe(el);
    });
  }

  function initScrollFx() {
    const bar = $('#scrollProgressBar');
    const toTop = $('#toTop');
    if (!bar) return;
    let ticking = false;
    const onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        bar.style.width = pct + '%';
        if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 480);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (toTop) toTop.addEventListener('click', function () { scrollTop(true); });
    onScroll();
  }

  function imageFallback(p) {
    const map = { laptops: 'laptop', computadoras: 'desktop', monitores: 'monitor', componentes: 'components', perifericos: 'peripherals', redes: 'network', accesorios: 'accessories' };
    return '../assets/img/placeholders/' + (map[p && p.category] || 'laptop') + '.svg';
  }

  function productCard(p) {
    if (!p) return '';
    const stock = stockInfo(p);
    const active = isFavorite(p.code);
    const specs = productSpecs(p);
    const compare = p.compareAt ? '<del>' + money(p.compareAt) + '</del>' : '';
    const photoBadge = 'Foto real';
    const photoClass = 'badge-green';
    const disabled = !p.available;
    return '<article class="product-card gx-product-card" data-code="' + attr(p.code) + '">' +
      '<div class="product-media">' +
        '<button type="button" class="gx-media-open" data-open-product="' + attr(p.code) + '" aria-label="Ver ficha de ' + attr(p.name) + '">' +
          '<img src="' + attr(productImage(p)) + '" alt="' + attr(p.name) + '" loading="lazy" decoding="async" width="600" height="500" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' +
        '</button>' +
        '<div class="gx-media-badges">' +
          '<button type="button" class="gx-media-btn" data-open-product="' + attr(p.code) + '" title="' + p.images.length + ' imagen(es) disponible(s)" aria-label="Ver ' + p.images.length + ' imágenes">' + icon('camera') + '<span>' + p.images.length + '</span></button>' +
          (p.video ? '<button type="button" class="gx-media-btn gx-video-btn" data-open-product="' + attr(p.code) + '" data-media="video" title="Ver video del producto" aria-label="Ver video">' + icon('video') + '<span>Video</span></button>' : '') +
        '</div>' +
        '<button type="button" class="gx-fav-btn ' + (active ? 'is-fav' : '') + '" data-fav="' + attr(p.code) + '" aria-pressed="' + active + '" aria-label="' + (active ? 'Quitar de favoritos' : 'Agregar a favoritos') + '" title="' + (active ? 'Quitar de favoritos' : 'Agregar a favoritos') + '">' + icon('heart') + '</button>' +
      '</div>' +
      '<div class="product-body">' +
        '<div class="gx-brand-line">' + esc(p.brand || 'GALAX') + ' · ' + esc(p.categoryName || categoryName(p.category)) + '</div>' +
        '<h3 class="product-title"><button type="button" data-open-product="' + attr(p.code) + '">' + esc(p.name) + '</button></h3>' +
        '<div class="gx-spec-line">' + esc(specs.join(' · ') || p.specText || 'Consulta especificaciones con el equipo.') + '</div>' +
        '<div class="gx-price-row"><div class="price"><small>Precio</small><strong>' + money(p.price) + '</strong>' + compare + '</div><span class="gx-stock ' + stock.cls + '">' + esc(stock.text) + '</span></div>' +
        '<div class="gx-badge-row">' + (p.compareAt && p.price != null && p.compareAt > p.price ? '<span class="badge badge-red">Oferta -' + Math.round((1 - p.price / p.compareAt) * 100) + '%</span>' : '') + '<span class="badge ' + photoClass + '">' + photoBadge + '</span>' + (p.isNew ? '<span class="badge badge-cyan">Nuevo</span>' : '') + (p.featured ? '<span class="badge badge-violet">Destacado</span>' : '') + '</div>' +
        '<div class="gx-card-actions"><button type="button" class="btn btn-primary btn-sm" data-add="' + attr(p.code) + '">' + icon('cart', 'icon-sm') + 'Añadir</button>' + '<button type="button" class="btn btn-ghost btn-sm" data-open-product="' + attr(p.code) + '">Ver ficha</button></div>' +
      '</div></article>';
  }

  function productGrid(list, extraClass) {
    if (!list || !list.length) return '';
    return '<div class="gx-product-grid ' + (extraClass || '') + '">' + list.map(productCard).join('') + '</div>';
  }

  function featuredProducts(limit) {
    const chosen = [];
    const seen = new Set();
    state.products.filter((p) => p.featured && p.available).forEach((p) => { if (chosen.length < limit && !seen.has(p.code)) { chosen.push(p); seen.add(p.code); } });
    state.products.filter((p) => p.available).forEach((p) => { if (chosen.length < limit && !seen.has(p.code)) { chosen.push(p); seen.add(p.code); } });
    return chosen;
  }

  /* ------------------------------------------------------------------ */
  /* Portada                                                            */
  /* ------------------------------------------------------------------ */
  const ADS = [
    {
      type: 'image', src: './anuncio/anuncio_trajeta grafica oferta.jpeg',
      eyebrow: 'Campaña real', title: 'Componentes y equipos para tu setup',
      text: 'Revisa el catálogo con precios y stock registrados. Consulta disponibilidad antes de comprar.',
      cta: 'Ver catálogo', url: '#/catalogo?cat=componentes'
    },
    {
      type: 'video', src: './video de anuncio/video d_anuncio-acerca de.mp4', poster: './anuncio/image_empresa con el video.jpg', autoplay: true, loop: true,
      eyebrow: 'GALAX PC REPAIR', title: 'Tienda, taller y soporte técnico',
      text: 'Venta de equipos, reparación y asistencia. La identidad del proyecto se conserva.',
      cta: 'Conocer la tienda', url: '#/acerca'
    },
    {
      type: 'video', src: './video de anuncio/video d_anuncio-acerca de.mp4', poster: '../assets/img/optimized/promo.jpg',
      eyebrow: 'Video del proyecto', title: 'Conoce GALAX PC REPAIR',
      text: 'Material audiovisual real del proyecto. No reemplazamos tus anuncios.',
      cta: 'Servicios técnicos', url: '#/servicios'
    },
    {
      type: 'video', src: './producto/Laptop/Laptop-HP-Pavilion-15/Laptop-HP-Pavilion-15_video01.mp4', poster: '../assets/img/optimized/laptop-hp.jpg',
      eyebrow: 'Producto real', title: 'HP Pavilion 15',
      text: 'Video del equipo documentado. Precio y stock en la ficha del catálogo.',
      cta: 'Ver producto', url: '#/producto/PC-001'
    }
  ];

  function adSlides() {
    return ADS.map((ad, index) => {
      const media = ad.type === 'video'
        ? '<video src="' + attr(fixPath(ad.src)) + '" poster="' + attr(fixPath(ad.poster || '')) + '" controls muted playsinline preload="none"' + (ad.loop ? ' loop' : '') + ' data-ad-video="' + index + '"' + (ad.autoplay ? ' data-ad-autoplay="1"' : '') + '></video>'
        : '<img src="' + attr(fixPath(ad.src)) + '" alt="' + attr(ad.title) + '" loading="' + (index === 0 ? 'eager' : 'lazy') + '">';
      return '<div class="gx-ad-slide" data-ad-slide="' + index + '">' + media +
        '<div class="gx-ad-copy"><span class="eyebrow">' + esc(ad.eyebrow) + '</span><h3>' + esc(ad.title) + '</h3><p>' + esc(ad.text) + '</p><a class="btn btn-primary btn-sm" href="' + attr(ad.url) + '">' + esc(ad.cta) + ' ' + icon('arrowRight', 'icon-sm') + '</a></div></div>';
    }).join('');
  }

  function renderHome() {
    const home = homeContent();
    const meta = catalogMeta();
    const cats = state.categories;
    const featured = featuredProducts(8);
    const gamingList = state.products.filter((p) => p.published && p.stock > 0 && productGpuDedicated(p)).sort((a, b) => (b.price || 0) - (a.price || 0)).slice(0, 8);
    const gamingHero = gamingList[0] || null;
    const gamingPrices = state.products.filter((p) => p.published && p.stock > 0 && productGpuDedicated(p)).map((p) => p.price).filter((n) => n != null);
    const gamingMin = gamingPrices.length ? Math.min.apply(null, gamingPrices) : null;
    const studyList = state.products.filter((p) => p.published && p.stock > 0 && p.category === 'laptops' && p.price != null && p.price <= 3500).sort((a, b) => a.price - b.price);
    const studyHero = studyList[0] || null;
    const bannerImg = (p) => p ? '<img src="' + attr(productImage(p)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' : '';
    const offerList = state.products.filter((p) => p.published && p.stock > 0 && p.compareAt != null && p.price != null && p.compareAt > p.price)
      .sort((a, b) => ((b.compareAt - b.price) / b.compareAt) - ((a.compareAt - a.price) / a.compareAt)).slice(0, 8);
    const realPhotos = state.products.filter((p) => p.imageKind === 'foto').slice(0, 4);
    const showcaseRaw = state.catalog && state.catalog.showcase && state.catalog.showcase[0];
    const services = (state.content.services || []).slice(0, 6);
    const faq = (state.content.faq || []).slice(0, 6);
    const b = brand();
    const showcase = showcaseRaw ? {
      code: 'MON-003',
      name: showcaseRaw.name,
      brand: showcaseRaw.brand,
      description: showcaseRaw.description,
      images: (showcaseRaw.images || []).map(fixPath),
      video: fixPath(showcaseRaw.video || ''),
      specs: showcaseRaw.specs || []
    } : null;
    const showcaseProduct = showcase ? state.productMap.get('MON-003') : null;
    const heroImage = fixPath('../assets/img/store/galax-store.jpg');
    const airiImage = fixPath('../assets/img/optimized/airi.jpg?v=20261208m');
    const aboutImage = fixPath((state.content.about && state.content.about.image) || '../assets/img/store/galax-store.jpg');
    renderView(
      '<section class="gx-home-hero"><div class="container"><div class="gx-hero-grid">' +
        '<div class="gx-hero-copy"><span class="eyebrow">' + esc(home.kicker || 'Venta · Reparación · Asistencia') + '</span>' +
          '<h1>' + esc(home.title || 'Tecnología que') + ' <span>' + esc(home.highlight || 'sí funciona') + '</span></h1>' +
          '<p>' + esc(home.text || '') + '</p>' +
          '<div class="gx-hero-chips"><span class="gx-hero-chip">' + icon('checkCircle', 'icon-sm') + 'Stock real verificado</span><span class="gx-hero-chip">' + icon('truck', 'icon-sm') + 'Envío a domicilio</span><span class="gx-hero-chip">' + icon('wrench', 'icon-sm') + 'Servicio técnico</span><span class="gx-hero-chip">' + icon('whatsapp', 'icon-sm') + 'Atención por WhatsApp</span></div>' +
          '<div class="gx-hero-actions"><a class="btn btn-primary btn-lg gx-hero-cta" href="#/catalogo">' + icon('grid', 'icon-sm') + esc(home.primaryText || 'Explorar catálogo') + '</a><a class="btn btn-ghost btn-lg" href="#/servicios">' + icon('wrench', 'icon-sm') + esc(home.secondaryText || 'Servicio técnico') + '</a></div>' +
          '<div class="gx-hero-stats"><div class="gx-hero-stat"><strong>' + meta.productCount + '</strong><span>productos con stock registrado</span></div><div class="gx-hero-stat"><strong>' + meta.categoryCount + '</strong><span>categorías reales</span></div><div class="gx-hero-stat"><strong>' + money(meta.priceMin) + '</strong><span>precio mínimo del catálogo</span></div><div class="gx-hero-stat"><strong>Lima</strong><span>Perú · atención online</span></div></div>' +
        '</div>' +
        '<div class="gx-hero-media"><img src="' + attr(heroImage) + '" alt="Interior de la tienda y taller GALAX PC REPAIR" width="900" height="620" fetchpriority="high"><div class="gx-hero-media-copy"><span class="badge badge-cyan">Tienda y taller</span><h2>' + esc(home.promoTitle || 'Equipos para trabajo, estudio y gaming') + '</h2><p>' + esc(home.promoText || '') + '</p><div class="gx-flex gx-wrap" style="margin-top:10px"><a class="btn btn-soft btn-sm" href="#/catalogo">Ver catálogo</a><a class="btn btn-ghost btn-sm" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Grupo oficial</a></div></div>' +
        '<div class="gx-hero-float gx-hero-float-a"><span class="icon-wrap">' + icon('shield') + '</span><span class="gx-hero-float-copy"><strong>Stock real</strong><small>Verificado hoy</small></span></div>' +
        '<div class="gx-hero-float gx-hero-float-b"><span class="icon-wrap">' + icon('wrench') + '</span><span class="gx-hero-float-copy"><strong>Servicio técnico</strong><small>Diagnóstico y reparación</small></span></div>' +
      '</div>' +
      '</div></div></section>' +
      '<div class="gx-marquee" aria-hidden="true"><div class="gx-marquee-track">' + marqueeItems() + marqueeItems() + '</div></div>' +
      '<div class="container gx-promo-wrap"><div class="gx-promo-strip" aria-label="Beneficios y accesos rápidos">' +
        '<a class="gx-promo-item" href="#/envios">' + icon('truck', 'icon-sm') + '<span><strong>Envío a domicilio</strong><small>Coordinado en Lima y provincias</small></span></a>' +
        '<a class="gx-promo-item" href="#/pagos">' + icon('creditCard', 'icon-sm') + '<span><strong>Pago seguro</strong><small>Yape · Plin · Transferencia</small></span></a>' +
        '<a class="gx-promo-item" href="#/servicios">' + icon('wrench', 'icon-sm') + '<span><strong>Servicio técnico</strong><small>Diagnóstico y reparación real</small></span></a>' +
        '<a class="gx-promo-item" href="#/catalogo">' + icon('shield', 'icon-sm') + '<span><strong>Stock verificado</strong><small>Precios y disponibilidad reales</small></span></a>' +
      '</div>' +
      (state.sections.length ? '<div class="gx-promo-links" aria-label="Secciones con foto real">' + state.sections.map((s) => '<a class="gx-promo-link" href="#/catalogo?cat=' + encodeURIComponent(s.slug) + '">' + esc(s.name) + '</a>').join('') + '<a class="gx-promo-link gx-promo-link-all" href="#/catalogo">Ver todo el catálogo</a></div>' : '') +
      '</div>' +
      '<div class="container"><div class="gx-ads" id="gxAds" aria-label="Anuncios de GALAX PC REPAIR"><div class="gx-ad-viewport"><div class="gx-ad-track" data-ad-track>' + adSlides() + '</div></div>' +
        '<div class="gx-ad-controls"><button type="button" data-ad-prev aria-label="Anuncio anterior">' + icon('chevronLeft') + '</button><button type="button" data-ad-pause aria-label="Pausar anuncios" aria-pressed="false">' + icon('pause') + '</button><button type="button" data-ad-next aria-label="Anuncio siguiente">' + icon('chevronRight') + '</button></div>' +
        '<div class="gx-ad-dots" data-ad-dots>' + ADS.map((ad, i) => '<button type="button" data-ad-dot="' + i + '" class="' + (i === 0 ? 'is-active' : '') + '" aria-label="Ir al anuncio ' + (i + 1) + '"></button>').join('') + '</div>' +
      '</div>' +
      '<div class="gx-section-tight"><div class="gx-trust-grid">' +
        '<div class="gx-trust-item">' + icon('truck') + '<div><strong>Envíos coordinados</strong><span>Lima y provincias · costo según destino</span></div></div>' +
        '<div class="gx-trust-item">' + icon('shield') + '<div><strong>Stock y precio validados</strong><span>Catálogo real, sin inventar disponibilidad</span></div></div>' +
        '<div class="gx-trust-item">' + icon('wrench') + '<div><strong>Servicio técnico</strong><span>Diagnóstico, reparación y mantenimiento</span></div></div>' +
        '<div class="gx-trust-item">' + icon('whatsapp') + '<div><strong>Grupo oficial</strong><span>Atención y coordinación por WhatsApp</span></div></div>' +
      '</div></div></div>' +
      '<section class="gx-section gx-section-band"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Catálogo real</span><h2>Compra por categoría</h2><p>' + meta.productCount + ' productos publicados con precio y stock registrados. Cada tarjeta muestra su fotografía principal.</p></div><a class="gx-link-more" href="#/catalogo">Ver todo el catálogo ' + icon('arrowRight', 'icon-sm') + '</a></div>' +
        '<div class="gx-category-grid">' + cats.map((c) => '<a class="gx-cat-card" href="#/catalogo?cat=' + encodeURIComponent(c.slug) + '"><span class="gx-cat-count">' + c.count + '</span><span class="icon-wrap">' + icon(categoryIcon(c.slug)) + '</span><h3>' + esc(c.name) + '</h3><p>' + esc(c.blurb || 'Productos de la categoría ' + c.name) + '</p></a>').join('') + '</div></div></section>' +
      ((gamingHero || studyHero) ? '<section class="gx-section-tight"><div class="container"><div class="gx-promo-banners">' +
        (gamingHero ? '<article class="gx-promo-banner gx-promo-gaming"><div class="gx-promo-copy"><span class="gx-promo-eyebrow">GALAX GAMING</span><h2>GAMING</h2><p>Laptops | Desktop | Monitores | Componentes | Periféricos</p><a class="btn btn-primary gx-promo-cta" href="#/catalogo?use=gaming&gpu=dedicada">Ver gaming</a></div><div class="gx-promo-media">' + bannerImg(gamingHero) + '<span class="gx-promo-badge">GPU dedicada' + (gamingMin != null ? '<small>desde ' + money(gamingMin) + '</small>' : '') + '</span></div></article>' : '') +
        (studyHero ? '<article class="gx-promo-banner gx-promo-study"><div class="gx-promo-copy"><span class="gx-promo-eyebrow">PARA CLASES Y TRABAJO</span><h2>ESTUDIO</h2><p>Laptops económicas | Rendimiento para el día a día | Lista para clases y oficina</p><a class="btn btn-primary gx-promo-cta" href="#/catalogo?use=study">Ver estudio</a></div><div class="gx-promo-media">' + bannerImg(studyHero) + '<span class="gx-promo-badge">Desde<small>' + money(studyHero.price) + '</small></span></div></article>' : '') +
        '</div></div></section>' : '') +
      '<section class="gx-section"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Selección del catálogo</span><h2>Productos destacados</h2><p>Precios y stock tomados del inventario real. Todas las tarjetas muestran la etiqueta Foto real.</p></div><a class="gx-link-more" href="#/catalogo?sort=relevance">Explorar más ' + icon('arrowRight', 'icon-sm') + '</a></div>' +
        productGrid(featured, '') + '</div></section>' +
      (offerList.length ? '<section class="gx-section"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Precios de oferta</span><h2 class="gx-display-title">Ofertas especiales</h2><p>Productos con precio promocional registrado en el catálogo real, ordenados por mayor descuento.</p></div></div>' + productGrid(offerList, '') + '</div></section>' : '') +
      (gamingList.length ? '<section class="gx-section gx-section-band"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Carrusel gaming</span><h2 class="gx-display-title">Gaming destacado</h2><p>Equipos con GPU dedicada del catálogo real, de mayor a menor precio.</p></div><div class="gx-rail-nav"><button type="button" data-rail-prev aria-label="Anterior">' + icon('chevronLeft') + '</button><button type="button" data-rail-next aria-label="Siguiente">' + icon('chevronRight') + '</button></div></div><div class="gx-rail-track" data-rail-track tabindex="0" aria-label="Productos gaming destacados">' + gamingList.map(productCard).join('') + '</div></div></section>' : '') +
      (realPhotos.length ? '<section class="gx-section gx-section-band"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Material real</span><h2>Productos con foto real</h2><p>Todos los productos del catálogo muestran la etiqueta <strong>Foto real</strong> en su tarjeta.</p></div></div>' + productGrid(realPhotos, '') + '</div></section>' : '') +
      (showcase ? '<section class="gx-section"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Monitor destacado</span><h2>' + esc(showcase.name) + '</h2><p>' + esc(showcase.description) + '</p></div><button type="button" class="btn btn-soft btn-sm" data-open-product="MON-003">' + icon('camera', 'icon-sm') + 'Ver ficha</button></div>' +
        '<div class="gx-showcase-grid"><article class="gx-showcase-card"><div class="gx-showcase-media"><img src="' + attr(showcase.images[0] || '') + '" alt="' + attr(showcase.name) + '" loading="lazy" width="600" height="400"><div class="gx-media-badges"><span class="gx-media-btn">' + icon('camera') + '<span>' + showcase.images.length + '</span></span>' + (showcase.video ? '<span class="gx-media-btn gx-video-btn">' + icon('video') + '<span>Video</span></span>' : '') + '</div></div><div class="gx-showcase-body"><h3>' + esc(showcase.name) + '</h3><p>' + esc(showcase.brand || 'Samsung') + ' · ' + esc((showcase.specs || []).join(' · ')) + '</p><div class="gx-price-row"><div class="price"><small>Precio</small><strong>' + money(showcaseProduct ? showcaseProduct.price : 499) + '</strong></div><span class="gx-stock">' + esc(showcaseProduct ? stockInfo(showcaseProduct).text : 'Stock: 5') + '</span></div><div class="gx-showcase-actions"><button type="button" class="btn btn-primary btn-sm" data-add="MON-003">' + icon('cart', 'icon-sm') + 'Añadir</button><button type="button" class="btn btn-ghost btn-sm" data-open-product="MON-003">Ver ficha</button></div></div></article></div></div></section>' : '') +
      '<section class="gx-section gx-section-band"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Servicio técnico</span><h2>' + esc(home.servicesTitle || 'Servicio técnico con seguimiento') + '</h2><p>' + esc(home.servicesText || '') + '</p></div><a class="gx-link-more" href="#/servicios">Ver servicios ' + icon('arrowRight', 'icon-sm') + '</a></div>' +
        '<div class="gx-service-grid">' + services.map((s) => '<article class="gx-service-card"><span class="icon-wrap">' + icon(serviceIcon(s)) + '</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.description) + '</p><a class="btn btn-ghost btn-sm" href="#/servicios">Solicitar información ' + icon('arrowRight', 'icon-sm') + '</a></article>').join('') + '</div></div></section>' +
      '<section class="gx-section"><div class="container"><div class="gx-airi-band"><img src="' + attr(airiImage) + '" alt="Airi, asistente de GALAX PC REPAIR" loading="lazy" width="400" height="400"><div class="gx-airi-band-copy"><span class="eyebrow">Asistente del catálogo</span><h2>Habla con Airi</h2><p>Consulta disponibilidad en tiempo real, compara especificaciones y recibe asesoría personalizada sobre equipos, componentes y servicio técnico oficial.</p><div class="gx-airi-prompts"><button type="button" data-airi-ask="laptop para estudiar hasta 3500">Laptop para estudiar</button><button type="button" data-airi-ask="computadora gaming">Computadora gaming</button><button type="button" data-airi-ask="envíos y recojo">Envíos y recojo</button><button type="button" data-airi-ask="servicio técnico">Servicio técnico</button></div><div class="gx-flex gx-wrap"><button type="button" class="btn btn-violet" data-airi-open>' + icon('sparkles', 'icon-sm') + 'Abrir chat de Airi</button><a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Grupo oficial</a></div></div></div></div></section>' +
      '<section class="gx-section gx-section-band"><div class="container"><div class="gx-contact-grid"><div><span class="eyebrow">Identidad y taller</span><h2 style="font-size:clamp(1.5rem,2.6vw,2.2rem);margin:6px 0 8px">' + esc((state.content.about && state.content.about.title) || home.aboutTitle) + '</h2><p class="gx-muted" style="font-size:.86rem;line-height:1.7">' + esc(home.aboutText || '') + '</p><div class="gx-flex gx-wrap" style="margin-top:14px"><a class="btn btn-primary btn-sm" href="#/acerca">Acerca de GALAX</a><a class="btn btn-ghost btn-sm" href="#/contacto">Contacto y horarios</a></div></div><div class="gx-showcase-card"><div class="gx-showcase-media"><img src="' + attr(aboutImage) + '" alt="Tienda y taller GALAX PC REPAIR" loading="lazy" width="600" height="400"></div></div></div></div></section>' +
      '<section class="gx-section"><div class="container"><div class="gx-section-head"><div><span class="eyebrow">Antes de comprar</span><h2>Preguntas frecuentes</h2><p>Respuestas basadas en la operación real del proyecto y en las políticas publicadas.</p></div><a class="gx-link-more" href="#/soporte">Centro de soporte ' + icon('arrowRight', 'icon-sm') + '</a></div><div class="gx-faq-list">' + faq.map((f) => '<details class="gx-faq-item"><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>').join('') + '</div></div></section>' +
      '<section class="gx-section gx-section-band"><div class="container" style="text-align:center"><span class="eyebrow">Siguiente paso</span><h2 style="font-size:clamp(1.5rem,3vw,2.4rem);margin:8px 0">¿Listo para tu próximo equipo?</h2><p class="gx-muted" style="max-width:640px;margin:0 auto 16px">Explora el catálogo real, guarda tus favoritos y consulta stock. Si necesitas una cotización o servicio técnico, usa el grupo oficial de WhatsApp.</p><div class="gx-flex gx-center gx-wrap"><a class="btn btn-primary btn-lg" href="#/catalogo">' + icon('grid', 'icon-sm') + 'Explorar catálogo</a><a class="btn btn-ghost btn-lg" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Grupo oficial</a></div></div></section>',
      function () { initAds(); initPromoRails(); setTimeout(showPromoPopup, 900); }
    );
  }

  function showPromoPopup() {
    try { if (sessionStorage.getItem('galax_promo_seen') === '1') return; } catch {}
    const cfg = (state.content && state.content.promotions) || {};
    if (cfg.enabled === false) return;
    if (cfg.popupUntil && new Date(cfg.popupUntil).getTime() < Date.now()) return;
    const offers = state.products.filter((p) => p.published && p.stock > 0 && p.compareAt != null && p.price != null && p.compareAt > p.price)
      .sort((a, b) => ((b.compareAt - b.price) / b.compareAt) - ((a.compareAt - a.price) / a.compareAt));
    if (!offers.length) return;
    const product = (cfg.popupCode ? offers.find((p) => p.code === cfg.popupCode) : null) || offers[0];
    try { sessionStorage.setItem('galax_promo_seen', '1'); } catch {}
    const pct = Math.round((1 - product.price / product.compareAt) * 100);
    openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="promoTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card gx-promo-popup-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar oferta">' + icon('close') + '</button>' +
      '<div class="gx-promo-popup"><div class="gx-promo-popup-media"><img src="' + attr(productImage(product)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(product)) + '\'"><span class="badge badge-red gx-promo-popup-pct">-' + pct + '%</span></div>' +
      '<div class="gx-promo-popup-copy"><span class="eyebrow">Oferta especial</span><h2 id="promoTitle">' + esc(product.name) + '</h2>' +
      '<div class="gx-promo-popup-prices"><del>' + money(product.compareAt) + '</del><strong>' + money(product.price) + '</strong></div>' +
      '<p class="gx-small gx-muted">' + esc(stockInfo(product).text) + ' · ' + esc(product.code) + (cfg.popupUntil ? ' · Termina el ' + esc(dateLong(cfg.popupUntil)) : '') + '</p>' +
      '<div class="gx-flex gx-wrap"><button type="button" class="btn btn-primary" data-promo-add="' + attr(product.code) + '">' + icon('cart', 'icon-sm') + 'Aprovechar oferta</button><button type="button" class="btn btn-ghost" data-promo-view="' + attr(product.code) + '">Ver producto</button></div></div></div></div></div>');
    $$('#modalRoot [data-promo-add]').forEach((btn) => btn.addEventListener('click', function () {
      if (addToCart(btn.getAttribute('data-promo-add'), 1)) { closeModal(); navigate('carrito'); }
    }));
    $$('#modalRoot [data-promo-view]').forEach((btn) => btn.addEventListener('click', function () {
      const code = btn.getAttribute('data-promo-view');
      closeModal();
      openProduct(code);
    }));
  }

  function initPromoRails() {
    $$('[data-rail-next], [data-rail-prev]').forEach((btn) => {
      if (btn.dataset.railBound) return;
      btn.dataset.railBound = '1';
      btn.addEventListener('click', function () {
        const section = btn.closest('section');
        const track = section ? section.querySelector('[data-rail-track]') : null;
        if (!track) return;
        const dir = btn.hasAttribute('data-rail-next') ? 1 : -1;
        track.scrollBy({ left: dir * Math.min(track.clientWidth * 0.8, 640), behavior: 'smooth' });
      });
    });
  }

  function marqueeItems() {
    const names = state.categories.map((c) => c.name);
    ['Envíos a todo el Perú', 'Pago seguro', 'Servicio técnico', 'Stock verificado', 'Atención por WhatsApp'].forEach((t) => names.push(t));
    return names.map((n) => '<span class="gx-marquee-item">' + esc(n) + '</span>').join('');
  }

  function categoryIcon(slug) {
    const map = { laptops: 'laptop', computadoras: 'desktop', monitores: 'monitor', componentes: 'cpu', perifericos: 'keyboard', redes: 'wifi', accesorios: 'headphones' };
    return map[slug] || 'box';
  }
  function serviceIcon(service) {
    const name = normalize((service && service.name) || '');
    if (name.includes('micro')) return 'cpu';
    if (name.includes('red')) return 'wifi';
    if (name.includes('diagn')) return 'shield';
    if (name.includes('manten')) return 'settings';
    if (name.includes('formateo') || name.includes('instal')) return 'desktop';
    return 'wrench';
  }

  /* ------------------------------------------------------------------ */
  /* Anuncios                                                           */
  /* ------------------------------------------------------------------ */
  function initAds() {
    const root = $('#gxAds');
    if (!root) return;
    const track = $('[data-ad-track]', root);
    if (!track) return;
    state.ads.index = 0;
    state.ads.paused = false;
    state.ads.ready = true;
    setAd(0, false);
    root.addEventListener('click', (event) => {
      const prev = event.target.closest('[data-ad-prev]');
      const next = event.target.closest('[data-ad-next]');
      const pause = event.target.closest('[data-ad-pause]');
      const dot = event.target.closest('[data-ad-dot]');
      if (prev) { event.preventDefault(); setAd(state.ads.index - 1); }
      if (next) { event.preventDefault(); setAd(state.ads.index + 1); }
      if (dot) { event.preventDefault(); setAd(Number(dot.getAttribute('data-ad-dot'))); }
      if (pause) { event.preventDefault(); toggleAds(); }
    });
    $$('[data-ad-video]', root).forEach((video) => {
      video.addEventListener('play', () => { state.ads.paused = false; startAds(); });
      video.addEventListener('pause', () => { state.ads.paused = true; stopAds(); });
      video.addEventListener('ended', () => { setAd(state.ads.index + 1); });
    });
    startAds();
  }
  function setAd(index, userAction) {
    const root = $('#gxAds');
    if (!root) return;
    const slides = $$('.gx-ad-slide', root);
    if (!slides.length) return;
    const total = slides.length;
    const next = ((Number(index) || 0) % total + total) % total;
    state.ads.index = next;
    const track = $('[data-ad-track]', root);
    if (track) track.style.transform = 'translateX(-' + (next * 100) + '%)';
    $$('[data-ad-dot]', root).forEach((dot, i) => dot.classList.toggle('is-active', i === next));
    $$('[data-ad-video]', root).forEach((video) => { if (Number(video.getAttribute('data-ad-video')) !== next) { try { video.pause(); } catch {} } });
    const current = slides[next];
    const video = current && current.querySelector('video');
    if (video) {
      stopAds();
      if (video.hasAttribute('data-ad-autoplay')) { try { const playPromise = video.play(); if (playPromise && playPromise.catch) playPromise.catch(() => {}); } catch {} }
    } else if (userAction || state.ads.ready) startAds();
  }
  function startAds() {
    stopAds();
    if (!state.ads.ready || state.ads.paused) return;
    if (!state.settings.motion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const root = $('#gxAds');
    if (!root) return;
    state.ads.timer = setInterval(() => setAd(state.ads.index + 1), 6500);
  }
  function stopAds() {
    if (state.ads.timer) { clearInterval(state.ads.timer); state.ads.timer = null; }
  }
  function toggleAds() {
    const next = !state.ads.paused;
    state.ads.paused = next;
    const btn = $('[data-ad-pause]');
    if (btn) {
      btn.innerHTML = icon(state.ads.paused ? 'play' : 'pause');
      btn.setAttribute('aria-pressed', String(state.ads.paused));
      btn.setAttribute('aria-label', state.ads.paused ? 'Reanudar anuncios' : 'Pausar anuncios');
    }
    const root = $('#gxAds');
    const current = root && $$('.gx-ad-slide', root)[state.ads.index];
    const video = current && current.querySelector('video');
    if (video) {
      if (next) { try { video.pause(); } catch (error) { /* el video ya pudo estar detenido */ } }
      else { try { const playPromise = video.play(); if (playPromise && playPromise.catch) playPromise.catch(() => {}); } catch (error) { /* autoplay bloqueado */ } }
    }
    if (next) stopAds();
    else startAds();
  }

  /* ------------------------------------------------------------------ */
  /* Ficha del monitor Samsung 24 (MON-003): usa la ficha normal de producto */
  function openShowcase() { openProduct('MON-003'); }

  /* ------------------------------------------------------------------ */
  
  /* ------------------------------------------------------------------ */
  /* Catálogo                                                           */
  /* ------------------------------------------------------------------ */
  function catalogStateFromParams(params) {
    return {
      q: params.get('q') || '',
      category: params.get('cat') || '',
      brand: params.get('brand') || '',
      min: params.get('min') || '',
      max: params.get('max') || '',
      inStock: params.get('stock') === '1',
      sort: params.get('sort') || 'relevance',
      cpu: params.get('cpu') || '',
      ram: params.get('ram') || '',
      storage: params.get('storage') || '',
      screen: params.get('screen') || '',
      gpu: params.get('gpu') || '',
      use: params.get('use') || '',
      page: Math.max(1, Number(params.get('page')) || 1)
    };
  }
  function catalogParamsFromState(filters, page) {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category) params.set('cat', filters.category);
    if (filters.brand) params.set('brand', filters.brand);
    if (filters.min !== '' && filters.min != null) params.set('min', filters.min);
    if (filters.max !== '' && filters.max != null) params.set('max', filters.max);
    if (filters.inStock) params.set('stock', '1');
    if (filters.sort && filters.sort !== 'relevance') params.set('sort', filters.sort);
    if (filters.cpu) params.set('cpu', filters.cpu);
    if (filters.ram) params.set('ram', filters.ram);
    if (filters.storage) params.set('storage', filters.storage);
    if (filters.screen) params.set('screen', filters.screen);
    if (filters.gpu) params.set('gpu', filters.gpu);
    if (filters.use) params.set('use', filters.use);
    if (page > 1) params.set('page', String(page));
    const text = params.toString();
    return text ? '?' + text : '';
  }
  function applyCatalogFilters(filters, page, push) {
    const query = catalogParamsFromState(filters, page || 1);
    const hash = '#/catalogo' + query;
    if (push === false) { history.replaceState(null, '', hash); return; }
    if (location.hash === hash) { renderRoute(); return; }
    location.hash = hash;
  }

  function filterOptions(selected, items, placeholder) {
    return '<option value="">' + esc(placeholder) + '</option>' + items.map((item) => {
      const value = typeof item === 'string' ? item : item.value;
      const label = typeof item === 'string' ? item : item.label;
      return '<option value="' + attr(value) + '"' + (String(selected) === String(value) ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function filtersMarkup(filters, idPrefix) {
    const prefix = idPrefix || 'cat';
    return '<aside class="gx-filters" id="gxFilters" aria-label="Filtros de catálogo">' +
      '<div class="gx-between"><h2>' + icon('filter') + 'Filtros</h2><button type="button" class="gx-icon-btn" data-filter-close aria-label="Cerrar filtros">' + icon('close') + '</button></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Q">Buscar</label><input class="input" id="' + prefix + 'Q" type="search" data-filter="q" value="' + attr(filters.q || '') + '" placeholder="Marca, modelo o código" autocomplete="off"></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Cat">Categoría</label><select class="select-full" id="' + prefix + 'Cat" data-filter="category">' +
        '<option value="">Todas las categorías</option>' +
        '<optgroup label="Categorías">' + state.categories.map((c) => '<option value="' + attr(c.slug) + '"' + (String(filters.category) === String(c.slug) ? ' selected' : '') + '>' + esc(c.name + ' (' + c.count + ')') + '</option>').join('') + '</optgroup>' +
        (state.sections.length ? '<optgroup label="Secciones con fotos reales">' + state.sections.map((s) => '<option value="' + attr(s.slug) + '"' + (String(filters.category) === String(s.slug) ? ' selected' : '') + '>' + esc(s.name + ' (' + s.count + ')') + '</option>').join('') + '</optgroup>' : '') +
        '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Brand">Marca</label><select class="select-full" id="' + prefix + 'Brand" data-filter="brand">' + filterOptions(filters.brand, state.brands.map((b) => ({ value: b.name, label: b.name + ' (' + b.count + ')' })), 'Todas las marcas') + '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Use">Uso</label><select class="select-full" id="' + prefix + 'Use" data-filter="use">' + filterOptions(filters.use, [
        { value: 'gaming', label: 'Gaming (GPU dedicada)' }, { value: 'study', label: 'Estudio (laptops hasta S/ 3,500)' },
        { value: 'office', label: 'Oficina / trabajo' }
      ], 'Todos los usos') + '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Cpu">Procesador</label><select class="select-full" id="' + prefix + 'Cpu" data-filter="cpu">' + filterOptions(filters.cpu, [
        { value: 'intel', label: 'Intel' }, { value: 'amd', label: 'AMD / Ryzen' }
      ], 'Todos') + '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Ram">Memoria RAM</label><select class="select-full" id="' + prefix + 'Ram" data-filter="ram">' + filterOptions(filters.ram, [
        { value: '8', label: '8 GB' }, { value: '16', label: '16 GB' }, { value: '32', label: '32 GB' }, { value: '64', label: '64 GB' }
      ], 'Todas') + '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Storage">Almacenamiento</label><select class="select-full" id="' + prefix + 'Storage" data-filter="storage">' + filterOptions(filters.storage, [
        { value: '256', label: '256 GB o más' }, { value: '512', label: '512 GB o más' }, { value: '1024', label: '1 TB o más' }, { value: '2048', label: '2 TB o más' }
      ], 'Todos') + '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Screen">Pantalla</label><select class="select-full" id="' + prefix + 'Screen" data-filter="screen">' + filterOptions(filters.screen, [
        { value: 'le14', label: 'Hasta 14"' }, { value: '15-16', label: '15" - 16"' }, { value: '17plus', label: '17" o más' }
      ], 'Todas') + '</select></div>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Gpu">Tarjeta de video</label><select class="select-full" id="' + prefix + 'Gpu" data-filter="gpu">' + filterOptions(filters.gpu, [
        { value: 'dedicada', label: 'GPU dedicada' }
      ], 'Todas') + '</select></div>' +
      '<div class="gx-filter-group"><span class="gx-filter-label">Precio (S/)</span><div class="price-range"><input type="number" min="0" inputmode="numeric" data-filter="min" value="' + attr(filters.min || '') + '" placeholder="Mín." aria-label="Precio mínimo"><span>—</span><input type="number" min="0" inputmode="numeric" data-filter="max" value="' + attr(filters.max || '') + '" placeholder="Máx." aria-label="Precio máximo"></div></div>' +
      '<label class="gx-filter-check"><input type="checkbox" data-filter="inStock"' + (filters.inStock ? ' checked' : '') + '> Solo con stock</label>' +
      '<div class="gx-filter-group"><label for="' + prefix + 'Sort">Ordenar por</label><select class="select-full" id="' + prefix + 'Sort" data-filter="sort">' + filterOptions(filters.sort, [
        { value: 'relevance', label: 'Relevancia' }, { value: 'price-asc', label: 'Menor precio' },
        { value: 'price-desc', label: 'Mayor precio' }, { value: 'name', label: 'Nombre A-Z' },
        { value: 'stock', label: 'Mayor stock' }, { value: 'stock-asc', label: 'Menor stock' }, { value: 'newest', label: 'Novedades' }
      ], 'Relevancia') + '</select></div>' +
      '<div class="gx-filter-actions"><button type="button" class="btn btn-primary btn-sm" data-filter-apply>Ver resultados</button><button type="button" class="btn btn-ghost btn-sm" data-filter-reset>Limpiar</button></div>' +
      '<p class="gx-tiny gx-muted" style="margin-top:9px">El catálogo está verificado. El stock se vuelve a validar al crear el pedido.</p>' +
      '</aside>';
  }

  function paginationMarkup(page, totalPages) {
    if (totalPages <= 1) return '';
    const pages = [];
    const push = (n) => { if (!pages.includes(n)) pages.push(n); };
    push(1);
    for (let n = page - 1; n <= page + 1; n++) if (n > 1 && n < totalPages) push(n);
    push(totalPages);
    pages.sort((a, b) => a - b);
    let last = 0;
    const buttons = pages.map((n) => {
      const gap = n - last > 1 ? '<span class="gx-page-ellipsis">…</span>' : '';
      last = n;
      return gap + '<button type="button" class="gx-page-btn ' + (n === page ? 'is-active' : '') + '" data-page="' + n + '" aria-label="Página ' + n + '"' + (n === page ? ' aria-current="page"' : '') + '>' + n + '</button>';
    }).join('');
    return '<nav class="gx-pagination" aria-label="Paginación del catálogo">' +
      '<div class="gx-page-controls">' +
        '<button type="button" class="gx-page-btn gx-page-edge" data-page="1" aria-label="Primera página"' + (page === 1 ? ' disabled' : '') + '>' + icon('chevronLeft') + icon('chevronLeft') + '</button>' +
        '<button type="button" class="gx-page-btn gx-page-nav" data-page="' + (page - 1) + '" aria-label="Página anterior"' + (page === 1 ? ' disabled' : '') + '>' + icon('chevronLeft') + '<span>Anterior</span></button>' +
        '<div class="gx-page-numbers">' + buttons + '</div>' +
        '<button type="button" class="gx-page-btn gx-page-nav" data-page="' + (page + 1) + '" aria-label="Página siguiente"' + (page === totalPages ? ' disabled' : '') + '><span>Siguiente</span>' + icon('chevronRight') + '</button>' +
        '<button type="button" class="gx-page-btn gx-page-edge" data-page="' + totalPages + '" aria-label="Última página"' + (page === totalPages ? ' disabled' : '') + '>' + icon('chevronRight') + icon('chevronRight') + '</button>' +
      '</div>' +
      '<span class="gx-page-info">' + 'Página ' + page + ' de ' + totalPages + '</span></nav>';
  }

  function skeletonGrid(count) {
    return '<div class="gx-skeleton-grid">' + Array.from({ length: count || 6 }).map(() => '<div class="gx-skeleton" style="height:290px"></div>').join('') + '</div>';
  }

  function catalogError(message) {
    return '<div class="gx-state"><span class="icon-wrap">' + icon('alert') + '</span><h3>No se pudo cargar el catálogo</h3><p>' + esc(message || 'Error desconocido.') + '</p><button type="button" class="btn btn-primary btn-sm" data-reload-catalog>' + icon('refresh', 'icon-sm') + 'Reintentar</button></div>';
  }

  function renderCatalog() {
    const params = state.route.params || new URLSearchParams();
    const filters = catalogStateFromParams(params);
    const page = filters.page;
    const all = localSearch(filters.q, filters);
    const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    const safePage = clamp(page, 1, totalPages);
    const items = all.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
    state.catalogFilters = filters;
    state.catalog.page = safePage;
    state.catalog.items = items;
    state.catalog.total = all.length;
    state.catalog.source = 'local';
    state.catalog.error = null;
    const meta = catalogMeta();
    const activeCat = state.categories.find((c) => c.slug === filters.category);
    const activeSection = state.sections.find((s) => s.slug === filters.category);
    const heading = activeCat ? activeCat.name : (activeSection ? activeSection.name : (filters.q ? 'Resultados para “' + filters.q + '”' : 'Catálogo completo'));
    const subtitle = activeCat ? activeCat.blurb : (activeSection ? 'Sección del inventario con fotografía real. Precio y stock se confirman por WhatsApp.' : 'Precios y stock del inventario real. La disponibilidad se valida antes de confirmar el pedido.');
    const chips = [];
    if (filters.q) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="q">Búsqueda: ' + esc(filters.q) + ' ' + icon('close', 'icon-sm') + '</button>');
    if (filters.category) chips.push('<button type="button" class="badge badge-violet" data-clear-filter="category">' + esc(categoryName(filters.category)) + ' ' + icon('close', 'icon-sm') + '</button>');
    if (filters.brand) chips.push('<button type="button" class="badge badge-amber" data-clear-filter="brand">' + esc(filters.brand) + ' ' + icon('close', 'icon-sm') + '</button>');
    if (filters.inStock) chips.push('<button type="button" class="badge badge-green" data-clear-filter="inStock">Solo con stock ' + icon('close', 'icon-sm') + '</button>');
    if (filters.min !== '' || filters.max !== '') chips.push('<button type="button" class="badge badge-red" data-clear-filter="price">Precio ' + (filters.min || '0') + '–' + (filters.max || '∞') + ' ' + icon('close', 'icon-sm') + '</button>');
    const useLabels = { gaming: 'Gaming', study: 'Estudio', office: 'Oficina' };
    if (filters.use) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="use">Uso: ' + esc(useLabels[filters.use] || filters.use) + ' ' + icon('close', 'icon-sm') + '</button>');
    if (filters.cpu) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="cpu">' + (filters.cpu === 'amd' ? 'AMD / Ryzen' : 'Intel') + ' ' + icon('close', 'icon-sm') + '</button>');
    if (filters.ram) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="ram">RAM ' + esc(filters.ram) + ' GB ' + icon('close', 'icon-sm') + '</button>');
    if (filters.storage) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="storage">' + (Number(filters.storage) >= 1024 ? (Number(filters.storage) / 1024) + ' TB o más' : esc(filters.storage) + ' GB o más') + ' ' + icon('close', 'icon-sm') + '</button>');
    const screenLabels = { le14: 'Pantalla hasta 14"', '15-16': 'Pantalla 15"-16"', '17plus': 'Pantalla 17"+' };
    if (filters.screen) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="screen">' + esc(screenLabels[filters.screen] || filters.screen) + ' ' + icon('close', 'icon-sm') + '</button>');
    if (filters.gpu) chips.push('<button type="button" class="badge badge-cyan" data-clear-filter="gpu">GPU dedicada ' + icon('close', 'icon-sm') + '</button>');

    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs" aria-label="Ruta"><a href="#/inicio">Inicio</a><span>/</span><span>Catálogo</span></nav>' +
        '<div class="gx-between gx-wrap"><div><h1>' + esc(heading) + '</h1><p>' + esc(subtitle) + '</p></div><div class="gx-flex gx-wrap"><button type="button" class="btn btn-soft btn-sm gx-filter-toggle" data-filter-open>' + icon('filter', 'icon-sm') + 'Filtros</button><a class="btn btn-ghost btn-sm" href="#/buscar">' + icon('search', 'icon-sm') + 'Búsqueda avanzada</a></div></div>' +
        '<div class="gx-catalog-toolbar"><span class="gx-result-count"><strong>' + all.length + '</strong> producto(s) · página ' + safePage + ' de ' + totalPages + '</span><div class="gx-toolbar-actions">' +
          (chips.length ? '<div class="gx-flex gx-wrap">' + chips.join('') + '</div>' : '') +
          '<select class="select" data-catalog-sort aria-label="Ordenar catálogo">' + filterOptions(filters.sort, [
            { value: 'relevance', label: 'Relevancia' }, { value: 'price-asc', label: 'Menor precio' },
            { value: 'price-desc', label: 'Mayor precio' }, { value: 'name', label: 'Nombre A-Z' },
            { value: 'stock', label: 'Mayor stock' }, { value: 'stock-asc', label: 'Menor stock' }, { value: 'newest', label: 'Novedades' }
          ], 'Relevancia') + '</select></div></div></div>' +
        '<div class="gx-catalog-layout">' + filtersMarkup(filters, 'cat') +
          '<div class="gx-catalog-main">' +
            (items.length ? '<div class="gx-product-grid gx-catalog-grid">' + items.map(productCard).join('') + '</div>' : '<div class="gx-state"><span class="icon-wrap">' + icon('search') + '</span><h3>Sin resultados</h3><p>No encontramos productos con esos filtros. Prueba con otra categoría, marca o rango de precio.</p><button type="button" class="btn btn-primary btn-sm" data-filter-reset>Limpiar filtros</button></div>') +
            paginationMarkup(safePage, totalPages) +
          '</div>' +
        '</div></div>',
      function afterCatalog() {
        const f = $('#gxFilters');
        if (f) {
          f.addEventListener('change', onFilterChange);
          f.addEventListener('input', debounce(onFilterChange, 420));
        }
        $$('[data-catalog-sort]').forEach((select) => select.addEventListener('change', function () {
          const next = Object.assign({}, state.catalogFilters, { sort: select.value });
          applyCatalogFilters(next, 1);
        }));
        $$('[data-page]').forEach((btn) => btn.addEventListener('click', function () {
          if (btn.disabled) return;
          const nextPage = Number(btn.getAttribute('data-page')) || 1;
          applyCatalogFilters(state.catalogFilters, nextPage);
          scrollTop(true);
        }));
        $$('[data-clear-filter]').forEach((btn) => btn.addEventListener('click', function () {
          const key = btn.getAttribute('data-clear-filter');
          const next = Object.assign({}, state.catalogFilters);
          if (key === 'price') { next.min = ''; next.max = ''; }
          else next[key] = '';
          applyCatalogFilters(next, 1);
        }));
        $$('[data-filter-apply]').forEach((btn) => btn.addEventListener('click', function () { applyCatalogFilters(readCatalogFiltersFromForm(), 1); }));
        $$('[data-filter-reset]').forEach((btn) => btn.addEventListener('click', function () { applyCatalogFilters({ q: '', category: '', brand: '', min: '', max: '', inStock: false, sort: 'relevance', cpu: '', ram: '', storage: '', screen: '', gpu: '', use: '' }, 1); }));
        $$('[data-filter-open]').forEach((btn) => btn.addEventListener('click', function () { const panel = $('#gxFilters'); if (panel) panel.classList.add('is-open'); document.body.classList.add('gx-filter-open'); }));
        $$('[data-filter-close]').forEach((btn) => btn.addEventListener('click', function () { const panel = $('#gxFilters'); if (panel) panel.classList.remove('is-open'); document.body.classList.remove('gx-filter-open'); }));
      }
    );
  }

  function onFilterChange(event) {
    const target = event.target.closest('[data-filter]');
    if (!target) return;
    const key = target.getAttribute('data-filter');
    const next = Object.assign({}, state.catalogFilters);
    if (key === 'inStock') next.inStock = target.checked;
    else if (key === 'min' || key === 'max') next[key] = target.value;
    else if (key === 'q') next.q = target.value;
    else next[key] = target.value;
    state.catalogFilters = next;
    applyCatalogFilters(next, 1, false);
  }

  function readCatalogFiltersFromForm() {
    const base = Object.assign({ q: '', category: '', brand: '', min: '', max: '', inStock: false, sort: 'relevance', cpu: '', ram: '', storage: '', screen: '', gpu: '', use: '' }, state.catalogFilters || {});
    const form = $('#gxFilters');
    if (!form) return base;
    const read = (name) => { const el = form.querySelector('[data-filter="' + name + '"]'); return el ? el.value : ''; };
    const stock = form.querySelector('[data-filter="inStock"]');
    return Object.assign(base, {
      q: read('q'),
      category: read('category'),
      brand: read('brand'),
      min: read('min'),
      max: read('max'),
      inStock: stock ? stock.checked : false,
      sort: read('sort') || base.sort || 'relevance',
      cpu: read('cpu'), ram: read('ram'), storage: read('storage'), screen: read('screen'), gpu: read('gpu'), use: read('use')
    });
  }

  /* ------------------------------------------------------------------ */
  /* Búsqueda en vivo                                                   */
  /* ------------------------------------------------------------------ */
  function searchResultRow(p, compact) {
    const active = isFavorite(p.code);
    const stock = stockInfo(p);
    return '<div class="gx-search-result" data-code="' + attr(p.code) + '">' +
      '<img src="' + attr(productImage(p)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' +
      '<div><h4>' + esc(p.name) + '</h4><div class="gx-sr-meta">' + esc(p.brand || '') + ' · ' + esc(p.code) + ' · <span class="gx-stock ' + stock.cls + '">' + esc(stock.text) + '</span></div><div class="gx-sr-price">' + money(p.price) + '</div></div>' +
      '<div class="gx-sr-actions"><button type="button" data-open-product="' + attr(p.code) + '" aria-label="Ver ficha" title="Ver ficha">' + icon('eye') + '</button><button type="button" data-add="' + attr(p.code) + '" aria-label="Agregar al carrito" title="Agregar al carrito"' + (p.available ? '' : ' disabled') + '>' + icon('cart') + '</button><button type="button" class="' + (active ? 'is-fav' : '') + '" data-fav="' + attr(p.code) + '" aria-label="Favorito" title="Favorito">' + icon('heart') + '</button></div></div>';
  }

  function openSearch(prefill) {
    const host = $('#searchOverlay');
    if (!host) return;
    state.searchOpen = true;
    document.body.classList.add('gx-overlay-open');
    host.hidden = false;
    host.innerHTML = '<div class="gx-search-card" role="dialog" aria-modal="true" aria-labelledby="searchOverlayTitle">' +
      '<div class="gx-search-row">' + icon('search') +
        '<label class="sr-only" for="overlaySearchInput">Buscar productos</label>' +
        '<input id="overlaySearchInput" type="search" placeholder="Busca laptop, HP, monitor, SSD…" autocomplete="off" value="' + attr(prefill || '') + '">' +
        '<button type="button" class="gx-icon-btn" id="overlayCamBtn" aria-label="Buscar con cámara" title="Buscar con cámara">' + icon('camera') + '</button>' +
        '<button type="button" class="gx-icon-btn" data-search-close aria-label="Cerrar búsqueda">' + icon('close') + '</button>' +
      '</div>' +
      '<div class="gx-search-meta"><span id="overlaySearchMeta">Escribe para buscar en ' + state.products.length + ' productos reales.</span><span>Búsqueda por texto</span></div>' +
      '<div class="gx-search-results" id="overlaySearchResults"></div>' +
      '<div class="gx-flex gx-wrap" style="padding:10px 14px;border-top:1px solid rgba(148,163,184,.1)"><a class="btn btn-ghost btn-sm" href="#/buscar" data-search-full>' + icon('search', 'icon-sm') + 'Búsqueda avanzada con filtros</a><span class="gx-tiny gx-muted" style="margin-left:auto">Toma una foto y busca coincidencias reales del catálogo.</span></div>' +
    '</div>';
    const input = $('#overlaySearchInput');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    const run = debounce(function () {
      const query = input ? input.value : '';
      const results = localSearch(query, {}).slice(0, 12);
      const box = $('#overlaySearchResults');
      const meta = $('#overlaySearchMeta');
      if (!box) return;
      if (!query.trim()) {
        if (meta) meta.textContent = 'Escribe para buscar en ' + state.products.length + ' productos reales.';
        box.innerHTML = '<div class="gx-search-empty">' + icon('search') + '<p>Busca por nombre, marca, modelo, código o especificación.</p><div class="gx-flex gx-wrap gx-center" style="margin-top:10px">' + ['laptop', 'HP', 'monitor', 'SSD', 'gaming'].map((q) => '<button type="button" class="badge badge-cyan" data-search-suggest="' + attr(q) + '">' + esc(q) + '</button>').join('') + '</div></div>';
        return;
      }
      if (meta) meta.textContent = results.length + ' resultado(s) para “' + query.trim() + '”';
      box.innerHTML = results.length ? results.map((p) => searchResultRow(p)).join('') : '<div class="gx-search-empty">' + icon('search') + '<p>No hay coincidencias reales para “' + esc(query.trim()) + '”. Prueba otra palabra o revisa el catálogo completo.</p><a class="btn btn-soft btn-sm" href="#/catalogo" data-search-full>Ver catálogo completo</a></div>';
    }, 220);
    if (input) {
      input.addEventListener('input', run);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { event.preventDefault(); closeSearch(); }
        if (event.key === 'Enter') { event.preventDefault(); const q = input.value.trim(); closeSearch(); navigate('buscar' + (q ? '?q=' + encodeURIComponent(q) : '')); }
      });
      run();
    }
    host.onclick = function (event) {
      if (event.target === host) closeSearch();
      const close = event.target.closest('[data-search-close]');
      if (close) { event.preventDefault(); closeSearch(); }
      const full = event.target.closest('[data-search-full]');
      if (full) { event.preventDefault(); closeSearch(); navigate('buscar' + (input && input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : '')); }
      const suggest = event.target.closest('[data-search-suggest]');
      if (suggest && input) { input.value = suggest.getAttribute('data-search-suggest'); run(); input.focus(); }
      const cam = event.target.closest('#overlayCamBtn');
      if (cam) { event.preventDefault(); showCameraInfo(); }
      const add = event.target.closest('[data-add]');
      if (add) { event.preventDefault(); addToCart(add.getAttribute('data-add'), 1); refreshSearchFavs(); }
      const fav = event.target.closest('[data-fav]');
      if (fav) { event.preventDefault(); toggleFavorite(fav.getAttribute('data-fav')); fav.classList.toggle('is-fav', isFavorite(fav.getAttribute('data-fav'))); }
      const open = event.target.closest('[data-open-product]');
      if (open) { event.preventDefault(); closeSearch(); openProduct(open.getAttribute('data-open-product')); }
    };
  }
  function refreshSearchFavs() {
    $$('#overlaySearchResults [data-fav]').forEach((btn) => {
      const active = isFavorite(btn.getAttribute('data-fav'));
      btn.classList.toggle('is-fav', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
  function closeSearch() {
    const host = $('#searchOverlay');
    if (host) { host.hidden = true; host.innerHTML = ''; }
    state.searchOpen = false;
    document.body.classList.remove('gx-overlay-open');
  }
  function renderSearch() {
    const params = state.route.params || new URLSearchParams();
    const q = params.get('q') || '';
    const category = params.get('cat') || '';
    const sort = params.get('sort') || 'relevance';
    const inStock = params.get('stock') === '1';
    const page = Math.max(1, Number(params.get('page')) || 1);
    const filters = { q, category, brand: '', min: '', max: '', inStock, sort };
    const all = localSearch(q, filters);
    const totalPages = Math.max(1, Math.ceil(all.length / SEARCH_PAGE_SIZE));
    const safePage = clamp(page, 1, totalPages);
    const items = all.slice((safePage - 1) * SEARCH_PAGE_SIZE, safePage * SEARCH_PAGE_SIZE);
    state.search = { page: safePage, items, total: all.length, loading: false, error: null, query: q, filters };
    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><span>Buscar</span></nav><h1>Buscar productos</h1><p>Búsqueda en vivo sobre el catálogo real. Sin resultados inventados ni coincidencias falsas.</p>' +
        '<div class="gx-search-row" style="margin-top:14px;border:1px solid rgba(34,211,238,.3);border-radius:12px;background:rgba(8,17,31,.7)">' + icon('search') + '<label class="sr-only" for="searchPageInput">Buscar</label><input id="searchPageInput" type="search" value="' + attr(q) + '" placeholder="Busca laptop, HP, monitor, SSD…" autocomplete="off"><button type="button" class="gx-icon-btn" id="searchPageCam" aria-label="Buscar con cámara">' + icon('camera') + '</button><button type="button" class="btn btn-primary btn-sm" id="searchPageGo">Buscar</button></div>' +
      '</div>' +
      '<div class="gx-catalog-toolbar"><span class="gx-result-count"><strong>' + all.length + '</strong> resultado(s)' + (q ? ' para “' + esc(q) + '”' : '') + '</span><div class="gx-toolbar-actions"><select class="select" id="searchPageCat" aria-label="Categoría">' + filterOptions(category, state.categories.map((c) => ({ value: c.slug, label: c.name })), 'Todas las categorías') + '</select><select class="select" id="searchPageSort" aria-label="Ordenar">' + filterOptions(sort, [
        { value: 'relevance', label: 'Relevancia' }, { value: 'price-asc', label: 'Menor precio' },
        { value: 'price-desc', label: 'Mayor precio' }, { value: 'name', label: 'Nombre A-Z' },
        { value: 'stock', label: 'Mayor stock' }, { value: 'stock-asc', label: 'Menor stock' }, { value: 'newest', label: 'Novedades' }
      ], 'Relevancia') + '</select><label class="gx-filter-check"><input type="checkbox" id="searchPageStock"' + (inStock ? ' checked' : '') + '> Solo stock</label></div></div>' +
      (items.length ? '<div class="gx-product-grid gx-catalog-grid">' + items.map(productCard).join('') + '</div>' : '<div class="gx-state"><span class="icon-wrap">' + icon('search') + '</span><h3>' + (q ? 'Sin coincidencias' : 'Empieza a buscar') + '</h3><p>' + (q ? 'No encontramos productos reales para “' + esc(q) + '”. Revisa la ortografía o prueba con otra marca o modelo.' : 'Escribe el nombre, marca, modelo o código de un producto.') + '</p><a class="btn btn-primary btn-sm" href="#/catalogo">Ver catálogo completo</a></div>') +
      paginationMarkup(safePage, totalPages) +
      '</div>',
      function afterSearch() {
        const input = $('#searchPageInput');
        const go = () => {
          const value = input ? input.value.trim() : '';
          const paramsNext = new URLSearchParams();
          if (value) paramsNext.set('q', value);
          if (category) paramsNext.set('cat', category);
          if (sort !== 'relevance') paramsNext.set('sort', sort);
          if (inStock) paramsNext.set('stock', '1');
          navigate('buscar' + (paramsNext.toString() ? '?' + paramsNext.toString() : ''));
        };
        if (input) {
          input.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); go(); } });
          input.addEventListener('input', debounce(go, 600));
          input.focus();
        }
        const goBtn = $('#searchPageGo');
        if (goBtn) goBtn.addEventListener('click', go);
        const cam = $('#searchPageCam');
        if (cam) cam.addEventListener('click', showCameraInfo);
        const cat = $('#searchPageCat');
        if (cat) cat.addEventListener('change', function () {
          const next = new URLSearchParams(location.hash.split('?')[1] || '');
          if (cat.value) next.set('cat', cat.value); else next.delete('cat');
          next.delete('page');
          navigate('buscar?' + next.toString());
        });
        const sortSelect = $('#searchPageSort');
        if (sortSelect) sortSelect.addEventListener('change', function () {
          const next = new URLSearchParams(location.hash.split('?')[1] || '');
          if (sortSelect.value !== 'relevance') next.set('sort', sortSelect.value); else next.delete('sort');
          next.delete('page');
          navigate('buscar?' + next.toString());
        });
        const stock = $('#searchPageStock');
        if (stock) stock.addEventListener('change', function () {
          const next = new URLSearchParams(location.hash.split('?')[1] || '');
          if (stock.checked) next.set('stock', '1'); else next.delete('stock');
          next.delete('page');
          navigate('buscar?' + next.toString());
        });
        $$('[data-page]').forEach((btn) => btn.addEventListener('click', function () {
          if (btn.disabled) return;
          const next = new URLSearchParams(location.hash.split('?')[1] || '');
          next.set('page', btn.getAttribute('data-page'));
          navigate('buscar?' + next.toString());
          scrollTop(true);
        }));
      }
    );
  }

  /* ------------------------------------------------------------------ */
  /* Cámara y búsqueda visual                                           */
  /* ------------------------------------------------------------------ */
  const CAMERA_MAX_EDGE = 1280;
  const CAMERA = {
    active: false,
    stream: null,
    image: null,
    devices: [],
    deviceId: null,
    request: 0,
    context: 'store'
  };

  function cameraModalMarkup(context) {
    const isAiri = context === 'airi';
    return '<div class="modal gx-camera-modal" role="dialog" aria-modal="true" aria-labelledby="cameraTitle" aria-describedby="cameraDesc">' +
      '<div class="backdrop is-open" data-close-modal></div>' +
      '<div class="modal-card gx-camera-card">' +
        '<button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar cámara">' + icon('close') + '</button>' +
        '<div class="gx-camera-head"><span class="icon-wrap">' + icon('camera') + '</span><div><span class="eyebrow">' + (isAiri ? 'Cámara de Airi' : 'Búsqueda visual') + '</span><h2 id="cameraTitle">' + (isAiri ? 'Muéstrame el producto' : 'Busca con una foto') + '</h2><p id="cameraDesc">' + (isAiri ? 'Toma una foto y Airi buscará coincidencias en el catálogo real.' : 'Apunta al producto. La foto se usa solo para buscar coincidencias en el catálogo real.') + '</p></div></div>' +
        '<div class="gx-camera-body">' +
          '<div class="gx-camera-stage">' +
            '<div class="gx-camera-placeholder" id="cameraPlaceholder"><span class="gx-camera-spinner"></span><p id="cameraStatus" role="status" aria-live="polite">Solicitando permiso para usar la cámara…</p></div>' +
            '<video id="cameraVideo" playsinline autoplay muted aria-label="Vista en vivo de la cámara" hidden></video>' +
            '<img id="cameraPreview" alt="Vista previa de la foto" hidden>' +
            '<div class="gx-camera-frame" id="cameraFrame" aria-hidden="true" hidden></div>' +
            '<div class="gx-camera-top-actions"><button type="button" id="cameraSwitch" hidden aria-label="Cambiar de cámara">Cambiar cámara</button></div>' +
          '</div>' +
          '<input type="file" id="cameraFile" accept="image/*" hidden aria-label="Elegir una foto del dispositivo">' +
          '<div class="gx-camera-actions" id="cameraActions"></div>' +
          '<div class="gx-camera-results" id="cameraResults" hidden></div>' +
          '<p class="gx-camera-note">La búsqueda visual compara la foto con productos publicados. No identifica números de serie ni confirma compatibilidad: revisa la ficha y el stock antes de comprar.</p>' +
        '</div>' +
      '</div></div>';
  }

  function openVisualSearch(options) {
    const opts = options || {};
    closeSearch();
    closeMenu();
    releaseCamera();
    CAMERA.active = true;
    CAMERA.context = opts.context === 'airi' ? 'airi' : 'store';
    openModal(cameraModalMarkup(CAMERA.context));
    bindCameraControls();
    startCamera(null, true);
  }

  function bindCameraControls() {
    const actions = $('#cameraActions');
    if (actions) actions.addEventListener('click', function (event) {
      if (event.target.closest('#cameraCapture')) { event.preventDefault(); captureCameraPhoto(); return; }
      if (event.target.closest('#cameraConfirm')) { event.preventDefault(); confirmVisualSearch(); return; }
      if (event.target.closest('#cameraRetry')) { event.preventDefault(); retryCamera(); return; }
      if (event.target.closest('#cameraUpload')) { event.preventDefault(); const input = $('#cameraFile'); if (input) input.click(); return; }
      if (event.target.closest('#cameraTextSearch')) { event.preventDefault(); closeModal(); navigate('buscar'); return; }
    });
    const file = $('#cameraFile');
    if (file) file.addEventListener('change', function () { handleCameraFile(file); });
    const switchBtn = $('#cameraSwitch');
    if (switchBtn) switchBtn.addEventListener('click', function (event) {
      event.preventDefault();
      if (!CAMERA.devices.length) return;
      const current = CAMERA.devices.findIndex((d) => d.deviceId === CAMERA.deviceId);
      const next = CAMERA.devices[(current + 1) % CAMERA.devices.length];
      CAMERA.deviceId = next.deviceId || null;
      startCamera(CAMERA.deviceId, true);
    });
    const results = $('#cameraResults');
    if (results) results.addEventListener('click', function (event) {
      const open = event.target.closest('[data-camera-open]');
      if (open) {
        event.preventDefault();
        const code = open.getAttribute('data-camera-open');
        releaseCamera();
        closeModal();
        openProduct(code);
        return;
      }
      const add = event.target.closest('[data-camera-add]');
      if (add) {
        event.preventDefault();
        const code = add.getAttribute('data-camera-add');
        if (addToCart(code, 1)) {
          add.textContent = 'Añadido';
          add.disabled = true;
        }
        return;
      }
      const textSearch = event.target.closest('[data-camera-search]');
      if (textSearch) {
        event.preventDefault();
        closeModal();
        navigate('buscar');
      }
    });
  }

  function setCameraPlaceholder(message, kind) {
    const box = $('#cameraPlaceholder');
    const status = $('#cameraStatus');
    if (!box || !status) return;
    const spinner = box.querySelector('.gx-camera-spinner');
    if (spinner) spinner.hidden = kind !== 'loading';
    let stateIcon = box.querySelector('.gx-camera-state-icon');
    if (kind === 'loading') {
      if (stateIcon) stateIcon.remove();
    } else if (!stateIcon) {
      box.insertAdjacentHTML('afterbegin', '<span class="gx-camera-state-icon" aria-hidden="true">' + icon(kind === 'error' ? 'alert' : 'info') + '</span>');
    }
    status.textContent = message;
  }

  function cameraActionsMarkup(mode) {
    if (mode === 'live') {
      return '<button type="button" class="btn btn-primary" id="cameraCapture" disabled>' + icon('camera', 'icon-sm') + 'Tomar foto</button>' +
        '<button type="button" class="btn btn-soft" id="cameraUpload">' + icon('upload', 'icon-sm') + 'Subir foto</button>' +
        '<button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>';
    }
    if (mode === 'preview') {
      return '<button type="button" class="btn btn-primary" id="cameraConfirm">' + icon('search', 'icon-sm') + 'Buscar coincidencias</button>' +
        '<button type="button" class="btn btn-soft" id="cameraRetry">' + icon('repeat', 'icon-sm') + 'Repetir foto</button>' +
        '<button type="button" class="btn btn-ghost" id="cameraUpload">' + icon('upload', 'icon-sm') + 'Elegir otra</button>';
    }
    if (mode === 'fallback') {
      return '<button type="button" class="btn btn-primary" id="cameraRetry">' + icon('refresh', 'icon-sm') + 'Intentar de nuevo</button>' +
        '<button type="button" class="btn btn-soft" id="cameraUpload">' + icon('upload', 'icon-sm') + 'Subir una foto</button>' +
        '<a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'WhatsApp</a>';
    }
    if (mode === 'busy') {
      return '<button type="button" class="btn btn-soft" disabled>' + icon('refresh', 'icon-sm') + 'Analizando foto…</button>' +
        '<button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>';
    }
    return '<button type="button" class="btn btn-soft" id="cameraRetry">' + icon('repeat', 'icon-sm') + 'Repetir foto</button>' +
      '<button type="button" class="btn btn-primary" id="cameraTextSearch">' + icon('search', 'icon-sm') + 'Buscar por texto</button>' +
      '<a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Consultar</a>';
  }

  function setCameraActions(mode) {
    const actions = $('#cameraActions');
    if (actions) actions.innerHTML = cameraActionsMarkup(mode);
  }

  function stopCameraStream() {
    if (CAMERA.stream) {
      try { CAMERA.stream.getTracks().forEach((track) => track.stop()); } catch (error) { /* el navegador ya liberó el stream */ }
      CAMERA.stream = null;
    }
  }

  async function startCamera(deviceId, allowFallback) {
    if (!CAMERA.active) return;
    const video = $('#cameraVideo');
    const placeholder = $('#cameraPlaceholder');
    const frame = $('#cameraFrame');
    const switchBtn = $('#cameraSwitch');
    const preview = $('#cameraPreview');
    if (!video || !placeholder) return;
    const request = ++CAMERA.request;
    stopCameraStream();
    CAMERA.image = null;
    if (preview) { preview.hidden = true; preview.removeAttribute('src'); }
    video.hidden = true;
    if (frame) frame.hidden = true;
    placeholder.hidden = false;
    placeholder.classList.remove('is-error');
    setCameraPlaceholder('Solicitando permiso para usar la cámara…', 'loading');
    setCameraActions('live');
    if (switchBtn) switchBtn.hidden = true;

    if (!window.isSecureContext) {
      setCameraPlaceholder('Para usar la cámara necesitas abrir la tienda con una conexión segura (HTTPS). Mientras tanto, puedes subir una foto.', 'error');
      setCameraActions('fallback');
      return;
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setCameraPlaceholder('Este navegador no permite abrir la cámara aquí. Puedes subir una foto del producto.', 'error');
      setCameraActions('fallback');
      return;
    }

    let stream = null;
    try {
      const videoConstraints = deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }
        : { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } };
      stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
    } catch (error) {
      if (request !== CAMERA.request || !CAMERA.active) return;
      if (!deviceId && allowFallback && (error && (error.name === 'OverconstrainedError' || error.name === 'TypeError'))) {
        return startCamera(null, false);
      }
      console.warn('[GALAX] Cámara no disponible:', error && error.name);
      const message = cameraErrorMessage(error);
      setCameraPlaceholder(message, 'error');
      setCameraActions('fallback');
      return;
    }
    if (request !== CAMERA.request || !CAMERA.active) {
      try { stream.getTracks().forEach((track) => track.stop()); } catch (error) { /* stream ya liberado */ }
      return;
    }
    CAMERA.stream = stream;
    CAMERA.deviceId = (stream.getVideoTracks()[0] && stream.getVideoTracks()[0].getSettings().deviceId) || deviceId || null;

    if (navigator.mediaDevices.enumerateDevices) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        CAMERA.devices = devices.filter((d) => d.kind === 'videoinput');
        if (switchBtn) switchBtn.hidden = CAMERA.devices.length < 2;
      } catch (error) { /* la lista de cámaras es opcional */ }
    }

    video.srcObject = stream;
    video.hidden = false;
    try {
      await new Promise((resolve) => {
        if (video.readyState >= 1) { resolve(); return; }
        const timer = setTimeout(resolve, 1800);
        video.addEventListener('loadedmetadata', function once() {
          clearTimeout(timer);
          video.removeEventListener('loadedmetadata', once);
          resolve();
        });
      });
      await video.play();
    } catch (error) {
      console.warn('[GALAX] Vista previa de cámara:', error && error.name);
    }
    if (request !== CAMERA.request || !CAMERA.active) { stopCameraStream(); return; }
    placeholder.hidden = true;
    if (frame) frame.hidden = false;
    const capture = $('#cameraCapture');
    if (capture) capture.disabled = !(video.videoWidth && video.videoHeight);
  }

  function cameraErrorMessage(error) {
    const name = error && error.name;
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
      return 'No se concedió permiso para usar la cámara. Habilítalo en los ajustes del navegador o sube una foto del producto.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'No encontramos una cámara disponible en este dispositivo. Puedes subir una foto del producto.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'La cámara está siendo usada por otra aplicación. Ciérrala e intenta de nuevo, o sube una foto.';
    }
    return 'No pudimos abrir la cámara. Puedes intentar de nuevo o subir una foto del producto.';
  }

  function retryCamera() {
    CAMERA.image = null;
    const results = $('#cameraResults');
    if (results) { results.hidden = true; results.innerHTML = ''; }
    startCamera(CAMERA.deviceId, true);
  }

  function captureCameraPhoto() {
    const video = $('#cameraVideo');
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraPlaceholder('La cámara todavía se está iniciando. Espera un momento e intenta de nuevo.', 'info');
      return;
    }
    const scale = Math.min(1, CAMERA_MAX_EDGE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCameraPlaceholder('No pudimos preparar la foto. Intenta de nuevo o sube una imagen.', 'error');
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    showCameraPreview(canvas.toDataURL('image/jpeg', 0.84));
  }

  function handleCameraFile(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    if (!/^image\//i.test(file.type || '')) {
      setCameraPlaceholder('El archivo elegido no es una imagen compatible. Usa JPG, PNG o WEBP.', 'error');
      setCameraActions('fallback');
      input.value = '';
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setCameraPlaceholder('La imagen debe pesar menos de 12 MB. Elige una foto más ligera.', 'error');
      setCameraActions('fallback');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const scale = Math.min(1, CAMERA_MAX_EDGE / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setCameraPlaceholder('No pudimos procesar la imagen. Intenta con otra foto.', 'error');
          setCameraActions('fallback');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        showCameraPreview(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = function () {
        setCameraPlaceholder('No pudimos leer esa imagen. Prueba con JPG, PNG o WEBP.', 'error');
        setCameraActions('fallback');
      };
      img.src = String(reader.result || '');
    };
    reader.onerror = function () {
      setCameraPlaceholder('No pudimos leer el archivo. Intenta de nuevo con otra imagen.', 'error');
      setCameraActions('fallback');
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  function showCameraPreview(dataUrl) {
    stopCameraStream();
    CAMERA.image = dataUrl;
    const video = $('#cameraVideo');
    const preview = $('#cameraPreview');
    const placeholder = $('#cameraPlaceholder');
    const frame = $('#cameraFrame');
    const switchBtn = $('#cameraSwitch');
    const results = $('#cameraResults');
    if (video) { video.hidden = true; video.srcObject = null; }
    if (placeholder) placeholder.hidden = true;
    if (frame) frame.hidden = true;
    if (switchBtn) switchBtn.hidden = true;
    if (preview) { preview.src = dataUrl; preview.hidden = false; }
    if (results) { results.hidden = true; results.innerHTML = ''; }
    setCameraActions('preview');
  }

  async function analyzeImage(image) {
    const cloud = window.GalaxCloud;
    if (!cloud || typeof cloud.configured !== 'function' || !cloud.configured() || typeof cloud.callFunction !== 'function') {
      return { available: false, reason: 'not_configured' };
    }
    const functionName = (CFG.functions && CFG.functions.visualSearch) || 'visual-search';
    try {
      const data = await cloud.callFunction(functionName, { image: String(image || ''), message: '' });
      return {
        available: true,
        reply: String((data && data.reply) || ''),
        products: Array.isArray(data && data.products) ? data.products.filter((code) => typeof code === 'string').slice(0, 6) : [],
        confidence: (data && data.confidence) || 'baja'
      };
    } catch (error) {
      console.warn('[GALAX] Búsqueda visual no disponible:', error && (error.message || error.name));
      return { available: true, error: true, reason: 'service_error' };
    }
  }

  async function confirmVisualSearch() {
    if (!CAMERA.image) return;
    const results = $('#cameraResults');
    if (results) {
      results.hidden = false;
      results.innerHTML = '<div class="gx-camera-result-head"><h3>Analizando la foto…</h3></div><p class="gx-camera-reply">Estamos comparando la imagen con productos publicados del catálogo. Esto puede tardar unos segundos.</p>';
    }
    setCameraActions('busy');
    const outcome = await analyzeImage(CAMERA.image);
    if (!CAMERA.active) return;
    if (!outcome.available) {
      renderCameraUnavailable('El análisis automático de imágenes todavía no está habilitado en la tienda. Tu foto no se envió. Puedes buscar por nombre, marca o modelo, o enviarla al grupo oficial para revisión humana.');
      setCameraActions('results');
      return;
    }
    if (outcome.error) {
      renderCameraUnavailable('No pudimos completar la búsqueda visual en este momento. Intenta de nuevo o consulta por WhatsApp. No mostramos resultados inventados.');
      setCameraActions('results');
      return;
    }
    renderCameraResults(outcome);
    setCameraActions('results');
  }

  function renderCameraUnavailable(message) {
    const results = $('#cameraResults');
    if (!results) return;
    results.hidden = false;
    results.innerHTML = '<div class="gx-camera-result-head"><h3>Sin resultados automáticos</h3><span class="badge">Aviso</span></div>' +
      '<p class="gx-camera-reply">' + esc(message) + '</p>' +
      '<div class="gx-flex gx-wrap"><a class="btn btn-primary btn-sm" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Enviar foto por WhatsApp</a><button type="button" class="btn btn-soft btn-sm" data-camera-search>' + icon('search', 'icon-sm') + 'Buscar por texto</button></div>';
  }

  function renderCameraResults(outcome) {
    const results = $('#cameraResults');
    if (!results) return;
    const products = (outcome.products || []).map((code) => getProduct(code)).filter(Boolean);
    const confidence = outcome.confidence === 'alta' ? 'Coincidencia alta' : outcome.confidence === 'media' ? 'Coincidencia media' : 'Coincidencia aproximada';
    const reply = outcome.reply || (products.length ? 'Estas son las coincidencias más cercanas del catálogo real. Confirma modelo, precio y stock antes de comprar.' : 'No encontramos coincidencias claras en el catálogo publicado.');
    results.hidden = false;
    results.innerHTML = '<div class="gx-camera-result-head"><h3>' + (products.length ? products.length + ' producto(s) encontrado(s)' : 'Sin coincidencias claras') + '</h3><span class="badge badge-cyan">' + esc(confidence) + '</span></div>' +
      '<p class="gx-camera-reply">' + esc(reply) + '</p>' +
      (products.length ? products.map((p) => {
        const stock = stockInfo(p);
        return '<article class="gx-camera-product" data-code="' + attr(p.code) + '">' +
          '<img src="' + attr(productImage(p)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' +
          '<div><h4>' + esc(p.name) + '</h4><div class="gx-sr-meta">' + esc(p.brand || '') + ' · ' + esc(p.code) + ' · <span class="gx-stock ' + stock.cls + '">' + esc(stock.text) + '</span></div><div class="gx-sr-price">' + money(p.price) + '</div></div>' +
          '<div class="gx-camera-product-actions"><button type="button" class="btn btn-primary" data-camera-open="' + attr(p.code) + '">Ver ficha</button>' + (p.available ? '<button type="button" class="btn btn-soft" data-camera-add="' + attr(p.code) + '">Añadir</button>' : '') + '</div>' +
        '</article>';
      }).join('') : '<div class="gx-flex gx-wrap"><a class="btn btn-primary btn-sm" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Enviar foto por WhatsApp</a><button type="button" class="btn btn-soft btn-sm" data-camera-search>' + icon('search', 'icon-sm') + 'Buscar por texto</button></div>');
  }

  function releaseCamera() {
    CAMERA.active = false;
    CAMERA.request++;
    CAMERA.image = null;
    CAMERA.context = 'store';
    stopCameraStream();
    const video = $('#cameraVideo');
    if (video) video.srcObject = null;
    const preview = $('#cameraPreview');
    if (preview) preview.removeAttribute('src');
  }

  function showCameraInfo() {
    openVisualSearch({ context: 'store' });
  }

  /* ------------------------------------------------------------------ */
  /* Modal genérico y ficha de producto                                 */
  /* ------------------------------------------------------------------ */
  function openModal(html) {
    let root = $('#modalRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modalRoot';
      document.body.appendChild(root);
    }
    if (!state.modalOpen) state.lastFocus = document.activeElement;
    root.innerHTML = html;
    state.modalOpen = true;
    document.body.classList.add('gx-modal-open');
    const focusable = root.querySelector('button, [href], input, select, textarea');
    if (focusable) setTimeout(() => focusable.focus(), 30);
  }
  function closeModal() {
    const root = $('#modalRoot');
    releaseCamera();
    if (root) root.innerHTML = '';
    state.modalOpen = false;
    document.body.classList.remove('gx-modal-open');
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') { try { state.lastFocus.focus(); } catch (error) { /* foco anterior ya no existe */ } }
    state.lastFocus = null;
  }
  function trapModalFocus(event) {
    const root = $('#modalRoot');
    if (!root) return;
    const focusables = $$('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter((el) => !el.hidden && el.getClientRects().length > 0);
    if (!focusables.length) { event.preventDefault(); return; }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!root.contains(document.activeElement)) { event.preventDefault(); first.focus(); return; }
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function galleryMarkup(p) {
    const images = p.images || [];
    return '<div class="gx-product-gallery">' +
      '<div class="gx-gallery-main" id="galleryMain"><img src="' + attr(images[0] || imageFallback(p)) + '" alt="' + attr(p.name) + '" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' +
        (p.video ? '<button type="button" class="gx-media-btn gx-video-btn" data-gallery-video style="position:absolute;right:10px;bottom:10px">' + icon('video') + '<span>Ver video</span></button>' : '') + '</div>' +
      '<div class="gx-gallery-thumbs">' + images.map((src, i) => '<button type="button" class="' + (i === 0 ? 'is-active' : '') + '" data-gallery-image="' + i + '" aria-label="Ver imagen ' + (i + 1) + '"><img src="' + attr(src) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'"></button>').join('') +
        (p.video ? '<button type="button" class="gx-video-thumb" data-gallery-video aria-label="Ver video del producto">' + icon('video') + '</button>' : '') +
      '</div>' +
      '<p class="gx-tiny gx-muted" style="margin-top:6px">Fotografía real registrada en el proyecto.</p>' +
    '</div>';
  }

  function openProduct(code, options) {
    const p = getProduct(code);
    if (!p) { toast('Producto no encontrado en el catálogo.', 'error'); return; }
    const stock = stockInfo(p);
    try {
      document.title = p.name + ' — GALAX PC REPAIR';
      const md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', (p.description || p.specText || p.name) + ' · ' + money(p.price) + ' · Stock: ' + String(p.stock == null ? '—' : p.stock) + ' · GALAX PC REPAIR');
      const ogt = document.querySelector('meta[property="og:title"]');
      if (ogt) ogt.setAttribute('content', p.name + ' — GALAX PC REPAIR');
      const ogd = document.querySelector('meta[property="og:description"]');
      if (ogd) ogd.setAttribute('content', (p.description || p.specText || p.name) + ' · ' + money(p.price));
    } catch (e) {}
    const specs = p.specList && p.specList.length ? p.specList : [];
    const active = isFavorite(p.code);
    const compare = p.compareAt ? '<del>' + money(p.compareAt) + '</del>' + (p.price != null && p.compareAt > p.price ? '<span class="badge badge-red">-' + Math.round((1 - p.price / p.compareAt) * 100) + '%</span>' : '') : '';
    const maxQty = Math.max(1, Math.min(p.stock, MAX_QTY));
    openModal('<div class="modal gx-product-modal" role="dialog" aria-modal="true" aria-labelledby="productTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar ficha">' + icon('close') + '</button>' +
      '<div class="gx-product-layout">' + galleryMarkup(p) +
        '<div class="gx-product-info"><span class="gx-brand-line">' + esc(p.brand || 'GALAX') + ' · ' + esc(p.categoryName || categoryName(p.category)) + ' · ' + esc(p.code) + '</span><h2 id="productTitle">' + esc(p.name) + '</h2><p class="gx-product-desc">' + esc(p.description || p.specText || '') + '</p>' +
          '<div class="gx-product-price-row"><div class="price"><small>Precio</small><strong>' + money(p.price) + '</strong>' + compare + '</div><span class="gx-stock ' + stock.cls + '">' + esc(stock.raw) + '</span></div>' +
          '<div class="gx-spec-table">' + (specs.length ? specs.map((s) => '<div class="gx-spec-row"><span>' + esc(s.label) + '</span><strong>' + esc(s.value) + '</strong></div>').join('') : '<div class="gx-spec-row"><span>Especificaciones</span><strong>Consulta con el equipo</strong></div>') + '</div>' +
          '<div class="gx-product-buy"><div class="qty" aria-label="Cantidad"><button type="button" data-qty="-1" aria-label="Menos">' + icon('minus', 'icon-sm') + '</button><span id="productQty">1</span><button type="button" data-qty="1" aria-label="Más">' + icon('plus', 'icon-sm') + '</button></div><button type="button" class="btn btn-primary" data-modal-add="' + attr(p.code) + '">' + icon('cart', 'icon-sm') + 'Añadir al carrito</button><button type="button" class="btn btn-violet" data-modal-buy="' + attr(p.code) + '">Comprar ahora</button></div>' +
          '<div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-ghost btn-sm ' + (active ? 'is-fav' : '') + '" data-fav="' + attr(p.code) + '" aria-pressed="' + active + '">' + icon('heart', 'icon-sm') + '<span>' + (active ? 'En favoritos' : 'Guardar en favoritos') + '</span></button></div>' +
          '<p class="gx-product-note">Stock registrado: ' + (p.stock == null ? 0 : p.stock) + ' unidades. El pedido se valida contra el inventario antes de confirmarse. Envío a domicilio desde S/ ' + HOME_MIN + ' de compra.</p>' +
          (options && options.fromSearch ? '<p class="gx-tiny gx-muted">Resultado de búsqueda del catálogo real.</p>' : '') +
        '</div>' +
      '</div></div></div>');
    const qtyEl = $('#productQty');
    const setQty = (value) => { if (qtyEl) qtyEl.textContent = String(clamp(value, 1, maxQty)); };
    $$('[data-qty]').forEach((btn) => btn.addEventListener('click', function () {
      setQty(Number(qtyEl.textContent) + Number(btn.getAttribute('data-qty')));
    }));
    $$('[data-gallery-image]').forEach((btn) => btn.addEventListener('click', function () {
      const index = Number(btn.getAttribute('data-gallery-image')) || 0;
      const main = $('#galleryMain');
      if (main && p.images[index]) {
        main.innerHTML = '<img src="' + attr(p.images[index]) + '" alt="' + attr(p.name) + '" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' + (p.video ? '<button type="button" class="gx-media-btn gx-video-btn" data-gallery-video style="position:absolute;right:10px;bottom:10px">' + icon('video') + '<span>Ver video</span></button>' : '');
        bindGalleryVideo();
      }
      $$('[data-gallery-image]').forEach((b) => b.classList.toggle('is-active', b === btn));
    }));
    function bindGalleryVideo() {
      $$('[data-gallery-video]').forEach((btn) => btn.addEventListener('click', function (event) {
        event.preventDefault();
        const main = $('#galleryMain');
        if (main) main.innerHTML = '<video src="' + attr(p.video) + '" controls playsinline autoplay preload="metadata"></video>';
      }));
    }
    bindGalleryVideo();
    const addBtn = $('[data-modal-add]');
    if (addBtn) addBtn.addEventListener('click', function () {
      if (addToCart(p.code, Number(qtyEl.textContent))) { closeModal(); }
    });
    const buyBtn = $('[data-modal-buy]');
    if (buyBtn) buyBtn.addEventListener('click', function () {
      if (addToCart(p.code, Number(qtyEl.textContent))) { closeModal(); navigate('checkout'); }
    });
    $$('[data-fav]', $('#modalRoot')).forEach((btn) => btn.addEventListener('click', function () {
      toggleFavorite(p.code);
      const on = isFavorite(p.code);
      btn.classList.toggle('is-fav', on);
      btn.setAttribute('aria-pressed', String(on));
      const label = btn.querySelector('span');
      if (label) label.textContent = on ? 'En favoritos' : 'Guardar en favoritos';
    }));
  }

  /* ------------------------------------------------------------------ */
  /* Carrito                                                            */
  /* ------------------------------------------------------------------ */
  function cartSavings() {
    return cartLines().reduce((n, line) => {
      const diff = line.product.compareAt ? (line.product.compareAt - line.product.price) : 0;
      return n + (diff > 0 ? diff * line.qty : 0);
    }, 0);
  }
  function cartLineMarkup(line) {
    const p = line.product;
    const max = Math.max(1, Math.min(p.stock, MAX_QTY));
    return '<div class="gx-cart-line" data-code="' + attr(p.code) + '">' +
      '<img src="' + attr(productImage(p)) + '" alt="' + attr(p.name) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + attr(imageFallback(p)) + '\'">' +
      '<div><h3><button type="button" data-open-product="' + attr(p.code) + '">' + esc(p.name) + '</button></h3><div class="gx-cart-meta">' + esc(p.brand || '') + ' · ' + esc(p.code) + ' · ' + esc(stockInfo(p).raw) + '</div>' +
        '<div class="gx-cart-controls"><div class="qty"><button type="button" data-cart-qty="-1" aria-label="Menos">' + icon('minus', 'icon-sm') + '</button><span>' + line.qty + '</span><button type="button" data-cart-qty="1" aria-label="Más"' + (line.qty >= max ? ' disabled' : '') + '>' + icon('plus', 'icon-sm') + '</button></div><button type="button" class="gx-cart-remove" data-cart-remove aria-label="Quitar del carrito">' + icon('trash', 'icon-sm') + ' Quitar</button></div></div>' +
      '<div class="gx-cart-price">' + money(line.subtotal) + '<small>' + money(p.price) + ' c/u</small></div></div>';
  }
  function summaryMarkup(totals, options) {
    const opts = options || {};
    const savings = cartSavings();
    return '<aside class="gx-summary-card"><h2>Resumen del pedido</h2><div class="gx-summary-list">' +
      '<div class="gx-summary-line"><span>Subtotal (' + cartCount() + ' artículo(s))</span><strong>' + money(totals.subtotal) + '</strong></div>' +
      (savings > 0 ? '<div class="gx-summary-line"><span>Ahorro referencial</span><strong class="gx-green">− ' + money(savings) + '</strong></div>' : '') +
      '<div class="gx-summary-line"><span>Descuento aplicado</span><strong>' + money(0) + '</strong></div>' +
      '<div class="gx-summary-line"><span>Envío</span><strong>' + (totals.shipping == null ? 'Por cotizar' : totals.shipping === 0 ? 'Gratis / recojo' : money(totals.shipping)) + '</strong></div>' +
      '<div class="gx-summary-line total"><span>Total</span><strong>' + (totals.total == null ? 'Por cotizar' : money(totals.total)) + '</strong></div></div>' +
      (opts.shippingChoice === 'lima' ? '<div class="gx-min-progress ' + (totals.meetsMinimum ? 'is-ok' : '') + '"><div class="gx-min-progress-head"><span>' + (totals.meetsMinimum ? 'Pedido mínimo cumplido' : 'Pedido mínimo para envío a domicilio') + '</span><strong>' + money(Math.min(totals.subtotal, HOME_MIN)) + ' / ' + money(HOME_MIN) + '</strong></div><div class="gx-min-progress-bar"><span style="width:' + Math.min(100, Math.round((totals.subtotal / HOME_MIN) * 100)) + '%"></span></div><p class="gx-min-note ' + (totals.meetsMinimum ? 'is-ok' : '') + '">' + (totals.meetsMinimum ? icon('check', 'icon-sm') + ' Compra mínima para envío a domicilio cumplida.' : icon('info', 'icon-sm') + ' Te faltan ' + money(Math.max(0, HOME_MIN - totals.subtotal)) + ' para el envío a domicilio.') + '</p></div>' : '') +
      (opts.shippingChoice === 'pickup' ? '<p class="gx-min-note is-ok">' + icon('check', 'icon-sm') + ' Recojo coordinado sin costo de envío. No aplica mínimo de compra.</p>' : '') +
      (opts.shippingChoice === 'provincia' ? '<p class="gx-min-note">' + icon('info', 'icon-sm') + ' Envío a provincia: el costo se cotiza según destino y courier. Coordina por WhatsApp.</p>' : '') +
      '<div class="gx-summary-actions">' + (opts.actions || '') + '</div>' +
      '<p class="gx-tiny gx-muted" style="margin-top:10px">Precios en soles (PEN). El stock y el precio se validan antes de confirmar. No se solicita número de tarjeta ni CVV por chat.</p></aside>';
  }

  function renderCart() {
    const lines = cartLines();
    const totals = cartTotals();
    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><span>Carrito</span></nav><h1>Carrito de compras</h1><p>Revisa cantidades y stock antes de continuar. Los productos agotados no se agregan.</p></div>' +
        (lines.length ? '<div class="gx-cart-layout"><div><div class="gx-cart-lines"><div class="gx-cart-lines-head"><h2>' + cartCount() + ' artículo(s)</h2><button type="button" class="btn btn-danger btn-sm" data-cart-clear>' + icon('trash', 'icon-sm') + 'Vaciar carrito</button></div>' + lines.map(cartLineMarkup).join('') + '</div>' +
          '<div class="gx-flex gx-wrap gx-mt"><a class="btn btn-ghost btn-sm" href="#/catalogo">' + icon('arrowLeft', 'icon-sm') + 'Seguir comprando</a><a class="btn btn-soft btn-sm" href="#/favoritos">' + icon('heart', 'icon-sm') + 'Ver favoritos</a></div></div>' +
          summaryMarkup(totals, { shippingChoice: state.shipping, actions: '<a class="btn btn-primary btn-block" href="#/checkout">' + icon('lock', 'icon-sm') + 'Continuar al checkout</a><a class="btn btn-ghost btn-block" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Consultar por WhatsApp</a>' }) + '</div>'
          : '<div class="gx-state"><span class="icon-wrap">' + icon('cart') + '</span><h3>Tu carrito está vacío</h3><p>Explora el catálogo real y agrega productos con stock disponible. Puedes guardar favoritos para revisarlos después.</p><div class="gx-flex gx-wrap gx-center"><a class="btn btn-primary" href="#/catalogo">Explorar catálogo</a><a class="btn btn-ghost" href="#/favoritos">Ver favoritos</a></div></div>') +
      '</div>',
      function afterCart() {
        $$('[data-cart-qty]').forEach((btn) => btn.addEventListener('click', function () {
          const line = btn.closest('[data-code]');
          const code = line && line.getAttribute('data-code');
          const item = state.cart.find((x) => x.code === code);
          if (code && item) setCartQty(code, item.qty + Number(btn.getAttribute('data-cart-qty')));
        }));
        $$('[data-cart-remove]').forEach((btn) => btn.addEventListener('click', function () {
          const line = btn.closest('[data-code]');
          if (line) removeFromCart(line.getAttribute('data-code'));
        }));
        $$('[data-cart-clear]').forEach((btn) => btn.addEventListener('click', function () {
          if (!state.cart.length) return;
          openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="clearTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar">' + icon('close') + '</button><h2 id="clearTitle">¿Vaciar el carrito?</h2><p>Se quitarán todos los productos del carrito. Esta acción no borra tus favoritos, pedidos ni tu cuenta.</p><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-danger" id="confirmClearCart">Sí, vaciar carrito</button><button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button></div></div></div>');
          const confirm = $('#confirmClearCart');
          if (confirm) confirm.addEventListener('click', function () { clearCart(); closeModal(); toast('Carrito vaciado.', 'info'); renderRoute(); });
        }));
      }
    );
  }

  /* ------------------------------------------------------------------ */
  /* Checkout                                                           */
  /* ------------------------------------------------------------------ */
  function paymentOptions() {
    return [
      { id: 'yape', name: 'Yape', desc: 'Pago móvil. El pedido queda pendiente hasta confirmar la transferencia.', disabled: false },
      { id: 'plin', name: 'Plin', desc: 'Pago móvil. El pedido queda pendiente hasta confirmar la transferencia.', disabled: false },
      { id: 'transferencia', name: 'Transferencia bancaria', desc: 'Se comparten los datos por el canal oficial. Sin confirmación automática.', disabled: false }
    ];
  }
  function shippingOptions() {
    return [
      { id: 'lima', name: 'Envío a domicilio en Lima', desc: 'Costo de envío: ' + money(SHIPPING_LIMA) + '. Compra mínima: S/ ' + HOME_MIN + '.', cost: SHIPPING_LIMA },
      { id: 'pickup', name: 'Recojo coordinado', desc: 'Sin costo de envío. Se coordina el punto y horario por el canal oficial.', cost: 0 },
      { id: 'provincia', name: 'Envío a provincia', desc: 'Se cotiza según destino y courier. No se cobra un monto inventado.', cost: null }
    ];
  }
  function checkoutTotals() {
    const subtotal = cartSubtotal();
    const option = shippingOptions().find((s) => s.id === state.shipping) || shippingOptions()[0];
    const shipping = option.cost;
    return { subtotal, shipping, total: shipping == null ? null : subtotal + shipping, minimum: HOME_MIN, meetsMinimum: subtotal >= HOME_MIN, option };
  }
  function renderCheckout() {
    const lines = cartLines();
    if (!lines.length) {
      renderView('<div class="container"><div class="gx-state"><span class="icon-wrap">' + icon('cart') + '</span><h3>No hay productos para pagar</h3><p>Agrega productos al carrito antes de finalizar la compra.</p><a class="btn btn-primary" href="#/catalogo">Ir al catálogo</a></div></div>');
      return;
    }
    const totals = checkoutTotals();
    const b = brand();
    const user = state.user;
    const meta = user && user.user_metadata ? user.user_metadata : {};
    const name = meta.nombre_completo || meta.name || '';
    const phone = meta.telefono || '';
    const methods = paymentOptions();
    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><a href="#/carrito">Carrito</a><span>/</span><span>Checkout</span></nav><h1>Finalizar compra</h1><p>Completa tus datos. El pedido queda <strong>pendiente de confirmación</strong> hasta validar stock y pago. No se marca como pagado sin confirmación real del proveedor.</p></div>' +
        '<div class="gx-steps" aria-label="Pasos del checkout"><span class="is-active"><b>1</b> Datos y entrega</span><span><b>2</b> Método de pago</span><span><b>3</b> Confirmación</span></div>' +
        '<div class="gx-checkout-grid"><form class="gx-checkout-panel" id="checkoutForm" novalidate>' +
          '<h2>Datos de contacto</h2><div class="gx-form-grid">' +
            '<div class="field"><label for="coName">Nombre completo *</label><input class="input" id="coName" name="name" required value="' + attr(name) + '" autocomplete="name"></div>' +
            '<div class="field"><label for="coEmail">Correo *</label><input class="input" id="coEmail" name="email" type="email" required value="' + attr(user ? user.email || '' : '') + '" autocomplete="email"></div>' +
            '<div class="field"><label for="coPhone">Teléfono / WhatsApp *</label><input class="input" id="coPhone" name="phone" required value="' + attr(phone) + '" inputmode="tel" autocomplete="tel" placeholder="+51 9..."></div>' +
            '<div class="field"><label for="coDoc">DNI / RUC (opcional)</label><input class="input" id="coDoc" name="doc" inputmode="numeric" autocomplete="off"></div>' +
          '</div>' +
          '<h2 class="gx-mt-lg">Entrega</h2><div class="gx-radio-list">' + shippingOptions().map((s) => '<label class="gx-radio-card"><input type="radio" name="shipping" value="' + attr(s.id) + '"' + (state.shipping === s.id ? ' checked' : '') + '><div><strong>' + esc(s.name) + '</strong><small>' + esc(s.desc) + '</small></div><span class="badge ' + (s.cost == null ? 'badge-amber' : 'badge-cyan') + '">' + (s.cost == null ? 'Por cotizar' : s.cost === 0 ? 'Gratis' : money(s.cost)) + '</span></label>').join('') + '</div>' +
          '<div class="gx-form-grid gx-mt"><div class="field gx-span-2"><label for="coAddress">Dirección de entrega</label><input class="input" id="coAddress" name="address" autocomplete="street-address" placeholder="Calle, número, referencia"></div><div class="field"><label for="coCity">Ciudad / distrito</label><input class="input" id="coCity" name="city" autocomplete="address-level2" placeholder="Lima, ..."></div><div class="field"><label for="coNotes">Nota para el pedido</label><input class="input" id="coNotes" name="notes" placeholder="Horario, referencia, etc."></div></div>' +
          '<h2 class="gx-mt-lg">Método de pago</h2><div class="gx-radio-list">' + methods.map((m, i) => '<label class="gx-radio-card ' + (m.disabled ? 'is-disabled' : '') + '"><input type="radio" name="payment" value="' + attr(m.id) + '"' + (m.disabled ? ' disabled' : i === 0 ? ' checked' : '') + '><div><strong>' + esc(m.name) + '</strong><small>' + esc(m.desc) + '</small></div>' + (m.disabled ? '<span class="badge badge-red">No disponible</span>' : '') + '</label>').join('') + '</div>' +
          '<p class="gx-tiny gx-muted" style="margin-top:8px">No se almacenan números de tarjeta ni CVV. Con Yape, Plin o transferencia, el pedido queda pendiente hasta que el equipo confirme el abono. El pago con tarjeta estará disponible próximamente.</p>' +
          '<div class="field" style="margin-top:12px"><label for="coVoucher">Comprobante Yape / Plin / transferencia (opcional)</label><input class="input" id="coVoucher" name="voucher" type="file" accept="image/*,application/pdf"><span class="gx-tiny gx-muted">Foto o PDF de tu pago. Si no lo adjuntas aquí, envíalo por WhatsApp al confirmar.</span></div>' +
          '<label class="gx-filter-check" style="margin-top:12px"><input type="checkbox" id="coTerms" required> Acepto los <a href="#/terminos" target="_blank">términos</a>, la <a href="#/privacidad" target="_blank">política de privacidad</a> y el tratamiento de mis datos para gestionar el pedido. *</label>' +
          '<div class="gx-form-message" id="checkoutMessage" role="alert" hidden></div>' +
          '<div class="gx-flex gx-wrap gx-mt"><button type="submit" class="btn btn-primary btn-lg" id="checkoutSubmit">' + icon('lock', 'icon-sm') + 'Registrar pedido</button><a class="btn btn-ghost" href="#/carrito">Volver al carrito</a></div>' +
          '<p class="gx-tiny gx-muted" style="margin-top:10px">' + (state.cloudConfigured ? 'Tu pedido quedó registrado y pendiente de confirmación. El pago no se marca como realizado hasta que el equipo lo confirme.' : 'Tu solicitud quedó registrada en este dispositivo como pendiente. Envíala por WhatsApp para que el equipo valide stock y coordine el pago. No se simula una confirmación de pago.') + '</p>' +
        '</form>' +
        summaryMarkup(totals, { shippingChoice: state.shipping, actions: '<button type="button" class="btn btn-soft btn-block" data-refresh-summary>' + icon('refresh', 'icon-sm') + 'Actualizar resumen</button>' }) + '</div></div>',
      function afterCheckout() {
        $$('input[name="shipping"]').forEach((input) => input.addEventListener('change', function () {
          state.shipping = input.value;
          renderRoute();
        }));
        const form = $('#checkoutForm');
        if (form) form.addEventListener('submit', function (event) {
          event.preventDefault();
          submitCheckout(form);
        });
        $$('[data-refresh-summary]').forEach((btn) => btn.addEventListener('click', renderRoute));
      }
    );
  }

  function formMessage(text, type) {
    const box = $('#checkoutMessage');
    if (!box) return;
    box.hidden = false;
    box.className = 'gx-form-message ' + (type === 'ok' ? 'is-ok' : 'is-error');
    box.innerHTML = (type === 'ok' ? icon('checkCircle', 'icon-sm') : icon('alert', 'icon-sm')) + ' ' + esc(text);
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function submitCheckout(form) {
    if (state.busy) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const address = String(data.get('address') || '').trim();
    const city = String(data.get('city') || '').trim();
    let notes = String(data.get('notes') || '').trim();
    const payment = String(data.get('payment') || '');
    const shipping = state.shipping;
    const terms = $('#coTerms');
    const lines = cartLines();
    if (!lines.length) { formMessage('El carrito está vacío.', 'error'); return; }
    if (name.length < 3) { formMessage('Escribe tu nombre completo.', 'error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { formMessage('Escribe un correo válido.', 'error'); return; }
    if (phone.replace(/\D/g, '').length < 6) { formMessage('Escribe un teléfono de contacto válido.', 'error'); return; }
    if (shipping === 'lima' && !address) { formMessage('La dirección es obligatoria para envío a domicilio.', 'error'); return; }
    if (shipping === 'lima' && cartSubtotal() < HOME_MIN) { formMessage('El envío a domicilio requiere una compra mínima de S/ ' + HOME_MIN + '. Agrega más productos o elige recojo coordinado.', 'error'); return; }
    if (shipping === 'provincia') { formMessage('Para envío a provincia, coordina la cotización por el grupo oficial de WhatsApp. No cobramos un envío sin cotizar.', 'error'); return; }
    if (!terms || !terms.checked) { formMessage('Debes aceptar los términos y la política de privacidad.', 'error'); return; }
    const method = paymentOptions().find((m) => m.id === payment);
    if (!method || method.disabled) { formMessage('Ese método de pago no está habilitado. Elige otro.', 'error'); return; }
    const invalidStock = lines.find((line) => line.qty > line.product.stock);
    if (invalidStock) { formMessage('El stock de ' + invalidStock.product.code + ' cambió. Ajusta la cantidad antes de continuar.', 'error'); return; }
    const totals = checkoutTotals();
    const customer = { name, email, phone, address: [address, city].filter(Boolean).join(', '), doc: String(data.get('doc') || '').trim() };
    state.busy = true;
    const submit = $('#checkoutSubmit');
    if (submit) { submit.disabled = true; submit.innerHTML = icon('refresh', 'icon-sm') + 'Registrando…'; }
    try {
      const voucherFile = form.querySelector('input[name="voucher"]')?.files?.[0];
      if (voucherFile) {
        if (state.cloudConfigured && CLOUD && CLOUD.configured() && CLOUD.uploadVoucher) {
          try {
            const vurl = await CLOUD.uploadVoucher(voucherFile);
            notes = [notes, 'Comprobante: ' + vurl].filter(Boolean).join(' ');
          } catch (e) {
            notes = [notes, 'Comprobante: el cliente lo enviará por WhatsApp (archivo: ' + voucherFile.name + ')'].filter(Boolean).join(' ');
          }
        } else {
          notes = [notes, 'Comprobante: el cliente lo enviará por WhatsApp (archivo: ' + voucherFile.name + ')'].filter(Boolean).join(' ');
        }
      }
      let order;
      if (state.cloudConfigured && CLOUD && CLOUD.configured()) {
        const paymentMethod = { yape: 'yape', plin: 'plin', transferencia: 'transfer', tarjeta: 'card' }[payment] || payment;
        const payload = await CLOUD.createOrder({
          items: lines.map((line) => ({ code: line.product.code, qty: line.qty })),
          customer: { ...customer, document: customer.doc || customer.document || '' },
          shipping: { method: shipping, cost: totals.shipping, address: customer.address, city: city },
          payment: { method: paymentMethod },
          notes
        });
        order = normalizeCloudOrder(payload, { customer, lines, totals, payment, shipping, notes });
        toast('Pedido registrado. Queda pendiente de confirmación.', 'success');
      } else {
        order = createLocalOrder({ customer, lines, totals, payment, shipping, notes });
        toast('Solicitud registrada en este dispositivo. Debe coordinarse por WhatsApp.', 'info');
      }
      state.lastOrder = order;
      state.cart = [];
      saveCart();
      renderOrderSuccess(order);
    } catch (error) {
      console.error('[GALAX] Checkout:', error);
      formMessage('No se pudo registrar el pedido. No se realizó ningún cobro. Intenta otra vez o coordina por WhatsApp.', 'error');
    } finally {
      state.busy = false;
      if (submit) { submit.disabled = false; submit.innerHTML = icon('lock', 'icon-sm') + 'Registrar pedido'; }
    }
  }

  function normalizeCloudOrder(payload, context) {
    const row = payload && payload.order ? payload.order : payload || {};
    const code = row.code || row.order_code || ('PED-' + Date.now().toString(36).toUpperCase());
    return {
      code,
      source: 'cloud',
      status: row.status || 'pending',
      date: row.created_at || new Date().toISOString(),
      payment: context.payment,
      shipping: context.shipping,
      shippingCost: context.totals.shipping,
      subtotal: context.totals.subtotal,
      total: context.totals.total,
      customer: context.customer,
      notes: context.notes,
      items: context.lines.map((line) => ({ code: line.product.code, name: line.product.name, qty: line.qty, price: line.product.price, subtotal: line.subtotal }))
    };
  }
  function createLocalOrder(context) {
    const stamp = new Date();
    const code = 'SOL-' + stamp.getFullYear() + String(stamp.getMonth() + 1).padStart(2, '0') + String(stamp.getDate()).padStart(2, '0') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const order = {
      code,
      source: 'local',
      status: 'solicitud-local',
      date: stamp.toISOString(),
      payment: context.payment,
      shipping: context.shipping,
      shippingCost: context.totals.shipping,
      subtotal: context.totals.subtotal,
      total: context.totals.total,
      customer: context.customer,
      notes: context.notes,
      items: context.lines.map((line) => ({ code: line.product.code, name: line.product.name, qty: line.qty, price: line.product.price, subtotal: line.subtotal }))
    };
    state.localOrders.unshift(order);
    writeJSON(LS.localOrders, state.localOrders.slice(0, 60));
    return order;
  }

  function statusLabel(status) {
    const map = {
      'solicitud-local': 'Solicitud local pendiente', pending: 'Pendiente de confirmación',
      confirmed: 'Confirmado', preparing: 'En preparación', shipped: 'Enviado',
      delivered: 'Entregado', paid: 'Pagado (confirmado por el proveedor)', cancelled: 'Cancelado',
      refunded: 'Reembolsado', failed: 'Pago fallido'
    };
    return map[status] || status || 'Pendiente';
  }
  function statusClass(status) {
    if (['paid', 'delivered', 'confirmed'].includes(status)) return 'badge-green';
    if (['cancelled', 'failed', 'refunded'].includes(status)) return 'badge-red';
    if (['shipped', 'preparing'].includes(status)) return 'badge-cyan';
    return 'badge-amber';
  }

  function orderSummaryText(order) {
    const lines = (order.items || []).map((it) => '• ' + it.qty + '× ' + it.name + ' — ' + money(it.subtotal || it.price * it.qty)).join('\n');
    return 'Solicitud ' + order.code + '\nCliente: ' + (order.customer && order.customer.name || '') + '\nTeléfono: ' + (order.customer && order.customer.phone || '') + '\n' + (order.customer && order.customer.address ? 'Entrega: ' + order.customer.address + '\n' : '') + '\n' + lines + '\n\nSubtotal: ' + money(order.subtotal) + '\nEnvío: ' + (order.shippingCost == null ? 'Por cotizar' : money(order.shippingCost)) + '\nTotal: ' + (order.total == null ? 'Por cotizar' : money(order.total)) + '\nPago: ' + order.payment + '\n\nQueda pendiente de confirmación de stock y pago.';
  }

  function renderOrderSuccess(order) {
    const isLocal = order.source === 'local';
    renderView(
      '<div class="container"><div class="gx-order-success"><div class="gx-success-icon">' + icon('checkCircle') + '</div><span class="eyebrow">' + (isLocal ? 'Solicitud registrada' : 'Pedido registrado') + '</span><h1>' + esc(order.code) + '</h1><p>' + (isLocal ? 'Tu solicitud quedó guardada en este dispositivo. <strong>No es un pedido confirmado ni un pago realizado</strong>: envíala por el grupo oficial para que el equipo valide stock y coordine el pago.' : 'El pedido quedó registrado y pendiente de confirmación. El pago no se marca como realizado hasta que el equipo lo confirme.') + '</p>' +
        '<div class="gx-summary-list"><div class="gx-summary-line"><span>Estado</span><strong><span class="badge ' + statusClass(order.status) + '">' + esc(statusLabel(order.status)) + '</span></strong></div><div class="gx-summary-line"><span>Método de pago</span><strong>' + esc(order.payment) + '</strong></div><div class="gx-summary-line"><span>Entrega</span><strong>' + esc(order.shipping === 'pickup' ? 'Recojo coordinado' : order.shipping === 'lima' ? 'Domicilio Lima' : 'Provincia / cotizar') + '</strong></div><div class="gx-summary-line"><span>Total</span><strong>' + (order.total == null ? 'Por cotizar' : money(order.total)) + '</strong></div></div>' +
        '<div class="gx-flex gx-wrap gx-center gx-mt"><button type="button" class="btn btn-primary" data-download-receipt="' + attr(order.code) + '">' + icon('download', 'icon-sm') + 'Descargar recibo PDF</button><button type="button" class="btn btn-soft" data-copy-order="' + attr(order.code) + '">' + icon('copy', 'icon-sm') + 'Copiar resumen</button><a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Abrir grupo oficial</a></div>' +
        '<p class="gx-tiny gx-muted gx-mt">El recibo PDF es un comprobante comercial interno con los datos reales del pedido. No es una factura electrónica SUNAT. ' + (isLocal ? 'La solicitud local no constituye una venta confirmada.' : '') + '</p>' +
        '<div class="gx-flex gx-wrap gx-center gx-mt"><a class="btn btn-ghost btn-sm" href="#/catalogo">Seguir comprando</a><a class="btn btn-ghost btn-sm" href="#/pedidos">Ver mis pedidos</a></div></div></div>',
      function afterSuccess() {
        $$('[data-download-receipt]').forEach((btn) => btn.addEventListener('click', function () { downloadReceipt(btn.getAttribute('data-download-receipt')); }));
        $$('[data-copy-order]').forEach((btn) => btn.addEventListener('click', async function () {
          const target = findOrder(btn.getAttribute('data-copy-order'));
          if (!target) return;
          const ok = await copyText(orderSummaryText(target));
          toast(ok ? 'Resumen copiado. Pégalo en el grupo oficial.' : 'No se pudo copiar automáticamente.', ok ? 'success' : 'error');
        }));
      }
    );
    scrollTop(true);
  }

  /* ------------------------------------------------------------------ */
  /* Favoritos                                                          */
  /* ------------------------------------------------------------------ */
  function renderFavorites() {
    const items = state.favorites.map(getProduct).filter(Boolean);
    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><span>Favoritos</span></nav><div class="gx-between gx-wrap"><div><h1>Favoritos</h1><p>' + (isLoggedIn() ? 'Guardados en tu cuenta y en este dispositivo.' : 'Guardados en este dispositivo. Inicia sesión para acceder a ellos desde tu cuenta.') + '</p></div>' + (items.length ? '<button type="button" class="btn btn-danger btn-sm" data-fav-clear>' + icon('trash', 'icon-sm') + 'Vaciar favoritos</button>' : '') + '</div></div>' +
        (items.length ? '<div class="gx-product-grid">' + items.map(productCard).join('') + '</div>' : '<div class="gx-state"><span class="icon-wrap">' + icon('heart') + '</span><h3>Todavía no tienes favoritos</h3><p>Usa el corazón de cualquier producto para guardarlo aquí. El corazón se marca en rojo y se conserva en este dispositivo.</p><a class="btn btn-primary" href="#/catalogo">Explorar catálogo</a></div>') +
      '</div>',
      function afterFavs() {
        $$('[data-fav-clear]').forEach((btn) => btn.addEventListener('click', function () {
          state.favorites = [];
          saveFavorites();
          renderRoute();
          toast('Favoritos vaciados.', 'info');
        }));
      }
    );
  }

  /* ------------------------------------------------------------------ */
  /* Pedidos                                                            */
  /* ------------------------------------------------------------------ */
  function findOrder(code) {
    return (state.localOrders || []).find((o) => o.code === code)
      || (state.cloudOrders || []).find((o) => o.code === code)
      || (state.lastOrder && state.lastOrder.code === code ? state.lastOrder : null);
  }
  function orderCard(order) {
    const items = (order.items || []).slice(0, 4);
    return '<article class="gx-order-card"><div class="gx-order-head"><div><span class="gx-order-code">' + esc(order.code) + '</span><h3>' + esc(statusLabel(order.status)) + '</h3><span class="gx-order-date">' + dateLong(order.date) + '</span></div><span class="badge ' + statusClass(order.status) + '">' + (order.source === 'local' ? 'Local' : 'Nube') + '</span></div>' +
      '<div class="gx-order-items">' + items.map((it) => '<div class="gx-order-item"><span>' + it.qty + '× ' + esc(it.name) + '</span><strong>' + money(it.subtotal || it.price * it.qty) + '</strong></div>').join('') + ((order.items || []).length > 4 ? '<div class="gx-order-item"><span>+' + ((order.items || []).length - 4) + ' más</span><span></span></div>' : '') + '</div>' +
      '<div class="gx-order-foot"><div><span class="gx-tiny gx-muted">Total</span><div class="gx-order-total">' + (order.total == null ? 'Por cotizar' : money(order.total)) + '</div></div><div class="gx-flex gx-wrap"><button type="button" class="btn btn-ghost btn-sm" data-order-detail="' + attr(order.code) + '">Ver detalle</button><button type="button" class="btn btn-soft btn-sm" data-download-receipt="' + attr(order.code) + '">' + icon('download', 'icon-sm') + 'Descargar PDF</button>' + (order.source === 'local' ? '<button type="button" class="btn btn-danger btn-sm" data-delete-order="' + attr(order.code) + '">' + icon('trash', 'icon-sm') + 'Borrar</button>' : '') + '</div></div></article>';
  }
  async function renderOrders() {
    renderView('<div class="container"><div class="gx-page-head"><h1>Mis pedidos</h1><p>Cargando pedidos…</p></div><div class="gx-skeleton-grid"><div class="gx-skeleton" style="height:150px"></div><div class="gx-skeleton" style="height:150px"></div></div></div>');
    let cloudOrders = [];
    let cloudError = null;
    if (state.cloudConfigured && isLoggedIn() && CLOUD && CLOUD.configured()) {
      try { cloudOrders = await CLOUD.listOrders(); } catch (error) { cloudError = 'No se pudieron cargar tus pedidos en este momento. Se muestran las solicitudes locales.'; }
    }
    state.cloudOrders = cloudOrders;
    const local = state.localOrders || [];
    const seenCodes = new Set();
    const all = cloudOrders.concat(local).filter((o) => {
      if (!o || !o.code || seenCodes.has(o.code)) return false;
      seenCodes.add(o.code);
      return true;
    }).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><span>Mis pedidos</span></nav><h1>Mis pedidos</h1><p>' + (state.cloudConfigured ? 'Pedidos de tu cuenta y solicitudes guardadas en este dispositivo.' : 'Solicitudes guardadas en este dispositivo. Al iniciar sesión, aquí verás también los pedidos de tu cuenta.') + '</p></div>' +
        (cloudError ? '<div class="gx-notice is-error">' + icon('alert') + '<div>' + esc(cloudError) + '</div></div>' : '') +
        (!state.cloudConfigured ? '<div class="gx-notice is-info">' + icon('info') + '<div><strong>Modo local.</strong> Las solicitudes de este dispositivo no están confirmadas y no constituyen una venta. Envíalas por el grupo oficial para coordinar stock y pago.</div></div>' : '') +
        (local.length ? '<div class="gx-flex gx-wrap" style="margin:6px 0 12px"><button type="button" class="btn btn-danger btn-sm" data-clear-history>' + icon('trash', 'icon-sm') + 'Borrar historial de compras (' + local.length + ')</button><span class="gx-tiny gx-muted" style="align-self:center">Solo las solicitudes guardadas en este dispositivo; los pedidos de tu cuenta en la nube se conservan.</span></div>' : '') +
        (all.length ? '<div class="gx-stack">' + all.map(orderCard).join('') + '</div>' : '<div class="gx-state"><span class="icon-wrap">' + icon('receipt') + '</span><h3>No hay pedidos todavía</h3><p>Cuando registres una solicitud o compres con tu cuenta, aparecerá aquí con su estado real.</p><a class="btn btn-primary" href="#/catalogo">Explorar catálogo</a></div>') +
      '</div>',
      function afterOrders() {
        $$('[data-order-detail]').forEach((btn) => btn.addEventListener('click', function () { navigate('pedido/' + encodeURIComponent(btn.getAttribute('data-order-detail'))); }));
        $$('[data-download-receipt]').forEach((btn) => btn.addEventListener('click', function () { downloadReceipt(btn.getAttribute('data-download-receipt')); }));
        $$('[data-delete-order]').forEach((btn) => btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-delete-order');
          if (!window.confirm('¿Borrar la solicitud ' + code + ' del historial de este dispositivo?')) return;
          state.localOrders = (state.localOrders || []).filter((o) => o.code !== code);
          writeJSON(LS.localOrders, state.localOrders.slice(0, 60));
          toast('Solicitud borrada del historial local.', 'success');
          renderOrders();
        }));
        $$('[data-clear-history]').forEach((btn) => btn.addEventListener('click', function () {
          if (!(state.localOrders || []).length) return;
          if (!window.confirm('¿Borrar TODO el historial de compras guardado en este dispositivo?\n\nNo afecta a los pedidos de tu cuenta en la nube ni a los registros del administrador.')) return;
          state.localOrders = [];
          writeJSON(LS.localOrders, []);
          toast('Historial de compras borrado.', 'success');
          renderOrders();
        }));
      }
    );
  }

  async function renderOrderDetail(code) {
    let order = findOrder(code);
    if (!order && state.cloudConfigured && isLoggedIn() && CLOUD && CLOUD.configured()) {
      try {
        order = await CLOUD.getOrderByCode(code);
        if (order) {
          state.cloudOrders = (state.cloudOrders || []).filter((o) => o.code !== order.code);
          state.cloudOrders.unshift(order);
        }
      } catch (error) { console.warn('[GALAX] Pedido:', error.message); }
    }
    if (!order) {
      renderView('<div class="container"><div class="gx-state"><span class="icon-wrap">' + icon('receipt') + '</span><h3>Pedido no encontrado</h3><p>No encontramos el pedido ' + esc(code) + ' en este dispositivo' + (state.cloudConfigured ? ' ni en tu cuenta' : '') + '. Verifica el código o revisa “Mis pedidos”.</p><a class="btn btn-primary" href="#/pedidos">Ver mis pedidos</a></div></div>');
      return;
    }
    const items = order.items || [];
    renderView(
      '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><a href="#/pedidos">Mis pedidos</a><span>/</span><span>' + esc(order.code) + '</span></nav><h1>Pedido ' + esc(order.code) + '</h1><p>' + dateLong(order.date) + ' · <span class="badge ' + statusClass(order.status) + '">' + esc(statusLabel(order.status)) + '</span></p></div>' +
        '<div class="gx-checkout-grid"><div class="gx-summary-card"><h2>Productos</h2><div class="gx-order-items">' + items.map((it) => '<div class="gx-order-item"><span>' + it.qty + '× ' + esc(it.name) + '<br><small class="gx-muted">' + esc(it.code) + ' · ' + money(it.price) + ' c/u</small></span><strong>' + money(it.subtotal || it.price * it.qty) + '</strong></div>').join('') + '</div>' +
          '<h2 class="gx-mt-lg">Entrega y pago</h2><div class="gx-summary-list"><div class="gx-summary-line"><span>Cliente</span><strong>' + esc(order.customer && order.customer.name || '') + '</strong></div><div class="gx-summary-line"><span>Teléfono</span><strong>' + esc(order.customer && order.customer.phone || '') + '</strong></div><div class="gx-summary-line"><span>Dirección</span><strong>' + esc(order.customer && order.customer.address || 'Recojo coordinado') + '</strong></div><div class="gx-summary-line"><span>Método de pago</span><strong>' + esc(order.payment) + '</strong></div><div class="gx-summary-line"><span>Estado del pago</span><strong>' + esc(({ paid: 'Confirmado', pending: 'Pendiente de confirmación', failed: 'No confirmado / rechazado', refunded: 'Reembolsado' })[order.paymentStatus] || (order.status === 'paid' || order.status === 'pagado' ? 'Confirmado' : 'Pendiente de confirmación')) + '</strong></div></div></div>' +
          '<aside class="gx-summary-card"><h2>Totales</h2><div class="gx-summary-list"><div class="gx-summary-line"><span>Subtotal</span><strong>' + money(order.subtotal) + '</strong></div><div class="gx-summary-line"><span>Envío</span><strong>' + (order.shippingCost == null ? 'Por cotizar' : money(order.shippingCost)) + '</strong></div><div class="gx-summary-line total"><span>Total</span><strong>' + (order.total == null ? 'Por cotizar' : money(order.total)) + '</strong></div></div>' +
            '<div class="gx-summary-actions"><button type="button" class="btn btn-primary btn-block" data-download-receipt="' + attr(order.code) + '">' + icon('download', 'icon-sm') + 'Descargar recibo PDF</button><button type="button" class="btn btn-soft btn-block" data-copy-order="' + attr(order.code) + '">' + icon('copy', 'icon-sm') + 'Copiar resumen</button><a class="btn btn-ghost btn-block" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Coordinar por WhatsApp</a></div>' +
            '<p class="gx-tiny gx-muted" style="margin-top:10px">Recibo interno generado con datos reales. No es factura SUNAT. ' + (order.source === 'local' ? 'Solicitud local: no confirmada.' : '') + '</p></aside></div></div>',
      function afterDetail() {
        $$('[data-download-receipt]').forEach((btn) => btn.addEventListener('click', function () { downloadReceipt(btn.getAttribute('data-download-receipt')); }));
        $$('[data-copy-order]').forEach((btn) => btn.addEventListener('click', async function () {
          const target = findOrder(btn.getAttribute('data-copy-order'));
          if (!target) return;
          const ok = await copyText(orderSummaryText(target));
          toast(ok ? 'Resumen copiado.' : 'No se pudo copiar.', ok ? 'success' : 'error');
        }));
      }
    );
  }

  /* ------------------------------------------------------------------ */
  /* Recibo PDF                                                         */
  /* ------------------------------------------------------------------ */
  function loadCanvasImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  async function downloadReceipt(code) {
    let order = findOrder(code);
    if (!order && state.cloudConfigured && isLoggedIn() && CLOUD && CLOUD.configured()) {
      try {
        order = await CLOUD.getOrderByCode(code);
        if (order) {
          state.cloudOrders = (state.cloudOrders || []).filter((o) => o.code !== order.code);
          state.cloudOrders.unshift(order);
        }
      } catch (error) { console.warn('[GALAX] Recibo nube:', error.message); }
    }
    if (!order) { toast('No se encontró el pedido para generar el recibo.', 'error'); return; }
    try {
      if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('Librería PDF no cargada.');
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const PAGE_W = 210;
      const cust = order.customer || {};
      // Encabezado
      doc.setFillColor(7, 16, 31);
      doc.rect(0, 0, PAGE_W, 34, 'F');
      const logo = await loadCanvasImage('../assets/img/logo.jpeg');
      if (logo) { try { doc.addImage(logo, 'JPEG', 15, 6, 22, 22); } catch (e) { /* logo opcional */ } }
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(19);
      doc.text('GALAX PC REPAIR', 42, 15);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(169, 189, 215);
      doc.text('Comprobante interno de pedido - Lima, Perú', 42, 22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(34, 211, 238);
      doc.text(String(order.code), 195, 15, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(169, 189, 215);
      doc.text(dateLong(order.date), 195, 22, { align: 'right' });

      let y = 48;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('Cliente', 15, y);
      doc.text('Estado', 122, y);
      doc.text('Pago', 167, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      const paymentLabels = { yape: 'Yape', plin: 'Plin', transfer: 'Transferencia bancaria', transferencia: 'Transferencia bancaria', card: 'Tarjeta', tarjeta: 'Tarjeta' };
      const paymentText = paymentLabels[String(order.payment || '').toLowerCase()] || String(order.payment || '—');
      const customerLines = doc.splitTextToSize(String(cust.name || '—'), 97)
        .concat(doc.splitTextToSize([String(cust.phone || '—'), String(cust.email || '')].filter(Boolean).join(' · '), 97))
        .concat(doc.splitTextToSize(String(cust.address || 'Recojo coordinado'), 97));
      const statusLines = doc.splitTextToSize(statusLabel(order.status), 40);
      const paymentLines = doc.splitTextToSize(paymentText, 28);
      const infoY = y + 6;
      doc.text(customerLines, 15, infoY);
      doc.text(statusLines, 122, infoY);
      doc.text(paymentLines, 167, infoY);
      y = infoY + Math.max(customerLines.length, statusLines.length, paymentLines.length) * 5 + 10;
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.line(15, y, 195, y);
      y += 8;

      // Columnas: producto (15-112), cant (118), p.unit (150 der), subtotal (195 der)
      const headRow = () => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text('PRODUCTO', 15, y);
        doc.text('CANT.', 118, y, { align: 'center' });
        doc.text('P. UNIT.', 158, y, { align: 'right' });
        doc.text('SUBTOTAL', 195, y, { align: 'right' });
        y += 3;
        doc.setDrawColor(226, 232, 240);
        doc.line(15, y, 195, y);
        y += 7;
      };
      headRow();

      (order.items || []).forEach((item) => {
        const nameLines = doc.splitTextToSize(String(item.name || 'Producto'), 94);
        const need = Math.max(nameLines.length * 5, 8) + 4;
        if (y + need > 272) { doc.addPage(); y = 20; headRow(); }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(nameLines, 15, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        doc.text(String(item.qty), 118, y, { align: 'center' });
        doc.text(money(item.price), 158, y, { align: 'right' });
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(money(item.subtotal != null ? item.subtotal : Number(item.price || 0) * Number(item.qty || 0)), 195, y, { align: 'right' });
        y += need;
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.2);
        doc.line(15, y - 3, 195, y - 3);
      });

      y += 6;
      const discount = Number(order.discount) || 0;
      const totalRows = 2 + (discount > 0 ? 1 : 0) + 1;
      const boxH = totalRows * 8 + 10;
      if (y + boxH > 282) { doc.addPage(); y = 20; }
      doc.setFillColor(241, 245, 249);
      doc.rect(112, y - 7, 83, boxH, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      let ty = y + 1;
      doc.text('Subtotal', 118, ty);
      doc.text(money(order.subtotal), 189, ty, { align: 'right' });
      ty += 8;
      doc.text('Envío', 118, ty);
      doc.text(order.shippingCost == null ? 'Por cotizar' : money(order.shippingCost), 189, ty, { align: 'right' });
      ty += 8;
      if (discount > 0) {
        doc.text('Descuento', 118, ty);
        doc.text('-' + money(discount), 189, ty, { align: 'right' });
        ty += 8;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text('Total', 118, ty);
      doc.text(order.total == null ? 'Por cotizar' : money(order.total), 189, ty, { align: 'right' });
      y = ty + 16;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('Nota importante', 15, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      const note = 'Este recibo en PDF es un comprobante comercial interno generado con los datos registrados del pedido. No sustituye una factura electrónica SUNAT ni un comprobante de pago electrónico. El pedido permanece pendiente hasta que GALAX PC REPAIR confirme stock y pago por el canal oficial.';
      const noteLines = doc.splitTextToSize(note, 180);
      if (y + noteLines.length * 5 > 282) { doc.addPage(); y = 20; }
      doc.text(noteLines, 15, y);
      y += noteLines.length * 5 + 10;
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      const footer = 'GALAX PC REPAIR · ' + (brand().location || 'Lima, Perú') + ' · ' + WA_GROUP;
      doc.text(doc.splitTextToSize(footer, 180), 15, y);

      doc.save('Voucher_GALAX_PC_REPAIR_' + order.code + '.pdf');
      toast('Recibo PDF descargado.', 'success');
    } catch (error) {
      console.error('[GALAX] Recibo:', error);
      toast('No se pudo generar el recibo. Intenta de nuevo en unos minutos.', 'error');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Cuenta y autenticación                                             */
  /* ------------------------------------------------------------------ */
  function cloudBlockedMarkup(title, detail) {
    return '<div class="gx-notice is-info">' + icon('info') + '<div><strong>' + esc(title || 'Esta función todavía no está disponible') + '</strong><p style="margin-top:4px">' + esc(detail || 'Estamos terminando de habilitar las cuentas y los pedidos en línea. Mientras tanto, el carrito, los favoritos y las solicitudes locales funcionan en este dispositivo.') + '</p><p style="margin-top:6px">No necesitas hacer nada más: el equipo continuará la coordinación por WhatsApp cuando confirmes tu pedido.</p></div></div>';
  }
  function authTabs(active) {
    // Un solo acceso: sin las 3 pestanas; la navegacion queda en los enlaces de la tarjeta.
    // Acceso administrativo visible (el panel valida el rol; sin rol solo muestra aviso).
    return '<div class="gx-auth-admin"><a href="#/admin">' + icon('lock', 'icon-sm') + 'Acceso administrativo</a></div>';
  }
  function renderLogin() {
    const configured = state.cloudConfigured;
    renderView(
      '<div class="container"><div class="gx-auth-wrap"><div class="gx-auth-card">' + authTabs('login') + '<h1>Iniciar sesión</h1><p>Acceso administrativo y de clientes. Si tu cuenta es administradora, entrarás directo al Panel Admin.</p>' +
        '<form class="gx-auth-form" id="loginForm" novalidate><div class="field"><label for="loginEmail">Correo</label><input class="input" maxlength="300" id="loginEmail" type="email" autocomplete="email" required></div><div class="field"><label for="loginPass">Contraseña</label><input class="input" maxlength="300" id="loginPass" type="password" autocomplete="current-password" required></div><div class="gx-form-message" id="loginMessage" role="alert" hidden></div><button type="submit" class="btn btn-primary btn-block">Entrar</button></form>' +
        '<div class="gx-auth-links"><a href="#/recuperar">Recuperar contraseña</a><a href="#/registro">Crear una cuenta</a></div>' +
        '<p class="gx-tiny gx-muted gx-mt">Tu cuenta se gestiona de forma segura. Esta tienda no guarda contraseñas en el navegador. El rol administrativo solo lo asigna el personal autorizado.</p></div></div></div>',
      function afterLogin() {
        const form = $('#loginForm');
        if (form) form.addEventListener('submit', async function (event) {
          event.preventDefault();
          if (!configured) { showAuthUnavailable($('#loginMessage'), 'El inicio de sesión todavía no está disponible. Mientras se habilita la cuenta, el equipo coordina tu acceso por WhatsApp; no se crea sesión en este dispositivo.'); return; }
          const email = $('#loginEmail').value.trim();
          const password = $('#loginPass').value;
          const msg = $('#loginMessage');
          if (!email || !password) { authMessage(msg, 'Completa correo y contraseña.', 'error'); return; }
          const btn = form.querySelector('button[type="submit"]');
          btn.disabled = true; btn.textContent = 'Ingresando…';
          try {
            await CLOUD.signIn(email, password);
            await refreshAuthState();
            toast('Sesión iniciada.', 'success');
            navigate(state.isAdmin ? 'admin' : 'cuenta');
          } catch (error) {
            authMessage(msg, 'No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.', 'error');
          } finally { btn.disabled = false; btn.textContent = 'Entrar'; }
        });
      }
    );
  }
  function authMessage(el, text, type) {
    if (!el) { toast(text, type); return; }
    el.hidden = false;
    el.className = 'gx-form-message ' + (type === 'ok' ? 'is-ok' : 'is-error');
    el.textContent = text;
  }
  function showAuthUnavailable(el, text) {
    if (!el) { toast(text, 'info'); return; }
    el.hidden = false;
    el.className = 'gx-form-message';
    el.textContent = text;
  }
  function renderRegister() {
    const configured = state.cloudConfigured;
    renderView(
      '<div class="container"><div class="gx-auth-wrap"><div class="gx-auth-card">' + authTabs('registro') + '<h1>Crear cuenta</h1><p>Tu cuenta se crea de forma segura. El rol de cliente es el predeterminado; no existe auto-promoción a administrador.</p>' +
        '<form class="gx-auth-form" id="registerForm" novalidate><div class="gx-form-grid"><div class="field"><label for="regName">Nombre *</label><input class="input" id="regName" autocomplete="given-name" required></div><div class="field"><label for="regSurname">Apellidos</label><input class="input" id="regSurname" autocomplete="family-name"></div><div class="field gx-span-2"><label for="regEmail">Correo *</label><input class="input" maxlength="300" id="regEmail" type="email" autocomplete="email" required></div><div class="field"><label for="regPhone">Teléfono / WhatsApp</label><input class="input" id="regPhone" inputmode="tel" autocomplete="tel"></div><div class="field"><label for="regPass">Contraseña *</label><input class="input" maxlength="300" id="regPass" type="password" autocomplete="new-password" minlength="8" required></div><div class="field"><label for="regPass2">Repetir contraseña *</label><input class="input" maxlength="300" id="regPass2" type="password" autocomplete="new-password" required></div></div><label class="gx-filter-check" style="margin-top:10px"><input type="checkbox" id="regTerms"> Acepto los <a href="#/terminos" target="_blank">términos</a> y la <a href="#/privacidad" target="_blank">política de privacidad</a> *</label><div class="gx-form-message" id="registerMessage" role="alert" hidden></div><button type="submit" class="btn btn-primary btn-block">Crear cuenta</button></form>' +
        '<div class="gx-auth-links"><a href="#/login">Ya tengo cuenta</a><a href="#/recuperar">Recuperar contraseña</a></div></div></div></div>',
      function afterRegister() {
        const form = $('#registerForm');
        if (form) form.addEventListener('submit', async function (event) {
          event.preventDefault();
          if (!configured) { showAuthUnavailable($('#registerMessage'), 'El registro todavía no está disponible. Mientras se habilita la cuenta, el equipo coordina tu alta por WhatsApp; no se crean cuentas en este dispositivo.'); return; }
          const msg = $('#registerMessage');
          const name = $('#regName').value.trim();
          const surname = $('#regSurname').value.trim();
          const email = $('#regEmail').value.trim();
          const phone = $('#regPhone').value.trim();
          const pass = $('#regPass').value;
          const pass2 = $('#regPass2').value;
          const terms = $('#regTerms');
          if (name.length < 2) { authMessage(msg, 'Escribe tu nombre.', 'error'); return; }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { authMessage(msg, 'Escribe un correo válido.', 'error'); return; }
          if (pass.length < 8) { authMessage(msg, 'La contraseña debe tener al menos 8 caracteres.', 'error'); return; }
          if (pass !== pass2) { authMessage(msg, 'Las contraseñas no coinciden.', 'error'); return; }
          if (!terms || !terms.checked) { authMessage(msg, 'Debes aceptar los términos y la política de privacidad.', 'error'); return; }
          const btn = form.querySelector('button[type="submit"]');
          btn.disabled = true; btn.textContent = 'Creando cuenta…';
          try {
            const result = await CLOUD.signUp({ nombre: name, apellidos: surname, nombreCompleto: [name, surname].filter(Boolean).join(' '), email, phone, password: pass });
            if (result && result.session) {
              await refreshAuthState();
              toast('Cuenta creada y sesión iniciada.', 'success');
              navigate(state.isAdmin ? 'admin' : 'cuenta');
            } else {
              authMessage(msg, 'Cuenta creada. Revisa tu correo para confirmarla antes de iniciar sesión.', 'ok');
              form.reset();
            }
          } catch (error) {
            authMessage(msg, 'No se pudo crear la cuenta. Revisa tus datos e inténtalo de nuevo.', 'error');
          } finally { btn.disabled = false; btn.textContent = 'Crear cuenta'; }
        });
      }
    );
  }
  function renderRecover() {
    const configured = state.cloudConfigured;
    renderView(
      '<div class="container"><div class="gx-auth-wrap"><div class="gx-auth-card">' + authTabs('recuperar') + '<h1>Recuperar contraseña</h1><p>Enviaremos un enlace de recuperación a tu correo. No mostramos contraseñas ni las guardamos.</p>' +
        '<form class="gx-auth-form" id="recoverForm" novalidate><div class="field"><label for="recoverEmail">Correo de tu cuenta</label><input class="input" maxlength="300" id="recoverEmail" type="email" autocomplete="email" required></div><div class="gx-form-message" id="recoverMessage" role="alert" hidden></div><button type="submit" class="btn btn-primary btn-block">Enviar enlace</button></form>' +
        '<div class="gx-auth-links"><a href="#/login">Volver a iniciar sesión</a><a href="#/registro">Crear cuenta</a></div></div></div></div>',
      function afterRecover() {
        const form = $('#recoverForm');
        if (form) form.addEventListener('submit', async function (event) {
          event.preventDefault();
          if (!configured) { showAuthUnavailable($('#recoverMessage'), 'La recuperación de contraseña todavía no está disponible. Mientras se habilita el envío de correos, el equipo coordina tu recuperación por WhatsApp.'); return; }
          const email = $('#recoverEmail').value.trim();
          const msg = $('#recoverMessage');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { authMessage(msg, 'Escribe un correo válido.', 'error'); return; }
          try {
            await CLOUD.resetPassword(email);
            authMessage(msg, 'Si el correo está registrado, recibirás un enlace de recuperación. Revisa también spam.', 'ok');
          } catch (error) {
            authMessage(msg, 'No se pudo enviar el enlace de recuperación. Intenta de nuevo más tarde.', 'error');
          }
        });
      }
    );
  }
  function renderAccount() {
    if (!state.user) {
      renderView('<div class="container"><div class="gx-auth-wrap"><div class="gx-auth-card"><h1>Mi cuenta</h1><p>Inicia sesión para ver tu perfil, tus pedidos y tus favoritos sincronizados.</p>' + (state.cloudConfigured ? '' : cloudBlockedMarkup()) + '<div class="gx-flex gx-wrap gx-mt"><a class="btn btn-primary" href="#/login">Iniciar sesión</a><a class="btn btn-ghost" href="#/registro">Crear cuenta</a></div><div class="gx-auth-links"><a href="#/favoritos">Ver favoritos locales</a><a href="#/pedidos">Ver solicitudes locales</a></div></div></div></div>');
      return;
    }
    const profile = state.profile || {};
    const meta = state.user.user_metadata || {};
    const name = profile.nombre_completo || meta.nombre_completo || meta.name || '';
    const phone = profile.telefono || meta.telefono || '';
    const address = profile.direccion || '';
    renderView(
      '<div class="container"><div class="gx-page-head"><h1>Mi cuenta</h1><p>' + esc(state.user.email || '') + ' · Rol: <span class="badge badge-cyan">' + esc(profile.role || 'customer') + '</span>' + (state.user.email_confirmed_at ? ' · Correo confirmado' : ' · Correo pendiente de confirmación') + '</p></div>' +
        '<div class="gx-account-grid"><aside class="gx-account-nav"><a href="#/cuenta" class="is-active">' + icon('user') + 'Perfil</a><a href="#/pedidos">' + icon('receipt') + 'Mis pedidos</a><a href="#/favoritos">' + icon('heart') + 'Favoritos</a><a href="#/carrito">' + icon('cart') + 'Carrito</a>' + (state.isAdmin ? '<a href="#/admin">' + icon('lock') + 'Panel administrativo</a>' : '') + '<button type="button" data-logout>' + icon('logout') + 'Cerrar sesión</button></aside>' +
        '<div class="gx-account-body"><div class="gx-profile-grid"><form class="gx-summary-card" id="profileForm"><h2>Datos personales</h2><div class="gx-form-grid"><div class="field gx-span-2"><label for="accName">Nombre completo</label><input class="input" id="accName" value="' + attr(name) + '"></div><div class="field"><label for="accPhone">Teléfono</label><input class="input" id="accPhone" value="' + attr(phone) + '"></div><div class="field gx-span-2"><label for="accAddress">Dirección</label><input class="input" id="accAddress" value="' + attr(address) + '"></div></div><div class="gx-form-message" id="profileMessage" hidden></div><button type="submit" class="btn btn-primary btn-sm gx-mt">Guardar datos</button></form>' +
          '<div class="gx-stack"><form class="gx-summary-card" id="emailForm"><h2>Cambiar correo</h2><div class="field"><label for="accEmail">Nuevo correo</label><input class="input" id="accEmail" type="email" placeholder="' + attr(state.user.email || '') + '"></div><div class="gx-form-message" id="emailMessage" hidden></div><button type="submit" class="btn btn-soft btn-sm gx-mt">Actualizar correo</button></form>' +
          '<form class="gx-summary-card" id="passwordForm"><h2>Cambiar contraseña</h2><div class="field"><label for="accPass">Nueva contraseña (mín. 8)</label><input class="input" id="accPass" type="password" autocomplete="new-password"></div><div class="gx-form-message" id="passwordMessage" hidden></div><button type="submit" class="btn btn-soft btn-sm gx-mt">Actualizar contraseña</button></form></div></div></div></div></div>',
      function afterAccount() {
        const profileForm = $('#profileForm');
        if (profileForm) profileForm.addEventListener('submit', async function (event) {
          event.preventDefault();
          const msg = $('#profileMessage');
          try {
            await CLOUD.updateProfile({ nombreCompleto: $('#accName').value.trim(), phone: $('#accPhone').value.trim(), address: $('#accAddress').value.trim() });
            state.profile = await CLOUD.profile();
            authMessage(msg, 'Datos guardados.', 'ok');
            toast('Perfil actualizado.', 'success');
          } catch (error) { authMessage(msg, 'No se pudo guardar. Intenta de nuevo más tarde.', 'error'); }
        });
        const emailForm = $('#emailForm');
        if (emailForm) emailForm.addEventListener('submit', async function (event) {
          event.preventDefault();
          const msg = $('#emailMessage');
          const email = $('#accEmail').value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { authMessage(msg, 'Correo inválido.', 'error'); return; }
          try { await CLOUD.updateEmail(email); authMessage(msg, 'Revisa tu nuevo correo para confirmar el cambio.', 'ok'); }
          catch (error) { authMessage(msg, 'No se pudo actualizar. Intenta de nuevo más tarde.', 'error'); }
        });
        const passwordForm = $('#passwordForm');
        if (passwordForm) passwordForm.addEventListener('submit', async function (event) {
          event.preventDefault();
          const msg = $('#passwordMessage');
          const pass = $('#accPass').value;
          if (pass.length < 8) { authMessage(msg, 'La contraseña debe tener al menos 8 caracteres.', 'error'); return; }
          try { await CLOUD.updatePassword(pass); $('#accPass').value = ''; authMessage(msg, 'Contraseña actualizada.', 'ok'); }
          catch (error) { authMessage(msg, 'No se pudo actualizar. Intenta de nuevo más tarde.', 'error'); }
        });
      }
    );
  }
  async function refreshAuthState() {
    if (!state.cloudConfigured || !CLOUD) { state.user = null; state.profile = null; state.isAdmin = false; return; }
    try {
      const u = await CLOUD.user();
      state.user = u || null;
      if (u) {
        try { state.profile = await CLOUD.profile(); } catch { state.profile = null; }
        state.isAdmin = Boolean(state.profile && ['admin', 'editor'].includes(state.profile.role));
        const cloudFavs = await CLOUD.listFavorites().catch(() => []);
        const merged = uniq(state.guestFavorites.concat(cloudFavs));
        state.favorites = merged;
        try { await CLOUD.syncFavorites(state.guestFavorites); } catch {}
        const cloudCart = await CLOUD.listCart().catch(() => []);
        if (cloudCart.length) {
          const mergedCart = state.cart.slice();
          cloudCart.forEach((item) => {
            if (!getProduct(item.code)) return;
            const existing = mergedCart.find((x) => x.code === item.code);
            if (existing) existing.qty = Math.max(existing.qty, item.qty);
            else mergedCart.push({ code: item.code, qty: item.qty });
          });
          state.cart = mergedCart;
        }
        saveCart(); saveFavorites();
      } else {
        state.profile = null; state.isAdmin = false;
        state.favorites = state.guestFavorites.slice();
        state.cart = state.guestCart.slice();
        saveFavorites(); updateBadges();
      }
    } catch (error) { console.warn('[GALAX] Sesión:', error.message); }
    renderMenu();
    renderFooter();
    updateHeaderAccount();
  }
  async function logout() {
    if (!state.cloudConfigured) { toast('No hay una sesión activa que cerrar.', 'info'); return; }
    closeMenu();
    try {
      await CLOUD.signOut();
      state.user = null; state.profile = null; state.isAdmin = false;
      state.favorites = state.guestFavorites.slice();
      state.cart = state.guestCart.slice();
      saveFavorites(); updateBadges(); renderMenu(); renderFooter(); updateHeaderAccount();
      toast('Sesión cerrada.', 'info');
      navigate('inicio');
    } catch (error) { toast('No se pudo cerrar sesión. Intenta de nuevo.', 'error'); }
  }

  /* ------------------------------------------------------------------ */
  /* Páginas informativas                                               */
  /* ------------------------------------------------------------------ */
  function infoPage(title, subtitle, body, actions) {
    return '<div class="container"><div class="gx-page-head"><nav class="gx-breadcrumbs"><a href="#/inicio">Inicio</a><span>/</span><span>' + esc(title) + '</span></nav><h1>' + esc(title) + '</h1><p>' + esc(subtitle || '') + '</p></div>' + body + (actions || '') + '</div>';
  }
  function renderPayments() {
    const p = (state.content && state.content.payments) || FALLBACK_CONTENT.payments;
    const cardEnabled = Boolean(CFG.culqiPublicKey);
    const methods = [
      { name: 'Yape', icon: 'phone', state: 'Disponible para coordinación', detail: 'El pedido queda pendiente hasta que el equipo confirme el abono. No se marca como pagado automáticamente.' },
      { name: 'Plin', icon: 'phone', state: 'Disponible para coordinación', detail: 'Mismo flujo que Yape: coordinación por el canal oficial y confirmación manual del abono.' },
      { name: 'Transferencia bancaria', icon: 'creditCard', state: 'Disponible para coordinación', detail: 'Los datos bancarios se comparten por el canal oficial. No se publican números de cuenta en el catálogo.' },
      { name: 'Tarjeta', icon: 'creditCard', state: cardEnabled ? 'Disponible' : 'Próximamente', detail: cardEnabled ? 'El pago se procesa con el proveedor. GALAX no recibe ni almacena el número completo de tarjeta ni el CVV.' : 'El pago con tarjeta no está disponible todavía. No se simula un pago ni se solicita información sensible por chat.' }
    ];
    const methodCards = methods.map((m) => '<article class="gx-contact-card" style="grid-template-columns:42px minmax(0,1fr) auto"><span class="icon-wrap">' + icon(m.icon) + '</span><div><strong>' + esc(m.name) + '</strong><span>' + esc(m.detail) + '</span></div><span class="badge ' + (String(m.state).includes('No') ? 'badge-red' : 'badge-green') + '">' + esc(m.state) + '</span></article>').join('');
    renderView(infoPage('Métodos de pago', 'Opciones reales y límites actuales, sin simular confirmaciones.', '<div class="gx-stack">' + methodCards + '</div>' +
      '<div class="gx-notice is-info gx-mt-lg">' + icon('shield') + '<div><strong>Reglas de pago</strong><p>' + esc(p.note) + '</p><p style="margin-top:5px">' + esc(p.yapePlinNote) + '</p></div></div>' +
      '<div class="gx-legal-wrap gx-mt-lg"><div class="gx-legal-box"><h2>Pago con tarjeta</h2><p>El pago con tarjeta se habilitará cuando esté disponible el cobro seguro. Hasta entonces, coordina Yape, Plin o transferencia con el equipo. La tienda no afirma que el pago con tarjeta funcione todavía.</p></div></div>',
      '<div class="gx-flex gx-wrap gx-mt-lg"><a class="btn btn-primary" href="#/catalogo">Ir al catálogo</a><a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Coordinar pago en el grupo</a></div>'));
  }
  function renderServices() {
    const services = (state.content && state.content.services) || [];
    renderView(infoPage('Servicios técnicos', 'Diagnóstico, reparación, mantenimiento y soporte. Sin prometer resultados que no se puedan verificar.', '<div class="gx-service-grid">' + services.map((s) => '<article class="gx-service-card"><span class="icon-wrap">' + icon(serviceIcon(s)) + '</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.description) + '</p><a class="btn btn-ghost btn-sm" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">Consultar por el grupo ' + icon('arrowRight', 'icon-sm') + '</a></article>').join('') + '</div>' +
      '<div class="gx-section"><div class="gx-section-head"><div><span class="eyebrow">Cómo trabajamos</span><h2>Un proceso claro, sin diagnósticos inventados</h2><p>El servicio se coordina por el canal oficial. El precio y el plazo dependen de la revisión real del equipo.</p></div></div><div class="gx-trust-grid">' +
        '<div class="gx-trust-item">' + icon('chat') + '<div><strong>1. Coordinación</strong><span>Cuéntanos el equipo, la falla y el uso que le das.</span></div></div>' +
        '<div class="gx-trust-item">' + icon('shield') + '<div><strong>2. Diagnóstico</strong><span>Se revisa el equipo y se explica el hallazgo antes de intervenir.</span></div></div>' +
        '<div class="gx-trust-item">' + icon('wrench') + '<div><strong>3. Reparación</strong><span>Se autoriza el trabajo y se informa el avance por el canal oficial.</span></div></div>' +
        '<div class="gx-trust-item">' + icon('checkCircle') + '<div><strong>4. Entrega</strong><span>Se prueba el equipo y se coordina la entrega o recojo.</span></div></div>' +
      '</div></div>' +
      '<div class="gx-legal-wrap gx-mt-lg" id="servicioFormWrap"><div class="gx-legal-box"><h2>Solicitar servicio técnico</h2><p>Déjanos tus datos y el equipo: registramos tu solicitud con código de seguimiento y coordinamos el diagnóstico por el canal oficial. Sin cobro ni compromiso anticipado.</p><form id="serviceForm" novalidate><div class="gx-form-grid">' +
      '<div class="field"><label for="svcName">Nombre *</label><input class="input" id="svcName" autocomplete="name"></div>' +
      '<div class="field"><label for="svcPhone">Teléfono / WhatsApp *</label><input class="input" id="svcPhone" inputmode="tel" autocomplete="tel"></div>' +
      '<div class="field"><label for="svcDevice">Equipo</label><select class="select-full" id="svcDevice"><option>PC de escritorio</option><option>Laptop</option><option>Monitor</option><option>Componente</option><option>Otro</option></select></div>' +
      '<div class="field"><label for="svcService">Servicio</label><select class="select-full" id="svcService">' + services.map((s) => '<option>' + esc(s.name) + '</option>').join('') + '<option>Otro</option></select></div>' +
      '<div class="field gx-span-2"><label for="svcDesc">Falla o trabajo requerido *</label><textarea class="textarea" id="svcDesc" placeholder="Describe la falla, desde cuándo ocurre y qué has probado..."></textarea></div>' +
      '</div><div class="gx-form-message" id="svcMsg" role="alert" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="submit" class="btn btn-primary">Enviar solicitud</button><a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'O por WhatsApp</a></div></form></div></div>' +
      '<div class="gx-notice is-info">' + icon('info') + '<div><strong>Importante</strong><p>No se cobra ni se promete una reparación antes de revisar el equipo. La garantía depende del fabricante y del trabajo realizado. Los datos de contacto se usan solo para coordinar el servicio.</p></div></div>',
      '<div class="gx-flex gx-wrap gx-mt-lg"><a class="btn btn-primary" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Solicitar diagnóstico en el grupo</a><button type="button" class="btn btn-ghost" data-airi-ask="servicio técnico">' + icon('sparkles', 'icon-sm') + 'Preguntar a Airi</button></div>'));
    const sf = $('#serviceForm');
    if (sf) sf.addEventListener('submit', async function (event) {
      event.preventDefault();
      const v = (id) => String(($('#' + id) || {}).value || '').trim();
      const name = v('svcName');
      const phone = v('svcPhone');
      const desc = v('svcDesc');
      if (name.length < 3 || phone.replace(/\D/g, '').length < 6 || desc.length < 8) {
        authMessage($('#svcMsg'), 'Completa nombre, un teléfono válido y describe la falla (mín. 8 caracteres).', 'error'); return;
      }
      const descripcion = 'Nombre: ' + name + '\nTeléfono: ' + phone + '\nEquipo: ' + v('svcDevice') + '\nServicio: ' + v('svcService') + '\nDetalle: ' + desc;
      try {
        if (!state.cloudConfigured || !CLOUD || !CLOUD.configured() || !CLOUD.createTicket) throw new Error('cloud-no');
        const t = await CLOUD.createTicket({ asunto: v('svcService') + ' — ' + v('svcDevice'), descripcion, prioridad: 'media', categoria: 'Servicio técnico' });
        authMessage($('#svcMsg'), 'Solicitud registrada ✓ Tu código es ' + (t.codigo || '') + '. Síguela en Seguimiento con tu código y teléfono.', 'ok');
        sf.reset();
      } catch (e) {
        authMessage($('#svcMsg'), 'No se pudo guardar en línea (' + (e.message || 'error') + '). Tu solicitud quedó lista para enviar por WhatsApp.', 'error');
        copyText('Hola GALAX PC REPAIR. Solicito servicio técnico:\n' + descripcion);
      }
    });
  }
  function renderContact() {
    const b = brand();
    renderView(infoPage('Contacto', 'Canales oficiales del proyecto. No publicamos correos o teléfonos que no estén registrados.', '<div class="gx-contact-grid">' +
      '<a class="gx-contact-card" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener"><span class="icon-wrap">' + icon('whatsapp') + '</span><div><strong>Grupo oficial de WhatsApp</strong><span>Coordinación de compras, stock, pagos y servicio técnico. Es el canal principal y está fuera del menú.</span></div></a>' +
      '<div class="gx-contact-card"><span class="icon-wrap">' + icon('clock') + '</span><div><strong>Horario</strong><span>' + esc(b.hours || 'Atención online y coordinación de servicio técnico') + '</span></div></div>' +
      '<div class="gx-contact-card"><span class="icon-wrap">' + icon('mapPin') + '</span><div><strong>Ubicación</strong><span>' + esc(b.location || 'Lima, Perú') + '. El punto exacto de recojo se coordina por el canal oficial.</span></div></div>' +
    '</div>' +
    '<div class="gx-legal-wrap gx-mt-lg"><div class="gx-legal-box"><h2>Prepara tu mensaje</h2><p>Este formulario no envía tu mensaje automáticamente: arma un resumen y lo copia para que lo pegues en el grupo oficial. Así no prometemos un envío que no existe.</p><form id="contactForm"><div class="gx-form-grid"><div class="field"><label for="contactName">Tu nombre</label><input class="input" id="contactName" autocomplete="name"></div><div class="field"><label for="contactTopic">Motivo</label><select class="select-full" id="contactTopic"><option>Consulta de producto</option><option>Servicio técnico</option><option>Pedido o pago</option><option>Garantía o devolución</option><option>Otro</option></select></div><div class="field gx-span-2"><label for="contactMessage">Mensaje</label><textarea class="textarea" id="contactMessage" placeholder="Equipo, modelo, falla o consulta..."></textarea></div></div><div class="gx-form-message" id="contactMsg" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="submit" class="btn btn-primary">' + icon('copy', 'icon-sm') + 'Copiar mensaje</button><a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Abrir grupo oficial</a></div></form></div></div>',
      ''),
      function afterContact() {
        const form = $('#contactForm');
        if (!form) return;
        form.addEventListener('submit', async function (event) {
          event.preventDefault();
          const name = $('#contactName').value.trim();
          const topic = $('#contactTopic').value;
          const message = $('#contactMessage').value.trim();
          if (!message) { authMessage($('#contactMsg'), 'Escribe tu consulta antes de copiarla.', 'error'); return; }
          const text = 'Hola GALAX PC REPAIR. Soy ' + (name || 'un cliente') + '.\nMotivo: ' + topic + '\n' + message;
          const ok = await copyText(text);
          authMessage($('#contactMsg'), ok ? 'Mensaje copiado. Pégalo en el grupo oficial de WhatsApp.' : 'No se pudo copiar automáticamente. Copia tu mensaje manualmente.', ok ? 'ok' : 'error');
        });
      }
    );
  }
  function renderAbout() {
    const about = (state.content && state.content.about) || FALLBACK_CONTENT.about;
    const b = brand();
    const meta = catalogMeta();
    renderView(infoPage('Acerca de GALAX PC REPAIR', about.subtitle || 'Hardware, servicio técnico y una identidad propia.', '<div class="gx-contact-grid"><div class="gx-about-media"><div class="gx-showcase-card"><div class="gx-showcase-media"><img src="' + attr(fixPath(about.image || '../assets/img/store/galax-store.jpg')) + '" alt="Tienda y taller GALAX PC REPAIR" loading="lazy"></div></div></div><div class="gx-legal-box"><div class="gx-legal-wrap" style="max-width:none">' + (about.paragraphs || []).map((p) => '<p>' + esc(p) + '</p>').join('') + '</div></div></div>' +
      '<div class="gx-trust-grid gx-mt-lg"><div class="gx-trust-item">' + icon('box') + '<div><strong>' + meta.productCount + ' productos</strong><span>Catálogo con precio y stock registrados.</span></div></div><div class="gx-trust-item">' + icon('grid') + '<div><strong>' + meta.categoryCount + ' categorías</strong><span>Laptops, equipos, monitores, componentes y más.</span></div></div><div class="gx-trust-item">' + icon('wrench') + '<div><strong>Servicio técnico</strong><span>Diagnóstico y reparación coordinados.</span></div></div><div class="gx-trust-item">' + icon('sparkles') + '<div><strong>Airi</strong><span>Asistente con cuerpo 3D e identidad propia.</span></div></div></div>' +
      '<div class="gx-legal-wrap gx-mt-lg"><div class="gx-legal-box"><h2>Identidad y tecnología</h2><p>El logo del lobo, la paleta cian y violeta, las fotografías, los videos y el modelo 3D de Airi forman parte del proyecto original. Este rediseño no reemplaza esa identidad: la conserva y la ordena en una tienda más clara.</p><p>La tienda permite comprar y consultar el catálogo real. Las cuentas y los pedidos en línea se habilitan cuando el servicio de cuentas está disponible. Cuando no lo está, la tienda muestra sus límites y no inventa conexiones.</p></div></div>',
      '<div class="gx-flex gx-wrap gx-mt-lg"><a class="btn btn-primary" href="#/catalogo">Ver catálogo</a><a class="btn btn-ghost" href="#/contacto">Contacto</a><button type="button" class="btn btn-violet" data-airi-open>' + icon('sparkles', 'icon-sm') + 'Hablar con Airi</button></div>'));
  }
  function renderReclamaciones() {
    renderView(infoPage('Libro de reclamaciones', 'Registra tu reclamo o reporte. Recibirás un código para hacer seguimiento.',
      '<div class="gx-legal-wrap"><div class="gx-legal-box"><h2>Registrar reclamo o reporte</h2><p>Completa los datos. Tu solicitud se guarda en el sistema de tickets de GALAX PC REPAIR y puedes seguirla en <a href="#/seguimiento">Seguimiento</a> con tu código y teléfono.</p><form id="reclamoForm" novalidate><div class="gx-form-grid">' +
      '<div class="field"><label for="recName">Nombres *</label><input class="input" id="recName" autocomplete="given-name"></div>' +
      '<div class="field"><label for="recSurname">Apellidos</label><input class="input" id="recSurname" autocomplete="family-name"></div>' +
      '<div class="field"><label for="recDoc">Documento (DNI/CE)</label><input class="input" id="recDoc" inputmode="numeric"></div>' +
      '<div class="field"><label for="recPhone">Teléfono / WhatsApp *</label><input class="input" id="recPhone" inputmode="tel" autocomplete="tel"></div>' +
      '<div class="field"><label for="recEmail">Correo</label><input class="input" id="recEmail" type="email" autocomplete="email"></div>' +
      '<div class="field"><label for="recType">Tipo</label><select class="select-full" id="recType"><option>Reclamo</option><option>Reporte</option></select></div>' +
      '<div class="field"><label for="recCode">Pedido o servicio (opcional)</label><input class="input" id="recCode" placeholder="Ej. código de pedido o servicio"></div>' +
      '<div class="field"><label for="recAmount">Monto involucrado S/ (opcional)</label><input class="input" id="recAmount" inputmode="decimal"></div>' +
      '<div class="field gx-span-2"><label for="recDetail">Detalle *</label><textarea class="textarea" id="recDetail" placeholder="Describe el problema, la fecha y el producto o servicio..."></textarea></div>' +
      '</div><div class="gx-form-message" id="recMsg" role="alert" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="submit" class="btn btn-primary">Registrar reclamo</button><a class="btn btn-ghost" href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + icon('whatsapp', 'icon-sm') + 'Enviar por WhatsApp</a></div></form></div></div>',
      '<div class="gx-flex gx-wrap gx-mt-lg"><a class="btn btn-ghost" href="#/soporte">Soporte</a><a class="btn btn-ghost" href="#/seguimiento">Seguimiento</a></div>'));
    const form = $('#reclamoForm');
    if (!form) return;
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const msg = $('#recMsg');
      const v = (id) => String(($('#' + id) || {}).value || '').trim();
      const nombre = [v('recName'), v('recSurname')].filter(Boolean).join(' ');
      const phone = v('recPhone');
      const detail = v('recDetail');
      if (nombre.length < 3 || phone.replace(/\D/g, '').length < 6 || detail.length < 10) {
        authMessage(msg, 'Completa nombre, un teléfono válido y un detalle de al menos 10 caracteres.', 'error'); return;
      }
      const descripcion = 'Nombre: ' + nombre + '\nDocumento: ' + (v('recDoc') || '—') + '\nTeléfono: ' + phone + '\nCorreo: ' + (v('recEmail') || '—') + '\nReferencia: ' + (v('recCode') || '—') + '\nMonto: ' + (v('recAmount') || '—') + '\nDetalle: ' + detail;
      try {
        if (!state.cloudConfigured || !CLOUD || !CLOUD.configured() || !CLOUD.createTicket) throw new Error('cloud-no');
        const t = await CLOUD.createTicket({ asunto: v('recType') + ' — ' + (v('recCode') || 'Libro de reclamaciones'), descripcion, prioridad: 'alta', categoria: 'Reclamación' });
        authMessage(msg, 'Registrado ✓ Tu código es ' + (t.codigo || '') + '. Guárdalo y síguelo en Seguimiento con tu código y teléfono.', 'ok');
        form.reset();
      } catch (e) {
        authMessage(msg, 'No se pudo guardar en línea (' + (e.message || 'error') + '). Tu texto quedó listo: cópialo y envíalo por WhatsApp.', 'error');
        copyText('Hola GALAX PC REPAIR. Libro de reclamaciones:\n' + descripcion);
      }
    });
  }

  function renderSeguimiento() {
    renderView(infoPage('Seguimiento de pedido o servicio', 'Consulta el estado con tu código y tu correo o teléfono, sin iniciar sesión.',
      '<div class="gx-legal-wrap"><div class="gx-legal-box"><h2>Buscar seguimiento</h2><p>Para pedidos usa el código recibido al comprar y el correo o teléfono registrado. Para servicios, el código del ticket (WEB-…) y tu teléfono.</p><form id="trackForm" novalidate><div class="gx-form-grid"><div class="field"><label for="trackCode">Código *</label><input class="input" id="trackCode" placeholder="Pedido o ticket WEB-..."></div><div class="field"><label for="trackContact">Correo o teléfono *</label><input class="input" id="trackContact" autocomplete="off"></div></div><div class="gx-form-message" id="trackMsg" role="alert" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="submit" class="btn btn-primary">Consultar estado</button></div></form><div id="trackResult" class="gx-mt"></div></div></div>',
      '<div class="gx-flex gx-wrap gx-mt-lg"><a class="btn btn-ghost" href="#/pedidos">Mis pedidos</a><a class="btn btn-ghost" href="#/soporte">Soporte</a></div>'));
    const form = $('#trackForm');
    if (!form) return;
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const code = String(($('#trackCode') || {}).value || '').trim();
      const contact = String(($('#trackContact') || {}).value || '').trim();
      const msg = $('#trackMsg');
      const box = $('#trackResult');
      if (!code || !contact) { authMessage(msg, 'Escribe tu código y tu correo o teléfono.', 'error'); return; }
      box.innerHTML = '<p class="gx-muted">Consultando…</p>';
      try {
        let html = '';
        if (CLOUD && CLOUD.configured && CLOUD.configured() && CLOUD.trackOrder) {
          const ord = await CLOUD.trackOrder(code, contact).catch(() => null);
          if (ord) html = '<div class="gx-legal-box"><h2>Pedido ' + esc(ord.code) + '</h2><p><span class="badge ' + statusClass(ord.status) + '">' + esc(statusLabel(ord.status)) + '</span> · ' + esc(dateLong(ord.date)) + '</p><p>Total: <strong>' + money(ord.total) + '</strong> · Pago: ' + esc(ord.payment || '—') + '</p>' + (ord.items && ord.items.length ? '<ul>' + ord.items.map((it) => '<li>' + esc(it.qty + '× ' + it.name + ' (' + it.code + ')') + '</li>').join('') + '</ul>' : '') + '<p class="gx-tiny gx-muted">Coordinación y entrega por el canal oficial de WhatsApp.</p></div>';
        }
        if (!html && CLOUD && CLOUD.configured && CLOUD.configured() && CLOUD.trackTicket) {
          const tk = await CLOUD.trackTicket(code, contact).catch(() => null);
          if (tk) html = '<div class="gx-legal-box"><h2>' + esc(tk.codigo) + ' — ' + esc(tk.categoria || 'Ticket') + '</h2><p><span class="badge badge-cyan">' + esc(tk.estado || 'abierto') + '</span> · Prioridad: ' + esc(tk.prioridad || 'media') + '</p><p>' + esc(tk.asunto || '') + '</p><p class="gx-tiny gx-muted">Te contactaremos al teléfono/correo registrado. También puedes escribir al grupo oficial.</p></div>';
        }
        if (html) { box.innerHTML = html; authMessage(msg, 'Encontramos tu solicitud ✓', 'ok'); }
        else { box.innerHTML = ''; authMessage(msg, 'No encontramos ese código con los datos indicados. Revisa el código y el correo/teléfono usados al registrarlo, o escríbenos por WhatsApp.', 'error'); }
      } catch (e) {
        box.innerHTML = '';
        authMessage(msg, 'No se pudo consultar ahora (' + (e.message || 'error') + '). Intenta de nuevo o escríbenos por WhatsApp con tu código.', 'error');
      }
    });
  }

  function legalBox(title, html) {
    return '<section class="gx-legal-box"><h2>' + esc(title) + '</h2>' + html + '</section>';
  }
  function renderLegal(kind) {
    const p = (state.content && state.content.policies) || FALLBACK_CONTENT.policies;
    const s = (state.content && state.content.shipping) || FALLBACK_CONTENT.shipping;
    const b = brand();
    const updated = '<p class="gx-legal-updated">Documento informativo del proyecto. Última revisión: noviembre de 2026. No sustituye asesoría legal profesional.</p>';
    const wrap = (title, subtitle, sections) => infoPage(title, subtitle, '<div class="gx-legal-wrap">' + sections.join('') + updated + '</div>', '<div class="gx-flex gx-wrap gx-mt-lg"><a class="btn btn-ghost" href="#/inicio">Volver al inicio</a><a class="btn btn-ghost" href="#/soporte">Soporte</a></div>');
    if (kind === 'terminos') {
      renderView(wrap('Términos y condiciones', 'Condiciones de uso de la tienda y del servicio técnico.', [
        legalBox('1. Uso de la tienda', '<p>' + esc(p.terms) + '</p><p>El sitio es operado por GALAX PC REPAIR. Al navegar o comprar aceptas estas condiciones y las políticas enlazadas.</p>'),
        legalBox('2. Productos, precios y stock', '<p>Los precios se expresan en soles peruanos (PEN). El stock y el precio se validan antes de confirmar un pedido. Las imágenes referenciales están identificadas; no sustituyen la verificación física del producto.</p><p>Si un producto se agota después de una solicitud, el equipo lo informa y ofrece alternativas o la anulación, sin cobro no autorizado.</p>'),
        legalBox('3. Pedidos y pagos', '<p>Una solicitud no es una venta confirmada. Los pedidos con Yape, Plin o transferencia quedan pendientes hasta que el equipo confirme el abono. El pago con tarjeta estará disponible próximamente. No se solicitan números completos de tarjeta ni CVV por chat.</p>'),
        legalBox('4. Envíos y recojo', '<p>' + esc(s.note) + '</p><p>' + esc(s.pickup) + ' ' + esc(s.time) + '</p>'),
        legalBox('5. Garantía y devoluciones', '<p>' + esc(p.warranty) + '</p><p>' + esc(p.returns) + '</p>'),
        legalBox('6. Propiedad intelectual', '<p>El nombre GALAX PC REPAIR, el logo, los textos, las fotografías, los videos y el modelo de Airi pertenecen a sus autores. No se autoriza su uso comercial sin permiso.</p>'),
        legalBox('7. Contacto', '<p>El canal oficial para consultas es el grupo de WhatsApp enlazado en la tienda: <a href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">' + esc(WA_GROUP) + '</a>.</p>')
      ]));
    } else if (kind === 'privacidad') {
      renderView(wrap('Política de privacidad', 'Qué datos se usan, para qué y cómo se protegen.', [
        legalBox('1. Datos que se recopilan', '<p>' + esc(p.privacy) + '</p><p>Para un pedido se solicitan nombre, correo, teléfono, dirección y datos del producto. El DNI/RUC es opcional y solo se usa si se necesita para la operación comercial.</p>'),
        legalBox('2. Finalidad', '<p>Gestionar la compra, la entrega, el soporte, la garantía y la prevención de fraude. No se venden datos personales ni se usan para publicidad de terceros.</p>'),
        legalBox('3. Almacenamiento y seguridad', '<p>En modo local, el carrito, los favoritos y las solicitudes se guardan en el almacenamiento del navegador. Con una cuenta activa, tus datos se guardan de forma segura y solo tú puedes acceder a ellos. Las contraseñas no se almacenan en esta tienda.</p>'),
        legalBox('4. Airi y conversaciones', '<p>El historial de Airi se mantiene en memoria durante la conversación y se borra al cerrar el panel. No se envía a un modelo externo desde esta página. La búsqueda por cámara no está habilitada y no se suben imágenes.</p>'),
        legalBox('5. Derechos', '<p>Puedes solicitar acceso, corrección o eliminación de tus datos por el canal oficial. Si existe una cuenta, también puedes actualizar tus datos desde “Mi cuenta”. La eliminación de la cuenta requiere coordinación para preservar obligaciones comerciales aplicables.</p>'),
        legalBox('6. Cookies', '<p>Usamos almacenamiento local para recordar el carrito, los favoritos, las preferencias y el consentimiento. Puedes configurar cookies desde el banner o el menú. Ver la <a href="#/cookies">política de cookies</a>.</p>')
      ]));
    } else if (kind === 'devoluciones') {
      renderView(wrap('Cambios y devoluciones', 'Reglas claras y coordinación por el canal oficial.', [
        legalBox('1. Plazo y estado', '<p>' + esc(p.returns) + '</p><p>El producto debe conservar sus accesorios, empaque y comprobante cuando corresponda. Los daños por uso indebido o intervención de terceros se evalúan de forma individual.</p>'),
        legalBox('2. Producto defectuoso', '<p>Si el equipo presenta una falla cubierta por la garantía, se coordina la revisión técnica. No se promete un reemplazo inmediato si el fabricante no lo autoriza.</p>'),
        legalBox('3. Servicio técnico', '<p>Las reparaciones se autorizan después del diagnóstico. El plazo y el costo se informan antes de intervenir. Los repuestos y su garantía dependen del proveedor.</p>'),
        legalBox('4. Cómo iniciar un caso', '<p>Escribe al grupo oficial con tu número de pedido o solicitud, el código del producto y una descripción del caso. Adjunta fotos o video si ayudan a entender la falla.</p>'),
        legalBox('5. Reembolsos', '<p>Cuando corresponda un reembolso, se coordina por el mismo medio de pago utilizado. No se marca un reembolso como realizado hasta que el proveedor o el banco lo confirmen.</p>')
      ]));
    } else if (kind === 'envios') {
      renderView(wrap('Política de envíos', 'Cobertura, costos y tiempos reales.', [
        legalBox('1. Cobertura', '<p>' + esc(s.note) + '</p><p>Lima: envío a domicilio con costo de ' + money(SHIPPING_LIMA) + ' y compra mínima de S/ ' + HOME_MIN + '. Recojo coordinado: sin costo de envío.</p>'),
        legalBox('2. Provincias', '<p>El envío a provincia se cotiza según destino, peso y courier. No se cobra un monto estimado como si fuera definitivo. La cotización se coordina por el canal oficial.</p>'),
        legalBox('3. Plazos', '<p>' + esc(s.time) + '</p><p>Los plazos dependen del courier y de la confirmación del pago. No se promete una fecha exacta antes de validar stock y destino.</p>'),
        legalBox('4. Recojo', '<p>' + esc(s.pickup) + ' El punto y horario se confirman por el canal oficial. Se recomienda revisar el equipo al momento del recojo.</p>'),
        legalBox('5. Seguimiento', '<p>Cuando el courier proporcione un número de seguimiento, se comparte por el canal de coordinación. La tienda no inventa estados de envío.</p>')
      ]));
    } else if (kind === 'cookies') {
      renderView(wrap('Política de cookies', 'Qué guardamos en tu navegador y cómo controlarlo.', [
        legalBox('1. Qué son', '<p>Las cookies y el almacenamiento local son mecanismos del navegador para recordar información. Esta tienda usa almacenamiento local para el carrito, los favoritos, las preferencias y el consentimiento.</p>'),
        legalBox('2. Categorías', '<ul><li><strong>Necesarias:</strong> carrito, favoritos, seguridad básica y consentimiento. No se pueden desactivar sin romper la tienda.</li><li><strong>Preferencias:</strong> efectos festivos, reducción de movimiento y ajustes de la interfaz.</li><li><strong>Analítica:</strong> no se carga analítica de terceros en esta versión. Si se habilita, se pedirá consentimiento antes.</li></ul>'),
        legalBox('3. Duración', '<p>El carrito, los favoritos y las preferencias permanecen hasta que los borres o limpies el almacenamiento del navegador. El consentimiento se guarda para no repetir el aviso.</p>'),
        legalBox('4. Control', '<p>Puedes aceptar solo lo necesario, configurar categorías o borrar los datos desde la configuración de tu navegador. El botón “Configurar cookies” del menú vuelve a abrir el panel de consentimiento.</p>'),
        legalBox('5. Terceros', '<p>Las cuentas y pedidos en línea se usan solo cuando están disponibles. No se incrustan píxeles publicitarios ni se venden datos. Los enlaces a WhatsApp llevan a un servicio externo con sus propias políticas.</p>')
      ]));
    } else if (kind === 'garantia') {
      renderView(wrap('Garantía', 'Cobertura, exclusiones y cómo reclamar.', [
        legalBox('1. Cobertura', '<p>' + esc(p.warranty) + '</p><p>La garantía cubre defectos de fábrica y fallas del servicio realizado dentro del plazo informado en tu comprobante. Los productos reacondicionados o con garantía de proveedor se atienden según la cobertura que informe el fabricante.</p>'),
        legalBox('2. Exclusiones', '<p>No cubre daños por caídas, golpes, líquidos, uso indebido, intervenciones de terceros o desgaste normal. En servicio técnico, el diagnóstico previo confirma la causa antes de intervenir.</p>'),
        legalBox('3. Repuestos', '<p>Los repuestos instalados conservan la garantía del proveedor y del servicio realizado, informada al momento de la entrega.</p>'),
        legalBox('4. Cómo reclamar', '<p>Registra tu caso en el <a href="#/reclamaciones">Libro de reclamaciones</a> o escríbenos por el grupo oficial con tu número de pedido, el código del producto y una descripción (con foto/video si ayuda). Respondemos por el canal oficial; no se promete un plazo que no se pueda verificar.</p>'),
        legalBox('5. Devoluciones', '<p>Consulta también <a href="#/devoluciones">Cambios y devoluciones</a> para conocer plazos y el estado requerido del producto.</p>')
      ]));
    } else {
      renderView(wrap('Soporte', 'Ayuda con la tienda, la cuenta, el pedido y Airi.', [
        legalBox('Preguntas frecuentes', (state.content.faq || []).map((f) => '<details class="gx-faq-item"><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>').join('')),
        legalBox('Canales', '<p>El grupo oficial de WhatsApp es el canal principal: <a href="' + attr(WA_GROUP) + '" target="_blank" rel="noopener">abrir grupo</a>. Para problemas de cuenta, indica el correo registrado sin enviar contraseñas.</p>'),
        legalBox('Estado de la tienda', '<p>La tienda está operativa para catálogo, carrito, favoritos y solicitudes locales. Las cuentas y pedidos en línea se habilitan cuando el servicio esté disponible. La búsqueda visual se habilita cuando el análisis de imágenes esté disponible. No se simulan pagos ni confirmaciones.</p>'),
        legalBox('Airi', '<p>Airi responde con el catálogo real y no inventa productos, precios ni stock. Si no encuentra una coincidencia, lo dice y deriva al grupo oficial. Su historial se borra al cerrar el panel.</p>')
      ]));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Panel administrativo                                               */
  /* ------------------------------------------------------------------ */
  function adminBlocked() {
    return '<div class="container"><div class="gx-page-head"><h1>Panel administrativo</h1><p>Gestión de productos, pedidos, contenido y eventos festivos.</p></div>' + cloudBlockedMarkup('El panel requiere una cuenta con permisos administrativos', 'No se habilita un panel sin verificación de permisos. No se permite auto-promoverse a administrador.') +
      '<div class="gx-legal-wrap gx-mt-lg"><div class="gx-legal-box"><h2>Requisitos para habilitarlo</h2><ul><li>Cuenta autorizada con permisos administrativos.</li><li>Verificación de permisos y registro de cambios.</li><li>Pruebas de acceso denegado para cuentas sin permisos.</li></ul><p>Mientras no se puedan verificar los permisos, el panel permanece bloqueado de forma honesta.</p></div></div></div>';
  }
  async function renderAdmin() {
    if (!state.cloudConfigured) { renderView(adminBlocked()); return; }
    if (!state.user) {
      renderView('<div class="container"><div class="gx-state"><span class="icon-wrap">' + icon('lock') + '</span><h3>Inicia sesión</h3><p>El panel administrativo requiere una cuenta con rol autorizado.</p><a class="btn btn-primary" href="#/login">Iniciar sesión</a></div></div>');
      return;
    }
    if (!state.isAdmin) {
      renderView('<div class="container"><div class="gx-state"><span class="icon-wrap">' + icon('shield') + '</span><h3>Acceso no autorizado</h3><p>Tu cuenta no tiene rol administrativo. El rol se verifica de forma segura; ocultar o mostrar botones no es seguridad. Si crees que es un error, contacta al responsable del proyecto.</p><a class="btn btn-primary" href="#/cuenta">Volver a mi cuenta</a></div></div>');
      return;
    }
    const params = state.route.params || new URLSearchParams();
    const tab = params.get('tab') || 'panel';
    const tabs = [
      { id: 'panel', label: 'Panel' },
      { id: 'productos', label: 'Productos' },
      { id: 'galeria', label: 'Galería' },
      { id: 'categorias', label: 'Categorías' },
      { id: 'anuncios', label: 'Anuncios' },
      { id: 'pedidos', label: 'Pedidos' },
      { id: 'clientes', label: 'Clientes' },
      { id: 'mensajes', label: 'Mensajes' },
      { id: 'contenido', label: 'Contenido' },
      { id: 'festivos', label: 'Festivos' },
      { id: 'vista', label: 'Vista previa' }
    ];
    renderView('<div class="container"><div class="gx-page-head"><div class="gx-between gx-wrap"><div><h1>Panel administrativo</h1><p>Sesión: ' + esc(state.user.email || '') + ' · Rol: ' + esc((state.profile && state.profile.role) || 'admin') + '</p></div><button type="button" class="btn btn-soft btn-sm" id="adminNotifBtn">' + icon('bell', 'icon-sm') + 'Notificaciones</button></div></div><div class="gx-admin-tabs">' + tabs.map((t) => '<button type="button" class="' + (t.id === tab ? 'is-active' : '') + '" data-admin-tab="' + t.id + '">' + esc(t.label) + '</button>').join('') + '</div><div id="adminBody"><div class="gx-skeleton-grid"><div class="gx-skeleton" style="height:180px"></div><div class="gx-skeleton" style="height:180px"></div></div></div></div>', function afterAdmin() {
      $('#adminNotifBtn').addEventListener('click', () => { adminNotifications(); });
      $$('[data-admin-tab]').forEach((btn) => btn.addEventListener('click', function () { navigate('admin?tab=' + btn.getAttribute('data-admin-tab')); }));
      loadAdminTab(tab);
    });
  }
  async function loadAdminTab(tab) {
    const host = $('#adminBody');
    if (!host) return;
    host.innerHTML = '<div class="gx-skeleton-grid"><div class="gx-skeleton" style="height:180px"></div></div>';
    try {
      if (tab === 'panel') await adminPanelTab(host);
      else if (tab === 'productos') await adminProductsTab(host);
      else if (tab === 'galeria') await adminGalleryTab(host);
      else if (tab === 'categorias') await adminCategoriesTab(host);
      else if (tab === 'anuncios') await adminAdsTab(host);
      else if (tab === 'pedidos') await adminOrdersTab(host);
      else if (tab === 'clientes') await adminClientsTab(host);
      else if (tab === 'mensajes') await adminMessagesTab(host);
      else if (tab === 'contenido') await adminContentTab(host);
      else if (tab === 'vista') await adminPreviewTab(host);
      else await adminFestiveTab(host);
    } catch (error) {
      host.innerHTML = '<div class="gx-notice is-error">' + icon('alert') + '<div>No se pudo cargar esta sección en este momento. Intenta de nuevo más tarde.</div></div>';
    }
  }
  function chartCard(title, sub, body) {
    return '<div class="gx-chart-card"><div class="gx-chart-head"><h3>' + esc(title) + '</h3>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' + body + '</div>';
  }
  function chartDonut(segments, center, sub) {
    const total = segments.reduce((a, s) => a + (Number(s.value) || 0), 0);
    const r = 52; const C = 2 * Math.PI * r;
    let acc = 0;
    const rings = segments.map((s) => {
      const len = total ? ((Number(s.value) || 0) / total) * C : 0;
      const ring = '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="20" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-acc).toFixed(2) + '" transform="rotate(-90 70 70)"></circle>';
      acc += len;
      return ring;
    }).join('');
    const legend = segments.map((s) => '<li><i style="background:' + s.color + '"></i><span>' + esc(s.label) + '</span><strong>' + esc(String(s.value)) + '</strong></li>').join('');
    return '<div class="gx-chart-donut"><svg viewBox="0 0 140 140" role="img" aria-label="' + attr(center + ' ' + sub) + '"><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="rgba(148,163,184,.12)" stroke-width="20"></circle>' + rings + '<text x="70" y="66" text-anchor="middle" class="gx-chart-center">' + esc(center) + '</text><text x="70" y="84" text-anchor="middle" class="gx-chart-sub">' + esc(sub) + '</text></svg><ul class="gx-chart-legend">' + legend + '</ul></div>';
  }
  function chartBars(items) {
    if (!items.length) return '<p class="gx-chart-empty">Sin datos todavía.</p>';
    const max = Math.max(1, ...items.map((i) => Number(i.value) || 0));
    return '<ul class="gx-chart-bars">' + items.map((i) => {
      const pct = Math.max(3, Math.round(((Number(i.value) || 0) / max) * 100));
      return '<li><span class="gx-bar-label">' + esc(i.label) + '</span><span class="gx-bar-track"><span class="gx-bar-fill" style="width:' + pct + '%;background:' + (i.color || '#3B82F6') + '"></span></span><strong>' + esc(i.display != null ? i.display : String(i.value)) + '</strong></li>';
    }).join('') + '</ul>';
  }
  async function adminPanelTab(host) {
    // Metricas reales desde Supabase usando la consulta admin existente (sin esquema nuevo).
    const rows = await CLOUD.adminProducts('');
    const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
    const priceOf = (r) => num(r.precio_venta != null ? r.precio_venta : r.price);
    const total = rows.length;
    const units = rows.reduce((a, r) => a + num(r.stock), 0);
    const low = rows.filter((r) => num(r.stock) > 0 && num(r.stock) <= 3).length;
    const out = rows.filter((r) => num(r.stock) <= 0).length;
    const available = Math.max(0, total - low - out);
    const value = rows.reduce((a, r) => a + priceOf(r) * num(r.stock), 0);
    const kpi = (label, val, cls) => '<div class="gx-admin-kpi ' + (cls || '') + '"><span>' + esc(label) + '</span><strong>' + val + '</strong></div>';
    let stats = {};
    try { stats = await CLOUD.adminStats(); } catch (e) { stats = {}; }
    const statCards = Object.entries(stats || {})
      .filter(([k, v]) => (typeof v === 'number' || typeof v === 'string') && String(k).length < 40)
      .slice(0, 8)
      .map(([k, v]) => '<div class="gx-admin-kpi"><span>' + esc(String(k).replace(/_/g, ' ')) + '</span><strong>' + esc(String(v)) + '</strong></div>')
      .join('');
    let orders = [];
    try { orders = await CLOUD.adminOrders(); } catch (e) { orders = []; }
    const catMap = new Map();
    rows.forEach((r) => {
      const name = (r.categorias && r.categorias.nombre) || 'Sin categoría';
      const entry = catMap.get(name) || { units: 0, value: 0 };
      entry.units += num(r.stock);
      entry.value += priceOf(r) * num(r.stock);
      catMap.set(name, entry);
    });
    const topCats = Array.from(catMap.entries()).sort((a, b) => b[1].value - a[1].value).slice(0, 6)
      .map(([name, v]) => ({ label: name, value: v.value, display: money(v.value), color: '#3B82F6' }));
    const stMap = new Map();
    orders.forEach((o) => { const s = o.status || 'sin estado'; stMap.set(s, (stMap.get(s) || 0) + 1); });
    const orderBars = Array.from(stMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([s, n]) => ({ label: statusLabel(s), value: n, display: String(n), color: '#8B5CF6' }));
    host.innerHTML = '<h2>Panel de inventario</h2>' +
      '<div class="gx-admin-kpis">' +
        kpi('Total de productos', total) +
        kpi('Unidades en stock', units) +
        kpi('Stock bajo (1-3)', low, 'is-warn') +
        kpi('Agotados', out, out > 0 ? 'is-danger' : '') +
        kpi('Valor del inventario', money(value)) +
      '</div>' +
      (statCards ? '<h3 style="margin:14px 0 6px">Estadisticas del servidor</h3><div class="gx-admin-kpis">' + statCards + '</div>' : '') +
      '<h3 style="margin:14px 0 6px">Gráficos</h3>' +
      '<div class="gx-charts">' +
        chartCard('Estado del stock', 'Productos por disponibilidad', chartDonut([
          { label: 'Disponible', value: available, color: '#34D399' },
          { label: 'Stock bajo', value: low, color: '#FCD34D' },
          { label: 'Agotado', value: out, color: '#F87171' }
        ], String(total), 'productos')) +
        chartCard('Valor por categoría', 'Top categorías · PEN', chartBars(topCats)) +
        chartCard('Pedidos por estado', orders.length + ' pedidos recientes', chartBars(orderBars)) +
      '</div>' +
      '<div class="gx-notice is-info">' + icon('info') + '<div>Datos leidos en vivo de Supabase con tu sesion administrativa. El valor usa precio de venta x unidades disponibles.</div></div>' +
      '<div class="gx-flex gx-wrap" style="margin-top:6px">' +
        '<button type="button" class="btn btn-primary" data-admin-goto="productos">Gestionar stock y precios</button>' +
        '<button type="button" class="btn btn-soft" data-admin-goto="pedidos">Revisar pedidos</button>' +
        '<button type="button" class="btn btn-ghost" data-admin-goto="contenido">Editar contenido</button>' +
        '<button type="button" class="btn btn-ghost" data-admin-goto="festivos">Sistema festivo</button>' +
      '</div>';
    $$('[data-admin-goto]').forEach((b) => b.addEventListener('click', () => navigate('admin?tab=' + b.getAttribute('data-admin-goto'))));
  }

  async function adminProductsTab(host) {
    const search = sessionStorage.getItem('galax_admin_product_search') || '';
    const rows = await CLOUD.adminProducts(search);
    let categories = [];
    try { categories = await CLOUD.adminCategories(); } catch (e) { categories = []; }
    let offerProducts = [];
    try { offerProducts = (await CLOUD.allProducts()) || []; } catch (e) { offerProducts = []; }
    const activeOffers = offerProducts.filter((p) => p.compareAt != null && p.price != null && p.compareAt > p.price);
    const promoCfg = (state.content && state.content.promotions) || {};
    const promoUntilVal = promoCfg.popupUntil ? new Date(promoCfg.popupUntil).toISOString().slice(0, 16) : '';
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Productos (' + rows.length + ')</h2><div class="gx-flex gx-wrap"><input class="input" id="adminProductSearch" style="width:min(260px,100%)" placeholder="Buscar código, nombre o marca" value="' + attr(search) + '"><button type="button" class="btn btn-soft btn-sm" id="adminProductSearchBtn">' + icon('search', 'icon-sm') + 'Buscar</button><button type="button" class="btn btn-primary btn-sm" id="adminNewProduct">' + icon('plus', 'icon-sm') + 'Nuevo producto</button></div></div>' +
      '<div class="gx-notice is-info">' + icon('info') + '<div>Edita precio y stock al instante, o abre la <strong>ficha completa</strong> (descripción, especificaciones, categoría, imagen, video, oferta y estado) igual que en la APK.</div></div>' +
      '<div class="gx-admin-table-wrap"><table class="gx-admin-table"><thead><tr><th>Código</th><th>Producto</th><th>Precio S/</th><th>Stock</th><th>Publicado</th><th>Acciones</th></tr></thead><tbody>' +
      rows.map((r) => '<tr data-product-id="' + attr(r.id) + '"><td class="gx-mono">' + esc(r.codigo || r.code || '') + '</td><td>' + esc(r.nombre || r.name || '') + '<br><small class="gx-muted">' + esc(r.marca || r.brand || '') + '</small></td><td><input class="input" type="number" min="0" step="0.01" data-admin-price value="' + attr(r.precio_venta != null ? r.precio_venta : r.price) + '"></td><td><input class="input" type="number" min="0" step="1" data-admin-stock value="' + attr(r.stock) + '"></td><td><input type="checkbox" data-admin-published ' + ((r.publicado === 1 || r.publicado === true || r.published) ? 'checked' : '') + '></td><td><div class="gx-flex gx-wrap"><button type="button" class="btn btn-primary btn-sm" data-admin-save-product>Guardar</button><button type="button" class="btn btn-soft btn-sm" data-admin-edit-product>Ficha</button><button type="button" class="btn btn-danger btn-sm" data-admin-del-product>' + icon('trash', 'icon-sm') + '</button></div></td></tr>').join('') +
      '</tbody></table></div><p class="gx-tiny gx-muted" style="margin-top:8px">El catálogo público se recarga al iniciar la página. Los cambios de precio y stock se validan nuevamente al crear un pedido.</p>' +
      '<div class="gx-summary-card gx-mt"><h3>Ventana promocional</h3><p class="gx-small gx-muted">Elige qué oferta se muestra al ingresar (una vez por sesión). Los precios de oferta se editan en la ficha de cada producto (campo “Precio oferta”); al quitarlo, la promoción termina sola.</p><div class="gx-form-grid">' +
        '<div class="field"><label for="promoCode">Producto de la ventana</label><select class="select-full" id="promoCode"><option value="">Automática: mayor descuento</option>' + activeOffers.map((o) => '<option value="' + attr(o.code) + '"' + (promoCfg.popupCode === o.code ? ' selected' : '') + '>' + esc((o.name || '').split(' — ')[0] + ' · -' + Math.round((1 - o.price / o.compareAt) * 100) + '%') + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="promoUntil">Finaliza (opcional)</label><input class="input" id="promoUntil" type="datetime-local" value="' + attr(promoUntilVal) + '"></div>' +
        '<label class="gx-filter-check"><input type="checkbox" id="promoEnabled" ' + (promoCfg.enabled !== false ? 'checked' : '') + '> Mostrar ventana de ofertas</label>' +
      '</div><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary btn-sm" id="promoSave">Guardar ventana</button></div><div class="gx-form-message" id="promoMsg" hidden></div><p class="gx-tiny gx-muted">Ofertas activas ahora: ' + (activeOffers.length ? activeOffers.length + ' producto(s) con precio de oferta.' : 'ninguna. Pon un precio de oferta en la ficha de un producto para activarla.') + '</p></div>';
    const doSearch = () => { sessionStorage.setItem('galax_admin_product_search', $('#adminProductSearch').value.trim()); loadAdminTab('productos'); };
    $('#adminProductSearchBtn').addEventListener('click', doSearch);
    $('#adminProductSearch').addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); doSearch(); } });
    const productForm = (initial) => {
      const p = initial || {};
      let specs = {};
      try { specs = typeof p.especificaciones === 'string' ? JSON.parse(p.especificaciones || '{}') : (p.especificaciones || {}); } catch (e) { specs = {}; }
      const video = specs && specs._video_url ? specs._video_url : '';
      const specsClean = Object.assign({}, specs); delete specsClean._video_url;
      const catOptions = categories.map((c) => ({ value: c.id, label: c.nombre }));
      adminModal(initial ? 'Editar ficha del producto' : 'Nuevo producto',
        '<div class="gx-form-grid">' +
          adminField('Código *', 'prodCodigo', p.codigo || '') +
          adminField('Nombre *', 'prodNombre', p.nombre || '') +
          adminField('Marca', 'prodMarca', p.marca || '') +
          adminField('Modelo', 'prodModelo', p.modelo || '') +
          adminField('Categoría *', 'prodCategoria', p.categoria_id != null ? p.categoria_id : (categories[0] ? categories[0].id : ''), { type: 'select', options: catOptions }) +
          adminField('Estado', 'prodEstado', p.estado || 'activo', { type: 'select', options: [{ value: 'activo', label: 'Activo' }, { value: 'inactivo', label: 'Inactivo' }] }) +
          adminField('Precio venta S/ *', 'prodPrecio', p.precio_venta != null ? p.precio_venta : '', { type: 'number', min: 0 }) +
          adminField('Precio oferta S/', 'prodOferta', p.precio_oferta != null ? p.precio_oferta : '', { type: 'number', min: 0 }) +
          adminField('Precio compra S/', 'prodCompra', p.precio_compra != null ? p.precio_compra : '', { type: 'number', min: 0 }) +
          adminField('Stock', 'prodStock', p.stock != null ? p.stock : 0, { type: 'number', min: 0 }) +
          adminField('Stock mínimo', 'prodStockMin', p.stock_minimo != null ? p.stock_minimo : 3, { type: 'number', min: 0 }) +
          adminField('Garantía', 'prodGarantia', p.garantia || '') +
          adminField('Imagen (URL)', 'prodImagen', p.imagen || '') +
          '<div class="field"><label for="prodImagenFile">Subir imagen</label><input class="input" id="prodImagenFile" type="file" accept="image/*"></div>' +
          adminField('Video (URL)', 'prodVideo', video) +
          adminField('Descripción', 'prodDesc', p.descripcion || '', { span: true, type: 'textarea' }) +
          adminField('Especificaciones (JSON)', 'prodSpecs', JSON.stringify(specsClean, null, 2), { span: true, type: 'textarea' }) +
          '<div class="field gx-span-2 gx-flex gx-wrap"><label class="gx-filter-check"><input type="checkbox" id="prodPublicado" ' + ((p.publicado === undefined || p.publicado === 1 || p.publicado === true) ? 'checked' : '') + '> Publicado</label><label class="gx-filter-check"><input type="checkbox" id="prodDestacado" ' + ((p.destacado === 1 || p.destacado === true) ? 'checked' : '') + '> Destacado</label><label class="gx-filter-check"><input type="checkbox" id="prodNuevo" ' + ((p.es_nuevo === 1 || p.es_nuevo === true) ? 'checked' : '') + '> Nuevo</label></div>' +
        '</div><div class="gx-form-message" id="prodMsg" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary" id="prodSave">Guardar producto</button><button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button></div>');
      $('#prodSave').addEventListener('click', async function () {
        const codigo = $('#prodCodigo').value.trim();
        const nombre = $('#prodNombre').value.trim();
        const pv = Number($('#prodPrecio').value);
        if (!codigo || !nombre || !Number.isFinite(pv) || pv < 0) { authMessage($('#prodMsg'), 'Completa código, nombre y precio de venta válidos.', 'error'); return; }
        let specsObj = {};
        try {
          const raw = $('#prodSpecs').value.trim();
          specsObj = raw ? JSON.parse(raw) : {};
          if (!specsObj || typeof specsObj !== 'object' || Array.isArray(specsObj)) throw new Error('formato');
        } catch (e) { authMessage($('#prodMsg'), 'Las especificaciones deben ser un objeto JSON válido, por ejemplo {"Procesador": "Intel i5"}.', 'error'); return; }
        const videoUrl = $('#prodVideo').value.trim();
        if (videoUrl) specsObj._video_url = videoUrl; else delete specsObj._video_url;
        if ($('#prodCategoria').value === '') { authMessage($('#prodMsg'), 'Primero crea una categoría en la pestaña Categorías.', 'error'); return; }
        const btn = $('#prodSave'); btn.disabled = true; btn.textContent = 'Guardando…';
        try {
          let imagen = $('#prodImagen').value.trim();
          const file = $('#prodImagenFile').files[0];
          if (file) imagen = await CLOUD.uploadStoreFile('product-images', 'productos', file);
          const slugify = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
          const patch = {
            codigo, nombre,
            descripcion: $('#prodDesc').value.trim(),
            marca: $('#prodMarca').value.trim() || null,
            modelo: $('#prodModelo').value.trim() || null,
            slug: slugify(nombre) || slugify(codigo),
            imagen: imagen || null,
            especificaciones: JSON.stringify(specsObj),
            garantia: $('#prodGarantia').value.trim() || null,
            precio_venta: pv,
            precio_oferta: $('#prodOferta').value === '' ? null : Number($('#prodOferta').value),
            precio_compra: $('#prodCompra').value === '' ? 0 : Number($('#prodCompra').value),
            stock: Number($('#prodStock').value) || 0,
            stock_minimo: Number($('#prodStockMin').value) || 3,
            estado: $('#prodEstado').value,
            publicado: $('#prodPublicado').checked ? 1 : 0,
            destacado: $('#prodDestacado').checked ? 1 : 0,
            es_nuevo: $('#prodNuevo').checked ? 1 : 0,
            categoria_id: $('#prodCategoria').value === '' ? null : Number($('#prodCategoria').value)
          };
          await CLOUD.saveProductFull(patch, initial ? initial.id : null);
          closeModal(); toast('Producto guardado. La web lo mostrará actualizado.', 'success'); loadAdminTab('productos');
        } catch (err) {
          const msg = String(err.message || '');
          authMessage($('#prodMsg'), /duplicate|409|unique/i.test(msg) ? 'Ya existe un producto con ese código.' : ('No se pudo guardar: ' + msg), 'error');
          btn.disabled = false; btn.textContent = 'Guardar producto';
        }
      });
    };
    $('#adminNewProduct').addEventListener('click', () => productForm(null));
    $$('[data-admin-edit-product]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-product-id]');
      const id = tr.getAttribute('data-product-id');
      btn.disabled = true; btn.textContent = 'Cargando…';
      try {
        const full = await CLOUD.productById(id);
        productForm(full || rows.find((r) => String(r.id) === String(id)));
      } catch (err) { toast('No se pudo cargar la ficha: ' + (err.message || ''), 'error'); }
      btn.disabled = false; btn.textContent = 'Ficha';
    }));
    $$('[data-admin-del-product]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-product-id]');
      const row = rows.find((r) => String(r.id) === tr.getAttribute('data-product-id'));
      if (!row) return;
      if (!window.confirm('¿Eliminar "' + (row.nombre || row.codigo || '') + '" del catálogo? Esta acción no se puede deshacer.')) return;
      btn.disabled = true;
      try { await CLOUD.deleteProduct(row.id); toast('Producto eliminado.', 'info'); loadAdminTab('productos'); }
      catch (err) { toast('No se pudo eliminar: ' + (err.message || ''), 'error'); btn.disabled = false; }
    }));
    $$('[data-admin-save-product]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-product-id]');
      if (!tr) return;
      const price = Number(tr.querySelector('[data-admin-price]').value);
      const stock = Number(tr.querySelector('[data-admin-stock]').value);
      const published = tr.querySelector('[data-admin-published]').checked;
      if (!Number.isFinite(price) || price < 0) { toast('Precio inválido.', 'error'); return; }
      if (!Number.isFinite(stock) || stock < 0) { toast('Stock inválido.', 'error'); return; }
      btn.disabled = true; btn.textContent = 'Guardando…';
      try {
        await CLOUD.updateProduct(tr.getAttribute('data-product-id'), { precio_venta: price, stock, publicado: published ? 1 : 0 });
        toast('Producto actualizado.', 'success');
      } catch (error) { toast('No se pudo guardar. Intenta de nuevo más tarde.', 'error'); }
      finally { btn.disabled = false; btn.textContent = 'Guardar'; }
    }));
    const promoSaveBtn = $('#promoSave');
    if (promoSaveBtn) promoSaveBtn.addEventListener('click', async function () {
      promoSaveBtn.disabled = true; promoSaveBtn.textContent = 'Guardando…';
      try {
        const draft = await CLOUD.loadDraft();
        const content = Object.assign({}, (draft && draft.draft) || (draft && draft.published) || state.content || {});
        const untilVal = $('#promoUntil').value;
        content.promotions = {
          enabled: $('#promoEnabled').checked,
          popupCode: $('#promoCode').value || null,
          popupUntil: untilVal ? new Date(untilVal).toISOString() : null
        };
        await CLOUD.publishContent(content, 'Ventana promocional');
        state.content = content;
        authMessage($('#promoMsg'), 'Guardado. La ventana se mostrará en la tienda al recargar (una vez por sesión).', 'ok');
        toast('Ventana promocional guardada.', 'success');
      } catch (err) {
        authMessage($('#promoMsg'), 'No se pudo guardar: ' + (err.message || ''), 'error');
      }
      promoSaveBtn.disabled = false; promoSaveBtn.textContent = 'Guardar ventana';
    });
  }
  async function adminNotifications() {
    let stats = {}; let products = []; let tickets = []; let recent = [];
    try { stats = await CLOUD.adminStats(); } catch (e) { stats = {}; }
    try { products = await CLOUD.adminProducts(''); } catch (e) { products = []; }
    try { tickets = await CLOUD.adminTickets(); } catch (e) { tickets = []; }
    try { recent = await CLOUD.recentProducts(); } catch (e) { recent = []; }
    const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
    const pending = num(stats.orders_pending);
    const low = products.filter((p) => num(p.stock) > 0 && num(p.stock) <= 3);
    const out = products.filter((p) => num(p.stock) <= 0);
    const card = (title, text, tone, action) => '<div class="gx-notif-card is-' + tone + '"><strong>' + esc(title) + '</strong><p>' + esc(text) + '</p>' + (action ? '<button type="button" class="btn btn-soft btn-sm" data-notif-go="' + attr(action) + '">Abrir</button>' : '') + '</div>';
    const items = [];
    if (pending > 0) items.push(card('Pedidos pendientes', pending + ' pedido(s) esperan confirmación.', 'warn', 'pedidos'));
    low.slice(0, 6).forEach((p) => items.push(card('Stock bajo: ' + (p.nombre || p.codigo), 'Código ' + (p.codigo || '') + ' · quedan ' + num(p.stock), 'warn', 'productos')));
    out.slice(0, 4).forEach((p) => items.push(card('Agotado: ' + (p.nombre || p.codigo), 'Código ' + (p.codigo || ''), 'danger', 'productos')));
    tickets.slice(0, 6).forEach((t) => items.push(card('Ticket ' + (t.codigo || '') + ': ' + (t.asunto || 'Soporte'), (t.estado || '') + ' · ' + (t.prioridad || '') + (t.created_at ? ' · ' + dateShort(t.created_at) : ''), 'info')));
    if (recent.length) items.push('<h3 class="gx-mt">Actividad reciente de productos</h3>');
    recent.slice(0, 6).forEach((p) => items.push(card(p.nombre || p.codigo || 'Producto', 'Stock ' + num(p.stock) + (p.updated_at ? ' · ' + dateShort(p.updated_at) : ''), 'info', 'productos')));
    adminModal('Notificaciones y actividad', items.length ? '<div class="gx-notif-list">' + items.join('') + '</div>' : '<p class="gx-muted">Sin notificaciones ni actividad reciente.</p>');
    $$('[data-notif-go]').forEach((b) => b.addEventListener('click', () => { closeModal(); navigate('admin?tab=' + b.getAttribute('data-notif-go')); }));
  }
  async function adminOrdersTab(host) {
    const rows = await CLOUD.adminOrders();
    const statuses = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'paid', 'cancelled', 'refunded'];
    host.innerHTML = '<h2>Pedidos (' + rows.length + ')</h2><div class="gx-notice is-info">' + icon('shield') + '<div><strong>No marques un pedido como pagado sin confirmación del proveedor.</strong> El estado “paid” debe reflejar una confirmación real de pago. Este panel no simula cobros.</div></div>' +
      '<div class="gx-admin-table-wrap"><table class="gx-admin-table"><thead><tr><th>Código</th><th>Cliente</th><th>Total</th><th>Pago</th><th>Fecha</th><th>Estado</th><th>Acción</th></tr></thead><tbody>' +
      rows.map((r) => '<tr data-order-id="' + attr(r.id) + '"><td class="gx-mono">' + esc(r.code) + '</td><td>' + esc(r.customer_name || '') + '<br><small class="gx-muted">' + esc(r.customer_phone || '') + '</small></td><td>' + money(r.total) + '</td><td>' + esc(r.payment_method || '') + '</td><td>' + esc(dateShort(r.created_at)) + '</td><td><select class="select" data-admin-status>' + statuses.map((s) => '<option value="' + s + '"' + (r.status === s ? ' selected' : '') + '>' + esc(statusLabel(s)) + '</option>').join('') + '</select></td><td><button type="button" class="btn btn-primary btn-sm" data-admin-save-order>Actualizar</button></td></tr>').join('') +
      '</tbody></table></div>';
    $$('[data-admin-save-order]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-order-id]');
      const status = tr.querySelector('[data-admin-status]').value;
      if (status === 'paid' && !window.confirm('¿Confirmas que el proveedor de pago verificó el abono? Si no es así, cancela y deja el pedido pendiente.')) return;
      btn.disabled = true; btn.textContent = 'Actualizando…';
      try { await CLOUD.updateOrderStatus(tr.getAttribute('data-order-id'), status); toast('Estado actualizado.', 'success'); }
      catch (error) { toast('No se pudo actualizar. Intenta de nuevo más tarde.', 'error'); }
      finally { btn.disabled = false; btn.textContent = 'Actualizar'; }
    }));
  }
  async function adminContentTab(host) {
    const draft = await CLOUD.loadDraft();
    const current = draft && draft.draft ? draft.draft : (state.content || {});
    let history = [];
    try { history = await CLOUD.contentVersions(); } catch {}
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Editor de contenido</h2><span class="badge badge-cyan">Borrador y publicación</span></div><div class="gx-admin-editor"><div><label class="label" for="adminContentJson">Contenido (JSON)</label><textarea id="adminContentJson" spellcheck="false">' + esc(JSON.stringify(current, null, 2)) + '</textarea><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-soft btn-sm" id="adminPreviewContent">' + icon('eye', 'icon-sm') + 'Previsualizar</button><button type="button" class="btn btn-primary btn-sm" id="adminSaveDraft">' + icon('upload', 'icon-sm') + 'Guardar borrador</button><button type="button" class="btn btn-violet btn-sm" id="adminPublishContent">' + icon('sparkles', 'icon-sm') + 'Publicar</button><button type="button" class="btn btn-ghost btn-sm" id="adminReloadContent">' + icon('refresh', 'icon-sm') + 'Recargar</button></div><div class="gx-form-message" id="adminContentMsg" hidden></div></div><div class="gx-admin-preview"><h3>Previsualización</h3><pre id="adminContentPreview">Pulsa “Previsualizar” para validar el JSON.</pre></div></div>' +
      '<h3 class="gx-mt-lg">Historial de versiones</h3>' + (history.length ? '<div class="gx-admin-table-wrap"><table class="gx-admin-table"><thead><tr><th>Versión</th><th>Nota</th><th>Fecha</th></tr></thead><tbody>' + history.map((h) => '<tr><td>' + esc(h.version) + '</td><td>' + esc(h.note || '') + '</td><td>' + esc(dateLong(h.created_at)) + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="gx-muted gx-small">No hay versiones registradas o la tabla no está disponible.</p>');
    const textarea = $('#adminContentJson');
    const parse = () => {
      try {
        const value = JSON.parse(textarea.value);
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('El contenido debe ser un objeto JSON.');
        return value;
      } catch (error) { authMessage($('#adminContentMsg'), 'JSON inválido. Revisa el formato y vuelve a intentar.', 'error'); return null; }
    };
    $('#adminPreviewContent').addEventListener('click', function () {
      const value = parse();
      if (!value) return;
      $('#adminContentPreview').textContent = JSON.stringify(value, null, 2);
      authMessage($('#adminContentMsg'), 'JSON válido. Revisa la previsualización antes de publicar.', 'ok');
    });
    $('#adminReloadContent').addEventListener('click', function () { loadAdminTab('contenido'); });
    $('#adminSaveDraft').addEventListener('click', async function () {
      const value = parse();
      if (!value) return;
      const note = window.prompt('Nota del borrador (opcional):', '') || null;
      try { await CLOUD.saveDraft(value, note); authMessage($('#adminContentMsg'), 'Borrador guardado. No está publicado todavía.', 'ok'); }
      catch (error) { authMessage($('#adminContentMsg'), 'No se pudo guardar. Intenta de nuevo más tarde.', 'error'); }
    });
    $('#adminPublishContent').addEventListener('click', function () {
      const value = parse();
      if (!value) return;
      openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="publishTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar">' + icon('close') + '</button><h2 id="publishTitle">¿Publicar este contenido?</h2><p>La versión publicada será visible en la tienda. Se guardará una versión en el historial. Revisa que no haya datos inventados, precios incorrectos ni información privada.</p><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary" id="confirmPublish">Sí, publicar</button><button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button></div></div></div>');
      $('#confirmPublish').addEventListener('click', async function () {
        const btn = $('#confirmPublish');
        btn.disabled = true; btn.textContent = 'Publicando…';
        try {
          const note = window.prompt('Nota de publicación (opcional):', '') || null;
          await CLOUD.publishContent(value, note);
          closeModal();
          toast('Contenido publicado.', 'success');
          loadAdminTab('contenido');
        } catch (error) { toast('No se pudo publicar. Intenta de nuevo más tarde.', 'error'); btn.disabled = false; btn.textContent = 'Sí, publicar'; }
      });
    });
  }
  const FESTIVE_ELEMENTS = {
    navidad: [{ id: 'tree', label: 'Árboles' }, { id: 'snowman', label: 'Muñecos de nieve' }, { id: 'santa', label: 'Papá Noel' }, { id: 'gift', label: 'Regalos' }, { id: 'bell', label: 'Campanas' }, { id: 'candy', label: 'Dulces' }, { id: 'bow', label: 'Lazos' }, { id: 'star', label: 'Estrellas' }, { id: 'snow', label: 'Copos de nieve' }, { id: 'sock', label: 'Calcetines' }, { id: 'deer', label: 'Renos' }, { id: 'cookie', label: 'Galletas' }],
    anonuevo: [{ id: 'party', label: 'Fiestas' }, { id: 'confetti', label: 'Confeti' }, { id: 'glass', label: 'Brindis' }, { id: 'spark', label: 'Destellos' }, { id: 'star', label: 'Estrellas' }, { id: 'dot', label: 'Puntos' }],
    sanvalentin: [{ id: 'heart', label: 'Corazones' }, { id: 'heart2', label: 'Corazones rojos' }, { id: 'love', label: 'Flechas' }, { id: 'rose', label: 'Rosas' }, { id: 'spark', label: 'Destellos' }],
    halloween: [{ id: 'pumpkin', label: 'Calabazas' }, { id: 'bat', label: 'Murciélagos' }, { id: 'ghost', label: 'Fantasmas' }, { id: 'spider', label: 'Arañas' }, { id: 'web', label: 'Telarañas' }, { id: 'candy', label: 'Dulces' }, { id: 'star', label: 'Estrellas' }],
    pascua: [{ id: 'chick', label: 'Pollitos' }, { id: 'egg', label: 'Huevos' }, { id: 'flower', label: 'Flores' }, { id: 'tulip', label: 'Tulipanes' }, { id: 'butterfly', label: 'Mariposas' }],
    fiestaspatrias: [{ id: 'star', label: 'Estrellas' }, { id: 'dot', label: 'Puntos' }, { id: 'trumpet', label: 'Trompetas' }, { id: 'party', label: 'Fiestas' }]
  };
  async function adminFestiveTab(host) {
    const events = await CLOUD.listFestive();
    let festiveCfg = null;
    try { const row = await CLOUD.loadFestiveConfig(); festiveCfg = row && row.config ? row.config : null; } catch (e) { festiveCfg = null; }
    const fx = (festiveCfg && festiveCfg.effects) || {};
    const schedule = Array.isArray(festiveCfg && festiveCfg.schedule) ? festiveCfg.schedule : [];
    const celebrations = [
      { id: 'navidad', label: 'Navidad' },
      { id: 'anonuevo', label: 'Año Nuevo' },
      { id: 'halloween', label: 'Halloween' },
      { id: 'sanvalentin', label: 'San Valentín' },
      { id: 'pascua', label: 'Pascua' },
      { id: 'fiestaspatrias', label: 'Fiestas Patrias' }
    ];
    const manual = (festiveCfg && festiveCfg.manualCelebration) || 'none';
    const savedManualRaw = festiveCfg && Array.isArray(festiveCfg.manualCelebrations) ? festiveCfg.manualCelebrations : null;
    const selectedManual = celebrations.map((c) => c.id).filter((id) => savedManualRaw ? savedManualRaw.indexOf(id) >= 0 : manual === id);
    const storedMode = festiveCfg && festiveCfg.festiveMode;
    const mode = storedMode === 'normal' || manual === 'normal' ? 'normal' : (storedMode === 'manual' || (!storedMode && selectedManual.length) ? 'manual' : 'auto');
    const speedVal = Math.min(10, Math.max(1, Math.round(Number(festiveCfg && festiveCfg.fallSpeed) || 5)));
    const intVal = Math.min(10, Math.max(1, Math.round(Number(festiveCfg && festiveCfg.fallIntensity) || 5)));
    const configCard = festiveCfg ? '<div class="gx-summary-card gx-mt" id="festiveConfigCard">' +
      '<div class="gx-between gx-wrap"><h3>Modo festivo</h3><span class="badge badge-cyan">Motor de la APK</span></div>' +
      '<label class="gx-filter-check"><input type="checkbox" id="fcMaster" ' + (festiveCfg.masterEnabled !== false ? 'checked' : '') + '> Modo festivo activado</label>' +
      '<input type="hidden" id="fcMode" value="' + attr(mode) + '">' +
      '<div class="gx-admin-tabs" id="fcModes" style="margin-top:10px">' + [['auto', 'Automático'], ['manual', 'Manual'], ['normal', 'Normal']].map(([v, l]) => '<button type="button" data-fc-mode="' + v + '" class="' + (mode === v ? 'is-active' : '') + '">' + l + '</button>').join('') + '</div>' +
      '<p class="gx-small gx-muted">Automático: según el calendario. Manual: marca una o varias festividades y se muestran hoy. Normal: página limpia sin adornos ni efectos.</p>' +
      '<div id="fcManualBox" style="margin-top:6px;' + (mode === 'manual' ? '' : 'display:none') + '"><p class="gx-small gx-muted" style="margin:0 0 6px">Festividades activas en modo manual:</p><div class="gx-form-grid">' + celebrations.map((c) => '<label class="gx-filter-check"><input type="checkbox" data-fc-manual-celebration="' + attr(c.id) + '" ' + (selectedManual.indexOf(c.id) >= 0 ? 'checked' : '') + '> ' + esc(c.label) + '</label>').join('') + '</div></div>' +
      '<label class="gx-filter-check" style="margin-top:8px"><input type="checkbox" id="fcAutoSchedule" ' + (festiveCfg.autoSchedule !== false ? 'checked' : '') + '> Activación automática por fechas (America/Lima)</label>' +
      '<h4 style="margin:10px 0 4px">Programación (fechas MM-DD)</h4><div class="gx-stack">' + celebrations.map((c) => {
        const s = schedule.find((it) => it.celebration === c.id) || {};
        return '<div class="gx-flex gx-wrap" data-fc-schedule="' + c.id + '" style="align-items:center;gap:8px"><label class="gx-filter-check"><input type="checkbox" data-fc-sch-enabled ' + (s.enabled !== false ? 'checked' : '') + '> ' + esc(c.label) + '</label><input class="input" data-fc-sch-start style="width:86px" maxlength="5" placeholder="MM-DD" value="' + attr(s.startMMDD || '') + '"><input class="input" data-fc-sch-end style="width:86px" maxlength="5" placeholder="MM-DD" value="' + attr(s.endMMDD || '') + '"></div>';
      }).join('') + '</div>' +
      '<h4 style="margin:12px 0 4px">Efectos elegantes</h4><div class="gx-form-grid">' +
      '<label class="gx-filter-check"><input type="checkbox" id="fcVisual" ' + (fx.visual !== false ? 'checked' : '') + '> Efectos visuales (elementos que caen)</label>' +
      '<label class="gx-filter-check"><input type="checkbox" id="fcSounds" ' + (fx.sounds !== false ? 'checked' : '') + '> Música festiva</label>' +
      '<div class="field"><label for="fcSpeed">Velocidad de caída: ' + speedVal + '/10</label><input type="range" id="fcSpeed" min="1" max="10" step="1" value="' + speedVal + '"></div>' +
      '<div class="field"><label for="fcIntensity">Intensidad: ' + intVal + '/10</label><input type="range" id="fcIntensity" min="1" max="10" step="1" value="' + intVal + '"></div>' +
      '</div>' +
      '<h4 style="margin:12px 0 4px">Elementos por festividad</h4>' +
      celebrations.map((celItem) => {
        const saved = (festiveCfg.fallItems || {})[celItem.id];
        const opts = FESTIVE_ELEMENTS[celItem.id] || [];
        return '<details class="gx-faq-item"><summary>' + esc(celItem.label) + '</summary><div class="gx-flex gx-wrap" style="padding:8px 0">' + opts.map((op) => '<label class="gx-filter-check"><input type="checkbox" data-fall-item="' + op.id + '" data-fall-cel="' + celItem.id + '" ' + (!saved || saved.indexOf(op.id) >= 0 ? 'checked' : '') + '> ' + esc(op.label) + '</label>').join('') + '</div></details>';
      }).join('') +
      '<button type="button" class="btn btn-primary btn-sm gx-mt" id="fcSave">Guardar configuración</button><div class="gx-form-message" id="fcMsg" hidden></div></div>' : '';
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Eventos festivos (' + (events || []).length + ')</h2><button type="button" class="btn btn-primary btn-sm" id="adminNewFestive">' + icon('plus', 'icon-sm') + 'Nuevo evento</button></div><div class="gx-notice is-info">' + icon('info') + '<div>Los eventos se guardan para la tienda. Respeta el movimiento reducido y no bloquees la navegación. Los efectos son decorativos, no sustituyen campañas reales.</div></div>' + configCard +
      '<div class="gx-stack">' + ((events || []).length ? events.map((e) => '<details class="gx-faq-item"><summary>' + esc(e.name || e.id) + ' · ' + esc(e.start_at || '') + ' → ' + esc(e.end_at || '') + ' · ' + (e.enabled ? 'Activo' : 'Inactivo') + '</summary><div class="gx-admin-editor"><div><textarea data-festive-json="' + attr(e.id) + '" spellcheck="false">' + esc(JSON.stringify({
        name: e.name, theme: e.theme, effect: e.effect, message: e.message, cta: { text: e.cta_text, url: e.cta_url },
        colors: e.colors, density: e.density, priority: e.priority, start: e.start_at, end: e.end_at, enabled: e.enabled, id: 'db-' + e.id
      }, null, 2)) + '</textarea><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary btn-sm" data-festive-save="' + attr(e.id) + '">Guardar</button><button type="button" class="btn btn-danger btn-sm" data-festive-delete="' + attr(e.id) + '">Eliminar</button></div></div></div></details>').join('') : '<p class="gx-muted">No hay eventos guardados. Puedes crear uno nuevo.</p>') + '</div>';
    $('#adminNewFestive').addEventListener('click', function () {
      openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="festiveTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar">' + icon('close') + '</button><h2 id="festiveTitle">Nuevo evento festivo</h2><div class="gx-admin-editor"><textarea id="newFestiveJson" spellcheck="false" style="min-height:300px">' + esc(JSON.stringify({
        name: 'Nuevo evento', theme: 'galax', effect: 'spark', message: '', cta: { text: 'Ver catálogo', url: '#/catalogo' },
        colors: ['#22d3ee', '#8b5cf6', '#ffffff'], density: 40, priority: 50,
        start: new Date().toISOString(), end: new Date(Date.now() + 7 * 864e5).toISOString(), enabled: false
      }, null, 2)) + '</textarea></div><div class="gx-form-message" id="newFestiveMsg" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary" id="saveNewFestive">Guardar evento</button><button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button></div></div></div>');
      $('#saveNewFestive').addEventListener('click', async function () {
        try {
          const event = JSON.parse($('#newFestiveJson').value);
          await CLOUD.saveFestive(event);
          closeModal(); toast('Evento guardado.', 'success'); loadAdminTab('festivos');
        } catch (error) { authMessage($('#newFestiveMsg'), 'No se pudo guardar. Intenta de nuevo más tarde.', 'error'); }
      });
    });
    $$('[data-festive-save]').forEach((btn) => btn.addEventListener('click', async function () {
      const id = btn.getAttribute('data-festive-save');
      const area = $('[data-festive-json="' + id + '"]');
      try {
        const event = JSON.parse(area.value);
        await CLOUD.saveFestive(event);
        toast('Evento actualizado.', 'success');
        loadAdminTab('festivos');
      } catch (error) { toast('No se pudo guardar. Intenta de nuevo más tarde.', 'error'); }
    }));
    $$('[data-festive-delete]').forEach((btn) => btn.addEventListener('click', async function () {
      if (!window.confirm('¿Eliminar este evento festivo? No se eliminan pedidos ni cuentas.')) return;
      try { await CLOUD.deleteFestive(btn.getAttribute('data-festive-delete')); toast('Evento eliminado.', 'info'); loadAdminTab('festivos'); }
      catch (error) { toast('No se pudo eliminar. Intenta de nuevo más tarde.', 'error'); }
    }));
    if (festiveCfg) {
      $$('[data-fc-mode]').forEach((btn) => btn.addEventListener('click', function () {
        $$('[data-fc-mode]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        $('#fcMode').value = btn.getAttribute('data-fc-mode');
        $('#fcManualBox').style.display = btn.getAttribute('data-fc-mode') === 'manual' ? '' : 'none';
      }));
      $('#fcSave').addEventListener('click', async function () {
        const btn = $('#fcSave'); btn.disabled = true; btn.textContent = 'Guardando…';
        const mode = $('#fcMode').value;
        const selectedManualNext = celebrations.map((c) => document.querySelector('[data-fc-manual-celebration="' + c.id + '"]')).filter((b) => b && b.checked).map((b) => b.getAttribute('data-fc-manual-celebration'));
        const validDate = (v) => !v || /^\d{2}-\d{2}$/.test(v);
        const scheduleRows = $$('[data-fc-schedule]').map((row) => {
          const celebration = row.getAttribute('data-fc-schedule');
          return {
            id: 's-' + celebration,
            celebration,
            enabled: row.querySelector('[data-fc-sch-enabled]').checked,
            startMMDD: row.querySelector('[data-fc-sch-start]').value.trim(),
            endMMDD: row.querySelector('[data-fc-sch-end]').value.trim()
          };
        });
        const invalid = scheduleRows.find((s) => !validDate(s.startMMDD) || !validDate(s.endMMDD));
        if (invalid) { authMessage($('#fcMsg'), 'Las fechas deben tener el formato MM-DD (por ejemplo 12-05).', 'error'); btn.disabled = false; btn.textContent = 'Guardar configuración'; return; }
        const known = scheduleRows.map((s) => s.celebration);
        const preserved = (festiveCfg.schedule || []).filter((s) => known.indexOf(s.celebration) < 0);
        const effects = Object.assign({}, festiveCfg.effects, {
          visual: $('#fcVisual').checked,
          sounds: $('#fcSounds').checked,
          decorations: false,
          lights: false,
          particles: false,
          animations: false,
          snow: false
        });
        const fallItemsNext = Object.assign({}, festiveCfg.fallItems || {});
        celebrations.forEach((celItem) => {
          const boxes = $$('[data-fall-cel="' + celItem.id + '"]');
          fallItemsNext[celItem.id] = boxes.filter((b) => b.checked).map((b) => b.getAttribute('data-fall-item'));
        });
        const next = Object.assign({}, festiveCfg, {
          masterEnabled: $('#fcMaster').checked,
          autoSchedule: mode === 'auto' ? true : (mode === 'manual' ? false : $('#fcAutoSchedule').checked),
          festiveMode: mode,
          manualCelebrations: selectedManualNext,
          manualCelebration: mode === 'normal' ? 'normal' : (mode === 'manual' ? (selectedManualNext[0] || 'none') : 'none'),
          schedule: scheduleRows.concat(preserved),
          mascotEnabled: false,
          mostrarMascotaFestiva: false,
          fallSpeed: Number($('#fcSpeed').value) || 5,
          fallIntensity: Number($('#fcIntensity').value) || 5,
          fallItems: fallItemsNext,
          effects: effects
        });
        try {
          await CLOUD.saveFestiveConfig(next);
          festiveCfg = next;
          if (window.GALAX_FESTIVE && window.GALAX_FESTIVE.refresh) window.GALAX_FESTIVE.refresh();
          toast('Configuración festiva guardada.', 'success');
        } catch (err) { authMessage($('#fcMsg'), 'No se pudo guardar: ' + (err.message || ''), 'error'); }
        btn.disabled = false; btn.textContent = 'Guardar configuración';
      });
    }
  }

  /* ------------------------- Módulos portados de la APK admin ------------------------- */
  function adminField(label, id, value, opts) {
    const o = opts || {};
    const input = o.type === 'textarea'
      ? '<textarea class="input" id="' + id + '"' + (o.placeholder ? ' placeholder="' + attr(o.placeholder) + '"' : '') + '>' + esc(value == null ? '' : value) + '</textarea>'
      : o.type === 'select'
        ? '<select class="select" id="' + id + '">' + (o.options || []).map((op) => '<option value="' + attr(op.value) + '"' + (String(op.value) === String(value) ? ' selected' : '') + '>' + esc(op.label) + '</option>').join('') + '</select>'
        : '<input class="input" id="' + id + '" type="' + (o.type || 'text') + '"' + (o.placeholder ? ' placeholder="' + attr(o.placeholder) + '"' : '') + (o.min != null ? ' min="' + attr(o.min) + '"' : '') + ' value="' + attr(value == null ? '' : value) + '">';
    return '<div class="field' + (o.span ? ' gx-span-2' : '') + '"><label for="' + id + '">' + esc(label) + '</label>' + input + '</div>';
  }
  function adminModal(title, bodyHtml) {
    openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="adminModalTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar">' + icon('close') + '</button><h2 id="adminModalTitle">' + esc(title) + '</h2>' + bodyHtml + '</div></div>');
  }
  async function adminCategoriesTab(host) {
    let rows = []; let error = '';
    try { rows = await CLOUD.adminCategories(); } catch (e) { error = e.message || ''; }
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Categorías (' + rows.length + ')</h2><button type="button" class="btn btn-primary btn-sm" id="adminNewCategory">' + icon('plus', 'icon-sm') + 'Nueva categoría</button></div>' +
      (error ? '<div class="gx-notice is-error">' + icon('alert') + '<div>No se pudieron cargar las categorías: ' + esc(error) + '</div></div>' : '') +
      (rows.length ? '<div class="gx-admin-table-wrap"><table class="gx-admin-table"><thead><tr><th>Nombre</th><th>Slug</th><th>Estado</th><th>Color</th><th>Acciones</th></tr></thead><tbody>' +
        rows.map((r) => '<tr data-cat-id="' + attr(r.id) + '"><td><strong>' + esc(r.nombre || '') + '</strong><br><small class="gx-muted">' + esc(r.descripcion || '') + '</small></td><td class="gx-mono">' + esc(r.slug || '') + '</td><td><span class="badge ' + (r.estado === 'activo' ? 'badge-green' : 'badge-red') + '">' + esc(r.estado || 'activo') + '</span></td><td>' + (r.color ? '<span class="gx-color-dot" style="background:' + attr(r.color) + '"></span> ' + esc(r.color) : '—') + '</td><td><div class="gx-flex"><button type="button" class="btn btn-soft btn-sm" data-cat-edit>Editar</button><button type="button" class="btn btn-danger btn-sm" data-cat-del>Eliminar</button></div></td></tr>').join('') +
        '</tbody></table></div>' : '<p class="gx-muted">No hay categorías registradas.</p>');
    const form = (initial) => {
      const c = initial || { nombre: '', slug: '', descripcion: '', icono: '', color: '#2563EB', estado: 'activo' };
      adminModal(initial ? 'Editar categoría' : 'Nueva categoría',
        '<div class="gx-form-grid">' +
          adminField('Nombre *', 'catNombre', c.nombre) +
          adminField('Slug (URL)', 'catSlug', c.slug, { placeholder: 'se genera del nombre si lo dejas vacío' }) +
          adminField('Descripción', 'catDesc', c.descripcion, { span: true }) +
          adminField('Icono', 'catIcon', c.icono, { placeholder: 'ej. laptop' }) +
          adminField('Color', 'catColor', c.color || '#2563EB', { type: 'color' }) +
          adminField('Estado', 'catEstado', c.estado || 'activo', { type: 'select', options: [{ value: 'activo', label: 'Activo' }, { value: 'inactivo', label: 'Inactivo' }] }) +
        '</div><div class="gx-form-message" id="catMsg" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary" id="catSave">Guardar</button><button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button></div>');
      $('#catSave').addEventListener('click', async function () {
        const nombre = $('#catNombre').value.trim();
        if (!nombre) { authMessage($('#catMsg'), 'El nombre es obligatorio.', 'error'); return; }
        const slug = $('#catSlug').value.trim() || nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        const patch = { nombre, slug, descripcion: $('#catDesc').value.trim() || null, icono: $('#catIcon').value.trim() || null, color: $('#catColor').value || null, estado: $('#catEstado').value };
        const btn = $('#catSave'); btn.disabled = true; btn.textContent = 'Guardando…';
        try { await CLOUD.saveCategory(patch, initial ? initial.id : null); closeModal(); toast('Categoría guardada.', 'success'); loadAdminTab('categorias'); }
        catch (err) { authMessage($('#catMsg'), 'No se pudo guardar: ' + (err.message || 'intenta de nuevo.'), 'error'); btn.disabled = false; btn.textContent = 'Guardar'; }
      });
    };
    $('#adminNewCategory').addEventListener('click', () => form(null));
    $$('[data-cat-edit]').forEach((btn) => btn.addEventListener('click', function () {
      const tr = btn.closest('[data-cat-id]');
      const row = rows.find((r) => String(r.id) === tr.getAttribute('data-cat-id'));
      if (row) form(row);
    }));
    $$('[data-cat-del]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-cat-id]');
      const row = rows.find((r) => String(r.id) === tr.getAttribute('data-cat-id'));
      if (!row) return;
      if (!window.confirm('¿Eliminar la categoría “' + (row.nombre || '') + '”? Los productos que la usan podrían quedar sin categoría.')) return;
      try { await CLOUD.deleteCategory(row.id); toast('Categoría eliminada.', 'info'); loadAdminTab('categorias'); }
      catch (err) { toast('No se pudo eliminar: ' + (err.message || 'intenta de nuevo.'), 'error'); }
    }));
  }
  async function adminGalleryTab(host) {
    let products = []; let error = '';
    try { products = await CLOUD.adminProducts(''); } catch (e) { error = e.message || ''; }
    if (!products.length) { host.innerHTML = '<h2>Galería y videos</h2>' + (error ? '<div class="gx-notice is-error">' + icon('alert') + '<div>' + esc(error) + '</div></div>' : '<p class="gx-muted">No hay productos para mostrar.</p>'); return; }
    let selected = sessionStorage.getItem('galax_admin_gallery_product');
    if (!selected || !products.some((p) => String(p.id) === String(selected))) selected = String(products[0].id);
    const prod = products.find((p) => String(p.id) === String(selected));
    let media = [];
    try { media = await CLOUD.productMedia(Number(selected)); } catch (e) { error = e.message || ''; }
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Galería y videos</h2><select class="select" id="galleryProduct" style="min-width:min(340px,100%)">' + products.map((p) => '<option value="' + attr(p.id) + '"' + (String(p.id) === String(selected) ? ' selected' : '') + '>' + esc((p.codigo || '') + ' · ' + (p.nombre || '')) + '</option>').join('') + '</select></div>' +
      '<div class="gx-notice is-info">' + icon('info') + '<div>Multimedia de <strong>' + esc(prod.nombre || '') + '</strong>. La foto marcada como principal se usa como imagen del producto en el catálogo.</div></div>' +
      (error ? '<div class="gx-notice is-error">' + icon('alert') + '<div>No se pudo cargar la multimedia: ' + esc(error) + '</div></div>' : '') +
      '<div class="gx-media-grid">' +
        media.map((m) => '<div class="gx-media-card" data-media-id="' + attr(m.id) + '"><div class="gx-media-preview">' + (m.tipo === 'video' ? '<video src="' + attr(m.url) + '" muted playsinline controls></video>' : '<img src="' + attr(m.url) + '" alt="" loading="lazy">') + (m.es_principal ? '<span class="gx-media-badge">Principal</span>' : '') + '</div><div class="gx-media-meta"><span class="gx-mono gx-tiny">' + esc(m.tipo) + ' · orden ' + esc(String(m.orden)) + '</span><div class="gx-flex gx-wrap"><button type="button" class="btn btn-ghost btn-sm" data-media-principal>Principal</button><button type="button" class="btn btn-ghost btn-sm" data-media-cover>Usar como imagen</button><button type="button" class="btn btn-danger btn-sm" data-media-del>' + icon('trash', 'icon-sm') + '</button></div></div></div>').join('') +
        '<div class="gx-media-add"><h3>Agregar multimedia</h3>' +
          adminField('Tipo', 'mediaTipo', 'foto', { type: 'select', options: [{ value: 'foto', label: 'Foto' }, { value: 'video', label: 'Video' }] }) +
          adminField('URL', 'mediaUrl', '', { placeholder: 'https://...' }) +
          '<div class="field"><label for="mediaFile">Archivo (opcional)</label><input class="input" id="mediaFile" type="file" accept="image/*,video/*"></div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="mediaAddBtn">' + icon('plus', 'icon-sm') + 'Agregar</button>' +
          '<div class="gx-form-message" id="mediaMsg" hidden></div>' +
        '</div>' +
      '</div>';
    $('#galleryProduct').addEventListener('change', function () { sessionStorage.setItem('galax_admin_gallery_product', this.value); loadAdminTab('galeria'); });
    $$('[data-media-principal]').forEach((btn) => btn.addEventListener('click', async function () {
      const id = btn.closest('[data-media-id]').getAttribute('data-media-id');
      btn.disabled = true;
      try {
        await Promise.all(media.filter((m) => m.es_principal && String(m.id) !== String(id)).map((m) => CLOUD.updateMedia(m.id, 'es_principal', false)));
        await CLOUD.updateMedia(id, 'es_principal', true);
        toast('Foto principal actualizada.', 'success'); loadAdminTab('galeria');
      } catch (err) { toast('No se pudo actualizar: ' + (err.message || ''), 'error'); btn.disabled = false; }
    }));
    $$('[data-media-cover]').forEach((btn) => btn.addEventListener('click', async function () {
      const id = btn.closest('[data-media-id]').getAttribute('data-media-id');
      const item = media.find((m) => String(m.id) === String(id));
      if (!item) return;
      try { await CLOUD.setProductoImagen(Number(selected), item.url); toast('Imagen del producto actualizada.', 'success'); }
      catch (err) { toast('No se pudo actualizar: ' + (err.message || ''), 'error'); }
    }));
    $$('[data-media-del]').forEach((btn) => btn.addEventListener('click', async function () {
      const id = btn.closest('[data-media-id]').getAttribute('data-media-id');
      if (!window.confirm('¿Eliminar este archivo de la galería del producto?')) return;
      try { await CLOUD.deleteMedia(id); toast('Archivo eliminado.', 'info'); loadAdminTab('galeria'); }
      catch (err) { toast('No se pudo eliminar: ' + (err.message || ''), 'error'); }
    }));
    $('#mediaAddBtn').addEventListener('click', async function () {
      const tipo = $('#mediaTipo').value;
      const file = $('#mediaFile').files[0];
      let url = $('#mediaUrl').value.trim();
      const btn = $('#mediaAddBtn'); btn.disabled = true; btn.textContent = 'Agregando…';
      try {
        if (file) url = await CLOUD.uploadStoreFile(tipo === 'video' ? 'product-videos' : 'product-images', 'productos', file);
        if (!url) { authMessage($('#mediaMsg'), 'Escribe una URL o elige un archivo.', 'error'); btn.disabled = false; btn.innerHTML = icon('plus', 'icon-sm') + 'Agregar'; return; }
        await CLOUD.addMedia({ producto_id: Number(selected), tipo, url, orden: media.length, es_principal: media.length === 0 });
        toast('Multimedia agregada.', 'success'); loadAdminTab('galeria');
      } catch (err) { authMessage($('#mediaMsg'), 'No se pudo agregar: ' + (err.message || ''), 'error'); btn.disabled = false; btn.innerHTML = icon('plus', 'icon-sm') + 'Agregar'; }
    });
  }
  async function adminAdsTab(host) {
    let rows = []; let error = '';
    try { rows = await CLOUD.adminAds(); } catch (e) { error = e.message || ''; }
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Anuncios y promociones (' + rows.length + ')</h2><button type="button" class="btn btn-primary btn-sm" id="adminNewAd">' + icon('plus', 'icon-sm') + 'Nuevo anuncio</button></div>' +
      (error ? '<div class="gx-notice is-error">' + icon('alert') + '<div>No se pudieron cargar los anuncios: ' + esc(error) + '</div></div>' : '') +
      (rows.length ? '<div class="gx-admin-table-wrap"><table class="gx-admin-table"><thead><tr><th>Vista</th><th>Título</th><th>Tipo</th><th>Activo</th><th>Orden</th><th>Fechas</th><th>Acciones</th></tr></thead><tbody>' +
        rows.map((a) => '<tr data-ad-id="' + attr(a.id) + '"><td>' + (a.imagen_url ? '<img src="' + attr(a.imagen_url) + '" alt="" style="width:56px;height:40px;object-fit:cover;border-radius:6px;background:#060911">' : a.video_url ? icon('video') : '—') + '</td><td><strong>' + esc(a.titulo || '') + '</strong><br><small class="gx-muted">' + esc(a.descripcion || '') + '</small></td><td>' + esc(a.tipo || 'banner') + '</td><td><input type="checkbox" data-ad-active ' + (a.activo ? 'checked' : '') + '></td><td>' + esc(String(a.orden == null ? 0 : a.orden)) + '</td><td class="gx-small">' + esc(a.inicio || 'siempre') + '<br>' + esc(a.fin || '') + '</td><td><div class="gx-flex"><button type="button" class="btn btn-soft btn-sm" data-ad-edit>Editar</button><button type="button" class="btn btn-danger btn-sm" data-ad-del>Eliminar</button></div></td></tr>').join('') +
        '</tbody></table></div>' : '<p class="gx-muted">No hay anuncios registrados.</p>');
    const form = (initial) => {
      const a = initial || { titulo: '', descripcion: '', imagen_url: '', video_url: '', enlace_url: '', tipo: 'banner', activo: true, orden: 0, inicio: '', fin: '' };
      adminModal(initial ? 'Editar anuncio' : 'Nuevo anuncio',
        '<div class="gx-form-grid">' +
          adminField('Título *', 'adTitulo', a.titulo) +
          adminField('Tipo', 'adTipo', a.tipo || 'banner', { type: 'select', options: [{ value: 'banner', label: 'Banner' }, { value: 'popup', label: 'Popup' }, { value: 'hero', label: 'Hero' }, { value: 'video', label: 'Video' }] }) +
          adminField('Descripción', 'adDesc', a.descripcion, { span: true, type: 'textarea' }) +
          adminField('Enlace', 'adLink', a.enlace_url, { placeholder: 'https:// o #/catalogo' }) +
          adminField('Orden', 'adOrden', a.orden == null ? 0 : a.orden, { type: 'number', min: 0 }) +
          adminField('Imagen (URL)', 'adImg', a.imagen_url, { placeholder: 'https://...' }) +
          '<div class="field"><label for="adImgFile">Subir imagen</label><input class="input" id="adImgFile" type="file" accept="image/*"></div>' +
          adminField('Video (URL)', 'adVideo', a.video_url, { placeholder: 'https://...' }) +
          '<div class="field"><label for="adVideoFile">Subir video</label><input class="input" id="adVideoFile" type="file" accept="video/*"></div>' +
          adminField('Inicio', 'adInicio', (a.inicio || '').slice(0, 10), { type: 'date' }) +
          adminField('Fin', 'adFin', (a.fin || '').slice(0, 10), { type: 'date' }) +
          '<div class="field gx-span-2"><label class="gx-filter-check"><input type="checkbox" id="adActivo" ' + (a.activo ? 'checked' : '') + '> Anuncio activo</label></div>' +
        '</div><div class="gx-form-message" id="adMsg" hidden></div><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary" id="adSave">Guardar</button><button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button></div>');
      $('#adSave').addEventListener('click', async function () {
        const titulo = $('#adTitulo').value.trim();
        if (!titulo) { authMessage($('#adMsg'), 'El título es obligatorio.', 'error'); return; }
        const btn = $('#adSave'); btn.disabled = true; btn.textContent = 'Guardando…';
        try {
          let img = $('#adImg').value.trim();
          let vid = $('#adVideo').value.trim();
          const fImg = $('#adImgFile').files[0];
          const fVid = $('#adVideoFile').files[0];
          if (fImg) img = await CLOUD.uploadStoreFile('product-images', 'anuncios', fImg);
          if (fVid) vid = await CLOUD.uploadStoreFile('product-videos', 'anuncios', fVid);
          await CLOUD.saveAd({
            titulo,
            descripcion: $('#adDesc').value.trim() || null,
            tipo: $('#adTipo').value,
            enlace_url: $('#adLink').value.trim() || null,
            orden: Number($('#adOrden').value) || 0,
            activo: $('#adActivo').checked,
            inicio: $('#adInicio').value || null,
            fin: $('#adFin').value || null,
            imagen_url: img || null,
            video_url: vid || null
          }, initial ? initial.id : null);
          closeModal(); toast('Anuncio guardado.', 'success'); loadAdminTab('anuncios');
        } catch (err) { authMessage($('#adMsg'), 'No se pudo guardar: ' + (err.message || ''), 'error'); btn.disabled = false; btn.textContent = 'Guardar'; }
      });
    };
    $('#adminNewAd').addEventListener('click', () => form(null));
    $$('[data-ad-edit]').forEach((btn) => btn.addEventListener('click', function () {
      const tr = btn.closest('[data-ad-id]');
      const row = rows.find((r) => String(r.id) === tr.getAttribute('data-ad-id'));
      if (row) form(row);
    }));
    $$('[data-ad-del]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-ad-id]');
      const row = rows.find((r) => String(r.id) === tr.getAttribute('data-ad-id'));
      if (!row) return;
      if (!window.confirm('¿Eliminar el anuncio “' + (row.titulo || '') + '”?')) return;
      try { await CLOUD.deleteAd(row.id); toast('Anuncio eliminado.', 'info'); loadAdminTab('anuncios'); }
      catch (err) { toast('No se pudo eliminar: ' + (err.message || ''), 'error'); }
    }));
    $$('[data-ad-active]').forEach((chk) => chk.addEventListener('change', async function () {
      const tr = chk.closest('[data-ad-id]');
      try { await CLOUD.saveAd({ activo: chk.checked }, tr.getAttribute('data-ad-id')); toast(chk.checked ? 'Anuncio activado.' : 'Anuncio desactivado.', 'success'); }
      catch (err) { chk.checked = !chk.checked; toast('No se pudo actualizar: ' + (err.message || ''), 'error'); }
    }));
  }
  async function adminClientsTab(host) {
    let rows = []; let seen = {}; let error = '';
    try { rows = await CLOUD.adminProfiles(); } catch (e) { error = e.message || ''; }
    try { seen = await CLOUD.presenceLastSeen(); } catch (e) { seen = {}; }
    const lastLabel = (id) => {
      const ms = seen[id];
      if (!ms) return 'Sin registro';
      if (Date.now() - ms < 5 * 60 * 1000) return 'En línea';
      return dateShort(new Date(ms).toISOString());
    };
    host.innerHTML = '<h2>Clientes registrados (' + rows.length + ')</h2>' +
      '<div class="gx-notice is-info">' + icon('info') + '<div>Cuentas de la tienda. “En línea” usa la presencia compartida con la APK; el resto es la última actividad guardada.</div></div>' +
      (error ? '<div class="gx-notice is-error">' + icon('alert') + '<div>No se pudieron cargar los clientes: ' + esc(error) + '</div></div>' : '') +
      (rows.length ? '<div class="gx-admin-table-wrap"><table class="gx-admin-table"><thead><tr><th>Cliente</th><th>Teléfono</th><th>Rol</th><th>Registrado</th><th>Última actividad</th><th>Acción</th></tr></thead><tbody>' +
        rows.map((p) => '<tr data-client-id="' + attr(p.id) + '"><td><strong>' + esc(p.nombre_completo || p.nombre || 'Cliente') + '</strong><br><small class="gx-muted">' + esc(p.email || '') + '</small></td><td>' + esc(p.telefono || '—') + '</td><td><span class="badge ' + (p.role === 'admin' ? 'badge-violet' : p.role === 'editor' ? 'badge-cyan' : 'badge-green') + '">' + esc(p.role || 'customer') + '</span></td><td class="gx-small">' + esc(p.created_at ? dateShort(p.created_at) : '—') + '</td><td class="gx-small">' + esc(lastLabel(p.id)) + '</td><td>' + (state.user && p.id === state.user.id ? '<span class="gx-muted gx-small">Tu cuenta</span>' : '<button type="button" class="btn btn-danger btn-sm" data-client-del>Eliminar cuenta</button>') + '</td></tr>').join('') +
        '</tbody></table></div>' : '<p class="gx-muted">No hay clientes registrados.</p>');
    $$('[data-client-del]').forEach((btn) => btn.addEventListener('click', async function () {
      const tr = btn.closest('[data-client-id]');
      const id = tr.getAttribute('data-client-id');
      const p = rows.find((r) => r.id === id);
      if (!window.confirm('¿Eliminar la cuenta de ' + ((p && (p.email || p.nombre_completo)) || id) + '? Sus pedidos se anonimizan y se borra su acceso. No se puede deshacer.')) return;
      btn.disabled = true; btn.textContent = 'Eliminando…';
      try { await CLOUD.deleteUserAccount(id); toast('Cuenta eliminada.', 'success'); loadAdminTab('clientes'); }
      catch (err) { toast('No se pudo eliminar: ' + (err.message || 'la función admin-delete-user debe estar desplegada.'), 'error'); btn.disabled = false; btn.textContent = 'Eliminar cuenta'; }
    }));
  }
  async function adminMessagesTab(host) {
    let convs = []; let error = '';
    try { convs = await CLOUD.aiConversations(); } catch (e) { error = e.message || ''; }
    let selected = sessionStorage.getItem('galax_admin_ai_conv');
    if (!selected && convs.length) selected = String(convs[0].id);
    host.innerHTML = '<h2>Mensajes de Airi (IA)</h2>' +
      '<div class="gx-notice is-info">' + icon('chat') + '<div>Conversaciones guardadas de Airi con los clientes. Solo lectura; no se envía nada en su nombre.</div></div>' +
      (error ? '<div class="gx-notice is-error">' + icon('alert') + '<div>No se pudieron cargar los mensajes: ' + esc(error) + '</div></div>' : '') +
      (convs.length ? '<div class="gx-ai-admin"><div class="gx-ai-convs">' + convs.map((cv) => '<button type="button" data-conv-id="' + attr(cv.id) + '" class="' + (String(cv.id) === String(selected) ? 'is-active' : '') + '">' + esc(cv.titulo || cv.title || 'Conversación #' + cv.id) + '<br><small class="gx-muted">' + esc(cv.created_at ? dateShort(cv.created_at) : '') + '</small></button>').join('') + '</div><div class="gx-ai-thread" id="aiThread"><span class="gx-muted gx-small">Cargando…</span></div></div>'
        : '<div class="gx-state"><span class="icon-wrap">' + icon('chat') + '</span><h3>Sin conversaciones</h3><p>Cuando un cliente hable con Airi en la web, la conversación aparecerá aquí.</p></div>') +
      '<div class="gx-summary-card gx-mt"><h3>Pregunta de prueba a Airi IA</h3><div class="gx-flex gx-wrap"><input class="input" id="aiTestInput" placeholder="Escribe una pregunta de prueba" style="flex:1;min-width:220px"><button type="button" class="btn btn-primary btn-sm" id="aiTestBtn">' + icon('send', 'icon-sm') + 'Preguntar</button></div><div id="aiTestReply" class="gx-mt"></div></div>';
    const loadThread = async (id) => {
      const box = $('#aiThread');
      if (!box || !id) return;
      box.innerHTML = '<span class="gx-muted gx-small">Cargando…</span>';
      try {
        const msgs = await CLOUD.aiMessages(id);
        box.innerHTML = msgs.length ? msgs.map((m) => {
          const role = String(m.rol || m.role || '').toLowerCase();
          const isUser = role === 'user' || role === 'usuario' || role === 'cliente' || role === 'human';
          const text = m.contenido || m.content || m.mensaje || '';
          return '<div class="gx-ai-msg ' + (isUser ? 'is-user' : 'is-ai') + '"><small>' + (isUser ? 'Cliente' : 'Airi') + ' · ' + esc(m.created_at ? dateShort(m.created_at) : '') + '</small>' + esc(text) + '</div>';
        }).join('') : '<span class="gx-muted gx-small">Esta conversación no tiene mensajes visibles.</span>';
      } catch (err) { box.innerHTML = '<span class="gx-muted gx-small">No se pudieron cargar los mensajes: ' + esc(err.message || '') + '</span>'; }
    };
    $$('[data-conv-id]').forEach((btn) => btn.addEventListener('click', function () {
      $$('[data-conv-id]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      sessionStorage.setItem('galax_admin_ai_conv', btn.getAttribute('data-conv-id'));
      loadThread(btn.getAttribute('data-conv-id'));
    }));
    if (selected) loadThread(selected);
    $('#aiTestBtn').addEventListener('click', async function () {
      const input = $('#aiTestInput'); const q = input.value.trim();
      if (!q) return;
      const btn = $('#aiTestBtn'); btn.disabled = true; btn.textContent = 'Pensando…';
      $('#aiTestReply').innerHTML = '<span class="gx-muted gx-small">Airi está pensando…</span>';
      try {
        const res = await CLOUD.callFunction('ai-chat', { message: q, history: [] });
        const reply = (res && (res.reply || res.message)) || 'Sin respuesta.';
        const products = res && res.products && res.products.length ? '<div class="gx-small gx-muted">Productos sugeridos: ' + res.products.map((p) => esc(String(p))).join(', ') + '</div>' : '';
        $('#aiTestReply').innerHTML = '<div class="gx-ai-msg is-ai"><small>Airi</small>' + esc(reply) + '</div>' + products;
        input.value = '';
      } catch (err) { $('#aiTestReply').innerHTML = '<span class="gx-muted gx-small">La IA no está disponible: ' + esc(err.message || '') + '</span>'; }
      btn.disabled = false; btn.innerHTML = icon('send', 'icon-sm') + 'Preguntar';
    });
  }
  async function adminPreviewTab(host) {
    const url = location.href.split('#')[0] + '#/inicio';
    host.innerHTML = '<div class="gx-between gx-wrap"><h2>Vista previa de la tienda</h2><div class="gx-flex gx-wrap"><button type="button" class="btn btn-soft btn-sm" id="previewRefresh">' + icon('refresh', 'icon-sm') + 'Actualizar</button><a class="btn btn-primary btn-sm" href="' + attr(url) + '" target="_blank" rel="noopener">' + icon('external', 'icon-sm') + 'Abrir en pestaña nueva</a></div></div>' +
      '<div class="gx-notice is-info">' + icon('info') + '<div>Así ve el cliente la tienda ahora mismo. Los cambios guardados en el panel se ven al actualizar.</div></div>' +
      '<div class="gx-preview-toolbar"><span class="gx-mono gx-tiny">' + esc(url) + '</span><div class="gx-flex"><button type="button" data-preview-size="desktop" class="is-active">Escritorio</button><button type="button" data-preview-size="mobile">Móvil</button></div></div>' +
      '<div class="gx-preview-frame is-desktop" id="previewFrame"><iframe src="' + attr(url) + '" title="Vista previa de la tienda" loading="lazy"></iframe></div>';
    $$('[data-preview-size]').forEach((btn) => btn.addEventListener('click', function () {
      $$('[data-preview-size]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      $('#previewFrame').className = 'gx-preview-frame is-' + btn.getAttribute('data-preview-size');
    }));
    $('#previewRefresh').addEventListener('click', function () {
      const frame = $('#previewFrame iframe');
      if (frame) frame.src = frame.src;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Efectos festivos                                                   */
  /* ------------------------------------------------------------------ */
  let festiveRaf = 0;
  let festiveParticles = [];
  let festiveEvent = null;
  function activeFestiveEvent() {
    const now = Date.now();
    return (state.festive.events || []).filter((event) => {
      if (event.enabled === false) return false;
      const start = new Date(event.start).getTime();
      const end = new Date(event.end).getTime();
      return Number.isFinite(start) && Number.isFinite(end) && start <= now && now <= end;
    }).sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0))[0] || null;
  }
  function reducedMotion() {
    return !state.settings.motion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function applyMotionPreference() {
    document.body.classList.toggle('reduced-fx', reducedMotion());
  }
  function initFestive() {
    const host = $('#festiveBanner');
    const canvas = $('#festiveCanvas');
    stopFestive();
    festiveEvent = activeFestiveEvent();
    applyMotionPreference();
    if (!festiveEvent || !state.settings.effects) {
      if (host) { host.hidden = true; host.innerHTML = ''; }
      if (canvas) canvas.style.display = 'none';
      return;
    }
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('galax_festive_' + festiveEvent.id) === '1'; } catch {}
    if (host) {
      host.hidden = dismissed;
      host.innerHTML = dismissed ? '' : '<div class="container"><span aria-hidden="true">✦</span><span><strong>' + esc(festiveEvent.name || 'Evento') + ':</strong> ' + esc(festiveEvent.message || '') + '</span>' + (festiveEvent.cta && festiveEvent.cta.url ? '<a href="' + attr(festiveEvent.cta.url) + '">' + esc(festiveEvent.cta.text || 'Ver más') + '</a>' : '') + '<button type="button" data-festive-close aria-label="Cerrar aviso festivo">' + icon('close', 'icon-sm') + '</button></div>';
      const close = $('[data-festive-close]', host);
      if (close) close.addEventListener('click', function () {
        try { sessionStorage.setItem('galax_festive_' + festiveEvent.id, '1'); } catch {}
        host.hidden = true;
        stopFestive();
      });
    }
    if (dismissed || !canvas || reducedMotion()) {
      if (canvas) canvas.style.display = 'none';
      return;
    }
    canvas.style.display = 'block';
    startFestive(canvas, festiveEvent);
  }
  function stopFestive() {
    cancelAnimationFrame(festiveRaf);
    festiveRaf = 0;
    festiveParticles = [];
    const canvas = $('#festiveCanvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  function startFestive(canvas, event) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const colors = (event.colors && event.colors.length ? event.colors : ['#22d3ee', '#8b5cf6', '#f472b6']);
    const density = clamp(Number(event.density) || 40, 10, 90);
    const effect = event.effect || 'spark';
    const make = (initial) => {
      const type = effect;
      return {
        x: Math.random() * window.innerWidth,
        y: initial ? Math.random() * window.innerHeight : -20 - Math.random() * 80,
        size: 2 + Math.random() * 5,
        speed: 0.4 + Math.random() * 1.4,
        drift: (Math.random() - 0.5) * 0.7,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.05,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        type
      };
    };
    festiveParticles = Array.from({ length: density }, () => make(true));
    let last = 0;
    const frame = (time) => {
      if (!festiveRaf) return;
      if (time - last < 28) { festiveRaf = requestAnimationFrame(frame); return; }
      last = time;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      festiveParticles.forEach((p) => {
        p.y += p.speed;
        p.x += p.drift;
        p.rot += p.spin;
        if (p.y > window.innerHeight + 24) {
          p.y = -20;
          p.x = Math.random() * window.innerWidth;
        }
        if (p.x < -30) p.x = window.innerWidth + 20;
        if (p.x > window.innerWidth + 30) p.x = -20;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        if (p.type === 'snow') {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2); ctx.fill();
        } else if (p.type === 'hearts') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.2); ctx.beginPath();
          ctx.moveTo(0, p.size * 0.5); ctx.bezierCurveTo(-p.size, -p.size * 0.4, -p.size * 0.5, -p.size, 0, -p.size * 0.45);
          ctx.bezierCurveTo(p.size * 0.5, -p.size, p.size, -p.size * 0.4, 0, p.size * 0.5); ctx.fill();
        } else if (p.type === 'stars') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const x = Math.cos(a) * p.size; const y = Math.sin(a) * p.size;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath(); ctx.fill();
        } else if (p.type === 'flags') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.3);
          ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
        } else if (p.type === 'spark') {
          ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.size * 1.8, p.y + p.size * 1.8); ctx.stroke();
        } else {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        }
        ctx.restore();
      });
      festiveRaf = requestAnimationFrame(frame);
    };
    festiveRaf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function onVisibility() {
      if (document.hidden) { cancelAnimationFrame(festiveRaf); festiveRaf = 0; }
      else if (!festiveRaf && !reducedMotion()) { festiveRaf = requestAnimationFrame(frame); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Cookies y preferencias                                             */
  /* ------------------------------------------------------------------ */
  function initCookies() {
    const host = $('#cookieBanner');
    if (!host) return;
    if (state.consent) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.innerHTML = '<div class="gx-cookie" role="dialog" aria-live="polite" aria-label="Aviso de cookies"><span class="icon-wrap">' + icon('info') + '</span><div class="gx-cookie-copy"><strong>Cookies y almacenamiento local</strong><p>Usamos almacenamiento necesario para el carrito, los favoritos y tus preferencias. No cargamos analítica de terceros en esta versión. Puedes aceptar todo o solo lo necesario.</p></div><div class="gx-cookie-actions"><button type="button" class="btn btn-primary btn-sm" data-cookie-accept>Aceptar todo</button><button type="button" class="btn btn-ghost btn-sm" data-cookie-necessary>Solo necesarias</button><button type="button" class="btn btn-ghost btn-sm" data-cookie-config>Configurar</button><a class="btn btn-ghost btn-sm" href="#/cookies">Política</a></div></div>';
    $('[data-cookie-accept]', host).addEventListener('click', function () { saveConsent({ necessary: true, preferences: true, analytics: false, date: new Date().toISOString() }); });
    $('[data-cookie-necessary]', host).addEventListener('click', function () { saveConsent({ necessary: true, preferences: false, analytics: false, date: new Date().toISOString() }); });
    $('[data-cookie-config]', host).addEventListener('click', openCookieSettings);
  }
  function saveConsent(value) {
    state.consent = value;
    writeJSON(LS.consent, value);
    const host = $('#cookieBanner');
    if (host) { host.hidden = true; host.innerHTML = ''; }
    if (value.preferences === false) {
      state.settings.effects = false;
      writeJSON(LS.settings, state.settings);
      initFestive();
    }
    toast('Preferencias de cookies guardadas.', 'success');
  }
  function openCookieSettings() {
    const consent = state.consent || { necessary: true, preferences: true, analytics: false };
    openModal('<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cookieTitle"><div class="backdrop is-open" data-close-modal></div><div class="modal-card"><button type="button" class="icon-btn modal-close" data-close-modal aria-label="Cerrar">' + icon('close') + '</button><h2 id="cookieTitle">Configurar cookies</h2><p>Elige qué almacenamiento permites. Lo necesario no se puede desactivar porque el carrito y el consentimiento dependen de ello.</p><div class="gx-stack gx-mt"><label class="gx-filter-check"><input type="checkbox" checked disabled> Necesarias (siempre activas)</label><label class="gx-filter-check"><input type="checkbox" id="cookiePrefs"' + (consent.preferences ? ' checked' : '') + '> Preferencias: efectos, movimiento y ajustes de interfaz</label><label class="gx-filter-check"><input type="checkbox" id="cookieAnalytics" disabled> Analítica: no disponible en esta versión</label></div><div class="gx-flex gx-wrap gx-mt"><button type="button" class="btn btn-primary btn-sm" id="saveCookiePrefs">Guardar preferencias</button><button type="button" class="btn btn-ghost btn-sm" data-close-modal>Cancelar</button></div><p class="gx-tiny gx-muted gx-mt">No se cargan píxeles publicitarios ni se venden datos. Los enlaces a WhatsApp llevan a un servicio externo.</p></div></div>');
    $('#saveCookiePrefs').addEventListener('click', function () {
      saveConsent({ necessary: true, preferences: $('#cookiePrefs').checked, analytics: false, date: new Date().toISOString() });
      closeModal();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Cabecera, menú y Airi                                              */
  /* ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('#siteHeader');
    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
    const menuToggle = $('#menuToggle');
    if (menuToggle) menuToggle.addEventListener('click', function (event) { event.preventDefault(); openMenu(); });
    const searchForm = $('#headerSearchForm');
    const searchInput = $('#headerSearchInput');
    if (searchForm) searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const q = searchInput ? searchInput.value.trim() : '';
      navigate('buscar' + (q ? '?q=' + encodeURIComponent(q) : ''));
    });
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        const q = searchInput.value;
        if (q.trim().length >= 2 && !state.searchOpen) openSearch(q);
      });
    }
    const cam = $('#headerCamBtn');
    if (cam) cam.addEventListener('click', function (event) { event.preventDefault(); showCameraInfo(); });
    const account = $('#headerAccount');
    if (account) account.addEventListener('click', function () {
      if (!state.user) { /* deja que el enlace navegue a login */ }
    });
    updateHeaderAccount();
  }
  function updateHeaderAccount() {
    const account = $('#headerAccount');
    if (!account) return;
    if (state.user) {
      account.setAttribute('href', '#/cuenta');
      account.setAttribute('aria-label', 'Mi cuenta');
      const label = account.querySelector('[data-account-label]');
      if (label) label.textContent = 'Mi cuenta';
    } else {
      account.setAttribute('href', '#/login');
      account.setAttribute('aria-label', 'Iniciar sesión');
      const label = account.querySelector('[data-account-label]');
      if (label) label.textContent = 'Iniciar sesión';
    }
  }
  function openMenu() {
    const host = $('#menuOverlay');
    if (!host) return;
    renderMenu();
    host.hidden = false;
    state.menuOpen = true;
    document.body.classList.add('gx-overlay-open');
    const toggle = $('#menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    const close = $('[data-menu-close]', host);
    if (close) setTimeout(() => close.focus(), 30);
  }
  function closeMenu() {
    const host = $('#menuOverlay');
    if (host) host.hidden = true;
    state.menuOpen = false;
    document.body.classList.remove('gx-overlay-open');
    const toggle = $('#menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
  function withAiri(action) {
    if (window.GALAX_AIRI && typeof window.GALAX_AIRI.open === 'function') { action(window.GALAX_AIRI); return; }
    toast('Cargando Airi…', 'info');
    const loader = window.__galaxLoadAiri;
    if (typeof loader !== 'function') { toast('Airi se está cargando. Intenta de nuevo en un segundo.', 'info'); return; }
    loader().then(function () {
      if (window.GALAX_AIRI && typeof window.GALAX_AIRI.open === 'function') action(window.GALAX_AIRI);
      else toast('Airi no está disponible en este momento.', 'error');
    });
  }
  function openAiri() {
    closeMenu();
    withAiri(function (airi) { airi.open(); });
  }
  function askAiri(text) {
    closeMenu();
    withAiri(function (airi) { if (typeof airi.ask === 'function') airi.ask(text); else airi.open(); });
  }

  /* ------------------------------------------------------------------ */
  /* Eventos globales                                                   */
  /* ------------------------------------------------------------------ */
  function bindGlobalEvents() {
    document.addEventListener('click', function (event) {
      const closeModalBtn = event.target.closest('[data-close-modal]');
      if (closeModalBtn) { event.preventDefault(); closeModal(); return; }
      if (event.target.classList && event.target.classList.contains('backdrop')) { closeModal(); return; }
      const logoutBtn = event.target.closest('[data-logout]');
      if (logoutBtn) { event.preventDefault(); logout(); return; }
      const cookieBtn = event.target.closest('[data-cookie-config]');
      if (cookieBtn) { event.preventDefault(); openCookieSettings(); return; }
      const airiOpen = event.target.closest('[data-airi-open]');
      if (airiOpen) { event.preventDefault(); openAiri(); return; }
      const airiAsk = event.target.closest('[data-airi-ask]');
      if (airiAsk) { event.preventDefault(); askAiri(airiAsk.getAttribute('data-airi-ask')); return; }
      const searchOpenBtn = event.target.closest('[data-search-open]');
      if (searchOpenBtn) { event.preventDefault(); closeMenu(); openSearch(''); return; }
      const showcaseBtn = event.target.closest('[data-open-showcase]');
      if (showcaseBtn) { event.preventDefault(); openShowcase(); return; }
      const compareToggle = event.target.closest('[data-compare-toggle]');
      if (compareToggle) { event.preventDefault(); toggleCompare(compareToggle.getAttribute('data-compare-toggle')); return; }
      const compareOpen = event.target.closest('[data-compare-open]');
      if (compareOpen) { event.preventDefault(); openCompare(); return; }
      const compareClear = event.target.closest('[data-compare-clear]');
      if (compareClear) { event.preventDefault(); clearCompare(); return; }
      if (event.target.closest('#modalRoot')) return;
      const openProductBtn = event.target.closest('[data-open-product]');
      if (openProductBtn) { event.preventDefault(); openProduct(openProductBtn.getAttribute('data-open-product')); return; }
      const addBtn = event.target.closest('[data-add]');
      if (addBtn) { event.preventDefault(); if (!addBtn.disabled) addToCart(addBtn.getAttribute('data-add'), 1); return; }
      const favBtn = event.target.closest('[data-fav]');
      if (favBtn) { event.preventDefault(); toggleFavorite(favBtn.getAttribute('data-fav')); return; }
      const reload = event.target.closest('[data-reload-catalog]');
      if (reload) { event.preventDefault(); loadData().then(() => { renderMenu(); renderFooter(); renderRoute(); }); return; }
      const menuClose = event.target.closest('[data-menu-close]');
      if (menuClose) { event.preventDefault(); closeMenu(); return; }
      if (event.target.closest('#menuOverlay') === event.target) { closeMenu(); return; }
    });
    document.addEventListener('change', function (event) {
      const setting = event.target.closest('[data-setting]');
      if (!setting) return;
      const key = setting.getAttribute('data-setting');
      if (key === 'effects') state.settings.effects = setting.checked;
      if (key === 'motion') state.settings.motion = setting.checked;
      writeJSON(LS.settings, state.settings);
      applyMotionPreference();
      initFestive();
      toast(key === 'effects' ? (setting.checked ? 'Efectos festivos activados.' : 'Efectos festivos desactivados.') : (setting.checked ? 'Movimiento normal.' : 'Movimiento reducido.'), 'info');
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Tab' && state.modalOpen) { trapModalFocus(event); return; }
      if (event.key === '/' && !event.target.closest('input, textarea, select, [contenteditable="true"]')) {
        const searchInput = $('#headerSearchInput');
        if (searchInput) { event.preventDefault(); searchInput.focus(); searchInput.select(); }
        return;
      }
      if (event.key !== 'Escape') return;
      if (state.modalOpen) {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeModal();
        return;
      }
      if (state.searchOpen) { closeSearch(); return; }
      if (state.menuOpen) { closeMenu(); return; }
    });
    window.addEventListener('hashchange', renderRoute);
  }

  /* ------------------------------------------------------------------ */
  /* Enrutado                                                           */
  /* ------------------------------------------------------------------ */
  function renderRoute() {
    if (!state.dataReady) return;
    const route = parseRoute();
    state.route = route;
    setDocumentTitle(route.name);
    if (state.modalOpen) closeModal();
    switch (route.name) {
      case 'inicio': renderHome(); break;
      case 'catalogo': renderCatalog(); break;
      case 'buscar': renderSearch(); break;
      case 'producto':
        renderCatalog();
        if (route.code) setTimeout(() => openProduct(route.code), 20);
        break;
      case 'carrito': renderCart(); break;
      case 'checkout': renderCheckout(); break;
      case 'favoritos': renderFavorites(); break;
      case 'cuenta': renderAccount(); break;
      case 'login': renderLogin(); break;
      case 'registro': renderRegister(); break;
      case 'recuperar': renderRecover(); break;
      case 'pedidos': renderOrders(); break;
      case 'pedido': renderOrderDetail(route.code); break;
      case 'pagos': renderPayments(); break;
      case 'servicios': renderServices(); break;
      case 'contacto': renderContact(); break;
      case 'acerca': renderAbout(); break;
      case 'terminos': renderLegal('terminos'); break;
      case 'privacidad': renderLegal('privacidad'); break;
      case 'devoluciones': renderLegal('devoluciones'); break;
      case 'envios': renderLegal('envios'); break;
      case 'cookies': renderLegal('cookies'); break;
      case 'garantia': renderLegal('garantia'); break;
      case 'reclamaciones': renderReclamaciones(); break;
      case 'seguimiento': renderSeguimiento(); break;
      case 'soporte': renderLegal('soporte'); break;
      case 'admin': renderAdmin(); break;
      default: renderHome();
    }
    scrollTop(false);
  }

  /* ------------------------------------------------------------------ */
  /* Nube                                                               */
  /* ------------------------------------------------------------------ */
  async function initCloud() {
    state.cloudConfigured = Boolean(CLOUD && CLOUD.configured && CLOUD.configured());
    if (!state.cloudConfigured) return;
    try {
      await CLOUD.init();
      try {
        const cloudContent = await CLOUD.loadContent();
        if (cloudContent && cloudContent.content && typeof cloudContent.content === 'object') {
          state.content = cloudContent.content;
          state.contentSource = 'cloud';
        }
      } catch (error) { console.warn('[GALAX] Contenido en la nube:', error.message); }
      try {
        const cloudProducts = await CLOUD.allProducts();
        if (cloudProducts && cloudProducts.length >= 10) {
          const localByCode = new Map((state.products || []).map((p) => [String(p.code), p]));
          const normalized = cloudProducts.map(normalizeProduct).filter((p) => p.published).map((cp) => {
            const lp = localByCode.get(String(cp.code));
            if (lp) {
              if (!cp.video && lp.video) cp.video = lp.video;
              if ((!cp.images || !cp.images.length) && lp.images && lp.images.length) cp.images = lp.images;
            }
            return cp;
          });
          if (normalized.length) {
            state.products = normalized;
            state.productMap = new Map(normalized.map((p) => [String(p.code), p]));
            state.categories = state.categories.map((c) => Object.assign({}, c, { count: normalized.filter((p) => p.category === c.slug).length || c.count }));
            state.brands = state.brands.map((b) => Object.assign({}, b, { count: normalized.filter((p) => p.brand === b.name).length || b.count }));
            applyProductoMedia();
          }
        }
      } catch (error) { console.warn('[GALAX] Catálogo en la nube:', error.message); }
      await refreshAuthState();
      if (typeof CLOUD.onAuthChange === 'function') {
        CLOUD.onAuthChange(async function () {
          await refreshAuthState();
          if (['cuenta', 'pedidos', 'admin'].includes(state.route.name)) renderRoute();
        });
      }
    } catch (error) {
      state.cloudError = 'No se pudo inicializar la cuenta.';
      console.warn('[GALAX] Cuenta no disponible.');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Puente para Airi                                                   */
  /* ------------------------------------------------------------------ */
  const readyQueue = [];
  let storeReady = false;
  function onReady(callback) {
    if (storeReady) { try { callback(window.GALAX_STORE); } catch (error) { console.error(error); } }
    else readyQueue.push(callback);
  }
  const airiApi = {
    onReady,
    products: function () { return state.products.slice(); },
    categories: function () { return state.categories.slice(); },
    getProduct: function (code) { return getProduct(code); },
    search: function (query, options) { return localSearch(query, options || {}); },
    addToCart: addToCart,
    toggleFavorite: toggleFavorite,
    isFavorite: isFavorite,
    openProduct: openProduct,
    navigate: navigate,
    openAiri: openAiri,
    askAiri: askAiri,
    money: money,
    stockInfo: stockInfo,
    productImage: productImage,
    categoryName: categoryName,
    waGroup: function () { return WA_GROUP; },
    toast: toast,
    isLoggedIn: isLoggedIn,
    user: function () { return state.user; },
    cloudConfigured: function () { return state.cloudConfigured; },
    openVisualSearch: openVisualSearch,
    openCamera: function (options) { openVisualSearch(Object.assign({ context: 'airi' }, options || {})); },
    analyzeImage: analyzeImage
  };
  window.GALAX_STORE = airiApi;

  /* ------------------------------------------------------------------ */
  /* Arranque                                                           */
  /* ------------------------------------------------------------------ */
  async function boot() {
    bindGlobalEvents();
    initHeader();
    initScrollFx();
    applyMotionPreference();
    await loadData();
    state.dataReady = true;
    renderMenu();
    renderFooter();
    await initCloud();
    renderCompareBar();
    renderRoute();
    initFestive();
    initCookies();
    storeReady = true;
    readyQueue.splice(0).forEach((callback) => { try { callback(airiApi); } catch (error) { console.error(error); } });
    if (state.dataError) toast(state.dataError, 'error');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
