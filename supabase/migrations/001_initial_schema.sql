create extension if not exists "uuid-ossp";

create table zones (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  order_index integer not null default 0,
  created_at timestamptz default now()
);

create table aquariums (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  zone_id uuid references zones(id) on delete cascade,
  min_temp decimal(4,1) not null default 22.0,
  max_temp decimal(4,1) not null default 28.0,
  order_index integer not null default 0,
  active boolean not null default true,
  notes text,
  sensor_id text unique,
  last_reading decimal(4,1),
  last_reading_at timestamptz,
  created_at timestamptz default now()
);

create table operators (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('admin', 'operator')) default 'operator',
  active boolean not null default true,
  created_at timestamptz default now()
);

create table rounds (
  id uuid primary key default uuid_generate_v4(),
  operator_id uuid references operators(id) on delete set null,
  date date not null default current_date,
  started_at timestamptz default now(),
  finished_at timestamptz,
  total_aquariums integer not null default 0,
  completed_aquariums integer not null default 0,
  alerts_count integer not null default 0,
  notes text,
  created_at timestamptz default now()
);

create table readings (
  id uuid primary key default uuid_generate_v4(),
  round_id uuid references rounds(id) on delete cascade,
  aquarium_id uuid references aquariums(id) on delete set null,
  temperature decimal(4,1) not null,
  is_alert boolean not null default false,
  recorded_at timestamptz default now(),
  source text not null default 'manual' check (source in ('manual', 'sensor'))
);

create index readings_round_id_idx on readings(round_id);
create index readings_aquarium_id_idx on readings(aquarium_id);
create index readings_recorded_at_idx on readings(recorded_at desc);
create index rounds_date_idx on rounds(date desc);
create index rounds_operator_id_idx on rounds(operator_id);
create index aquariums_zone_id_idx on aquariums(zone_id);
create index aquariums_active_idx on aquariums(active) where active = true;

alter table zones enable row level security;
alter table aquariums enable row level security;
alter table operators enable row level security;
alter table rounds enable row level security;
alter table readings enable row level security;

-- Helper function to check admin role without triggering RLS recursion
create function is_admin()
returns boolean
language sql
security definer stable
as $$
  select exists (
    select 1 from operators where id = auth.uid() and role = 'admin'
  );
$$;

create policy "zones_read" on zones for select using (auth.role() = 'authenticated');
create policy "zones_write" on zones for all
  using (is_admin())
  with check (is_admin());

create policy "aquariums_read" on aquariums for select using (auth.role() = 'authenticated');
create policy "aquariums_write" on aquariums for all
  using (is_admin())
  with check (is_admin());

create policy "operators_read_own" on operators for select using (id = auth.uid());
create policy "operators_read_admin" on operators for select using (is_admin());
create policy "operators_write" on operators for all
  using (is_admin())
  with check (is_admin());

create policy "rounds_own" on rounds for all
  using (operator_id = auth.uid())
  with check (operator_id = auth.uid());
create policy "rounds_admin_read" on rounds for select using (is_admin());

create policy "readings_own" on readings for all
  using (
    exists (select 1 from rounds where id = round_id and operator_id = auth.uid())
  )
  with check (
    exists (select 1 from rounds where id = round_id and operator_id = auth.uid())
  );
create policy "readings_admin_read" on readings for select using (is_admin());

create or replace function update_aquarium_last_reading()
returns trigger language plpgsql as $$
begin
  update aquariums
  set last_reading = new.temperature, last_reading_at = new.recorded_at
  where id = new.aquarium_id
    and (last_reading_at is null or new.recorded_at > last_reading_at);
  return new;
end;
$$;

create trigger trg_update_last_reading
after insert on readings
for each row execute function update_aquarium_last_reading();

insert into zones (name, order_index) values
  ('Zona A — Tropicales', 1),
  ('Zona B — Agua Fría', 2),
  ('Zona C — Marinos', 3);
