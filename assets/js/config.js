/* =====================================================================
   GALAX PC REPAIR — Configuración pública del frontend.
   ---------------------------------------------------------------------
   SEGURIDAD: aquí SOLO van valores públicos (URL del proyecto Supabase y
   la clave "anon"). Nunca agregues la service_role, llaves de Culqi
   secretas, tokens de Gemma ni contraseñas: este archivo se publica en
   GitHub Pages y lo descarga cualquier visitante.
   ===================================================================== */
window.GALAX_CONFIG = {
  siteUrl: 'https://galanespacial.github.io/GALAX-PC-REPAIR/',
  brand: 'GALAX PC REPAIR',
  whatsapp: '51986260738',
  currency: 'PEN',
  locale: 'es-PE',
  supabase: {
    url: 'https://jrowxzeazlehlcuewemb.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impyb3d4emVhemxlaGxjdWV3ZW1iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4NDE3MzEsImV4cCI6MjEwMDQxNzczMX0.RJo0GWJ-250eD0oDTKpVrnIIO7vOzZf-awhFTMu-VR0'       // Pega aquí la clave anon pública (sb_publishable_... o JWT anon). Nunca la service_role.
  },
  functions: {
    aiChat: 'ai-chat',
    visualSearch: 'visual-search',
    createPayment: 'create-payment',
    paymentWebhook: 'payment-webhook'
  },
  culqi: {
    publicKey: '',    // Clave pública de Culqi (pk_test_... / pk_live_...). NUNCA la secreta.
    checkoutScript: 'https://checkout.culqi.com/js/v4'
  },
  commerce: {
    shippingLima: 12,
    maxQtyPerLine: 10,
    orderPrefix: 'GX'
  },
  flags: {
    catalogFromSupabase: true, // Si Supabase está configurado, el catálogo usa RPC con paginación en servidor.
    cloudFavorites: true,
    cloudContent: true
  }
};
