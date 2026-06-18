-- Tabla contadores (medidores: agua, luz, CO2, etc.)
create table counters (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  unit text not null default '',
  zone_id uuid references zones(id) on delete cascade,
  order_index integer not null default 0,
  active boolean not null default true,
  notes text,
  created_at timestamptz default now()
);

-- Tabla lecturas de contadores
create table counter_readings (
  id uuid primary key default uuid_generate_v4(),
  round_id uuid references rounds(id) on delete cascade,
  counter_id uuid references counters(id) on delete set null,
  value numeric(12,0) not null,
  recorded_at timestamptz default now()
);

-- Índices
create index counter_readings_round_id_idx on counter_readings(round_id);
create index counter_readings_counter_id_idx on counter_readings(counter_id);
create index counters_zone_id_idx on counters(zone_id);
create index counters_active_idx on counters(active) where active = true;

-- RLS
alter table counters enable row level security;
alter table counter_readings enable row level security;

create policy "counters_read" on counters
  for select using (auth.role() = 'authenticated');
create policy "counters_write" on counters
  for all using (is_admin()) with check (is_admin());

create policy "counter_readings_own" on counter_readings
  for all
  using (exists (select 1 from rounds where id = round_id and operator_id = auth.uid()))
  with check (exists (select 1 from rounds where id = round_id and operator_id = auth.uid()));
create policy "counter_readings_admin_read" on counter_readings
  for select using (is_admin());

-- Admin puede borrar rondas (cascade borra readings + counter_readings)
create policy "rounds_admin_delete" on rounds
  for delete using (is_admin());
