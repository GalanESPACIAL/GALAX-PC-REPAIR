-- =====================================================================
-- GALERIA Y VIDEOS DE PRODUCTO + ANUNCIOS (Supabase)
-- Idempotente y no destructivo: no borra ni altera datos existentes.
-- Ejecutar en: SQL Editor > Run (confirmar "Run query" si lo pide).
-- =====================================================================

-- ---------- Tabla de medios por producto (fotos y videos) ----------
CREATE TABLE IF NOT EXISTS public.producto_media (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  producto_id  integer NOT NULL REFERENCES public.productos(id) ON DELETE CASCADE,
  tipo         text NOT NULL DEFAULT 'foto' CHECK (tipo IN ('foto','video')),
  url          text NOT NULL,
  orden        integer NOT NULL DEFAULT 0,
  es_principal boolean NOT NULL DEFAULT false,
  creado_por   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS producto_media_producto_idx
  ON public.producto_media(producto_id, orden);

ALTER TABLE public.producto_media ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS producto_media_public_select ON public.producto_media;
CREATE POLICY producto_media_public_select ON public.producto_media
  FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS producto_media_admin_write ON public.producto_media;
CREATE POLICY producto_media_admin_write ON public.producto_media
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

COMMENT ON TABLE public.producto_media IS 'Galería de fotos y vídeos por producto del catálogo';
COMMENT ON COLUMN public.producto_media.tipo IS 'foto o video';
COMMENT ON COLUMN public.producto_media.url IS 'URL pública del medio (Storage o externa)';
COMMENT ON COLUMN public.producto_media.orden IS 'Orden de aparición en la galería';
COMMENT ON COLUMN public.producto_media.es_principal IS 'Imagen principal de la ficha';

-- ---------- Anuncios / banners / promociones ----------
CREATE TABLE IF NOT EXISTS public.store_anuncios (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo      text NOT NULL,
  descripcion text,
  imagen_url  text,
  video_url   text,
  enlace_url  text,
  tipo        text NOT NULL DEFAULT 'banner' CHECK (tipo IN ('banner','anuncio','promocion')),
  activo      boolean NOT NULL DEFAULT true,
  orden       integer NOT NULL DEFAULT 0,
  inicio      timestamptz,
  fin         timestamptz,
  creado_por  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_anuncios_activos_idx
  ON public.store_anuncios(activo, orden);

ALTER TABLE public.store_anuncios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS store_anuncios_public_select ON public.store_anuncios;
CREATE POLICY store_anuncios_public_select ON public.store_anuncios
  FOR SELECT TO anon, authenticated USING (
    activo = true AND (inicio IS NULL OR inicio <= now()) AND (fin IS NULL OR fin >= now())
  );
DROP POLICY IF EXISTS store_anuncios_admin_write ON public.store_anuncios;
CREATE POLICY store_anuncios_admin_write ON public.store_anuncios
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

COMMENT ON TABLE public.store_anuncios IS 'Anuncios, banners y promociones publicados en la página web';
COMMENT ON COLUMN public.store_anuncios.tipo IS 'banner, anuncio o promocion';
COMMENT ON COLUMN public.store_anuncios.activo IS 'Visible en la web si está activo y dentro de fechas';
COMMENT ON COLUMN public.store_anuncios.orden IS 'Orden de aparición';

-- ---------- updated_at automatico en anuncios ----------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_store_anuncios_updated_at ON public.store_anuncios;
CREATE TRIGGER trg_store_anuncios_updated_at
  BEFORE UPDATE ON public.store_anuncios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------- Bucket de videos (si no existe) ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-videos', 'product-videos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS product_videos_public_read ON storage.objects;
CREATE POLICY product_videos_public_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'product-videos');

DROP POLICY IF EXISTS product_videos_admin_write ON storage.objects;
CREATE POLICY product_videos_admin_write ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'product-videos' AND public.is_admin(auth.uid()))
  WITH CHECK (bucket_id = 'product-videos' AND public.is_admin(auth.uid()));

-- ---------- Semilla: foto principal actual de cada producto ----------
INSERT INTO public.producto_media (producto_id, tipo, url, orden, es_principal)
SELECT id, 'foto', imagen, 0, true
FROM public.productos
WHERE imagen IS NOT NULL AND btrim(imagen) <> ''
ON CONFLICT DO NOTHING;

-- FIN. Verificar en Table Editor: producto_media y store_anuncios.
