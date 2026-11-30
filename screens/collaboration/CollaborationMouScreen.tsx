import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchCollabMous,
  createCollabMou,
  updateCollabMouStatus,
  deleteCollabMou,
  uploadSharedDocumentFile,
  CollabMouData,
} from '../../lib/data';

const STATUS_OPTS = ['Menunggu TTD', 'Aktif', 'Kedaluwarsa'];

export default function CollaborationMouScreen({ user }: { user: UserProfile }) {
  const [mous, setMous] = useState<CollabMouData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [partyName, setPartyName] = useState('');
  const [signedDate, setSignedDate] = useState(new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }));
  const [fileUrl, setFileUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchCollabMous();
      setMous(data);
    } catch {
      setMous([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePickPdf = () => {
    if (Platform.OS !== 'web') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf,.doc,.docx';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(true);
      setErrMsg(null);
      try {
        const url = await uploadSharedDocumentFile(file, file.name, 'mous');
        setFileUrl(url);
      } catch (e: any) {
        setErrMsg(e?.message || 'Gagal upload dokumen MoU.');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!title.trim() || !partyName.trim()) {
      setErrMsg('Judul MoU dan nama pihak institusi wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createCollabMou({
        ownerId: user?.id || null,
        ownerName: user?.parentName || 'Tim Kolaborasi',
        title,
        partyName,
        signedDate,
        status: 'Menunggu TTD',
        fileUrl: fileUrl.trim() || null,
      });
      setModalOpen(false);
      setTitle('');
      setPartyName('');
      setFileUrl('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal mengajukan MoU.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: string, next: string) => {
    try {
      await updateCollabMouStatus(id, next);
      setMous((prev) => prev.map((m) => (m.id === id ? { ...m, status: next } : m)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus data MoU ini?') : true;
    if (!ok) return;
    try {
      await deleteCollabMou(id);
      setMous((prev) => prev.filter((m) => m.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">MoU & Kerja Sama ({mous.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Kelola dokumen perjanjian dan status tanda tangan di Supabase</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setErrMsg(null);
            setModalOpen(true);
          }}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          <Feather name="plus" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Ajukan MoU</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#F59E0B" />
        </View>
      ) : mous.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="briefcase" size={28} color="#F59E0B" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada MoU tercatat</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#C81E45] px-5 py-2.5 rounded-xl mt-3">
            <Text className="text-white text-xs font-bold">+ Ajukan MoU Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
          {mous.map((m, i) => (
            <View key={m.id} className={`flex-row items-center gap-3 px-5 py-4 ${i < mous.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`} style={{ flexWrap: 'wrap' }}>
              <View className={`w-11 h-11 rounded-xl items-center justify-center shrink-0 ${m.status === 'Menunggu TTD' ? 'bg-[#F59E0B]' : 'bg-gray-50'}`}>
                <Feather name="briefcase" size={19} color={m.status === 'Menunggu TTD' ? '#FFFFFF' : '#64748B'} />
              </View>
              <View className="flex-1" style={{ minWidth: 180 }}>
                <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{m.title}</Text>
                <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{m.party_name} • {m.signed_date}</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                {STATUS_OPTS.map((opt) => {
                  const active = m.status === opt;
                  const bg = opt === 'Aktif' ? 'bg-emerald-500' : opt === 'Menunggu TTD' ? 'bg-amber-500' : 'bg-rose-500';
                  return (
                    <TouchableOpacity key={opt} onPress={() => handleStatus(m.id, opt)} className={`px-2.5 py-1 rounded-full ${active ? bg : 'bg-gray-100'}`}>
                      <Text className={`text-[10px] font-bold ${active ? 'text-white' : 'text-gray-500'}`}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
                {!!m.file_url && (
                  <TouchableOpacity
                    onPress={() => {
                      if (Platform.OS === 'web') window.open(m.file_url!, '_blank');
                      else Linking.openURL(m.file_url!);
                    }}
                    className="w-8 h-8 rounded-full bg-[#C81E45]/10 items-center justify-center ml-1"
                  >
                    <Feather name="download" size={14} color="#C81E45" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleDelete(m.id)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                  <Feather name="trash-2" size={13} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Ajukan MoU / Kerja Sama</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Judul MoU</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Kerja Sama FKIP UMS" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Institusi / Pihak Mitra</Text>
            <TextInput value={partyName} onChangeText={setPartyName} placeholder="Contoh: Universitas Muhammadiyah Surakarta" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Tanggal Pengajuan / TTD</Text>
            <TextInput value={signedDate} onChangeText={setSignedDate} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <TouchableOpacity
              disabled={uploading}
              onPress={handlePickPdf}
              className="border border-dashed border-[#C81E45] bg-rose-50/40 rounded-xl p-3.5 items-center justify-center mb-3 flex-row gap-2"
            >
              {uploading ? <ActivityIndicator size="small" color="#C81E45" /> : <Feather name="upload" size={15} color="#C81E45" />}
              <Text className="text-xs font-bold text-[#C81E45]">
                {uploading ? 'Mengunggah PDF...' : fileUrl ? 'Draft MoU Terunggah (Ganti)' : 'Lampiran Draft MoU PDF (Opsional)'}
              </Text>
            </TouchableOpacity>
            {errMsg && <Text className="text-xs text-rose-600 font-semibold mb-3">{errMsg}</Text>}
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center">
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={saving || uploading} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center">
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan MoU'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
