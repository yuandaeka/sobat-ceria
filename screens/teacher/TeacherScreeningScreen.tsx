import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchAllStudents,
  fetchAllScreeningsAdmin,
  createScreeningResult,
  StudentCandidate,
  AdminScreeningData,
} from '../../lib/data';

const ASPECTS = ['Motorik Halus', 'Komunikasi', 'Kognitif', 'Sosial-Emosi', 'Seni & Kriya'];

const STATUSES = [
  { label: 'Belum Berkembang', color: '#C81E45', defaultScore: 60 },
  { label: 'Mulai Berkembang', color: '#F59E0B', defaultScore: 78 },
  { label: 'Berkembang Sesuai Harapan', color: '#30B864', defaultScore: 92 },
];

export default function TeacherScreeningScreen({ user }: { user: UserProfile }) {
  const teacherName = user?.parentName || 'Kak Guru';

  const [students, setStudents] = useState<StudentCandidate[]>([]);
  const [recentScreenings, setRecentScreenings] = useState<AdminScreeningData[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [murid, setMurid] = useState('Arka');
  const [aspek, setAspek] = useState('Komunikasi');
  const [status, setStatus] = useState('Mulai Berkembang');
  const [scorePct, setScorePct] = useState('78');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = async () => {
    setLoadingList(true);
    try {
      const [stuData, scrData] = await Promise.all([
        fetchAllStudents().catch(() => [] as StudentCandidate[]),
        fetchAllScreeningsAdmin().catch(() => [] as AdminScreeningData[]),
      ]);
      setStudents(stuData);
      if (stuData.length > 0 && !selectedChildId && murid === 'Arka') {
        setMurid(stuData[0].name);
        setSelectedChildId(stuData[0].id);
      }
      setRecentScreenings(scrData);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectStatus = (label: string, defaultScore: number) => {
    setStatus(label);
    setScorePct(String(defaultScore));
  };

  const handleSave = async () => {
    if (!murid.trim()) {
      setFeedback({ type: 'err', text: 'Nama murid wajib diisi.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await createScreeningResult({
        childId: selectedChildId,
        childName: murid.trim(),
        category: aspek,
        status,
        psychologistNotes: notes.trim() || `Observasi ${aspek} oleh ${teacherName}: ${status}.`,
        filledBy: teacherName,
        reviewStatus: 'pending',
        scorePct: Math.min(100, Math.max(0, Number(scorePct) || 80)),
      });
      setNotes('');
      setFeedback({
        type: 'ok',
        text: `Hasil screening ${murid} (${aspek}) tersimpan ke Supabase & masuk antrean Verifikasi Admin!`,
      });
      await loadData();
    } catch (e: any) {
      setFeedback({
        type: 'err',
        text: e?.message || 'Gagal menyimpan hasil screening ke Supabase.',
      });
    } finally {
      setSaving(false);
    }
  };

  const chipNames: StudentCandidate[] =
    students.length > 0
      ? students
      : ['Arka', 'Kirana', 'Dafa', 'Bima', 'Aisyah'].map((n) => ({ id: null, name: n }));

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="mb-6">
        <Text className="text-xl font-extrabold text-[#132A5E]">Input Screening STPPA</Text>
        <Text className="text-xs text-gray-500 font-medium mt-0.5">
          Hasil observasi langsung terkirim ke Admin untuk verifikasi lalu tampil di Rapor Anak Orang Tua
        </Text>
      </View>

      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-6 mb-6">
        {/* Pilih Murid */}
        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Pilih Murid Terdaftar</Text>
        <View className="flex-row gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
          {chipNames.map((m) => (
            <TouchableOpacity
              key={m.name}
              onPress={() => {
                setMurid(m.name);
                setSelectedChildId(m.id);
              }}
              className={`px-4 py-2 rounded-full ${murid === m.name ? 'bg-[#8B22C0]' : 'bg-gray-100'}`}
            >
              <Text className={`text-xs font-bold ${murid === m.name ? 'text-white' : 'text-gray-600'}`}>{m.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          value={murid}
          onChangeText={(txt) => {
            setMurid(txt);
            setSelectedChildId(null);
          }}
          placeholder="Atau ketik nama murid..."
          className="bg-gray-50 border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-xs text-[#1E293B] mb-5"
        />

        {/* Pilih Aspek */}
        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Aspek STPPA</Text>
        <View className="flex-row gap-2 mb-5" style={{ flexWrap: 'wrap' }}>
          {ASPECTS.map((a) => (
            <TouchableOpacity
              key={a}
              onPress={() => setAspek(a)}
              className={`px-4 py-2 rounded-full ${aspek === a ? 'bg-[#8B22C0]' : 'bg-gray-100'}`}
            >
              <Text className={`text-xs font-bold ${aspek === a ? 'text-white' : 'text-gray-600'}`}>{a}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Pilih Status & Skor */}
        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Status Perkembangan</Text>
        <View className="flex-row gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
          {STATUSES.map((s) => (
            <TouchableOpacity
              key={s.label}
              onPress={() => handleSelectStatus(s.label, s.defaultScore)}
              className={`px-4 py-2 rounded-full border ${status === s.label ? 'bg-white border-transparent' : 'bg-white border-[#F1F5F9]'}`}
              style={status === s.label ? { backgroundColor: `${s.color}20` } : undefined}
            >
              <View className="flex-row items-center gap-1.5">
                {status === s.label && <View className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />}
                <Text className="text-xs font-bold" style={{ color: status === s.label ? s.color : '#64748B' }}>{s.label}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-5" style={{ maxWidth: 180 }}>
          <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Skor Perkembangan (0-100%)</Text>
          <TextInput
            value={scorePct}
            onChangeText={setScorePct}
            keyboardType="numeric"
            className="bg-gray-50 border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm font-bold text-[#132A5E]"
          />
        </View>

        {/* Catatan */}
        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Catatan Observasi Fasilitator</Text>
        <TextInput
          className="bg-gray-50 border border-[#E2E8F0] rounded-xl px-4 py-3 text-xs text-[#1E293B] mb-5"
          placeholder="Tulis catatan observasi perkembangan murid selama sesi..."
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={4}
          style={{ minHeight: 90, textAlignVertical: 'top' }}
          value={notes}
          onChangeText={setNotes}
        />

        {feedback && (
          <View className={`rounded-xl p-3.5 mb-4 border ${feedback.type === 'ok' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
            <Text className={`text-xs font-bold ${feedback.type === 'ok' ? 'text-emerald-800' : 'text-rose-700'}`}>
              {feedback.text}
            </Text>
          </View>
        )}

        <TouchableOpacity
          disabled={saving}
          className="bg-[#C81E45] py-3.5 rounded-xl items-center justify-center flex-row gap-2 hover:bg-[#9F1239] transition"
          onPress={handleSave}
        >
          {saving ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Feather name="save" size={16} color="#FFFFFF" />}
          <Text className="text-white text-sm font-bold">{saving ? 'Menyimpan...' : 'Simpan Hasil Screening'}</Text>
        </TouchableOpacity>
      </View>

      {/* Riwayat Input Screening Live */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-extrabold text-[#132A5E]">Riwayat Screening Terbaru ({recentScreenings.length})</Text>
        <TouchableOpacity onPress={loadData} className="flex-row items-center gap-1">
          <Feather name="refresh-cw" size={12} color="#64748B" />
          <Text className="text-[11px] font-bold text-gray-500">Refresh</Text>
        </TouchableOpacity>
      </View>

      {loadingList ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-8 items-center">
          <ActivityIndicator size="small" color="#8B22C0" />
        </View>
      ) : recentScreenings.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-6 items-center">
          <Text className="text-xs text-gray-500">Belum ada data screening tersimpan di database.</Text>
        </View>
      ) : (
        <View className="flex-col gap-3">
          {recentScreenings.slice(0, 10).map((r) => (
            <View key={r.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 8 }}>
              <View className="flex-1" style={{ minWidth: 220 }}>
                <View className="flex-row items-center gap-2">
                  <Text className="text-sm font-extrabold text-[#132A5E]">{r.childName}</Text>
                  <Text className="text-[11px] font-bold text-[#8B22C0]">• {r.category} ({r.scorePct}%)</Text>
                </View>
                <Text className="text-[11px] text-gray-500 mt-0.5">{r.status} • Oleh {r.filledBy} • {r.scoreDate}</Text>
                {!!r.psychologistNotes && (
                  <Text className="text-xs text-gray-600 mt-1" numberOfLines={2}>"{r.psychologistNotes}"</Text>
                )}
              </View>
              <View
                className={`px-3 py-1 rounded-full ${
                  r.reviewStatus === 'verified'
                    ? 'bg-emerald-50'
                    : r.reviewStatus === 'rejected'
                    ? 'bg-rose-50'
                    : 'bg-amber-50'
                }`}
              >
                <Text
                  className={`text-[10px] font-bold ${
                    r.reviewStatus === 'verified'
                      ? 'text-emerald-700'
                      : r.reviewStatus === 'rejected'
                      ? 'text-rose-700'
                      : 'text-amber-700'
                  }`}
                >
                  {r.reviewStatus === 'verified' ? 'Terverifikasi' : r.reviewStatus === 'rejected' ? 'Perlu Revisi' : 'Menunggu Admin'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
