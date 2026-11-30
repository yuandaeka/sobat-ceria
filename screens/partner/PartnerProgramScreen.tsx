import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import { fetchPartnerLeads, PartnerLeadData } from '../../lib/data';

const PROGRAM = [
  { nama: 'Franchise Class Toolkit', deskripsi: 'Paket franchise kelas stimulasi siap pakai lengkap dengan modul & SOP', komisi: '15%', status: 'Aktif', color: '#F77712', icon: 'briefcase' },
  { nama: 'Kemitraan Sekolah', deskripsi: 'Kerja sama program ekstrakurikuler & screening STPPA dengan PAUD/TK', komisi: '10%', status: 'Aktif', color: '#2DA9E9', icon: 'book-open' },
  { nama: 'Reseller Worksheet', deskripsi: 'Jual kembali worksheet printable & buku aktivitas resmi Sobat Ceria', komisi: '25%', status: 'Aktif', color: '#30B864', icon: 'file-text' },
];

export default function PartnerProgramScreen({ user }: { user: UserProfile }) {
  const [leads, setLeads] = useState<PartnerLeadData[]>([]);

  useEffect(() => {
    fetchPartnerLeads(user?.id)
      .then(setLeads)
      .catch(() => setLeads([]));
  }, [user?.id]);

  const handleRequestInfo = (programName: string) => {
    const msg = encodeURIComponent(
      `Halo Tim Kemitraan Sobat Ceria, saya ${user?.parentName || 'Mitra'} ingin berdiskusi lebih lanjut mengenai program ${programName}.`
    );
    const url = `https://wa.me/6285712345678?text=${msg}`;
    if (Platform.OS === 'web') window.open(url, '_blank');
    else Linking.openURL(url);
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="mb-6">
        <Text className="text-xl font-extrabold text-[#132A5E]">Program Kemitraan</Text>
        <Text className="text-xs text-gray-500 font-medium mt-0.5">Skema komisi & ringkasan jumlah prospek Anda per program</Text>
      </View>

      <View className="flex-col gap-4">
        {PROGRAM.map((p) => {
          const count = leads.filter((l) => l.program === p.nama).length;
          return (
            <View key={p.nama} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-start gap-4">
              <View className="w-12 h-12 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: `${p.color}1A` }}>
                <Feather name={p.icon as any} size={22} color={p.color} />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-sm font-extrabold text-[#1E293B] flex-1" numberOfLines={1}>{p.nama}</Text>
                  <View className="bg-emerald-50 px-2.5 py-1 rounded-full">
                    <Text className="text-[10px] font-bold text-emerald-600">{p.status}</Text>
                  </View>
                </View>
                <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{p.deskripsi}</Text>
                <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-[#F1F5F9]" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <View className="flex-row items-center gap-3">
                    <View className="flex-row items-center gap-1.5">
                      <Feather name="percent" size={13} color="#94A3B8" />
                      <Text className="text-[11px] text-gray-500 font-bold">Komisi {p.komisi}</Text>
                    </View>
                    <View className="flex-row items-center gap-1.5">
                      <Feather name="users" size={13} color="#94A3B8" />
                      <Text className="text-[11px] text-gray-500 font-medium">{count} prospek Anda</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => handleRequestInfo(p.nama)} className="bg-[#C81E45] px-4 py-2 rounded-xl">
                    <Text className="text-white text-xs font-bold">Konsultasi Program</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
