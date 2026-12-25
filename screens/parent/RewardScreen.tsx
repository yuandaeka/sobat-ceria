import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { fetchWorksheets, fetchVouchers, WorksheetData } from '../../lib/data';

interface WorksheetItem {
  id: string;
  title: string;
  ageGroup: string;
  category: string;
  pages: number;
  fileUrl: string | null;
}

const FALLBACK_WORKSHEETS: WorksheetItem[] = [
  {
    id: 'w1',
    title: 'Focus & Sensory Tracer Kit (PDF Printable)',
    ageGroup: 'Usia 2-3 Tahun',
    category: 'Mini Stimulation',
    pages: 12,
    fileUrl: null,
  },
  {
    id: 'w2',
    title: 'Clay Sculpting & Color Mix Guide',
    ageGroup: 'Usia 3-5 Tahun',
    category: 'Art & Craft',
    pages: 18,
    fileUrl: null,
  },
  {
    id: 'w3',
    title: 'STEAM Fun: Simple Science Experiment Worksheet',
    ageGroup: 'Usia 5-7 Tahun',
    category: 'Science Class',
    pages: 15,
    fileUrl: null,
  },
];

export default function RewardScreen({ navigation, user }: { navigation: any; user: any }) {
  const [worksheets, setWorksheets] = useState<WorksheetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [voucherCode, setVoucherCode] = useState<string>('CERIA10K');
  const [voucherDiscount, setVoucherDiscount] = useState<number>(10000);
  const [voucherDesc, setVoucherDesc] = useState<string>(
    'Gunakan kode promo hemat ini untuk mendapatkan potongan harga pada pendaftaran sesi kelas Sobat Ceria berikutnya.'
  );
  const [copied, setCopied] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [wsData, voucherData] = await Promise.all([
        fetchWorksheets().catch(() => [] as WorksheetData[]),
        fetchVouchers().catch(() => []),
      ]);
      if (wsData.length > 0) {
        setWorksheets(
          wsData.map((w: WorksheetData) => ({
            id: w.id,
            title: w.title,
            ageGroup: w.age_group,
            category: w.category,
            pages: w.pages,
            fileUrl: w.file_url || null,
          }))
        );
        setIsLive(true);
      } else {
        setWorksheets(FALLBACK_WORKSHEETS);
        setIsLive(false);
      }
      if (voucherData.length > 0) {
        setVoucherCode(voucherData[0].code);
        setVoucherDiscount(Number(voucherData[0].discount_amount || 10000));
        if (voucherData[0].description) {
          setVoucherDesc(voucherData[0].description);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDownload = (ws: WorksheetItem) => {
    if (ws.fileUrl) {
      if (Platform.OS === 'web') {
        window.open(ws.fileUrl, '_blank', 'noopener,noreferrer');
      } else {
        Linking.openURL(ws.fileUrl).catch(() => {});
      }
      return;
    }
    const msg = `File PDF untuk "${ws.title}" belum diunggah oleh Admin/Guru Sobat Ceria.`;
    if (Platform.OS === 'web') window.alert(msg);
    else alert(msg);
  };

  const handleCopyCode = () => {
    if (Platform.OS === 'web') {
      window.navigator?.clipboard?.writeText(voucherCode);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-[#FAF6F0]">
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} className="p-4 md:p-8 max-w-5xl mx-auto w-full" showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-xs mb-6 flex-row items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <View className="flex-1" style={{ minWidth: 220 }}>
            <View className="flex-row items-center gap-2 mb-1">
              <View className="w-2.5 h-2.5 rounded-full bg-[#D82B5A]" />
              <Text className="text-lg md:text-xl font-extrabold text-[#162E5C]">Reward &amp; Worksheet Gratis</Text>
              {isLive && (
                <View className="bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <Text className="text-[10px] font-bold text-emerald-700">{worksheets.length} Live</Text>
                </View>
              )}
            </View>
            <Text className="text-xs text-gray-500 font-medium">
              Klaim voucher hemat dan unduh materi lembar kerja printable siap cetak dari Admin &amp; Guru Sobat Ceria.
            </Text>
          </View>
          <TouchableOpacity
            onPress={loadData}
            className="bg-[#FAF6F0] border border-gray-200 px-3.5 py-2 rounded-xl flex-row items-center gap-1.5"
          >
            <Feather name="refresh-cw" size={13} color="#162E5C" />
            <Text className="text-xs font-bold text-[#162E5C]">Muat Ulang</Text>
          </TouchableOpacity>
        </View>

        {/* Voucher Promo Card */}
        <View className="bg-white border border-gray-100 shadow-xs rounded-[2.5rem] p-6 md:p-8 mb-6 card-hover-effect">
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-1 mr-2">
              <View className="bg-[#D82B5A]/10 self-start px-3 py-1 rounded-full mb-1 border border-[#D82B5A]/20">
                <Text className="text-[10px] font-black text-[#D82B5A] uppercase tracking-widest">MEMBER PROMO REWARD</Text>
              </View>
              <Text className="text-base md:text-lg font-extrabold text-[#162E5C] leading-snug">
                Voucher Hemat Rp {voucherDiscount.toLocaleString('id-ID')}
              </Text>
            </View>
            <View className="w-12 h-12 bg-[#D82B5A]/10 rounded-2xl items-center justify-center border border-[#D82B5A]/20">
              <Feather name="gift" size={22} color="#D82B5A" />
            </View>
          </View>
          <Text className="text-xs text-gray-600 leading-relaxed font-medium mb-4">
            {voucherDesc}
          </Text>

          <View className="flex-row gap-3">
            <View className="flex-1 bg-[#FAF6F0] border-2 border-dashed border-[#D82B5A]/40 py-3 rounded-2xl items-center justify-center">
              <Text className="text-[#D82B5A] text-lg font-black tracking-widest">{voucherCode}</Text>
            </View>
            <TouchableOpacity
              className="bg-[#D82B5A] px-6 rounded-2xl items-center justify-center shadow-md hover:bg-[#B01E49] transition-transform active:scale-95 flex-row gap-1.5"
              onPress={handleCopyCode}
            >
              <Feather name={copied ? 'check' : 'copy'} size={13} color="#FFFFFF" />
              <Text className="text-white text-xs font-extrabold">{copied ? 'Tersalin!' : 'Salin Kode'}</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-[10px] text-gray-400 font-medium mt-3">*Voucher berlaku untuk pendaftaran program kelas resmi Sobat Ceria.</Text>
        </View>

        {/* Printable Worksheets Section */}
        <Text className="text-base font-extrabold text-[#162E5C] mb-3">
          Printable Worksheet PDF Gratis ({worksheets.length})
        </Text>

        {loading ? (
          <View className="bg-white rounded-[2rem] border border-gray-100 p-10 items-center">
            <ActivityIndicator size="small" color="#D82B5A" />
            <Text className="text-xs text-gray-400 mt-2">Memuat daftar worksheet terbaru...</Text>
          </View>
        ) : (
          <View className="flex-col gap-4">
            {worksheets.map((ws) => (
              <View key={ws.id} className="bg-white rounded-[2rem] border border-gray-100 shadow-xs p-5 flex-row items-center justify-between card-hover-effect" style={{ flexWrap: 'wrap', gap: 12 }}>
                <View className="flex-1" style={{ minWidth: 220 }}>
                  <View className="flex-row items-center gap-2 mb-1" style={{ flexWrap: 'wrap' }}>
                    <View className="bg-[#162E5C] px-2.5 py-0.5 rounded-full">
                      <Text className="text-[9px] font-black text-white">{ws.category}</Text>
                    </View>
                    <Text className="text-[10px] font-bold text-[#D82B5A]">{ws.ageGroup}</Text>
                    <View className={`px-2 py-0.5 rounded-full ${ws.fileUrl ? 'bg-emerald-50' : 'bg-gray-100'}`}>
                      <Text className={`text-[9px] font-bold ${ws.fileUrl ? 'text-emerald-700' : 'text-gray-500'}`}>
                        {ws.fileUrl ? 'PDF Siap Unduh' : 'Menunggu File'}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-sm font-extrabold text-[#162E5C] leading-snug mb-1">{ws.title}</Text>
                  <View className="flex-row items-center gap-1.5">
                    <Feather name="file-text" size={12} color="#9CA3AF" />
                    <Text className="text-[11px] text-gray-500 font-medium">{ws.pages} Halaman • Printable Worksheet Sobat Ceria</Text>
                  </View>
                </View>

                <TouchableOpacity
                  className={`px-4 py-3 rounded-full flex-row items-center gap-1.5 shadow-sm transition-transform active:scale-95 ${
                    ws.fileUrl ? 'bg-[#D82B5A] hover:bg-[#B01E49]' : 'bg-gray-200'
                  }`}
                  onPress={() => handleDownload(ws)}
                >
                  <Feather name="download" size={15} color={ws.fileUrl ? '#FFFFFF' : '#64748B'} />
                  <Text className={`text-xs font-extrabold ${ws.fileUrl ? 'text-white' : 'text-gray-600'}`}>
                    {ws.fileUrl ? 'Unduh PDF' : 'Belum Ada File'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
