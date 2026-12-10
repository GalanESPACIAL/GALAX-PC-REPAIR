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
    version: 1, masterEnabled: true, manualCelebration: 'none', autoSchedule: true, soundVolume: 0.5,
    schedule: [
      { id: 's-navidad', celebration: 'navidad', enabled: true, startMMDD: '12-05', endMMDD: '12-26' },
      { id: 's-anonuevo', celebration: 'anonuevo', enabled: true, startMMDD: '12-27', endMMDD: '01-02' },
      { id: 's-halloween', celebration: 'halloween', enabled: true, startMMDD: '10-24', endMMDD: '10-31' },
      { id: 's-sanvalentin', celebration: 'sanvalentin', enabled: true, startMMDD: '02-07', endMMDD: '02-14' },
      { id: 's-pascua', celebration: 'pascua', enabled: true, startMMDD: '04-01', endMMDD: '04-12' },
      { id: 's-fiestaspatrias', celebration: 'fiestaspatrias', enabled: true, startMMDD: '07-20', endMMDD: '07-29' },
      { id: 's-primavera', celebration: 'primavera', enabled: true, startMMDD: '09-20', endMMDD: '09-30' },
      { id: 's-cumpleanos', celebration: 'cumpleanos', enabled: false, startMMDD: '01-01', endMMDD: '01-01' }
    ],
    hatsLibrary: [
      hat('hat-santa', 'Gorrito de Santa', 'navidad', 'santa.png'),
      hat('hat-bruja', 'Gorrito de bruja azul', 'halloween', 'bruja.png'),
      hat('hat-conejo', 'Orejas de conejo', 'pascua', 'conejo.png'),
      hat('hat-fiesta', 'Gorrito de fiesta', 'anonuevo', 'fiesta.png'),
      hat('hat-corazones', 'Corazones', 'sanvalentin', 'corazones.png'),
      hat('hat-peru', 'Escarapela rojo y blanco', 'fiestaspatrias', 'peru.png'),
      hat('hat-flores', 'Corona de flores', 'primavera', 'flores.png'),
      hat('hat-cumple', 'Gorrito de cumpleanos', 'cumpleanos', 'fiesta.png')
    ],
    hatsActive: {
      navidad: { hatId: 'hat-santa', enabled: true, scale: 100, x: 50, y: 24, rot: 0 },
      halloween: { hatId: 'hat-bruja', enabled: true, scale: 110, x: 50, y: 19, rot: -4 },
      pascua: { hatId: 'hat-conejo', enabled: true, scale: 100, x: 50, y: 22, rot: 0 },
      anonuevo: { hatId: 'hat-fiesta', enabled: true, scale: 100, x: 50, y: 20, rot: 3 },
      sanvalentin: { hatId: 'hat-corazones', enabled: true, scale: 100, x: 50, y: 20, rot: 0 },
      fiestaspatrias: { hatId: 'hat-peru', enabled: true, scale: 90, x: 50, y: 20, rot: 0 },
      primavera: { hatId: 'hat-flores', enabled: true, scale: 105, x: 50, y: 21, rot: 0 },
      cumpleanos: { hatId: 'hat-cumple', enabled: false, scale: 100, x: 50, y: 20, rot: 0 }
    },
    backgroundsLibrary: [
      bg('bg-navidad', 'Navidad: nieve y luces', 'navidad', 'navidad.jpg'),
      bg('bg-halloween', 'Halloween: luna y ambiente oscuro', 'halloween', 'halloween.jpg'),
      bg('bg-anonuevo', 'Ano Nuevo: fuegos artificiales', 'anonuevo', 'anonuevo.jpg'),
      bg('bg-sanvalentin', 'San Valentin: corazones', 'sanvalentin', 'sanvalentin.jpg'),
      bg('bg-pascua', 'Pascua: flores y primavera', 'pascua', 'pascua.jpg'),
      bg('bg-fiestaspatrias', 'Fiestas Patrias: rojo y blanco', 'fiestaspatrias', 'fiestaspatrias.jpg'),
      bg('bg-primavera', 'Primavera: petalos', 'primavera', 'primavera.jpg'),
      bg('bg-cumpleanos', 'Cumpleanos: confeti', 'cumpleanos', 'cumpleanos.jpg')
    ],
    backgroundsActive: { airi: { bgId: null }, home: { bgId: null }, login: { bgId: null }, catalog: { bgId: null }, all: { bgId: null } },
    soundsLibrary: [
      snd('snd-navidad', 'Navidad: campanitas', 'navidad', 'navidad.mp3'),
      snd('snd-halloween', 'Halloween: ambiente tenebroso', 'halloween', 'halloween.mp3'),
      snd('snd-anonuevo', 'Ano Nuevo: campanadas', 'anonuevo', 'anonuevo.mp3'),
      snd('snd-sanvalentin', 'San Valentin: melodia suave', 'sanvalentin', 'sanvalentin.mp3'),
      snd('snd-pascua', 'Pascua: alegre primavera', 'pascua', 'pascua.mp3'),
      snd('snd-fiestaspatrias', 'Fiestas Patrias: ritmo festivo', 'fiestaspatrias', 'fiestaspatrias.mp3'),
      snd('snd-primavera', 'Primavera: melodia ligera', 'primavera', 'primavera.mp3'),
      snd('snd-cumpleanos', 'Cumpleanos: fanfarria suave', 'cumpleanos', 'cumpleanos.mp3')
    ],
    soundsActive: {
      navidad: { soundId: 'snd-navidad', enabled: false }, halloween: { soundId: 'snd-halloween', enabled: false },
      anonuevo: { soundId: 'snd-anonuevo', enabled: false }, sanvalentin: { soundId: 'snd-sanvalentin', enabled: false },
      pascua: { soundId: 'snd-pascua', enabled: false }, fiestaspatrias: { soundId: 'snd-fiestaspatrias', enabled: false },
      primavera: { soundId: 'snd-primavera', enabled: false }, cumpleanos: { soundId: 'snd-cumpleanos', enabled: false }
    },
    effects: { decorations: true, animations: true, snow: true, lights: true, particles: true, backgrounds: true, sounds: true }
  };

  var PALETTES = {
    navidad: { type: 'snow', colors: ['#ffffff', '#ffffff', '#dbeafe'] },
    halloween: { type: 'spark', colors: ['#fb923c', '#a855f7', '#f8fafc'] },
    anonuevo: { type: 'confetti', colors: ['#22d3ee', '#f5c542', '#f472b6', '#34d399'] },
    sanvalentin: { type: 'hearts', colors: ['#f472b6', '#fb7185', '#fda4af'] },
    pascua: { type: 'petals', colors: ['#f9a8d4', '#fde68a', '#ffffff'] },
    fiestaspatrias: { type: 'confetti', colors: ['#dc2626', '#ffffff', '#dc2626'] },
    primavera: { type: 'petals', colors: ['#86efac', '#f9a8d4', '#fde68a'] },
    cumpleanos: { type: 'confetti', colors: ['#22d3ee', '#f5c542', '#f472b6', '#34d399', '#a855f7'] }
  };

  var cfg = null;
  var lastSig = '';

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

  function resolveCelebration(c) {
    if (!c || c.masterEnabled === false) return null;
    if (c.manualCelebration && c.manualCelebration !== 'none') return c.manualCelebration;
    if (c.autoSchedule === false) return null;
    var today = limaMMDD();
    var hit = (c.schedule || []).filter(function (s) { return s.enabled !== false && inRange(today, s.startMMDD, s.endMMDD); })[0];
    return hit ? hit.celebration : null;
  }

  function findById(list, id) {
    return (list || []).filter(function (x) { return x.id === id; })[0] || null;
  }

  function reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  var bboxCache = {};
  function hatBBox(url) {
    if (bboxCache[url]) return bboxCache[url];
    var res = { top: 0.08, bottom: 0.92 };
    bboxCache[url] = res;
    try {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          var c = document.createElement('canvas'); c.width = 128; c.height = 128;
          var ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, 128, 128);
          var data = ctx.getImageData(0, 0, 128, 128).data;
          var minRow = 128, maxRow = -1;
          for (var yy = 0; yy < 128; yy++) {
            for (var xx = 0; xx < 128; xx++) {
              if (data[(yy * 128 + xx) * 4 + 3] > 12) {
                if (yy < minRow) minRow = yy;
                if (yy > maxRow) maxRow = yy;
              }
            }
          }
          if (maxRow >= minRow) {
            res.top = minRow / 128;
            res.bottom = (maxRow + 1) / 128;
            lastSig = '';
            applyCurrent();
          }
        } catch (e) { /* canvas protegido: se usa el respaldo */ }
      };
      img.src = url;
    } catch (e) { /* respaldo */ }
    return res;
  }

  function ensureHatEl() {
    var stage = document.querySelector('.airi-stage');
    if (!stage) return null;
    var img = document.getElementById('festiveHat');
    if (!img) {
      img = document.createElement('img');
      img.id = 'festiveHat';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      stage.appendChild(img);
    }
    return img;
  }

  function ensureLightsEl() {
    var el = document.getElementById('festiveLights');
    if (!el) {
      el = document.createElement('div');
      el.id = 'festiveLights';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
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

  function wireSoundButton() {
    var btn = document.getElementById('festiveSoundBtn');
    if (!btn || btn.dataset.galaxFestiveWired) return;
    btn.dataset.galaxFestiveWired = '1';
    btn.addEventListener('click', function () {
      var a = ensureAudio();
      if (!a.src) return;
      if (a.paused) {
        a.play().catch(function () { /* sin gesto valido: se mantiene en pausa */ });
      } else {
        a.pause();
      }
      syncSoundIcon();
    });
    var a0 = ensureAudio();
    a0.addEventListener('play', syncSoundIcon);
    a0.addEventListener('pause', syncSoundIcon);
  }

  function syncSoundIcon() {
    var btn = document.getElementById('festiveSoundBtn');
    if (!btn || !audioEl) return;
    var icon = btn.querySelector('i');
    if (icon) icon.className = 'fa-solid ' + (audioEl.paused ? 'fa-music' : 'fa-volume-high');
    btn.setAttribute('aria-label', audioEl.paused ? 'Activar sonido festivo' : 'Silenciar sonido festivo');
  }

  function bgUrlFor(cfgObj, target) {
    var act = cfgObj.backgroundsActive || {};
    var chosen = (act[target] && act[target].bgId) || (act.all && act.all.bgId) || null;
    if (!chosen) return '';
    var item = findById(cfgObj.backgroundsLibrary, chosen);
    return item ? item.url : '';
  }

  function setBg(el, url) {
    if (!el) return;
    var want = url ? 'url("' + String(url).replace(/"/g, '') + '")' : '';
    if (el.dataset.festiveBg === want) return;
    el.dataset.festiveBg = want;
    el.style.backgroundImage = want;
    if (want) { el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; }
  }

  function apply(c) {
    if (!c) return;
    var cel = resolveCelebration(c);
    var fxOn = c.effects || {};
    var master = !!cel;

    /* --- Gorrito sobre Airi (encima del canvas 3D, sin tocar el modelo) --- */
    var hatImg = ensureHatEl();
    var hatShown = false;
    if (hatImg && master) {
      var ha = (c.hatsActive || {})[cel] || {};
      var hatItem = ha.hatId ? findById(c.hatsLibrary, ha.hatId) : null;
      if (ha.enabled !== false && hatItem && hatItem.url) {
        var stg = hatImg.parentElement;
        var sw = (stg && stg.clientWidth) || 300;
        var sh = (stg && stg.clientHeight) || 400;
        var bb = hatBBox(hatItem.url);
        var span = Math.max(0.2, bb.bottom - bb.top);
        var anchorY = ((Number(ha.y) || 13) / 100) * sh;
        var fitW = Math.max(28, (anchorY - 2) / span);
        var baseW = Math.min(sw * 0.50, sh * 0.68, fitW);
        var wpx = Math.min(baseW * ((Number(ha.scale) || 100) / 100), fitW);
        hatImg.style.width = wpx.toFixed(1) + 'px';
        hatImg.style.left = (Number(ha.x) || 50) + '%';
        hatImg.style.top = (anchorY - bb.bottom * wpx).toFixed(1) + 'px';
        hatImg.style.transform = 'translate(-50%,0) rotate(' + (Number(ha.rot) || 0) + 'deg)';
        hatImg.style.transformOrigin = '50% ' + Math.round(bb.bottom * 100) + '%';
        if (hatImg.getAttribute('src') !== hatItem.url) hatImg.src = hatItem.url;
        hatImg.style.opacity = '1';
        hatShown = true;
      }
    }
    if (hatImg && !hatShown) hatImg.style.opacity = '0';

    /* --- Fondos por seccion --- */
    var bgsOn = fxOn.backgrounds !== false;
    var stage = document.querySelector('.airi-stage');
    setBg(stage, (master && bgsOn) ? bgUrlFor(c, 'airi') : '');
    var homeUrl = (master && bgsOn) ? bgUrlFor(c, 'home') : '';
    if (homeUrl) {
      document.documentElement.style.setProperty('--festive-home-bg', 'url("' + homeUrl.replace(/"/g, '') + '")');
      document.body.classList.add('festive-bg-on');
    } else {
      document.documentElement.style.removeProperty('--festive-home-bg');
      document.body.classList.remove('festive-bg-on');
    }
    setBg(document.querySelector('.gx-auth-wrap'), (master && bgsOn) ? bgUrlFor(c, 'login') : '');
    var catHost = document.querySelector('.gx-catalog-toolbar');
    setBg(catHost ? catHost.closest('.container') : null, (master && bgsOn) ? bgUrlFor(c, 'catalog') : '');

    /* --- Banner decorativo (respeta el motor de eventos existente) --- */
    var banner = document.getElementById('festiveBanner');
    if (banner) banner.style.display = (fxOn.decorations === false || !master) ? 'none' : '';

    /* --- Luces --- */
    var lights = ensureLightsEl();
    var lightsOn = master && fxOn.lights === true && fxOn.decorations !== false;
    lights.style.display = lightsOn ? 'flex' : 'none';
    if (lightsOn && lights.dataset.cel !== cel) {
      lights.dataset.cel = cel;
      var pal = (PALETTES[cel] || PALETTES.navidad).colors;
      lights.innerHTML = '';
      for (var i = 0; i < 22; i++) {
        var s = document.createElement('span');
        var col = pal[i % pal.length];
        s.style.background = col; s.style.color = col;
        s.style.animationDelay = (i * 0.13) + 's';
        lights.appendChild(s);
      }
    }

    /* --- Particulas (nieve/corazones/confeti/petalos) --- */
    var partsOn = master && fxOn.particles === true && fxOn.animations !== false && !reducedMotion();
    var snowGate = cel === 'navidad' ? fxOn.snow !== false : true;
    if (partsOn && snowGate && !(cel === 'navidad' && fxOn.snow === false)) {
      if (!fx.raf || fx.type !== (PALETTES[cel] || PALETTES.navidad).type) {
        stopParticles();
        startParticles(cel);
      }
    } else {
      stopParticles();
    }

    /* --- Sonido (solo tras gesto del usuario, con boton) --- */
    wireSoundButton();
    var btn = document.getElementById('festiveSoundBtn');
    var sndOn = master && fxOn.sounds !== false;
    var sa = sndOn ? ((c.soundsActive || {})[cel] || {}) : {};
    var sndItem = sa.soundId ? findById(c.soundsLibrary, sa.soundId) : null;
    if (btn) {
      btn.hidden = !(sndOn && sa.enabled === true && sndItem && sndItem.url);
      if (!btn.hidden) {
        var a = ensureAudio();
        a.volume = Math.min(1, Math.max(0, Number(c.soundVolume) || 0));
        if (a.getAttribute('src') !== sndItem.url) { a.src = sndItem.url; a.pause(); }
        syncSoundIcon();
        btn.title = sndItem.name || 'Sonido festivo';
      } else if (audioEl && !audioEl.paused) {
        audioEl.pause(); syncSoundIcon();
      }
    }
    return cel;
  }

  function signature(c) {
    try { return JSON.stringify(c); } catch (e) { return String(Math.random()); }
  }

  function applyCurrent() {
    if (!cfg) return;
    var sig = signature(cfg);
    var cel = resolveCelebration(cfg);
    var key = sig + '|' + cel;
    if (key === lastSig) {
      // reaplica fondos (la vista puede haber cambiado de ruta) sin tocar el resto
      var fxOn = cfg.effects || {};
      if (fxOn.backgrounds !== false && cfg.masterEnabled !== false && resolveCelebration(cfg)) {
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
    var sc = supabaseCfg();
    if (!sc.url || !sc.key) { cfg = cfg || DEFAULTS; applyCurrent(); return; }
    fetch(sc.url + '/rest/v1/store_festive_config?id=eq.1&select=config', {
      headers: { apikey: sc.key, Authorization: 'Bearer ' + sc.key }
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (rows) {
      var remote = (rows && rows[0] && rows[0].config) || null;
      cfg = remote ? Object.assign({}, DEFAULTS, remote) : DEFAULTS;
      applyCurrent();
    }).catch(function () {
      cfg = cfg || DEFAULTS;
      applyCurrent();
    });
  }

  function init() {
    loadConfig();
    window.addEventListener('hashchange', applyCurrent);
    window.addEventListener('resize', function () { lastSig = ''; applyCurrent(); });
    setInterval(applyCurrent, 2000);
    setInterval(loadConfig, 120000);
  }

  window.GALAX_FESTIVE = { refresh: loadConfig, applyNow: applyCurrent };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
