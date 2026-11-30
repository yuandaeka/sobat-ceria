import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchCollabAgendas,
  createCollabAgenda,
  updateCollabAgendaStatus,
  deleteCollabAgenda,
  CollabAgendaData,
} from '../../lib/data';

const STATUS_OPTS = ['Direncanakan', 'Terjadwal', 'Selesai'];

export default function CollaborationAgendaScreen({ user }: { user: UserProfile }) {
  const [agendas, setAgendas] = useState<CollabAgendaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [agendaDate, setAgendaDate] = useState('Rabu, 24 Agu 2026');
  const [timeSlot, setTimeSlot] = useState('10.00 - 11.30 WIB');
  const [location, setLocation] = useState('Online (Zoom)');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchCollabAgendas();
      setAgendas(data);
    } catch {
      setAgendas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!title.trim() || !agendaDate.trim()) {
      setErrMsg('Judul rapat dan tanggal wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollabAgenda({
        ownerId: user?.id || null,
        ownerName: user?.parentName || 'Tim Kolaborasi',
        title,
        agendaDate,
        timeSlot,
        location,
        status: 'Terjadwal',
      });
      setModalOpen(false);
      setTitle('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menambah agenda rapat.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: string, next: string) => {
    try {
      await updateCollabAgendaStatus(id, next);
      setAgendas((prev) => prev.map((a) => (a.id === id ? { ...a, status: next } : a)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus agenda rapat ini?') : true;
    if (!ok) return;
    try {
      await deleteCollabAgenda(id);
      setAgendas((prev) => prev.filter((a) => a.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Agenda Rapat ({agendas.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Jadwal rapat & koordinasi tim kolaborasi di Supabase</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setErrMsg(null);
            setModalOpen(true);
          }}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          <Feather name="plus" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Buat Agenda</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#30B864" />
        </View>
      ) : agendas.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="calendar" size={28} color="#30B864" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada agenda rapat</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#30B864] px-5 py-2.5 rounded-xl mt-3">
            <Text className="text-white text-xs font-bold">+ Buat Agenda Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-col gap-3">
          {agendas.map((a, idx) => {
            const active = idx === 0 && a.status === 'Terjadwal';
            return (
              <View key={a.id} className={`rounded-2xl p-5 border ${active ? 'bg-[#30B864] border-[#30B864] shadow-md' : 'bg-white border-[#F1F5F9] shadow-sm'}`}>
                <View className="flex-row items-start justify-between mb-3" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <View className="flex-1 pr-3" style={{ minWidth: 200 }}>
                    <Text className={`text-xs font-bold ${active ? 'text-white/80' : 'text-gray-400'}`}>{a.agenda_date} • {a.time_slot}</Text>
                    <Text className={`text-base font-extrabold mt-1 ${active ? 'text-white' : 'text-[#132A5E]'}`}>{a.title}</Text>
                  </View>
                  <View className="flex-row items-center gap-1.5">
                    {STATUS_OPTS.map((opt) => {
                      const isSel = a.status === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          onPress={() => handleStatus(a.id, opt)}
                          className={`px-2.5 py-1 rounded-full ${
                            isSel ? (active ? 'bg-white' : 'bg-[#30B864]') : active ? 'bg-white/15' : 'bg-gray-100'
                          }`}
                        >
                          <Text className={`text-[10px] font-bold ${isSel ? (active ? 'text-[#30B864]' : 'text-white') : active ? 'text-white/80' : 'text-gray-500'}`}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                    <TouchableOpacity onPress={() => handleDelete(a.id)} className={`w-7 h-7 rounded-full items-center justify-center ml-1 ${active ? 'bg-white/15' : 'bg-rose-50'}`}>
                      <Feather name="trash-2" size={12} color={active ? '#FFFFFF' : '#C81E45'} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View className={`flex-row items-center gap-1.5 ${active ? 'bg-white/10 px-3 py-2 rounded-lg' : 'bg-gray-50 px-3 py-2 rounded-lg'}`}>
                  <Feather name="map-pin" size={13} color={active ? '#FFFFFF' : '#64748B'} />
                  <Text className={`text-[11px] font-medium ${active ? 'text-white/90' : 'text-gray-500'}`}>{a.location}</Text>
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
              <Text className="text-lg font-extrabold text-[#132A5E]">Buat Agenda Rapat</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Topik / Judul Rapat</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Rapat Progres Riset" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <View className="flex-row gap-3 mb-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-[#132A5E] mb-1">Hari / Tanggal</Text>
                <TextInput value={agendaDate} onChangeText={setAgendaDate} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-[#132A5E] mb-1">Waktu</Text>
                <TextInput value={timeSlot} onChangeText={setTimeSlot} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
              </View>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Lokasi / Link Meeting</Text>
            <TextInput value={location} onChangeText={setLocation} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            {errMsg && <Text className="text-xs text-rose-600 font-semibold mb-3">{errMsg}</Text>}
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center">
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={saving} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center">
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Agenda'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
