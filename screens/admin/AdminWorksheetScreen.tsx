import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  WorksheetData,
  fetchAllWorksheetsAdmin,
  createWorksheet,
  updateWorksheet,
  deleteWorksheet,
  uploadWorksheetFile,
} from '../../lib/data';

export default function AdminWorksheetScreen({ user }: { user: UserProfile }) {
  const [worksheets, setWorksheets] = useState<WorksheetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorksheetData | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [ageGroup, setAgeGroup] = useState('Usia 2-5 Tahun');
  const [pages, setPages] = useState('12');
  const [fileUrl, setFileUrl] = useState('');
  const [isActive, setIsActive] = useState(true);

  const loadWorksheets = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchAllWorksheetsAdmin();
      setWorksheets(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memuat daftar worksheet dari Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorksheets();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setCategory('Mini Stimulation');
    setAgeGroup('Usia 2-5 Tahun');
    setPages('12');
    setFileUrl('');
    setIsActive(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (w: WorksheetData) => {
    setEditing(w);
    setTitle(w.title);
    setCategory(w.category);
    setAgeGroup(w.age_group);
    setPages(String(w.pages));
    setFileUrl(w.file_url || '');
    setIsActive(w.is_active ?? true);
    setFormError(null);
    setModalOpen(true);
  };

  const handlePickFile = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      Alert.alert('Info', 'Pilih file dari folder tersedia di versi Web Admin.');
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,image/*';
    input.onchange = async (e: any) => {
      const file: File | undefined = e?.target?.files?.[0];
      if (!file) return;
      if (file.size > 15 * 1024 * 1024) {
        setFormError('Ukuran file maksimal 15 MB.');
        return;
      }

      setFormError(null);
      setUploading(true);
      try {
        const publicUrl = await uploadWorksheetFile(file, file.name);
        setFileUrl(publicUrl);
      } catch (err: any) {
        setFormError(
          err?.message || 'Gagal mengunggah file. Pastikan bucket Storage "worksheets" sudah dibuat (jalankan 0007).'
        );
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    setFormError(null);
    if (!title.trim() || !category.trim() || !ageGroup.trim()) {
      setFormError('Judul, Kategori, dan Kelompok Usia wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const pageNum = parseInt(pages.replace(/[^0-9]/g, ''), 10) || 1;
      if (editing) {
        await updateWorksheet(editing.id, {
          title,
          category,
          age_group: ageGroup,
          pages: pageNum,
          file_url: fileUrl || null,
          is_active: isActive,
        });
      } else {
        await createWorksheet({
          title,
          category,
          age_group: ageGroup,
          pages: pageNum,
          file_url: fileUrl || null,
          is_active: isActive,
        });
      }
      setModalOpen(false);
      await loadWorksheets();
    } catch (err: any) {
      setFormError(err?.message || 'Gagal menyimpan worksheet.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (w: WorksheetData) => {
    setTogglingId(w.id);
    try {
      const next = !(w.is_active ?? true);
      await updateWorksheet(w.id, { is_active: next });
      setWorksheets((prev) => prev.map((item) => (item.id === w.id ? { ...item, is_active: next } : item)));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mengubah status worksheet.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = (w: WorksheetData) => {
    const run = async () => {
      setSaving(true);
      try {
        await deleteWorksheet(w.id);
        setModalOpen(false);
        await loadWorksheets();
      } catch (err: any) {
        setFormError(err?.message || 'Gagal menghapus worksheet.');
      } finally {
        setSaving(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Hapus worksheet "${w.title}" secara permanen?`)) run();
    } else {
      Alert.alert('Hapus Worksheet', `Hapus worksheet "${w.title}" secara permanen?`, [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: run },
      ]);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6 flex-wrap gap-3">
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Kelola Worksheet</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">
            Unggah & kelola materi printable PDF untuk Orang Tua
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            onPress={loadWorksheets}
            className="bg-white border border-gray-200 px-3.5 py-2.5 rounded-xl flex-row items-center gap-1.5 shadow-xs hover:bg-gray-50 transition"
          >
            <Feather name="refresh-cw" size={13} color="#4B5563" />
            <Text className="text-xs font-bold text-gray-700">Segarkan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openAdd}
            className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
          >
            <Feather name="upload" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Unggah Worksheet</Text>
          </TouchableOpacity>
        </View>
      </View>

      {errorMsg && (
        <View className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 mb-4 flex-row items-center gap-2">
          <Feather name="alert-circle" size={16} color="#DC2626" />
          <Text className="text-xs text-rose-700 font-semibold flex-1">{errorMsg}</Text>
        </View>
      )}

      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
        {loading ? (
          <View className="py-12 items-center justify-center">
            <ActivityIndicator size="small" color="#C81E45" />
            <Text className="text-xs text-gray-500 font-medium mt-2">Memuat worksheet...</Text>
          </View>
        ) : worksheets.length === 0 ? (
          <View className="py-12 items-center justify-center px-6">
            <Feather name="file-text" size={30} color="#CBD5E1" />
            <Text className="text-sm font-bold text-gray-700 mt-3">Belum ada worksheet</Text>
            <Text className="text-xs text-gray-500 mt-1 text-center">
              Klik "Unggah Worksheet" untuk menambahkan file PDF printable baru.
            </Text>
          </View>
        ) : (
          worksheets.map((w, i) => {
            const active = w.is_active ?? true;
            return (
              <View
                key={w.id}
                className={`flex-row items-center gap-3.5 px-5 py-4 ${
                  i < worksheets.length - 1 ? 'border-b border-[#F1F5F9]' : ''
                }`}
              >
                <View className="w-11 h-11 rounded-xl bg-[#30B864]/10 items-center justify-center shrink-0">
                  <Feather name="file-text" size={19} color="#30B864" />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{w.title}</Text>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5" numberOfLines={1}>
                    {w.category} • {w.age_group} • {w.pages} halaman {w.file_url ? '• File Tersedia' : ''}
                  </Text>
                </View>
                {w.file_url ? (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(w.file_url!).catch(() => {})}
                    className="w-9 h-9 rounded-full bg-blue-50 items-center justify-center"
                  >
                    <Feather name="download" size={15} color="#2563EB" />
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  onPress={() => handleToggleActive(w)}
                  disabled={togglingId === w.id}
                  className={`px-3 py-1 rounded-full ${active ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-100 border border-gray-200'}`}
                >
                  {togglingId === w.id ? (
                    <ActivityIndicator size="small" color="#059669" />
                  ) : (
                    <Text className={`text-[10px] font-bold ${active ? 'text-emerald-700' : 'text-gray-500'}`}>
                      {active ? 'Aktif' : 'Nonaktif'}
                    </Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => openEdit(w)}
                  className="w-9 h-9 rounded-full bg-[#C81E45]/10 items-center justify-center"
                >
                  <Feather name="edit-3" size={15} color="#C81E45" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => confirmDelete(w)}
                  className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                >
                  <Feather name="trash-2" size={15} color="#EF4444" />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>

      {/* MODAL TAMBAH / EDIT WORKSHEET */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/60 items-center justify-center p-4">
          <View className="bg-white w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl max-h-[90vh]">
            <View className="px-6 py-4 border-b border-gray-100 flex-row items-center justify-between bg-[#FAF6F0]/60">
              <Text className="text-base font-black text-[#132A5E]">
                {editing ? 'Ubah Worksheet' : 'Unggah Worksheet Baru'}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#4B5563" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
              {formError && (
                <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 mb-4 flex-row items-center gap-2">
                  <Feather name="alert-circle" size={14} color="#DC2626" />
                  <Text className="text-xs text-rose-700 font-semibold flex-1">{formError}</Text>
                </View>
              )}

              <View className="flex-col gap-3.5">
                <View>
                  <Text className="text-xs font-bold text-gray-700 mb-1">Judul Worksheet *</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Contoh: Focus & Sensory Tracer Kit (PDF)"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                  />
                </View>

                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-gray-700 mb-1">Kategori *</Text>
                    <TextInput
                      value={category}
                      onChangeText={setCategory}
                      placeholder="Contoh: Art & Craft"
                      placeholderTextColor="#9CA3AF"
                      className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-gray-700 mb-1">Kelompok Usia *</Text>
                    <TextInput
                      value={ageGroup}
                      onChangeText={setAgeGroup}
                      placeholder="Usia 3-5 Tahun"
                      placeholderTextColor="#9CA3AF"
                      className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                    />
                  </View>
                </View>

                <View>
                  <Text className="text-xs font-bold text-gray-700 mb-1">Jumlah Halaman</Text>
                  <TextInput
                    value={pages}
                    onChangeText={setPages}
                    keyboardType="numeric"
                    placeholder="12"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                  />
                </View>

                <View>
                  <Text className="text-xs font-bold text-gray-700 mb-1.5">File PDF / Gambar Worksheet</Text>
                  <TouchableOpacity
                    onPress={handlePickFile}
                    disabled={uploading}
                    className="bg-[#132A5E]/5 border border-dashed border-[#132A5E]/30 rounded-xl py-3 px-4 flex-row items-center justify-center gap-2 mb-2"
                  >
                    {uploading ? (
                      <>
                        <ActivityIndicator size="small" color="#132A5E" />
                        <Text className="text-xs font-bold text-[#132A5E]">Mengunggah file...</Text>
                      </>
                    ) : (
                      <>
                        <Feather name="upload" size={14} color="#132A5E" />
                        <Text className="text-xs font-bold text-[#132A5E]">
                          {fileUrl ? 'Ganti File PDF/Gambar dari Folder' : 'Pilih File PDF/Gambar dari Folder'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  <TextInput
                    value={fileUrl}
                    onChangeText={setFileUrl}
                    placeholder="Atau tempel URL PDF: https://..."
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-[11px] text-gray-700 font-medium"
                  />
                </View>

                <TouchableOpacity
                  onPress={() => setIsActive(!isActive)}
                  className="flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
                >
                  <View>
                    <Text className="text-xs font-bold text-[#132A5E]">Tampilkan untuk Orang Tua</Text>
                    <Text className="text-[10px] text-gray-500">Worksheet aktif bisa diunduh di Dashboard Orang Tua</Text>
                  </View>
                  <View className={`px-3 py-1 rounded-full ${isActive ? 'bg-emerald-600' : 'bg-gray-300'}`}>
                    <Text className="text-white text-[10px] font-black">{isActive ? 'AKTIF' : 'NONAKTIF'}</Text>
                  </View>
                </TouchableOpacity>
              </View>

              <View className="flex-row gap-2.5 mt-6">
                {editing && (
                  <TouchableOpacity
                    onPress={() => confirmDelete(editing)}
                    disabled={saving}
                    className="bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl items-center justify-center"
                  >
                    <Feather name="trash-2" size={16} color="#DC2626" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={handleSave}
                  disabled={saving}
                  className="flex-1 bg-[#C81E45] hover:bg-[#9F1239] py-3 rounded-xl items-center justify-center flex-row gap-2"
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Feather name="save" size={15} color="#FFFFFF" />
                      <Text className="text-white text-xs font-black">
                        {editing ? 'Simpan Perubahan' : 'Simpan Worksheet'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
