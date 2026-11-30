import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchVolunteerSchedules,
  fetchVolunteerAttendance,
  createVolunteerCheckIn,
  updateVolunteerScheduleStatus,
  VolunteerScheduleData,
  VolunteerAttendanceData,
} from '../../lib/data';

export default function VolunteerAbsensiScreen({ user }: { user: UserProfile }) {
  const volunteerName = user?.parentName || 'Kak Relawan';
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const [schedules, setSchedules] = useState<VolunteerScheduleData[]>([]);
  const [history, setHistory] = useState<VolunteerAttendanceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState('Pendamping Kelas Sobat Ceria');
  const [timeSlot, setTimeSlot] = useState('09.00 - 11.00 WIB');
  const [hours, setHours] = useState('2');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [schData, attData] = await Promise.all([
        fetchVolunteerSchedules(user?.id).catch(() => [] as VolunteerScheduleData[]),
        fetchVolunteerAttendance(user?.id).catch(() => [] as VolunteerAttendanceData[]),
      ]);
      const activeSch = schData.filter((s) => s.status !== 'Selesai');
      setSchedules(activeSch);
      setHistory(attData);

      if (activeSch.length > 0 && !selectedScheduleId) {
        const first = activeSch[0];
        setSelectedScheduleId(first.id);
        setTaskTitle(first.task_title);
        setTimeSlot(first.time_slot);
        setHours(String(first.duration_hours || 2));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleCheckIn = async () => {
    if (!taskTitle.trim()) {
      setNotice({ type: 'err', text: 'Nama tugas pendampingan wajib diisi.' });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      await createVolunteerCheckIn({
        volunteerId: user?.id || null,
        volunteerName,
        scheduleId: selectedScheduleId,
        taskTitle,
        checkInDate: todayLabel,
        timeSlot,
        hours: Number(hours) || 2,
        pointsEarned: 20,
      });
      if (selectedScheduleId) {
        await updateVolunteerScheduleStatus(selectedScheduleId, 'Selesai').catch(() => {});
        setSelectedScheduleId(null);
      }
      setNotice({
        type: 'ok',
        text: `Check-in "${taskTitle}" berhasil disimpan ke Supabase! Anda mendapat +20 Poin Volunteer.`,
      });
      await loadData();
    } catch (e: any) {
      setNotice({
        type: 'err',
        text: e?.message || 'Gagal mencatat absensi. Pastikan SQL migrasi Tahap 3 sudah dijalankan.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="mb-6">
        <Text className="text-xl font-extrabold text-[#132A5E]">Absensi Volunteer</Text>
        <Text className="text-xs text-gray-500 font-medium mt-0.5">Check-in kehadiran saat bertugas pendampingan (+20 poin/sesi)</Text>
      </View>

      {/* Check-in Card */}
      <View className="rounded-2xl p-6 mb-6 relative overflow-hidden">
        <View className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(135deg, #132A5E 0%, #1E293B 100%)' } as any} />
        <View className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/5" />
        <View className="relative z-10">
          <Text className="text-white/70 text-[11px] font-bold uppercase tracking-wider mb-1">Check-in Hari Ini • {todayLabel}</Text>

          {schedules.length > 0 && (
            <View className="flex-row gap-2 mt-2 mb-3" style={{ flexWrap: 'wrap' }}>
              {schedules.map((s) => {
                const active = selectedScheduleId === s.id;
                return (
                  <TouchableOpacity
                    key={s.id}
                    onPress={() => {
                      setSelectedScheduleId(s.id);
                      setTaskTitle(s.task_title);
                      setTimeSlot(s.time_slot);
                      setHours(String(s.duration_hours || 2));
                    }}
                    className={`px-3 py-1.5 rounded-full border ${active ? 'bg-white border-white' : 'bg-white/10 border-white/25'}`}
                  >
                    <Text className={`text-[11px] font-bold ${active ? 'text-[#132A5E]' : 'text-white'}`}>
                      {s.task_title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View className="flex-row gap-2.5 mt-2" style={{ flexWrap: 'wrap' }}>
            <TextInput
              value={taskTitle}
              onChangeText={(v) => {
                setTaskTitle(v);
                setSelectedScheduleId(null);
              }}
              placeholder="Nama tugas pendampingan..."
              placeholderTextColor="#94A3B8"
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
              style={{ minWidth: 200 }}
            />
            <TextInput
              value={timeSlot}
              onChangeText={setTimeSlot}
              placeholder="Jam sesi"
              placeholderTextColor="#94A3B8"
              className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
              style={{ width: 150 }}
            />
            <TextInput
              value={hours}
              onChangeText={setHours}
              keyboardType="numeric"
              placeholder="Jam"
              placeholderTextColor="#94A3B8"
              className="bg-white/10 border border-white/20 rounded-xl px-3 py-2.5 text-xs text-white font-bold text-center"
              style={{ width: 70 }}
            />
          </View>

          {notice && (
            <View className={`mt-4 rounded-xl p-3 ${notice.type === 'ok' ? 'bg-emerald-500/20 border border-emerald-400/40' : 'bg-rose-500/25 border border-rose-400/40'}`}>
              <Text className="text-white text-xs font-bold">{notice.text}</Text>
            </View>
          )}

          <TouchableOpacity
            disabled={saving}
            className="mt-4 py-3 rounded-xl items-center justify-center flex-row gap-2 bg-[#C81E45] hover:opacity-90 transition"
            onPress={handleCheckIn}
          >
            {saving ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Feather name="check-circle" size={16} color="#FFFFFF" />}
            <Text className="text-white text-sm font-bold">{saving ? 'Mencatat Absensi...' : 'Check-in Sekarang (+20 Poin)'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Riwayat Live */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-extrabold text-[#132A5E]">Riwayat Absensi ({history.length})</Text>
        <TouchableOpacity onPress={loadData} className="flex-row items-center gap-1">
          <Feather name="refresh-cw" size={12} color="#64748B" />
          <Text className="text-[11px] font-bold text-gray-500">Refresh</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-8 items-center mb-6">
          <ActivityIndicator size="small" color="#C81E45" />
        </View>
      ) : history.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-8 items-center mb-6">
          <Text className="text-xs text-gray-500 font-medium">Belum ada riwayat check-in. Klik "Check-in Sekarang" di atas untuk mencatat kehadiran.</Text>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
          {history.map((r, i) => (
            <View key={r.id} className={`flex-row items-center gap-3.5 px-5 py-4 ${i < history.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
              <View className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center shrink-0">
                <Feather name="check" size={18} color="#30B864" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-extrabold text-[#1E293B]">{r.task_title}</Text>
                <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                  {r.check_in_date} • {r.time_slot || '-'} • {r.hours} jam
                </Text>
              </View>
              <View className="bg-amber-50 px-2.5 py-1 rounded-full mr-1">
                <Text className="text-[10px] font-bold text-amber-700">+{r.points_earned} Poin</Text>
              </View>
              <View className="bg-emerald-50 px-2.5 py-1 rounded-full">
                <Text className="text-[10px] font-bold text-emerald-600">{r.status}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Info */}
      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-center gap-3.5">
        <View className="w-11 h-11 rounded-xl bg-[#2DA9E9]/10 items-center justify-center">
          <Feather name="info" size={19} color="#2DA9E9" />
        </View>
        <View className="flex-1">
          <Text className="text-xs font-extrabold text-[#1E293B]">Catatan absensi otomatis menambah poin & jam</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-0.5 leading-relaxed">
            Setiap check-in tersimpan di database Supabase dan langsung memperbarui total jam, sesi, dan badge Anda.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
