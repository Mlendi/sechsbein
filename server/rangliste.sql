-- Online-Rangliste für den Endlosmodus. Komplett im SQL-Editor ausführen, nochmals ausführen ist erlaubt, Daten bleiben erhalten.
-- Unabhängig von feedback.sql und einrichten.sql. Von aussen erreichbar ist nur public.wwb_rang(p): Liste lesen, sich eintragen, sich austragen.
-- Gespeichert werden nur Spitzname, Welle, Punkte und Zeitpunkt, dazu der Fingerabdruck eines Schlüssels, der nur auf dem Gerät der Person liegt.
-- Jemanden ausblenden: update wwb.rang set gesperrt = true where name = '…';   Alles leeren: truncate wwb.rang;
create schema if not exists wwb;
create table if not exists wwb.rang (
  schl bytea primary key, name text not null,
  punkte int not null, welle int not null, am timestamptz not null default now(),
  woche date not null, wpunkte int not null, wwelle int not null, wam timestamptz not null default now(),
  neu timestamptz not null default now(), zuletzt timestamptz not null default now(), gesperrt boolean not null default false
);
create index if not exists rang_punkte on wwb.rang (punkte desc, am) where not gesperrt;
create index if not exists rang_woche on wwb.rang (woche, wpunkte desc, wam) where not gesperrt;
create index if not exists rang_neu on wwb.rang (neu);
alter table wwb.rang enable row level security;
revoke all on wwb.rang from public, anon, authenticated;

-- Spitzname: 2 bis 14 Zeichen, keine Schimpfwörter, auch nicht mit Zahlen statt Buchstaben oder mit Trennzeichen dazwischen
create or replace function wwb.rang_name(t text) returns text language plpgsql immutable set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')); q text;
begin
  if n !~ '^[A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]{2,14}$' or n !~ '[A-Za-zÀ-ÖØ-öø-ÿ0-9]' then return null; end if;
  q := regexp_replace(translate(lower(n), '013457', 'oieast'), '[ _.-]', '', 'g');
  if q ~ '(hitler|nazi|nigg|neger|fuck|fick|fotze|hure|nutte|wichs|schlampe|arschl|penis|vagina|porn|rape|vergewalt|schwuchtel|faggot|cunt|bitch|pussy|kkk|heilh|jihad|isis)' or q in ('admin', 'administrator', 'moderator', 'support', 'system', 'worldwarbug') then return null; end if;
  return n;
end $$;

-- So viele besiegte Käfer sind bis zu dieser Welle höchstens möglich. Muss zur Kurve in wellen() (engine.js) passen
create or replace function wwb.rang_kills(w int) returns int language sql immutable set search_path = '' as $$
  select (200 + 2 * sum(8 + 14 * n + 0.7 * n * n + case when n > 15 then (n - 15) * (n - 15) * 0.9 else 0 end))::int from generate_series(1, w) n
$$;

create or replace function public.wwb_rang(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  tat text; roh text; k bytea; nm text; w int; ki int; bo int; se int; pt int; r wwb.rang; jetzt timestamptz := now();
  wo date := date_trunc('week', now() at time zone 'Europe/Zurich')::date; lw jsonb; lg jsonb; ich jsonb;
begin
  if p is null or jsonb_typeof(p) <> 'object' or length(p::text) > 600 then return jsonb_build_object('fehler', 'form'); end if;
  tat := p->>'tat'; roh := p->>'key';
  if roh is not null then if roh !~ '^[a-z0-9]{32}$' then return jsonb_build_object('fehler', 'form'); end if; k := sha256(convert_to(roh, 'UTF8')); end if;

  if tat = 'weg' then if k is null then return jsonb_build_object('fehler', 'form'); end if; delete from wwb.rang x where x.schl = k and not x.gesperrt; return jsonb_build_object('ok', true); end if;

  if tat = 'rein' then
    if k is null or exists (select 1 from unnest(array['w', 'k', 'b', 's']) f where coalesce(p->>f, '') !~ '^[0-9]{1,7}$') then return jsonb_build_object('fehler', 'form'); end if;
    nm := wwb.rang_name(p->>'name'); if nm is null then return jsonb_build_object('fehler', 'name'); end if;
    w := (p->>'w')::int; ki := (p->>'k')::int; bo := (p->>'b')::int; se := (p->>'s')::int;
    -- Die Punkte rechnet der Server selbst. Was im Spiel gar nicht möglich ist, kommt nicht hinein
    if w < 1 or w > 99 or ki > wwb.rang_kills(w) or bo > w * 210 + (w / 10) * 200 or se < w * 3 then return jsonb_build_object('fehler', 'unmoeglich'); end if;
    pt := w * 100 + ki * 2 + bo;
    perform pg_advisory_xact_lock(7302602);
    select * into r from wwb.rang x where x.schl = k;
    if not found then
      if (select count(*) from wwb.rang x where x.neu > jetzt - interval '1 day') >= 3000 then return jsonb_build_object('fehler', 'spaeter'); end if;
      insert into wwb.rang (schl, name, punkte, welle, woche, wpunkte, wwelle) values (k, nm, pt, w, wo, pt, w);
    else
      if r.zuletzt > jetzt - interval '2 seconds' then return jsonb_build_object('fehler', 'spaeter'); end if;
      update wwb.rang x set name = nm, zuletzt = jetzt,
        punkte = greatest(x.punkte, pt), welle = case when pt > x.punkte then w else x.welle end, am = case when pt > x.punkte then jetzt else x.am end,
        wpunkte = case when x.woche = wo and x.wpunkte >= pt then x.wpunkte else pt end, wwelle = case when x.woche = wo and x.wpunkte >= pt then x.wwelle else w end, wam = case when x.woche = wo and x.wpunkte >= pt then x.wam else jetzt end, woche = wo
      where x.schl = k;
    end if;
  elsif tat is distinct from 'liste' then return jsonb_build_object('fehler', 'form'); end if;

  select coalesce(jsonb_agg(jsonb_build_object('n', q.name, 'p', q.wpunkte, 'w', q.wwelle, 'ich', q.schl is not distinct from k) order by q.wpunkte desc, q.wam), '[]') into lw from (select * from wwb.rang x where x.woche = wo and not x.gesperrt order by x.wpunkte desc, x.wam limit 50) q;
  select coalesce(jsonb_agg(jsonb_build_object('n', q.name, 'p', q.punkte, 'w', q.welle, 'ich', q.schl is not distinct from k) order by q.punkte desc, q.am), '[]') into lg from (select * from wwb.rang x where not x.gesperrt order by x.punkte desc, x.am limit 50) q;
  if k is not null then
    select * into r from wwb.rang x where x.schl = k;
    if found then ich := jsonb_build_object('n', r.name, 'p', r.punkte, 'w', r.welle, 'platz', 1 + (select count(*) from wwb.rang x where not x.gesperrt and x.schl <> k and (x.punkte > r.punkte or x.punkte = r.punkte and x.am < r.am)),
      'wp', case when r.woche = wo then r.wpunkte end, 'ww', case when r.woche = wo then r.wwelle end, 'wplatz', case when r.woche = wo then 1 + (select count(*) from wwb.rang x where x.woche = wo and not x.gesperrt and x.schl <> k and (x.wpunkte > r.wpunkte or x.wpunkte = r.wpunkte and x.wam < r.wam)) end); end if;
  end if;
  return jsonb_build_object('ok', true, 'woche', lw, 'gesamt', lg, 'ich', ich, 'zahl', (select count(*) from wwb.rang x where not x.gesperrt), 'wzahl', (select count(*) from wwb.rang x where x.woche = wo and not x.gesperrt));
end $$;
revoke all on function wwb.rang_name(text) from public;
revoke all on function wwb.rang_kills(int) from public;
revoke all on function public.wwb_rang(jsonb) from public;
grant execute on function public.wwb_rang(jsonb) to anon, authenticated;
