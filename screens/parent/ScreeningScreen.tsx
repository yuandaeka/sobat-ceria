import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { fetchAllScreeningsAdmin, AdminScreeningData } from '../../lib/data';

const FALLBACK_RESULTS: AdminScreeningData[] = [
  {
    id: 's1',
    childId: null,
    childName: 'Arka',
    category: 'Motorik Kasar & Halus',
    status: 'Berkembang Sesuai Harapan',
    scoreDate: '01 Agu 2026',
    psychologistNotes:
      'Koordinasi jemari ananda sangat baik saat memegang kuas melukis dan membentuk tanah liat. Kekuatan fisik kasar dan keseimbangan sudah matang.',
    filledBy: 'Tim Psikolog Sobat Ceria',
    reviewStatus: 'verified',
    scorePct: 90,
  },
  {
    id: 's2',
    childId: null,
    childName: 'Arka',
    category: 'Bahasa & Bicara (Speech)',
    status: 'Mulai Berkembang',
    scoreDate: '01 Agu 2026',
    psychologistNotes:
      'Ananda dapat memahami instruksi fasilitator dengan lancar. Disarankan latihan rutin percakapan dua arah di rumah dan membatasi screen time gadget.',
    filledBy: 'Tim Psikolog Sobat Ceria',
    reviewStatus: 'verified',
    scorePct: 78,
  },
  {
    id: 's3',
    childId: null,
    childName: 'Arka',
    category: 'Sosial Emosional & Mindfulness',
    status: 'Berkembang Sesuai Harapan',
    scoreDate: '01 Agu 2026',
    psychologistNotes:
      'Ananda menunjukkan empati tinggi saat sesi lingkaran cerita dan dengan sabar mau antre berbagi alat mainan bersama teman sebaya.',
    filledBy: 'Tim Psikolog Sobat Ceria',
    reviewStatus: 'verified',
    scorePct: 92,
  },
];

export default function ScreeningScreen({ navigation, user }: { navigation: any; user: any }) {
  const childrenList = user?.children && user.children.length > 0 ? user.children : [{ name: 'Arka', age: 4 }];
  const [selectedChildIdx, setSelectedChildIdx] = useState(0);
  const child = childrenList[selectedChildIdx] || childrenList[0];

  const [verifiedResults, setVerifiedResults] = useState<AdminScreeningData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const all = await fetchAllScreeningsAdmin();
      const verified = all.filter((r) => r.reviewStatus === 'verified');
      setVerifiedResults(verified);
    } catch {
      setVerifiedResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const childMatches = verifiedResults.filter(
    (r) =>
      r.childName.toLowerCase().includes(child.name.toLowerCase()) ||
      child.name.toLowerCase().includes(r.childName.toLowerCase())
  );
  const activeResults = childMatches.length > 0 ? childMatches : verifiedResults;
  const hasLiveData = activeResults.length > 0;
  const displayResults = hasLiveData ? activeResults : FALLBACK_RESULTS;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Berkembang Sesuai Harapan':
        return { text: 'text-[#30B864]', bg: 'bg-[#30B864]/10 border-[#30B864]/20', barColor: '#30B864' };
      case 'Mulai Berkembang':
        return { text: 'text-[#2DA9E9]', bg: 'bg-[#2DA9E9]/10 border-[#2DA9E9]/20', barColor: '#2DA9E9' };
      default:
        return { text: 'text-[#D82B5A]', bg: 'bg-[#D82B5A]/10 border-[#D82B5A]/20', barColor: '#D82B5A' };
    }
  };

  const openScreeningApp = () => {
    const url = 'https://sccreening-sobatceria.vercel.app/';
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(url).catch(() => {});
    }
  };

  const handlePrintPdf = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.print();
    } else {
      alert('Fitur cetak/simpan PDF tersedia pada versi web Sobat Ceria.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-[#FAF6F0]">
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} className="p-4 md:p-8 max-w-5xl mx-auto w-full" showsVerticalScrollIndicator={false}>
        {/* Header Title */}
        <View className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-xs mb-6 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <View className="flex-1" style={{ minWidth: 220 }}>
            <View className="flex-row items-center gap-2 mb-1" style={{ flexWrap: 'wrap' }}>
              <View className="w-2.5 h-2.5 rounded-full bg-[#D82B5A]" />
              <Text className="text-lg md:text-xl font-extrabold text-[#162E5C]">Screening STPPA Digital</Text>
              <View className={`px-2.5 py-0.5 rounded-full border ${hasLiveData ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                <Text className={`text-[10px] font-bold ${hasLiveData ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {hasLiveData ? `${activeResults.length} Terverifikasi Admin` : 'Data Contoh'}
                </Text>
              </View>
            </View>
            <Text className="text-xs text-gray-500 font-medium">
              Hasil evaluasi aspek perkembangan anak yang sudah diverifikasi oleh Tim Psikolog &amp; Admin Sobat Ceria.
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={loadData}
              className="bg-[#FAF6F0] border border-gray-200 px-3 py-2 rounded-full"
            >
              <Feather name="refresh-cw" size={13} color="#162E5C" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (childrenList.length > 1) {
                  setSelectedChildIdx((prev) => (prev + 1) % childrenList.length);
                }
              }}
              className="bg-[#D82B5A]/10 px-3.5 py-1.5 rounded-full border border-[#D82B5A]/20 flex-row items-center gap-1"
            >
              <Text className="text-xs font-black text-[#D82B5A]">{child.name} ({child.age} Thn)</Text>
              {childrenList.length > 1 && <Feather name="chevron-down" size={13} color="#D82B5A" />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Info Banner STPPA */}
        <View className="bg-[#162E5C] p-6 rounded-[2.5rem] mb-6 shadow-md text-white flex-col justify-between">
          <View className="flex-row items-center gap-2 mb-2">
            <Feather name="shield" size={18} color="#FFD100" />
            <Text className="text-white text-sm font-extrabold">Standar Tingkat Pencapaian Perkembangan Anak (STPPA)</Text>
          </View>
          <Text className="text-gray-300 text-xs leading-relaxed font-medium mb-4">
            Pemantauan berkala 6 aspek perkembangan utama: Nilai Agama &amp; Moral, Motorik, Kognitif, Bahasa, Sosial-Emosional, serta Seni.
          </Text>
          <View className="flex-row items-center justify-between gap-3" style={{ flexWrap: 'wrap' }}>
            <View className="bg-white/10 px-3.5 py-2.5 rounded-2xl border border-white/20 flex-row items-center gap-2">
              <Feather name="check-circle" size={14} color="#30B864" />
              <Text className="text-[11px] text-white font-semibold">Diverifikasi Tim Psikolog FKIP UMS</Text>
            </View>
            <TouchableOpacity
              onPress={openScreeningApp}
              className="bg-white px-4 py-2.5 rounded-full flex-row items-center gap-1.5 shadow-sm"
            >
              <Feather name="external-link" size={13} color="#D82B5A" />
              <Text className="text-[#D82B5A] text-xs font-extrabold">Buka Aplikasi Screening</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Screening Results List */}
        <Text className="text-base font-extrabold text-[#162E5C] mb-3">
          Laporan Hasil Sesi Terverifikasi ({displayResults.length})
        </Text>

        {loading ? (
          <View className="bg-white rounded-[2.5rem] border border-gray-100 p-10 items-center mb-6">
            <ActivityIndicator size="small" color="#D82B5A" />
            <Text className="text-xs text-gray-400 mt-2">Memuat hasil screening terverifikasi...</Text>
          </View>
        ) : (
          <View className="flex-col gap-4 mb-6">
            {displayResults.map((result) => {
              const badge = getStatusBadge(result.status);
              const pct = Math.min(100, Math.max(10, result.scorePct || 80));
              return (
                <View key={result.id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xs p-6 card-hover-effect">
                  <View className="flex-row justify-between items-start mb-3" style={{ flexWrap: 'wrap', gap: 8 }}>
                    <View className="flex-1 mr-2" style={{ minWidth: 180 }}>
                      <Text className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">
                        {result.scoreDate} • {result.childName}
                      </Text>
                      <Text className="text-base font-extrabold text-[#162E5C] mt-0.5">{result.category}</Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <Text className="text-xs font-black" style={{ color: badge.barColor }}>{pct}%</Text>
                      <View className={`px-3 py-1 rounded-full border ${badge.bg}`}>
                        <Text className={`text-[10px] font-black ${badge.text}`}>{result.status}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Progress Bar */}
                  <View className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden mb-4">
                    <View className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: badge.barColor }} />
                  </View>

                  {/* Psychologist Notes */}
                  <View className="bg-[#FAF6F0] p-4 rounded-2xl border border-gray-200/60">
                    <View className="flex-row items-center justify-between mb-1.5" style={{ flexWrap: 'wrap', gap: 4 }}>
                      <View className="flex-row items-center gap-2">
                        <Feather name="edit-3" size={14} color="#D82B5A" />
                        <Text className="text-xs font-extrabold text-[#162E5C]">Catatan Fasilitator / Psikolog:</Text>
                      </View>
                      <Text className="text-[10px] text-gray-400 font-semibold">{result.filledBy}</Text>
                    </View>
                    <Text className="text-xs text-gray-600 leading-relaxed italic font-medium">
                      "{result.psychologistNotes || 'Perkembangan ananda terpantau baik sesuai tahap usia.'}"
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Print / Save PDF Action Button */}
        <TouchableOpacity
          className="bg-[#D82B5A] p-4 rounded-full items-center shadow-md hover:bg-[#B01E49] transition-transform active:scale-98 flex-row justify-center gap-2"
          onPress={handlePrintPdf}
        >
          <Feather name="printer" size={18} color="#FFFFFF" />
          <Text className="text-white text-xs font-extrabold">Cetak / Simpan Laporan PDF STPPA</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
