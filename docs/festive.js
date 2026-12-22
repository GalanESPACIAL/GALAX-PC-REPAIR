/* ==================================================================
   GALAX PC REPAIR — Modo festivo (configurable desde la APK)
   Lee store_festive_config (Supabase) y aplica: gorrito sobre Airi,
   fondos por seccion, efectos (nieve/particulas/luces) y sonido
   opcional con boton (sin reproduccion automatica).
   Si Supabase no responde, usa los assets locales por defecto.
   ================================================================== */
(function () {
  'use strict';

  var GH = '../assets/festive/';
  function hat(id, name, celebration, file) { return { id: id, name: name, celebration: celebration, url: GH + 'hats/' + file }; }
  function bg(id, name, celebration, file) { return { id: id, name: name, celebration: celebration, url: GH + 'backgrounds/' + file }; }
  function snd(id, name, celebration, file) { return { id: id, name: name, celebration: celebration, url: GH + 'sounds/' + file }; }

  var DEFAULTS = {
    version: 1, masterEnabled: true, mostrarMascotaFestiva: false, mascotEnabled: false, mascotCelebration: 'auto', mascotLibrary: [],
    manualCelebration: 'none', festiveMode: 'auto', manualCelebrations: [], autoSchedule: true, soundVolume: 0.5,
    schedule: [
      { id: 's-navidad', celebration: 'navidad', enabled: true, startMMDD: '12-05', endMMDD: '12-26' },
      { id: 's-anonuevo', celebration: 'anonuevo', enabled: true, startMMDD: '12-27', endMMDD: '01-02' },
      { id: 's-halloween', celebration: 'halloween', enabled: true, startMMDD: '10-24', endMMDD: '10-31' },
      { id: 's-sanvalentin', celebration: 'sanvalentin', enabled: true, startMMDD: '02-07', endMMDD: '02-14' },
      { id: 's-pascua', celebration: 'pascua', enabled: true, startMMDD: '04-01', endMMDD: '04-12' },
      { id: 's-fiestaspatrias', celebration: 'fiestaspatrias', enabled: true, startMMDD: '07-20', endMMDD: '07-29' }
    ],
    backgroundsLibrary: [
      bg('bg-navidad', 'Navidad: nieve y luces', 'navidad', 'navidad.jpg'),
      bg('bg-halloween', 'Halloween: luna y ambiente oscuro', 'halloween', 'halloween.jpg'),
      bg('bg-anonuevo', 'Ano Nuevo: fuegos artificiales', 'anonuevo', 'anonuevo.jpg'),
      bg('bg-sanvalentin', 'San Valentin: corazones', 'sanvalentin', 'sanvalentin.jpg'),
      bg('bg-pascua', 'Pascua: flores y primavera', 'pascua', 'pascua.jpg'),
      bg('bg-fiestaspatrias', 'Fiestas Patrias: rojo y blanco', 'fiestaspatrias', 'fiestaspatrias.jpg')
    ],
    backgroundsActive: { airi: { bgId: null }, home: { bgId: null }, login: { bgId: null }, catalog: { bgId: null }, all: { bgId: null } },
    soundsLibrary: [
      snd('snd-navidad', 'Navidad: Cyber-Huayno Navideño', 'navidad', 'navidad.mp3'),
      snd('snd-halloween', 'Halloween: Chicha-Terror Cibernético', 'halloween', 'halloween.mp3'),
      snd('snd-anonuevo', 'Ano Nuevo: campanadas', 'anonuevo', 'anonuevo.mp3'),
      snd('snd-sanvalentin', 'San Valentín: Vals-Neón Cuántico', 'sanvalentin', 'sanvalentin.mp3'),
      snd('snd-pascua', 'Pascua: Marinera-Primavera Cuántica', 'pascua', 'pascua.mp3'),
      snd('snd-fiestaspatrias', 'Fiestas Patrias: Zamacueca-Cósmica Imperial', 'fiestaspatrias', 'fiestaspatrias.mp3')
    ],
    soundsActive: {
      navidad: { soundId: 'snd-navidad', enabled: true }, halloween: { soundId: 'snd-halloween', enabled: true },
      anonuevo: { soundId: 'snd-anonuevo', enabled: true }, sanvalentin: { soundId: 'snd-sanvalentin', enabled: true },
      pascua: { soundId: 'snd-pascua', enabled: true }, fiestaspatrias: { soundId: 'snd-fiestaspatrias', enabled: true }
    },
    effects: { visual: true, decorations: false, animations: false, snow: false, lights: false, particles: false, backgrounds: true, sounds: true }
  };

  var PALETTES = {
    navidad: { type: 'snow', colors: ['#ffffff', '#ffffff', '#dbeafe'] },
    halloween: { type: 'spark', colors: ['#fb923c', '#a855f7', '#f8fafc'] },
    anonuevo: { type: 'confetti', colors: ['#22d3ee', '#f5c542', '#f472b6', '#34d399'] },
    sanvalentin: { type: 'hearts', colors: ['#f472b6', '#fb7185', '#fda4af'] },
    pascua: { type: 'petals', colors: ['#f9a8d4', '#fde68a', '#ffffff'] },
    fiestaspatrias: { type: 'confetti', colors: ['#dc2626', '#ffffff', '#dc2626'] }
  };

  var cfg = null;
  var lastSig = '';
  var loadSeq = 0;

  function supabaseCfg() {
    var c = (window.GALAX_CONFIG || {}).supabase || {};
    return { url: String(c.url || '').replace(/\/$/, ''), key: c.anonKey || '' };
  }

  function limaMMDD() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var m = '', d = '';
      parts.forEach(function (p) { if (p.type === 'month') m = p.value; if (p.type === 'day') d = p.value; });
      if (m && d) return m + '-' + d;
    } catch (e) { /* fallback local */ }
    var n = new Date();
    var p2 = function (v) { return String(v).padStart(2, '0'); };
    return p2(n.getMonth() + 1) + '-' + p2(n.getDate());
  }

  function inRange(today, start, end) {
    if (!start || !end) return false;
    if (start <= end) return today >= start && today <= end;
    return today >= start || today <= end;
  }

  var CELEBRATIONS = ['navidad', 'anonuevo', 'halloween', 'sanvalentin', 'pascua', 'fiestaspatrias', 'personalizado'];

  function isCelebration(value) {
    return CELEBRATIONS.indexOf(String(value || '')) >= 0;
  }

  function uniqueCelebrations(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (value) {
      var cel = String(value || '');
      if (isCelebration(cel) && out.indexOf(cel) < 0) out.push(cel);
    });
    return out;
  }

  function legacyManualCelebrations(c) {
    return isCelebration(c && c.manualCelebration) ? [String(c.manualCelebration)] : [];
  }

  function resolveCelebrations(c) {
    if (!c || c.masterEnabled === false) return [];
    if (c.festiveMode === 'normal' || c.manualCelebration === 'normal') return [];
    if (c.festiveMode === 'manual') {
      return uniqueCelebrations(Array.isArray(c.manualCelebrations) ? c.manualCelebrations : legacyManualCelebrations(c));
    }
    if (c.festiveMode === 'auto') {
      if (c.autoSchedule === false) return [];
    } else {
      /* Configuraciones anteriores a festiveMode: compatibilidad total. */
      if (Array.isArray(c.manualCelebrations)) {
        var manual = uniqueCelebrations(c.manualCelebrations);
        if (manual.length) return manual;
      }
      var legacy = legacyManualCelebrations(c);
      if (legacy.length) return legacy;
      if (c.autoSchedule === false) return [];
    }
    var today = limaMMDD();
    var hit = (c.schedule || []).filter(function (s) { return s.enabled !== false && isCelebration(s.celebration) && inRange(today, s.startMMDD, s.endMMDD); })[0];
    return hit ? [String(hit.celebration)] : [];
  }

  function resolveCelebration(c) {
    var list = resolveCelebrations(c);
    return list[0] || null;
  }

  function findById(list, id) {
    return (list || []).filter(function (x) { return x.id === id; })[0] || null;
  }

  function reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* Guirnalda a todo el ancho, colgando justo debajo del buscador:
     cable con caídas (swags) y focos redondos sobre la curva. */
  function positionLights(el) {
    if (!el) return;
    el.classList.remove('is-hero');
    var header = document.getElementById('siteHeader');
    var search = document.getElementById('headerSearchForm');
    if (!header || !search) {
      if (el.parentElement !== document.body) document.body.appendChild(el);
      return;
    }
    if (el.parentElement !== header) header.appendChild(el);
    var hr = header.getBoundingClientRect();
    var sr = search.getBoundingClientRect();
    if (!sr.width || !hr.width) return;
    el.style.left = '0px';
    el.style.right = '0px';
    el.style.width = '100%';
    el.style.top = Math.max(0, sr.bottom - hr.top - 16) + 'px';
    var w = el.clientWidth || hr.width;
    if (el.dataset.cel && Math.abs((parseFloat(el.dataset.garlandW) || 0) - w) > 4) buildLights(el, el.dataset.cel);
  }

  function buildLights(el, cel) {
    el.dataset.cel = cel;
    var pal = (PALETTES[cel] || PALETTES.navidad).colors;
    var lightPal = cel === 'navidad' ? ['#ff6b6b', '#ffd166', '#4ade80', '#60a5fa', '#ffffff']
      : (cel === 'halloween' ? ['#ff7a1a', '#ffa02e', '#9b5cff', '#ff8c1a', '#7c3aed', '#ffd166']
      : (cel === 'sanvalentin' ? ['#ff5c8a', '#ff8fb3', '#ffb3c6', '#ff2e63', '#ffffff', '#ff6b9d']
      : (cel === 'pascua' ? ['#ffd166', '#8be04e', '#7dd3fc', '#ffb3d9', '#c4b5fd', '#ffffff']
      : (cel === 'fiestaspatrias' ? ['#ff3b30', '#ffd166', '#ffffff', '#ff7a1a', '#ffffff', '#ff3b30']
      : (cel === 'normal' ? ['#ffd166', '#8be04e', '#7dd3fc', '#ffb3d9', '#c4b5fd', '#ffffff'] : pal)))));
    var w = Math.round(el.clientWidth || window.innerWidth || 360);
    el.dataset.garlandW = String(w);
    el.innerHTML = '';
    var segs = Math.max(2, Math.round(w / 150));
    var segW = w / segs;
    var topY = 8, sagY = 24, ctrlY = 2 * sagY - topY;
    var d = 'M0,' + topY;
    for (var k = 0; k < segs; k++) {
      d += ' Q' + (k * segW + segW / 2).toFixed(1) + ',' + ctrlY + ' ' + ((k + 1) * segW).toFixed(1) + ',' + topY;
    }
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'garland-wire');
    svg.setAttribute('viewBox', '0 0 ' + w + ' 56');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    el.appendChild(svg);
    var idx = 0;
    function bulb(x, y) {
      if (cel === 'fiestaspatrias') { idx++; return; }
      var s = document.createElement('span');
      var col = lightPal[idx % lightPal.length];
      s.style.background = col; s.style.color = col;
      s.style.left = x.toFixed(1) + 'px';
      s.style.top = '0px';
      s.style.marginLeft = '-10px';
      s.style.marginTop = (y + 8).toFixed(1) + 'px';
      s.style.animationDelay = (idx * 0.13) + 's';
      el.appendChild(s);
      idx++;
    }
    for (var seg = 0; seg < segs; seg++) {
      var x0 = seg * segW, x1 = (seg + 1) * segW, xm = x0 + segW / 2;
      var steps = Math.max(4, Math.round(segW / 36));
      for (var j = 0; j < steps; j++) {
        var t = j / steps;
        var bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1;
        var by = (1 - t) * (1 - t) * topY + 2 * (1 - t) * t * ctrlY + t * t * topY;
        bulb(bx, by);
      }
    }
    bulb(w, topY);
    if (cel === 'halloween') {
      function webEl(leftVal, flip) {
        var pts = '', arcs = '';
        for (var a = 0; a <= 90; a += 15) {
          var rad = a * Math.PI / 180;
          pts += '<line x1="0" y1="0" x2="' + (Math.cos(rad) * 120).toFixed(1) + '" y2="' + (Math.sin(rad) * 90).toFixed(1) + '"/>';
        }
        [18, 34, 52, 72].forEach(function (r) {
          var dd = '';
          for (var a2 = 0; a2 < 90; a2 += 15) {
            var r1 = a2 * Math.PI / 180, r2 = (a2 + 15) * Math.PI / 180, mid = (r1 + r2) / 2;
            dd += (a2 === 0 ? 'M' : 'Q' + (Math.cos(mid) * r * 0.82).toFixed(1) + ',' + (Math.sin(mid) * r * 0.82).toFixed(1) + ' ') + (Math.cos(r2) * r).toFixed(1) + ',' + (Math.sin(r2) * r).toFixed(1) + ' ';
          }
          arcs += '<path d="' + dd + '"/>';
        });
        var div = document.createElement('div');
        div.className = 'garland-web' + (flip ? ' flip' : '');
        div.style.left = leftVal;
        div.innerHTML = '<svg viewBox="0 0 120 90" aria-hidden="true"><g>' + pts + arcs + '</g></svg>';
        el.appendChild(div);
        return div;
      }
      webEl('0px', false);
      webEl('auto', true).style.right = '0px';
      for (var pseg = 0; pseg < segs; pseg++) {
        var pk = document.createElement('div');
        pk.className = 'garland-pumpkin';
        pk.style.left = (pseg * segW + segW / 2) + 'px';
        pk.style.top = (sagY + 2) + 'px';
        pk.innerHTML = '<svg viewBox="0 0 44 38" aria-hidden="true"><rect x="20" y="0" width="4" height="7" rx="2" fill="#2e7d32" transform="rotate(12 22 4)"/><ellipse cx="22" cy="21" rx="20" ry="15" fill="#ff7a1a" stroke="#8a3a00" stroke-width="1.5"/><path d="M12 8 Q10 21 12 34 M32 8 Q34 21 32 34 M22 6 L22 36" fill="none" stroke="rgba(122,46,0,.4)" stroke-width="1.4"/><polygon points="10,17 16,17 13,22" fill="#2b1200"/><polygon points="28,17 34,17 31,22" fill="#2b1200"/><path d="M11 25 L15 29 L19 25 L22 29 L25 25 L29 29 L33 25" fill="none" stroke="#2b1200" stroke-width="2" stroke-linejoin="round"/></svg>';
        el.appendChild(pk);
      }
      [0.16, 0.48, 0.82].forEach(function (fr) {
        var b = document.createElement('div');
        b.className = 'garland-bat';
        b.style.left = (fr * 100) + '%';
        b.innerHTML = '<svg viewBox="0 0 48 24" aria-hidden="true"><path d="M24 9 L20 3 L17 9 L8 4 L3 12 L10 13 L8 20 L16 16 L20 21 L24 14 L28 21 L32 16 L40 20 L38 13 L45 12 L40 4 L31 9 L28 3 Z"/></svg>';
        el.appendChild(b);
      });
      [0.32, 0.68].forEach(function (fr) {
        var sp = document.createElement('div');
        sp.className = 'garland-spider';
        sp.style.left = (fr * 100) + '%';
        sp.innerHTML = '<svg viewBox="0 0 26 48" aria-hidden="true"><line x1="13" y1="0" x2="13" y2="22"/><ellipse cx="13" cy="31" rx="6" ry="8"/><circle cx="13" cy="21" r="3.5"/><path d="M8 26 L2 22 M8 30 L1 30 M8 34 L3 39 M18 26 L24 22 M18 30 L25 30 M18 34 L23 39"/></svg>';
        el.appendChild(sp);
      });
    }
    if (cel === 'sanvalentin') {
      function heartEl(x, y, big) {
        var h = document.createElement('div');
        h.className = 'garland-heart' + (big ? '' : ' small');
        h.style.left = x + 'px';
        h.style.top = y + 'px';
        h.innerHTML = '<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C6 22 2 15 2 9 C2 4 6 1 11 1 C15 1 19 4 20 8 C21 4 25 1 29 1 C34 1 38 4 38 9 C38 15 34 22 20 33 Z"/><path class="heart-arrow" d="M6 30 L34 6 M30 5 L35 5 L34 10"/></svg>';
        el.appendChild(h);
      }
      for (var hseg = 0; hseg < segs; hseg++) heartEl(hseg * segW + segW / 2, sagY + 6, true);
      [0.18, 0.5, 0.82].forEach(function (fr) { heartEl(w * fr, topY + 2, false); });
    }
    if (cel === 'pascua') {
      var eggCols = ['#ffd166', '#8be04e', '#7dd3fc', '#ffb3d9', '#c4b5fd'];
      for (var eseg = 0; eseg < segs; eseg++) {
        var egg = document.createElement('div');
        egg.className = 'garland-egg';
        egg.style.left = (eseg * segW + segW / 2) + 'px';
        egg.style.top = (sagY + 6) + 'px';
        var ec = eggCols[eseg % eggCols.length];
        egg.innerHTML = '<svg viewBox="0 0 26 34" aria-hidden="true"><path d="M13 1 C19 1 24 12 24 21 C24 28 19 33 13 33 C7 33 2 28 2 21 C2 12 7 1 13 1 Z" fill="' + ec + '" stroke="rgba(255,255,255,.75)" stroke-width="1.2"/><path d="M3 14 Q13 19 23 14 M3 22 Q13 27 23 22" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2"/></svg>';
        el.appendChild(egg);
      }
      [0.18, 0.5, 0.82].forEach(function (fr) {
        var bn = document.createElement('div');
        bn.className = 'garland-bunny';
        bn.style.left = (fr * 100) + '%';
        bn.innerHTML = '<svg viewBox="0 0 30 38" aria-hidden="true"><ellipse cx="9" cy="8" rx="3.4" ry="7.5" transform="rotate(-10 9 8)"/><ellipse cx="21" cy="8" rx="3.4" ry="7.5" transform="rotate(10 21 8)"/><circle cx="15" cy="22" r="9"/><ellipse cx="15" cy="33" rx="10" ry="5"/></svg>';
        el.appendChild(bn);
      });
      [0.08, 0.34, 0.62, 0.9].forEach(function (fr, li) {
        var lf = document.createElement('div');
        lf.className = 'garland-leaf';
        lf.style.left = (fr * 100) + '%';
        lf.style.transform = 'rotate(' + (-24 + li * 17) + 'deg)';
        lf.innerHTML = '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 1 C14 6 15 13 8 19 C1 13 2 6 8 1 Z"/></svg>';
        el.appendChild(lf);
      });
    }
    if (cel === 'fiestaspatrias') {
      for (var fseg = 0; fseg < segs; fseg++) {
        [0.18, 0.38, 0.62, 0.82].forEach(function (ft, fk) {
          var fx0 = fseg * segW, fx1 = (fseg + 1) * segW, fxm = fx0 + segW / 2;
          var fx = (1 - ft) * (1 - ft) * fx0 + 2 * (1 - ft) * ft * fxm + ft * ft * fx1;
          var fy = (1 - ft) * (1 - ft) * topY + 2 * (1 - ft) * ft * ctrlY + ft * ft * topY;
          var fl = document.createElement('div');
          fl.className = 'garland-flag';
          fl.style.left = fx + 'px';
          fl.style.top = (fy + 2) + 'px';
          var fid = 'flagclip' + fseg + '_' + fk;
          fl.innerHTML = '<svg viewBox="0 0 38 32" aria-hidden="true"><clipPath id="' + fid + '"><polygon points="2,2 36,2 36,22 19,28 2,22"/></clipPath><g clip-path="url(#' + fid + ')"><rect x="2" y="2" width="11" height="26" fill="#d62828"/><rect x="13" y="2" width="12" height="26" fill="#f8f9fa"/><rect x="25" y="2" width="11" height="26" fill="#d62828"/></g><polygon points="2,2 36,2 36,22 19,28 2,22" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.2"/></svg>';
          el.appendChild(fl);
        });
      }
      [0.25, 0.5, 0.75].forEach(function (fr) {
        var rs = document.createElement('div');
        rs.className = 'garland-rosette';
        rs.style.left = (fr * 100) + '%';
        rs.style.top = '14px';
        rs.innerHTML = '<svg viewBox="0 0 32 40" aria-hidden="true"><polygon points="10,20 15,20 12,38" fill="#d62828"/><polygon points="17,20 22,20 20,38" fill="#d62828"/><circle cx="16" cy="16" r="13" fill="#d62828"/><circle cx="16" cy="16" r="9" fill="#f8f9fa"/><circle cx="16" cy="16" r="5" fill="#d62828"/></svg>';
        el.appendChild(rs);
      });
      [0.12, 0.38, 0.62, 0.88].forEach(function (fr) {
        var fw = document.createElement('div');
        fw.className = 'garland-spark';
        fw.style.left = (fr * 100) + '%';
        fw.innerHTML = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 0 L15 9 L24 5 L17 12 L25 14 L16 16 L20 24 L13 18 L6 24 L10 16 L1 14 L9 12 L2 5 L11 9 Z"/></svg>';
        el.appendChild(fw);
      });
      [0.22, 0.55, 0.78].forEach(function (fr) {
        var st2 = document.createElement('div');
        st2.className = 'garland-streamer';
        st2.style.left = (fr * 100) + '%';
        st2.innerHTML = '<svg viewBox="0 0 18 48" aria-hidden="true"><path d="M10 0 C18 8 4 16 12 24 C18 30 8 38 13 46" fill="none" stroke="#d62828" stroke-width="3.5"/><path d="M4 4 C12 12 0 20 6 28 C10 33 3 40 6 46" fill="none" stroke="#f8f9fa" stroke-width="3"/></svg>';
        el.appendChild(st2);
      });
    }
  }

  function ensureLightsEl() {
    var el = document.getElementById('festiveLights');
    if (!el) {
      el = document.createElement('div');
      el.id = 'festiveLights';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    positionLights(el);
    return el;
  }

  function ensureCanvasEl() {
    var el = document.getElementById('festiveFxCanvas');
    if (!el) {
      el = document.createElement('canvas');
      el.id = 'festiveFxCanvas';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    return el;
  }

  var fx = { raf: 0, parts: [], type: 'snow', colors: ['#fff'] };

  function stopParticles() {
    if (fx.raf) cancelAnimationFrame(fx.raf);
    fx.raf = 0; fx.parts = [];
    var c = document.getElementById('festiveFxCanvas');
    if (c) { c.style.display = 'none'; var ctx = c.getContext('2d'); if (ctx) ctx.clearRect(0, 0, c.width, c.height); }
  }

  function startParticles(cel) {
    var canvas = ensureCanvasEl();
    var pal = PALETTES[cel] || PALETTES.navidad;
    fx.type = pal.type; fx.colors = pal.colors;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    canvas.style.display = 'block';
    function make(init) {
      return {
        x: Math.random() * window.innerWidth,
        y: init ? Math.random() * window.innerHeight : -20 - Math.random() * 60,
        s: 2 + Math.random() * 5,
        sp: 0.35 + Math.random() * 1.1,
        dr: (Math.random() - 0.5) * 0.6,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        col: fx.colors[Math.floor(Math.random() * fx.colors.length)],
        a: 0.35 + Math.random() * 0.5
      };
    }
    fx.parts = Array.from({ length: 70 }, function () { return make(true); });
    var last = 0;
    function drawHeart(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.2);
      var s = p.s * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.5, -s, s, -s * 0.4, 0, s * 0.5);
      ctx.fill(); ctx.restore();
    }
    function frame(time) {
      if (!fx.raf) return;
      fx.raf = requestAnimationFrame(frame);
      if (time - last < 33) return;
      last = time;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      var rising = fx.type === 'spark';
      fx.parts.forEach(function (p) {
        p.y += rising ? -p.sp * 0.6 : p.sp;
        p.x += p.dr + Math.sin((p.y + p.rot * 100) * 0.01) * 0.3;
        p.rot += p.spin;
        if (!rising && p.y > window.innerHeight + 24) { p.y = -20; p.x = Math.random() * window.innerWidth; }
        if (rising && p.y < -24) { p.y = window.innerHeight + 20; p.x = Math.random() * window.innerWidth; }
        if (p.x < -30) p.x = window.innerWidth + 20;
        if (p.x > window.innerWidth + 30) p.x = -20;
        ctx.save(); ctx.globalAlpha = p.a; ctx.fillStyle = p.col; ctx.strokeStyle = p.col;
        if (fx.type === 'snow') {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 0.55, 0, Math.PI * 2); ctx.fill();
        } else if (fx.type === 'hearts') {
          drawHeart(p);
        } else if (fx.type === 'petals') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.9, p.s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
        } else if (fx.type === 'confetti') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.s * 0.7, -p.s * 0.35, p.s * 1.4, p.s * 0.7);
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 0.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
    }
    fx.raf = requestAnimationFrame(frame);
  }

  var audioEl = null;
  var autoplaySrc = '';
  /* El MP3 navideño actual es el Cyber-Huayno: se versiona la URL para que
     ningún navegador sirva la versión anterior desde caché. */
  function soundUrl(url) {
    if (!url) return url;
    var sep = url.indexOf('?') >= 0 ? '&' : '?';
    if (url.indexOf('navidad.mp3') >= 0) return url + sep + 'v=20261210cyberhuayno';
    if (url.indexOf('anonuevo.mp3') >= 0) return url + sep + 'v=20261210quantumfestejo';
    if (url.indexOf('halloween.mp3') >= 0) return url + sep + 'v=20261210chichaterror';
    if (url.indexOf('sanvalentin.mp3') >= 0) return url + sep + 'v=20261210valsneon';
    if (url.indexOf('pascua.mp3') >= 0) return url + sep + 'v=20261210marinera';
    if (url.indexOf('fiestaspatrias.mp3') >= 0) return url + sep + 'v=20261210zamacueca';
    return url;
  }

  function ensureAudio() {
    if (!audioEl) {
      audioEl = document.createElement('audio');
      audioEl.id = 'festiveAudio';
      audioEl.loop = true;
      audioEl.preload = 'none';
      document.body.appendChild(audioEl);
    }
    return audioEl;
  }

  function soundButtons() {
    return ['festiveSoundBtn'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  }

  function wireSoundButton() {
    var btns = soundButtons();
    if (!btns.length) return;
    btns.forEach(function (btn) {
      if (btn.dataset.galaxFestiveWired) return;
      btn.dataset.galaxFestiveWired = '1';
      btn.addEventListener('click', function () {
        var a = ensureAudio();
        if (!a.src) return;
        if (a.paused) {
          a.dataset.gxAutoplayWanted = '1';
          a.play().catch(function () { /* sin gesto valido: se mantiene en pausa */ });
        } else {
          a.dataset.gxAutoplayWanted = '0';
          a.pause();
        }
        syncSoundIcon();
      });
    });
    var a0 = ensureAudio();
    if (!a0.dataset.galaxFestiveWired) {
      a0.dataset.galaxFestiveWired = '1';
      a0.addEventListener('play', syncSoundIcon);
      a0.addEventListener('pause', syncSoundIcon);
    }
  }

  /* Si el navegador bloquea el autoplay con sonido (primera visita, sin
     gesto), el sonido arranca con el primer toque/clic en la pagina. */
  function armAutoplayResume(a) {
    if (!a || a.dataset.gxResumeArmed) return;
    a.dataset.gxResumeArmed = '1';
    function resume(e) {
      if (e.target && e.target.closest && e.target.closest('#festiveSoundBtn')) return;
      document.removeEventListener('pointerdown', resume, true);
      document.removeEventListener('keydown', resume, true);
      delete a.dataset.gxResumeArmed;
      if (!a.paused || a.dataset.gxAutoplayWanted !== '1') return;
      a.play().catch(function () {});
    }
    document.addEventListener('pointerdown', resume, true);
    document.addEventListener('keydown', resume, true);
  }

  /* Luces navideñas al ritmo: cada tiempo del galope (132 BPM) destella
     un grupo alterno de focos. Se basa en audio.currentTime. */
  var lightsRaf = 0;
  function stopLightPulse() {
    if (lightsRaf) cancelAnimationFrame(lightsRaf);
    lightsRaf = 0;
    var ls = document.getElementById('festiveLights');
    if (ls) {
      ls.querySelectorAll('span').forEach(function (s) {
        s.style.animation = ''; s.style.opacity = ''; s.style.transform = ''; s.style.filter = '';
      });
      ls.querySelectorAll('.garland-pumpkin, .garland-heart, .garland-egg, .garland-bunny, .garland-flag, .garland-rosette').forEach(function (p2) {
        p2.style.opacity = ''; p2.style.transform = '';
      });
    }
  }

  function startLightPulse(cel) {
    var conf = cel === 'navidad' ? { step: 60 / 132, total: 48 * 60 / 132 }
      : (cel === 'anonuevo' ? { step: 3 * (60 / 138 / 2), total: 96 * (60 / 138 / 2) }
      : (cel === 'halloween' ? { step: 60 / 115, total: 48 * 60 / 115 }
      : (cel === 'sanvalentin' ? { step: 60 / 96, total: 36 * 60 / 96 }
      : (cel === 'pascua' ? { step: 3 * (60 / 126 / 2), total: 96 * (60 / 126 / 2) }
      : (cel === 'fiestaspatrias' ? { step: 3 * (60 / 118 / 2), total: 96 * (60 / 118 / 2) } : null)))));
    if (!conf || lightsRaf || reducedMotion()) return;
    var step = conf.step, loopLen = conf.total, activeUntil = conf.total - 0.01;
    function frame() {
      lightsRaf = requestAnimationFrame(frame);
      var lights = document.getElementById('festiveLights');
      if (!lights || lights.style.display === 'none') { stopLightPulse(); return; }
      var a = audioEl;
      var playing = !!(a && !a.paused && !a.ended && a.src);
      var t = playing ? (a.currentTime % loopLen) : -1;
      var spans = lights.querySelectorAll('span');
      if (!playing || t < 0 || t >= activeUntil) {
        spans.forEach(function (s) {
          s.style.animation = ''; s.style.opacity = ''; s.style.transform = ''; s.style.filter = '';
        });
        return;
      }
      var beat = Math.floor(t / step);
      var phase = (t - beat * step) / step;
      var pulse = Math.exp(-phase * 4);
      spans.forEach(function (s, i) {
        var onBeat = ((i + beat) % 2 === 0);
        var p = onBeat ? pulse : pulse * 0.35;
        s.style.animation = 'none';
        s.style.opacity = (0.62 + 0.38 * p).toFixed(3);
        s.style.transform = 'scale(' + (0.92 + 0.45 * p).toFixed(3) + ')';
        s.style.filter = 'brightness(' + (1.0 + 0.9 * p).toFixed(3) + ')';
      });
      lights.querySelectorAll('.garland-pumpkin, .garland-heart, .garland-egg, .garland-bunny, .garland-flag, .garland-rosette').forEach(function (p2, pi2) {
        var pp = ((pi2 + beat) % 2 === 0) ? pulse : pulse * 0.4;
        p2.style.opacity = (0.72 + 0.28 * pp).toFixed(3);
        p2.style.transform = 'translateX(-50%) scale(' + (0.94 + 0.16 * pp).toFixed(3) + ')';
      });
    }
    lightsRaf = requestAnimationFrame(frame);
  }

  function syncSoundIcon() {
    if (!audioEl) return;
    var label = audioEl.paused ? 'Activar sonido festivo' : 'Silenciar sonido festivo';
    var iconClass = 'fa-solid ' + (audioEl.paused ? 'fa-music' : 'fa-volume-high');
    soundButtons().forEach(function (btn) {
      var icon = btn.querySelector('i');
      if (icon) icon.className = iconClass;
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-pressed', String(!audioEl.paused));
      btn.classList.toggle('is-active', !audioEl.paused);
    });
  }

  function bgUrlFor(cfgObj, target, cel) {
    /* Fondos festivos desactivados por pedido del usuario: la web usa su fondo normal.
       La libreria y la configuracion se conservan para poder reactivarlos si se desea. */
    return '';
    var act = cfgObj.backgroundsActive || {};
    var chosen = (act[target] && act[target].bgId) || (act.all && act.all.bgId) || null;
    if (chosen) {
      var item = findById(cfgObj.backgroundsLibrary, chosen);
      if (item) return item.url;
    }
    if (cel && cel !== 'normal') {
      var lib = cfgObj.backgroundsLibrary || [];
      var auto = lib.filter(function (x) { return x.id === 'bg-' + cel; })[0] || lib.filter(function (x) { return x.celebration === cel; })[0];
      if (auto) return auto.url;
    }
    return '';
  }

  function setBg(el, url) {
    if (!el) return;
    var want = url ? 'url("' + String(url).replace(/"/g, '') + '")' : '';
    if (el.dataset.festiveBg === want) return;
    el.dataset.festiveBg = want;
    el.style.backgroundImage = want;
    if (want) { el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; }
  }

  /* ------------------------------------------------------------------
     Sistema elegante: elementos pequenos que caen desde arriba.
     Se configura desde la APK y el panel web (misma configuracion).
     ------------------------------------------------------------------ */
  var FALL_ITEMS = {
    navidad: [
      { id: 'tree', glyph: '🎄', color: '', min: 34, max: 68, weight: 1 },
      { id: 'snowman', glyph: '⛄', color: '', min: 26, max: 48, weight: 1 },
      { id: 'santa', glyph: '🎅', color: '', min: 24, max: 44, weight: 1 },
      { id: 'gift', glyph: '🎁', color: '', min: 16, max: 32, weight: 2 },
      { id: 'bell', glyph: '🔔', color: '', min: 14, max: 28, weight: 2 },
      { id: 'candy', glyph: '🍬', color: '', min: 14, max: 26, weight: 2 },
      { id: 'bow', glyph: '🎀', color: '', min: 14, max: 26, weight: 1 },
      { id: 'star', glyph: '⭐', color: '', min: 10, max: 20, weight: 2 },
      { id: 'snow', glyph: '❄', color: 'rgba(220,235,255,.9)', min: 9, max: 20, weight: 4 },
      { id: 'sock', glyph: '🧦', color: '', min: 14, max: 26, weight: 1 },
      { id: 'deer', glyph: '🦌', color: '', min: 22, max: 38, weight: 1 },
      { id: 'cookie', glyph: '🍪', color: '', min: 12, max: 22, weight: 1 }
    ],
    anonuevo: [
      { id: 'party', glyph: '🎉', color: '', min: 26, max: 52, weight: 1 },
      { id: 'confetti', glyph: '🎊', color: '', min: 18, max: 36, weight: 2 },
      { id: 'glass', glyph: '🥂', color: '', min: 16, max: 30, weight: 2 },
      { id: 'spark', glyph: '✨', color: '', min: 12, max: 24, weight: 3 },
      { id: 'star', glyph: '⭐', color: '', min: 10, max: 20, weight: 2 },
      { id: 'dot', glyph: '●', color: 'rgba(34,211,238,.85)', min: 5, max: 10, weight: 3 }
    ],
    sanvalentin: [
      { id: 'heart', glyph: '💖', color: '', min: 20, max: 40, weight: 2 },
      { id: 'heart2', glyph: '❤️', color: '', min: 14, max: 30, weight: 3 },
      { id: 'love', glyph: '💘', color: '', min: 16, max: 30, weight: 1 },
      { id: 'rose', glyph: '🌹', color: '', min: 18, max: 34, weight: 1 },
      { id: 'spark', glyph: '✨', color: '', min: 10, max: 20, weight: 2 }
    ],
    halloween: [
      { id: 'pumpkin', glyph: '🎃', color: '', min: 26, max: 50, weight: 2 },
      { id: 'bat', glyph: '🦇', color: '', min: 20, max: 40, weight: 2 },
      { id: 'ghost', glyph: '👻', color: '', min: 22, max: 40, weight: 1 },
      { id: 'spider', glyph: '🕷', color: '', min: 14, max: 26, weight: 1 },
      { id: 'web', glyph: '🕸', color: '', min: 16, max: 30, weight: 1 },
      { id: 'candy', glyph: '🍬', color: '', min: 12, max: 22, weight: 1 },
      { id: 'star', glyph: '⭐', color: '', min: 9, max: 18, weight: 2 }
    ],
    pascua: [
      { id: 'chick', glyph: '🐣', color: '', min: 24, max: 42, weight: 1 },
      { id: 'egg', glyph: '🥚', color: '', min: 16, max: 30, weight: 3 },
      { id: 'flower', glyph: '🌸', color: '', min: 14, max: 28, weight: 3 },
      { id: 'tulip', glyph: '🌷', color: '', min: 16, max: 30, weight: 2 },
      { id: 'butterfly', glyph: '🦋', color: '', min: 18, max: 32, weight: 1 }
    ],
    fiestaspatrias: [
      { id: 'star', glyph: '⭐', color: '', min: 10, max: 20, weight: 3 },
      { id: 'dot', glyph: '●', color: 'rgba(248,113,113,.9)', min: 5, max: 10, weight: 3 },
      { id: 'trumpet', glyph: '🎺', color: '', min: 18, max: 32, weight: 1 },
      { id: 'party', glyph: '🎉', color: '', min: 22, max: 40, weight: 1 }
    ],
    personalizado: [
      { id: 'star', glyph: '⭐', color: '', min: 10, max: 20, weight: 3 },
      { id: 'spark', glyph: '✨', color: '', min: 12, max: 22, weight: 2 },
      { id: 'dot', glyph: '●', color: 'rgba(34,211,238,.85)', min: 5, max: 10, weight: 2 }
    ]
  };

  var fall = { canvas: null, ctx: null, items: [], raf: 0, cel: null, celebrations: [], list: [], speed: 5, intensity: 5, currentIds: null, key: '', last: 0, w: 0, h: 0, reduced: false };

  function ensureFallCanvas() {
    var existing = document.querySelectorAll('#festiveFall');
    for (var i = 1; i < existing.length; i++) existing[i].remove();
    if (existing.length && document.body.contains(existing[0])) {
      fall.canvas = existing[0];
      fall.ctx = fall.canvas.getContext('2d');
      return fall.canvas;
    }
    if (fall.canvas && document.body.contains(fall.canvas)) return fall.canvas;
    var cv = document.createElement('canvas');
    cv.id = 'festiveFall';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    fall.canvas = cv;
    fall.ctx = cv.getContext('2d');
    return cv;
  }

  function resizeFall() {
    if (!fall.canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    fall.w = window.innerWidth;
    fall.h = window.innerHeight;
    fall.canvas.width = Math.floor(fall.w * dpr);
    fall.canvas.height = Math.floor(fall.h * dpr);
    fall.canvas.style.width = fall.w + 'px';
    fall.canvas.style.height = fall.h + 'px';
    if (fall.ctx) fall.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pickWeighted(list) {
    var total = list.reduce(function (a, it) { return a + (it.weight || 1); }, 0);
    var roll = Math.random() * total;
    for (var i = 0; i < list.length; i++) { roll -= (list[i].weight || 1); if (roll <= 0) return list[i]; }
    return list[0];
  }

  function buildFallList(celebrations, fallItemsCfg) {
    var out = [];
    (celebrations || []).forEach(function (cel) {
      var preset = FALL_ITEMS[cel] || FALL_ITEMS.personalizado;
      var saved = fallItemsCfg && Array.isArray(fallItemsCfg[cel]) ? fallItemsCfg[cel] : null;
      preset.forEach(function (it) {
        if (!saved || saved.indexOf(it.id) >= 0) out.push(Object.assign({}, it, { cel: cel }));
      });
    });
    return out;
  }

  function enabledPreset(cel, ids) {
    var preset = FALL_ITEMS[cel] || FALL_ITEMS.navidad;
    if (!ids) return preset;
    var out = preset.filter(function (it) { return ids.indexOf(it.id) >= 0; });
    return out;
  }

  function makeFallItem(list, initial) {
    var it = pickWeighted(list);
    var size = it.min + Math.random() * (it.max - it.min);
    var still = !!fall.reduced;
    return {
      cel: it.cel || null,
      glyph: it.glyph, color: it.color || '#ffffff', size: size,
      x: Math.random() * fall.w,
      y: initial ? Math.random() * fall.h : -size * 2,
      vy: (26 + fall.speed * 15) * (0.7 + size / 32) * (0.85 + Math.random() * 0.3),
      vx: still ? 0 : (Math.random() - 0.5) * 16,
      sway: still ? 0 : 6 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      rot: still ? 0 : (Math.random() - 0.5) * 0.7,
      vr: still ? 0 : (Math.random() - 0.5) * 1.4,
      alpha: 0.5 + Math.random() * 0.4
    };
  }

  function fallFrame(ts) {
    if (!fall.ctx) { fall.raf = 0; return; }
    var dt = Math.min(0.05, Math.max(0.001, (ts - (fall.last || ts)) / 1000));
    fall.last = ts;
    if (fall.canvas && fall.canvas.clientWidth && Math.abs(fall.canvas.clientWidth - fall.w) > 2) resizeFall();
    var ctx = fall.ctx;
    ctx.clearRect(0, 0, fall.w, fall.h);
    var list = fall.list || [];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < fall.items.length; i++) {
      var p = fall.items[i];
      if (!p) continue;
      p.y += p.vy * dt;
      p.phase += dt * 1.1;
      p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
      p.rot += p.vr * dt;
      if (p.y > fall.h + 30 || p.x < -40 || p.x > fall.w + 40) {
        if (list.length) fall.items[i] = makeFallItem(list, false);
        else fall.items[i] = null;
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.font = p.size.toFixed(1) + 'px "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillStyle = p.color;
      ctx.fillText(p.glyph, 0, 0);
      ctx.restore();
    }
    fall.raf = requestAnimationFrame(fallFrame);
  }

  function stopFall() {
    if (fall.raf) cancelAnimationFrame(fall.raf);
    fall.raf = 0;
    fall.items = [];
    fall.cel = null;
    fall.celebrations = [];
    fall.list = [];
    fall.key = '';
    if (fall.canvas) {
      fall.canvas.dataset.celebrations = '';
      fall.canvas.dataset.primary = '';
    }
    if (fall.ctx) fall.ctx.clearRect(0, 0, fall.w, fall.h);
  }

  function startFall(celebrations, speed, intensity, fallItemsCfg) {
    var listCelebrations = uniqueCelebrations(Array.isArray(celebrations) ? celebrations : []);
    var list = buildFallList(listCelebrations, fallItemsCfg || {});
    var idsKey = listCelebrations.map(function (cel) {
      var saved = fallItemsCfg && Array.isArray(fallItemsCfg[cel]) ? fallItemsCfg[cel].join(',') : '*';
      return cel + ':' + saved;
    }).join(';');
    var key = listCelebrations.join(',') + '|' + speed + '|' + intensity + '|' + idsKey + '|' + (fall.reduced ? 'reduced' : 'full');
    if (fall.raf && fall.key === key && fall.canvas && document.body.contains(fall.canvas)) return;

    /* Detener siempre el ciclo anterior antes de crear uno nuevo (sin duplicados). */
    if (fall.raf) cancelAnimationFrame(fall.raf);
    fall.raf = 0;
    fall.items = [];
    fall.celebrations = listCelebrations;
    fall.cel = listCelebrations[0] || null;
    fall.list = list;
    fall.speed = speed; fall.intensity = intensity; fall.key = key; fall.currentIds = null;

    if (!list.length) {
      if (fall.canvas) { fall.canvas.dataset.celebrations = listCelebrations.join(','); fall.canvas.dataset.primary = fall.cel || ''; }
      if (fall.ctx) fall.ctx.clearRect(0, 0, fall.w, fall.h);
      return;
    }

    ensureFallCanvas();
    resizeFall();
    fall.canvas.dataset.celebrations = listCelebrations.join(',');
    fall.canvas.dataset.primary = fall.cel || '';
    var baseTarget = 10 + intensity * 6;
    var target = Math.round(baseTarget * (1 + Math.max(0, listCelebrations.length - 1) * 0.2));
    target = Math.max(6, Math.min(90, target));
    fall.items = [];
    for (var i = 0; i < target; i++) fall.items.push(makeFallItem(list, true));
    fall.last = 0;
    fall.raf = requestAnimationFrame(fallFrame);
  }

  function applyFall(c, celebrations) {
    var fx = c.effects || {};
    var isAdminRoute = /^#\/admin/i.test(location.hash || '');
    var list = uniqueCelebrations(Array.isArray(celebrations) ? celebrations : (celebrations ? [celebrations] : []));
    var on = list.length > 0 && fx.visual !== false && !isAdminRoute;
    if (!on) { stopFall(); return; }
    var speed = Math.min(10, Math.max(1, Number(c.fallSpeed) || 5));
    var intensity = Math.min(10, Math.max(1, Number(c.fallIntensity) || 5));
    fall.reduced = reducedMotion();
    startFall(list, speed, intensity, c.fallItems || {});
  }

  function apply(c) {
    if (!c) return;
    var celebrations = resolveCelebrations(c);
    var cel = celebrations[0] || null;
    var fxOn = c.effects || {};
    var master = celebrations.length > 0;
    var normalMode = celebrations.length === 0 && c.masterEnabled !== false;
    var bgMaster = c.masterEnabled !== false;

    /* Gorritos festivos eliminados permanentemente. */

    /* --- Fondos por seccion --- */
    var bgsOn = fxOn.backgrounds !== false;
    var stage = document.querySelector('.airi-stage');
    setBg(stage, (bgMaster && bgsOn) ? bgUrlFor(c, 'airi', cel) : '');
    var homeUrl = (bgMaster && bgsOn) ? bgUrlFor(c, 'home', cel) : '';
    if (homeUrl) {
      document.documentElement.style.setProperty('--festive-home-bg', 'url("' + homeUrl.replace(/"/g, '') + '")');
      document.body.classList.add('festive-bg-on');
    } else {
      document.documentElement.style.removeProperty('--festive-home-bg');
      document.body.classList.remove('festive-bg-on');
    }
    setBg(document.querySelector('.gx-auth-wrap'), (bgMaster && bgsOn) ? bgUrlFor(c, 'login', cel) : '');
    var catHost = document.querySelector('.gx-catalog-toolbar');
    setBg(catHost ? catHost.closest('.container') : null, (bgMaster && bgsOn) ? bgUrlFor(c, 'catalog', cel) : '');

    /* --- Nuevo sistema: elementos pequenos que caen (sin luces, mascotas ni adornos) --- */
    var lights = ensureLightsEl();
    lights.style.display = 'none';
    stopLightPulse();
    stopParticles();
    var fxCanvas = document.getElementById('festiveFxCanvas');
    if (fxCanvas) fxCanvas.style.display = 'none';
    applyFall(c, celebrations);

    /* --- Sonido festivo: automatico al ingresar (desde la APK se activa/desactiva) --- */
    wireSoundButton();
    var sndOn = master && fxOn.sounds !== false;
    var sndSel = null;
    if (sndOn) {
      for (var si = 0; si < celebrations.length && !sndSel; si++) {
        var candCel = celebrations[si];
        var candSa = (c.soundsActive || {})[candCel] || {};
        var candItem = candSa.soundId ? findById(c.soundsLibrary, candSa.soundId) : null;
        if (candSa.enabled === true && candItem && candItem.url) sndSel = { cel: candCel, sa: candSa, item: candItem };
      }
    }
    var sa = sndSel ? sndSel.sa : {};
    var sndItem = sndSel ? sndSel.item : null;
    var showBtn = !!sndSel;
    soundButtons().forEach(function (b) {
      b.hidden = !showBtn;
      if (showBtn) b.title = sndItem.name || 'Sonido festivo';
    });
    if (showBtn) {
      var a = ensureAudio();
      a.volume = Math.min(1, Math.max(0, Number(c.soundVolume) || 0));
      var sndUrl = soundUrl(sndItem.url);
      if (a.getAttribute('src') !== sndUrl) { a.src = sndUrl; a.pause(); }
      a.dataset.gxAutoplayWanted = '1';
      syncSoundIcon();
      if (autoplaySrc !== a.src) {
        autoplaySrc = a.src;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () { armAutoplayResume(a); });
      }
    } else if (audioEl) {
      autoplaySrc = '';
      delete audioEl.dataset.gxAutoplayWanted;
      if (!audioEl.paused) audioEl.pause();
      syncSoundIcon();
    }
    return cel;
  }

  function signature(c) {
    try { return JSON.stringify(c); } catch (e) { return String(Math.random()); }
  }

  function applyCurrent() {
    if (!cfg) return;
    var sig = signature(cfg);
    var celebrations = resolveCelebrations(cfg);
    var cel = celebrations[0] || null;
    var key = sig + '|' + celebrations.join(',');
    if (key === lastSig) {
      // reaplica fondos y efectos (la vista puede haber cambiado de ruta) sin tocar el resto
      var fxOn = cfg.effects || {};
      var lightsEl = ensureLightsEl();
      lightsEl.style.display = 'none';
      stopLightPulse();
      applyFall(cfg, celebrations);
      if (fxOn.backgrounds !== false && cfg.masterEnabled !== false) {
        setBg(document.querySelector('.airi-stage'), bgUrlFor(cfg, 'airi'));
        setBg(document.querySelector('.gx-auth-wrap'), bgUrlFor(cfg, 'login'));
        var ch = document.querySelector('.gx-catalog-toolbar');
        setBg(ch ? ch.closest('.container') : null, bgUrlFor(cfg, 'catalog'));
      }
      return;
    }
    lastSig = key;
    apply(cfg);
  }

  function loadConfig() {
    var mySeq = ++loadSeq;
    var sc = supabaseCfg();
    if (!sc.url || !sc.key) { cfg = cfg || DEFAULTS; applyCurrent(); return; }
    fetch(sc.url + '/rest/v1/store_festive_config?id=eq.1&select=config', {
      headers: { apikey: sc.key, Authorization: 'Bearer ' + sc.key }
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (rows) {
      if (mySeq !== loadSeq) return;
      var remote = (rows && rows[0] && rows[0].config) || null;
      cfg = remote ? Object.assign({}, DEFAULTS, remote) : DEFAULTS;
      applyCurrent();
    }).catch(function () {
      if (mySeq !== loadSeq) return;
      cfg = cfg || DEFAULTS;
      applyCurrent();
    });
  }

  function init() {
    loadConfig();
    window.addEventListener('hashchange', applyCurrent);
    window.addEventListener('resize', function () { lastSig = ''; applyCurrent(); });
    setInterval(applyCurrent, 2000);
    setInterval(loadConfig, 10000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) loadConfig();
    });
  }

  window.GALAX_FESTIVE = { refresh: loadConfig, applyNow: applyCurrent, celebrations: function () { return resolveCelebrations(cfg || DEFAULTS); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
