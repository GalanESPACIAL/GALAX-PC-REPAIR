-- =====================================================================
-- FIX SUPABASE GALAX PC REPAIR (auditoria 2026-12-08)
-- 1) store_create_order: p_payment pasa de text a jsonb (la web envia
--    {method: 'yape'|'plin'|'transfer'|'card'}; con text daba error 400).
-- 2) Columnas de seguridad en ordenes/items (IF NOT EXISTS).
-- 3) Bucket publico product-images para imagenes de producto.
-- Idempotente en lo demas; ejecutar en SQL Editor > Run.
-- =====================================================================

-- ---------- 1) store_create_order con pago jsonb ----------
DROP FUNCTION IF EXISTS public.store_create_order(jsonb, jsonb, jsonb, text, text);

CREATE OR REPLACE FUNCTION public.store_create_order(
  p_items jsonb,
  p_customer jsonb,
  p_shipping jsonb,
  p_payment jsonb,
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
  v_method text := CASE
    WHEN jsonb_typeof(p_payment) = 'string' THEN p_payment #>> '{}'
    WHEN jsonb_typeof(p_payment) = 'object' THEN p_payment ->> 'method'
    ELSE NULL
  END;
BEGIN
  IF v_method IS NULL OR v_method NOT IN ('yape','plin','transfer','card') THEN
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
    NULLIF(p_customer->>'document',''),
    COALESCE(p_shipping->>'method',''),
    NULLIF(COALESCE(p_shipping->>'address', p_customer->>'address'),''),
    NULLIF(COALESCE(p_shipping->>'city', p_customer->>'city'),''),
    NULLIF(COALESCE(p_shipping->>'region', p_customer->>'region'),''),
    v_shipping,
    v_subtotal,
    v_total,
    v_method,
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
    'payment_method', v_method,
    'subtotal', v_subtotal,
    'shipping_cost', v_shipping,
    'total', v_total,
    'created_at', now()
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_create_order(jsonb, jsonb, jsonb, jsonb, text) TO authenticated, anon;

-- ---------- 2) Columnas de seguridad (por si faltan en algun entorno) ----------
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS customer_document text;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS shipping_method text;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS shipping_city text;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS shipping_region text;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending';
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.store_order_items ADD COLUMN IF NOT EXISTS product_id integer;

-- ---------- 3) Bucket publico de imagenes de producto ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS product_images_public_read ON storage.objects;
CREATE POLICY product_images_public_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS product_images_admin_write ON storage.objects;
CREATE POLICY product_images_admin_write ON storage.objects
  FOR ALL TO authenticated USING (bucket_id = 'product-images' AND public.is_admin(auth.uid()))
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin(auth.uid()));

-- FIN del arreglo.
