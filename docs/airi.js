/* ==================================================================
   Airi — asistente del catálogo real de GALAX PC REPAIR
   Chat, voz, imágenes, autocompletado y puente con la tienda.
   El avatar 3D se carga de forma diferida desde airi-3d.js.
   ================================================================== */

const panel = document.getElementById('airiPanel');
const airiFab = document.getElementById('airiFab');
const body = document.getElementById('chatBody');
const input = document.getElementById('chatInput');
const form = document.getElementById('chatForm');
const stage = document.getElementById('stageCanvas');
const fallbackImg = document.getElementById('airiFallback');
const voiceBtn = document.getElementById('voiceBtn');
const clearBtn = document.getElementById('clearBtn');
const micBtn = document.getElementById('micBtn');
const importBtn = document.getElementById('importBtn');
const cameraBtn = document.getElementById('cameraBtn');
const imageInput = document.getElementById('imageInput');
const suggest = document.getElementById('suggest');

let avatar = null;
let avatarLoading = null;
let avatarFailed = false;

let catalog = null;
let voiceOut = true;
let recognition = null;
let recording = false;
let lastFocus = null;
let pendingImage = null;
let pendingPreviewEl = null;
let greeted = false;

try {
  const savedVoice = localStorage.getItem('galax_preview_voice');
  if (savedVoice !== null) voiceOut = savedVoice === '1';
} catch {}

const context = { category: null, brand: null, use: null, max: null, min: null, lastList: [], lastQuery: null, desiredCount: 3, sort: null, seen: [] };
const history = [];
const HISTORY_KEY = 'galax_airi_history_v1';
function loadHistory() {
  try {
    const arr = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    if (Array.isArray(arr)) arr.filter((h) => h && h.role && typeof h.text === 'string').slice(-20).forEach((h) => history.push(h));
  } catch {}
}
function saveHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-20))); } catch {}
}
const AI_SESSION_KEY = 'galax_airi_session';
function aiSessionToken() {
  try {
    const raw = localStorage.getItem(AI_SESSION_KEY);
    if (raw) { const obj = JSON.parse(raw); if (obj && obj.token && Date.now() - Number(obj.at || 0) < 24 * 60 * 60 * 1000) return obj.token; }
  } catch {}
  const token = 'web-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  try { localStorage.setItem(AI_SESSION_KEY, JSON.stringify({ token, at: Date.now() })); } catch {}
  return token;
}
function logExchange(role, text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  try {
    if (window.GalaxCloud && typeof window.GalaxCloud.logAiMessage === 'function') {
      window.GalaxCloud.logAiMessage(aiSessionToken(), role, clean.slice(0, 4000), 'Chat web Airi').catch(() => {});
    }
  } catch {}
}
loadHistory();
const WA_GROUP = 'https://chat.whatsapp.com/I7Syor85Jia6lfE6oIJ7tX?s=cl&p=a&iam=2';
const WELCOME_TEXT = '¡Hola! Soy Airi, tu chatbot asistente oficial de GALAX PC REPAIR.';

/* ------------------------------------------------------------------
   Avatar 3D
   ------------------------------------------------------------------ */
function ensureAvatar() {
  if (avatar) return Promise.resolve(avatar);
  if (avatarFailed) return Promise.resolve(null);
  if (avatarLoading) return avatarLoading;

  avatarLoading = import('./airi-3d.js?v=20261210s')
    .then(({ createAiriAvatar }) => {
      const instance = createAiriAvatar({
        stage,
        fallback: fallbackImg,
        isPanelOpen: () => panel.classList.contains('open')
      });
      return instance.ready.then((ok) => {
        if (!ok) {
          avatarFailed = true;
          avatar = null;
          avatarLoading = null;
          return null;
        }
        avatar = instance;
        return instance;
      });
    })
    .catch((error) => {
      console.warn('[Airi] Avatar 3D no disponible', error);
      avatarFailed = true;
      avatarLoading = null;
      if (fallbackImg) fallbackImg.hidden = false;
      return null;
    });

  return avatarLoading;
}

function startGreetingAnimation(ms = 2500) {
  ensureAvatar().then((instance) => {
    if (instance) instance.greet(ms);
  });
}

function preloadAvatar() {
  if (document.visibilityState === 'hidden') return;
  ensureAvatar();
}

if ('requestIdleCallback' in window) {
  requestIdleCallback(preloadAvatar, { timeout: 3000 });
} else {
  setTimeout(preloadAvatar, 1800);
}

/* ------------------------------------------------------------------
   Catálogo real
   ------------------------------------------------------------------ */
const PHOTOS = {
  'PC-001': 'producto/Laptop/Laptop-HP-Pavilion-15/Laptop-HP-Pavilion-15.webp',
  'PC-041': 'producto/Laptop/Laptop-Lenovo-IdeaPad-3/Laptop-Lenovo-IdeaPad-3.png',
  'PC-Y540': 'producto/Laptop/Lenovo Legion Y540/Lenovo Legion Y540.webp'
};

const Y540 = {
  code: 'PC-Y540',
  name: 'Lenovo Legion Y540',
  model: 'Lenovo Legion Y540',
  brand: 'Lenovo',
  category: 'laptops',
  categoryName: 'Laptops',
  price: null,
  stock: 0,
  published: false,
  imageKind: 'foto',
  image: 'producto/Laptop/Lenovo Legion Y540/Lenovo Legion Y540.webp',
  description: 'Equipo documentado con foto real. Precio y disponibilidad se confirman con el equipo.'
};

function refreshCatalogFromStore() {
  try {
    const api = storeApi();
    const live = api && api.products ? api.products() : null;
    if (!live || !live.length) return;
    const clean = live.filter((p) => p && p.code);
    if (!clean.length) return;
    catalog = catalog || { products: [], categories: [], brands: [], meta: {} };
    const hasY540 = clean.some((p) => String(p.code) === Y540.code);
    catalog.products = hasY540 ? clean.slice() : clean.concat([Y540]);
    const prices = clean.map((p) => Number(p.price)).filter((n) => Number.isFinite(n));
    catalog.meta = Object.assign({}, catalog.meta, {
      productCount: clean.length,
      priceMin: prices.length ? Math.min.apply(null, prices) : 0,
      priceMax: prices.length ? Math.max.apply(null, prices) : 0
    });
    try {
      const cats = api.categories ? api.categories() : null;
      if (cats && cats.length && cats[0] && cats[0].slug && cats[0].name) catalog.categories = cats;
      const brandsLive = Array.from(new Set(clean.map((p) => p.brand).filter(Boolean))).map((name) => ({ name }));
      if (brandsLive.length) catalog.brands = brandsLive;
    } catch {}
  } catch {}
}

async function loadCatalog() {
  const local = (window.GALAX_LOCAL_DATA && window.GALAX_LOCAL_DATA.catalog) || null;
  const useLocal = () => {
    catalog = local ? JSON.parse(JSON.stringify(local)) : { products: [], categories: [], brands: [], meta: {} };
    catalog.products.push(Y540);
  };
  if (local && typeof location !== 'undefined' && location.protocol === 'file:') {
    useLocal();
    return;
  }
  try {
    const response = await fetch('../assets/data/catalog.json');
    catalog = await response.json();
    catalog.products.push(Y540);
  } catch (error) {
    if (local) {
      useLocal();
    } else {
      console.warn('[Airi] No se pudo cargar el catálogo real', error);
      catalog = { products: [Y540], categories: [], brands: [], meta: {} };
    }
  }
  refreshCatalogFromStore();
}

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const money = (v) => 'S/ ' + Number(v || 0).toLocaleString('es-PE');
const STOP = new Set([
  'de', 'la', 'el', 'los', 'las', 'un', 'una', 'que', 'con', 'para', 'por', 'en', 'y', 'o', 'mi', 'me',
  'al', 'del', 'se', 'su', 'es', 'son', 'como', 'cual', 'quiero', 'necesito', 'buscar', 'busco',
  'recomienda', 'dame', 'ver', 'precio', 'precios', 'stock', 'tienen', 'tienes', 'hay', 'hola', 'buenas',
  'gracias', 'soles', 'presupuesto', 'hasta', 'menos', 'mas', 'muy', 'pero', 'sin', 'sobre', 'este', 'esta',
  'algo', 'equipo', 'equipos', 'producto', 'productos', 'real', 'disponible', 'disponibilidad'
]);

function parseQ(text) {
  const t = norm(text);
  const q = {
    tokens: t.split(/\W+/).filter((w) => w.length > 2 && !STOP.has(w)),
    category: null,
    brand: null,
    use: null,
    max: null,
    min: null,
    cheap: false
  };
  const addTok = (...ws) => ws.forEach((w) => { if (q.tokens.indexOf(w) < 0) q.tokens.push(w); });
  if (/audifono|auricular|headphones|headphone|headset/.test(t)) addTok('audifono', 'auricular', 'headphone', 'headset');
  if (/raton/.test(t)) addTok('mouse');
  if (/portatil/.test(t)) addTok('laptop');
  if (/tarjeta grafica|placa de video|tarjeta de video/.test(t)) addTok('rtx', 'geforce', 'radeon', 'gpu');
  if (/economic|barat/.test(t)) q.cheap = true;
  if (/tecl/.test(t)) { addTok('teclado'); q.noun = 'teclado'; }
  if (/audif|auricul/.test(t)) { addTok('audifono', 'auricular'); q.noun = 'auricular'; }
  if (/mous|raton/.test(t)) { addTok('mouse'); q.noun = q.noun || 'mouse'; }
  if (/monitor|pantalla/.test(t)) q.noun = q.noun || 'monitor';
  const catCandidates = [
    [/laptop|portatil|notebook/, 'laptops'],
    [/desktop|computadora|pc de escritorio|torre|mini pc/, 'computadoras'],
    [/monitor|pantalla/, 'monitores'],
    [/audifono|auricular|headphones|headset/, 'accesorios'],
    [/teclado|tecldo|mouse|raton|perifer/, 'perifericos'],
    [/\bssd\b|\bram\b|memoria|procesador|\bgpu\b|componente|tarjeta grafica|placa de video|tarjeta de video/, 'componentes'],
    [/router|wifi/, 'redes']
  ];
  let bestIdx = Infinity;
  catCandidates.forEach(([re, cat]) => { const idx = t.search(re); if (idx >= 0 && idx < bestIdx) { bestIdx = idx; q.category = cat; } });
  for (const c of (catalog?.categories || [])) {
    if (t.includes(norm(c.slug))) { q.category = c.slug; break; }
  }
  const brands = (catalog?.brands || []).map((b) => b.name);
  q.brand = brands.find((b) => t.includes(norm(b))) || null;
  if (/gaming|jugar|videojuego|gpu|rtx|gtx/.test(t)) q.use = 'gaming';
  else if (/estudi|universidad|colegio|ofimatica/.test(t)) q.use = 'study';
  else if (/diseno|render|autocad|edicion/.test(t)) q.use = 'design';
  else if (/program|codigo|desarrollo/.test(t)) q.use = 'code';
  const nums = (t.match(/\d[\d.,]{1,}/g) || [])
    .map((n) => Number(n.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')))
    .filter((n) => n >= 150 && n <= 100000);
  if (nums.length) {
    if (/entre/.test(t) && nums.length > 1) { q.min = Math.min(...nums); q.max = Math.max(...nums); }
    else if (/desde|minimo/.test(t)) q.min = Math.min(...nums);
    else q.max = Math.min(...nums);
  }
  return q;
}

function fuzzyHit(token, words) {
  if (!token || token.length < 5) return false;
  const maxD = token.length >= 8 ? 2 : 1;
  return words.some((w) => {
    if (Math.abs(w.length - token.length) > maxD) return false;
    if (w === token) return true;
    let prev = [];
    for (let j = 0; j <= w.length; j++) prev[j] = j;
    for (let i = 1; i <= token.length; i++) {
      const cur = [i];
      for (let j = 1; j <= w.length; j++) {
        const cost = token[i - 1] === w[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      if (Math.min.apply(null, cur) > maxD) return false;
      prev = cur;
    }
    return prev[w.length] <= maxD;
  });
}

function scoreProduct(p, q) {
  const hay = norm([p.name, p.model, p.brand, p.code, p.category, p.categoryName, p.description, p.specText].join(' '));
  const hayWords = hay.split(/\W+/).filter((w) => w.length > 2);
  let s = 0;
  const nameHay = norm([p.name, p.model, p.brand].join(' '));
  for (const t of q.tokens) {
    if (hay.includes(t)) s += t.length >= 5 ? 3 : t.length >= 3 ? 2 : 1;
    else if (fuzzyHit(t, hayWords)) s += t.length >= 8 ? 2 : 1;
    if (nameHay.includes(t)) s += 4;
  }
  if (q.noun && nameHay.includes(q.noun)) s += 10;
  if (q.cheap && p.price != null) {
    if (p.price <= 2000) s += 8;
    else if (p.price <= 3500) s += 4;
  }
  if (q.category && p.category === q.category) s += 24;
  if (q.brand && norm(p.brand) === norm(q.brand)) s += 20;
  if (q.use === 'gaming' && /rtx|gtx|radeon|geforce/i.test(hay)) s += 30;
  if (q.use === 'study' && p.price <= 3500) s += 16;
  if (q.use === 'code' && /16gb|32gb|ssd|nvme/i.test(hay)) s += 14;
  if (q.max && p.price <= q.max) s += 12;
  else if (q.max && p.price > q.max * 1.3) s -= 22;
  if (q.min && p.price >= q.min) s += 8;
  if (p.featured) s += 5;
  if (p.imageKind === 'foto') s += 4;
  return s;
}

function findProducts(q, limit = 3, exclude) {
  const ex = new Set((exclude || []).map(String));
  return (catalog?.products || [])
    .filter((p) => p.published !== false && p.stock > 0 && !ex.has(String(p.code)))
    .map((p) => ({ p, s: scoreProduct(p, q) }))
    .filter((x) => x.s > 3)
    .sort((a, b) => b.s - a.s || a.p.price - b.p.price)
    .slice(0, limit)
    .map((x) => x.p);
}

const NUM_WORDS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const NUM_RE = '(\\d+|uno|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)';

function clampCount(n, def) {
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? Math.max(1, Math.min(10, Math.round(v))) : (def || 3);
}

function parseQuantity(t) {
  const s = String(t || '');
  let m = s.match(new RegExp('\\b' + NUM_RE + '\\s+(productos?|opcion(?:es)?|alternativas?|resultados?|modelos?|equipos?)\\b'));
  if (m) return { count: clampCount(NUM_WORDS[m[1]] != null ? NUM_WORDS[m[1]] : parseInt(m[1], 10)), additional: /\b(otra|otras|otros)\b/.test(s) };
  m = s.match(new RegExp('\\b' + NUM_RE + '\\s+mas\\b'));
  if (m) return { count: clampCount(NUM_WORDS[m[1]] != null ? NUM_WORDS[m[1]] : parseInt(m[1], 10)), additional: true };
  m = s.match(new RegExp('\\b(?:reduce|reducir|deja(?:lo)?|dejalo|baja(?:lo)?)\\b[^.;]{0,30}?\\b' + NUM_RE + '\\b'));
  if (m) return { count: clampCount(NUM_WORDS[m[1]] != null ? NUM_WORDS[m[1]] : parseInt(m[1], 10)), additional: false };
  m = s.match(new RegExp('\\b(?:aumenta|incrementa|sube|amplia|pasa a|dejalo en|deja(?:lo)? en|llevalo a)\\b[^.;]{0,18}?\\b' + NUM_RE + '\\b'));
  if (m) return { count: clampCount(NUM_WORDS[m[1]] != null ? NUM_WORDS[m[1]] : parseInt(m[1], 10)), additional: false };
  m = s.match(new RegExp('\\b(?:quiero|dame|muestrame|muestra|ensename|mostrar|ver|busco|buscar|necesito|presentame|quieres)\\b[^.;]{0,28}?\\b' + NUM_RE + '\\b'));
  if (m) return { count: clampCount(NUM_WORDS[m[1]] != null ? NUM_WORDS[m[1]] : parseInt(m[1], 10)), additional: /\b(otra|otras|otros)\b/.test(s) };
  return null;
}

function parseSort(t) {
  const s = String(t || '');
  if (/(mas caros|mas caras|mas costosos|mas costosas|precio mas alto|los mas caros)/.test(s)) return 'desc';
  if (/(mas economico|mas economica|mas economicos|mas barato|mas barata|menos caro|menos cara)/.test(s)) return 'asc';
  return null;
}

function meaningfulTokens(q) {
  return (q.tokens || []).filter((w) => NUM_WORDS[w] == null && !/^(caros?|caras?|costosos?|costosas?|economicos?|economicas?|baratos?|baratas?|tienda|mas|menos|solo|solamente|unicamente|ahora|vez|esta|este|opcion|opciones|alternativa|alternativas|otra|otras|otro|otros|producto|productos|resultado|resultados|modelo|modelos|equipo|equipos|muestrame|muestra|muestrenme|ensename|dame|presentame|aumenta|incrementa|sube|amplia|reduce|reducir|dejalo|bajalo|llevalo|pasa)$/.test(w));
}

function searchCatalog(q, count, sort, exclude) {
  const ex = new Set((exclude || []).map(String));
  const n = clampCount(count, 3);
  const pool = (catalog?.products || []).filter((p) => p.published !== false && p.stock > 0 && !ex.has(String(p.code)));
  if (sort) {
    const hasCriteria = q.category || q.brand || q.use || q.max || q.min || q.cheap || meaningfulTokens(q).length;
    const filtered = hasCriteria
      ? pool.filter((p) => scoreProduct(p, q) > 3 || (q.category && p.category === q.category))
      : pool.slice();
    filtered.sort((a, b) => sort === 'desc' ? (Number(b.price) || 0) - (Number(a.price) || 0) : (Number(a.price) || 0) - (Number(b.price) || 0));
    return filtered.slice(0, n);
  }
  return pool
    .map((p) => ({ p, s: scoreProduct(p, q) }))
    .filter((x) => x.s > 3)
    .sort((a, b) => b.s - a.s || a.p.price - b.p.price)
    .slice(0, n)
    .map((x) => x.p);
}

function rememberResults(list, q, count, sort, seenCodes) {
  const codes = (list || []).map((p) => p.code);
  context.lastList = codes;
  if (q) {
    context.lastQuery = q;
    context.category = q.category; context.brand = q.brand; context.use = q.use; context.max = q.max; context.min = q.min;
  }
  if (count) context.desiredCount = clampCount(count, 3);
  context.sort = sort || null;
  context.seen = seenCodes ? seenCodes.slice() : codes.slice();
}

function placeholderFor(cat) {
  const map = {
    laptops: 'laptop', computadoras: 'desktop', monitores: 'monitor', perifericos: 'peripherals',
    componentes: 'components', redes: 'network', accesorios: 'accessories'
  };
  return '../assets/img/placeholders/' + (map[cat] || 'laptop') + '.svg';
}

function storeApi() {
  return window.GALAX_STORE || null;
}

function chatImage(p) {
  try {
    const api = storeApi();
    const sp = api && api.getProduct ? api.getProduct(p.code) : null;
    if (sp && sp.images && sp.images.length) return sp.images[0];
  } catch {}
  return PHOTOS[p.code] || (p.imageKind === 'foto' ? '../' + p.image : placeholderFor(p.category));
}

function chatFavState(code) {
  try {
    const api = storeApi();
    return api && api.isFavorite ? api.isFavorite(code) : false;
  } catch {
    return false;
  }
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function productCard(p) {
  const img = chatImage(p);
  const specs = (p.specList || []).slice(0, 3).map((s) => s.label + ': ' + s.value).join(' · ');
  const price = p.price == null ? 'Precio a confirmar' : money(p.price);
  const stock = p.price == null ? 'disponibilidad a confirmar' : 'stock real ' + p.stock;
  const fav = chatFavState(p.code);
  return '<div class="airi-product" data-pcode="' + esc(p.code) + '"><img src="' + img + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + placeholderFor(p.category) + '\'"><div>' +
    '<div class="airi-p-name">' + esc(p.name.split(' — ')[0]) + '</div>' +
    '<div class="airi-p-price">' + price + ' · ' + esc(p.code) + '</div>' +
    '<div class="airi-p-meta">' + esc(p.categoryName || p.category) + ' · ' + stock + (p.brand ? ' · ' + esc(p.brand) : '') + '</div>' +
    (specs ? '<div class="airi-p-meta">' + esc(specs) + '</div>' : '') +
    '<div class="airi-p-actions">' +
    '<button type="button" data-airi-view>Ver ficha</button>' +
    '<button type="button" data-airi-add> Añadir</button>' +
    '<button type="button" data-airi-fav class="' + (fav ? 'is-fav' : '') + '">' + (fav ? 'Quitar' : 'Favorito') + '</button>' +
    '</div></div></div>';
}

function waUrl(msg) {
  return 'https://chat.whatsapp.com/I7Syor85Jia6lfE6oIJ7tX';
}

function greetingText() {
  const m = (catalog && catalog.meta) || {};
  const n = m.productCount || (catalog && catalog.products ? catalog.products.length : 0);
  return '¡Hola! Soy Airi, tu asistente de GALAX PC REPAIR. Con gusto te ayudo a encontrar el equipo ideal con el catálogo real' +
    (n ? ' de ' + n + ' productos' : '') +
    ': precios, stock, compatibilidad y recomendaciones según tu presupuesto. Cuéntame qué necesitas —por ejemplo, “una laptop para estudiar hasta S/ 2500” o “un teclado gamer”— y lo buscamos juntos.';
}

function answerFor(text) {
  const t = norm(text);
  const topic = (re) => re.test(t);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const qtyReq = parseQuantity(t);
  const sortReq = parseSort(t);
  const wantedCount = qtyReq ? qtyReq.count : (context.desiredCount || 3);
  const codeMatch = String(text || '').toUpperCase().match(/\b[A-Z]{2,4}-\d{2,4}\b/);
  if (codeMatch) {
    const found = (catalog?.products || []).find((p) => String(p.code).toUpperCase() === codeMatch[0]);
    if (found) return { text: 'Sí, tengo registrado ' + found.name + ' (' + found.code + ') ' + (found.price == null ? 'con precio a confirmar' : 'a ' + money(found.price)) + (found.stock > 0 ? ' y stock registrado (' + found.stock + ')' : ' sin stock por ahora') + '. El stock y el precio se validan otra vez al crear el pedido.', products: [found.code] };
    return { text: 'No encontré el código ' + codeMatch[0] + ' en el catálogo publicado. Revisa que esté bien escrito o dime el nombre del equipo y lo busco por nombre.' };
  }
  if (topic(/codigo fuente|source code|como (esta|está) construida|como funciona (la pagina|el sistema|por detras|detras)|arquitectura|base de datos|supabase|gemma|modelo (de )?(ia|de lenguaje|llm)|backend|frontend|endpoint|\bapi\b|framework|repositorio|github\.com|\bsql\b/)) return { text: 'Eso ya es parte interna de la tienda y no puedo compartir esa información. Pero con gusto te ayudo con lo importante para ti: productos, precios, stock, compatibilidad, pedidos y servicio técnico. ¿Qué estás buscando?' };
  if (topic(/y540|legion y540/)) return { text: 'Esta es la foto real de la Lenovo Legion Y540 documentada en GALAX PC REPAIR. No publicamos precio ni existencias sin confirmación: consulta disponibilidad con el equipo por WhatsApp.', products: ['PC-Y540'], links: [{ text: 'Consultar por WhatsApp', url: waUrl('Hola, consulto por la Lenovo Legion Y540.') }] };
  if (topic(/pavilion 15/)) return { text: 'Esta es la laptop HP Pavilion 15 con foto real del proyecto. Precio y stock son los registrados en el catálogo; se validan al crear el pedido.', products: ['PC-001'] };
  if (topic(/ideapad 3/)) return { text: 'Esta es la laptop Lenovo IdeaPad 3 con foto real del proyecto. Precio y stock son los registrados en el catálogo; se validan al crear el pedido.', products: ['PC-041'] };
  if (topic(/^(hola|buenas|hey|que tal)/)) return { text: greetingText() };
  if (topic(/como estas|como te va|que tal estas/)) return { text: pick(['¡Muy bien, gracias por preguntar! Lista para ayudarte con equipos, precios, stock o soporte técnico. ¿Qué necesitas?', '¡Todo bien! Aquí atenta al catálogo de GALAX PC REPAIR. Dime qué equipo o servicio te interesa.']) };
  if (topic(/eres (un )?(robot|humana|persona|ia)|inteligencia artificial/)) return { text: 'Soy Airi, la asistente virtual de GALAX PC REPAIR: respondo con el catálogo real y, cuando algo no lo puedo resolver, te derivo al equipo humano por WhatsApp. No soy una persona.' };
  if (topic(/pago|yape|plin|tarjeta|transferencia|visa|mastercard/)) return { text: '¡Claro! Puedes pagar con Yape, Plin o transferencia, y tu pedido queda pendiente solo hasta que el equipo confirme el abono, para cuidarte. El pago con tarjeta se habilitará con cobro seguro; por ahora coordina Yape, Plin o transferencia con confianza. Un consejo importante: nunca compartas el número completo de una tarjeta ni el CVV por el chat.' };
  if (topic(/envio|provincia|lima|recojo|delivery/)) return { text: '¡Por supuesto! Enviamos a todo el Perú. En Lima, el envío a domicilio es S/ 12 y el recojo coordinado en el taller no tiene costo; para otras regiones cotizamos según destino y courier. Coordinamos los detalles contigo por WhatsApp.' };
  if (topic(/recibo|boleta|factura|sunat|comprobante/)) return { text: '¡Claro! En «Mis pedidos» puedes abrir el detalle de cada compra y descargar su recibo PDF con los datos reales del pedido, las veces que lo necesites. Es un comprobante comercial interno: no sustituye una factura electrónica SUNAT. Si necesitas documento tributario, coordínalo con el equipo.', links: [{ text: 'Ver mis pedidos', url: '#/pedidos' }] };
  if (topic(/garantia|devolucion|cambio/)) return { text: 'Entiendo, es importante estar tranquilo con tu compra. La garantía depende del fabricante y del producto; en GALAX canalizamos tu caso sin prometerte una cobertura distinta. Los cambios y devoluciones se evalúan según la normativa peruana y el estado del equipo. Escríbenos con tu código de pedido y lo revisamos juntos.' };
  if (topic(/repar|taller|servicio tecnico|mantenimiento|formateo|diagnostico|microsoldadura/)) return { text: '¡Con gusto te ayudamos con eso! En GALAX reparamos PCs y laptops, con microsoldadura, formateo e instalación, mantenimiento preventivo, redes y diagnóstico. Los servicios se cotizan tras la evaluación, para darte un precio justo y sin sorpresas: escríbenos por WhatsApp y coordinamos tu diagnóstico.' };
  const lastProducts = () => context.lastList.map((code) => (catalog?.products || []).find((p) => p.code === code)).filter(Boolean);
  if (topic(/^(cuanto|y cuanto|cuesta|vale|precio|y el precio|cuanto sale|cuanto cuesta)/) && context.lastList.length) {
    const p = lastProducts()[0];
    if (p) return { text: 'Claro, el precio registrado de ' + p.name.split(' — ')[0] + ' (' + p.code + ') es ' + (p.price == null ? 'a confirmar con el equipo' : money(p.price)) + (p.stock > 0 ? ', con stock registrado (' + p.stock + ')' : ', sin stock por ahora') + '. Se confirma otra vez al crear el pedido.', products: [p.code] };
  }
  if (topic(/cual es mejor|mejor opcion|comparar|diferencia/) && context.lastList.length > 1) {
    const list = lastProducts().slice(0, 3);
    if (list.length > 1) {
      context.lastList = list.map((p) => p.code);
      return { text: 'Te dejo la comparación rápida de lo último que vimos: ' + list.map((p) => p.name.split(' — ')[0] + ' (' + p.code + ') a ' + (p.price == null ? 'precio a confirmar' : money(p.price)) + ', stock ' + p.stock).join('; ') + '. El mejor para ti depende de tu uso y presupuesto: dime para qué lo usarás y te recomiendo uno con criterio.', products: list.map((p) => p.code) };
    }
  }
  if (topic(/compatible|compatibilidad/) && context.lastList.length) {
    const p = lastProducts()[0];
    if (p) {
      const specs = (p.specList || []).slice(0, 3).map((s) => s.label + ': ' + s.value).join(' · ');
      return { text: 'Sobre la compatibilidad de ' + p.name.split(' — ')[0] + ': ' + (specs ? 'sus datos registrados son ' + specs + '. ' : '') + 'Para asegurarte al 100%, confírmalo con el equipo antes de comprar o compárteme tu modelo actual y lo revisamos. No quiero darte un sí solo por decirlo.', products: [p.code] };
    }
  }
  if (topic(/precios y presupuestos|precios|presupuesto|cuanto cuesta|cuanto sale|cuanto vale/)) {
    const qp = parseQ(text);
    const match = searchCatalog(qp, wantedCount, sortReq || context.sort, []);
    if (match.length && (qp.category || qp.brand || meaningfulTokens(qp).length)) {
      rememberResults(match, qp, wantedCount, sortReq || context.sort, match.map((p) => p.code));
      return { text: 'Estas opciones coinciden y su precio registrado es el del catálogo. Se valida otra vez al crear el pedido:', products: match.map((p) => p.code) };
    }
    const m = catalog?.meta || {};
    return { text: 'El catálogo real tiene ' + m.productCount + ' productos. Los precios van de ' + money(m.priceMin) + ' a ' + money(m.priceMax) + '. Dime tu presupuesto máximo (por ejemplo “hasta 3000”) o el equipo que te interesa y te muestro opciones reales.' };
  }
  if (topic(/disponibilidad y stock|stock|disponible|existencia/)) {
    const qs = parseQ(text);
    const list = searchCatalog(qs, wantedCount, sortReq || context.sort, []);
    if (list.length) { rememberResults(list, qs, wantedCount, sortReq || context.sort, list.map((p) => p.code)); return { text: 'Estos equipos figuran con stock registrado en el catálogo. El stock se valida otra vez al crear el pedido.', products: list.map((p) => p.code) }; }
    return { text: 'No encontré coincidencias con stock disponible para esa búsqueda. Puedo mostrarte otras categorías o derivarte por WhatsApp para consultar disponibilidad.' };
  }
  if (topic(/whatsapp|contacto|telefono|direccion|horario/)) return { text: 'La atención principal es por el grupo oficial de WhatsApp. Coordinamos compras, recojo y servicio técnico por ese canal. No publicamos una dirección que no esté confirmada.', links: [{ text: 'Abrir grupo de WhatsApp', url: WA_GROUP }] };
  if (topic(/camara|foto|imagen|reconocer/)) return { text: 'Puedes adjuntar una imagen con el botón de imagen o cámara. Si el análisis visual no está disponible, te avisaré claramente y no voy a adivinar qué equipo es ni dar un diagnóstico. Puedes enviar la foto por WhatsApp para revisión humana.', links: [{ text: 'Enviar foto por WhatsApp', url: waUrl('Hola, les envío una foto para consultar.') }] };
  if (topic(/quien eres|que eres|que haces|que puedes|para que sirves|como funcionas|ayudame/)) return { text: 'Soy Airi, la asistente de GALAX PC REPAIR. Te ayudo a elegir equipos del catálogo real, consultar precios y stock, y resolver dudas de compra, envío, pagos, garantía, reparaciones y seguimiento de pedidos. También puedo revisar una foto si el análisis visual está disponible. ¿Qué necesitas?' };
  if (topic(/gracias|genial|perfecto|excelente|buenisimo|muy bien/)) return { text: '¡Con gusto! Si quieres, dime tu presupuesto o el uso que le darás al equipo y te muestro opciones del catálogo real.' };
  if (topic(/adios|hasta luego|chau|nos vemos|bye/)) return { text: '¡Hasta luego! Quedo por aquí si necesitas consultar otro equipo o servicio.' };
  if (topic(/horario|a que hora|atienden|abren|cierran/)) return { text: 'La atención es online y la coordinación de servicio técnico se hace por el grupo oficial de WhatsApp. No publico horarios que no estén confirmados.' };
  if (topic(/donde estan|ubicacion|direccion|local|tienda fisica/)) return { text: 'GALAX PC REPAIR está en Lima, Perú. La atención y coordinación de recojo o servicio es por WhatsApp; el recojo en taller se coordina sin costo de envío.', links: [{ text: 'Abrir grupo de WhatsApp', url: WA_GROUP }] };
  if (topic(/como compro|como comprar|hacer un pedido|carrito|checkout|pasos para comprar/)) return { text: 'Para comprar: 1) busca el equipo en el catálogo y agrégalo al carrito, 2) completa tus datos y elige envío o recojo, 3) elige el pago (Yape, Plin o transferencia) y confirma. El pedido queda pendiente hasta que el equipo verifique el abono. Puedo ayudarte a encontrar el equipo que buscas.' };
  if (topic(/mi pedido|estado de mi pedido|seguimiento|rastrear|tracking|codigo de pedido/)) return { text: 'Puedes revisar el estado de un pedido en «Mis pedidos» de tu cuenta, o en «Seguimiento» con tu código de pedido y correo. Si me das el código (por ejemplo PC-00X) te indico dónde consultarlo.', links: [{ text: 'Ver mis pedidos', url: '#/pedidos' }] };
  if (topic(/categorias|que venden|tipos de productos/)) {
    const cats = (catalog?.categories || []).map((c) => c.name).filter(Boolean);
    return { text: 'En el catálogo encuentro: ' + (cats.length ? cats.join(', ') : 'laptops, computadoras, monitores, periféricos, componentes y redes') + '. Dime qué tipo de equipo buscas y te muestro opciones reales con precio y stock registrados.' };
  }
  if (topic(/marcas|que marcas/)) {
    const brands = (catalog?.brands || []).map((b) => b.name).filter(Boolean);
    return { text: brands.length ? 'Trabajo con marcas como ' + brands.slice(0, 10).join(', ') + '. Dime la marca y el uso que le darás y te muestro opciones.' : 'Dime la marca que buscas y la encuentro en el catálogo.' };
  }
  if (topic(/recomiend|mejor para|comparar|diferencia|vale la pena/)) {
    const qr = parseQ(text);
    const list = searchCatalog(qr, wantedCount, sortReq || context.sort, []);
    if (list.length) { rememberResults(list, qr, wantedCount, sortReq || context.sort, list.map((p) => p.code)); return { text: 'Según el catálogo real, estas son buenas opciones para lo que pides. Precios y stock se validan al crear el pedido.', products: list.map((p) => p.code) }; }
    return { text: 'Dime para qué lo usarás (gaming, estudio, diseño, programar) y tu presupuesto máximo, y te recomiendo opciones reales del catálogo.' };
  }

  if (topic(/^(ok|okay|dale|listo|si|claro)$/)) return { text: pick(['Perfecto. ¿Seguimos? Puedo buscar equipos, revisar stock o resolver dudas de envío y pagos.', 'Listo. Dime si quieres ver más opciones o consultar otro tema de la tienda.']) };
  if (topic(/mas barato|mas economico|lo mas barato|menos caro/) && context.lastList.length) {
    const list = context.lastList.map((code) => (catalog?.products || []).find((p) => p.code === code)).filter(Boolean).sort((a, b) => a.price - b.price).slice(0, wantedCount);
    if (list.length) { rememberResults(list, context.lastQuery, wantedCount, 'asc', (context.seen || []).concat(list.map((p) => p.code).filter((c) => (context.seen || []).indexOf(c) < 0))); return { text: 'De lo que vimos, esto es lo más económico:', products: list.map((p) => p.code) }; }
    if (context.lastQuery) {
      const list2 = searchCatalog(context.lastQuery, wantedCount, 'asc', context.seen || []);
      if (list2.length) { rememberResults(list2, context.lastQuery, wantedCount, 'asc', (context.seen || []).concat(list2.map((p) => p.code))); return { text: 'Esto es lo más económico que tengo registrado para lo que buscas:', products: list2.map((p) => p.code) }; }
    }
  }
  if (topic(/otro|otra opcion|mas opciones|mostrar mas|ver mas|mas productos|siguiente|diferente|algo mas/) && context.lastQuery) {
    const list = searchCatalog(context.lastQuery, wantedCount, sortReq || context.sort, context.seen && context.seen.length ? context.seen : context.lastList);
    if (list.length) { rememberResults(list, context.lastQuery, wantedCount, sortReq || context.sort, (context.seen || []).concat(list.map((p) => p.code).filter((c) => (context.seen || []).indexOf(c) < 0))); return { text: 'Aquí tienes otras opciones que no te había mostrado:', products: list.map((p) => p.code) }; }
  }
  if (topic(/oferta|descuento|promo|rebaja|liquidacion/)) {
    const deals = (catalog?.products || []).filter((p) => p.published !== false && p.stock > 0 && p.compareAt && p.price < p.compareAt).slice(0, 3);
    if (deals.length) return { text: 'Estas son las opciones con precio especial registrado:', products: deals.map((p) => p.code) };
    return { text: 'No tengo ofertas destacadas registradas ahora mismo. Dime tu presupuesto y te muestro los equipos que entran en ese rango.' };
  }
  if (topic(/contra entrega|pago al recibir|efectivo/)) return { text: 'Los pagos se coordinan por Yape, Plin o transferencia, y el pedido queda pendiente hasta que el equipo confirme el abono. Para pago contra entrega o en efectivo, consulta con el equipo por WhatsApp antes de comprar.', links: [{ text: 'Consultar por WhatsApp', url: WA_GROUP }] };
  if (topic(/demora|cuanto tarda|tiempo de envio|cuando llega/)) return { text: 'El envío se coordina según tu ciudad: en Lima suele ser más rápido y a provincias se cotiza con courier. El plazo exacto se confirma al validar stock y destino; escríbenos por WhatsApp con tu ciudad si necesitas una fecha precisa.' };

  const parsedQ = parseQ(text);
  const hasNewCriteria = parsedQ.category || parsedQ.brand || parsedQ.use || parsedQ.max || parsedQ.min || parsedQ.cheap || meaningfulTokens(parsedQ).length;
  const followUpOnly = !hasNewCriteria && context.lastQuery && (qtyReq || sortReq || /otro|mas|sigue|tambien|otras|distinto|ademas|ahora|solamente|solo|unicamente/.test(t));
  const q = followUpOnly ? context.lastQuery : parsedQ;
  if (!followUpOnly) {
    if (!q.category && context.category && /otro|mas|sigue|tambien|otras|distinto|ademas/.test(t)) q.category = context.category;
    if (!q.brand && context.brand && /otro|mas|sigue|tambien|otras/.test(t)) q.brand = context.brand;
    if (!q.max && context.max && /mas barato|menos de|otro|sigue/.test(t)) q.max = context.max;
  }
  const sort = sortReq || (followUpOnly ? context.sort : null);
  const exclude = qtyReq && qtyReq.additional ? (context.seen || []) : [];
  const list = searchCatalog(q, wantedCount, sort, exclude);
  if (list.length) {
    const seenNext = (followUpOnly && qtyReq && qtyReq.additional)
      ? (context.seen || []).concat(list.map((p) => p.code).filter((c) => (context.seen || []).indexOf(c) < 0))
      : list.map((p) => p.code);
    rememberResults(list, q, wantedCount, sort, seenNext);
    const parts = [];
    if (sort === 'desc') parts.push('los más caros');
    if (sort === 'asc') parts.push('los más económicos');
    if (q.category) parts.push('en ' + (catalog.categories.find((c) => c.slug === q.category)?.name || q.category));
    if (q.brand) parts.push('de ' + q.brand);
    if (q.use) parts.push(q.use === 'gaming' ? 'con GPU dedicada registrada' : q.use === 'study' ? 'para estudio' : q.use === 'design' ? 'para diseño' : 'para desarrollo');
    if (q.max) parts.push('hasta ' + money(q.max));
    if (q.min) parts.push('desde ' + money(q.min));
    return { text: pick(['Encontré', 'Te muestro', 'Tengo']) + ' ' + list.length + (list.length === 1 ? ' opción' : ' opciones') + ' del catálogo real' + (parts.length ? ' ' + parts.join(', ') : '') + '. Precios y stock son los registrados; se validan al crear el pedido.', products: list.map((p) => p.code) };
  }
  return { text: 'No encontré una coincidencia exacta en el catálogo publicado. No invento productos, precios ni stock. Puedo ayudarte con equipos por categoría, marca o presupuesto, stock, pagos, envíos, garantía, reparaciones y seguimiento de pedidos. También puedes escribir al equipo por WhatsApp.', links: [{ text: 'Ver WhatsApp', url: waUrl('Hola, busco un equipo y Airi no encontró coincidencia.') }] };
}

/* ------------------------------------------------------------------
   Voz
   ------------------------------------------------------------------ */
const DIGITOS_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];

function digitosEnPalabras(n) {
  return String(n).split('').map((d) => DIGITOS_ES[Number(d)] || d).join(' ');
}

function sanitizeTextForSpeech(raw) {
  let t = String(raw || '');
  t = t.replace(/\b([A-Za-z]{2,4})-(\d{1,5})\b/g, (_, letras, nums) =>
    'código ' + letras.toUpperCase().split('').join(' ') + ' ' + digitosEnPalabras(nums));
  t = t.replace(/S\/\s*/g, 'soles ').replace(/s\/\s*/g, 'soles ');
  t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ');
  t = t.replace(/[#*_`~|<>«»]/g, ' ').replace(/—|–/g, ', ');
  t = t.replace(/código\s+código\s*/gi, 'código ').replace(/\s+([,;:])/g, '$1');
  t = t.replace(/\s{2,}/g, ' ').trim();
  return t;
}

function scoreVoice(v) {
  const n = String(v.name || '');
  let s = 0;
  if (/natural|online|neural|premium|enhanced/i.test(n)) s += 120;
  if (/sabina|dalia|paulina|monica|mónica|elvira|lucía|lucia|sofía|sofia|camila|helena|isabela|valentina|luciana|google español|zoe|aria/i.test(n)) s += 90;
  if (/mujer|female|femenina/i.test(n)) s += 70;
  if (/^es-(ES|MX|AR|CO|PE)/i.test(v.lang)) s += 25;
  if (/david|pablo|jorge|diego|carlos|andrés|andres|antonio|alex|mark|steve|daniel|ricardo|raúl|raul|enrique|gabriel|óscar|oscar|javier|luis|pedro|miguel|juan|male|masculino|hombre/i.test(n)) s -= 200;
  return s;
}

function selectedLangCode() {
  try { return (window.GALAX_I18N && window.GALAX_I18N.lang && window.GALAX_I18N.lang()) || 'es'; } catch (e) { return 'es'; }
}

const SPEECH_LANG = { es: 'es-PE', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', zh: 'zh-CN', ja: 'ja-JP', ru: 'ru-RU', hi: 'hi-IN', ar: 'ar-SA', he: 'he-IL', tr: 'tr-TR', vi: 'vi-VN', nl: 'nl-NL', pl: 'pl-PL', sv: 'sv-SE', da: 'da-DK', no: 'nb-NO', fi: 'fi-FI', cs: 'cs-CZ', sk: 'sk-SK', sl: 'sl-SI', hr: 'hr-HR', hu: 'hu-HU', ro: 'ro-RO', bg: 'bg-BG', el: 'el-GR', et: 'et-EE', lv: 'lv-LV', lt: 'lt-LT', ga: 'ga-IE', mt: 'mt-MT' };

function pickVoice(want) {
  const voices = ('speechSynthesis' in window) ? (speechSynthesis.getVoices() || []) : [];
  if (!voices.length) return null;
  const base = String(want || 'es').slice(0, 2).toLowerCase();
  // 1) Voz que coincida con el idioma elegido.
  const same = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith(base));
  if (same.length) {
    const best = same.find((v) => /google|natural|neural/i.test(v.name)) || same[0];
    try { localStorage.setItem('galax_preview_voice_name_' + base, best.name); } catch (e) {}
    return best;
  }
  // 2) Respaldo: la voz guardada o la mejor en español.
  let saved = null;
  try { saved = localStorage.getItem('galax_preview_voice_name_' + base); } catch (e) {}
  let chosen = saved ? voices.find((v) => v.name === saved && scoreVoice(v) > 0) : null;
  if (!chosen) {
    const ranked = voices.map((v) => ({ v, s: scoreVoice(v) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    chosen = ranked.length ? ranked[0].v : (voices.find((v) => /^es/i.test(v.lang)) || voices[0]);
  }
  try { localStorage.setItem('galax_preview_voice_name_' + base, chosen.name); } catch (e) {}
  return chosen;
}

function speak(text) {
  if (!('speechSynthesis' in window)) {
    note('La lectura en voz alta no está disponible en este navegador.');
    return Promise.resolve(false);
  }
  const clean = sanitizeTextForSpeech(text);
  return new Promise((resolve) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = SPEECH_LANG[selectedLangCode()] || 'es-PE';
    u.rate = 1.09;
    u.pitch = 1.25;
    u.volume = 1;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    u.onstart = () => {
      const ms = Math.min(4200, 900 + clean.length * 32);
      if (avatar) avatar.setSpeaking(ms);
    };
    u.onend = () => {
      if (avatar) avatar.setSpeaking(0);
      resolve(true);
    };
    u.onerror = () => {
      if (avatar) avatar.setSpeaking(0);
      resolve(false);
    };
    speechSynthesis.speak(u);
  });
}

window.__AIRI_SPEECH_TEST = { sanitizeTextForSpeech, pickVoice, scoreVoice };

/* ------------------------------------------------------------------
   Mensajes
   ------------------------------------------------------------------ */
function note(text) {
  const d = document.createElement('div');
  d.className = 'airi-msg assistant';
  d.textContent = text;
  body.appendChild(d);
  body.scrollTop = body.scrollHeight;
}

function showTyping() {
  const d = document.createElement('div');
  d.className = 'airi-msg assistant';
  d.innerHTML = '<span class="airi-typing" aria-label="Airi está escribiendo"><i></i><i></i><i></i></span>';
  body.appendChild(d);
  body.scrollTop = body.scrollHeight;
  return d;
}

function appendMsg(role, html, plain) {
  body.classList.add('has-messages');
  const d = document.createElement('div');
  d.className = 'airi-msg ' + role;
  d.innerHTML = html;
  if (role === 'assistant') {
    d.insertAdjacentHTML('beforeend', '<div class="speak-row"><button type="button" data-speak aria-label="Escuchar respuesta"><i class="fa-solid fa-volume"></i> Escuchar</button></div>');
  }
  body.appendChild(d);
  body.scrollTop = body.scrollHeight;
  d.dataset.plain = plain || '';
}

function renderAnswer(a) {
  let html = String(a.text || '').split('\n').map((l) => '<span>' + esc(l) + '</span>').join('<br>');
  if (a.products && a.products.length) {
    const cards = a.products
      .map((code) => (catalog?.products || []).find((p) => p.code === code))
      .filter(Boolean)
      .map(productCard);
    if (cards.length) html += cards.join('');
  }
  if (a.links && a.links.length) {
    html += '<div class="airi-links">' + a.links.map((l) =>
      '<a class="chip" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.text) + '</a>'
    ).join('') + '</div>';
  }
  return html;
}

async function imageAnswer(image) {
  const api = storeApi();
  if (api && typeof api.analyzeImage === 'function') {
    const result = await api.analyzeImage(image);
    if (result && result.available && !result.error) {
      if (result.products && result.products.length) {
        return {
          text: result.reply || 'Encontré estas coincidencias en el catálogo real. Confirma modelo, precio y stock antes de comprar.',
          products: result.products
        };
      }
      return {
        text: result.reply || 'No encontré coincidencias claras en el catálogo publicado. Puedes intentar con otra foto, buscar por nombre o modelo, o enviarla por WhatsApp para revisión humana.',
        links: [{ text: 'Enviar foto por WhatsApp', url: waUrl('Hola, les envío una foto para consultar.') }]
      };
    }
    if (result && result.available && result.error) {
      return {
        text: 'No pude completar la búsqueda visual en este momento. No voy a inventar resultados. Intenta de nuevo o envía la foto por WhatsApp para revisión humana.',
        links: [{ text: 'Enviar foto por WhatsApp', url: waUrl('Hola, les envío una foto para consultar.') }]
      };
    }
  }
  return {
    text: 'El análisis automático de imágenes aún no está disponible en la tienda. No voy a adivinar el modelo ni dar un diagnóstico. Puedes buscar por nombre, marca o modelo, o enviar la foto por WhatsApp para revisión humana.',
    links: [{ text: 'Enviar foto por WhatsApp', url: waUrl('Hola, les envío una foto para consultar.') }]
  };
}

let aiChatState = { checkedAt: 0, available: true };
async function aiAnswer(text) {
  const cloud = window.GalaxCloud;
  if (!cloud || typeof cloud.callFunction !== 'function') return null;
  if (!aiChatState.available && Date.now() - aiChatState.checkedAt < 5 * 60 * 1000) return null;
  try {
    const langCode = selectedLangCode();
    const payload = {
      message: langCode && langCode !== 'es' ? text + '\n\n(Responde en el idioma del usuario: ' + langCode + ')' : text,
      history: history.slice(0, -1).slice(-6).map((h) => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: h.text }))
    };
    const res = await cloud.callFunction('ai-chat', payload);
    aiChatState = { checkedAt: Date.now(), available: true };
    if (res && (res.reply || res.message)) return { text: String(res.reply || res.message), products: Array.isArray(res.products) ? res.products : [] };
    return null;
  } catch (e) {
    aiChatState = { checkedAt: Date.now(), available: false };
    return null;
  }
}

async function sendMessage(text, image) {
  if (!text && !image) return;
  hideSuggest();
  const q = String(text || '').trim();
  appendMsg('user', (image ? '<img class="airi-preview-img" src="' + image + '" alt="Imagen adjunta">' : '') + esc(q || 'Analiza esta imagen'), q);
  history.push({ role: 'user', text: q });
  if (history.length > 20) history.shift();
  saveHistory();
  logExchange('user', q || 'Imagen adjunta');
  if (avatar) avatar.setTyping(1400);
  const typing = showTyping();
  await new Promise((r) => setTimeout(r, 280));
  refreshCatalogFromStore();
  let a;
  if (image) {
    a = await imageAnswer(image);
  } else {
    a = (await aiAnswer(q)) || answerFor(q);
  }
  typing.remove();
  appendMsg('assistant', renderAnswer(a), a.text);
  history.push({ role: 'assistant', text: a.text });
  if (history.length > 20) history.shift();
  saveHistory();
  logExchange('assistant', a.text);
  if (voiceOut) speak(a.text);
  clearPendingImage();
}

/* ------------------------------------------------------------------
   Autocompletado
   ------------------------------------------------------------------ */
function hideSuggest() {
  if (!suggest) return;
  suggest.hidden = true;
  suggest.innerHTML = '';
}

function renderSuggest(raw) {
  if (!suggest) return;
  const q = norm(raw || '').trim();
  if (q.length < 2) { hideSuggest(); return; }
  const toks = q.split(/\W+/).filter((w) => w.length > 1);
  const list = (catalog?.products || [])
    .filter((p) => p.published !== false && p.stock > 0)
    .map((p) => {
      const hay = norm([p.name, p.model, p.brand, p.code, p.category, p.description, p.specText].join(' '));
      let s = 0;
      for (const t of toks) if (hay.includes(t)) s += t.length >= 4 ? 3 : 1;
      if (norm(p.code).includes(q)) s += 12;
      return { p, s };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.p.price - b.p.price)
    .slice(0, 4);
  if (!list.length) { hideSuggest(); return; }
  suggest.hidden = false;
  suggest.innerHTML = '<div class="airi-suggest-head">Coincidencias del catálogo real</div>' + list.map((x) =>
    '<button type="button" data-code="' + esc(x.p.code) + '"><span>' + esc(x.p.name.split(' — ')[0]) + '</span><small>' + money(x.p.price) + ' · ' + esc(x.p.code) + '</small></button>'
  ).join('');
}

/* ------------------------------------------------------------------
   Apertura, cierre y saludo
   ------------------------------------------------------------------ */
function clearChat() {
  body.innerHTML = '';
  body.classList.remove('has-messages');
  history.length = 0;
  try { localStorage.removeItem(HISTORY_KEY); } catch {}
  try { localStorage.removeItem(AI_SESSION_KEY); } catch {}
  Object.assign(context, { category: null, brand: null, use: null, max: null, min: null, lastList: [], lastQuery: null, desiredCount: 3, sort: null, seen: [] });
  greeted = false;
}

function welcomeMarkup() {
  return '<div class="airi-welcome">' +
    '<strong>¡Hola!</strong>' +
    '<p>Soy <b>Airi</b>, tu chatbot asistente oficial de <b class="airi-brand">GALAX PC REPAIR</b>.</p>' +
    '</div>';
}

function showGreeting() {
  if (greeted) return;
  greeted = true;
  body.insertAdjacentHTML('beforeend', welcomeMarkup());
  body.scrollTop = 0;
  startGreetingAnimation(2500);
  if (voiceOut) speak(WELCOME_TEXT);
}

function openPanel() {
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('airi-open');
  if (airiFab) airiFab.setAttribute('aria-expanded', 'true');
  showGreeting();
  setTimeout(() => input.focus(), 140);
}

function closePanel() {
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('airi-open');
  if (airiFab) airiFab.setAttribute('aria-expanded', 'false');
  hideSuggest();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (avatar) avatar.setSpeaking(0);
  clearChat();
}

/* Respaldo: el FAB solo enlaza aqui si la pagina no lo hizo antes
   (galax_preview.html lo marca con dataset.galaxAiriBound). */
if (airiFab && !airiFab.dataset.galaxAiriBound) {
  airiFab.addEventListener('click', () => {
    if (panel.classList.contains('open')) {
      closePanel();
    } else {
      lastFocus = document.activeElement;
      openPanel();
    }
  });
}

/* La X cierra el mismo panel sin importar qué botón lo abrió: se escucha
   por delegación para que funcione aunque el botón se recree en el DOM. */
document.addEventListener('click', function (event) {
  if (event.target.closest && event.target.closest('#closeChat')) closePanel();
});

if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    clearChat();
    showGreeting();
  });
}

/* Puente para el storefront (GALAX_STORE) */
window.GALAX_AIRI = {
  open: openPanel,
  close: closePanel,
  ask: function (text) {
    openPanel();
    setTimeout(function () { sendMessage(text); }, 160);
  },
  isOpen: function () { return panel.classList.contains('open'); }
};

/* ------------------------------------------------------------------
   Controles de voz y envío
   ------------------------------------------------------------------ */
function syncVoiceBtn() {
  if (!voiceBtn) return;
  voiceBtn.innerHTML = '<i class="fa-solid fa-' + (voiceOut ? 'volume-xmark' : 'volume') + '"></i>';
  voiceBtn.title = voiceOut ? 'Silenciar audio' : 'Activar audio';
  voiceBtn.setAttribute('aria-label', voiceBtn.title);
  voiceBtn.classList.toggle('is-muted', !voiceOut);
}
syncVoiceBtn();

if (voiceBtn) {
  voiceBtn.addEventListener('click', () => {
    voiceOut = !voiceOut;
    try { localStorage.setItem('galax_preview_voice', voiceOut ? '1' : '0'); } catch {}
    syncVoiceBtn();
    if (voiceOut) speak('Voz activada.');
    else if ('speechSynthesis' in window) speechSynthesis.cancel();
  });
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(input.value, pendingImage);
    input.value = '';
  });
}

if (input) {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage(input.value, pendingImage);
      input.value = '';
    }
  });
  input.addEventListener('input', () => {
    renderSuggest(input.value);
    if (avatar) avatar.setTyping(1000);
  });
}

document.querySelectorAll('[data-query]').forEach((b) => b.addEventListener('click', () => {
  if (!panel.classList.contains('open')) openPanel();
  setTimeout(() => sendMessage(b.dataset.query), 120);
}));

document.addEventListener('click', (e) => {
  const code = e.target.closest('[data-code]');
  if (code) {
    hideSuggest();
    sendMessage(code.dataset.code);
    return;
  }
  const sp = e.target.closest('[data-speak]');
  if (sp) {
    const m = sp.closest('.airi-msg');
    if (m) {
      // Leer el texto tal como se muestra (ya traducido al idioma elegido).
      const clone = m.cloneNode(true);
      clone.querySelectorAll('.speak-row, button, .airi-links').forEach((n) => n.remove());
      const shown = (clone.innerText || clone.textContent || '').trim();
      speak(shown || m.dataset.plain || '');
    }
    return;
  }
  const pcard = e.target.closest('.airi-product[data-pcode]');
  if (pcard) {
    const pcode = pcard.getAttribute('data-pcode');
    const api = storeApi();
    if (e.target.closest('[data-airi-view]')) {
      if (api && api.openProduct) api.openProduct(pcode);
      else note('La ficha del producto se abre en el catálogo de la tienda.');
      return;
    }
    if (e.target.closest('[data-airi-add]')) {
      if (api && api.addToCart) api.addToCart(pcode, 1);
      else note('El carrito se activa cuando termina de cargar la tienda.');
      return;
    }
    if (e.target.closest('[data-airi-fav]')) {
      if (api && api.toggleFavorite) { api.toggleFavorite(pcode); refreshChatFavs(); }
      return;
    }
  }
  if (suggest && !suggest.hidden && !e.target.closest('#suggest') && !e.target.closest('#chatInput')) hideSuggest();
});

function refreshChatFavs() {
  document.querySelectorAll('.airi-product[data-pcode]').forEach((card) => {
    const code = card.getAttribute('data-pcode');
    const btn = card.querySelector('[data-airi-fav]');
    if (!btn) return;
    const on = chatFavState(code);
    btn.classList.toggle('is-fav', on);
    btn.textContent = on ? 'Quitar' : 'Favorito';
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  if (document.getElementById('modalRoot') && document.getElementById('modalRoot').children.length) return;
  if (suggest && !suggest.hidden) hideSuggest();
  else if (panel.classList.contains('open')) closePanel();
});

/* ------------------------------------------------------------------
   Imagen, cámara y micrófono
   ------------------------------------------------------------------ */
function clearPendingImage() {
  pendingImage = null;
  if (pendingPreviewEl) { pendingPreviewEl.remove(); pendingPreviewEl = null; }
}

function setPendingImage(dataUrl) {
  clearPendingImage();
  pendingImage = dataUrl;
  if (!form || !form.parentNode) return;
  const el = document.createElement('div');
  el.className = 'airi-image-preview';
  el.innerHTML = '<img src="' + dataUrl + '" alt="Imagen adjunta"><span>Imagen lista para enviar</span><button type="button" aria-label="Quitar imagen"><i class="fa-solid fa-xmark"></i></button>';
  el.querySelector('button').addEventListener('click', clearPendingImage);
  form.parentNode.insertBefore(el, form);
  pendingPreviewEl = el;
}

if (importBtn && imageInput) {
  importBtn.addEventListener('click', () => imageInput.click());
  imageInput.addEventListener('change', () => {
    const f = imageInput.files?.[0];
    if (!f) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(f.type)) { note('Formato no admitido. Usa JPG, PNG o WEBP.'); return; }
    if (f.size > 8 * 1024 * 1024) { note('La imagen debe pesar menos de 8 MB.'); return; }
    const r = new FileReader();
    r.onload = () => setPendingImage(r.result);
    r.readAsDataURL(f);
    imageInput.value = '';
  });
}

if (cameraBtn) {
  cameraBtn.addEventListener('click', () => {
    const api = storeApi();
    if (api && typeof api.openCamera === 'function') {
      api.openCamera({ context: 'airi' });
      return;
    }
    note('La cámara se activa cuando termina de cargar la tienda. También puedes importar una imagen.');
  });
}

if (micBtn) {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    micBtn.disabled = true;
  } else {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SR();
    recognition.lang = SPEECH_LANG[selectedLangCode()] || 'es-PE';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => { recording = true; micBtn.classList.add('is-recording'); };
    recognition.onend = () => { recording = false; micBtn.classList.remove('is-recording'); };
    recognition.onresult = (e) => {
      let txt = '';
      for (let i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
      input.value = txt.trim();
      if (e.results[e.results.length - 1].isFinal) sendMessage(input.value);
    };
    recognition.onerror = (e) => {
      const reason = e && e.error;
      if (reason === 'no-speech') note('No escuché ninguna frase. Intenta de nuevo o escribe tu consulta.');
      else if (reason === 'not-allowed' || reason === 'service-not-allowed') note('No se concedió permiso para usar el micrófono. Puedes escribir tu consulta.');
      else if (reason === 'audio-capture') note('No encontramos un micrófono disponible. Puedes escribir tu consulta.');
      else note('El dictado por voz no está disponible en este momento. Puedes escribir tu consulta.');
    };
    micBtn.addEventListener('click', () => {
      try {
        recording ? recognition.stop() : recognition.start();
      } catch {
        note('No se pudo iniciar el micrófono.');
      }
    });
  }
}

loadCatalog();
