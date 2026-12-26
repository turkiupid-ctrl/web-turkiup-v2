-- Memberi prefix inisial `tmb_` (Tes Minat Bakat) pada tabel modul Tes Minat Bakat
alter table if exists public.majors rename to tmb_majors;
alter table if exists public.aptitude_test_results rename to tmb_test_results;

alter index if exists public.idx_majors_riasec_code rename to idx_tmb_majors_riasec_code;
alter index if exists public.idx_aptitude_test_results_user_id rename to idx_tmb_test_results_user_id;
alter index if exists public.idx_aptitude_test_results_created_at rename to idx_tmb_test_results_created_at;
