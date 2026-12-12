create table public.news (
  slug text primary key,
  title text not null check (char_length(title) between 1 and 80),
  text text not null check (char_length(text) between 1 and 2000),
  from_date date not null,
  until_date date not null check (until_date >= from_date),
  created_at timestamptz not null default now()
);

alter table public.news enable row level security;

create policy "news are public" on public.news
  for select to anon, authenticated using (true);

create policy "staff add news" on public.news
  for insert to authenticated with check (true);

create policy "staff edit news" on public.news
  for update to authenticated using (true) with check (true);

create policy "staff remove news" on public.news
  for delete to authenticated using (true);

grant select on public.news to anon, authenticated;

grant insert, update, delete on public.news to authenticated;
