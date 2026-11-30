import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import { fetchPartnerLeads, updatePartnerLead, PartnerLeadData } from '../../lib/data';

export default function PartnerKomisiScreen({ user }: { user: UserProfile }) {
  const [leads, setLeads] = useState<PartnerLeadData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const all = await fetchPartnerLeads(user?.id);
      setLeads(all.filter((l) => l.status === 'Closing'));
    } catch {
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const calcKomisi = (l: PartnerLeadData) =>
    Math.round((Number(l.estimated_value || 0) * Number(l.commission_rate || 15)) / 100);

  const totalKomisi = leads.reduce((sum, l) => sum + calcKomisi(l), 0);

  const handleTogglePaid = async (l: PartnerLeadData) => {
    const next = l.commission_status === 'Dibayar' ? 'Diproses' : 'Dibayar';
    try {
      await updatePartnerLead(l.id, { commission_status: next });
      setLeads((prev) => prev.map((x) => (x.id === l.id ? { ...x, commission_status: next } : x)));
    } catch {
      // ignore
    }
  };

  const handleWithdraw = () => {
    const msg = encodeURIComponent(
      `Halo Admin Sobat Ceria, saya ${user?.parentName || 'Mitra'} ingin mengajukan pencairan komisi referal sebesar Rp ${totalKomisi.toLocaleString('id-ID')}.`
    );
    const url = `https://wa.me/6285712345678?text=${msg}`;
    if (Platform.OS === 'web') window.open(url, '_blank');
    else Linking.openURL(url);
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="mb-6">
        <Text className="text-xl font-extrabold text-[#132A5E]">Komisi Referal</Text>
        <Text className="text-xs text-gray-500 font-medium mt-0.5">Otomatis dihitung dari prospek leads berstatus Closing di Supabase</Text>
      </View>

      {/* Ringkasan Komisi */}
      <View className="rounded-2xl p-6 mb-6 relative overflow-hidden">
        <View className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(135deg, #30B864 0%, #1E9E50 100%)' } as any} />
        <View className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/10" />
        <View className="relative z-10 flex-row items-center gap-4" style={{ flexWrap: 'wrap' }}>
          <View className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 items-center justify-center">
            <Feather name="dollar-sign" size={26} color="#FFFFFF" />
          </View>
          <View className="flex-1" style={{ minWidth: 180 }}>
            <Text className="text-white/80 text-[11px] font-bold uppercase tracking-wider">Total Komisi Closing ({leads.length} deal)</Text>
            <Text className="text-3xl font-black text-white">Rp {totalKomisi.toLocaleString('id-ID')}</Text>
          </View>
          <TouchableOpacity onPress={handleWithdraw} className="bg-white px-4 py-2.5 rounded-xl">
            <Text className="text-[#30B864] text-xs font-bold">Ajukan Tarik Dana</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Riwayat */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-extrabold text-[#132A5E]">Riwayat Komisi ({leads.length})</Text>
        <TouchableOpacity onPress={loadData} className="flex-row items-center gap-1">
          <Feather name="refresh-cw" size={12} color="#64748B" />
          <Text className="text-[11px] font-bold text-gray-500">Refresh</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#30B864" />
        </View>
      ) : leads.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Text className="text-xs font-bold text-[#132A5E]">Belum ada komisi dari leads Closing</Text>
          <Text className="text-[11px] text-gray-500 text-center mt-1">
            Ubah status prospek di menu Prospek Leads menjadi "Closing" untuk memunculkan komisi secara otomatis.
          </Text>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
          {leads.map((r, i) => (
            <View key={r.id} className={`flex-row items-center gap-4 px-5 py-4 ${i < leads.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
              <View className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center shrink-0">
                <Feather name="dollar-sign" size={17} color="#30B864" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{r.lead_name}</Text>
                <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                  {r.program} • {r.commission_rate}% dari Rp {Number(r.estimated_value || 0).toLocaleString('id-ID')}
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-xs font-extrabold text-[#1E293B]">Rp {calcKomisi(r).toLocaleString('id-ID')}</Text>
                <TouchableOpacity
                  onPress={() => handleTogglePaid(r)}
                  className={`px-2.5 py-0.5 rounded-full mt-1 ${r.commission_status === 'Dibayar' ? 'bg-emerald-50' : 'bg-amber-50'}`}
                >
                  <Text className={`text-[9px] font-bold ${r.commission_status === 'Dibayar' ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {r.commission_status}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
