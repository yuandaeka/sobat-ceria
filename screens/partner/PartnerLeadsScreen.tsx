import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchPartnerLeads,
  createPartnerLead,
  updatePartnerLead,
  deletePartnerLead,
  PartnerLeadData,
} from '../../lib/data';

const PROGRAMS = [
  { name: 'Franchise Class Toolkit', rate: 15 },
  { name: 'Kemitraan Sekolah', rate: 10 },
  { name: 'Reseller Worksheet', rate: 25 },
];
const STATUS_OPTS = ['Baru', 'Follow-up', 'Closing'];
const COLORS = ['#F77712', '#2DA9E9', '#30B864', '#8B5CF6', '#C81E45'];

export default function PartnerLeadsScreen({ user }: { user: UserProfile }) {
  const partnerName = user?.parentName || 'Rekan Mitra';

  const [leads, setLeads] = useState<PartnerLeadData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [leadName, setLeadName] = useState('');
  const [contact, setContact] = useState('');
  const [program, setProgram] = useState(PROGRAMS[0].name);
  const [commissionRate, setCommissionRate] = useState(PROGRAMS[0].rate);
  const [estimatedValue, setEstimatedValue] = useState('5000000');
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchPartnerLeads(user?.id);
      setLeads(data);
    } catch {
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleSave = async () => {
    if (!leadName.trim()) {
      setErrMsg('Nama prospek / sekolah wajib diisi.');
      return;
    }
    setSaving(true);
    setErrMsg(null);
    try {
      await createPartnerLead({
        partnerId: user?.id || null,
        partnerName,
        leadName,
        contact,
        program,
        status: 'Baru',
        estimatedValue: Number(estimatedValue.replace(/[^0-9]/g, '')) || 0,
        commissionRate,
        notes,
      });
      setModalOpen(false);
      setLeadName('');
      setContact('');
      setNotes('');
      await loadData();
    } catch (e: any) {
      setErrMsg(e?.message || 'Gagal menambah leads. Pastikan SQL migrasi Tahap 4 sudah dijalankan.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: string, nextStatus: string) => {
    try {
      await updatePartnerLead(id, { status: nextStatus });
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    const ok = Platform.OS === 'web' ? window.confirm('Hapus data prospek leads ini?') : true;
    if (!ok) return;
    try {
      await deletePartnerLead(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch {
      // ignore
    }
  };

  const openWa = (rawPhone: string, name: string) => {
    const cleaned = rawPhone.replace(/[^0-9]/g, '');
    const waPhone = cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned;
    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(`Halo ${name}, perkenalkan saya ${partnerName} dari Sobat Ceria...`)}`;
    if (Platform.OS === 'web') window.open(url, '_blank');
    else Linking.openURL(url);
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Prospek Leads ({leads.length})</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Kelola calon mitra — ubah status ke Closing untuk otomatis menghitung komisi</Text>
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
            <Feather name="user-plus" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Tambah Leads</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-10 items-center">
          <ActivityIndicator size="small" color="#F77712" />
        </View>
      ) : leads.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 items-center">
          <Feather name="user-plus" size={28} color="#F77712" />
          <Text className="text-sm font-extrabold text-[#132A5E] mt-3">Belum ada prospek leads</Text>
          <Text className="text-xs text-gray-500 text-center mt-1 mb-4">Catat sekolah, yayasan, atau komunitas prospek Anda di sini.</Text>
          <TouchableOpacity onPress={() => setModalOpen(true)} className="bg-[#F77712] px-5 py-2.5 rounded-xl">
            <Text className="text-white text-xs font-bold">+ Tambah Leads Pertama</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
          {leads.map((l, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <View key={l.id} className={`flex-row items-center gap-3 px-5 py-4 ${i < leads.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`} style={{ flexWrap: 'wrap' }}>
                <View className="w-11 h-11 rounded-full items-center justify-center shrink-0" style={{ backgroundColor: `${color}20` }}>
                  <Text className="text-xs font-black" style={{ color }}>{l.lead_name[0]?.toUpperCase()}</Text>
                </View>
                <View className="flex-1" style={{ minWidth: 180 }}>
                  <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{l.lead_name}</Text>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5">
                    {l.contact || '-'} • {l.program} ({l.commission_rate}%)
                  </Text>
                  <Text className="text-[11px] font-extrabold text-[#132A5E] mt-0.5">
                    Estimasi Rp {Number(l.estimated_value || 0).toLocaleString('id-ID')}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  {STATUS_OPTS.map((opt) => {
                    const active = l.status === opt;
                    const bg = opt === 'Closing' ? 'bg-emerald-500' : opt === 'Baru' ? 'bg-blue-500' : 'bg-amber-500';
                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => handleStatus(l.id, opt)}
                        className={`px-2.5 py-1 rounded-full ${active ? bg : 'bg-gray-100'}`}
                      >
                        <Text className={`text-[10px] font-bold ${active ? 'text-white' : 'text-gray-500'}`}>{opt}</Text>
                      </TouchableOpacity>
                    );
                  })}
                  {!!l.contact && (
                    <TouchableOpacity onPress={() => openWa(l.contact, l.lead_name)} className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center ml-1">
                      <Feather name="message-circle" size={14} color="#059669" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => handleDelete(l.id)} className="w-8 h-8 rounded-full bg-rose-50 items-center justify-center">
                    <Feather name="trash-2" size={13} color="#C81E45" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Modal Tambah Leads */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-[#132A5E]">Tambah Prospek Leads</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Lembaga / Prospek</Text>
              <TextInput value={leadName} onChangeText={setLeadName} placeholder="Contoh: TK Pelangi Surakarta" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nomor WhatsApp / Kontak</Text>
              <TextInput value={contact} onChangeText={setContact} placeholder="08xxxxxxxxxx" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <Text className="text-xs font-bold text-[#132A5E] mb-2">Program Kemitraan</Text>
              <View className="flex-row gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
                {PROGRAMS.map((p) => (
                  <TouchableOpacity
                    key={p.name}
                    onPress={() => {
                      setProgram(p.name);
                      setCommissionRate(p.rate);
                    }}
                    className={`px-3 py-1.5 rounded-xl border ${program === p.name ? 'bg-[#F77712] border-[#F77712]' : 'bg-gray-50 border-gray-200'}`}
                  >
                    <Text className={`text-[11px] font-bold ${program === p.name ? 'text-white' : 'text-gray-700'}`}>
                      {p.name} ({p.rate}%)
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Estimasi Nilai Penawaran (Rp)</Text>
              <TextInput value={estimatedValue} onChangeText={setEstimatedValue} keyboardType="numeric" className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Catatan (Opsional)</Text>
              <TextInput value={notes} onChangeText={setNotes} placeholder="Rencana follow-up..." className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm mb-3" />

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
              <TouchableOpacity disabled={saving} onPress={handleSave} className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center flex-row justify-center gap-2">
                {saving && <ActivityIndicator size="small" color="#FFFFFF" />}
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Simpan Leads'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
