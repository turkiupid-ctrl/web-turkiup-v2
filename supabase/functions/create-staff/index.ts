import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const token = authorization.replace("Bearer ", "");
  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
    global: { headers: { Authorization: authorization } },
  });

  const { data: { user }, error: userError } = await userClient.auth.getUser(token);
  if (userError || !user) return json({ error: "Unauthorized" }, 401);

  const { data: requester, error: requesterError } = await adminClient
    .from("staff")
    .select("role, is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (requesterError || requester?.role !== "Super Admin" || !requester.is_active) {
    return json({ error: "Only an active Super Admin can create staff" }, 403);
  }

  let payload: { name?: string; email?: string; role?: string; password?: string };
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  const name = payload.name?.trim();
  const email = payload.email?.trim().toLowerCase();
  const role = payload.role?.trim() || "Staff";
  const password = payload.password;
  if (!name || !email || !password || password.length < 8) {
    return json({ error: "Nama, email, dan password minimal 8 karakter wajib diisi" }, 400);
  }

  const { data: authResult, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (authError || !authResult.user) return json({ error: authError?.message ?? "Gagal membuat user Auth" }, 400);

  const { data: staff, error: staffError } = await adminClient
    .from("staff")
    .insert({ auth_user_id: authResult.user.id, name, email, role, must_reset_password: true, is_active: true })
    .select("id, name, email, role, must_reset_password, is_active, created_at")
    .single();

  if (staffError) {
    await adminClient.auth.admin.deleteUser(authResult.user.id);
    return json({ error: staffError.message }, 400);
  }

  return json({ staff });
});
