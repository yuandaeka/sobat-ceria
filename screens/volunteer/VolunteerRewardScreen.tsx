import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchVolunteerAttendance,
  fetchVolunteerDocs,
  VolunteerAttendanceData,
  VolunteerDocData,
} from '../../lib/data';

export default function VolunteerRewardScreen({ user }: { user: UserProfile }) {
  const [attendance, setAttendance] = useState<VolunteerAttendanceData[]>([]);
  const [docs, setDocs] = useState<VolunteerDocData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [attData, docData] = await Promise.all([
          fetchVolunteerAttendance(user?.id).catch(() => [] as VolunteerAttendanceData[]),
          fetchVolunteerDocs(user?.id).catch(() => [] as VolunteerDocData[]),
        ]);
        setAttendance(attData);
        setDocs(docData);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const totalSessions = attendance.length;
  const totalDocs = docs.length;
  const totalPoints = attendance.reduce((s, a) => s + Number(a.points_earned || 20), 0) + totalDocs * 15;

  const badges = [
    { name: 'Pendamping Pertama', desc: 'Check-in minimal 1 sesi tugas', icon: 'award', color: '#C81E45', unlocked: totalSessions >= 1 },
    { name: 'Sahabat Anak', desc: 'Dampingi minimal 5 sesi kelas', icon: 'heart', color: '#8B5CF6', unlocked: totalSessions >= 5 },
    { name: 'Dokumentator Ceria', desc: 'Unggah minimal 3 dokumentasi', icon: 'camera', color: '#2DA9E9', unlocked: totalDocs >= 3 },
    { name: 'Relawan Emas', desc: 'Kumpulkan minimal 150 poin', icon: 'star', color: '#F59E0B', unlocked: totalPoints >= 150 },
    { name: 'Super Fasilitator', desc: 'Dampingi minimal 15 sesi', icon: 'users', color: '#30B864', unlocked: totalSessions >= 15 },
    { name: 'Pahlawan Ceria', desc: 'Kumpulkan minimal 500 poin', icon: 'shield', color: '#1E293B', unlocked: totalPoints >= 500 },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const pointLogs = [
    ...attendance.map((a) => ({
      id: `att-${a.id}`,
      label: `Check-in: ${a.task_title}`,
      date: a.check_in_date,
      pts: a.points_earned || 20,
      color: '#30B864',
      icon: 'check-circle',
    })),
    ...docs.map((d) => ({
      id: `doc-${d.id}`,
      label: `Dokumentasi: ${d.title}`,
      date: d.activity_date,
      pts: 15,
      color: '#2DA9E9',
      icon: 'camera',
    })),
  ].slice(0, 8);

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="mb-6">
        <Text className="text-xl font-extrabold text-[#132A5E]">Poin & Reward</Text>
        <Text className="text-xs text-gray-500 font-medium mt-0.5">Poin & badge terhitung otomatis dari absensi (+20) dan dokumentasi (+15)</Text>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center mb-6">
          <ActivityIndicator size="small" color="#C81E45" />
        </View>
      ) : (
        <>
          {/* Poin Card */}
          <View className="rounded-2xl p-6 mb-6 relative overflow-hidden">
            <View className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(135deg, #C81E45 0%, #9F1239 100%)' } as any} />
            <View className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/10" />
            <View className="relative z-10 flex-row items-center gap-4">
              <View className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 items-center justify-center">
                <Feather name="award" size={26} color="#FFFFFF" />
              </View>
              <View className="flex-1">
                <Text className="text-white/80 text-[11px] font-bold uppercase tracking-wider">Total Poin Live</Text>
                <Text className="text-3xl font-black text-white">{totalPoints}</Text>
                <Text className="text-white/75 text-[11px] mt-0.5">{totalSessions} absensi • {totalDocs} dokumentasi</Text>
              </View>
              <View className="items-end">
                <Text className="text-white/80 text-[11px] font-bold">Badge Terbuka</Text>
                <Text className="text-white text-lg font-black">{unlockedCount} / {badges.length}</Text>
              </View>
            </View>
          </View>

          {/* Badges */}
          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Koleksi Badge</Text>
          <View className="flex-row gap-4 mb-6" style={{ flexWrap: 'wrap' }}>
            {badges.map((b) => (
              <View
                key={b.name}
                className={`rounded-2xl border p-5 items-center ${b.unlocked ? 'bg-white border-[#F1F5F9] shadow-sm' : 'bg-gray-50 border-[#F1F5F9] opacity-70'}`}
                style={{ width: '31%', minWidth: 200 }}
              >
                <View className="w-14 h-14 rounded-full items-center justify-center mb-3" style={{ backgroundColor: `${b.color}1A` }}>
                  <Feather name={b.icon as any} size={26} color={b.unlocked ? b.color : '#9CA3AF'} />
                </View>
                <Text className={`text-sm font-extrabold text-center ${b.unlocked ? 'text-[#1E293B]' : 'text-gray-400'}`}>{b.name}</Text>
                <Text className="text-[10px] text-gray-500 font-medium text-center mt-1">{b.desc}</Text>
                {b.unlocked ? (
                  <View className="mt-2 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    <Text className="text-[10px] font-bold text-emerald-700">Terbuka</Text>
                  </View>
                ) : (
                  <View className="mt-2 flex-row items-center gap-1">
                    <Feather name="lock" size={11} color="#9CA3AF" />
                    <Text className="text-[10px] font-bold text-gray-400">Terkunci</Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Riwayat Poin */}
          {pointLogs.length > 0 && (
            <>
              <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Riwayat Perolehan Poin</Text>
              <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
                {pointLogs.map((log, i) => (
                  <View key={log.id} className={`flex-row items-center gap-3 px-5 py-3.5 ${i < pointLogs.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
                    <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: `${log.color}1A` }}>
                      <Feather name={log.icon as any} size={15} color={log.color} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-extrabold text-[#1E293B]" numberOfLines={1}>{log.label}</Text>
                      <Text className="text-[10px] text-gray-400 font-medium">{log.date}</Text>
                    </View>
                    <Text className="text-xs font-black text-amber-600">+{log.pts} Poin</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </>
      )}

      {/* Info */}
      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-center gap-3.5">
        <View className="w-11 h-11 rounded-xl bg-[#F59E0B]/10 items-center justify-center">
          <Feather name="trending-up" size={19} color="#F59E0B" />
        </View>
        <View className="flex-1">
          <Text className="text-xs font-extrabold text-[#1E293B]">Poin dapat ditukar merchandise & sertifikat</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-0.5 leading-relaxed">
            Kumpulkan poin lebih banyak untuk menukar merchandise eksklusif & e-sertifikat relawan Sobat Ceria.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
