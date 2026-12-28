-- World War Bug: Rangliste der Konten (Gesamt, Pro Level, Stufe). Der Endlosmodus hat seine eigene in rangliste.sql. Nach einrichten.sql ausführen, darf beliebig oft laufen.
-- Die Punkte kommen aus dem gesicherten Spielstand (konto.stand). Der kommt vom Gerät und lässt sich fälschen:
-- Hier wird nur begrenzt, was höchstens möglich ist. Für Preise oder Wettbewerbe reicht das nicht.

create table if not exists wwb.wertung (
  konto uuid primary key references wwb.konto(id) on delete cascade,
  punkte int[] not null default '{}', gesamt int not null default 0, xp int not null default 0,
  sichtbar boolean not null default true, seit timestamptz not null default now()
);
alter table wwb.wertung enable row level security;
revoke all on wwb.wertung from public, anon, authenticated;
create index if not exists wertung_gesamt on wwb.wertung (gesamt desc) where sichtbar;
create index if not exists wertung_xp on wwb.wertung (xp desc) where sichtbar;

-- Ganze Zahl aus dem Spielstand, begrenzt, Unsinn wird 0
create or replace function wwb.wertung_zahl(j jsonb, p_max int) returns int language sql immutable set search_path to 'pg_catalog', 'pg_temp' as $$
  select case when jsonb_typeof(j) = 'number' then greatest(0, least(p_max::numeric, floor((j #>> '{}')::numeric)))::int else 0 end $$;

-- Spielstand (base64url, Inhalt von standLink in ui.js) lesen. PUNKTMAX (levels.js) ist 5625 pro Level.
create or replace function wwb.wertung_lesen(p_konto uuid, p_stand text, p_zeit timestamptz) returns void language plpgsql set search_path to 'wwb', 'pg_temp' as $$
declare d jsonb; p int[]; begin
  if p_stand is null then return; end if;
  d := convert_from(decode(rpad(translate(p_stand, '-_', '+/'), ((length(p_stand) + 3) / 4) * 4, '='), 'base64'), 'utf8')::jsonb;
  if jsonb_typeof(d) <> 'object' then return; end if;
  select coalesce(array_agg(wwb.wertung_zahl(x, 5625) order by i), '{}') into p
    from jsonb_array_elements(case when jsonb_typeof(d->'p') = 'array' then d->'p' else '[]' end) with ordinality t(x, i) where i <= 40;
  insert into wertung as r (konto, punkte, gesamt, xp, seit)
    values (p_konto, p, (select coalesce(sum(x), 0) from unnest(p) x), wwb.wertung_zahl(d->'f'->1, 999999), coalesce(p_zeit, now()))
    on conflict (konto) do update set punkte = excluded.punkte, gesamt = excluded.gesamt, xp = excluded.xp,
      seit = case when (r.gesamt, r.xp) = (excluded.gesamt, excluded.xp) then r.seit else excluded.seit end;
exception when others then return; -- Ein kaputter Spielstand darf das Sichern nie verhindern
end $$;

create or replace function wwb.wertung_neu() returns trigger language plpgsql security definer set search_path to 'wwb', 'pg_temp' as $$
begin perform wwb.wertung_lesen(new.id, new.stand, new.stand_zeit); return null; end $$;
drop trigger if exists wertung_neu on wwb.konto;
create trigger wertung_neu after insert or update of stand on wwb.konto for each row execute function wwb.wertung_neu();
select count(wwb.wertung_lesen(id, stand, stand_zeit)) as nachgetragen from wwb.konto;

-- Die besten 50 und der eigene Platz. p_art: gesamt, level (p_level ab 0), stufe
create or replace function public.wwb_wertung(p_art text default 'gesamt', p_level int default 0, p_token text default null) returns jsonb
language sql stable security definer set search_path to 'wwb', 'pg_temp' as $$
  with ich as (select wwb.wer(p_token) as k),
  w as (select r.konto, k.name, r.xp, r.seit, r.sichtbar, case p_art when 'level' then coalesce(r.punkte[p_level + 1], 0) when 'stufe' then r.xp else r.gesamt end as wert
        from wertung r join konto k on k.id = r.konto where r.sichtbar or r.konto = (select k from ich)),
  l as (select *, row_number() over (order by wert desc, seit, konto) as platz from w where wert > 0 and sichtbar)
  select jsonb_build_object(
    'liste', coalesce((select jsonb_agg(jsonb_build_object('platz', platz, 'n', name, 'w', wert, 'x', xp, 'ich', konto = (select k from ich)) order by platz) from l where platz <= 50), '[]'),
    'ich', (select jsonb_build_object('n', w.name, 'w', w.wert, 'x', w.xp, 'platz', l.platz, 'sichtbar', w.sichtbar) from w left join l using (konto) where w.konto = (select k from ich)),
    'anzahl', (select count(*) from l)) $$;

-- Sich selbst ein- oder ausblenden
create or replace function public.wwb_wertung_zeigen(p_token text, p_an boolean) returns jsonb language plpgsql security definer set search_path to 'wwb', 'pg_temp' as $$
declare k uuid := wwb.wer(p_token); begin
  if k is null then return '{"fehler":"abgemeldet"}'; end if;
  insert into wertung (konto, sichtbar) values (k, coalesce(p_an, false)) on conflict (konto) do update set sichtbar = excluded.sichtbar; return '{"ok":true}'; end $$;

revoke all on function wwb.wertung_zahl(jsonb, int), wwb.wertung_lesen(uuid, text, timestamptz), wwb.wertung_neu(), public.wwb_wertung(text, int, text), public.wwb_wertung_zeigen(text, boolean) from public, anon, authenticated;
grant execute on function public.wwb_wertung(text, int, text), public.wwb_wertung_zeigen(text, boolean) to anon, authenticated;
