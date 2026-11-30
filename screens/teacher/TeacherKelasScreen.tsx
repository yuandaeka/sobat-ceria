import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchAllCoursesAdmin,
  fetchAllOrdersAdmin,
  createCourse,
  updateCourse,
  AdminCourseData,
  OrderData,
} from '../../lib/data';

const CARD_STYLES = [
  { color: '#3B82F6', icon: 'activity' },
  { color: '#2DA9E9', icon: 'cpu' },
  { color: '#8B5CF6', icon: 'pen-tool' },
  { color: '#F77712', icon: 'shopping-bag' },
  { color: '#30B864', icon: 'smile' },
  { color: '#C81E45', icon: 'book-open' },
];

export default function TeacherKelasScreen({ user }: { user: UserProfile }) {
  const teacherName = user?.parentName || 'Kak Guru';
  const [courses, setCourses] = useState<AdminCourseData[]>([]);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Stimulasi');
  const [ageRange, setAgeRange] = useState('Usia 2-5 Thn');
  const [price, setPrice] = useState('65000');
  const [seats, setSeats] = useState('12');
  const [facilitator, setFacilitator] = useState(teacherName);
  const [description, setDescription] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [cData, oData] = await Promise.all([
        fetchAllCoursesAdmin(),
        fetchAllOrdersAdmin().catch(() => [] as OrderData[]),
      ]);
      setCourses(cData);
      setOrders(oData);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Stimulasi');
    setAgeRange('Usia 2-5 Thn');
    setPrice('65000');
    setSeats('12');
    setFacilitator(teacherName);
    setDescription('');
    setErrMsg(null);
    setModalOpen(true);
  };

  const openEdit = (c: AdminCourseData) => {
    setEditingId(c.id);
    setTitle(c.title);
    setCategory(c.category);
    setAgeRange(c.ageRange);
    setPrice(String(c.price));
    setSeats(String(c.seats));
    setFacilitator(c.facilitator || teacherName);
    setDescription(c.description);
    setErrMsg(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrMsg('Nama kelas wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      if (editingId) {
        await updateCourse(editingId, {
          title,
          category,
          ageRange,
          price: Number(price) || 0,
          seats: Number(seats) || 10,
          facilitator,
          description,
        });
      } else {
        await createCourse({
          title,
          category,
          ageRange,
          price: Number(price) || 0,
          seats: Number(seats) || 10,
          facilitator,
          description,
          isActive: true,
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menyimpan data kelas.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Kelas Saya ({courses.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Program kelas Sobat Ceria yang tersinkron langsung dengan Supabase</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity onPress={loadData} className="bg-white border border-[#E2E8F0] px-3 py-2.5 rounded-xl">
            <Feather name="refresh-cw" size={14} color="#132A5E" />
          </TouchableOpacity>
          <TouchableOpacity onPress={openAdd} className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition">
            <Feather name="plus" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Buat Kelas</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#8B22C0" />
          <Text className="text-xs text-gray-400 mt-2">Memuat daftar kelas...</Text>
        </View>
      ) : (
        <View className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          {courses.map((c, idx) => {
            const st = CARD_STYLES[idx % CARD_STYLES.length];
            const enrolledCount = orders.filter((o) => o.course_id === c.id).length;
            return (
              <View
                key={c.id}
                className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-start gap-4"
                style={{ width: '48%', minWidth: 280 }}
              >
                <View className="w-12 h-12 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${st.color}1A` }}>
                  <Feather name={st.icon as any} size={22} color={st.color} />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="text-sm font-extrabold text-[#1E293B] flex-1" numberOfLines={1}>{c.title}</Text>
                    <View className={`px-2 py-0.5 rounded-full ${c.isActive ? 'bg-emerald-50' : 'bg-gray-100'}`}>
                      <Text className={`text-[9px] font-bold ${c.isActive ? 'text-emerald-700' : 'text-gray-500'}`}>
                        {c.isActive ? 'Aktif' : 'Nonaktif'}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{c.category} • {c.ageRange}</Text>
                  <Text className="text-[11px] text-gray-400 mt-1" numberOfLines={1}>
                    Fasilitator: {c.facilitator || 'Tim Sobat Ceria'}
                  </Text>
                  <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-[#F1F5F9]">
                    <View className="flex-row items-center gap-1.5">
                      <Feather name="users" size={12} color="#94A3B8" />
                      <Text className="text-[11px] text-gray-500 font-medium">{enrolledCount} pendaftar / {c.seats} kuota</Text>
                    </View>
                    <Text className="text-[11px] font-extrabold text-[#C81E45]">
                      Rp {Number(c.price || 0).toLocaleString('id-ID')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => openEdit(c)}
                    className="mt-3 bg-[#8B22C0]/10 py-2.5 rounded-xl items-center justify-center"
                  >
                    <Text className="text-[#8B22C0] text-xs font-bold">Edit Detail Kelas</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal Tambah / Edit Kelas */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">{editingId ? 'Edit Detail Kelas' : 'Buat Program Kelas Baru'}</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Kelas</Text>
              <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Sensory Play Class" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Kategori</Text>
                  <TextInput value={category} onChangeText={setCategory} placeholder="Stimulasi" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Rentang Usia</Text>
                  <TextInput value={ageRange} onChangeText={setAgeRange} placeholder="Usia 2-5 Thn" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
              </View>

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Harga (Rp)</Text>
                  <TextInput value={price} onChangeText={setPrice} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Kuota Murid</Text>
                  <TextInput value={seats} onChangeText={setSeats} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
              </View>

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Fasilitator</Text>
              <TextInput value={facilitator} onChangeText={setFacilitator} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Deskripsi Singkat</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                placeholder="Fokus stimulasi dan aktivitas kelas..."
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3"
                style={{ minHeight: 75, textAlignVertical: 'top' }}
              />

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
              <TouchableOpacity disabled={saving} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center flex-row justify-center gap-2">
                {saving && <ActivityIndicator size="small" color="#FFFFFF" />}
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Kelas'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
