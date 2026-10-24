-- Incubator.in read model.
-- Notion is the system of record for directory and CRM data. These tables hold a rebuildable
-- public projection (published + consented records only) plus sync bookkeeping.

-- Public projection ---------------------------------------------------------

create table public.taxonomy_nodes (
  notion_page_id text primary key,
  stable_key     text not null unique,
  name           text not null,
  facet          text not null,
  level          int  not null default 1,
  parent_key     text,
  slug           text not null,
  sort_order     int,
  active         boolean not null default true,
  synced_at      timestamptz not null default now()
);
create index taxonomy_nodes_facet_idx on public.taxonomy_nodes (facet, sort_order);

create table public.organizations (
  notion_page_id     text primary key,
  org_number         int,
  slug               text not null unique,
  name               text not null,
  aliases            text[] not null default '{}',
  types              text[] not null default '{}',
  description        text,
  website            text,
  logo_url           text,
  sector_keys        text[] not null default '{}',
  city               text,
  state              text,
  country            text,
  operating_regions  text,
  public_contact_url text,
  verified           boolean not null default false,
  last_verified      date,
  source_updated_at  timestamptz not null,
  content_hash       text not null,
  synced_at          timestamptz not null default now(),
  search             tsvector
);
create index organizations_search_idx on public.organizations using gin (search);
create index organizations_types_idx on public.organizations using gin (types);
create index organizations_sectors_idx on public.organizations using gin (sector_keys);
create index organizations_state_idx on public.organizations (state);

create function public.organizations_search_refresh() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.search :=
    setweight(to_tsvector('simple', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(array_to_string(new.aliases, ' '), '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(new.city, '') || ' ' || coalesce(new.state, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(new.description, '')), 'C');
  return new;
end $$;

create trigger organizations_search_refresh
before insert or update on public.organizations
for each row execute function public.organizations_search_refresh();

-- Sync bookkeeping (service role only) --------------------------------------

create table public.sync_state (
  entity     text primary key,
  cursor     timestamptz,
  updated_at timestamptz not null default now()
);

create table public.sync_runs (
  id          bigint generated always as identity primary key,
  entity      text not null,
  mode        text not null check (mode in ('incremental', 'full')),
  status      text not null check (status in ('running', 'succeeded', 'failed')),
  fetched     int not null default 0,
  upserted    int not null default 0,
  removed     int not null default 0,
  errors      int not null default 0,
  message     text,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index sync_runs_recent_idx on public.sync_runs (entity, started_at desc);

create table public.sync_errors (
  id             bigint generated always as identity primary key,
  run_id         bigint not null references public.sync_runs (id) on delete cascade,
  notion_page_id text,
  message        text not null,
  created_at     timestamptz not null default now(),
  resolved_at    timestamptz
);
create index sync_errors_open_idx on public.sync_errors (created_at desc) where resolved_at is null;

-- Row-level security --------------------------------------------------------
-- Visitors may read the public projection and nothing else. Writes happen only through the
-- service role used by the sync worker (which bypasses RLS).

alter table public.taxonomy_nodes enable row level security;
alter table public.organizations  enable row level security;
alter table public.sync_state     enable row level security;
alter table public.sync_runs      enable row level security;
alter table public.sync_errors    enable row level security;

create policy taxonomy_public_read on public.taxonomy_nodes
  for select to anon, authenticated using (active);

create policy organizations_public_read on public.organizations
  for select to anon, authenticated using (true);

revoke insert, update, delete, truncate on public.taxonomy_nodes, public.organizations from anon, authenticated;
revoke all on public.sync_state, public.sync_runs, public.sync_errors from anon, authenticated;
