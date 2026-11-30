import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile, Course } from '../../types';
import {
  fetchCourses,
  fetchAllStudents,
  fetchAttendance,
  saveAttendanceBatch,
  StudentCandidate,
} from '../../lib/data';

const FALLBACK_STUDENTS = ['Arka', 'Kirana', 'Dafa', 'Bima', 'Aisyah'];
const COLORS = ['#2DA9E9', '#8B5CF6', '#F77712', '#30B864', '#C81E45'];
const STATUS_OPTIONS = ['Hadir', 'Izin', 'Sakit'];

export default function TeacherPresensiScreen({ user }: { user: UserProfile }) {
  const teacherName = user?.parentName || 'Kak Guru';
  const todayStr = new Date().toISOString().slice(0, 10);

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('Science Class');
  const [sessionDate, setSessionDate] = useState(todayStr);
  const [studentNames, setStudentNames] = useState<string[]>(FALLBACK_STUDENTS);
  const [newStudentName, setNewStudentName] = useState('');
  const [presensi, setPresensi] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const loadInitial = async () => {
    setLoading(true);
    try {
      const [cData, sData] = await Promise.all([
        fetchCourses().catch(() => [] as Course[]),
        fetchAllStudents().catch(() => [] as StudentCandidate[]),
      ]);
      const courseName = cData.length > 0 ? cData[0].title : 'Science Class';
      setCourses(cData);
      setSelectedCourse(courseName);

      const names = sData.length > 0 ? sData.map((s) => s.name) : FALLBACK_STUDENTS;
      setStudentNames(names);

      await loadAttendanceForSession(courseName, todayStr, names);
    } finally {
      setLoading(false);
    }
  };

  const loadAttendanceForSession = async (course: string, date: string, baseNames: string[]) => {
    try {
      const existing = await fetchAttendance(course, date);
      const map: Record<string, string> = {};
      baseNames.forEach((n) => {
        map[n] = 'Hadir';
      });
      const mergedNames = [...baseNames];
      existing.forEach((r) => {
        map[r.student_name] = r.status;
        if (!mergedNames.includes(r.student_name)) {
          mergedNames.push(r.student_name);
        }
      });
      setStudentNames(mergedNames);
      setPresensi(map);
    } catch {
      const map: Record<string, string> = {};
      baseNames.forEach((n) => {
        map[n] = 'Hadir';
      });
      setPresensi(map);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handleSelectCourse = async (courseTitle: string) => {
    setSelectedCourse(courseTitle);
    setSavedNotice(null);
    await loadAttendanceForSession(courseTitle, sessionDate, studentNames);
  };

  const handleDateChange = async (nextDate: string) => {
    setSessionDate(nextDate);
    setSavedNotice(null);
    if (nextDate.trim().length >= 8) {
      await loadAttendanceForSession(selectedCourse, nextDate.trim(), studentNames);
    }
  };

  const handleAddStudent = () => {
    const clean = newStudentName.trim();
    if (!clean) return;
    if (!studentNames.includes(clean)) {
      setStudentNames((prev) => [clean, ...prev]);
      setPresensi((prev) => ({ ...prev, [clean]: 'Hadir' }));
    }
    setNewStudentName('');
  };

  const handleSave = async () => {
    if (studentNames.length === 0) return;
    setSaving(true);
    setSavedNotice(null);
    try {
      await saveAttendanceBatch({
        teacherId: user?.id || null,
        teacherName,
        courseTitle: selectedCourse,
        sessionDate: sessionDate.trim() || todayStr,
        records: studentNames.map((name) => ({
          studentName: name,
          status: presensi[name] || 'Hadir',
        })),
      });
      setSavedNotice(`Presensi ${studentNames.length} murid untuk ${selectedCourse} (${sessionDate}) berhasil disimpan ke Supabase!`);
    } catch (e: any) {
      const msg = e?.message || 'Gagal menyimpan presensi. Pastikan SQL migrasi Tahap 2 sudah dijalankan.';
      if (Platform.OS === 'web') window.alert(msg);
      else alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const countHadir = studentNames.filter((n) => (presensi[n] || 'Hadir') === 'Hadir').length;
  const countIzin = studentNames.filter((n) => presensi[n] === 'Izin').length;
  const countSakit = studentNames.filter((n) => presensi[n] === 'Sakit').length;

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-5" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Presensi Murid</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">{selectedCourse} • Tanggal {sessionDate}</Text>
        </View>
        <TouchableOpacity
          disabled={saving}
          onPress={handleSave}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          {saving ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Feather name="check" size={14} color="#FFFFFF" />}
          <Text className="text-white text-xs font-bold">{saving ? 'Menyimpan...' : 'Simpan Presensi'}</Text>
        </TouchableOpacity>
      </View>

      {savedNotice && (
        <View className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 mb-5 flex-row items-center gap-2">
          <Feather name="check-circle" size={16} color="#059669" />
          <Text className="text-xs font-bold text-emerald-800 flex-1">{savedNotice}</Text>
        </View>
      )}

      {/* Filter Kelas & Tanggal */}
      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 mb-5">
        <View className="flex-row items-center justify-between gap-3 mb-3" style={{ flexWrap: 'wrap' }}>
          <View className="flex-1" style={{ minWidth: 200 }}>
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Pilih Program Kelas</Text>
            <View className="flex-row gap-1.5" style={{ flexWrap: 'wrap' }}>
              {(courses.length > 0 ? courses.map((c) => c.title) : ['Science Class', 'Mini Stimulation Class', 'Art and Craft Class']).map((title) => {
                const active = selectedCourse === title;
                return (
                  <TouchableOpacity
                    key={title}
                    onPress={() => handleSelectCourse(title)}
                    className={`px-3 py-1.5 rounded-full ${active ? 'bg-[#8B22C0]' : 'bg-gray-100'}`}
                  >
                    <Text className={`text-[11px] font-bold ${active ? 'text-white' : 'text-gray-600'}`}>{title}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
          <View style={{ minWidth: 160 }}>
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">Tanggal Sesi</Text>
            <TextInput
              value={sessionDate}
              onChangeText={handleDateChange}
              placeholder="YYYY-MM-DD"
              className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs font-bold text-[#132A5E]"
            />
          </View>
        </View>

        {/* Quick add student */}
        <View className="flex-row items-center gap-2 pt-3 border-t border-[#F1F5F9]">
          <TextInput
            value={newStudentName}
            onChangeText={setNewStudentName}
            placeholder="Tambah nama murid di sesi ini..."
            placeholderTextColor="#94A3B8"
            className="flex-1 bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs text-[#1E293B]"
          />
          <TouchableOpacity onPress={handleAddStudent} className="bg-[#132A5E] px-3.5 py-2 rounded-xl flex-row items-center gap-1">
            <Feather name="user-plus" size={12} color="#FFFFFF" />
            <Text className="text-white text-[11px] font-bold">Tambah</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center mb-6">
          <ActivityIndicator size="small" color="#8B22C0" />
          <Text className="text-xs text-gray-400 mt-2">Memuat daftar murid...</Text>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
          <View className="flex-row items-center px-5 py-3 border-b border-[#F1F5F9] bg-gray-50">
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider flex-1">Nama Murid ({studentNames.length})</Text>
            <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: 200, textAlign: 'right' }}>Status Kehadiran</Text>
          </View>
          {studentNames.map((name, i) => {
            const color = COLORS[i % COLORS.length];
            const currentStatus = presensi[name] || 'Hadir';
            return (
              <View key={name} className={`flex-row items-center px-5 py-3.5 ${i < studentNames.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
                <View className="flex-1 flex-row items-center gap-3">
                  <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                    <Text className="text-xs font-black" style={{ color }}>{name[0]?.toUpperCase()}</Text>
                  </View>
                  <Text className="text-sm font-extrabold text-[#1E293B]">{name}</Text>
                </View>
                <View className="flex-row gap-1.5" style={{ width: 200, justifyContent: 'flex-end' }}>
                  {STATUS_OPTIONS.map((s) => {
                    const isActive = currentStatus === s;
                    const activeBg = s === 'Hadir' ? 'bg-emerald-500' : s === 'Izin' ? 'bg-amber-500' : 'bg-rose-500';
                    return (
                      <TouchableOpacity
                        key={s}
                        onPress={() => setPresensi((p) => ({ ...p, [name]: s }))}
                        className={`px-3 py-1.5 rounded-full ${isActive ? activeBg : 'bg-gray-100'}`}
                      >
                        <Text className={`text-[10px] font-bold ${isActive ? 'text-white' : 'text-gray-500'}`}>{s}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Ringkasan Dinamis */}
      <View className="flex-row gap-3" style={{ flexWrap: 'wrap' }}>
        <View className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 items-center" style={{ minWidth: 120 }}>
          <Text className="text-xl font-black text-emerald-600">{countHadir}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Hadir</Text>
        </View>
        <View className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 items-center" style={{ minWidth: 120 }}>
          <Text className="text-xl font-black text-amber-600">{countIzin}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Izin</Text>
        </View>
        <View className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 items-center" style={{ minWidth: 120 }}>
          <Text className="text-xl font-black text-rose-600">{countSakit}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Sakit</Text>
        </View>
      </View>
    </ScrollView>
  );
}
