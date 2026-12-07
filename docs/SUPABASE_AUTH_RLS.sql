-- =====================================================================
-- GALAX PC REPAIR — Auth + perfil + tienda (SQL Editor de Supabase)
-- Idempotente: se puede pegar completo aunque algunas tablas ya existan.
--
-- Requisito previo: que existan public.productos y public.categorias
-- (migraciones 001_schema_postgres.sql, 002_seed_postgres.sql y
-- 202611260002_catalog_seed.sql). Este script NO crea el catálogo.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Perfil de usuario (1:1 con auth.users)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id              uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    nombre_completo text NOT NULL,
    nombre          text,
    apellidos       text,
    telefono        text,
    direccion       text,
    avatar          text,
    role            text NOT NULL DEFAULT 'customer',
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS nombre text,
  ADD COLUMN IF NOT EXISTS apellidos text,
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'customer',
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Helper de autorización para RLS y funciones SECURITY DEFINER.
CREATE OR REPLACE FUNCTION public.is_admin(uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = uid AND p.role IN ('admin','editor')
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, anon;

-- Crea el perfil automáticamente al registrarse en Supabase Auth.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, nombre_completo, nombre, apellidos, telefono, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'nombre_completo',''), NEW.email),
    NEW.raw_user_meta_data->>'nombre',
    NEW.raw_user_meta_data->>'apellidos',
    NEW.raw_user_meta_data->>'telefono',
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Impide que un usuario se auto-asigne rol admin/editor.
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT public.is_admin(auth.uid()) THEN
      NEW.role := 'customer';
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin(auth.uid()) THEN
      RAISE EXCEPTION 'No autorizado para cambiar el rol del perfil.';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = id OR public.is_admin(auth.uid()));

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

-- ---------------------------------------------------------------------
-- 2) Favoritos por usuario
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_favorites (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_code varchar(50) NOT NULL REFERENCES public.productos(codigo) ON UPDATE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_code)
);

ALTER TABLE public.store_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "store_favorites_owner" ON public.store_favorites;
CREATE POLICY "store_favorites_owner" ON public.store_favorites
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_favorites TO authenticated;

-- ---------------------------------------------------------------------
-- 3) Carrito por usuario
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_cart_items (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_code varchar(50) NOT NULL REFERENCES public.productos(codigo) ON UPDATE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_code)
);

ALTER TABLE public.store_cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "store_cart_owner" ON public.store_cart_items;
CREATE POLICY "store_cart_owner" ON public.store_cart_items
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_cart_items TO authenticated;

-- ---------------------------------------------------------------------
-- 4) Pedidos y líneas de pedido
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_orders (
  id bigserial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text,
  customer_document text,
  shipping_method text,
  shipping_address text,
  shipping_city text,
  shipping_region text,
  shipping_cost numeric(10,2) NOT NULL DEFAULT 0,
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  payment_method text NOT NULL CHECK (payment_method IN ('yape','plin','transfer','card')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed','refunded')),
  status text NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente','confirmado','pagado','enviado','entregado','cancelado','rechazado')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.store_order_items (
  id bigserial PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
  product_id integer REFERENCES public.productos(id) ON UPDATE CASCADE,
  product_code varchar(50) NOT NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL,
  subtotal numeric(10,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.store_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "store_orders_select_own" ON public.store_orders;
CREATE POLICY "store_orders_select_own" ON public.store_orders
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "store_orders_insert_own" ON public.store_orders;
CREATE POLICY "store_orders_insert_own" ON public.store_orders
  FOR INSERT TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "store_orders_update_admin" ON public.store_orders;
CREATE POLICY "store_orders_update_admin" ON public.store_orders
  FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "store_order_items_select" ON public.store_order_items;
CREATE POLICY "store_order_items_select" ON public.store_order_items
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.store_orders o
    WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin(auth.uid()))
  ));

DROP POLICY IF EXISTS "store_order_items_insert" ON public.store_order_items;
CREATE POLICY "store_order_items_insert" ON public.store_order_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.store_orders o
    WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin(auth.uid()))
  ));

GRANT SELECT, INSERT, UPDATE ON public.store_orders TO authenticated;
GRANT SELECT, INSERT ON public.store_order_items TO authenticated;

-- ---------------------------------------------------------------------
-- 5) RPC: crear pedido validando stock/precio en servidor
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.store_create_order(
  p_items jsonb,
  p_customer jsonb,
  p_shipping jsonb,
  p_payment text,
  p_notes text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_item jsonb;
  v_product public.productos;
  v_qty integer;
  v_subtotal numeric := 0;
  v_shipping numeric := 0;
  v_total numeric;
  v_code text;
  v_order_id bigint;
  v_price numeric;
BEGIN
  IF p_payment NOT IN ('yape','plin','transfer','card') THEN
    RAISE EXCEPTION 'Método de pago no válido.';
  END IF;
  IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'El pedido no contiene productos.';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item->>'qty')::integer, 0);
    IF v_qty <= 0 OR v_qty > 10 THEN
      RAISE EXCEPTION 'Cantidad inválida para %.', v_item->>'code';
    END IF;
    SELECT * INTO v_product
      FROM public.productos
     WHERE codigo = v_item->>'code'
       AND estado = 'activo' AND publicado = 1
     FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Producto no disponible: %.', v_item->>'code';
    END IF;
    IF v_product.stock < v_qty THEN
      RAISE EXCEPTION 'Stock insuficiente para % (disponible: %).', v_item->>'code', v_product.stock;
    END IF;
    v_price := COALESCE(v_product.precio_oferta, v_product.precio_venta);
    v_subtotal := v_subtotal + (v_price * v_qty);
  END LOOP;

  v_shipping := CASE WHEN COALESCE(p_shipping->>'method','') = 'lima' THEN 12 ELSE 0 END;
  v_total := v_subtotal + v_shipping;
  v_code := 'GX-' || to_char(now(), 'YYYYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0');

  INSERT INTO public.store_orders (
    code, user_id, customer_name, customer_email, customer_phone, customer_document,
    shipping_method, shipping_address, shipping_city, shipping_region, shipping_cost,
    subtotal, total, payment_method, payment_status, status, notes
  ) VALUES (
    v_code,
    v_user,
    COALESCE(p_customer->>'name',''),
    NULLIF(p_customer->>'email',''),
    NULLIF(p_customer->>'phone',''),
    NULLIF(COALESCE(p_customer->>'document', p_customer->>'doc'),''),
    COALESCE(p_shipping->>'method',''),
    NULLIF(COALESCE(p_shipping->>'address', p_customer->>'address'),''),
    NULLIF(COALESCE(p_shipping->>'city', p_customer->>'city'),''),
    NULLIF(COALESCE(p_shipping->>'region', p_customer->>'region'),''),
    v_shipping,
    v_subtotal,
    v_total,
    p_payment,
    'pending',
    'pendiente',
    NULLIF(p_notes,'')
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := (v_item->>'qty')::integer;
    SELECT * INTO v_product FROM public.productos WHERE codigo = v_item->>'code' FOR UPDATE;
    v_price := COALESCE(v_product.precio_oferta, v_product.precio_venta);
    INSERT INTO public.store_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, subtotal)
    VALUES (v_order_id, v_product.id, v_product.codigo, v_product.nombre, v_qty, v_price, v_price * v_qty);
    UPDATE public.productos SET stock = stock - v_qty, updated_at = now() WHERE id = v_product.id;
  END LOOP;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'code', v_code,
    'status', 'pendiente',
    'payment_method', p_payment,
    'subtotal', v_subtotal,
    'shipping_cost', v_shipping,
    'total', v_total,
    'created_at', now()
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_create_order(jsonb,jsonb,jsonb,text,text) TO authenticated, anon;

-- ---------------------------------------------------------------------
-- 6) RPC admin: cambiar estado y estadísticas básicas
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.store_update_order_status(p_order_id bigint, p_status text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'No autorizado para cambiar el estado del pedido.';
  END IF;
  IF p_status NOT IN ('pendiente','confirmado','pagado','enviado','entregado','cancelado','rechazado') THEN
    RAISE EXCEPTION 'Estado no válido.';
  END IF;
  UPDATE public.store_orders
     SET status = p_status, updated_at = now()
   WHERE id = p_order_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_update_order_status(bigint,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.store_admin_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'orders_total', (SELECT count(*) FROM public.store_orders),
    'orders_pending', (SELECT count(*) FROM public.store_orders WHERE status = 'pendiente'),
    'revenue_confirmed_pen', (SELECT COALESCE(sum(total),0) FROM public.store_orders WHERE status IN ('pagado','confirmado','entregado')),
    'products_total', (SELECT count(*) FROM public.productos),
    'products_published', (SELECT count(*) FROM public.productos WHERE estado='activo' AND publicado=1),
    'low_stock', (SELECT count(*) FROM public.productos WHERE estado='activo' AND stock <= 3)
  );
$$;

GRANT EXECUTE ON FUNCTION public.store_admin_stats() TO authenticated;
