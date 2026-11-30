-- ============================================================
-- SOBAT CERIA - Tahap 2: Role Guru / Tutor Database Sync
-- Meliputi: teaching_schedules (Jadwal Mengajar),
--           student_attendance (Presensi Murid),
--           children read access untuk daftar murid Guru/Admin
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. TEACHING_SCHEDULES (Jadwal Mengajar Guru)
create table if not exists public.teaching_schedules (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles (id) on delete set null,
  teacher_name text not null default '',
  course_id uuid references public.courses (id) on delete set null,
  course_title text not null,
  session_date text not null,
  time_slot text not null default '09.00 - 10.30',
  room text not null default 'Lab Tumbuh Kembang FKIP UMS Lt. 2',
  student_count integer not null default 0,
  status text not null default 'Terjadwal',
  created_at timestamptz not null default now()
);

alter table public.teaching_schedules enable row level security;

drop policy if exists "teaching_schedules_select_all" on public.teaching_schedules;
create policy "teaching_schedules_select_all" on public.teaching_schedules
  for select using (true);

drop policy if exists "teaching_schedules_insert_all" on public.teaching_schedules;
create policy "teaching_schedules_insert_all" on public.teaching_schedules
  for insert with check (true);

drop policy if exists "teaching_schedules_update_all" on public.teaching_schedules;
create policy "teaching_schedules_update_all" on public.teaching_schedules
  for update using (true);

drop policy if exists "teaching_schedules_delete_all" on public.teaching_schedules;
create policy "teaching_schedules_delete_all" on public.teaching_schedules
  for delete using (true);

-- 2. STUDENT_ATTENDANCE (Presensi Murid per Sesi)
create table if not exists public.student_attendance (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles (id) on delete set null,
  teacher_name text not null default '',
  course_title text not null,
  session_date text not null,
  student_name text not null,
  status text not null default 'Hadir',
  notes text default '',
  created_at timestamptz not null default now()
);

create unique index if not exists idx_student_attendance_unique
  on public.student_attendance (course_title, session_date, student_name);

alter table public.student_attendance enable row level security;

drop policy if exists "student_attendance_select_all" on public.student_attendance;
create policy "student_attendance_select_all" on public.student_attendance
  for select using (true);

drop policy if exists "student_attendance_insert_all" on public.student_attendance;
create policy "student_attendance_insert_all" on public.student_attendance
  for insert with check (true);

drop policy if exists "student_attendance_update_all" on public.student_attendance;
create policy "student_attendance_update_all" on public.student_attendance
  for update using (true);

drop policy if exists "student_attendance_delete_all" on public.student_attendance;
create policy "student_attendance_delete_all" on public.student_attendance
  for delete using (true);

-- 3. CHILDREN READ ACCESS (Agar Guru bisa memilih daftar murid terdaftar di Presensi & Screening)
alter table public.children enable row level security;

drop policy if exists "children_select_all_for_staff" on public.children;
create policy "children_select_all_for_staff" on public.children
  for select using (true);
