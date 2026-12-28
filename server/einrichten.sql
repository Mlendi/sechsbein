-- World War Bug: Spielerkonten und Messung.
-- Einmal komplett im SQL-Editor von Supabase ausführen. Nochmals ausführen ist erlaubt, Daten bleiben erhalten.
-- Die letzte Zeile zeigt beim ersten Mal den Schlüssel für statistik.html. Er steht nirgends sonst, also gut aufbewahren.
--
-- Grundsätze:
--  * Alle Tabellen liegen im Schema «wwb», das von aussen nicht erreichbar ist. Das Spiel darf nur die Funktionen am Ende aufrufen.
--  * Messereignisse von Leuten ohne Konto tragen keine Kennnummer. Rückkehr wird gemessen, weil das Gerät selbst mitteilt, an welchem Tag es angefangen hat.
--  * Passwörter, Rettungscodes, Sitzungen und der Statistik-Schlüssel liegen nur als Prüfwert vor.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists wwb;
revoke all on schema wwb from public;

create table if not exists wwb.konto (
  id uuid primary key default gen_random_uuid(), name text not null, klein text not null unique, passwort text not null, rettung text not null,
  erstellt timestamptz not null default now(), zuletzt timestamptz not null default now(), quelle text not null default 'direkt',
  fehler int not null default 0, gesperrt timestamptz, stand text, stand_zeit timestamptz
);
create table if not exists wwb.sitzung (token bytea primary key, konto uuid not null references wwb.konto on delete cascade, bis timestamptz not null);
create index if not exists sitzung_konto on wwb.sitzung (konto);
create table if not exists wwb.ereignis (
  id bigint generated always as identity primary key, tag date not null, art text not null, konto uuid references wwb.konto on delete set null,
  kohorte date not null, tagnr int not null, erst boolean not null default false, quelle text not null, geraet text not null, sprache text not null, version int not null,
  modus text, level int, stufe text, sek int, sieg boolean
);
create index if not exists ereignis_tag on wwb.ereignis (tag, art);
create index if not exists ereignis_kohorte on wwb.ereignis (kohorte, art);
create index if not exists ereignis_konto on wwb.ereignis (konto) where konto is not null;
create table if not exists wwb.paket (id uuid primary key, zeit timestamptz not null default now());
create table if not exists wwb.zaehler (was text not null, fenster timestamptz not null, n int not null default 0, primary key (was, fenster));
create table if not exists wwb.einstellung (name text primary key, wert text not null);
alter table wwb.konto enable row level security; alter table wwb.sitzung enable row level security; alter table wwb.ereignis enable row level security;
alter table wwb.paket enable row level security; alter table wwb.zaehler enable row level security; alter table wwb.einstellung enable row level security;

-- ---------- Hilfen ----------
create or replace function wwb.heute() returns date language sql stable as $$ select (now() at time zone 'Europe/Zurich')::date $$;
create or replace function wwb.pruef(t text) returns bytea language sql immutable set search_path = extensions, pg_temp as $$ select extensions.digest(t, 'sha256') $$;
create or replace function wwb.zufall(n int) returns text language sql volatile set search_path = extensions, pg_temp as $$
  -- Ohne 0, O, 1, I und L, damit man den Code abschreiben kann. 32 Zeichen, darum ohne Verzerrung
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789+', 1 + get_byte(b, i) % 32, 1), '') from (select extensions.gen_random_bytes(n) b) x, generate_series(0, n - 1) i $$;
-- Obergrenze pro Zeitfenster für alle zusammen: schützt den Gratisplan vor Missbrauch
create or replace function wwb.grenze(p_was text, p_dauer text, p_max int, p_n int default 1) returns boolean language plpgsql set search_path = wwb, pg_temp as $$
declare z int; begin
  insert into zaehler as c (was, fenster, n) values (p_was, date_trunc(p_dauer, now()), p_n) on conflict (was, fenster) do update set n = c.n + p_n returning n into z;
  return z <= p_max; end $$;
create or replace function wwb.wer(p_token text) returns uuid language sql stable set search_path = wwb, pg_temp as $$
  select konto from sitzung where token = wwb.pruef(coalesce(p_token, '')) and bis > now() $$;
create or replace function wwb.sitzung_neu(p_konto uuid) returns text language plpgsql set search_path = wwb, pg_temp as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex'); begin
  delete from sitzung where bis < now();
  insert into sitzung values (wwb.pruef(t), p_konto, now() + interval '400 days'); return t; end $$;
-- Spielstand: derselbe Text wie im Spielstand-Link, höchstens 8000 Zeichen
create or replace function wwb.stand_ok(p text) returns boolean language sql immutable as $$ select coalesce(length(p) between 8 and 8000 and p ~ '^[A-Za-z0-9_-]+$', false) $$;
create or replace function wwb.name_ok(p text) returns text language plpgsql immutable as $$
declare k text := lower(p); q text; begin
  if p is null or p !~ '^[A-Za-zÀ-ÖØ-öø-ÿ0-9_.-]{3,14}$' then return 'form'; end if;
  -- Zahlen, die wie Buchstaben aussehen, und Trennzeichen zählen mit
  q := regexp_replace(translate(k, '013457', 'oieast'), '[_.-]', '', 'g');
  if q ~ '(hitler|nazi|nigg|neger|fuck|fick|fotze|hure|nutte|wichs|schlampe|arschl|penis|vagina|porn|rape|vergewalt|schwuchtel|faggot|cunt|bitch|pussy|kkk|heilh|jihad|isis)' or k in ('admin','administrator','moderator','support','system','marco','worldwarbug') then return 'wort'; end if;
  return null; end $$;

-- ---------- Konten ----------
create or replace function public.konto_neu(p_name text, p_passwort text, p_stand text default null, p_quelle text default 'direkt') returns jsonb
language plpgsql security definer set search_path = wwb, pg_temp as $$
declare n text := btrim(p_name); f text := wwb.name_ok(btrim(p_name)); r text; k uuid; begin
  if f is not null then return jsonb_build_object('fehler', f); end if;
  if p_passwort is null or length(p_passwort) < 8 or octet_length(p_passwort) > 72 then return jsonb_build_object('fehler', 'passwort'); end if;
  if lower(p_passwort) = lower(n) then return jsonb_build_object('fehler', 'passwort'); end if;
  if not wwb.grenze('konto', 'hour', 300) then return jsonb_build_object('fehler', 'voll'); end if;
  if exists (select 1 from konto where klein = lower(n)) then return jsonb_build_object('fehler', 'vergeben'); end if;
  r := wwb.zufall(12);
  insert into konto (name, klein, passwort, rettung, quelle, stand, stand_zeit)
    values (n, lower(n), extensions.crypt(p_passwort, extensions.gen_salt('bf', 10)), encode(wwb.pruef(r), 'hex'), case when p_quelle ~ '^[a-z0-9_-]{1,20}$' then p_quelle else 'direkt' end,
      case when wwb.stand_ok(p_stand) then p_stand end, now())
    on conflict (klein) do nothing returning id into k;
  if k is null then return jsonb_build_object('fehler', 'vergeben'); end if;
  return jsonb_build_object('token', wwb.sitzung_neu(k), 'name', n, 'rettung', regexp_replace(r, '(.{4})(.{4})(.{4})', '\1 \2 \3')); end $$;

-- Fünf Fehlversuche sperren das Konto für 15 Minuten. Fehler werden als Antwort gemeldet, nicht als Ausnahme, sonst ginge der Zähler verloren
create or replace function wwb.versuch(p_name text, p_was text, p_wert text) returns jsonb language plpgsql set search_path = wwb, pg_temp as $$
declare k konto; ok boolean; begin
  select * into k from konto where klein = lower(btrim(p_name)) for update;
  if k.id is null then perform extensions.crypt(coalesce(p_wert, ''), extensions.gen_salt('bf', 10)); return jsonb_build_object('fehler', 'falsch'); end if;
  if k.gesperrt > now() then return jsonb_build_object('fehler', 'gesperrt', 'minuten', ceil(extract(epoch from k.gesperrt - now()) / 60)); end if;
  if p_was = 'passwort' then ok := octet_length(p_wert) <= 72 and k.passwort = extensions.crypt(p_wert, k.passwort);
  else ok := k.rettung = encode(wwb.pruef(regexp_replace(upper(p_wert), '\s', '', 'g')), 'hex'); end if;
  if ok is not true then
    update konto set fehler = case when k.fehler >= 4 then 0 else k.fehler + 1 end, gesperrt = case when k.fehler >= 4 then now() + interval '15 minutes' end where id = k.id;
    return jsonb_build_object('fehler', 'falsch'); end if;
  update konto set fehler = 0, gesperrt = null, zuletzt = now() where id = k.id;
  return jsonb_build_object('konto', k.id, 'name', k.name, 'stand', k.stand); end $$;

create or replace function public.konto_rein(p_name text, p_passwort text) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
declare v jsonb := wwb.versuch(p_name, 'passwort', p_passwort); begin
  if v ? 'fehler' then return v; end if;
  return jsonb_build_object('token', wwb.sitzung_neu((v->>'konto')::uuid), 'name', v->'name', 'stand', v->'stand'); end $$;

-- Passwort vergessen: Rettungscode und neues Passwort. Danach gilt ein neuer Code, und alle anderen Geräte sind abgemeldet
create or replace function public.konto_retten(p_name text, p_code text, p_passwort text) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
declare v jsonb; r text; begin
  if p_passwort is null or length(p_passwort) < 8 or octet_length(p_passwort) > 72 then return jsonb_build_object('fehler', 'passwort'); end if;
  v := wwb.versuch(p_name, 'rettung', p_code); if v ? 'fehler' then return v; end if; r := wwb.zufall(12);
  update konto set passwort = extensions.crypt(p_passwort, extensions.gen_salt('bf', 10)), rettung = encode(wwb.pruef(r), 'hex') where id = (v->>'konto')::uuid;
  delete from sitzung where konto = (v->>'konto')::uuid;
  return jsonb_build_object('token', wwb.sitzung_neu((v->>'konto')::uuid), 'name', v->'name', 'stand', v->'stand', 'rettung', regexp_replace(r, '(.{4})(.{4})(.{4})', '\1 \2 \3')); end $$;

create or replace function public.konto_raus(p_token text) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
begin delete from sitzung where token = wwb.pruef(coalesce(p_token, '')); return '{"ok":true}'; end $$;

create or replace function public.konto_holen(p_token text) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
declare k uuid := wwb.wer(p_token); begin
  if k is null then return '{"fehler":"abgemeldet"}'; end if; update konto set zuletzt = now() where id = k;
  return (select jsonb_build_object('name', name, 'stand', stand) from konto where id = k); end $$;

create or replace function public.konto_sichern(p_token text, p_stand text) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
declare k uuid := wwb.wer(p_token); begin
  if k is null then return '{"fehler":"abgemeldet"}'; end if; if not wwb.stand_ok(p_stand) then return '{"fehler":"form"}'; end if;
  update konto set stand = p_stand, stand_zeit = now(), zuletzt = now() where id = k; return '{"ok":true}'; end $$;

-- Konto löschen: Name, Passwort und Spielstand sind sofort weg. Die Messereignisse verlieren den Bezug zum Konto
create or replace function public.konto_weg(p_token text, p_passwort text) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
declare k uuid := wwb.wer(p_token); v jsonb; begin
  if k is null then return '{"fehler":"abgemeldet"}'; end if; v := wwb.versuch((select klein from konto where id = k), 'passwort', p_passwort); if v ? 'fehler' then return v; end if;
  delete from konto where id = k; return '{"ok":true}'; end $$;

-- ---------- Messung ----------
create or replace function wwb.ganz(t text, von int, bis int) returns int language sql immutable as $$ select case when t ~ '^-?\d{1,8}$' then greatest(von, least(bis, t::int)) end $$;
create or replace function public.messen(p_paket uuid, p_kopf jsonb, p_liste jsonb, p_token text default null) returns jsonb language plpgsql security definer set search_path = wwb, pg_temp as $$
declare h date := wwb.heute(); k uuid; koh date; n int; begin
  if p_paket is null or jsonb_typeof(p_kopf) is distinct from 'object' or jsonb_typeof(p_liste) is distinct from 'array' then return '{"fehler":"form"}'; end if;
  if jsonb_array_length(p_liste) not between 1 and 60 or octet_length(p_liste::text) > 20000 then return '{"fehler":"form"}'; end if;
  if p_kopf->>'kohorte' !~ '^20\d\d-(0[1-9]|1[0-2])-([0-2]\d|3[01])$' then return '{"fehler":"form"}'; end if;
  begin koh := (p_kopf->>'kohorte')::date; exception when others then return '{"fehler":"form"}'; end;
  if koh is null or koh > h + 1 or koh < '2026-12-01' then return '{"fehler":"form"}'; end if;
  -- Dasselbe Paket nochmals, zum Beispiel nach einer verlorenen Antwort: nicht doppelt zählen
  insert into paket (id) values (p_paket) on conflict do nothing; if not found then return '{"ok":true,"doppelt":true}'; end if;
  if not wwb.grenze('ereignis', 'day', 150000, jsonb_array_length(p_liste)) then return '{"ok":true,"voll":true}'; end if;
  k := wwb.wer(p_token); if k is not null then update konto set zuletzt = now() where id = k; end if;
  insert into ereignis (tag, art, konto, kohorte, tagnr, erst, quelle, geraet, sprache, version, modus, level, stufe, sek, sieg)
  select koh + t.nr, e->>'art', k, koh, t.nr, coalesce(e->>'erst' = '1', false),
    case when p_kopf->>'quelle' ~ '^[a-z0-9_-]{1,20}$' then p_kopf->>'quelle' else 'direkt' end, case when p_kopf->>'geraet' in ('handy','tablet','computer') then p_kopf->>'geraet' else 'computer' end,
    case when p_kopf->>'sprache' = 'en' then 'en' else 'de' end, coalesce(wwb.ganz(p_kopf->>'version', 0, 99999), 0),
    case when e->>'modus' in ('level','training','frei','tag','endlos','mehrspieler') then e->>'modus' end, wwb.ganz(e->>'level', 0, 999), case when e->>'stufe' in ('leicht','normal','schwer','albtraum') then e->>'stufe' end,
    wwb.ganz(e->>'sek', 0, 14400), case e->>'sieg' when '1' then true when '0' then false end
  from jsonb_array_elements(p_liste) e cross join lateral (select wwb.ganz(e->>'tagnr', 0, 3650) nr) t
  -- Der Tag darf höchstens 30 Tage zurückliegen (ohne Internet gespielt) und nicht in der Zukunft
  where jsonb_typeof(e) = 'object' and e->>'art' in ('tag','start','ende','zeit','minute','einladen') and t.nr is not null and koh + t.nr between h - 30 and h + 1;
  get diagnostics n = row_count;
  if random() < 0.01 then delete from paket where zeit < now() - interval '40 days'; delete from zaehler where fenster < now() - interval '3 days'; delete from ereignis where tag < h - 420; end if;
  return jsonb_build_object('ok', true, 'n', n); end $$;

-- ---------- Auswertung, nur mit Schlüssel ----------
create or replace function wwb.schluessel_neu() returns text language plpgsql set search_path = wwb, pg_temp as $$
declare s text := encode(extensions.gen_random_bytes(24), 'hex'); begin
  insert into einstellung values ('statistik', encode(wwb.pruef(s), 'hex')) on conflict (name) do update set wert = excluded.wert; return s; end $$;

create or replace function public.statistik(p_schluessel text, p_tage int default 30, p_quelle text default null) returns jsonb language plpgsql stable security definer set search_path = wwb, pg_temp as $$
declare h date := wwb.heute(); von date := wwb.heute() - greatest(6, least(400, p_tage)) + 1; q text := nullif(p_quelle, ''); r jsonb; begin
  if not exists (select 1 from einstellung where name = 'statistik' and wert = encode(wwb.pruef(coalesce(p_schluessel, '')), 'hex')) then return '{"fehler":"schluessel"}'; end if;
  with e as materialized (select * from ereignis where tag >= von and tag <= h + 1 and (q is null or quelle = q)),
  tage as (select d::date tag from generate_series(von, h, '1 day') d),
  -- Neue Geräte je Anfangstag. «tag» kommt pro Gerät und Tag genau einmal
  neu as (select kohorte, quelle, count(*) n from e where art = 'tag' and tagnr = 0 and kohorte between von and h group by 1, 2),
  zur as (select kohorte, quelle, tagnr, count(*) n from e where art = 'tag' and tagnr in (1, 7, 30) and kohorte between von and h group by 1, 2, 3),
  -- Nur Anfangstage zählen, deren Rückkehrtag ganz vorbei ist
  rk as (select x.t, coalesce(sum(n.n), 0) basis, coalesce(sum(z.n), 0) zurueck from (values (1), (7), (30)) x(t) left join neu n on n.kohorte + x.t < h left join zur z on z.kohorte = n.kohorte and z.quelle = n.quelle and z.tagnr = x.t group by x.t)
  select jsonb_build_object('heute', h, 'von', von,
    'rueckkehr', (select jsonb_agg(jsonb_build_object('tag', t, 'basis', basis, 'zurueck', zurueck) order by t) from rk),
    'verlauf', (select jsonb_agg(jsonb_build_object('tag', t.tag, 'neu', coalesce(a.neu, 0), 'aktiv', coalesce(a.aktiv, 0), 'partien', coalesce(a.partien, 0), 'sek', coalesce(a.sek, 0)) order by t.tag) from tage t left join
      (select tag, count(*) filter (where art = 'tag') aktiv, count(*) filter (where art = 'tag' and tagnr = 0) neu, count(*) filter (where art = 'start') partien, sum(sek) filter (where art = 'zeit') sek from e group by tag) a using (tag)),
    'kohorten', (select jsonb_agg(jsonb_build_object('tag', k.kohorte, 'neu', k.n, 'd1', case when k.kohorte + 1 < h then coalesce(z.d1, 0) end, 'd7', case when k.kohorte + 7 < h then coalesce(z.d7, 0) end) order by k.kohorte desc) from (select kohorte, sum(n) n from neu group by 1) k
      left join (select kohorte, sum(n) filter (where tagnr = 1) d1, sum(n) filter (where tagnr = 7) d7 from zur group by 1) z using (kohorte)),
    'neu', (select coalesce(sum(n), 0) from neu),
    'minute', (select jsonb_build_object('eins', count(*) filter (where level = 1), 'zehn', count(*) filter (where level = 10)) from e where art = 'minute' and tagnr = 0 and kohorte between von and h),
    'training', (select jsonb_build_object('start', count(*) filter (where art = 'start' and erst), 'fertig', count(*) filter (where art = 'ende' and sieg and erst)) from e where modus = 'training'),
    'level', (select jsonb_agg(jsonb_build_object('nr', level, 'erreicht', erreicht, 'geschafft', geschafft, 'versuche', versuche, 'siege', siege, 'beendet', beendet, 'sek', sek) order by level) from
      (select level, count(*) filter (where art = 'start' and erst) erreicht, count(*) filter (where art = 'ende' and sieg and erst) geschafft, count(*) filter (where art = 'start') versuche, count(*) filter (where art = 'ende' and sieg) siege, count(*) filter (where art = 'ende') beendet, round(avg(sek) filter (where art = 'ende')) sek from e where modus = 'level' and level is not null group by level) l),
    'modi', (select jsonb_object_agg(modus, n) from (select modus, count(*) n from e where art = 'start' and modus is not null group by 1) m),
    'quellen', (select jsonb_agg(jsonb_build_object('name', n.quelle, 'neu', n.n, 'minute', coalesce(m.n, 0), 'basis1', n.b, 'd1', coalesce(z.n, 0), 'konten', coalesce(k.n, 0)) order by n.n desc) from
      (select quelle, sum(n) n, coalesce(sum(n) filter (where kohorte + 1 < h), 0) b from neu group by 1) n left join (select quelle, count(*) n from e where art = 'minute' and level = 1 and tagnr = 0 and kohorte between von and h group by 1) m using (quelle)
      left join (select quelle, sum(n) n from zur where tagnr = 1 and kohorte + 1 < h group by 1) z using (quelle) left join (select quelle, count(*) n from konto where (erstellt at time zone 'Europe/Zurich')::date >= von group by 1) k using (quelle)),
    'geraete', (select jsonb_object_agg(geraet, n) from (select geraet, count(*) n from e where art = 'tag' group by 1) g), 'sprachen', (select jsonb_object_agg(sprache, n) from (select sprache, count(*) n from e where art = 'tag' group by 1) s),
    'einladen', (select count(*) from e where art = 'einladen'),
    'konten', (select jsonb_build_object('gesamt', count(*), 'neu', count(*) filter (where (erstellt at time zone 'Europe/Zurich')::date >= von)) from konto where q is null or quelle = q),
    'liste', (select jsonb_agg(x order by x->>'zuletzt' desc) from (select jsonb_build_object('name', k.name, 'erstellt', (k.erstellt at time zone 'Europe/Zurich')::date, 'zuletzt', (k.zuletzt at time zone 'Europe/Zurich')::date, 'quelle', k.quelle, 'tage', a.tage, 'partien', a.partien, 'siege', a.siege, 'sek', coalesce(a.sek, 0)) x
      from (select * from konto where q is null or quelle = q order by zuletzt desc limit 200) k left join lateral (select count(distinct tag) tage, count(*) filter (where art = 'start') partien, count(*) filter (where art = 'ende' and sieg) siege, sum(sek) filter (where art = 'zeit') sek from ereignis where konto = k.id) a on true) y)
  ) into r; return r; end $$;

-- ---------- Rechte: Das Spiel (Rolle anon) darf nur diese Funktionen ----------
do $$ declare f text; begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  execute 'revoke all on all tables in schema wwb from anon'; execute 'revoke all on all functions in schema wwb from public, anon'; execute 'revoke all on schema wwb from anon';
  foreach f in array array['konto_neu(text,text,text,text)','konto_rein(text,text)','konto_retten(text,text,text)','konto_raus(text)','konto_holen(text)','konto_sichern(text,text)','konto_weg(text,text)','messen(uuid,jsonb,jsonb,text)','statistik(text,int,text)'] loop
    execute format('revoke all on function public.%s from public', f); execute format('grant execute on function public.%s to anon', f); end loop; end $$;

select case when exists (select 1 from wwb.einstellung where name = 'statistik') then 'Schlüssel gibt es schon. Neuen erzeugen: select wwb.schluessel_neu();' else wwb.schluessel_neu() end as "Schluessel fuer statistik.html";
