-- NMD'26 registrations. Apply with: psql "$DATABASE_URL_UNPOOLED" -f db/schema.sql
-- Safe to run again: every statement checks whether its object already exists.

create table if not exists teams (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  team_name   text not null check (length(team_name) between 1 and 60),
  events      text[] not null check (cardinality(events) >= 1),
  payment_id  text not null check (length(payment_id) between 1 and 40),
  receipt_key text not null unique
);

-- one team per name and per payment, ignoring case
create unique index if not exists teams_name_unique on teams (lower(team_name));
create unique index if not exists teams_payment_unique on teams (lower(payment_id));

create table if not exists members (
  id          uuid primary key default gen_random_uuid(),
  team_id     uuid not null references teams (id) on delete cascade,
  position    smallint not null check (position between 1 and 3),
  name        text not null check (length(name) between 1 and 80),
  phone       text not null check (phone ~ '^[0-9]{10,15}$'), -- digits only
  email       text not null check (length(email) between 3 and 120),
  college     text not null check (length(college) between 1 and 150),
  department  text not null check (length(department) between 1 and 80),
  year        text not null,
  id_card_key text not null unique,
  unique (team_id, position)
);

-- a student can be in only one team: same email (ignoring case) or same phone (last 10 digits)
create unique index if not exists members_email_unique on members (lower(email));
create unique index if not exists members_phone_unique on members (right(phone, 10));
create index if not exists members_team on members (team_id);

-- request counts per client for rate limits (wrong admin passwords, uploads, registrations).
-- client is a keyed hash of the IP address, never the address itself; rows older than a day are removed as new ones arrive.
create table if not exists rate_hits (
  bucket text not null,
  client text not null,
  at     timestamptz not null default now()
);
create index if not exists rate_hits_lookup on rate_hits (bucket, client, at);
create index if not exists rate_hits_age on rate_hits (at);

-- organiser workflow: payment check and event-day arrival
alter table teams add column if not exists payment_status text not null default 'pending'
  check (payment_status in ('pending', 'verified', 'rejected'));
alter table teams add column if not exists checked_in_at timestamptz;
alter table teams add column if not exists updated_at timestamptz;

-- each event's own record of a team on the day: present at the event's venue, its score and its place.
-- only teams checked in at the gate can have one (the API checks that); a place is held by one team per event
create table if not exists event_entries (
  team_id    uuid not null references teams (id) on delete cascade,
  event_id   text not null,
  present_at timestamptz,
  score      numeric(7, 2) check (score between -99999 and 99999),
  place      smallint check (place between 1 and 3),
  updated_at timestamptz not null default now(),
  primary key (team_id, event_id)
);
create unique index if not exists event_entries_place_unique on event_entries (event_id, place) where place is not null;

-- each member gives their own college (members of one team may come from different colleges).
-- databases made before this kept one college per team: copy it to every member, then drop it from teams
alter table members add column if not exists college text check (length(college) between 1 and 150);
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = current_schema() and table_name = 'teams' and column_name = 'college') then
    update members m set college = t.college from teams t where t.id = m.team_id and m.college is null;
    alter table teams drop column college;
  end if;
end $$;
alter table members alter column college set not null;
