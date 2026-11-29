/* ==================================================================
   Bloqueo best-effort de inspección
   Frena F12, atajos de DevTools, Ver fuente y menú contextual.
   No es seguridad: un usuario puede usar el menú del navegador,
   view-source:, desactivar JavaScript, etc.
   ================================================================== */
(function () {
  'use strict';

  function isBlocked(e) {
    var key = (e.key || '').toUpperCase();
    var ctrl = e.ctrlKey || e.metaKey;

    // F12 abre DevTools en la mayoría de navegadores.
    if (key === 'F12') return true;

    // Chrome/Edge/Opera: Ctrl+Shift+I/J/C/K; Firefox: Ctrl+Shift+I/J/K.
    if (ctrl && e.shiftKey && (key === 'I' || key === 'J' || key === 'C' || key === 'K')) return true;

    // Ver fuente: Ctrl+U (Win/Linux) / Cmd+Option+U (macOS).
    if (ctrl && !e.shiftKey && key === 'U') return true;
    if (e.metaKey && e.altKey && key === 'U') return true;

    // macOS DevTools: Cmd+Option+I/J/C y Cmd+Shift+C/J/K.
    if (e.metaKey && e.altKey && (key === 'I' || key === 'J' || key === 'C')) return true;
    if (e.metaKey && e.shiftKey && (key === 'C' || key === 'J' || key === 'K')) return true;

    return false;
  }

  function block(e) {
    if (!isBlocked(e)) return;
    e.preventDefault();
    e.stopPropagation();
  }

  // Captura antes que el resto de la página y antes que muchos handlers.
  document.addEventListener('keydown', block, true);
  document.addEventListener('keyup', block, true);

  // Bloquea "Inspeccionar" en el menú contextual.
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    e.stopPropagation();
  }, true);

  // Si un navegador emite estos eventos, también se detienen.
  window.addEventListener('keydown', block, true);
  window.addEventListener('keyup', block, true);
})();
