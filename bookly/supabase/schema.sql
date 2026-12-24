-- BOOKLY: Supabase sxemasi. SQL Editor'da avval shu faylni, keyin seed.sql ni ishga tushiring.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Kitobxon' check (char_length(full_name) between 1 and 80),
  email text not null,
  bio text not null default '' check (char_length(bio) <= 300),
  avatar_url text not null default '' check (char_length(avatar_url) <= 200000),
  reading_identity text not null default '',
  goal_books int not null default 12 check (goal_books between 1 and 365),
  goal_pages int not null default 20 check (goal_pages between 1 and 500),
  onboarding_done boolean not null default false,
  blocked boolean not null default false,
  hidden boolean not null default false,
  show_in_rating boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);
create table public.authors (
  id text primary key default gen_random_uuid()::text,
  name text not null, country text not null default '', bio text not null default '',
  created_at timestamptz not null default now()
);
create table public.categories (
  id text primary key default gen_random_uuid()::text,
  name text not null, description text not null default '', icon text not null default '📘',
  created_at timestamptz not null default now()
);
create table public.books (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  author_id text not null references public.authors(id) on delete restrict,
  category_id text not null references public.categories(id) on delete restrict,
  origin text not null default 'uz' check (origin in ('uz','world')),
  description text not null default '', translation text not null default '', publication text not null default '',
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  color text not null default '#702F3D', cover_url text not null default '',
  tags jsonb not null default '[]', featured boolean not null default false, popularity int not null default 0,
  created_at timestamptz not null default now()
);
create table public.user_interests (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table public.assessment_questions (
  id text primary key default gen_random_uuid()::text,
  text text not null, options jsonb not null check (jsonb_array_length(options) = 4),
  correct int not null check (correct between 0 and 3), explanation text not null default '', sort int not null default 0,
  created_at timestamptz not null default now()
);
create table public.reading_assessments (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score int not null, total int not null check (total > 0 and score between 0 and total),
  identity text not null, interests jsonb not null default '{}', recommendations jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create table public.assessment_answers (
  id text primary key default gen_random_uuid()::text,
  assessment_id text not null references public.reading_assessments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id text not null, selected int not null, is_correct boolean not null,
  created_at timestamptz not null default now()
);
create table public.user_books (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  status text check (status in ('reading','completed','planned')),
  favorite boolean not null default false,
  rating int check (rating between 1 and 5),
  note text not null default '' check (char_length(note) <= 2000),
  finished_at timestamptz, updated_at timestamptz not null default now(), created_at timestamptz not null default now(),
  unique (user_id, book_id)
);
create table public.reading_progress (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  pages int not null check (pages between 1 and 1000),
  log_date date not null default current_date,
  created_at timestamptz not null default now()
);
create table public.quizzes (
  id text primary key default gen_random_uuid()::text,
  title text not null, level text not null check (level in ('beginner','intermediate','advanced')),
  category text not null, time_limit int not null default 180 check (time_limit between 30 and 3600),
  created_at timestamptz not null default now()
);
create table public.questions (
  id text primary key default gen_random_uuid()::text,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  text text not null, options jsonb not null check (jsonb_array_length(options) = 4),
  correct int not null check (correct between 0 and 3), explanation text not null default '',
  created_at timestamptz not null default now()
);
create table public.quiz_results (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  score int not null, total int not null check (total > 0 and score between 0 and total),
  timed boolean not null default false, duration int not null default 0,
  created_at timestamptz not null default now()
);
create table public.reviews (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_name text not null,
  book_id text not null references public.books(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 800),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create table public.achievements (
  id text primary key default gen_random_uuid()::text,
  name text not null, description text not null default '', icon text not null default '🏅',
  metric text not null, target int not null check (target > 0),
  created_at timestamptz not null default now()
);
create table public.user_achievements (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);
create table public.announcements (
  id text primary key default gen_random_uuid()::text,
  title text not null, body text not null, published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.app_settings (
  id text primary key, data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------- Yordamchi funksiyalar ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from user_roles r join profiles p on p.id = r.user_id
                 where r.user_id = auth.uid() and r.role = 'admin' and not p.blocked);
$$;
create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and not blocked);
$$;

-- Yangi foydalanuvchi: profil va 'user' roli (rol hech qachon mijozdan olinmaydi).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, coalesce(nullif(left(new.raw_user_meta_data->>'full_name', 80), ''), 'Kitobxon'));
  insert into user_roles (user_id, role) values (new.id, 'user');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Oddiy foydalanuvchi himoyalangan ustunlarni o'zgartira olmaydi; testsiz onboarding yakunlanmaydi.
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() then
    new.blocked := old.blocked;
    new.hidden := old.hidden;
    new.email := old.email;
    new.created_at := old.created_at;
    if new.onboarding_done and not old.onboarding_done
       and not exists (select 1 from reading_assessments where user_id = new.id) then
      raise exception 'permission denied: avval boshlang''ich testni topshiring';
    end if;
  end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

-- Oylik reyting: faqat ommaviy ustunlarni qaytaradi.
create or replace function public.monthly_leaderboard()
returns table (user_id uuid, full_name text, avatar_url text, books int, pages int, correct int, points int)
language sql stable security definer set search_path = public as $$
  with cfg as (select data from app_settings where id = 'main'),
  m as (select date_trunc('month', now() at time zone 'Asia/Tashkent') as start),
  b as (select u.user_id, count(*)::int n from user_books u, m
        where u.status = 'completed' and u.finished_at at time zone 'Asia/Tashkent' >= m.start group by 1),
  p as (select r.user_id, sum(r.pages)::int n from reading_progress r, m where r.log_date >= m.start::date group by 1),
  best as (select q.user_id, q.quiz_id, max(q.score) s from quiz_results q, m
           where q.created_at at time zone 'Asia/Tashkent' >= m.start group by 1, 2),
  c as (select best.user_id, sum(s)::int n from best group by 1),
  t as (
    select pr.id, pr.full_name, pr.avatar_url,
      coalesce(b.n,0) books, coalesce(p.n,0) pages, coalesce(c.n,0) correct,
      (coalesce(b.n,0) * (cfg.data->>'points_book')::int
       + coalesce(c.n,0) * (cfg.data->>'points_quiz')::int
       + coalesce(p.n,0) / greatest((cfg.data->>'pages_per_point')::int, 1))::int points
    from profiles pr cross join cfg
    left join b on b.user_id = pr.id left join p on p.user_id = pr.id left join c on c.user_id = pr.id
    where not pr.blocked and not pr.hidden and pr.show_in_rating)
  select * from t where t.points > 0 and auth.uid() is not null order by t.points desc limit 100;
$$;
revoke execute on function public.monthly_leaderboard() from public, anon;
grant execute on function public.monthly_leaderboard() to authenticated;

-- ---------- Ruxsatlar va Row Level Security ----------
grant usage on schema public to anon, authenticated;
grant select on public.authors, public.categories, public.books, public.achievements,
  public.announcements, public.app_settings, public.reviews to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

do $$
declare t text;
begin
  foreach t in array array['profiles','user_roles','authors','categories','books','user_interests',
    'assessment_questions','reading_assessments','assessment_answers','user_books','reading_progress','quizzes',
    'questions','quiz_results','reviews','achievements','user_achievements','announcements','app_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  -- Hamma o'qiy oladigan kontent
  foreach t in array array['authors','categories','books','achievements','app_settings'] loop
    execute format('create policy public_read on public.%I for select using (true)', t);
  end loop;
  -- Faqat kirgan foydalanuvchilar
  foreach t in array array['assessment_questions','quizzes','questions'] loop
    execute format('create policy member_read on public.%I for select to authenticated using (true)', t);
  end loop;
  -- Shaxsiy ma'lumot: faqat egasi
  foreach t in array array['user_interests','reading_assessments','assessment_answers','user_books',
    'reading_progress','quiz_results','user_achievements'] loop
    execute format('create policy own_read on public.%I for select to authenticated using (user_id = auth.uid())', t);
    execute format('create policy own_insert on public.%I for insert to authenticated with check (user_id = auth.uid() and public.is_active())', t);
  end loop;
  foreach t in array array['user_interests','user_books'] loop
    execute format('create policy own_update on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_active())', t);
    execute format('create policy own_delete on public.%I for delete to authenticated using (user_id = auth.uid())', t);
  end loop;
end $$;

create policy own_read on public.profiles for select to authenticated using (id = auth.uid());
create policy own_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and public.is_active());
create policy own_read on public.user_roles for select to authenticated using (user_id = auth.uid());
create policy public_read on public.announcements for select using (published);
create policy approved_read on public.reviews for select using (status = 'approved' or user_id = auth.uid());
create policy own_insert on public.reviews for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and public.is_active()
    and user_name = (select p.full_name from public.profiles p where p.id = auth.uid()));
