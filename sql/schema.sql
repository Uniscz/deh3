create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique, name text, is_admin boolean default false,
  created_at timestamp with time zone default now()
);
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own profile upsert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(), title text not null,
  slug text unique not null, summary text, cover_url text, is_active boolean default true,
  created_at timestamp with time zone default now()
);
alter table public.courses enable row level security;
create policy "courses readable" on public.courses for select using (true);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null, idx int not null default 1
);
alter table public.modules enable row level security;
create policy "modules readable" on public.modules for select using (true);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null, idx int not null default 1,
  video_provider text check (video_provider in ('youtube','vimeo','file')) default 'youtube',
  video_url text, duration_sec int, downloadable_pdf_url text
);
alter table public.lessons enable row level security;

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status text not null check (status in ('pending','active','refunded')) default 'pending',
  source text check (source in ('manual','purchase')) default 'purchase',
  created_at timestamp with time zone default now(),
  unique (user_id, course_id)
);
alter table public.enrollments enable row level security;
create policy "own enrollments read" on public.enrollments for select using (user_id = auth.uid());

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  asaas_payment_id text unique, status text not null check (status in ('pending','paid','refunded','canceled')) default 'pending',
  amount_cents int, external_reference text, created_at timestamp with time zone default now()
);
alter table public.purchases enable row level security;
create policy "own purchases read" on public.purchases for select using (user_id = auth.uid());

create view if not exists public.lesson_with_course as
select l.*, m.course_id from public.lessons l join public.modules m on m.id = l.module_id;

create policy "lessons readable only if enrolled" on public.lessons
for select using (
  exists (select 1 from public.lesson_with_course lwc
          join public.enrollments e on e.course_id = lwc.course_id
          where lwc.id = lessons.id and e.user_id = auth.uid() and e.status='active')
);
create policy "modules readable only if enrolled" on public.modules
for select using (
  exists (select 1 from public.enrollments e where e.course_id = modules.course_id and e.user_id = auth.uid() and e.status='active')
);

insert into public.courses (title, slug, summary)
values ('Domine vídeos realistas com IA','domine-ia','Do zero ao avançado: deepfake, voz clonada e vídeo cinematográfico.')
on conflict (slug) do nothing;

with c as (select id from public.courses where slug='domine-ia' limit 1)
insert into public.modules (course_id, title, idx)
select id, 'Introdução e visão geral', 1 from c on conflict do nothing;

with m as (select m.id from public.modules m join public.courses c on c.id=m.course_id where c.slug='domine-ia' and m.idx=1 limit 1)
insert into public.lessons (module_id, title, idx, video_provider, video_url)
select id, 'Boas-vindas e o fluxo completo', 1, 'youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' from m
on conflict do nothing;
