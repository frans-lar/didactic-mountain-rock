-- Västergården — databasschema
--
-- Klistra in hela den här filen i Supabase SQL Editor och kör den.
-- Den går att köra om: allt skapas bara om det inte redan finns.
--
-- Om säkerheten: sidan kräver inloggning. Bara rollen "authenticated" får
-- läsa och skriva, alltså den som loggat in med gårdens konto. Rollen "anon"
-- (den som sidans publika nyckel ensam ger) kommer inte åt någonting, så
-- länken i sig avslöjar varken schemat eller åkrarna.

-- Familjerna som delar på hönsansvaret -------------------------------------
create table if not exists families (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  color    text not null default '#4f6b3a',
  position integer not null default 0
);

-- Ankaret som turordningen räknas ut från (en enda rad, id = 'main') -------
create table if not exists settings (
  id          text primary key default 'main',
  anchor_year integer not null,
  anchor_week integer not null check (anchor_week between 1 and 53)
);

-- Veckor där någon valt en annan ansvarig än turordningen ger --------------
-- family_id = null betyder det uttryckliga valet "ingen ansvarig".
create table if not exists week_overrides (
  year      integer not null,
  week      integer not null check (week between 1 and 53),
  family_id uuid references families (id) on delete cascade,
  primary key (year, week)
);

-- Åkrarna ------------------------------------------------------------------
-- cells är en matris med "rows" rader och "cols" rutor per rad, där varje
-- ruta är id:t på sorten som står där eller null för tom ruta. Matrisen lagras
-- alltid ovriden: en rad är en odlingsrad oavsett hur åkern ritas ut.
-- rotation är bara hur kartan vrids på skärmen, i grader medurs.
create table if not exists fields (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  rows     integer not null default 6 check (rows between 1 and 40),
  cols     integer not null default 10 check (cols between 1 and 40),
  cells    jsonb not null default '[]'::jsonb,
  rotation integer not null default 0 check (rotation in (0, 90, 180, 270)),
  position integer not null default 0
);

-- Lägger till vridningen på en databas som sattes upp innan den fanns.
-- "create table if not exists" ovan rör inte en tabell som redan finns.
alter table fields
  add column if not exists rotation integer not null default 0;

do $$ begin
  alter table fields add constraint fields_rotation_check check (rotation in (0, 90, 180, 270));
exception when duplicate_object then null; end $$;

-- Potatissorterna på åkrarna ----------------------------------------------
create table if not exists varieties (
  id         uuid primary key default gen_random_uuid(),
  field_id   uuid not null references fields (id) on delete cascade,
  name       text not null,
  planted_on date,
  color      text not null default '#4f6b3a',
  note       text not null default ''
);

create index if not exists varieties_field_id_idx on varieties (field_id);

-- Åtkomst ------------------------------------------------------------------
-- Kör om den här filen om du tidigare satt upp databasen utan inloggning:
-- policyerna nedan ersätter de gamla och stänger ute rollen "anon".
alter table families       enable row level security;
alter table settings       enable row level security;
alter table week_overrides enable row level security;
alter table fields         enable row level security;
alter table varieties      enable row level security;

drop policy if exists open_access on families;
drop policy if exists open_access on settings;
drop policy if exists open_access on week_overrides;
drop policy if exists open_access on fields;
drop policy if exists open_access on varieties;

create policy open_access on families
  for all to authenticated using (true) with check (true);
create policy open_access on settings
  for all to authenticated using (true) with check (true);
create policy open_access on week_overrides
  for all to authenticated using (true) with check (true);
create policy open_access on fields
  for all to authenticated using (true) with check (true);
create policy open_access on varieties
  for all to authenticated using (true) with check (true);

-- Ändringar ska synas direkt hos de andra familjerna -----------------------
-- Varje tabell läggs till för sig, så att en tabell som redan är med inte
-- hindrar de övriga när filen körs om.
do $$ begin
  alter publication supabase_realtime add table families;
exception when duplicate_object then null; when undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table settings;
exception when duplicate_object then null; when undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table week_overrides;
exception when duplicate_object then null; when undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table fields;
exception when duplicate_object then null; when undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table varieties;
exception when duplicate_object then null; when undefined_object then null; end $$;
