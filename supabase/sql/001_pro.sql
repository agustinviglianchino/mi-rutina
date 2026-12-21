-- PLENA FIT Pro: suscripciones y respaldo de datos por usuario.
-- Se puede correr muchas veces sin romper nada.
create table if not exists public.suscripciones (
  user_id uuid primary key references auth.users (id) on delete cascade,
  estado text not null default 'pendiente',          -- pendiente | activo | pausado | cancelado
  mp_preapproval_id text,
  mp_email text,
  actualizado timestamptz not null default now()
);
alter table public.suscripciones enable row level security;
drop policy if exists "ver la propia" on public.suscripciones;
create policy "ver la propia" on public.suscripciones for select to authenticated using (auth.uid() = user_id);
-- Solo las funciones del servidor (con la clave secreta) escriben acá.

create table if not exists public.respaldos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  datos jsonb not null,
  actualizado timestamptz not null default now()
);
alter table public.respaldos enable row level security;
drop policy if exists "leer el propio" on public.respaldos;
drop policy if exists "crear el propio" on public.respaldos;
drop policy if exists "cambiar el propio" on public.respaldos;
create policy "leer el propio" on public.respaldos for select to authenticated using (auth.uid() = user_id);
create policy "crear el propio" on public.respaldos for insert to authenticated with check (auth.uid() = user_id);
create policy "cambiar el propio" on public.respaldos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select on public.suscripciones to authenticated;
grant select, insert, update on public.respaldos to authenticated;
revoke all on public.suscripciones from anon;
revoke all on public.respaldos from anon;
