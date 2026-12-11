/* ==================================================================
   GALAX PC REPAIR — Mascota festiva Galaxito
   Widget arrastrable (mouse/tactil) con posicion guardada. Se activa o
   desactiva desde la APK (config.mascotEnabled en Supabase). Si esta
   desactivada, no se carga ni aparece.
   ================================================================== */
(function () {
  'use strict';

  var VARIANTS = {
    navidad: '../assets/festive/mascot/galaxito-navidad.gif',
    halloween: '../assets/festive/mascot/galaxito-halloween.gif',
    anonuevo: '../assets/festive/mascot/galaxito-anonuevo.gif',
    sanvalentin: '../assets/festive/mascot/galaxito-sanvalentin.gif',
    pascua: '../assets/festive/mascot/galaxito-pascua.gif?v=20261210bunny',
    fiestaspatrias: '../assets/festive/mascot/galaxito-fiestaspatrias.gif?v=20261210chullo'
  };
  var MESSAGES = {
    navidad: '¡Feliz Navidad! Que te vaya increíble estas fiestas; haz tu compra o reparación con microsoldadura aquí en GALAX PC REPAIR, con stock real y Yape/Plin y tarjeta 🎄💻',
    halloween: '¡Feliz Halloween! Arranca el año con la mejor tecnología; haz tu compra o reparación con microsoldadura aquí en GALAX PC REPAIR, con stock real y Yape/Plin y tarjeta 🎃💻',
    anonuevo: '¡Feliz Año Nuevo! Arranca el año con la mejor tecnología; haz tu compra o reparación con microsoldadura aquí en GALAX PC REPAIR, con stock real y Yape/Plin  y tarjeta🎆💻',
    sanvalentin: '¡Feliz San Valentín! Sorprende con la mejor tecnología; haz tu compra o reparación con microsoldadura aquí en GALAX PC REPAIR, con stock real y Yape/Plin y tarjeta ❤️💻',
    pascua: '¡Felices Pascuas! Renueva tu equipo con la mejor tecnología; haz tu compra o reparación con microsoldadura aquí en GALAX PC REPAIR, con stock real y Yape/Plin y tarjeta 🐰🥚💻',
    fiestaspatrias: '¡Felices Fiestas Patrias! Celebra el Perú con la mejor tecnología; haz tu compra o reparación con microsoldadura aquí en GALAX PC REPAIR, con stock real y Yape/Plin y tarjeta 🇵🇪💻',
    personalizado: '¡Hola, soy Galaxito! 🎉🐾'
  };

  var widget = null, img = null, bubble = null, bubbleTimer = 0, cfg = null, lastVisible = false, loadSeq = 0;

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
    } catch (e) { /* respaldo local */ }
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

  function clampPos(el, x, y) {
    var w = el.offsetWidth || 132, h = el.offsetHeight || 132;
    return {
      x: Math.max(0, Math.min(x, Math.max(0, window.innerWidth - w))),
      y: Math.max(0, Math.min(y, Math.max(0, window.innerHeight - h)))
    };
  }

  function place(x, y) {
    if (!widget) return;
    var c = clampPos(widget, x, y);
    widget.style.left = c.x + 'px';
    widget.style.top = c.y + 'px';
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';
    clampBubble();
  }

  /* Mantiene el globo dentro del viewport (sin cortarse a los lados) y
     lo pasa debajo de la mascota si arriba no hay espacio. */
  function clampBubble() {
    if (!widget || !bubble || bubble.hidden) return;
    bubble.style.left = '';
    bubble.style.top = '';
    bubble.style.bottom = '';
    bubble.style.transform = '';
    delete bubble.dataset.below;
    var wr = widget.getBoundingClientRect();
    var br = bubble.getBoundingClientRect();
    if (!wr.width || !br.width) return;
    var margin = 12;
    var shift = 0;
    if (br.left < margin) shift = margin - br.left;
    else if (br.right > window.innerWidth - margin) shift = window.innerWidth - margin - br.right;
    var centerRel = br.left + br.width / 2 - wr.left + shift;
    bubble.style.left = centerRel + 'px';
    bubble.style.transform = 'translateX(-50%)';
    var arrowX = (wr.left + wr.width / 2) - (br.left + shift);
    bubble.style.setProperty('--gx-arrow-x', Math.max(14, Math.min(Math.max(14, br.width - 14), arrowX)) + 'px');
    if (br.top < margin) {
      bubble.dataset.below = '1';
      bubble.style.bottom = 'auto';
      bubble.style.top = 'calc(100% + 8px)';
    }
  }

  function initDrag() {
    if (!widget || widget.dataset.galaxDrag) return;
    widget.dataset.galaxDrag = '1';
    widget.style.touchAction = 'none';
    widget.style.cursor = 'grab';
    try {
      var saved = JSON.parse(localStorage.getItem('galaxitoPos') || 'null');
      if (saved && isFinite(saved.x) && isFinite(saved.y)) place(saved.x, saved.y);
    } catch (e) {}
    var drag = null, suppressClick = false;
    widget.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      var r = widget.getBoundingClientRect();
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, baseX: r.left, baseY: r.top, moved: false };
      try { widget.setPointerCapture(e.pointerId); } catch (err) {}
      widget.style.cursor = 'grabbing';
    });
    widget.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      place(drag.baseX + dx, drag.baseY + dy);
      e.preventDefault();
    });
    function endDrag(e) {
      if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
      if (drag.moved) {
        var r = widget.getBoundingClientRect();
        try { localStorage.setItem('galaxitoPos', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (err) {}
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 450);
      }
      drag = null;
      widget.style.cursor = 'grab';
    }
    widget.addEventListener('pointerup', endDrag);
    widget.addEventListener('pointercancel', endDrag);
    widget.addEventListener('click', function () {
      if (suppressClick) { suppressClick = false; return; }
      toggleBubble();
    });
    window.addEventListener('resize', function () {
      if (!widget) return;
      if (widget.style.left) {
        var r = widget.getBoundingClientRect();
        place(r.left, r.top);
      }
      clampBubble();
    });
  }

  function toggleBubble(force) {
    if (!bubble) return;
    var show = force !== undefined ? force : bubble.hidden;
    bubble.hidden = !show;
    if (show) clampBubble();
    if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = 0; }
    if (show) {
      bubbleTimer = setTimeout(function () { bubble.hidden = true; }, 4500);
      if (img) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }
    }
  }

  function apply() {
    if (!widget) return;
    var enabled = !!cfg && cfg.mascotEnabled !== false && cfg.mostrarMascotaFestiva !== false;
    window.mostrarMascotaFestiva = enabled && cfg.masterEnabled !== false;
    var on = window.mostrarMascotaFestiva;
    var normalMode = !!cfg && cfg.manualCelebration === 'normal';
    var cel = (on && !normalMode) ? resolveCelebration(cfg) : null;
    var override = (!normalMode && cfg && cfg.mascotCelebration && cfg.mascotCelebration !== 'auto') ? cfg.mascotCelebration : null;
    if (override && cfg && cfg.masterEnabled !== false) cel = override;
    var show = !!(on && cel);
    widget.hidden = !show;
    if (!show) { lastVisible = false; return; }
    var lib = (cfg.mascotLibrary || []).filter(function (x) { return x.celebration === cel; })[0];
    var url = (lib && lib.url) || VARIANTS[cel] || VARIANTS.navidad;
    if (img && img.getAttribute('src') !== url) img.src = url;
    if (bubble) { bubble.textContent = MESSAGES[cel] || MESSAGES.navidad; clampBubble(); }
    if (!lastVisible) {
      lastVisible = true;
      setTimeout(function () { toggleBubble(true); }, 600);
    }
  }

  function loadConfig() {
    var mySeq = ++loadSeq;
    var sc = supabaseCfg();
    if (!sc.url || !sc.key) { cfg = cfg || { mascotEnabled: true }; apply(); return; }
    fetch(sc.url + '/rest/v1/store_festive_config?id=eq.1&select=config', {
      headers: { apikey: sc.key, Authorization: 'Bearer ' + sc.key }
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (rows) {
      if (mySeq !== loadSeq) return;
      cfg = (rows && rows[0] && rows[0].config) || { mascotEnabled: true };
      apply();
    }).catch(function () {
      if (mySeq !== loadSeq) return;
      cfg = cfg || { mascotEnabled: true };
      apply();
    });
  }

  function init() {
    widget = document.getElementById('galaxitoWidget');
    img = widget ? document.getElementById('galaxitoImg') : null;
    bubble = widget ? document.getElementById('galaxitoBubble') : null;
    if (!widget) return;
    initDrag();
    loadConfig();
    setInterval(loadConfig, 10000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) loadConfig();
    });
  }

  window.mostrarMascotaFestiva = true; // Refleja el estado recibido desde Supabase/APK.
  window.GALAX_MASCOT = {
    refresh: loadConfig,
    setEnabled: function (v) {
      if (!cfg) cfg = {};
      cfg.mascotEnabled = !!v;
      cfg.mostrarMascotaFestiva = !!v;
      window.mostrarMascotaFestiva = !!v;
      apply();
    },
    isEnabled: function () { return !!window.mostrarMascotaFestiva; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
