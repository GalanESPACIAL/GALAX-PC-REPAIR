<?php
// Punto de entrada unificado: la tienda pública es el sitio estático
// (index.html -> docs/galax_preview.html). El panel PHP heredado sigue
// disponible en /shop/ y /dashboard/ para administración local con XAMPP.
header('Location: index.html', true, 302);
exit;
