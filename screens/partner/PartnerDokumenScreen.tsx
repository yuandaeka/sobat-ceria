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

const COLORS = ['#C81E45', '#2DA9E9', '#30B864', '#F77712', '#8B5CF6'];

export default function PartnerDokumenScreen({ user }: { user: UserProfile }) {
  const [docs, setDocs] = useState<SharedDocumentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Perjanjian');
  const [fileType, setFileType] = useState('PDF');
  const [fileSize, setFileSize] = useState('-');
  const [fileUrl, setFileUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchSharedDocuments('partner_doc');
      setDocs(data);
    } catch {
      setDocs([]);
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
        const url = await uploadSharedDocumentFile(file, file.name, 'partner-docs');
        setFileUrl(url);
        const ext = (file.name.split('.').pop() || 'PDF').toUpperCase();
        setFileType(ext);
        setFileSize(`${(file.size / 1024 / 1024).toFixed(2)} MB`);
        if (!title.trim()) setTitle(file.name);
      } catch (e: any) {
        setErrMsg(e?.message || 'Gagal upload dokumen ke Storage bucket shared-docs.');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrMsg('Nama dokumen wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createSharedDocument({
        ownerId: user?.id || null,
        ownerName: user?.parentName || 'Mitra',
        scope: 'partner_doc',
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
      setErrMsg(e?.message || 'Gagal menyimpan dokumen mitra.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus dokumen ini?') : true;
    if (!ok) return;
    try {
      await deleteSharedDocument(id);
      setDocs((prev) => prev.filter((x) => x.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Dokumen Mitra ({docs.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Kontrak, panduan, dan berkas kemitraan di Supabase</Text>
        </View>
        <TouchableOpacity
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
          onPress={() => {
            setErrMsg(null);
            setModalOpen(true);
          }}
        >
          <Feather name="upload" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Unggah Dokumen</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#C81E45" />
        </View>
      ) : docs.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="folder" size={28} color="#C81E45" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada dokumen mitra</Text>
          <Text className="text-xs text-gray-500 mt-1 mb-4">Unggah kontrak, katalog harga, atau formulir kemitraan.</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#C81E45] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Unggah Dokumen Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
          {docs.map((d, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <View key={d.id} className={`flex-row items-center gap-4 px-5 py-4 ${i < docs.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
                <View className="w-11 h-11 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${color}1A` }}>
                  <Feather name="file-text" size={20} color={color} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{d.title}</Text>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                    {d.category} • {d.file_type} • {d.file_size}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    if (!d.file_url) return;
                    if (Platform.OS === 'web') window.open(d.file_url, '_blank');
                    else Linking.openURL(d.file_url);
                  }}
                  className="w-9 h-9 rounded-full bg-[#C81E45]/10 items-center justify-center"
                >
                  <Feather name="download" size={15} color="#C81E45" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(d.id)} className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center">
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
              <Text className="text-lg font-extrabold text-[#132A5E]">Unggah Dokumen Mitra</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Dokumen</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Kontrak Mitra 2026.pdf" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
            <Text className="text-xs font-bold text-[#132A5E] mb-1">Kategori</Text>
            <TextInput value={category} onChangeText={setCategory} placeholder="Perjanjian / Panduan / Katalog" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />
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
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Dokumen'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
