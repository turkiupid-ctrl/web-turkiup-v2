import { supabase } from "../../lib/supabaseClient";

export async function checkUserTestQuota() {
  if (!supabase) {
    return { allowed: true, quota: null, nextResetAt: null, isAuthenticated: false };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { allowed: true, quota: null, nextResetAt: null, isAuthenticated: false };
    }

    const { data: quotaRow, error } = await supabase
      .from("tmb_user_quotas")
      .select("quota, next_reset_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      return { allowed: true, quota: null, nextResetAt: null, isAuthenticated: true };
    }

    if (!quotaRow) {
      const nextReset = new Date(Date.now() + 14 * 86400000).toISOString();
      await supabase
        .from("tmb_user_quotas")
        .insert({ user_id: user.id, quota: 1, next_reset_at: nextReset });
      return { allowed: true, quota: 1, nextResetAt: nextReset, isAuthenticated: true };
    }

    const resetAtMs = new Date(quotaRow.next_reset_at).getTime();
    if (Number.isFinite(resetAtMs) && Date.now() >= resetAtMs) {
      const nextReset = new Date(Date.now() + 14 * 86400000).toISOString();
      const renewedQuota = quotaRow.quota <= 0 ? 1 : quotaRow.quota;
      await supabase
        .from("tmb_user_quotas")
        .update({
          quota: renewedQuota,
          next_reset_at: nextReset,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);
      return {
        allowed: renewedQuota > 0,
        quota: renewedQuota,
        nextResetAt: nextReset,
        isAuthenticated: true,
      };
    }

    return {
      allowed: Number(quotaRow.quota || 0) > 0,
      quota: Number(quotaRow.quota || 0),
      nextResetAt: quotaRow.next_reset_at,
      isAuthenticated: true,
    };
  } catch {
    return { allowed: true, quota: null, nextResetAt: null, isAuthenticated: false };
  }
}

export async function saveAptitudeTestResult({
  scores,
  hollandCode,
  answers,
  reflections,
  analysis,
}) {
  if (!supabase) {
    return { id: null, savedToDb: false };
  }

  let userId = null;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  const finalHollandCode = analysis?.hollandCode || hollandCode;

  const { data, error } = await supabase
    .from("tmb_test_results")
    .insert({
      user_id: userId,
      test_type: "riasec",
      holland_code: finalHollandCode,
      scores,
      answers,
      reflections,
      analysis,
    })
    .select("id, created_at")
    .single();

  if (error) {
    console.warn("[saveAptitudeTestResult] Gagal menyimpan ke database:", error.message);
    return { id: null, savedToDb: false, error: error.message };
  }

  // Deduct 1 test quota when the authenticated user completes a test
  if (userId) {
    try {
      const { data: quotaRow } = await supabase
        .from("tmb_user_quotas")
        .select("quota")
        .eq("user_id", userId)
        .maybeSingle();

      if (quotaRow) {
        const nextQuota = Math.max(0, Number(quotaRow.quota || 0) - 1);
        await supabase
          .from("tmb_user_quotas")
          .update({ quota: nextQuota, updated_at: new Date().toISOString() })
          .eq("user_id", userId);
      } else {
        await supabase.from("tmb_user_quotas").insert({
          user_id: userId,
          quota: 0,
          next_reset_at: new Date(Date.now() + 14 * 86400000).toISOString(),
        });
      }
    } catch (quotaErr) {
      console.warn("[saveAptitudeTestResult] Gagal memperbarui kuota:", quotaErr);
    }
  }

  return {
    id: data?.id ?? null,
    createdAt: data?.created_at ?? null,
    savedToDb: true,
  };
}

export async function loadAptitudeTestResultById(resultId) {
  if (!supabase || !resultId) {
    return null;
  }

  const { data, error } = await supabase
    .from("tmb_test_results")
    .select("id, holland_code, scores, answers, reflections, analysis, created_at")
    .eq("id", resultId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    hollandCode: data.holland_code,
    scores: data.scores,
    answers: data.answers,
    reflections: data.reflections,
    analysis: data.analysis,
    createdAt: data.created_at,
  };
}
