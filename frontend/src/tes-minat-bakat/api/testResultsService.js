import { supabase } from "../../lib/supabaseClient";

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
