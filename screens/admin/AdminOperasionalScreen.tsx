import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchConsultations,
  updateConsultationStatus,
  deleteConsultation,
  fetchPartnerLeads,
  updatePartnerLead,
  fetchCollabMous,
  updateCollabMouStatus,
  ConsultationData,
  PartnerLeadData,
  CollabMouData,
} from '../../lib/data';

type TabKey = 'konsultasi' | 'komisi' | 'mou';

export default function AdminOperasionalScreen({ user }: { user: UserProfile }) {
  const [tab, setTab] = useState<TabKey>('konsultasi');
  const [loading, setLoading] = useState(true);

  const [consultations, setConsultations] = useState<ConsultationData[]>([]);
  const [leads, setLeads] = useState<PartnerLeadData[]>([]);
  const [mous, setMous] = useState<CollabMouData[]>([]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cData, lData, mData] = await Promise.all([
        fetchConsultations().catch(() => [] as ConsultationData[]),
        fetchPartnerLeads().catch(() => [] as PartnerLeadData[]),
        fetchCollabMous().catch(() => [] as CollabMouData[]),
      ]);
      setConsultations(cData);
      setLeads(lData);
      setMous(mData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const scheduledConsultCount = consultations.filter((c) => c.status !== 'completed').length;
  const closingLeads = leads.filter((l) => l.status === 'Closing');
  const pendingKomisiLeads = closingLeads.filter((l) => l.commission_status !== 'Dibayar');
  const pendingKomisiTotal = pendingKomisiLeads.reduce(
    (sum, l) => sum + Math.round((Number(l.estimated_value || 0) * Number(l.commission_rate || 15)) / 100),
    0
  );
  const pendingMouCount = mous.filter((m) => m.status === 'Menunggu TTD').length;

  const openWa = (rawPhone: string | null | undefined, message: string) => {
    if (!rawPhone) return;
    const cleaned = rawPhone.replace(/[^0-9]/g, '');
    if (!cleaned) return;
    const waPhone = cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned;
    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
    if (Platform.OS === 'web') window.open(url, '_blank', 'noopener,noreferrer');
    else Linking.openURL(url).catch(() => {});
  };

  const handleToggleConsultation = async (c: ConsultationData) => {
    const next = c.status === 'completed' ? 'scheduled' : 'completed';
    try {
      await updateConsultationStatus(c.id, next);
      setConsultations((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: next } : x)));
    } catch {
      // ignore
    }
  };

  const handleDeleteConsultation = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus jadwal konsultasi ini?') : true;
    if (!ok) return;
    try {
      await deleteConsultation(id);
      setConsultations((prev) => prev.filter((x) => x.id !== id));
    } catch {
      // ignore
    }
  };

  const handleToggleCommission = async (l: PartnerLeadData) => {
    const next = l.commission_status === 'Dibayar' ? 'Diproses' : 'Dibayar';
    try {
      await updatePartnerLead(l.id, { commission_status: next });
      setLeads((prev) => prev.map((x) => (x.id === l.id ? { ...x, commission_status: next } : x)));
    } catch {
      // ignore
    }
  };

  const handleMouStatus = async (id: string, next: string) => {
    try {
      await updateCollabMouStatus(id, next);
      setMous((prev) => prev.map((x) => (x.id === id ? { ...x, status: next } : x)));
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-[#FAF7F2]"
      contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl md:text-2xl font-black text-[#132A5E]">Operasional &amp; ACC Lintas Role</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">
            Pantau dan verifikasi Konsultasi Psikolog, Komisi Mitra, serta MoU Kolaborasi dari satu tempat
          </Text>
        </View>
        <TouchableOpacity
          onPress={loadAll}
          className="bg-white border border-gray-200 px-3.5 py-2 rounded-xl flex-row items-center gap-1.5 shadow-xs"
        >
          <Feather name="refresh-cw" size={13} color="#132A5E" />
          <Text className="text-xs font-bold text-[#132A5E]">Segarkan</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Strip */}
      <View className="flex-row gap-3 mb-6" style={{ flexWrap: 'wrap' }}>
        <TouchableOpacity
          onPress={() => setTab('konsultasi')}
          className={`flex-1 bg-white rounded-2xl p-4 border shadow-xs flex-row items-center gap-3 ${tab === 'konsultasi' ? 'border-[#C81E45]' : 'border-[#F1F5F9]'}`}
          style={{ minWidth: 200 }}
        >
          <View className="w-11 h-11 rounded-xl bg-rose-50 items-center justify-center">
            <Feather name="message-circle" size={20} color="#C81E45" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-black text-[#132A5E]">{scheduledConsultCount}</Text>
            <Text className="text-[10px] font-bold text-gray-500 uppercase">Konsultasi Terjadwal</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setTab('komisi')}
          className={`flex-1 bg-white rounded-2xl p-4 border shadow-xs flex-row items-center gap-3 ${tab === 'komisi' ? 'border-[#30B864]' : 'border-[#F1F5F9]'}`}
          style={{ minWidth: 200 }}
        >
          <View className="w-11 h-11 rounded-xl bg-emerald-50 items-center justify-center">
            <Feather name="dollar-sign" size={20} color="#30B864" />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-black text-[#132A5E]">Rp {pendingKomisiTotal.toLocaleString('id-ID')}</Text>
            <Text className="text-[10px] font-bold text-gray-500 uppercase">
              {pendingKomisiLeads.length} Komisi Menunggu Bayar
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setTab('mou')}
          className={`flex-1 bg-white rounded-2xl p-4 border shadow-xs flex-row items-center gap-3 ${tab === 'mou' ? 'border-[#F59E0B]' : 'border-[#F1F5F9]'}`}
          style={{ minWidth: 200 }}
        >
          <View className="w-11 h-11 rounded-xl bg-amber-50 items-center justify-center">
            <Feather name="briefcase" size={20} color="#F59E0B" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-black text-[#132A5E]">{pendingMouCount}</Text>
            <Text className="text-[10px] font-bold text-gray-500 uppercase">MoU Menunggu TTD</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Tab Switcher */}
      <View className="flex-row gap-2 mb-5" style={{ flexWrap: 'wrap' }}>
        {[
          { key: 'konsultasi' as TabKey, label: `Konsultasi Psikolog (${consultations.length})`, icon: 'message-circle' },
          { key: 'komisi' as TabKey, label: `Komisi Mitra (${closingLeads.length})`, icon: 'dollar-sign' },
          { key: 'mou' as TabKey, label: `MoU Kolaborasi (${mous.length})`, icon: 'briefcase' },
        ].map((item) => {
          const active = tab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => setTab(item.key)}
              className={`px-4 py-2.5 rounded-full flex-row items-center gap-2 ${active ? 'bg-[#132A5E]' : 'bg-white border border-gray-200'}`}
            >
              <Feather name={item.icon as any} size={13} color={active ? '#FFFFFF' : '#64748B'} />
              <Text className={`text-xs font-extrabold ${active ? 'text-white' : 'text-gray-600'}`}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-12 items-center">
          <ActivityIndicator size="small" color="#C81E45" />
          <Text className="text-xs text-gray-400 mt-2">Memuat data operasional dari Supabase...</Text>
        </View>
      ) : (
        <>
          {/* TAB 1: KONSULTASI PSIKOLOG */}
          {tab === 'konsultasi' && (
            consultations.length === 0 ? (
              <View className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 items-center">
                <Feather name="message-circle" size={28} color="#94A3B8" />
                <Text className="text-sm font-extrabold text-[#132A5E] mt-2">Belum ada pengajuan konsultasi</Text>
                <Text className="text-xs text-gray-500 mt-1">Jadwal yang dibuat Orang Tua di menu Konsultasi akan tampil di sini.</Text>
              </View>
            ) : (
              <View className="flex-col gap-3">
                {consultations.map((c) => {
                  const done = c.status === 'completed';
                  return (
                    <View key={c.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-xs p-5 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                      <View className="flex-1" style={{ minWidth: 230 }}>
                        <View className="flex-row items-center gap-2 mb-1">
                          <Text className="text-sm font-extrabold text-[#132A5E]">{c.parent_name} (Ananda {c.child_name})</Text>
                          <View className={`px-2.5 py-0.5 rounded-full ${done ? 'bg-emerald-50' : 'bg-blue-50'}`}>
                            <Text className={`text-[10px] font-bold ${done ? 'text-emerald-700' : 'text-blue-700'}`}>
                              {done ? 'Selesai' : 'Terjadwal'}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-xs font-bold text-[#C81E45]">
                          {c.specialist_name} ({c.specialist_role}) • {c.preferred_date}
                        </Text>
                        <Text className="text-xs text-gray-600 mt-1">Topik: {c.topic}</Text>
                      </View>
                      <View className="flex-row items-center gap-2">
                        {!!c.whatsapp && (
                          <TouchableOpacity
                            onPress={() =>
                              openWa(
                                c.whatsapp,
                                `Halo ${c.parent_name}, kami dari Tim Sobat Ceria mengonfirmasi jadwal konsultasi Anda bersama ${c.specialist_name} pada ${c.preferred_date}.`
                              )
                            }
                            className="bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex-row items-center gap-1"
                          >
                            <Feather name="message-circle" size={13} color="#059669" />
                            <Text className="text-[11px] font-bold text-emerald-700">WA Ortu</Text>
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          onPress={() => handleToggleConsultation(c)}
                          className={`px-3 py-2 rounded-xl ${done ? 'bg-gray-100' : 'bg-[#132A5E]'}`}
                        >
                          <Text className={`text-[11px] font-bold ${done ? 'text-gray-700' : 'text-white'}`}>
                            {done ? 'Buka Lagi' : 'Tandai Selesai'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDeleteConsultation(c.id)} className="w-8 h-8 rounded-xl bg-rose-50 items-center justify-center">
                          <Feather name="trash-2" size={13} color="#C81E45" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )
          )}

          {/* TAB 2: KOMISI MITRA */}
          {tab === 'komisi' && (
            closingLeads.length === 0 ? (
              <View className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 items-center">
                <Feather name="dollar-sign" size={28} color="#94A3B8" />
                <Text className="text-sm font-extrabold text-[#132A5E] mt-2">Belum ada leads Mitra berstatus Closing</Text>
                <Text className="text-xs text-gray-500 mt-1">Begitu Mitra mengubah status prospek menjadi Closing, tagihan komisi akan muncul di sini.</Text>
              </View>
            ) : (
              <View className="flex-col gap-3">
                {closingLeads.map((l) => {
                  const komisi = Math.round((Number(l.estimated_value || 0) * Number(l.commission_rate || 15)) / 100);
                  const paid = l.commission_status === 'Dibayar';
                  return (
                    <View key={l.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-xs p-5 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                      <View className="flex-1" style={{ minWidth: 230 }}>
                        <View className="flex-row items-center gap-2 mb-1">
                          <Text className="text-sm font-extrabold text-[#132A5E]">{l.lead_name}</Text>
                          <View className={`px-2.5 py-0.5 rounded-full ${paid ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                            <Text className={`text-[10px] font-bold ${paid ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {paid ? 'Komisi Dibayar' : 'Menunggu Pembayaran'}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-xs text-gray-500">
                          Mitra: <Text className="font-bold text-[#1E293B]">{l.partner_name || 'Mitra'}</Text> • {l.program} ({l.commission_rate}%)
                        </Text>
                        <Text className="text-xs font-black text-emerald-700 mt-1">
                          Komisi: Rp {komisi.toLocaleString('id-ID')} (Nilai Deal Rp {Number(l.estimated_value || 0).toLocaleString('id-ID')})
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleToggleCommission(l)}
                        className={`px-4 py-2.5 rounded-xl flex-row items-center gap-1.5 ${paid ? 'bg-gray-100' : 'bg-emerald-600'}`}
                      >
                        <Feather name={paid ? 'rotate-ccw' : 'check-circle'} size={13} color={paid ? '#475569' : '#FFFFFF'} />
                        <Text className={`text-xs font-bold ${paid ? 'text-gray-700' : 'text-white'}`}>
                          {paid ? 'Ubah ke Diproses' : 'Tandai Dibayar'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            )
          )}

          {/* TAB 3: MOU KOLABORASI */}
          {tab === 'mou' && (
            mous.length === 0 ? (
              <View className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 items-center">
                <Feather name="briefcase" size={28} color="#94A3B8" />
                <Text className="text-sm font-extrabold text-[#132A5E] mt-2">Belum ada pengajuan MoU Kolaborasi</Text>
                <Text className="text-xs text-gray-500 mt-1">MoU yang diajukan dari Role Kolaborasi akan muncul di sini untuk disetujui Admin.</Text>
              </View>
            ) : (
              <View className="flex-col gap-3">
                {mous.map((m) => (
                  <View key={m.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-xs p-5 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                    <View className="flex-1" style={{ minWidth: 230 }}>
                      <Text className="text-sm font-extrabold text-[#132A5E]">{m.title}</Text>
                      <Text className="text-xs text-gray-500 mt-0.5">
                        Pihak: {m.party_name} • Diajukan oleh {m.owner_name || 'Tim Kolaborasi'} • {m.signed_date}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2" style={{ flexWrap: 'wrap' }}>
                      {!!m.file_url && (
                        <TouchableOpacity
                          onPress={() => {
                            if (Platform.OS === 'web') window.open(m.file_url!, '_blank', 'noopener,noreferrer');
                            else Linking.openURL(m.file_url!).catch(() => {});
                          }}
                          className="bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                        >
                          <Feather name="download" size={12} color="#2563EB" />
                          <Text className="text-[11px] font-bold text-blue-700">Draft PDF</Text>
                        </TouchableOpacity>
                      )}
                      {['Menunggu TTD', 'Aktif', 'Kedaluwarsa'].map((st) => {
                        const isSel = m.status === st;
                        const bg = st === 'Aktif' ? 'bg-emerald-600' : st === 'Menunggu TTD' ? 'bg-amber-500' : 'bg-rose-500';
                        return (
                          <TouchableOpacity
                            key={st}
                            onPress={() => handleMouStatus(m.id, st)}
                            className={`px-3 py-1.5 rounded-full ${isSel ? bg : 'bg-gray-100'}`}
                          >
                            <Text className={`text-[10px] font-bold ${isSel ? 'text-white' : 'text-gray-600'}`}>{st}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </View>
            )
          )}
        </>
      )}
    </ScrollView>
  );
}
