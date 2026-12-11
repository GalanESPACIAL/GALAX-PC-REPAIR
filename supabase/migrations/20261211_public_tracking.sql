-- Seguimiento público de pedidos + inserción pública de tickets (web).
-- Ejecutar en Supabase → SQL Editor. La web funciona con repliegue si esto
-- aún no se ejecuta (consulta directa con RLS / mensaje por WhatsApp).

-- 1) RPC de seguimiento: devuelve el pedido SOLO si el correo coincide.
create or replace function public.store_track_order(p_code text, p_email text)
returns table (
  code text,
  status text,
  payment_method text,
  total numeric,
  created_at timestamptz,
  items jsonb
)
language sql
security definer
set search_path = public
as $$
  select
    o.code,
    o.status,
    o.payment_method,
    o.total,
    o.created_at,
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'code', i.product_code,
        'name', i.product_name,
        'qty', i.quantity,
        'price', i.unit_price,
        'subtotal', i.subtotal
      ))
      from public.store_order_items i
      where i.order_id = o.id
    ), '[]'::jsonb) as items
  from public.store_orders o
  where o.code = p_code
    and lower(o.customer_email) = lower(p_email)
  limit 1;
$$;

grant execute on function public.store_track_order(text, text) to anon, authenticated;

-- 2) Tickets públicos desde la web (servicio técnico y libro de reclamaciones).
--    La lectura sigue protegida por las políticas existentes (admin/dueño).
alter table public.tickets enable row level security;

grant insert on public.tickets to anon, authenticated;

drop policy if exists "tickets_public_insert" on public.tickets;

create policy "tickets_public_insert"
  on public.tickets
  for insert
  to public
  with check (true);
