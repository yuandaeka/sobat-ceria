import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  fetchCollabProjects,
  fetchCollabAgendas,
  fetchCollabMous,
  fetchCollabTeam,
  fetchSharedDocuments,
  CollabProjectData,
  CollabAgendaData,
  CollabMouData,
} from '../../lib/data';

const DAYS = [
  { day: 'Sen', date: '22' },
  { day: 'Sel', date: '23' },
  { day: 'Rab', date: '24', active: true },
  { day: 'Kam', date: '25' },
  { day: 'Jum', date: '26' },
];

export default function CollaborationHome({
  user,
  onNavigate,
}: {
  user: UserProfile;
  onNavigate: (key: string) => void;
}) {
  const name = user?.parentName || 'Rekan Kolaborasi';
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'K';

  const [projects, setProjects] = useState<CollabProjectData[]>([]);
  const [agendas, setAgendas] = useState<CollabAgendaData[]>([]);
  const [mous, setMous] = useState<CollabMouData[]>([]);
  const [teamCount, setTeamCount] = useState(0);
  const [docCount, setDocCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [pData, aData, mData, tData, dData] = await Promise.all([
          fetchCollabProjects().catch(() => [] as CollabProjectData[]),
          fetchCollabAgendas().catch(() => [] as CollabAgendaData[]),
          fetchCollabMous().catch(() => [] as CollabMouData[]),
          fetchCollabTeam().catch(() => []),
          fetchSharedDocuments('collab_doc').catch(() => []),
        ]);
        setProjects(pData);
        setAgendas(aData);
        setMous(mData);
        setTeamCount(tData.length);
        setDocCount(dData.length);
      } catch {
        // graceful fallback
      }
    };
    loadAll();
  }, []);

  const activeMouCount = mous.filter((m) => m.status === 'Aktif').length;
  const pendingMouCount = mous.filter((m) => m.status === 'Menunggu TTD').length;

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.partner_institution.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              placeholder="Cari proyek atau institusi mitra..."
              placeholderTextColor="#94A3B8"
            />
          </View>
          <TouchableOpacity
            className="bg-[#C81E45] px-5 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
            onPress={() => onNavigate('Proyek Kolaborasi')}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text className="text-white text-sm font-bold">Proyek Baru</Text>
          </TouchableOpacity>
          <View className="bg-white px-3.5 py-2.5 rounded-xl border border-[#F1F5F9] shadow-sm flex-row items-center gap-1.5">
            <Feather name="briefcase" size={14} color="#30B864" />
            <Text className="text-xs font-bold text-[#1E293B]">{activeMouCount} MoU Aktif</Text>
          </View>
        </View>

        {/* Hero Banner */}
        <View className="rounded-2xl p-6 mb-6 flex-row items-center justify-between relative overflow-hidden">
          <View className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(135deg, #30B864 0%, #1E9E50 100%)' } as any} />
          <View className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/10" />
          <View className="relative z-10 flex-1 pr-4 max-w-xl">
            <Text className="text-white/80 text-[11px] font-bold uppercase tracking-wider mb-1">Dashboard Kolaborasi</Text>
            <Text className="text-2xl font-black text-white mb-2">Halo, {name}!</Text>
            <Text className="text-white/90 text-sm leading-relaxed mb-4">
              {projects.length > 0
                ? `${projects.length} proyek kolaborasi tercatat dan ${pendingMouCount} MoU menunggu tanda tangan. Kelola rapat, MoU, dan dokumen tim di sini.`
                : `Mulai buat proyek kolaborasi riset & program, jadwalkan rapat, dan kelola dokumen MoU lintas institusi secara terpusat.`}
            </Text>
            <TouchableOpacity
              className="bg-white self-start px-5 py-2.5 rounded-lg flex-row items-center gap-2 hover:bg-emerald-50 transition"
              onPress={() => onNavigate('Proyek Kolaborasi')}
            >
              <Feather name="git-merge" size={15} color="#30B864" />
              <Text className="text-[#30B864] text-sm font-bold">Lihat Proyek</Text>
            </TouchableOpacity>
          </View>
          <View className="relative z-10 hidden md:flex items-center justify-center mr-2">
            <View className="w-28 h-28 rounded-full bg-white/15 border border-white/25 items-center justify-center">
              <Feather name="users" size={48} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Statistik Live */}
        <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Ringkasan Kolaborasi</Text>
        <View className="flex-row gap-3 mb-6" style={{ flexWrap: 'wrap' }}>
          {[
            { label: 'Total Proyek', value: `${projects.length} proyek`, icon: 'layers', color: '#30B864' },
            { label: 'Anggota Tim', value: `${teamCount} orang`, icon: 'users', color: '#2DA9E9' },
            { label: 'Total MoU', value: `${mous.length} MoU`, icon: 'briefcase', color: '#F59E0B' },
            { label: 'Dokumen Arsip', value: `${docCount} file`, icon: 'folder', color: '#8B5CF6' },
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

        {/* Proyek Terbaru */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-base font-extrabold text-[#132A5E]">Proyek Kolaborasi Terbaru</Text>
          <TouchableOpacity onPress={() => onNavigate('Proyek Kolaborasi')} className="flex-row items-center gap-1">
            <Text className="text-[#C81E45] text-xs font-bold">Lihat Semua</Text>
            <Feather name="chevron-right" size={14} color="#C81E45" />
          </TouchableOpacity>
        </View>
        {filteredProjects.length === 0 ? (
          <View className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-8 items-center mb-6">
            <Text className="text-xs font-bold text-[#132A5E]">Belum ada proyek kolaborasi tersimpan</Text>
            <TouchableOpacity onPress={() => onNavigate('Proyek Kolaborasi')} className="bg-[#30B864] px-4 py-2 rounded-xl mt-3">
              <Text className="text-white text-xs font-bold">+ Tambah Proyek Pertama</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
            <View className="flex-row items-center px-5 py-3 border-b border-[#F1F5F9]">
              <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '40%' }}>Proyek</Text>
              <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '28%' }}>Mitra</Text>
              <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '14%' }}>Progres</Text>
              <Text className="text-[10px] font-black text-gray-400 uppercase tracking-wider" style={{ width: '18%' }}>Status</Text>
            </View>
            {filteredProjects.slice(0, 6).map((p, idx) => {
              const active = idx === 0 && (p.status === 'Aktif' || p.status === 'Berjalan');
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => onNavigate('Proyek Kolaborasi')}
                  className={`flex-row items-center px-5 py-3.5 border-b border-[#F1F5F9] ${
                    active ? 'bg-[#30B864] mx-3 my-2 rounded-xl shadow-md' : ''
                  }`}
                >
                  <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-[#1E293B]'}`} style={{ width: '40%' }} numberOfLines={1}>{p.title}</Text>
                  <Text className={`text-xs ${active ? 'text-white/90' : 'text-gray-500'}`} style={{ width: '28%' }} numberOfLines={1}>{p.partner_institution}</Text>
                  <Text className={`text-xs font-extrabold ${active ? 'text-white' : 'text-[#132A5E]'}`} style={{ width: '14%' }}>{p.progress}%</Text>
                  <View style={{ width: '18%' }}>
                    <View className={`self-start px-2.5 py-1 rounded-full ${
                      active ? 'bg-white/20' : p.status === 'Perencanaan' ? 'bg-amber-50' : 'bg-emerald-50'
                    }`}>
                      <Text className={`text-[10px] font-bold ${
                        active ? 'text-white' : p.status === 'Perencanaan' ? 'text-amber-600' : 'text-emerald-600'
                      }`}>{p.status}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* ===== RIGHT PANEL ===== */}
      <View className="hidden xl:flex w-80 bg-white border-l border-[#F1F5F9] flex-col">
        <ScrollView contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
          {/* Profile Bar */}
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center gap-2">
              <TouchableOpacity onPress={() => onNavigate('Agenda Rapat')} className="w-9 h-9 rounded-full bg-gray-50 items-center justify-center">
                <Feather name="calendar" size={16} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onNavigate('MoU & Kerja Sama')} className="w-9 h-9 rounded-full bg-gray-50 items-center justify-center relative">
                <Feather name="briefcase" size={16} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="items-end">
                <Text className="text-xs font-extrabold text-[#1E293B]" numberOfLines={1}>{name}</Text>
                <Text className="text-[10px] text-gray-400 font-medium">Kolaborasi</Text>
              </View>
              <View className="w-9 h-9 rounded-full bg-[#30B864] items-center justify-center">
                <Text className="text-white text-xs font-black">{initials}</Text>
              </View>
            </View>
          </View>

          {/* Kalender */}
          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Kalender Koordinasi</Text>
          <View className="flex-row gap-2 mb-6">
            {DAYS.map((d) => (
              <View key={d.date} className={`flex-1 items-center rounded-xl py-2.5 ${d.active ? 'bg-[#30B864] shadow-md' : 'bg-gray-50'}`}>
                <Text className={`text-[10px] font-bold ${d.active ? 'text-white/80' : 'text-gray-400'}`}>{d.day}</Text>
                <Text className={`text-sm font-extrabold mt-0.5 ${d.active ? 'text-white' : 'text-[#1E293B]'}`}>{d.date}</Text>
              </View>
            ))}
          </View>

          {/* Agenda Rapat Live */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-extrabold text-[#132A5E]">Agenda Terdekat ({agendas.length})</Text>
            <TouchableOpacity onPress={() => onNavigate('Agenda Rapat')}>
              <Text className="text-[#C81E45] text-[11px] font-bold">Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-col gap-2.5 mb-6">
            {agendas.length === 0 ? (
              <Text className="text-xs text-gray-400">Belum ada agenda rapat terjadwal.</Text>
            ) : (
              agendas.slice(0, 4).map((a) => (
                <View key={a.id} className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full items-center justify-center bg-emerald-50">
                    <Feather name="calendar" size={16} color="#30B864" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-extrabold text-[#1E293B]" numberOfLines={1}>{a.title}</Text>
                    <Text className="text-[10px] text-gray-400 font-medium" numberOfLines={1}>{a.agenda_date} • {a.time_slot}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Aksi Cepat */}
          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Aksi Cepat</Text>
          <View className="flex-col gap-2.5">
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-[#30B864] rounded-xl px-4 py-3 hover:opacity-90 transition"
              onPress={() => onNavigate('MoU & Kerja Sama')}
            >
              <Feather name="briefcase" size={16} color="#FFFFFF" />
              <Text className="text-white text-xs font-bold">Ajukan MoU Baru</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-gray-50 border border-[#F1F5F9] rounded-xl px-4 py-3 hover:bg-gray-100 transition"
              onPress={() => onNavigate('Dokumen')}
            >
              <Feather name="upload" size={16} color="#64748B" />
              <Text className="text-[#1E293B] text-xs font-bold">Unggah Dokumen</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
