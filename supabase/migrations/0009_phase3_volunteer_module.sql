-- ============================================================
-- SOBAT CERIA - Tahap 3: Role Volunteer Database Sync
-- Meliputi: volunteer_schedules (Jadwal Tugas),
--           volunteer_attendance (Absensi Check-in & Poin),
--           volunteer_docs (Dokumentasi + Storage bucket 'volunteer-docs')
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. VOLUNTEER_SCHEDULES
create table if not exists public.volunteer_schedules (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid references public.profiles (id) on delete set null,
  volunteer_name text not null default '',
  task_title text not null,
  course_title text not null default '',
  session_date text not null,
  time_slot text not null default '09.00 - 10.30',
  location text not null default 'Lab Tumbuh Kembang FKIP UMS Lt. 2',
  duration_hours numeric not null default 2,
  status text not null default 'Terjadwal',
  created_at timestamptz not null default now()
);

alter table public.volunteer_schedules enable row level security;

drop policy if exists "volunteer_schedules_select_all" on public.volunteer_schedules;
create policy "volunteer_schedules_select_all" on public.volunteer_schedules
  for select using (true);

drop policy if exists "volunteer_schedules_insert_all" on public.volunteer_schedules;
create policy "volunteer_schedules_insert_all" on public.volunteer_schedules
  for insert with check (true);

drop policy if exists "volunteer_schedules_update_all" on public.volunteer_schedules;
create policy "volunteer_schedules_update_all" on public.volunteer_schedules
  for update using (true);

drop policy if exists "volunteer_schedules_delete_all" on public.volunteer_schedules;
create policy "volunteer_schedules_delete_all" on public.volunteer_schedules
  for delete using (true);

-- 2. VOLUNTEER_ATTENDANCE
create table if not exists public.volunteer_attendance (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid references public.profiles (id) on delete set null,
  volunteer_name text not null default '',
  schedule_id uuid references public.volunteer_schedules (id) on delete set null,
  task_title text not null,
  check_in_date text not null,
  time_slot text not null default '',
  hours numeric not null default 2,
  points_earned integer not null default 20,
  status text not null default 'Hadir',
  created_at timestamptz not null default now()
);

alter table public.volunteer_attendance enable row level security;

drop policy if exists "volunteer_attendance_select_all" on public.volunteer_attendance;
create policy "volunteer_attendance_select_all" on public.volunteer_attendance
  for select using (true);

drop policy if exists "volunteer_attendance_insert_all" on public.volunteer_attendance;
create policy "volunteer_attendance_insert_all" on public.volunteer_attendance
  for insert with check (true);

drop policy if exists "volunteer_attendance_update_all" on public.volunteer_attendance;
create policy "volunteer_attendance_update_all" on public.volunteer_attendance
  for update using (true);

drop policy if exists "volunteer_attendance_delete_all" on public.volunteer_attendance;
create policy "volunteer_attendance_delete_all" on public.volunteer_attendance
  for delete using (true);

-- 3. VOLUNTEER_DOCS + STORAGE BUCKET 'volunteer-docs'
create table if not exists public.volunteer_docs (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid references public.profiles (id) on delete set null,
  volunteer_name text not null default '',
  title text not null,
  course_title text not null default '',
  activity_date text not null,
  caption text default '',
  media_url text,
  created_at timestamptz not null default now()
);

alter table public.volunteer_docs enable row level security;

drop policy if exists "volunteer_docs_select_all" on public.volunteer_docs;
create policy "volunteer_docs_select_all" on public.volunteer_docs
  for select using (true);

drop policy if exists "volunteer_docs_insert_all" on public.volunteer_docs;
create policy "volunteer_docs_insert_all" on public.volunteer_docs
  for insert with check (true);

drop policy if exists "volunteer_docs_update_all" on public.volunteer_docs;
create policy "volunteer_docs_update_all" on public.volunteer_docs
  for update using (true);

drop policy if exists "volunteer_docs_delete_all" on public.volunteer_docs;
create policy "volunteer_docs_delete_all" on public.volunteer_docs
  for delete using (true);

insert into storage.buckets (id, name, public)
values ('volunteer-docs', 'volunteer-docs', true)
on conflict (id) do update set public = true;

drop policy if exists "volunteer_docs_storage_read" on storage.objects;
create policy "volunteer_docs_storage_read" on storage.objects
  for select using (bucket_id = 'volunteer-docs');

drop policy if exists "volunteer_docs_storage_insert" on storage.objects;
create policy "volunteer_docs_storage_insert" on storage.objects
  for insert with check (bucket_id = 'volunteer-docs');

drop policy if exists "volunteer_docs_storage_update" on storage.objects;
create policy "volunteer_docs_storage_update" on storage.objects
  for update using (bucket_id = 'volunteer-docs');

drop policy if exists "volunteer_docs_storage_delete" on storage.objects;
create policy "volunteer_docs_storage_delete" on storage.objects
  for delete using (bucket_id = 'volunteer-docs');
