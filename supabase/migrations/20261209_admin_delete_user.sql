-- =====================================================================
-- ELIMINAR CUENTAS DESDE LA APK (solo admin) + PRESENCIA
-- Ejecutar en SUPABASE SQL ONLY: Dashboard > SQL Editor > Run
-- NO borra pedidos: los anonimiza para conservar el historial comercial.
-- La eliminacion real de Auth la hace la Edge Function admin-delete-user
-- con service_role (nunca expuesta en la APK ni en la web).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- Presencia durable (ultima actividad por usuario) ----------
CREATE TABLE IF NOT EXISTS public.usuario_presencia (
  user_id     uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.usuario_presencia ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS usuario_presencia_admin_read ON public.usuario_presencia;
CREATE POLICY usuario_presencia_admin_read ON public.usuario_presencia
  FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS usuario_presencia_self_write ON public.usuario_presencia;
CREATE POLICY usuario_presencia_self_write ON public.usuario_presencia
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_admin(auth.uid()))
  WITH CHECK (user_id = auth.uid() OR public.is_admin(auth.uid()));

COMMENT ON TABLE public.usuario_presencia IS 'Última actividad por usuario para el indicador verde/amarillo/rojo del panel admin';

CREATE OR REPLACE FUNCTION public.touch_presence()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RETURN; END IF;
  INSERT INTO public.usuario_presencia (user_id, last_seen_at, updated_at)
  VALUES (v_uid, now(), now())
  ON CONFLICT (user_id) DO UPDATE
    SET last_seen_at = EXCLUDED.last_seen_at, updated_at = EXCLUDED.updated_at;
END;
$$;

REVOKE ALL ON FUNCTION public.touch_presence() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.touch_presence() TO authenticated;

-- ---------- Limpieza administrativa de datos personales ----------
-- Solo admin/editor. No borra pedidos (los anonimiza) ni datos ajenos.
CREATE OR REPLACE FUNCTION public.admin_purge_user_data(p_target uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_target_role text;
  v_orders int;
BEGIN
  IF v_actor IS NULL OR NOT public.is_admin(v_actor) THEN
    RAISE EXCEPTION 'Solo administradores autorizados pueden eliminar cuentas.';
  END IF;
  IF p_target IS NULL THEN
    RAISE EXCEPTION 'Falta el usuario a eliminar.';
  END IF;
  IF p_target = v_actor THEN
    RAISE EXCEPTION 'No puedes eliminar tu propia cuenta administradora desde aquí.';
  END IF;

  SELECT role INTO v_target_role FROM public.profiles WHERE id = p_target;
  IF v_target_role IN ('admin', 'editor') THEN
    RAISE EXCEPTION 'No se puede eliminar otra cuenta administradora desde la APK.';
  END IF;

  -- Datos personales/carrito/favoritos: se eliminan con la cuenta.
  DELETE FROM public.store_favorites WHERE user_id = p_target;
  DELETE FROM public.store_cart_items WHERE user_id = p_target;
  DELETE FROM public.usuario_presencia WHERE user_id = p_target;

  -- Conversaciones IA del usuario (si existen en este entorno).
  -- usuario_id es INTEGER (legado) en ai_conversaciones: comparar como texto
  -- dentro de un bloque protegido para que un mismatch de tipos nunca aborte
  -- el borrado completo de la cuenta.
  IF to_regclass('public.ai_conversaciones') IS NOT NULL THEN
    BEGIN
      EXECUTE 'DELETE FROM public.ai_conversaciones WHERE usuario_id::text = $1'
        USING p_target::text;
    EXCEPTION WHEN others THEN NULL;
    END;
  END IF;

  -- Pedidos: se conservan anonimizados (historial comercial sin datos personales).
  UPDATE public.store_orders
     SET user_id = NULL,
         customer_name = 'Cliente eliminado',
         customer_email = NULL,
         customer_phone = NULL,
         customer_document = NULL,
         shipping_address = NULL,
         shipping_city = NULL,
         shipping_region = NULL,
         notes = NULL
   WHERE user_id = p_target;
  GET DIAGNOSTICS v_orders = ROW_COUNT;

  DELETE FROM public.profiles WHERE id = p_target;

  RETURN jsonb_build_object(
    'ok', true,
    'target', p_target,
    'orders_anonymized', v_orders
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_purge_user_data(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_purge_user_data(uuid) TO authenticated;

-- FIN. Luego desplegar la Edge Function admin-delete-user (ver supabase/functions/admin-delete-user).
