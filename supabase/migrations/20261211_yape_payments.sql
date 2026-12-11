-- Pagos Yape (GALAX PC REPAIR): verificación manual del abono por el admin.
-- Ejecutar en Supabase → SQL Editor (1 vez). La APK también funciona sin
-- esto vía PATCH directo con sesión admin (respaldo), pero este RPC es el
-- camino oficial: solo un admin puede verificar/rechazar/cancelar el pago.
-- NUNCA marcar 'paid' por una captura: el admin confirma tras ver el abono
-- real en su app Yape.

create or replace function public.store_set_order_payment(p_order_id bigint, p_action text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'No autorizado para cambiar el estado del pago.';
  end if;

  if p_action = 'verify_paid' then
    -- Pago verificado manualmente tras comprobar el abono en Yape/banco.
    update public.store_orders
       set payment_status = 'paid',
           status = case when status = 'pendiente' then 'confirmado' else status end,
           updated_at = now()
     where id = p_order_id
       and status <> 'cancelado';
  elsif p_action = 'reject' then
    -- Pago rechazado: el pedido sigue pendiente (el cliente puede re-pagar).
    update public.store_orders
       set payment_status = 'failed',
           updated_at = now()
     where id = p_order_id
       and status <> 'cancelado'
       and payment_status = 'pending';
  elsif p_action = 'cancel' then
    update public.store_orders
       set status = 'cancelado',
           payment_status = case when payment_status = 'pending' then 'failed' else payment_status end,
           updated_at = now()
     where id = p_order_id;
  else
    raise exception 'Acción de pago no válida.';
  end if;
end;
$$;

grant execute on function public.store_set_order_payment(bigint, text) to authenticated;
