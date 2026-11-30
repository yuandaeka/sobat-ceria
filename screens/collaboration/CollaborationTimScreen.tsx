import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchCollabTeam,
  createCollabTeamMember,
  deleteCollabTeamMember,
  CollabTeamMemberData,
} from '../../lib/data';

const COLORS = ['#8B5CF6', '#2DA9E9', '#F77712', '#30B864', '#C81E45'];

export default function CollaborationTimScreen({ user }: { user: UserProfile }) {
  const [members, setMembers] = useState<CollabTeamMemberData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('Koordinator Program');
  const [division, setDivision] = useState('Riset & Edukasi');
  const [contact, setContact] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchCollabTeam();
      setMembers(data);
    } catch {
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      setErrMsg('Nama anggota tim wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollabTeamMember({
        ownerId: user?.id || null,
        name,
        roleTitle,
        division,
        contact,
      });
      setModalOpen(false);
      setName('');
      setContact('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menambah anggota tim.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus anggota tim ini?') : true;
    if (!ok) return;
    try {
      await deleteCollabTeamMember(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
    } catch {
      // ignore
    }
  };

  const openContact = (raw: string | null) => {
    if (!raw) return;
    const cleaned = raw.replace(/[^0-9]/g, '');
    if (cleaned.length >= 9) {
      const waPhone = cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned;
      const url = `https://wa.me/${waPhone}`;
      if (Platform.OS === 'web') window.open(url, '_blank');
      else Linking.openURL(url);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Koordinasi Tim ({members.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Anggota tim kolaborasi lintas divisi & institusi</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setErrMsg(null);
            setModalOpen(true);
          }}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          <Feather name="user-plus" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Tambah Anggota</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#30B864" />
        </View>
      ) : members.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="users" size={28} color="#30B864" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada anggota tim tercatat</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#30B864] px-5 py-2.5 rounded-xl mt-3">
            <Text className="text-white text-xs font-bold">+ Tambah Anggota Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
          {members.map((t, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <View key={t.id} className={`flex-row items-center gap-3.5 px-5 py-4 ${i < members.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
                <View className="w-11 h-11 rounded-full items-center justify-center shrink-0" style={{ backgroundColor: `${color}20` }}>
                  <Text className="text-xs font-black" style={{ color }}>
                    {t.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-extrabold text-[#1E293B]">{t.name}</Text>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                    {t.role_title} • {t.division}{t.contact ? ` • ${t.contact}` : ''}
                  </Text>
                </View>
                {!!t.contact && (
                  <TouchableOpacity onPress={() => openContact(t.contact)} className="w-9 h-9 rounded-full bg-emerald-50 items-center justify-center">
                    <Feather name="message-circle" size={15} color="#059669" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleDelete(t.id)} className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center">
                  <Feather name="trash-2" size={14} color="#64748B" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Tambah Anggota Tim</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Lengkap</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Contoh: Bunda Sarah, M.Psi" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Peran / Jabatan</Text>
            <TextInput value={roleTitle} onChangeText={setRoleTitle} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Divisi / Institusi</Text>
            <TextInput value={division} onChangeText={setDivision} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Nomor WhatsApp (Opsional)</Text>
            <TextInput value={contact} onChangeText={setContact} placeholder="08xxxxxxxxxx" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            {errMsg && <Text className="text-xs text-rose-600 font-semibold mb-3">{errMsg}</Text>}
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center">
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={saving} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center">
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Anggota'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
