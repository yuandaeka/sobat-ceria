-- ============================================================
-- SOBAT CERIA - Tahap 4: Role Mitra (Partner) & Role Kolaborasi
-- Meliputi: partner_leads (Leads & Komisi),
--           collab_projects, collab_agendas, collab_mous, collab_team_members,
--           shared_documents (+ Storage bucket 'shared-docs')
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. PARTNER_LEADS (Prospek Leads & Komisi Referal Mitra)
create table if not exists public.partner_leads (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid references public.profiles (id) on delete set null,
  partner_name text not null default '',
  lead_name text not null,
  contact text not null default '',
  program text not null default 'Kemitraan Sekolah',
  status text not null default 'Baru',
  estimated_value integer not null default 0,
  commission_rate integer not null default 15,
  commission_status text not null default 'Diproses',
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.partner_leads enable row level security;

drop policy if exists "partner_leads_select_all" on public.partner_leads;
create policy "partner_leads_select_all" on public.partner_leads for select using (true);
drop policy if exists "partner_leads_insert_all" on public.partner_leads;
create policy "partner_leads_insert_all" on public.partner_leads for insert with check (true);
drop policy if exists "partner_leads_update_all" on public.partner_leads;
create policy "partner_leads_update_all" on public.partner_leads for update using (true);
drop policy if exists "partner_leads_delete_all" on public.partner_leads;
create policy "partner_leads_delete_all" on public.partner_leads for delete using (true);

-- 2. COLLAB_PROJECTS (Proyek Kolaborasi)
create table if not exists public.collab_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  owner_name text not null default '',
  title text not null,
  partner_institution text not null default '',
  progress integer not null default 10,
  status text not null default 'Perencanaan',
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.collab_projects enable row level security;

drop policy if exists "collab_projects_select_all" on public.collab_projects;
create policy "collab_projects_select_all" on public.collab_projects for select using (true);
drop policy if exists "collab_projects_insert_all" on public.collab_projects;
create policy "collab_projects_insert_all" on public.collab_projects for insert with check (true);
drop policy if exists "collab_projects_update_all" on public.collab_projects;
create policy "collab_projects_update_all" on public.collab_projects for update using (true);
drop policy if exists "collab_projects_delete_all" on public.collab_projects;
create policy "collab_projects_delete_all" on public.collab_projects for delete using (true);

-- 3. COLLAB_AGENDAS (Agenda Rapat Kolaborasi)
create table if not exists public.collab_agendas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  owner_name text not null default '',
  title text not null,
  agenda_date text not null,
  time_slot text not null default '10.00 - 11.30',
  location text not null default 'Online (Zoom)',
  status text not null default 'Terjadwal',
  created_at timestamptz not null default now()
);

alter table public.collab_agendas enable row level security;

drop policy if exists "collab_agendas_select_all" on public.collab_agendas;
create policy "collab_agendas_select_all" on public.collab_agendas for select using (true);
drop policy if exists "collab_agendas_insert_all" on public.collab_agendas;
create policy "collab_agendas_insert_all" on public.collab_agendas for insert with check (true);
drop policy if exists "collab_agendas_update_all" on public.collab_agendas;
create policy "collab_agendas_update_all" on public.collab_agendas for update using (true);
drop policy if exists "collab_agendas_delete_all" on public.collab_agendas;
create policy "collab_agendas_delete_all" on public.collab_agendas for delete using (true);

-- 4. COLLAB_MOUS (MoU & Kerja Sama)
create table if not exists public.collab_mous (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  owner_name text not null default '',
  title text not null,
  party_name text not null default '',
  signed_date text not null,
  status text not null default 'Menunggu TTD',
  file_url text,
  created_at timestamptz not null default now()
);

alter table public.collab_mous enable row level security;

drop policy if exists "collab_mous_select_all" on public.collab_mous;
create policy "collab_mous_select_all" on public.collab_mous for select using (true);
drop policy if exists "collab_mous_insert_all" on public.collab_mous;
create policy "collab_mous_insert_all" on public.collab_mous for insert with check (true);
drop policy if exists "collab_mous_update_all" on public.collab_mous;
create policy "collab_mous_update_all" on public.collab_mous for update using (true);
drop policy if exists "collab_mous_delete_all" on public.collab_mous;
create policy "collab_mous_delete_all" on public.collab_mous for delete using (true);

-- 5. COLLAB_TEAM_MEMBERS (Koordinasi Tim Kolaborasi)
create table if not exists public.collab_team_members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null,
  role_title text not null default 'Anggota Tim',
  division text not null default 'Program',
  contact text default '',
  created_at timestamptz not null default now()
);

alter table public.collab_team_members enable row level security;

drop policy if exists "collab_team_select_all" on public.collab_team_members;
create policy "collab_team_select_all" on public.collab_team_members for select using (true);
drop policy if exists "collab_team_insert_all" on public.collab_team_members;
create policy "collab_team_insert_all" on public.collab_team_members for insert with check (true);
drop policy if exists "collab_team_delete_all" on public.collab_team_members;
create policy "collab_team_delete_all" on public.collab_team_members for delete using (true);

-- 6. SHARED_DOCUMENTS + STORAGE BUCKET 'shared-docs'
create table if not exists public.shared_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  owner_name text not null default '',
  scope text not null default 'partner_doc',
  title text not null,
  category text not null default 'Dokumen',
  file_type text not null default 'PDF',
  file_size text not null default '-',
  file_url text,
  created_at timestamptz not null default now()
);

alter table public.shared_documents enable row level security;

drop policy if exists "shared_documents_select_all" on public.shared_documents;
create policy "shared_documents_select_all" on public.shared_documents for select using (true);
drop policy if exists "shared_documents_insert_all" on public.shared_documents;
create policy "shared_documents_insert_all" on public.shared_documents for insert with check (true);
drop policy if exists "shared_documents_delete_all" on public.shared_documents;
create policy "shared_documents_delete_all" on public.shared_documents for delete using (true);

insert into storage.buckets (id, name, public)
values ('shared-docs', 'shared-docs', true)
on conflict (id) do update set public = true;

drop policy if exists "shared_docs_storage_read" on storage.objects;
create policy "shared_docs_storage_read" on storage.objects
  for select using (bucket_id = 'shared-docs');

drop policy if exists "shared_docs_storage_insert" on storage.objects;
create policy "shared_docs_storage_insert" on storage.objects
  for insert with check (bucket_id = 'shared-docs');

drop policy if exists "shared_docs_storage_update" on storage.objects;
create policy "shared_docs_storage_update" on storage.objects
  for update using (bucket_id = 'shared-docs');

drop policy if exists "shared_docs_storage_delete" on storage.objects;
create policy "shared_docs_storage_delete" on storage.objects
  for delete using (bucket_id = 'shared-docs');
