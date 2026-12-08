-- =====================================================================
-- CREAR TABLAS DE LA TIENDA GALAX PC REPAIR (Supabase)
-- Idempotente: CREATE TABLE IF NOT EXISTS + politicas con DROP previo.
-- Ejecutar en: Supabase Dashboard > SQL Editor > New query > Run.
-- No borra datos: las tablas existentes se conservan tal cual.
-- =====================================================================

-- ---------- categorias ----------
CREATE TABLE IF NOT EXISTS public.categorias (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text NOT NULL,
  slug       text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- productos ----------
CREATE TABLE IF NOT EXISTS public.productos (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo          text UNIQUE NOT NULL,
  nombre          text NOT NULL,
  descripcion     text,
  categoria_id    bigint REFERENCES public.categorias(id) ON DELETE SET NULL,
  marca           text,
  modelo          text,
  slug            text,
  imagen          text,
  precio_venta    numeric(10,2) NOT NULL DEFAULT 0,
  precio_oferta   numeric(10,2),
  stock           int NOT NULL DEFAULT 0,
  publicado       boolean NOT NULL DEFAULT false,
  destacado       boolean NOT NULL DEFAULT false,
  es_nuevo        boolean NOT NULL DEFAULT false,
  especificaciones jsonb NOT NULL DEFAULT '{}'::jsonb,
  estado          text NOT NULL DEFAULT 'activo',
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS productos_categoria_idx ON public.productos(categoria_id);
CREATE INDEX IF NOT EXISTS productos_visible_idx   ON public.productos(publicado, estado);

-- ---------- perfiles de usuario ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role       text NOT NULL DEFAULT 'cliente',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- helper admin ----------
CREATE OR REPLACE FUNCTION public.is_admin(uid uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = uid AND p.role IN ('admin','editor'))
$$;

-- ---------- favoritos ----------
CREATE TABLE IF NOT EXISTS public.store_favorites (
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_code text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_code)
);

-- ---------- carrito en la nube ----------
CREATE TABLE IF NOT EXISTS public.store_cart_items (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_code text NOT NULL,
  quantity     int NOT NULL DEFAULT 1,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_code)
);

-- ---------- ordenes ----------
CREATE TABLE IF NOT EXISTS public.store_orders (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code             text UNIQUE NOT NULL,
  user_id          uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status           text NOT NULL DEFAULT 'pendiente',
  payment_method   text,
  subtotal         numeric(10,2) NOT NULL DEFAULT 0,
  shipping_cost    numeric(10,2) NOT NULL DEFAULT 0,
  total            numeric(10,2) NOT NULL DEFAULT 0,
  customer_name    text,
  customer_email   text,
  customer_phone   text,
  shipping_address text,
  notes            text,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_orders_user_idx ON public.store_orders(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.store_order_items (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id     bigint NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
  product_code text,
  product_name text,
  quantity     int NOT NULL DEFAULT 1,
  unit_price   numeric(10,2) NOT NULL DEFAULT 0,
  subtotal     numeric(10,2) NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_order_items_order_idx ON public.store_order_items(order_id);

-- ---------- contenido de la tienda ----------
CREATE TABLE IF NOT EXISTS public.store_content (
  id         int PRIMARY KEY,
  draft      jsonb,
  published  jsonb,
  version    int NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.store_content (id, published, version)
VALUES (1, '{}'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.store_content_versions (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  version    int,
  content    jsonb,
  note       text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- eventos festivos/temporada ----------
CREATE TABLE IF NOT EXISTS public.store_festive_events (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name      text,
  theme     text,
  effect    text,
  message   text,
  cta_text  text,
  cta_url   text,
  colors    jsonb,
  density   int NOT NULL DEFAULT 45,
  priority  int NOT NULL DEFAULT 50,
  start_at  timestamptz,
  end_at    timestamptz,
  enabled   boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
ALTER TABLE public.categorias            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_favorites       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_cart_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_orders          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_order_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_content         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_content_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_festive_events  ENABLE ROW LEVEL SECURITY;

-- categorias: lectura publica, escritura admin
DROP POLICY IF EXISTS categorias_public_select ON public.categorias;
CREATE POLICY categorias_public_select ON public.categorias
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS categorias_admin_write ON public.categorias;
CREATE POLICY categorias_admin_write ON public.categorias
  FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- productos: lectura publica de visibles, escritura admin
DROP POLICY IF EXISTS productos_public_select ON public.productos;
CREATE POLICY productos_public_select ON public.productos
  FOR SELECT TO anon, authenticated USING (publicado::text IN ('true','1','t') AND estado = 'activo');
DROP POLICY IF EXISTS productos_admin_write ON public.productos;
CREATE POLICY productos_admin_write ON public.productos
  FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- perfiles: solo el dueno (+admin)
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_admin(auth.uid()));
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- favoritos y carrito: solo el dueno
DROP POLICY IF EXISTS store_favorites_owner ON public.store_favorites;
CREATE POLICY store_favorites_owner ON public.store_favorites
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS store_cart_owner ON public.store_cart_items;
CREATE POLICY store_cart_owner ON public.store_cart_items
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ordenes: dueno lee/inserta, admin gestiona
DROP POLICY IF EXISTS store_orders_select_own ON public.store_orders;
CREATE POLICY store_orders_select_own ON public.store_orders
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
DROP POLICY IF EXISTS store_orders_insert_own ON public.store_orders;
CREATE POLICY store_orders_insert_own ON public.store_orders
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS store_orders_update_admin ON public.store_orders;
CREATE POLICY store_orders_update_admin ON public.store_orders
  FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- items de orden: visibles si la orden es tuya o eres admin
DROP POLICY IF EXISTS store_order_items_select ON public.store_order_items;
CREATE POLICY store_order_items_select ON public.store_order_items
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.store_orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin(auth.uid())))
  );
DROP POLICY IF EXISTS store_order_items_insert ON public.store_order_items;
CREATE POLICY store_order_items_insert ON public.store_order_items
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.store_orders o WHERE o.id = order_id AND o.user_id = auth.uid())
  );

-- contenido: lectura publica, escritura admin
DROP POLICY IF EXISTS store_content_public_select ON public.store_content;
CREATE POLICY store_content_public_select ON public.store_content
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS store_content_admin_write ON public.store_content;
CREATE POLICY store_content_admin_write ON public.store_content
  FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- versiones de contenido: solo admin
DROP POLICY IF EXISTS store_content_versions_admin ON public.store_content_versions;
CREATE POLICY store_content_versions_admin ON public.store_content_versions
  FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- festivos: lectura publica de activos, escritura admin
DROP POLICY IF EXISTS store_festive_public_select ON public.store_festive_events;
CREATE POLICY store_festive_public_select ON public.store_festive_events
  FOR SELECT TO anon, authenticated USING (enabled::text IN ('true','1','t'));
DROP POLICY IF EXISTS store_festive_admin_write ON public.store_festive_events;
CREATE POLICY store_festive_admin_write ON public.store_festive_events
  FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- =====================================================================
-- FIN. Comprobar en Table Editor (schema public): deben verse
-- categorias, productos, profiles, store_favorites, store_cart_items,
-- store_orders, store_order_items, store_content,
-- store_content_versions, store_festive_events.
-- =====================================================================
