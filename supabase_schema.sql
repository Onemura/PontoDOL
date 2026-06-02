-- ============================================================
--  PontoDOL — Schema Supabase
--  Execute este arquivo no SQL Editor do Supabase
-- ============================================================

-- Tabela de perfis (vinculada a auth.users)
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Usuário vê seu próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuário atualiza seu próprio perfil"
  on public.profiles for update
  using (auth.uid() = id);

-- Tabela de doações
create table if not exists public.donations (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  beneficiary_type text not null,
  amount           numeric(10,2) not null default 0,
  description      text,
  status           text not null default 'completed',
  created_at       timestamptz default now()
);

alter table public.donations enable row level security;

create policy "Usuário vê suas próprias doações"
  on public.donations for select
  using (auth.uid() = user_id);

create policy "Usuário insere suas próprias doações"
  on public.donations for insert
  with check (auth.uid() = user_id);

create policy "Usuário atualiza suas próprias doações"
  on public.donations for update
  using (auth.uid() = user_id);

create policy "Usuário exclui suas próprias doações"
  on public.donations for delete
  using (auth.uid() = user_id);

-- Trigger para criar profile automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
