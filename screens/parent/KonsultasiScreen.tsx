import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import { fetchConsultations, createConsultation, ConsultationData } from '../../lib/data';

const SPECIALISTS = [
  {
    name: 'Bunda Sarah, M.Psi',
    role: 'Psikolog Anak',
    specialty: 'Tumbuh kembang & emosi',
    color: '#8B5CF6',
    online: true,
  },
  {
    name: 'Kak Fatimah, S.Pd',
    role: 'Tutor Science',
    specialty: 'Stimulasi kognitif & STEAM',
    color: '#2DA9E9',
    online: true,
  },
  {
    name: 'dr. Raditya Sp.A',
    role: 'Konsultan Medis',
    specialty: 'Kesehatan & nutrisi anak',
    color: '#30B864',
    online: false,
  },
  {
    name: 'Kak Dina, S.Pd',
    role: 'Tutor Sensory',
    specialty: 'Motorik halus & sensori',
    color: '#F77712',
    online: true,
  },
  {
    name: 'Bu Rina, M.Psi',
    role: 'Psikolog Klinis',
    specialty: 'Perilaku & regulasi emosi',
    color: '#C81E45',
    online: false,
  },
];

export default function KonsultasiScreen({ user }: { user: UserProfile }) {
  const parentName = user?.parentName || 'Bunda';
  const defaultChild = user?.children?.[0]?.name || 'Ananda';

  const [consultations, setConsultations] = useState<ConsultationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [selectedSpecialist, setSelectedSpecialist] = useState(SPECIALISTS[0]);
  const [childName, setChildName] = useState(defaultChild);
  const [preferredDate, setPreferredDate] = useState('Sabtu, 10:00 WIB');
  const [whatsapp, setWhatsapp] = useState(user?.phone || '');
  const [topic, setTopic] = useState('');

  const loadConsultations = async () => {
    setLoading(true);
    try {
      const data = await fetchConsultations(user?.id);
      setConsultations(data);
    } catch {
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, [user?.id]);

  const openBooking = (specialist = SPECIALISTS[0]) => {
    setSelectedSpecialist(specialist);
    setChildName(defaultChild);
    setWhatsapp(user?.phone || '');
    setFeedback(null);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!childName.trim() || !preferredDate.trim() || !topic.trim()) {
      setFeedback('Mohon lengkapi nama anak, jadwal pilihan, dan topik konsultasi.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await createConsultation({
        profileId: user?.id || null,
        parentName,
        childName,
        specialistName: selectedSpecialist.name,
        specialistRole: selectedSpecialist.role,
        topic,
        preferredDate,
        whatsapp,
      });
      setModalOpen(false);
      setTopic('');
      await loadConsultations();
      if (Platform.OS === 'web') {
        window.alert('Jadwal konsultasi berhasil disimpan! Tim ahli Sobat Ceria akan segera menghubungi Anda.');
      }
    } catch (err: any) {
      setFeedback(err?.message || 'Gagal menyimpan jadwal konsultasi. Pastikan migrasi tabel consultations sudah dijalankan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-[#FAF7F2]"
      contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Konsultasi Psikolog</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">Ngobrol langsung dengan psikolog & fasilitator Sobat Ceria</Text>
        </View>
        <TouchableOpacity
          onPress={() => openBooking(SPECIALISTS[0])}
          className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
        >
          <Feather name="calendar" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Jadwalkan Sesi</Text>
        </TouchableOpacity>
      </View>

      {/* Intro Banner */}
      <View className="rounded-2xl p-5 mb-6 relative overflow-hidden">
        <View
          className="absolute inset-0"
          style={{ backgroundImage: 'linear-gradient(135deg, #C81E45 0%, #9F1239 100%)' } as any}
        />
        <View className="relative z-10 flex-row items-center gap-4">
          <View className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 items-center justify-center shrink-0">
            <Feather name="message-circle" size={22} color="#FFFFFF" />
          </View>
          <View className="flex-1">
            <Text className="text-white text-sm font-extrabold mb-0.5">Punya pertanyaan seputar tumbuh kembang?</Text>
            <Text className="text-white/85 text-xs leading-relaxed">
              Halo {parentName}, konsultasikan kekhawatiran Anda dengan tim ahli kami — gratis untuk anggota.
            </Text>
          </View>
        </View>
      </View>

      {/* Jadwal Konsultasi Saya (Live Supabase) */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-extrabold text-[#132A5E]">Jadwal Konsultasi Saya ({consultations.length})</Text>
        <TouchableOpacity onPress={loadConsultations} className="flex-row items-center gap-1">
          <Feather name="refresh-cw" size={12} color="#64748B" />
          <Text className="text-[11px] font-bold text-gray-500">Refresh</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <View className="bg-white rounded-2xl border border-[#F1F5F9] p-6 items-center mb-6">
          <ActivityIndicator size="small" color="#C81E45" />
        </View>
      ) : consultations.length === 0 ? (
        <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-5 mb-6 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-10 h-10 rounded-xl bg-rose-50 items-center justify-center">
              <Feather name="calendar" size={18} color="#C81E45" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-extrabold text-[#132A5E]">Belum ada sesi konsultasi terjadwal</Text>
              <Text className="text-[11px] text-gray-500 mt-0.5">Pilih salah satu psikolog atau fasilitator di bawah untuk menjadwalkan sesi 1:1.</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => openBooking(SPECIALISTS[0])} className="bg-[#132A5E] px-3.5 py-2 rounded-xl">
            <Text className="text-white text-[11px] font-bold">+ Buat Jadwal</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-col gap-3 mb-6">
          {consultations.map((c) => (
            <View key={c.id} className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-4 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 10 }}>
              <View className="flex-1" style={{ minWidth: 220 }}>
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-sm font-extrabold text-[#132A5E]">{c.specialist_name}</Text>
                  <View className={`px-2 py-0.5 rounded-full ${c.status === 'completed' ? 'bg-emerald-50' : 'bg-blue-50'}`}>
                    <Text className={`text-[10px] font-bold ${c.status === 'completed' ? 'text-emerald-700' : 'text-blue-700'}`}>
                      {c.status === 'completed' ? 'Selesai' : 'Terjadwal'}
                    </Text>
                  </View>
                </View>
                <Text className="text-[11px] text-gray-500 font-medium">
                  Ananda {c.child_name} • {c.preferred_date}
                </Text>
                <Text className="text-xs text-gray-700 mt-1.5">Topik: {c.topic}</Text>
              </View>
              <View className="bg-[#FAF7F2] px-3 py-1.5 rounded-xl border border-[#E2E8F0]">
                <Text className="text-[10px] font-bold text-[#132A5E]">{c.specialist_role}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Specialist List */}
      <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Tim Ahli Tersedia</Text>
      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
        {SPECIALISTS.map((s, i) => (
          <View key={s.name} className={`flex-row items-center gap-3.5 px-5 py-4 ${i < SPECIALISTS.length - 1 ? 'border-b border-[#F1F5F9]' : ''}`}>
            <View className="relative">
              <View className="w-11 h-11 rounded-full items-center justify-center" style={{ backgroundColor: `${s.color}20` }}>
                <Text className="text-xs font-black" style={{ color: s.color }}>
                  {s.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                </Text>
              </View>
              {s.online && (
                <View className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
              )}
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <Text className="text-sm font-extrabold text-[#1E293B]">{s.name}</Text>
                {s.online && <View className="bg-emerald-50 px-2 py-0.5 rounded-full"><Text className="text-[9px] font-bold text-emerald-600">Online</Text></View>}
              </View>
              <Text className="text-[11px] text-gray-500 font-medium mt-0.5">{s.role} • {s.specialty}</Text>
            </View>
            <TouchableOpacity
              onPress={() => openBooking(s)}
              className="px-3.5 py-2 rounded-xl bg-[#C81E45]/10 flex-row items-center gap-1.5"
            >
              <Feather name="calendar" size={13} color="#C81E45" />
              <Text className="text-[11px] font-bold text-[#C81E45]">Booking</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Jadwal CTA */}
      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm p-5 flex-row items-center gap-4" style={{ flexWrap: 'wrap' }}>
        <View className="w-12 h-12 rounded-2xl bg-[#132A5E]/5 items-center justify-center shrink-0">
          <Feather name="clock" size={22} color="#132A5E" />
        </View>
        <View className="flex-1" style={{ minWidth: 200 }}>
          <Text className="text-sm font-extrabold text-[#132A5E]">Sesi konsultasi 1:1 (30 menit)</Text>
          <Text className="text-[11px] text-gray-500 font-medium mt-0.5 leading-relaxed">
            Pilih jadwal yang sesuai, diskusi via chat atau video call langsung dengan ahli.
          </Text>
        </View>
        <TouchableOpacity
          className="bg-[#132A5E] px-4 py-2.5 rounded-xl flex-row items-center gap-2 hover:bg-[#0B1F4B] transition"
          onPress={() => openBooking(SPECIALISTS[0])}
        >
          <Feather name="calendar" size={14} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">Pilih Jadwal</Text>
        </TouchableOpacity>
      </View>

      {/* Modal Booking Konsultasi */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-lg font-extrabold text-[#132A5E]">Jadwalkan Konsultasi 1:1</Text>
                <Text className="text-xs text-gray-500 mt-0.5">Tersimpan langsung ke database Sobat Ceria</Text>
              </View>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-[#132A5E] mb-2">Pilih Tim Ahli</Text>
              <View className="flex-row gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
                {SPECIALISTS.map((s) => {
                  const active = selectedSpecialist.name === s.name;
                  return (
                    <TouchableOpacity
                      key={s.name}
                      onPress={() => setSelectedSpecialist(s)}
                      className={`px-3 py-1.5 rounded-xl border ${active ? 'bg-[#C81E45] border-[#C81E45]' : 'bg-gray-50 border-gray-200'}`}
                    >
                      <Text className={`text-[11px] font-bold ${active ? 'text-white' : 'text-gray-700'}`}>{s.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nama Anak</Text>
              <TextInput
                value={childName}
                onChangeText={setChildName}
                placeholder="Contoh: Arka"
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm text-[#1E293B] mb-3"
              />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Hari & Jam Pilihan</Text>
              <TextInput
                value={preferredDate}
                onChangeText={setPreferredDate}
                placeholder="Contoh: Sabtu, 10:00 WIB"
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm text-[#1E293B] mb-3"
              />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Nomor WhatsApp</Text>
              <TextInput
                value={whatsapp}
                onChangeText={setWhatsapp}
                placeholder="08xxxxxxxxxx"
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm text-[#1E293B] mb-3"
              />

              <Text className="text-xs font-bold text-[#132A5E] mb-1">Topik / Pertanyaan Konsultasi</Text>
              <TextInput
                value={topic}
                onChangeText={setTopic}
                placeholder="Ceritakan singkat hal yang ingin didiskusikan..."
                multiline
                numberOfLines={3}
                className="bg-[#FAF7F2] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 text-sm text-[#1E293B] mb-3"
                style={{ minHeight: 80, textAlignVertical: 'top' }}
              />

              {feedback && (
                <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 mb-3">
                  <Text className="text-xs text-rose-700 font-semibold">{feedback}</Text>
                </View>
              )}
            </ScrollView>

            <View className="flex-row gap-3 mt-4">
              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                className="flex-1 py-3 rounded-xl border border-[#E2E8F0] items-center"
              >
                <Text className="text-xs font-bold text-gray-600">Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={saving}
                onPress={handleSubmit}
                className="flex-1 py-3 rounded-xl bg-[#C81E45] items-center flex-row justify-center gap-2"
              >
                {saving && <ActivityIndicator size="small" color="#FFFFFF" />}
                <Text className="text-xs font-bold text-white">{saving ? 'Menyimpan...' : 'Konfirmasi Jadwal'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
