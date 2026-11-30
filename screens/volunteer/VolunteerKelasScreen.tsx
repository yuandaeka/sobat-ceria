import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile, Course } from '../../types';
import {
  fetchCourses,
  fetchVolunteerSchedules,
  fetchVolunteerAttendance,
  VolunteerScheduleData,
  VolunteerAttendanceData,
} from '../../lib/data';

const CARD_STYLES = [
  { color: '#3B82F6', icon: 'activity' },
  { color: '#2DA9E9', icon: 'cpu' },
  { color: '#8B5CF6', icon: 'pen-tool' },
  { color: '#F77712', icon: 'shopping-bag' },
  { color: '#30B864', icon: 'smile' },
  { color: '#C81E45', icon: 'book-open' },
];

export default function VolunteerKelasScreen({ user }: { user: UserProfile }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [schedules, setSchedules] = useState<VolunteerScheduleData[]>([]);
  const [attendance, setAttendance] = useState<VolunteerAttendanceData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [cData, schData, attData] = await Promise.all([
          fetchCourses().catch(() => [] as Course[]),
          fetchVolunteerSchedules(user?.id).catch(() => [] as VolunteerScheduleData[]),
          fetchVolunteerAttendance(user?.id).catch(() => [] as VolunteerAttendanceData[]),
        ]);
        setCourses(cData);
        setSchedules(schData);
        setAttendance(attData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user?.id]);

  const totalHours = attendance.reduce((sum, a) => sum + Number(a.hours || 0), 0);

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="mb-6">
        <Text className="text-xl font-extrabold text-[#132A5E]">Kelas Didampingi</Text>
        <Text className="text-xs text-gray-500 font-medium mt-0.5">Daftar program kelas aktif Sobat Ceria & rekap pendampingan Anda</Text>
      </View>

      <View className="flex-row gap-4 mb-6" style={{ flexWrap: 'wrap' }}>
        <View className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 items-center" style={{ minWidth: 160 }}>
          <Feather name="book-open" size={22} color="#C81E45" />
          <Text className="text-2xl font-black text-[#132A5E] mt-2">{courses.length}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Program Kelas Aktif</Text>
        </View>
        <View className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 items-center" style={{ minWidth: 160 }}>
          <Feather name="check-square" size={22} color="#2DA9E9" />
          <Text className="text-2xl font-black text-[#132A5E] mt-2">{attendance.length}</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Sesi Selesai</Text>
        </View>
        <View className="flex-1 bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 items-center" style={{ minWidth: 160 }}>
          <Feather name="clock" size={22} color="#30B864" />
          <Text className="text-2xl font-black text-[#132A5E] mt-2">{totalHours} jam</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-1">Total Jam Relawan</Text>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#C81E45" />
          <Text className="text-xs text-gray-400 mt-2">Memuat daftar kelas...</Text>
        </View>
      ) : (
        <View className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          {courses.map((k, idx) => {
            const st = CARD_STYLES[idx % CARD_STYLES.length];
            const myCount = schedules.filter((s) => s.course_title.toLowerCase() === k.title.toLowerCase()).length;
            return (
              <View
                key={k.id}
                className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-start gap-4"
                style={{ width: '48%', minWidth: 280 }}
              >
                <View className="w-12 h-12 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${st.color}1A` }}>
                  <Feather name={st.icon as any} size={22} color={st.color} />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="text-sm font-extrabold text-[#1E293B] flex-1" numberOfLines={1}>{k.title}</Text>
                    {myCount > 0 && (
                      <View className="bg-emerald-50 px-2 py-0.5 rounded-full">
                        <Text className="text-[9px] font-bold text-emerald-700">{myCount} jadwal Anda</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{k.category} • {k.ageRange}</Text>
                  <View className="flex-row items-center gap-2 mt-3">
                    <View className="bg-gray-50 px-2.5 py-1 rounded-lg flex-row items-center gap-1">
                      <Feather name="user" size={11} color="#64748B" />
                      <Text className="text-[10px] font-bold text-[#1E293B]" numberOfLines={1}>
                        {k.facilitator || 'Tim Fasilitator Sobat Ceria'}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-[#F1F5F9]">
                    <View className="flex-row items-center gap-1.5">
                      <Feather name="users" size={12} color="#94A3B8" />
                      <Text className="text-[11px] text-gray-500 font-medium">Kuota {k.seats} murid</Text>
                    </View>
                    <Text className="text-[10px] font-bold text-[#2DA9E9]">Tersedia</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
