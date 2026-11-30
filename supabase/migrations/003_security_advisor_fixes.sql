-- Fixes for the Supabase Security Advisor warnings (30 Nov 2026). Safe to run more than once.
-- Paste into Supabase → SQL Editor → Run.

-- 1. enforce_verification: fix its search_path so nobody can trick it with a look-alike table.
alter function public.enforce_verification() set search_path = public;

-- 2. Trigger functions are only meant to run as triggers, never through the website API.
--    Triggers keep working after this (Postgres checks this permission only when a trigger is created).
revoke execute on function public.log_status_change() from public, anon, authenticated;

-- 3. rls_auto_enable is Supabase's helper that turns on row level security for new tables.
--    It should not be callable through the website API either.
do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'rls_auto_enable') then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;

-- Left on purpose: public.is_admin() must stay callable by visitors, because the rule that lets
-- visitors read published opportunities uses it. It only answers "is the current user an admin?".
