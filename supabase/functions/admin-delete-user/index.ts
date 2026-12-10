import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") || "";

function cors() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}
function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", ...cors() },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors() });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const authHeader = req.headers.get("Authorization") || "";
  const apikey = req.headers.get("apikey") || ANON_KEY;
  if (!authHeader.startsWith("Bearer ")) return json({ error: "unauthorized" }, 401);

  const body = await req.json().catch(() => ({}));
  const targetId = String(body?.user_id || body?.userId || "").trim();
  if (!targetId) return json({ error: "missing_user_id" }, 400);

  // Cliente con la sesión del llamante (valida rol real en servidor).
  const userClient = createClient(SUPABASE_URL, apikey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: authData, error: authErr } = await userClient.auth.getUser();
  const actor = authData?.user;
  if (authErr || !actor) return json({ error: "unauthorized" }, 401);
  if (actor.id === targetId) {
    return json({ error: "cannot_delete_self", detail: "No puedes eliminar tu propia cuenta administradora." }, 403);
  }

  const { data: actorProfile } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", actor.id)
    .maybeSingle();
  const actorRole = String(actorProfile?.role || "");
  if (actorRole !== "admin" && actorRole !== "editor") {
    return json({ error: "forbidden", detail: "Solo administradores autorizados pueden eliminar cuentas." }, 403);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

  const { data: targetProfile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", targetId)
    .maybeSingle();
  const targetRole = String(targetProfile?.role || "");
  if (targetRole === "admin" || targetRole === "editor") {
    return json({ error: "cannot_delete_admin", detail: "No se puede eliminar otra cuenta administradora desde la APK." }, 403);
  }

  // 1) Limpieza con TU sesión admin: el RPC valida is_admin(auth.uid())
  //    y anonimiza pedidos. service_role solo se usa en el paso 2.
  const { data: purged, error: purgeErr } = await userClient.rpc("admin_purge_user_data", {
    p_target: targetId,
  });
  if (purgeErr) {
    // El RPC exige sesión admin; si la llamada va con service_role, auth.uid() es null:
    // el RPC rechaza por diseño. En ese caso se reporta sin tocar Auth.
    return json({ error: "purge_failed", detail: purgeErr.message }, 500);
  }

  // 2) Eliminación real de la cuenta Auth (solo aquí, con service_role).
  // El RPC ya borró profiles/favoritos/carrito/presencia y también la fila
  // en auth.users; por eso "User not found" aquí cuenta como éxito.
  const { error: delErr } = await admin.auth.admin.deleteUser(targetId);
  if (delErr && !/not found/i.test(delErr.message || "")) {
    return json({ error: "delete_failed", detail: delErr.message, purged }, 502);
  }

  return json({ ok: true, deleted_user_id: targetId, purged });
});
