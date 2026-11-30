import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, Image, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile, Course } from '../../types';
import {
  fetchVolunteerDocs,
  createVolunteerDoc,
  deleteVolunteerDoc,
  uploadVolunteerMedia,
  fetchCourses,
  VolunteerDocData,
} from '../../lib/data';

const COLORS = ['#3B82F6', '#2DA9E9', '#8B5CF6', '#F77712', '#30B864', '#C81E45'];

export default function VolunteerDokumentasiScreen({ user }: { user: UserProfile }) {
  const volunteerName = user?.parentName || 'Kak Relawan';
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const [docs, setDocs] = useState<VolunteerDocData[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [courseTitle, setCourseTitle] = useState('Science Class');
  const [activityDate, setActivityDate] = useState(todayLabel);
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [dData, cData] = await Promise.all([
        fetchVolunteerDocs(user?.id).catch(() => [] as VolunteerDocData[]),
        fetchCourses().catch(() => [] as Course[]),
      ]);
      setDocs(dData);
      setCourses(cData);
      if (cData.length > 0) setCourseTitle(cData[0].title);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handlePickPhoto = () => {
    if (Platform.OS !== 'web') {
      alert('Upload foto dari folder tersedia di versi web.');
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(true);
      setErrMsg(null);
      try {
        const url = await uploadVolunteerMedia(file, file.name);
        setMediaUrl(url);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, ''));
        }
      } catch (e: any) {
        setErrMsg(e?.message || 'Gagal upload foto ke Storage bucket volunteer-docs.');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrMsg('Judul dokumentasi wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createVolunteerDoc({
        volunteerId: user?.id || null,
        volunteerName,
        title,
        courseTitle,
        activityDate,
        caption,
        mediaUrl: mediaUrl.trim() || null,
      });
      setModalOpen(false);
      setTitle('');
      setCaption('');
      setMediaUrl('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menyimpan dokumentasi. Pastikan SQL migrasi Tahap 3 sudah dijalankan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus dokumentasi ini?') : true;
    if (!ok) return;
    try {
      await deleteVolunteerDoc(id);
      setDocs((prev) => prev.filter((d) => d.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Dokumentasi Kegiatan ({docs.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Unggah foto aktivitas pendampingan (+15 poin per unggahan)</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity onPress={loadData} className="bg-white border border-[#E2E8F0] px-3 py-2.5 rounded-xl">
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
            <Text className="text-white text-xs font-bold">Unggah Foto</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#C81E45" />
          <Text className="text-xs text-gray-400 mt-2">Memuat galeri dokumentasi...</Text>
        </View>
      ) : docs.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="camera" size={28} color="#C81E45" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada dokumentasi diunggah</Text>
          <Text className="text-xs text-gray-500 text-center mt-1 mb-4">
            Unggah foto kegiatan kelas yang Anda dampingi untuk meraih +15 poin & badge Dokumentator Ceria!
          </Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#C81E45] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Unggah Dokumentasi Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          {docs.map((d, idx) => {
            const color = COLORS[idx % COLORS.length];
            return (
              <View
                key={d.id}
                className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden"
                style={{ width: '31%', minWidth: 240 }}
              >
                <TouchableOpacity
                  onPress={() => {
                    if (d.media_url) {
                      if (Platform.OS === 'web') window.open(d.media_url, '_blank');
                      else Linking.openURL(d.media_url);
                    }
                  }}
                  className="h-36 items-center justify-center overflow-hidden"
                  style={{ backgroundColor: `${color}1A` }}
                >
                  {d.media_url ? (
                    <Image source={{ uri: d.media_url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  ) : (
                    <Feather name="image" size={34} color={color} />
                  )}
                </TouchableOpacity>
                <View className="p-4">
                  <View className="flex-row items-start justify-between gap-2">
                    <Text className="text-sm font-extrabold text-[#1E293B] flex-1" numberOfLines={1}>{d.title}</Text>
                    <TouchableOpacity onPress={() => handleDelete(d.id)}>
                      <Feather name="trash-2" size={14} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                  <Text className="text-[11px] font-bold text-[#C81E45] mt-0.5" numberOfLines={1}>{d.course_title}</Text>
                  {!!d.caption && (
                    <Text className="text-[11px] text-gray-500 mt-1" numberOfLines={2}>{d.caption}</Text>
                  )}
                  <View className="flex-row items-center justify-between mt-3 pt-2 border-t border-[#F1F5F9]">
                    <Text className="text-[10px] text-gray-400 font-medium">{d.activity_date}</Text>
                    <View className="bg-amber-50 px-2 py-0.5 rounded-full">
                      <Text className="text-[9px] font-bold text-amber-700">+15 Poin</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal Unggah Dokumentasi */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Unggah Dokumentasi Kegiatan</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-[#132A5E] mb-1">Judul Dokumentasi</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Contoh: Keseruan Eksperimen Sains"
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3"
              />

              {courses.length > 0 && (
                <>
                  <Text className="text-xs font-bold text-[#132A5E] mb-2">Program Kelas</Text>
                  <View className="flex-row gap-1.5 mb-3" style={{ flexWrap: 'wrap' }}>
                    {courses.map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => setCourseTitle(c.title)}
                        className={`px-3 py-1.5 rounded-xl border ${courseTitle === c.title ? 'bg-[#C81E45] border-[#C81E45]' : 'bg-gray-50 border-gray-200'}`}
                      >
                        <Text className={`text-[11px] font-bold ${courseTitle === c.title ? 'text-white' : 'text-gray-700'}`}>{c.title}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Tanggal Kegiatan</Text>
              <TextInput value={activityDate} onChangeText={setActivityDate} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Catatan Singkat (Opsional)</Text>
              <TextInput
                value={caption}
                onChangeText={setCaption}
                multiline
                numberOfLines={2}
                placeholder="Ceritakan momen seru di sesi ini..."
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3"
                style={{ minHeight: 65, textAlignVertical: 'top' }}
              />

              <Text className="text-xs font-bold text-[#132A5E] mb-1.5">Foto Kegiatan</Text>
              <TouchableOpacity
                disabled={uploading}
                onPress={handlePickPhoto}
                className="border border-dashed border-[#C81E45] bg-rose-50/40 rounded-xl p-4 items-center justify-center mb-2 flex-row gap-2"
              >
                {uploading ? <ActivityIndicator size="small" color="#C81E45" /> : <Feather name="camera" size={16} color="#C81E45" />}
                <Text className="text-xs font-bold text-[#C81E45]">
                  {uploading ? 'Mengunggah foto...' : mediaUrl ? 'Ganti Foto dari Folder' : 'Pilih Foto dari Folder'}
                </Text>
              </TouchableOpacity>
              {!!mediaUrl && (
                <Image source={{ uri: mediaUrl }} style={{ width: '100%', height: 140, borderRadius: 12, marginBottom: 10 }} resizeMode="cover" />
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
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Dokumentasi'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
