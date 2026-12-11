import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CULQI_PRIVATE = Deno.env.get("CULQI_PRIVATE_KEY") || "";
const WH_USER = Deno.env.get("CULQI_WEBHOOK_USER") || "";
const WH_PASS = Deno.env.get("CULQI_WEBHOOK_PASS") || "";

function jsonRes(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

serve(async (req) => {
  if (req.method !== "POST") return new Response("method_not_allowed", { status: 405 });

  // Autenticación básica opcional configurada en el Panel de Culqi.
 // La verificación fuerte es re-consultar el cargo a Culqi (abajo).
  if (WH_USER && WH_PASS) {
    const auth = req.headers.get("authorization") || "";
    let ok = false;
    if (auth.startsWith("Basic ")) {
      try {
        const decoded = atob(auth.slice(6));
        ok = timingSafeEqual(decoded, WH_USER + ":" + WH_PASS);
      } catch { ok = false; }
    }
    if (!ok) return new Response("invalid_auth", { status: 401 });
  }

  const raw = await req.text();
  let event: any;
  try { event = JSON.parse(raw); } catch { return new Response("invalid_json", { status: 400 }); }

  const eventType = String(event?.type || event?.event || "");
  let data: any = event?.data ?? event?.object ?? {};
  if (typeof data === "string") {
    try { data = JSON.parse(data); } catch { data = {}; }
  }
  const chargeId = String(data?.id || "");
  if (!chargeId || !eventType.includes("charge")) {
    return jsonRes({ received: true, ignored: true });
  }
  if (!CULQI_PRIVATE) return jsonRes({ error: "culqi_not_configured" }, 503);

  // NUNCA confiar en el payload: re-consultar el cargo real a Culqi.
  const chargeRes = await fetch(`https://api.culqi.com/v2/charges/${encodeURIComponent(chargeId)}`, {
    headers: { Authorization: `Bearer ${CULQI_PRIVATE}`, "Content-Type": "application/json" },
  });
  const charge: any = await chargeRes.json().catch(() => ({}));
  if (!chargeRes.ok || charge?.object !== "charge") {
    return jsonRes({ error: "charge_not_found" }, 400);
  }

  const orderId = Number(charge?.metadata?.order_id);
  if (!orderId) return jsonRes({ received: true, ignored: true });

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: order } = await supabase
    .from("store_orders")
    .select("id,code,total,payment_status,status")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return jsonRes({ received: true, ignored: true });

  // El monto y la moneda del cargo deben coincidir EXACTO con el pedido.
  const expectedAmount = Math.round(Number(order.total) * 100);
  if (Number(charge.amount) !== expectedAmount || charge.currency_code !== "PEN") {
    try {
      await supabase.from("audit_log").insert({
        accion: "payment_webhook_mismatch",
        tabla: "store_orders",
        registro_id: orderId,
        detalles: JSON.stringify({ chargeId, amount: charge.amount, expectedAmount, currency: charge.currency_code }).slice(0, 2000),
      });
    } catch { /* best effort */ }
    return jsonRes({ error: "amount_mismatch" }, 400);
  }

  const success = charge?.outcome?.type === "venta_exitosa" || charge?.paid === true;
  const failed = !success && !!charge?.outcome?.type;

  if (success) {
    await supabase.from("store_orders").update({
      payment_status: "paid",
      status: order.status === "pendiente" ? "confirmado" : order.status,
      updated_at: new Date().toISOString(),
    }).eq("id", orderId);
  } else if (failed) {
    await supabase.from("store_orders").update({
      payment_status: "failed",
      updated_at: new Date().toISOString(),
    }).eq("id", orderId);
  }

  try {
    await supabase.from("audit_log").insert({
      accion: "payment_webhook",
      tabla: "store_orders",
      registro_id: orderId,
      detalles: JSON.stringify({ eventType, chargeId, success, failed }).slice(0, 2000),
    });
  } catch { /* best effort */ }

  return jsonRes({ received: true });
});
