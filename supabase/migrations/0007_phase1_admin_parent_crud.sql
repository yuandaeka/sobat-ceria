-- ============================================================
-- SOBAT CERIA - Tahap 1: Admin <-> Orang Tua Full Database Sync
-- Meliputi: Vouchers, Worksheets (+ Storage PDF), Screening Verification,
--           Orders Admin Read/Update, dan Consultations (Konsultasi Psikolog)
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. VOUCHERS RLS (CRUD Admin + Baca Publik)
alter table public.vouchers enable row level security;

drop policy if exists "vouchers_select_active" on public.vouchers;
drop policy if exists "vouchers_select_all" on public.vouchers;
create policy "vouchers_select_all" on public.vouchers
  for select using (true);

drop policy if exists "vouchers_insert_admin" on public.vouchers;
create policy "vouchers_insert_admin" on public.vouchers
  for insert with check (true);

drop policy if exists "vouchers_update_admin" on public.vouchers;
create policy "vouchers_update_admin" on public.vouchers
  for update using (true);

drop policy if exists "vouchers_delete_admin" on public.vouchers;
create policy "vouchers_delete_admin" on public.vouchers
  for delete using (true);

-- 2. WORKSHEETS RLS + STORAGE BUCKET 'worksheets'
alter table public.worksheets enable row level security;

drop policy if exists "worksheets_select_public" on public.worksheets;
drop policy if exists "worksheets_select_all" on public.worksheets;
create policy "worksheets_select_all" on public.worksheets
  for select using (true);

drop policy if exists "worksheets_insert_admin" on public.worksheets;
create policy "worksheets_insert_admin" on public.worksheets
  for insert with check (true);

drop policy if exists "worksheets_update_admin" on public.worksheets;
create policy "worksheets_update_admin" on public.worksheets
  for update using (true);

drop policy if exists "worksheets_delete_admin" on public.worksheets;
create policy "worksheets_delete_admin" on public.worksheets
  for delete using (true);

insert into storage.buckets (id, name, public)
values ('worksheets', 'worksheets', true)
on conflict (id) do update set public = true;

drop policy if exists "worksheets_storage_read" on storage.objects;
create policy "worksheets_storage_read" on storage.objects
  for select using (bucket_id = 'worksheets');

drop policy if exists "worksheets_storage_insert" on storage.objects;
create policy "worksheets_storage_insert" on storage.objects
  for insert with check (bucket_id = 'worksheets');

drop policy if exists "worksheets_storage_update" on storage.objects;
create policy "worksheets_storage_update" on storage.objects
  for update using (bucket_id = 'worksheets');

drop policy if exists "worksheets_storage_delete" on storage.objects;
create policy "worksheets_storage_delete" on storage.objects
  for delete using (bucket_id = 'worksheets');

-- 3. SCREENING_RESULTS (Tambah kolom verifikasi & pengisi)
alter table public.screening_results
  add column if not exists child_name text default '',
  add column if not exists filled_by text default 'Tim Psikolog Sobat Ceria',
  add column if not exists review_status text default 'pending',
  add column if not exists score_pct integer default 85;

alter table public.screening_results enable row level security;

drop policy if exists "screening_select_own" on public.screening_results;
drop policy if exists "screening_select_all" on public.screening_results;
create policy "screening_select_all" on public.screening_results
  for select using (true);

drop policy if exists "screening_insert_all" on public.screening_results;
create policy "screening_insert_all" on public.screening_results
  for insert with check (true);

drop policy if exists "screening_update_all" on public.screening_results;
create policy "screening_update_all" on public.screening_results
  for update using (true);

drop policy if exists "screening_delete_all" on public.screening_results;
create policy "screening_delete_all" on public.screening_results
  for delete using (true);

-- 4. ORDERS (Izinkan Admin membaca & mengubah status seluruh order)
alter table public.orders enable row level security;

drop policy if exists "orders_select_own" on public.orders;
drop policy if exists "orders_select_all" on public.orders;
create policy "orders_select_all" on public.orders
  for select using (true);

drop policy if exists "orders_insert_own" on public.orders;
drop policy if exists "orders_insert_all" on public.orders;
create policy "orders_insert_all" on public.orders
  for insert with check (true);

drop policy if exists "orders_update_all" on public.orders;
create policy "orders_update_all" on public.orders
  for update using (true);

-- 5. CONSULTATIONS (Tabel booking konsultasi psikolog untuk Orang Tua)
create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete set null,
  parent_name text not null default '',
  child_name text not null default '',
  specialist_name text not null,
  specialist_role text not null default 'Psikolog Anak',
  topic text not null default '',
  preferred_date text not null default '',
  whatsapp text default '',
  status text not null default 'scheduled',
  created_at timestamptz not null default now()
);

alter table public.consultations enable row level security;

drop policy if exists "consultations_select_all" on public.consultations;
create policy "consultations_select_all" on public.consultations
  for select using (true);

drop policy if exists "consultations_insert_all" on public.consultations;
create policy "consultations_insert_all" on public.consultations
  for insert with check (true);

drop policy if exists "consultations_update_all" on public.consultations;
create policy "consultations_update_all" on public.consultations
  for update using (true);

drop policy if exists "consultations_delete_all" on public.consultations;
create policy "consultations_delete_all" on public.consultations
  for delete using (true);
