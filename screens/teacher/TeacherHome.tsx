import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchAllCoursesAdmin,
  fetchTeachingSchedules,
  fetchAllStudents,
  fetchAllScreeningsAdmin,
  AdminCourseData,
  TeachingScheduleData,
  StudentCandidate,
} from '../../lib/data';

const FALLBACK_JADWAL = [
  { id: 'f1', kelas: 'Mini Stimulation Class', waktu: '09.00 - 10.30', murid: 12, status: 'Terjadwal', active: false },
  { id: 'f2', kelas: 'Science Class', waktu: '13.00 - 14.30', murid: 15, status: 'Hari Ini', active: true },
  { id: 'f3', kelas: 'Art and Craft Class', waktu: '10.00 - 11.30', murid: 8, status: 'Terjadwal', active: false },
];

const DAYS = [
  { day: 'Sen', date: '22' },
  { day: 'Sel', date: '23' },
  { day: 'Rab', date: '24', active: true },
  { day: 'Kam', date: '25' },
  { day: 'Jum', date: '26' },
];

const STUDENT_COLORS = ['#2DA9E9', '#8B5CF6', '#F77712', '#30B864', '#C81E45'];

export default function TeacherHome({
  user,
  onNavigate,
}: {
  user: UserProfile;
  onNavigate: (key: string) => void;
}) {
  const name = user?.parentName || 'Kak Guru';
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'G';

  const [courses, setCourses] = useState<AdminCourseData[]>([]);
  const [schedules, setSchedules] = useState<TeachingScheduleData[]>([]);
  const [students, setStudents] = useState<StudentCandidate[]>([]);
  const [screeningCount, setScreeningCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [cData, schData, stuData, scrData] = await Promise.all([
          fetchAllCoursesAdmin().catch(() => [] as AdminCourseData[]),
          fetchTeachingSchedules(user?.id).catch(() => [] as TeachingScheduleData[]),
          fetchAllStudents().catch(() => [] as StudentCandidate[]),
          fetchAllScreeningsAdmin().catch(() => []),
        ]);
        setCourses(cData);
        setSchedules(schData);
        setStudents(stuData);
        setScreeningCount(scrData.length);
      } catch {
        // graceful fallback
      }
    };
    loadAll();
  }, [user?.id]);

  const activeCourses = courses.filter((c) => c.isActive);
  const todayCount = schedules.filter((s) => s.status === 'Hari Ini').length;

  const scheduleRows = schedules.length > 0
    ? schedules.slice(0, 6).map((s) => ({
        id: s.id,
        kelas: s.course_title,
        waktu: `${s.session_date} • ${s.time_slot}`,
        murid: s.student_count,
        status: s.status,
        active: s.status === 'Hari Ini',
      }))
    : activeCourses.length > 0
    ? activeCourses.slice(0, 5).map((c, idx) => ({
        id: c.id,
        kelas: c.title,
        waktu: c.ageRange,
        murid: c.seats,
        status: idx === 0 ? 'Aktif' : 'Terjadwal',
        active: idx === 0,
      }))
    : FALLBACK_JADWAL;

  const filteredRows = scheduleRows.filter(
    (j) =>
      j.kelas.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.waktu.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const displayStudents = students.length > 0
    ? students.slice(0, 5).map((s, idx) => ({
        name: s.name,
        kelas: s.courseTitle || (s.age ? `Usia ${s.age} Thn` : 'Murid Sobat Ceria'),
        color: STUDENT_COLORS[idx % STUDENT_COLORS.length],
      }))
    : [
        { name: 'Arka', kelas: 'Science Class', color: '#2DA9E9' },
        { name: 'Kirana', kelas: 'Mini Stimulation', color: '#8B5CF6' },
        { name: 'Dafa', kelas: 'Art & Craft', color: '#F77712' },
      ];

  return (
    <View className="flex-1 flex-row">
      {/* ===== MAIN CANVAS ===== */}
      <ScrollView
        className="flex-1 bg-[#FAF7F2]"
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Action Bar */}
        <View className="flex-row items-center gap-3 mb-5" style={{ flexWrap: 'wrap' }}>
          <View className="flex-1 flex-row items-center bg-white rounded-xl px-4 py-2.5 border border-[#F1F5F9] shadow-sm" style={{ minWidth: 200 }}>
            <Feather name="search" size={16} color="#94A3B8" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="flex-1 ml-2 text-sm text-[#1E293B]"
              placeholder="Cari kelas atau jadwal mengajar..."
              placeholderTextColor="#94A3B8"
            />
          </View>
          <TouchableOpacity
            className="bg-[#C81E45] px-5 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
            onPress={() => onNavigate('Jadwal Mengajar')}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text className="text-white text-sm font-bold">Tambah Jadwal</Text>
          </TouchableOpacity>
          <View className="bg-white px-3.5 py-2.5 rounded-xl border border-[#F1F5F9] shadow-sm flex-row items-center gap-1.5">
            <Feather name="calendar" size={14} color="#8B22C0" />
            <Text className="text-xs font-bold text-[#1E293B]">{todayFormatted}</Text>
          </View>
        </View>

        {/* Hero Banner */}
        <View className="rounded-2xl p-6 mb-6 flex-row items-center justify-between relative overflow-hidden">
          <View className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(135deg, #8B22C0 0%, #6B1D9E 100%)' } as any} />
          <View className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/10" />
          <View className="relative z-10 flex-1 pr-4 max-w-xl">
            <Text className="text-white/80 text-[11px] font-bold uppercase tracking-wider mb-1">Dashboard Guru / Tutor</Text>
            <Text className="text-2xl font-black text-white mb-2">Halo, {name}!</Text>
            <Text className="text-white/90 text-sm leading-relaxed mb-4">
              {todayCount > 0
                ? `Anda memiliki ${todayCount} sesi hari ini dan ${students.length} murid terdaftar. Jangan lupa isi presensi dan input hasil screening STPPA.`
                : `Saat ini tersedia ${activeCourses.length} program kelas aktif dan ${students.length} murid terdaftar. Kelola jadwal mengajar dan presensi secara langsung!`}
            </Text>
            <TouchableOpacity
              className="bg-white self-start px-5 py-2.5 rounded-lg flex-row items-center gap-2 hover:bg-purple-50 transition"
              onPress={() => onNavigate('Jadwal Mengajar')}
            >
              <Feather name="calendar" size={15} color="#8B22C0" />
              <Text className="text-[#8B22C0] text-sm font-bold">Lihat Jadwal</Text>
            </TouchableOpacity>
          </View>
          <View className="relative z-10 hidden md:flex items-center justify-center mr-2">
            <View className="w-28 h-28 rounded-full bg-white/15 border border-white/25 items-center justify-center">
              <Feather name="book-open" size={48} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Statistik Live */}
        <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Ringkasan Mengajar</Text>
        <View className="flex-row gap-3 mb-6" style={{ flexWrap: 'wrap' }}>
          {[
            { label: 'Program Kelas Aktif', value: `${activeCourses.length} kelas`, icon: 'book-open', color: '#8B22C0' },
            { label: 'Murid Terdaftar', value: `${students.length} anak`, icon: 'users', color: '#2DA9E9' },
            { label: 'Jadwal Sesi', value: `${schedules.length} sesi`, icon: 'calendar', color: '#30B864' },
            { label: 'Input Screening', value: `${screeningCount} data`, icon: 'activity', color: '#F59E0B' },
          ].map((s) => (
            <View key={s.label} className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 flex-row items-center gap-3" style={{ minWidth: 180 }}>
              <View className="w-11 h-11 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${s.color}1A` }}>
                <Feather name={s.icon as any} size={20} color={s.color} />
              </View>
              <View>
                <Text className="text-lg font-black text-[#132A5E] leading-none">{s.value}</Text>
                <Text className="text-[10px] font-bold text-gray-500 mt-1">{s.label}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Jadwal Mengajar Terdekat */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-base font-extrabold text-[#132A5E]">
            {schedules.length > 0 ? 'Jadwal Mengajar Terdekat' : 'Program Kelas Aktif'}
          </Text>
          <TouchableOpacity onPress={() => onNavigate('Jadwal Mengajar')} className="flex-row items-center gap-1">
            <Text className="text-[#C81E45] text-xs font-bold">Lihat Semua</Text>
            <Feather name="chevron-right" size={14} color="#C81E45" />
          </TouchableOpacity>
        </View>
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
          <View className="flex-row items-center px-5 py-3 border-b border-[#F1F5F9]">
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '34%' }}>Kelas</Text>
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '28%' }}>Waktu / Usia</Text>
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '16%' }}>Kuota</Text>
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '22%' }}>Status</Text>
          </View>
          {filteredRows.map((j) => (
            <TouchableOpacity
              key={j.id}
              onPress={() => onNavigate('Jadwal Mengajar')}
              className={`flex-row items-center px-5 py-3.5 border-b border-[#F1F5F9] ${
                j.active ? 'bg-[#8B22C0] mx-3 my-2 rounded-xl shadow-md' : ''
              }`}
            >
              <Text className={`text-xs font-bold ${j.active ? 'text-white' : 'text-[#1E293B]'}`} style={{ width: '34%' }} numberOfLines={1}>{j.kelas}</Text>
              <Text className={`text-xs ${j.active ? 'text-white/90' : 'text-gray-500'}`} style={{ width: '28%' }} numberOfLines={1}>{j.waktu}</Text>
              <Text className={`text-xs ${j.active ? 'text-white/90' : 'text-gray-500'}`} style={{ width: '16%' }}>{j.murid} anak</Text>
              <View style={{ width: '22%' }}>
                <View className={`self-start px-2.5 py-1 rounded-full ${
                  j.active ? 'bg-white/20' : j.status === 'Selesai' ? 'bg-emerald-50' : 'bg-purple-50'
                }`}>
                  <Text className={`text-[10px] font-bold ${
                    j.active ? 'text-white' : j.status === 'Selesai' ? 'text-emerald-600' : 'text-[#8B22C0]'
                  }`}>{j.status}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* ===== RIGHT PANEL ===== */}
      <View className="hidden xl:flex w-80 bg-white border-l border-[#F1F5F9] flex-col">
        <ScrollView contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
          {/* Profile Bar */}
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center gap-2">
              <TouchableOpacity onPress={() => onNavigate('Jadwal Mengajar')} className="w-9 h-9 rounded-full bg-gray-50 items-center justify-center">
                <Feather name="calendar" size={16} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onNavigate('Screening STPPA')} className="w-9 h-9 rounded-full bg-gray-50 items-center justify-center relative">
                <Feather name="bell" size={16} color="#64748B" />
                <View className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C81E45] border border-white" />
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="items-end">
                <Text className="text-xs font-extrabold text-[#1E293B]" numberOfLines={1}>{name}</Text>
                <Text className="text-[10px] text-gray-400 font-medium">Guru / Tutor</Text>
              </View>
              <View className="w-9 h-9 rounded-full bg-[#8B22C0] items-center justify-center">
                <Text className="text-white text-xs font-black">{initials}</Text>
              </View>
            </View>
          </View>

          {/* Kalender */}
          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Kalender Mengajar</Text>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-1">
              <TouchableOpacity className="w-7 h-7 rounded-lg bg-gray-50 items-center justify-center">
                <Feather name="chevron-left" size={15} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity className="w-7 h-7 rounded-lg bg-gray-50 items-center justify-center">
                <Feather name="chevron-right" size={15} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View className="bg-[#8B22C0]/10 px-3 py-1 rounded-full">
              <Text className="text-[#8B22C0] text-[11px] font-extrabold">Minggu Ini</Text>
            </View>
          </View>
          <View className="flex-row gap-2 mb-6">
            {DAYS.map((d) => (
              <View key={d.date} className={`flex-1 items-center rounded-xl py-2.5 ${d.active ? 'bg-[#8B22C0] shadow-md' : 'bg-gray-50'}`}>
                <Text className={`text-[10px] font-bold ${d.active ? 'text-white/80' : 'text-gray-400'}`}>{d.day}</Text>
                <Text className={`text-sm font-extrabold mt-0.5 ${d.active ? 'text-white' : 'text-[#1E293B]'}`}>{d.date}</Text>
              </View>
            ))}
          </View>

          {/* Murid Aktif */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-extrabold text-[#132A5E]">Murid Terdaftar</Text>
            <TouchableOpacity onPress={() => onNavigate('Presensi Murid')}>
              <Text className="text-[#C81E45] text-[11px] font-bold">Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-col gap-2.5 mb-6">
            {displayStudents.map((m) => (
              <View key={m.name} className="flex-row items-center gap-2.5">
                <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: `${m.color}20` }}>
                  <Text className="text-xs font-black" style={{ color: m.color }}>{m.name[0]?.toUpperCase()}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-extrabold text-[#1E293B]" numberOfLines={1}>{m.name}</Text>
                  <Text className="text-[10px] text-gray-400 font-medium" numberOfLines={1}>{m.kelas}</Text>
                </View>
                <TouchableOpacity onPress={() => onNavigate('Screening STPPA')} className="w-8 h-8 rounded-full bg-[#C81E45]/10 items-center justify-center">
                  <Feather name="activity" size={14} color="#C81E45" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Aksi Cepat */}
          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Aksi Cepat</Text>
          <View className="flex-col gap-2.5">
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-[#8B22C0] rounded-xl px-4 py-3 hover:bg-[#6B1D9E] transition"
              onPress={() => onNavigate('Screening STPPA')}
            >
              <Feather name="activity" size={16} color="#FFFFFF" />
              <Text className="text-white text-xs font-bold">Input Screening STPPA</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-gray-50 border border-[#F1F5F9] rounded-xl px-4 py-3 hover:bg-gray-100 transition"
              onPress={() => onNavigate('Presensi Murid')}
            >
              <Feather name="clipboard" size={16} color="#64748B" />
              <Text className="text-[#1E293B] text-xs font-bold">Isi Presensi Murid</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-gray-50 border border-[#F1F5F9] rounded-xl px-4 py-3 hover:bg-gray-100 transition"
              onPress={() => onNavigate('Materi & Worksheet')}
            >
              <Feather name="upload" size={16} color="#64748B" />
              <Text className="text-[#1E293B] text-xs font-bold">Unggah Materi Ajar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
