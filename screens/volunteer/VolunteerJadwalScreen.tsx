import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile, Course } from '../../types';
import {
  fetchVolunteerSchedules,
  createVolunteerSchedule,
  updateVolunteerScheduleStatus,
  deleteVolunteerSchedule,
  fetchCourses,
  VolunteerScheduleData,
} from '../../lib/data';

const STATUS_OPTS = ['Menunggu', 'Terjadwal', 'Selesai'];

export default function VolunteerJadwalScreen({ user }: { user: UserProfile }) {
  const volunteerName = user?.parentName || 'Kak Relawan';

  const [schedules, setSchedules] = useState<VolunteerScheduleData[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [taskTitle, setTaskTitle] = useState('Pendamping Kelas Stimulasi');
  const [courseTitle, setCourseTitle] = useState('Science Class');
  const [sessionDate, setSessionDate] = useState('Sabtu, 09.00');
  const [timeSlot, setTimeSlot] = useState('09.00 - 11.00 WIB');
  const [location, setLocation] = useState('Lab Tumbuh Kembang FKIP UMS Lt. 2');
  const [durationHours, setDurationHours] = useState('2');

  const loadData = async () => {
    setLoading(true);
    try {
      const [schData, cData] = await Promise.all([
        fetchVolunteerSchedules(user?.id).catch(() => [] as VolunteerScheduleData[]),
        fetchCourses().catch(() => [] as Course[]),
      ]);
      setSchedules(schData);
      setCourses(cData);
      if (cData.length > 0) {
        setCourseTitle(cData[0].title);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleCreate = async () => {
    if (!taskTitle.trim() || !sessionDate.trim()) {
      setErrMsg('Nama tugas dan tanggal wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createVolunteerSchedule({
        volunteerId: user?.id || null,
        volunteerName,
        taskTitle,
        courseTitle,
        sessionDate,
        timeSlot,
        location,
        durationHours: Number(durationHours) || 2,
        status: 'Terjadwal',
      });
      setModalOpen(false);
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal mengajukan jadwal. Pastikan SQL migrasi Tahap 3 sudah dijalankan.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: string, next: string) => {
    try {
      await updateVolunteerScheduleStatus(id, next);
      setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, status: next } : s)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus jadwal tugas ini?') : true;
    if (!ok) return;
    try {
      await deleteVolunteerSchedule(id);
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Jadwal Tugas ({schedules.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Ajukan & pantau jadwal pendampingan kelas Anda di Supabase</Text>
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
            <Text className="text-white text-xs font-bold">Ajukan Jadwal</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#C81E45" />
          <Text className="text-xs text-gray-400 mt-2">Memuat jadwal tugas...</Text>
        </View>
      ) : schedules.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="calendar" size={28} color="#C81E45" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada jadwal tugas</Text>
          <Text className="text-xs text-gray-500 text-center mt-1 mb-4">
            Klik "Ajukan Jadwal" untuk mendaftarkan diri mendampingi sesi kelas Sobat Ceria.
          </Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#C81E45] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Ajukan Jadwal Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-col gap-3">
          {schedules.map((j, idx) => {
            const isHighlighted = idx === 0 && j.status === 'Terjadwal';
            return (
              <View key={j.id} className={`rounded-2xl p-5 border ${isHighlighted ? 'bg-[#C81E45] border-[#C81E45] shadow-md' : 'bg-white border-[#F1F5F9] shadow-sm'}`}>
                <View className="flex-row items-start justify-between mb-3" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <View className="flex-1 pr-3" style={{ minWidth: 200 }}>
                    <Text className={`text-xs font-bold ${isHighlighted ? 'text-white/80' : 'text-gray-400'}`}>
                      {j.session_date} • {j.time_slot} ({j.duration_hours} jam)
                    </Text>
                    <Text className={`text-base font-extrabold mt-1 ${isHighlighted ? 'text-white' : 'text-[#132A5E]'}`}>
                      {j.task_title}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1.5">
                    {STATUS_OPTS.map((opt) => {
                      const activeOpt = j.status === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          onPress={() => handleStatus(j.id, opt)}
                          className={`px-2.5 py-1 rounded-full ${
                            activeOpt
                              ? isHighlighted
                                ? 'bg-white'
                                : opt === 'Selesai'
                                ? 'bg-emerald-500'
                                : opt === 'Terjadwal'
                                ? 'bg-[#C81E45]'
                                : 'bg-amber-500'
                              : isHighlighted
                              ? 'bg-white/15'
                              : 'bg-gray-100'
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold ${
                              activeOpt
                                ? isHighlighted
                                  ? 'text-[#C81E45]'
                                  : 'text-white'
                                : isHighlighted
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
                      className={`w-7 h-7 rounded-full items-center justify-center ml-1 ${isHighlighted ? 'bg-white/15' : 'bg-rose-50'}`}
                    >
                      <Feather name="trash-2" size={12} color={isHighlighted ? '#FFFFFF' : '#C81E45'} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View className={`flex-row items-center gap-3 ${isHighlighted ? 'border-t border-white/20 pt-3' : 'border-t border-[#F1F5F9] pt-3'}`} style={{ flexWrap: 'wrap' }}>
                  <View className={`flex-row items-center gap-1.5 ${isHighlighted ? 'bg-white/10 px-3 py-1.5 rounded-lg' : 'bg-gray-50 px-3 py-1.5 rounded-lg'}`}>
                    <Feather name="book-open" size={13} color={isHighlighted ? '#FFFFFF' : '#64748B'} />
                    <Text className={`text-[11px] font-bold ${isHighlighted ? 'text-white' : 'text-[#1E293B]'}`}>{j.course_title}</Text>
                  </View>
                  <View className={`flex-row items-center gap-1.5 flex-1 ${isHighlighted ? 'bg-white/10 px-3 py-1.5 rounded-lg' : 'bg-gray-50 px-3 py-1.5 rounded-lg'}`}>
                    <Feather name="map-pin" size={13} color={isHighlighted ? '#FFFFFF' : '#64748B'} />
                    <Text className={`text-[11px] font-medium ${isHighlighted ? 'text-white/90' : 'text-gray-500'}`} numberOfLines={1}>{j.location}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal Ajukan Jadwal */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Ajukan Jadwal Pendampingan</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
              {courses.length > 0 && (
                <>
                  <Text className="text-xs font-bold text-[#132A5E] mb-2">Pilih Kelas yang Didampingi</Text>
                  <View className="flex-row gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
                    {courses.map((c) => {
                      const active = courseTitle === c.title;
                      return (
                        <TouchableOpacity
                          key={c.id}
                          onPress={() => {
                            setCourseTitle(c.title);
                            setTaskTitle(`Pendamping ${c.title}`);
                          }}
                          className={`px-3 py-1.5 rounded-xl border ${active ? 'bg-[#C81E45] border-[#C81E45]' : 'bg-gray-50 border-gray-200'}`}
                        >
                          <Text className={`text-[11px] font-bold ${active ? 'text-white' : 'text-gray-700'}`}>{c.title}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Peran / Tugas</Text>
              <TextInput value={taskTitle} onChangeText={setTaskTitle} placeholder="Contoh: Pendamping Science Class" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Hari / Tanggal</Text>
                  <TextInput value={sessionDate} onChangeText={setSessionDate} placeholder="Sabtu, 27 Agu" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Jam Sesi</Text>
                  <TextInput value={timeSlot} onChangeText={setTimeSlot} placeholder="09.00 - 11.00" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
              </View>

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Lokasi</Text>
                  <TextInput value={location} onChangeText={setLocation} className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
                </View>
                <View style={{ width: 100 }}>
                  <Text className="text-xs font-bold text-[#132A5E] mb-1">Durasi (Jam)</Text>
                  <TextInput value={durationHours} onChangeText={setDurationHours} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm" />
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
              <TouchableOpacity disabled={saving} onPress={handleCreate} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center flex-row justify-center gap-2">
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
