-- 0017_culture_articles.sql
-- Culture articles are long Arabic text essays stored in the DB.
-- The body is Arabic-only (the original language); the title and
-- excerpt are trilingual so the cards render in the user's UI language.
-- source_url points at the original LinkedIn post for attribution.

create table public.culture_articles (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title        jsonb not null,       -- { en, ar, zh }
  excerpt      jsonb not null,       -- { en, ar, zh }
  body         jsonb not null,       -- { ar: '...full text...' } — Arabic only
  author       text not null,
  source_url   text,
  published_at date not null,
  topics       text[] not null default '{}',
  created_at   timestamptz not null default now()
);

create index culture_articles_published_idx
  on public.culture_articles (published_at desc);
create index culture_articles_topics_idx
  on public.culture_articles using gin (topics);

alter table public.culture_articles enable row level security;

create policy culture_articles_read
  on public.culture_articles for select using (true);

create policy culture_articles_write
  on public.culture_articles for all
  using (public.current_role() in ('instructor','admin'))
  with check (public.current_role() in ('instructor','admin'));