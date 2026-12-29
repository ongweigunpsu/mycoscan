-- ============================================================
-- MycoScan — visitor analytics
-- Run once in the Supabase SQL Editor. Safe to re-run.
--
-- What is stored: one row per counted visit, with the country and
-- region that Vercel's edge derives from the IP.
--
-- What is NOT stored: the IP address itself, any cookie, any identifier
-- that persists across sessions, and no city. Country and region are
-- derived at the edge and the raw address never reaches this table.
-- That keeps the figures reportable without turning the site into a
-- tracker, and keeps the privacy policy short and true.
-- ============================================================

create table if not exists public.page_views (
  id            bigserial primary key,
  created_at    timestamptz not null default now(),
  path          text not null,
  country       text,              -- ISO 3166-1 alpha-2, e.g. 'US'
  region         text,             -- ISO 3166-2 subdivision, e.g. 'PA'
  referrer_host text,              -- host only, never the full URL
  is_new_session boolean not null default true
);

create index if not exists page_views_created_idx on public.page_views (created_at desc);
create index if not exists page_views_country_idx on public.page_views (country);

-- ------------------------------------------------------------
-- Row level security
-- ------------------------------------------------------------
-- Anyone may insert a visit (that is the point), but nobody may read
-- the raw rows. Reading happens only through the aggregate views below,
-- so a single visit can never be singled out through the public API.
alter table public.page_views enable row level security;

drop policy if exists "anyone can record a visit" on public.page_views;
create policy "anyone can record a visit"
  on public.page_views for insert to anon, authenticated
  with check (true);

-- No select policy: raw rows are unreadable through PostgREST.

-- ------------------------------------------------------------
-- Aggregate views, readable by anyone
-- ------------------------------------------------------------
create or replace view public.stats_totals as
select
  count(*)                                        as total_views,
  count(*) filter (where is_new_session)           as total_sessions,
  count(distinct country)                          as countries,
  min(created_at)                                  as first_view,
  max(created_at)                                  as last_view
from public.page_views;

create or replace view public.stats_by_country as
select
  coalesce(country, 'ZZ')                          as country,
  count(*)                                         as views,
  count(*) filter (where is_new_session)           as sessions,
  max(created_at)                                  as last_view
from public.page_views
group by 1
order by views desc;

create or replace view public.stats_by_day as
select
  (created_at at time zone 'UTC')::date            as day,
  count(*)                                         as views,
  count(*) filter (where is_new_session)           as sessions
from public.page_views
group by 1
order by 1;

create or replace view public.stats_by_path as
select
  path,
  count(*)                                         as views
from public.page_views
group by 1
order by views desc;

grant select on public.stats_totals, public.stats_by_country,
                public.stats_by_day, public.stats_by_path
  to anon, authenticated;

comment on view public.stats_by_country is
  'Aggregate visit counts per country. Minimum unit of disclosure is a country, so no individual visit is identifiable.';
