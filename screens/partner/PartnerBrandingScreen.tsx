import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchSharedDocuments,
  createSharedDocument,
  deleteSharedDocument,
  uploadSharedDocumentFile,
  SharedDocumentData,
} from '../../lib/data';

const COLORS = ['#C81E45', '#2DA9E9', '#8B5CF6', '#30B864', '#F77712', '#64748B'];

export default function PartnerBrandingScreen({ user }: { user: UserProfile }) {
  const [items, setItems] = useState<SharedDocumentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Aset Promosi');
  const [fileType, setFileType] = useState('PNG');
  const [fileSize, setFileSize] = useState('-');
  const [fileUrl, setFileUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchSharedDocuments('partner_branding');
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePickFile = () => {
    if (Platform.OS !== 'web') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(true);
      setErrMsg(null);
      try {
        const url = await uploadSharedDocumentFile(file, file.name, 'branding');
        setFileUrl(url);
        const ext = (file.name.split('.').pop() || 'FILE').toUpperCase();
        setFileType(ext);
        setFileSize(`${(file.size / 1024 / 1024).toFixed(2)} MB`);
        if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ''));
      } catch (e: any) {
        setErrMsg(e?.message || 'Gagal upload aset ke Storage bucket shared-docs.');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrMsg('Nama materi branding wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createSharedDocument({
        ownerId: user?.id || null,
        ownerName: user?.parentName || 'Mitra',
        scope: 'partner_branding',
        title,
        category,
        fileType,
        fileSize,
        fileUrl: fileUrl.trim() || null,
      });
      setModalOpen(false);
      setTitle('');
      setFileUrl('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menyimpan aset branding.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus aset branding ini?') : true;
    if (!ok) return;
    try {
      await deleteSharedDocument(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Materi Branding ({items.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Aset promosi & materi pemasaran resmi tersimpan di Supabase</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setErrMsg(null);
            setModalOpen(true);
          }}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          <Feather name="upload" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Unggah Aset</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#C81E45" />
        </View>
      ) : items.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="image" size={28} color="#C81E45" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada aset branding diunggah</Text>
          <Text className="text-xs text-gray-500 text-center mt-1 mb-4">Unggah logo, poster, atau katalog PDF agar seluruh mitra bisa mengunduhnya.</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#C81E45] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Unggah Aset Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          {items.map((m, idx) => {
            const color = COLORS[idx % COLORS.length];
            return (
              <View key={m.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden" style={{ width: '31%', minWidth: 230 }}>
                <View className="h-24 items-center justify-center" style={{ backgroundColor: `${color}1A` }}>
                  <Feather name="image" size={30} color={color} />
                </View>
                <View className="p-4">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="text-sm font-extrabold text-[#1E293B] flex-1" numberOfLines={1}>{m.title}</Text>
                    <TouchableOpacity onPress={() => handleDelete(m.id)}>
                      <Feather name="trash-2" size={13} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{m.category} • {m.file_size}</Text>
                  <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-[#F1F5F9]">
                    <Text className="text-[10px] font-bold text-gray-400">{m.file_type}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        if (!m.file_url) return;
                        if (Platform.OS === 'web') window.open(m.file_url, '_blank');
                        else Linking.openURL(m.file_url);
                      }}
                      className="bg-[#C81E45] px-3.5 py-1.5 rounded-full flex-row items-center gap-1"
                    >
                      <Feather name="download" size={12} color="#FFFFFF" />
                      <Text className="text-white text-[10px] font-bold">Unduh</Text>
                    </TouchableOpacity>
                  </View>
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
              <Text className="text-lg font-extrabold text-[#132A5E]">Unggah Materi Branding</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Aset</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Katalog Program Kelas 2026" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Kategori</Text>
            <TextInput value={category} onChangeText={setCategory} placeholder="Poster / Logo / Katalog" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <TouchableOpacity
              disabled={uploading}
              onPress={handlePickFile}
              className="border border-dashed border-[#C81E45] bg-rose-50/40 rounded-xl p-4 items-center justify-center mb-3 flex-row gap-2"
            >
              {uploading ? <ActivityIndicator size="small" color="#C81E45" /> : <Feather name="folder" size={16} color="#C81E45" />}
              <Text className="text-xs font-bold text-[#C81E45]">
                {uploading ? 'Mengunggah...' : fileUrl ? `Terunggah (${fileType} • ${fileSize})` : 'Pilih File dari Folder'}
              </Text>
            </TouchableOpacity>
            {errMsg && <Text className="text-xs text-rose-600 font-semibold mb-3">{errMsg}</Text>}
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center">
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={saving || uploading} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center">
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Aset'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
