-- Panel del profe: profes y sus alumnos. Solo las funciones del servidor (clave secreta) leen y escriben.
-- Se puede correr muchas veces sin romper nada.
create table if not exists public.profes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  creado timestamptz not null default now()
);
create table if not exists public.alumnos_profe (
  id uuid primary key default gen_random_uuid(),
  profe_id uuid not null references public.profes (user_id) on delete cascade,
  nombre text not null,
  codigo text unique not null,
  alumno_id uuid references auth.users (id) on delete set null,
  rutina jsonb,
  rutina_actualizada timestamptz,
  vinculado timestamptz,
  creado timestamptz not null default now()
);
create index if not exists alumnos_profe_profe on public.alumnos_profe (profe_id);
alter table public.profes enable row level security;
alter table public.alumnos_profe enable row level security;
revoke all on public.profes, public.alumnos_profe from anon, authenticated;
grant select, insert, update, delete on public.profes, public.alumnos_profe to service_role;
grant select on public.respaldos to service_role;
