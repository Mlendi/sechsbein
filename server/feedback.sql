-- Feedback aus dem Spiel: speichert jede Nachricht in Supabase und schickt sie per Mail weiter.
-- Komplett im SQL-Editor ausführen, nochmals ausführen ist erlaubt, Daten bleiben erhalten. Unabhängig von einrichten.sql (Konten und Messung).
-- Von aussen erreichbar ist nur public.wwb_feedback(p): abgeben ja, lesen nein.
-- Mail: erst aktiv, wenn beide Geheimnisse im Vault stehen. Nie hier eintragen, das Repo ist öffentlich.
--   select vault.create_secret('<Schlüssel von resend.com>', 'wwb_resend');
--   select vault.create_secret('<Mailadresse>', 'wwb_feedback_an');   -- ohne eigene Domain nur die Adresse des Resend-Kontos
create extension if not exists pg_net with schema extensions;
create schema if not exists wwb;
create table if not exists wwb.feedback (
  id text primary key, am timestamptz not null default now(), note text not null, art text not null, text text not null, name text not null, technik text not null, mail_id bigint, erledigt boolean not null default false
);
create index if not exists feedback_am on wwb.feedback (am desc);
alter table wwb.feedback enable row level security;
revoke all on wwb.feedback from public, anon, authenticated;

create or replace function wwb.feedback_sauber(t text, n int) returns text language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')), n)
$$;

create or replace function public.wwb_feedback(p jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare
  f wwb.feedback; schluessel text; an text; heute int; m bigint;
begin
  if p is null or jsonb_typeof(p) <> 'object' or length(p::text) > 8000 then return 'leer'; end if;
  f.note := wwb.feedback_sauber(p->>'note', 40); f.art := wwb.feedback_sauber(p->>'art', 40); f.name := wwb.feedback_sauber(p->>'name', 14); f.technik := wwb.feedback_sauber(p->>'technik', 500);
  f.text := left(btrim(coalesce(p->>'text', '')), 1000); f.id := coalesce(nullif(wwb.feedback_sauber(p->>'id', 40), ''), gen_random_uuid()::text);
  if f.note = '' and f.text = '' then return 'leer'; end if;
  perform pg_advisory_xact_lock(7302601);
  if exists (select 1 from wwb.feedback x where x.id = f.id) then return 'ok'; end if;
  select count(*) into heute from wwb.feedback x where x.am > now() - interval '1 day';
  if heute >= 500 then return 'spaeter'; end if;
  insert into wwb.feedback (id, note, art, text, name, technik) values (f.id, f.note, f.art, f.text, f.name, f.technik);
  -- Höchstens 80 Mails in 24 Stunden, gespeichert wird trotzdem alles. Ein Fehler beim Mailen darf das Speichern nie verhindern
  begin
    select decrypted_secret into schluessel from vault.decrypted_secrets where name = 'wwb_resend';
    select decrypted_secret into an from vault.decrypted_secrets where name = 'wwb_feedback_an';
    if schluessel <> '' and an <> '' and (select count(*) from wwb.feedback x where x.mail_id is not null and x.am > now() - interval '1 day') < 80 then
      m := net.http_post(url := 'https://api.resend.com/emails', headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || schluessel, 'Idempotency-Key', 'wwb-' || f.id),
        body := jsonb_build_object('from', 'World War Bug <onboarding@resend.dev>', 'to', jsonb_build_array(an),
          'subject', 'World War Bug Feedback: ' || concat_ws(' · ', nullif(f.note, ''), nullif(f.art, ''), 'von ' || nullif(f.name, '')),
          'text', concat_ws(E'\n', coalesce(nullif(f.text, ''), '(keine Nachricht)'), '', 'Bewertung: ' || coalesce(nullif(f.note, ''), 'keine'), 'Thema: ' || coalesce(nullif(f.art, ''), 'keines'), 'Name: ' || coalesce(nullif(f.name, ''), 'nicht angegeben'), f.technik)));
      update wwb.feedback x set mail_id = m where x.id = f.id;
    end if;
  exception when others then raise warning 'Feedback-Mail: %', sqlerrm;
  end;
  return 'ok';
end $$;
revoke all on function wwb.feedback_sauber(text, int) from public;
revoke all on function public.wwb_feedback(jsonb) from public;
grant execute on function public.wwb_feedback(jsonb) to anon, authenticated;
