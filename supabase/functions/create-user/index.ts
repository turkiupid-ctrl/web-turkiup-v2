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
  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
    global: { headers: { Authorization: authorization } },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: { user: requester }, error: requesterError } = await userClient.auth.getUser(token);
  if (requesterError || !requester) return json({ error: "Unauthorized" }, 401);

  const { data: staff } = await adminClient.from("staff").select("role, is_active")
    .eq("auth_user_id", requester.id).maybeSingle();
  if (staff?.role !== "Super Admin" || !staff.is_active) {
    return json({ error: "Only an active Super Admin can manage users" }, 403);
  }

  let payload: Record<string, unknown>;
  try { payload = await request.json(); } catch { return json({ error: "Invalid request body" }, 400); }
  const action = payload.action === "reset" ? "reset" : "create";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" && payload.password.length >= 8
    ? payload.password : Deno.env.get("DEFAULT_USER_PASSWORD") || "TurkiUp2025";
  if (!email) return json({ error: "Email wajib diisi" }, 400);

  if (action === "reset") {
    let authUserId = typeof payload.auth_user_id === "string" ? payload.auth_user_id : "";
    if (!authUserId) {
      const { data: authUsers, error: listError } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (listError) return json({ error: listError.message }, 400);
      authUserId = authUsers.users.find((user) => user.email?.toLowerCase() === email)?.id ?? "";
    }
    if (!authUserId) {
      const { data: createdAuth, error: createAuthError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (createAuthError || !createdAuth.user) {
        return json({ error: createAuthError?.message ?? "Gagal membuat akun Auth" }, 400);
      }
      authUserId = createdAuth.user.id;
    } else {
      const { error } = await adminClient.auth.admin.updateUserById(authUserId, { password });
      if (error) return json({ error: error.message }, 400);
    }
    if (payload.database_id) {
      const { error: linkError } = await adminClient.from("users")
        .update({ auth_user_id: authUserId, must_reset_password: true })
        .eq("id", payload.database_id);
      if (linkError) return json({ error: linkError.message }, 400);
    }
    return json({ password, auth_user_id: authUserId, reset: true });
  }

  const { data: authResult, error: authError } = await adminClient.auth.admin.createUser({ email, password, email_confirm: true });
  if (authError || !authResult.user) return json({ error: authError?.message ?? "Gagal membuat user Auth" }, 400);
  const profile = {
    name: payload.name,
    gender: payload.gender,
    phone: payload.phone,
    email,
    country: payload.country || "Indonesia",
    address: payload.address,
    province: payload.province,
    city: payload.city,
    district: payload.district,
    village: payload.village,
    rt: payload.rt,
    rw: payload.rw,
    postal_code: payload.postal_code,
    school: payload.school,
    school_city: payload.school_city,
    education_status: payload.education_status,
    intake: payload.intake,
    level: payload.level,
    source: payload.source,
    other_source: payload.other_source,
    status: "Aktif",
    auth_user_id: authResult.user.id,
    must_reset_password: true,
  };
  const { data: created, error: profileError } = await adminClient.from("users").insert(profile).select().single();
  if (profileError) {
    await adminClient.auth.admin.deleteUser(authResult.user.id);
    return json({ error: profileError.message }, 400);
  }
  return json({ user: created, password, temporary: true });
});
