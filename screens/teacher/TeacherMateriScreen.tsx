import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchAllWorksheetsAdmin,
  createWorksheet,
  deleteWorksheet,
  uploadWorksheetFile,
  WorksheetData,
} from '../../lib/data';

const ITEM_STYLES = [
  { color: '#3B82F6', icon: 'file-text' },
  { color: '#2DA9E9', icon: 'cpu' },
  { color: '#8B5CF6', icon: 'type' },
  { color: '#F77712', icon: 'scissors' },
  { color: '#30B864', icon: 'book' },
];

export default function TeacherMateriScreen({ user }: { user: UserProfile }) {
  const [items, setItems] = useState<WorksheetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Science Class');
  const [ageGroup, setAgeGroup] = useState('Usia 2-5 Thn');
  const [pages, setPages] = useState('10');
  const [fileUrl, setFileUrl] = useState('');

  const loadMateri = async () => {
    setLoading(true);
    try {
      const data = await fetchAllWorksheetsAdmin();
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMateri();
  }, []);

  const handlePickFile = () => {
    if (Platform.OS !== 'web') {
      alert('Pilih file dari folder tersedia di versi web.');
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf,image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(true);
      setErrMsg(null);
      try {
        const publicUrl = await uploadWorksheetFile(file, file.name);
        setFileUrl(publicUrl);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, ''));
        }
      } catch (e: any) {
        setErrMsg(e?.message || 'Gagal upload file ke Storage bucket worksheets.');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrMsg('Judul materi / worksheet wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createWorksheet({
        title,
        category,
        age_group: ageGroup,
        pages: Number(pages) || 1,
        file_url: fileUrl.trim() || null,
        is_active: true,
      });
      setModalOpen(false);
      setTitle('');
      setFileUrl('');
      await loadMateri();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menyimpan materi ke database.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenFile = (url: string | null) => {
    if (!url) {
      if (Platform.OS === 'web') window.alert('File PDF belum diunggah untuk materi ini.');
      return;
    }
    if (Platform.OS === 'web') window.open(url, '_blank');
    else Linking.openURL(url);
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus materi/worksheet ini?') : true;
    if (!ok) return;
    try {
      await deleteWorksheet(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Materi & Worksheet ({items.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Unggah materi PDF untuk murid — otomatis sinkron ke Admin & Orang Tua</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity onPress={loadMateri} className="bg-white border border-[#E2E8F0] px-3 py-2.5 rounded-xl">
            <Feather name="refresh-cw" size={14} color="#132A5E" />
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
            onPress={() => {
              setErrMsg(null);
              setModalOpen(true);
            }}
          >
            <Feather name="upload" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Unggah Materi</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#8B22C0" />
          <Text className="text-xs text-gray-400 mt-2">Memuat materi & worksheet...</Text>
        </View>
      ) : items.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="file-text" size={28} color="#94A3B8" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada materi terunggah</Text>
          <Text className="text-xs text-gray-500 mt-1 mb-4">Klik "Unggah Materi" untuk menambahkan modul belajar PDF.</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#8B22C0] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Unggah Materi Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
          {items.map((m, i) => {
            const st = ITEM_STYLES[i % ITEM_STYLES.length];
            return (
              <View key={m.id} className={`flex-row items-center gap-4 px-5 py-4 ${i < items.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
                <View className="w-11 h-11 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${st.color}1A` }}>
                  <Feather name={st.icon as any} size={20} color={st.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{m.title}</Text>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                    {m.category} • {m.age_group} • {m.pages} halaman
                  </Text>
                </View>
                <View className={`px-2.5 py-1 rounded-md ${m.file_url ? 'bg-emerald-50' : 'bg-gray-50'}`}>
                  <Text className={`text-[10px] font-bold ${m.file_url ? 'text-emerald-700' : 'text-gray-400'}`}>
                    {m.file_url ? 'PDF Siap' : 'Draft'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleOpenFile(m.file_url)}
                  className="w-9 h-9 rounded-full bg-[#C81E45]/10 items-center justify-center"
                >
                  <Feather name="download" size={15} color="#C81E45" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(m.id)}
                  className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                >
                  <Feather name="trash-2" size={14} color="#64748B" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal Unggah Materi */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Unggah Materi / Worksheet</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-[#132A5E] mb-1">Judul Materi</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Contoh: Panduan Eksperimen STEAM"
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3"
              />

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Kategori / Kelas</Text>
                  <TextInput value={category} onChangeText={setCategory} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Usia</Text>
                  <TextInput value={ageGroup} onChangeText={setAgeGroup} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
              </View>

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Jumlah Halaman</Text>
              <TextInput value={pages} onChangeText={setPages} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <Text className="text-xs font-bold text-[#132A5E] mb-1.5">File PDF / Gambar</Text>
              <TouchableOpacity
                disabled={uploading}
                onPress={handlePickFile}
                className="border border-dashed border-[#8B22C0] bg-purple-50/50 rounded-xl p-4 items-center justify-center mb-2 flex-row gap-2"
              >
                {uploading ? <ActivityIndicator size="small" color="#8B22C0" /> : <Feather name="folder" size={16} color="#8B22C0" />}
                <Text className="text-xs font-bold text-[#8B22C0]">
                  {uploading ? 'Mengunggah ke Supabase Storage...' : fileUrl ? 'Ganti File dari Folder' : 'Pilih PDF / Gambar dari Folder'}
                </Text>
              </TouchableOpacity>
              {!!fileUrl && (
                <Text className="text-[10px] text-emerald-700 font-semibold mb-3" numberOfLines={1}>
                  Terunggah: {fileUrl}
                </Text>
              )}

              {errMsg && (
                <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 mb-3">
                  <Text className="text-xs text-rose-700 font-semibold">{errMsg}</Text>
                </View>
              )}
            </ScrollView>

            <View className="flex-row gap-3 mt-4">
              <TouchableOpacity onPress={() => setModalOpen(false)} className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center">
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={saving || uploading} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center flex-row justify-center gap-2">
                {saving && <ActivityIndicator size="small" color="#FFFFFF" />}
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Materi'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
