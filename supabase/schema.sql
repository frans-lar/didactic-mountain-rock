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

-- Gårdens potatissorter ----------------------------------------------------
-- Katalogen man väljer ur när något ska planteras. Namn och färg hör till
-- sorten, så King Edward ser likadan ut på alla åkrar.
create table if not exists variety_types (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  color    text not null default '#4f6b3a',
  note     text not null default '',
  position integer not null default 0
);

-- Planteringar -------------------------------------------------------------
-- En sort ur katalogen som står på en viss åker. Rutorna i fields.cells pekar
-- på den här radens id, så samma sort kan stå på flera åkrar med olika datum.
create table if not exists varieties (
  id         uuid primary key default gen_random_uuid(),
  field_id   uuid not null references fields (id) on delete cascade,
  type_id    uuid references variety_types (id) on delete cascade,
  planted_on date,
  note       text not null default ''
);

create index if not exists varieties_field_id_idx on varieties (field_id);

-- Uppgradering från tiden då sorten låg direkt på planteringen -------------
-- "create table if not exists" ovan rör inte en tabell som redan finns, så
-- kolumnen läggs till här och de gamla sorterna flyttas upp i katalogen.
alter table varieties add column if not exists type_id uuid references variety_types (id) on delete cascade;

do $$
declare
  gammal record;
  sort_id uuid;
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'varieties' and column_name = 'name'
  ) then
    for gammal in execute
      'select name, min(color) as color from varieties where type_id is null group by name'
    loop
      select id into sort_id from variety_types where lower(name) = lower(gammal.name) limit 1;
      if sort_id is null then
        insert into variety_types (name, color) values (gammal.name, gammal.color)
        returning id into sort_id;
      end if;
      execute 'update varieties set type_id = $1 where type_id is null and name = $2'
        using sort_id, gammal.name;
    end loop;

    execute 'alter table varieties drop column name';
    execute 'alter table varieties drop column color';
  end if;
end
$$;

-- Indexet skapas först här: på en äldre databas finns kolumnen inte förrän
-- uppgraderingen ovan har lagt till den.
create index if not exists varieties_type_id_idx on varieties (type_id);

-- Åtkomst ------------------------------------------------------------------
-- Kör om den här filen om du tidigare satt upp databasen utan inloggning:
-- policyerna nedan ersätter de gamla och stänger ute rollen "anon".
alter table families       enable row level security;
alter table variety_types  enable row level security;
alter table settings       enable row level security;
alter table week_overrides enable row level security;
alter table fields         enable row level security;
alter table varieties      enable row level security;

drop policy if exists open_access on families;
drop policy if exists open_access on settings;
drop policy if exists open_access on week_overrides;
drop policy if exists open_access on fields;
drop policy if exists open_access on variety_types;
drop policy if exists open_access on varieties;

create policy open_access on families
  for all to authenticated using (true) with check (true);
create policy open_access on settings
  for all to authenticated using (true) with check (true);
create policy open_access on week_overrides
  for all to authenticated using (true) with check (true);
create policy open_access on fields
  for all to authenticated using (true) with check (true);
create policy open_access on variety_types
  for all to authenticated using (true) with check (true);
create policy open_access on varieties
  for all to authenticated using (true) with check (true);

-- Pulsslag -----------------------------------------------------------------
-- Supabase pausar gratisprojekt som ligger stilla en vecka. Ett schemalagt
-- jobb hos GitHub läser den här raden varje dag, vilket räknas som aktivitet.
-- Tabellen innehåller bara en tidsstämpel, så den är ofarlig att läsa utan
-- inloggning — och just det måste den vara, eftersom jobbet inte loggar in.
create table if not exists heartbeat (
  id     smallint primary key default 1,
  senast timestamptz not null default now(),
  constraint heartbeat_en_enda_rad check (id = 1)
);

insert into heartbeat (id) values (1) on conflict (id) do nothing;

alter table heartbeat enable row level security;

drop policy if exists las_fritt on heartbeat;
create policy las_fritt on heartbeat for select to anon, authenticated using (true);

grant select on heartbeat to anon, authenticated;

-- Rättigheter på tabellnivå -----------------------------------------------
-- Radskyddet ovan räcker inte av sig självt: Postgres kräver att rollen först
-- har rätt att röra tabellen överhuvudtaget. Utan det nekas även den som
-- loggat in, med "permission denied for table".
grant select, insert, update, delete on
  families, settings, week_overrides, fields, variety_types, varieties
  to authenticated;

-- Den som inte loggat in ska inte komma åt tabellerna alls. Vissa projekt
-- delar ut rättigheter automatiskt till anon, så de tas bort uttryckligen —
-- då bestämmer den här filen åtkomsten, oavsett projektets förinställningar.
revoke all on
  families, settings, week_overrides, fields, variety_types, varieties
  from anon;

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
  alter publication supabase_realtime add table variety_types;
exception when duplicate_object then null; when undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table varieties;
exception when duplicate_object then null; when undefined_object then null; end $$;
