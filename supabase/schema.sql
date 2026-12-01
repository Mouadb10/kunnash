-- Kunnash (الكنّاش) – cloud sync schema for Supabase.
-- Lives in the SAME Supabase project as Your Love and Miqat, so one Google account = same data in all apps.
-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- Every person, debt and setting is one row; each user only ever sees their own rows.

create table if not exists public.kunnash_records (
  id          text        not null,
  user_id     uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  type        text        not null check (type in ('debt','person','setting')),
  data        jsonb       not null,
  updated_at  bigint      not null,              -- client clock (ms), used for last-write-wins
  deleted     boolean     not null default false,
  server_ts   timestamptz not null default now(), -- set by the server, used to pull changes
  primary key (user_id, id)
);

create index if not exists kunnash_records_user_server_ts on public.kunnash_records (user_id, server_ts);

create or replace function public.kunnash_records_touch_fn() returns trigger
language plpgsql as $$
begin
  new.server_ts := clock_timestamp();
  return new;
end $$;

drop trigger if exists kunnash_records_touch on public.kunnash_records;
create trigger kunnash_records_touch before insert or update on public.kunnash_records
for each row execute function public.kunnash_records_touch_fn();

alter table public.kunnash_records enable row level security;
grant select, insert, update, delete on public.kunnash_records to authenticated; -- newer Supabase projects don't grant this automatically

drop policy if exists "own rows select" on public.kunnash_records;
drop policy if exists "own rows insert" on public.kunnash_records;
drop policy if exists "own rows update" on public.kunnash_records;
drop policy if exists "own rows delete" on public.kunnash_records;
create policy "own rows select" on public.kunnash_records for select using (auth.uid() = user_id);
create policy "own rows insert" on public.kunnash_records for insert with check (auth.uid() = user_id);
create policy "own rows update" on public.kunnash_records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows delete" on public.kunnash_records for delete using (auth.uid() = user_id);

-- Receipt photos: private bucket, each user can only touch files under their own folder (<user_id>/...)
insert into storage.buckets (id, name, public) values ('kunnash_receipts', 'kunnash_receipts', false)
on conflict (id) do nothing;

drop policy if exists "kunnash receipts own read" on storage.objects;
drop policy if exists "kunnash receipts own write" on storage.objects;
drop policy if exists "kunnash receipts own update" on storage.objects;
drop policy if exists "kunnash receipts own delete" on storage.objects;
create policy "kunnash receipts own read" on storage.objects for select
  using (bucket_id = 'kunnash_receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kunnash receipts own write" on storage.objects for insert
  with check (bucket_id = 'kunnash_receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kunnash receipts own update" on storage.objects for update
  using (bucket_id = 'kunnash_receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kunnash receipts own delete" on storage.objects for delete
  using (bucket_id = 'kunnash_receipts' and (storage.foldername(name))[1] = auth.uid()::text);
