import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  AdminScreeningData,
  fetchAllScreeningsAdmin,
  createScreeningResult,
  updateScreeningReviewStatus,
  deleteScreeningResult,
} from '../../lib/data';

const STATUS_OPTIONS = [
  'Berkembang Sangat Baik',
  'Berkembang Sesuai Harapan',
  'Mulai Berkembang',
  'Perlu Stimulasi',
];

export default function AdminScreeningScreen({ user }: { user: UserProfile }) {
  const [items, setItems] = useState<AdminScreeningData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add form state
  const [childName, setChildName] = useState('');
  const [category, setCategory] = useState('Motorik Halus');
  const [status, setStatus] = useState('Berkembang Sesuai Harapan');
  const [scorePct, setScorePct] = useState('85');
  const [filledBy, setFilledBy] = useState('Bunda Sarah, M.Psi');
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchAllScreeningsAdmin();
      setItems(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memuat data screening dari Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReview = async (id: string, nextStatus: 'verified' | 'rejected') => {
    setProcessingId(id);
    try {
      await updateScreeningReviewStatus(id, nextStatus);
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, reviewStatus: nextStatus } : it)));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memperbarui status verifikasi.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setProcessingId(id);
    try {
      await deleteScreeningResult(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menghapus data screening.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCreate = async () => {
    if (!childName.trim() || !category.trim()) return;
    setSaving(true);
    try {
      await createScreeningResult({
        childName,
        category,
        status,
        scorePct: parseInt(scorePct, 10) || 85,
        filledBy,
        psychologistNotes: notes,
        reviewStatus: 'verified',
      });
      setModalOpen(false);
      setChildName('');
      setNotes('');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyimpan hasil screening.');
    } finally {
      setSaving(false);
    }
  };

  const pendingCount = items.filter((i) => i.reviewStatus === 'pending').length;
  const verifiedCount = items.filter((i) => i.reviewStatus === 'verified').length;
  const filtered = items.filter((i) => (filter === 'all' ? true : i.reviewStatus === filter));

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between flex-wrap gap-3 mb-6">
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Verifikasi Screening</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">
            Review & input hasil screening STPPA — yang terverifikasi tampil di Rapor Orang Tua
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            onPress={loadData}
            className="bg-white border border-gray-200 px-3.5 py-2.5 rounded-xl flex-row items-center gap-1.5 shadow-xs"
          >
            <Feather name="refresh-cw" size={13} color="#4B5563" />
            <Text className="text-xs font-bold text-gray-700">Segarkan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
          >
            <Feather name="plus" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Input Screening</Text>
          </TouchableOpacity>
        </View>
      </View>

      {errorMsg && (
        <View className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 mb-4 flex-row items-center gap-2">
          <Feather name="alert-circle" size={15} color="#DC2626" />
          <Text className="text-xs text-rose-700 font-semibold flex-1">{errorMsg}</Text>
        </View>
      )}

      {/* Metrics */}
      <View className="flex-row gap-3 mb-5" style={{ flexWrap: 'wrap' }}>
        <TouchableOpacity
          onPress={() => setFilter('pending')}
          className={`flex-1 bg-white rounded-2xl border shadow-sm p-4 items-center ${
            filter === 'pending' ? 'border-amber-400' : 'border-[#F1F5F9]'
          }`}
          style={{ minWidth: 130 }}
        >
          <Text className="text-xl font-black text-amber-600">{pendingCount}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Menunggu Review</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('verified')}
          className={`flex-1 bg-white rounded-2xl border shadow-sm p-4 items-center ${
            filter === 'verified' ? 'border-emerald-400' : 'border-[#F1F5F9]'
          }`}
          style={{ minWidth: 130 }}
        >
          <Text className="text-xl font-black text-emerald-600">{verifiedCount}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Terverifikasi</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('all')}
          className={`flex-1 bg-white rounded-2xl border shadow-sm p-4 items-center ${
            filter === 'all' ? 'border-[#162E5C]' : 'border-[#F1F5F9]'
          }`}
          style={{ minWidth: 130 }}
        >
          <Text className="text-xl font-black text-[#162E5C]">{items.length}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Total Screening</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-sm font-extrabold text-[#132A5E] mb-3">
        {filter === 'pending' ? 'Menunggu Verifikasi' : filter === 'verified' ? 'Sudah Terverifikasi' : 'Semua Data Screening'}
      </Text>

      {loading ? (
        <View className="bg-white rounded-2xl p-10 items-center justify-center border border-[#F1F5F9]">
          <ActivityIndicator size="small" color="#C81E45" />
          <Text className="text-xs text-gray-500 mt-2">Memuat hasil screening...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View className="bg-white rounded-2xl p-10 items-center justify-center border border-[#F1F5F9]">
          <Feather name="activity" size={28} color="#CBD5E1" />
          <Text className="text-sm font-bold text-gray-700 mt-3">Belum ada data screening</Text>
          <Text className="text-xs text-gray-500 mt-1 text-center">
            Klik "+ Input Screening" untuk menambahkan hasil observasi anak ke database.
          </Text>
        </View>
      ) : (
        <View className="flex-col gap-3">
          {filtered.map((p) => (
            <View key={p.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-center gap-4">
              <View className="w-12 h-12 rounded-xl bg-[#2DA9E9]/10 items-center justify-center shrink-0">
                <Feather name="activity" size={22} color="#2DA9E9" />
              </View>
              <View className="flex-1 min-w-0">
                <View className="flex-row items-center gap-2 flex-wrap">
                  <Text className="text-sm font-extrabold text-[#1E293B]">
                    {p.childName} — {p.category}
                  </Text>
                  <View
                    className={`px-2 py-0.5 rounded-full ${
                      p.reviewStatus === 'verified'
                        ? 'bg-emerald-50'
                        : p.reviewStatus === 'rejected'
                        ? 'bg-rose-50'
                        : 'bg-amber-50'
                    }`}
                  >
                    <Text
                      className={`text-[9px] font-black uppercase ${
                        p.reviewStatus === 'verified'
                          ? 'text-emerald-700'
                          : p.reviewStatus === 'rejected'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {p.reviewStatus === 'verified' ? 'Terverifikasi' : p.reviewStatus === 'rejected' ? 'Ditolak' : 'Pending'}
                    </Text>
                  </View>
                </View>
                <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                  {p.status} ({p.scorePct}%) • Diisi {p.filledBy} • {p.scoreDate}
                </Text>
                {p.psychologistNotes ? (
                  <Text className="text-xs text-gray-600 mt-1.5 leading-relaxed">{p.psychologistNotes}</Text>
                ) : null}
              </View>

              <View className="flex-row gap-2">
                {p.reviewStatus !== 'verified' && (
                  <TouchableOpacity
                    disabled={processingId === p.id}
                    onPress={() => handleReview(p.id, 'verified')}
                    className="w-9 h-9 rounded-full bg-emerald-50 items-center justify-center"
                  >
                    <Feather name="check" size={16} color="#30B864" />
                  </TouchableOpacity>
                )}
                {p.reviewStatus === 'pending' && (
                  <TouchableOpacity
                    disabled={processingId === p.id}
                    onPress={() => handleReview(p.id, 'rejected')}
                    className="w-9 h-9 rounded-full bg-rose-50 items-center justify-center"
                  >
                    <Feather name="x" size={16} color="#C81E45" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  disabled={processingId === p.id}
                  onPress={() => handleDelete(p.id)}
                  className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                >
                  <Feather name="trash-2" size={14} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* MODAL INPUT SCREENING */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/60 items-center justify-center p-4">
          <View className="bg-white w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl">
            <View className="px-6 py-4 border-b border-gray-100 flex-row items-center justify-between bg-[#FAF6F0]/60">
              <Text className="text-base font-black text-[#132A5E]">Input Hasil Screening STPPA</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#4B5563" />
              </TouchableOpacity>
            </View>

            <View className="p-6 flex-col gap-3">
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-gray-700 mb-1">Nama Anak *</Text>
                  <TextInput
                    value={childName}
                    onChangeText={setChildName}
                    placeholder="Contoh: Arka"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-gray-700 mb-1">Aspek STPPA *</Text>
                  <TextInput
                    value={category}
                    onChangeText={setCategory}
                    placeholder="Motorik Halus"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800"
                  />
                </View>
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-gray-700 mb-1">Skor (%)</Text>
                  <TextInput
                    value={scorePct}
                    onChangeText={setScorePct}
                    keyboardType="numeric"
                    placeholder="88"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-gray-700 mb-1">Pengisi / Psikolog</Text>
                  <TextInput
                    value={filledBy}
                    onChangeText={setFilledBy}
                    placeholder="Bunda Sarah, M.Psi"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800"
                  />
                </View>
              </View>

              <View>
                <Text className="text-xs font-bold text-gray-700 mb-1.5">Capaian Status</Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {STATUS_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      onPress={() => setStatus(opt)}
                      className={`px-3 py-1.5 rounded-full border ${
                        status === opt ? 'bg-[#132A5E] border-[#132A5E]' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <Text className={`text-[10px] font-bold ${status === opt ? 'text-white' : 'text-gray-600'}`}>
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text className="text-xs font-bold text-gray-700 mb-1">Catatan Psikolog / Fasilitator</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  placeholder="Tuliskan observasi perkembangan dan rekomendasi stimulasi lanjutan..."
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800"
                />
              </View>

              <TouchableOpacity
                onPress={handleCreate}
                disabled={saving}
                className="bg-[#C81E45] py-3 rounded-xl items-center justify-center flex-row gap-2 mt-2"
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Feather name="check" size={15} color="#FFFFFF" />
                    <Text className="text-white text-xs font-black">Simpan & Publikasikan</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
