-- ============================================================
-- SOBAT CERIA - Nomor 6: Alur Pembayaran Kelas & Upload Bukti Transfer
-- Menambahkan kolom payment_method & payment_proof_url di public.orders
-- serta Storage bucket 'payment-proofs' untuk upload bukti pembayaran.
-- Jalankan di Supabase Dashboard > SQL Editor
-- ============================================================

alter table public.orders
  add column if not exists payment_method text default 'Transfer / QRIS',
  add column if not exists payment_proof_url text;

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do update set public = true;

drop policy if exists "payment_proofs_storage_read" on storage.objects;
create policy "payment_proofs_storage_read" on storage.objects
  for select using (bucket_id = 'payment-proofs');

drop policy if exists "payment_proofs_storage_insert" on storage.objects;
create policy "payment_proofs_storage_insert" on storage.objects
  for insert with check (bucket_id = 'payment-proofs');

drop policy if exists "payment_proofs_storage_update" on storage.objects;
create policy "payment_proofs_storage_update" on storage.objects
  for update using (bucket_id = 'payment-proofs');

drop policy if exists "payment_proofs_storage_delete" on storage.objects;
create policy "payment_proofs_storage_delete" on storage.objects
  for delete using (bucket_id = 'payment-proofs');
