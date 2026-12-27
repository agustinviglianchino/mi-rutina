-- Rutinas que un profe le manda a un alumno con un link (plenafit.com.ar/app/r?c=CODIGO).
-- Se puede correr muchas veces sin romper nada. Solo la función "rutina" (clave secreta) lee y escribe.
create table if not exists public.rutinas_compartidas (
  codigo text primary key,
  plan jsonb not null,
  profe text,
  creada timestamptz not null default now(),
  vistas integer not null default 0
);
alter table public.rutinas_compartidas enable row level security;
revoke all on public.rutinas_compartidas from anon, authenticated;
grant select, insert, update on public.rutinas_compartidas to service_role;
