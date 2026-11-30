import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile, Course } from '../../types';
import {
  fetchTeachingSchedules,
  createTeachingSchedule,
  updateTeachingScheduleStatus,
  deleteTeachingSchedule,
  fetchCourses,
  TeachingScheduleData,
} from '../../lib/data';

const STATUS_OPTIONS = ['Terjadwal', 'Hari Ini', 'Selesai'];

export default function TeacherJadwalScreen({ user }: { user: UserProfile }) {
  const teacherName = user?.parentName || 'Kak Guru';

  const [schedules, setSchedules] = useState<TeachingScheduleData[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [courseTitle, setCourseTitle] = useState('Science Class');
  const [courseId, setCourseId] = useState<string | null>(null);
  const [sessionDate, setSessionDate] = useState('Sabtu, 09.00');
  const [timeSlot, setTimeSlot] = useState('09.00 - 10.30 WIB');
  const [room, setRoom] = useState('Lab Tumbuh Kembang FKIP UMS Lt. 2');
  const [studentCount, setStudentCount] = useState('10');
  const [status, setStatus] = useState('Terjadwal');

  const loadData = async () => {
    setLoading(true);
    try {
      const [schData, cData] = await Promise.all([
        fetchTeachingSchedules(user?.id).catch(() => [] as TeachingScheduleData[]),
        fetchCourses().catch(() => [] as Course[]),
      ]);
      setSchedules(schData);
      setCourses(cData);
      if (cData.length > 0 && !courseId) {
        setCourseTitle(cData[0].title);
        setCourseId(cData[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleAdd = async () => {
    if (!courseTitle.trim() || !sessionDate.trim()) {
      setErrMsg('Nama kelas dan tanggal sesi wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createTeachingSchedule({
        teacherId: user?.id || null,
        teacherName,
        courseId,
        courseTitle,
        sessionDate,
        timeSlot,
        room,
        studentCount: Number(studentCount) || 10,
        status,
      });
      setModalOpen(false);
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menambah jadwal. Pastikan SQL migrasi Tahap 2 sudah dijalankan.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: string) => {
    try {
      await updateTeachingScheduleStatus(id, nextStatus);
      setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus jadwal mengajar ini?') : true;
    if (!ok) return;
    try {
      await deleteTeachingSchedule(id);
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Jadwal Mengajar ({schedules.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Kelola jadwal sesi mengajar Anda secara langsung ke Supabase</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity onPress={loadData} className="bg-white border border-[#E2E8F0] px-3 py-2.5 rounded-xl">
            <Feather name="refresh-cw" size={14} color="#132A5E" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setErrMsg(null);
              setModalOpen(true);
            }}
            className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
          >
            <Feather name="plus" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Tambah Jadwal</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#8B22C0" />
          <Text className="text-xs text-gray-400 mt-2">Memuat jadwal mengajar...</Text>
        </View>
      ) : schedules.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <View className="w-14 h-14 rounded-2xl bg-purple-50 items-center justify-center mb-3">
            <Feather name="calendar" size={24} color="#8B22C0" />
          </View>
          <Text className="text-sm font-extrabold text-[#132A5E]">Belum ada jadwal mengajar</Text>
          <Text className="text-xs text-gray-500 text-center mt-1 mb-4">
            Klik tombol "Tambah Jadwal" untuk mencatat sesi kelas minggu ini.
          </Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#8B22C0] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Tambah Jadwal Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-col gap-3">
          {schedules.map((j) => {
            const isToday = j.status === 'Hari Ini';
            return (
              <View key={j.id} className={`rounded-2xl p-5 border ${isToday ? 'bg-[#8B22C0] border-[#8B22C0] shadow-md' : 'bg-white border-[#F1F5F9] shadow-sm'}`}>
                <View className="flex-row items-start justify-between mb-3" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <View className="flex-1 pr-3" style={{ minWidth: 200 }}>
                    <Text className={`text-xs font-bold ${isToday ? 'text-white/80' : 'text-gray-400'}`}>
                      {j.session_date} • {j.time_slot}
                    </Text>
                    <Text className={`text-base font-extrabold mt-1 ${isToday ? 'text-white' : 'text-[#132A5E]'}`}>
                      {j.course_title}
                    </Text>
                    <Text className={`text-[11px] mt-0.5 ${isToday ? 'text-white/80' : 'text-gray-500'}`}>
                      Fasilitator: {j.teacher_name || teacherName} • Target {j.student_count} murid
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1.5">
                    {STATUS_OPTIONS.map((opt) => {
                      const activeOpt = j.status === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          onPress={() => handleStatusChange(j.id, opt)}
                          className={`px-2.5 py-1 rounded-full ${
                            activeOpt
                              ? isToday
                                ? 'bg-white'
                                : opt === 'Selesai'
                                ? 'bg-emerald-500'
                                : 'bg-[#8B22C0]'
                              : isToday
                              ? 'bg-white/15'
                              : 'bg-gray-100'
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold ${
                              activeOpt
                                ? isToday
                                  ? 'text-[#8B22C0]'
                                  : 'text-white'
                                : isToday
                                ? 'text-white/80'
                                : 'text-gray-500'
                            }`}
                          >
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                    <TouchableOpacity
                      onPress={() => handleDelete(j.id)}
                      className={`w-7 h-7 rounded-full items-center justify-center ml-1 ${isToday ? 'bg-white/15' : 'bg-rose-50'}`}
                    >
                      <Feather name="trash-2" size={12} color={isToday ? '#FFFFFF' : '#C81E45'} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View className={`flex-row items-center gap-1.5 ${isToday ? 'bg-white/10 px-3 py-2 rounded-lg' : 'bg-gray-50 px-3 py-2 rounded-lg'}`}>
                  <Feather name="map-pin" size={13} color={isToday ? '#FFFFFF' : '#64748B'} />
                  <Text className={`text-[11px] font-medium ${isToday ? 'text-white/90' : 'text-gray-500'}`}>{j.room}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal Tambah Jadwal */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Tambah Jadwal Mengajar</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
              {courses.length > 0 && (
                <>
                  <Text className="text-xs font-bold text-[#132A5E] mb-2">Pilih Program Kelas</Text>
                  <View className="flex-row gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
                    {courses.map((c) => {
                      const active = courseTitle === c.title;
                      return (
                        <TouchableOpacity
                          key={c.id}
                          onPress={() => {
                            setCourseTitle(c.title);
                            setCourseId(c.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl border ${active ? 'bg-[#8B22C0] border-[#8B22C0]' : 'bg-gray-50 border-gray-200'}`}
                        >
                          <Text className={`text-[11px] font-bold ${active ? 'text-white' : 'text-gray-700'}`}>{c.title}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Kelas</Text>
              <TextInput value={courseTitle} onChangeText={setCourseTitle} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Hari / Tanggal</Text>
                  <TextInput value={sessionDate} onChangeText={setSessionDate} placeholder="Rabu, 24 Agu" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Jam Sesi</Text>
                  <TextInput value={timeSlot} onChangeText={setTimeSlot} placeholder="13.00 - 14.30" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
              </View>

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Ruang / Lokasi</Text>
              <TextInput value={room} onChangeText={setRoom} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Target Murid</Text>
                  <TextInput value={studentCount} onChangeText={setStudentCount} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Status</Text>
                  <View className="flex-row gap-1.5 mt-1">
                    {STATUS_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => setStatus(opt)}
                        className={`px-2.5 py-1.5 rounded-lg ${status === opt ? 'bg-[#8B22C0]' : 'bg-gray-100'}`}
                      >
                        <Text className={`text-[10px] font-bold ${status === opt ? 'text-white' : 'text-gray-600'}`}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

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
              <TouchableOpacity disabled={saving} onPress={handleAdd} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center flex-row justify-center gap-2">
                {saving && <ActivityIndicator size="small" color="#FFFFFF" />}
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Jadwal'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
