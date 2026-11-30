import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchCollabProjects,
  createCollabProject,
  updateCollabProject,
  deleteCollabProject,
  CollabProjectData,
} from '../../lib/data';

const COLORS = ['#30B864', '#2DA9E9', '#8B5CF6', '#F59E0B', '#C81E45'];
const STATUS_OPTS = ['Perencanaan', 'Berjalan', 'Aktif', 'Selesai'];

export default function CollaborationProyekScreen({ user }: { user: UserProfile }) {
  const [projects, setProjects] = useState<CollabProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [partnerInstitution, setPartnerInstitution] = useState('');
  const [progress, setProgress] = useState('25');
  const [status, setStatus] = useState('Berjalan');
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchCollabProjects();
      setProjects(data);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!title.trim() || !partnerInstitution.trim()) {
      setErrMsg('Nama proyek dan nama institusi mitra wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollabProject({
        ownerId: user?.id || null,
        ownerName: user?.parentName || 'Tim Kolaborasi',
        title,
        partnerInstitution,
        progress: Number(progress) || 10,
        status,
        notes,
      });
      setModalOpen(false);
      setTitle('');
      setPartnerInstitution('');
      setNotes('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menambah proyek kolaborasi.');
    } finally {
      setSaving(false);
    }
  };

  const handleBumpProgress = async (p: CollabProjectData, delta: number) => {
    const nextProgress = Math.min(100, Math.max(0, (p.progress || 0) + delta));
    const nextStatus = nextProgress === 100 ? 'Selesai' : p.status;
    try {
      await updateCollabProject(p.id, { progress: nextProgress, status: nextStatus });
      setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, progress: nextProgress, status: nextStatus } : x)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus proyek kolaborasi ini?') : true;
    if (!ok) return;
    try {
      await deleteCollabProject(id);
      setProjects((prev) => prev.filter((x) => x.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Proyek Kolaborasi ({projects.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Pantau & perbarui progres proyek lintas institusi di Supabase</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setErrMsg(null);
            setModalOpen(true);
          }}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          <Feather name="plus" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Proyek Baru</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#30B864" />
        </View>
      ) : projects.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="layers" size={28} color="#30B864" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada proyek kolaborasi</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#30B864] px-5 py-2.5 rounded-xl mt-3">
            <Text className="text-white text-xs font-bold">+ Tambah Proyek Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          {projects.map((p, idx) => {
            const color = COLORS[idx % COLORS.length];
            return (
              <View key={p.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5" style={{ width: '48%', minWidth: 280 }}>
                <View className="flex-row items-start justify-between mb-3 gap-2">
                  <View className="flex-row items-center gap-3 flex-1">
                    <View className="w-11 h-11 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${color}1A` }}>
                      <Feather name="layers" size={20} color={color} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{p.title}</Text>
                      <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{p.partner_institution}</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-1.5">
                    <View className="px-2.5 py-1 rounded-full" style={{ backgroundColor: `${color}1A` }}>
                      <Text className="text-[10px] font-bold" style={{ color }}>{p.status}</Text>
                    </View>
                    <TouchableOpacity onPress={() => handleDelete(p.id)}>
                      <Feather name="trash-2" size={14} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                </View>

                {!!p.notes && <Text className="text-xs text-gray-500 mb-3">{p.notes}</Text>}

                <View className="flex-row items-center gap-3 mb-4">
                  <View className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <View className="h-full rounded-full" style={{ width: `${p.progress}%`, backgroundColor: color }} />
                  </View>
                  <Text className="text-xs font-black" style={{ color }}>{p.progress}%</Text>
                </View>

                <View className="flex-row gap-2">
                  <TouchableOpacity onPress={() => handleBumpProgress(p, -10)} className="flex-1 border border-[#E2E8F0] py-2 rounded-xl items-center">
                    <Text className="text-[#1E293B] text-xs font-bold">-10%</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleBumpProgress(p, 10)} className="flex-1 bg-[#30B864] py-2 rounded-xl items-center">
                    <Text className="text-white text-xs font-bold">+10% Progres</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Proyek Kolaborasi Baru</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Proyek</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Riset Tumbuh Kembang Anak" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Institusi / Mitra Kolaborasi</Text>
            <TextInput value={partnerInstitution} onChangeText={setPartnerInstitution} placeholder="Contoh: FKIP UMS / Dinas Pendidikan" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <View className="flex-row gap-3 mb-3">
              <View style={{ width: 110 }}>
                <Text className="text-xs font-bold text-[#132A5E] mb-1">Progres (%)</Text>
                <TextInput value={progress} onChangeText={setProgress} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-[#132A5E] mb-1">Status</Text>
                <View className="flex-row gap-1.5 mt-1" style={{ flexWrap: 'wrap' }}>
                  {STATUS_OPTS.map((s) => (
                    <TouchableOpacity key={s} onPress={() => setStatus(s)} className={`px-2.5 py-1.5 rounded-lg ${status === s ? 'bg-[#30B864]' : 'bg-gray-100'}`}>
                      <Text className={`text-[10px] font-bold ${status === s ? 'text-white' : 'text-gray-600'}`}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Catatan Singkat</Text>
            <TextInput value={notes} onChangeText={setNotes} placeholder="Ruang lingkup kolaborasi..." className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            {errMsg && <Text className="text-xs text-rose-600 font-semibold mb-3">{errMsg}</Text>}
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center">
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={saving} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center">
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Proyek'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
