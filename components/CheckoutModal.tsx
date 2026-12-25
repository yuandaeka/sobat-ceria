import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image,
  Linking,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Course } from '../types';
import { createOrder, fetchVouchers, uploadPaymentProof, VoucherData } from '../lib/data';
import { syncOrderToSheet } from '../lib/sheets';

interface CheckoutModalProps {
  visible: boolean;
  course: Course;
  user: any;
  onClose: () => void;
}

const PAYMENT_METHODS = [
  { key: 'QRIS Sobat Ceria', desc: 'Scan QRIS via BCA, BRI, Mandiri, GoPay, OVO, DANA, ShopeePay' },
  { key: 'Transfer Bank / E-Wallet', desc: 'Transfer manual & unggah foto bukti transaksi di bawah' },
];

export default function CheckoutModal({ visible, course, user, onClose }: CheckoutModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [voucherCode, setVoucherCode] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);
  const [appliedVoucher, setAppliedVoucher] = useState<string>('');
  const [guestChildName, setGuestChildName] = useState<string>('');
  const [guestWhatsApp, setGuestWhatsApp] = useState<string>('');
  const [vouchers, setVouchers] = useState<VoucherData[]>([]);

  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0].key);
  const [proofUrl, setProofUrl] = useState<string>('');
  const [proofFileName, setProofFileName] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setStep(1);
      setErrorMsg(null);
      fetchVouchers()
        .then(setVouchers)
        .catch(() => setVouchers([]));
    }
  }, [visible]);

  const alertMessage = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleApplyVoucher = () => {
    const code = voucherCode.trim().toUpperCase();
    if (!code) {
      setErrorMsg('Harap masukkan kode voucher terlebih dahulu.');
      return;
    }
    setErrorMsg(null);
    const found = vouchers.find((v) => v.code.toUpperCase() === code);
    if (found) {
      setDiscount(found.discount_amount);
      setAppliedVoucher(found.code);
    } else {
      setErrorMsg('Kode voucher tidak ditemukan atau sudah tidak aktif.');
    }
  };

  const handleGoToPayment = () => {
    setErrorMsg(null);
    if (!user && (!guestChildName.trim() || !guestWhatsApp.trim())) {
      setErrorMsg('Harap isi Nama Anak dan Nomor WhatsApp Orang Tua terlebih dahulu.');
      return;
    }
    setStep(2);
  };

  const handlePickProof = () => {
    if (Platform.OS !== 'web') {
      alertMessage('Info', 'Upload bukti transfer dari folder tersedia di versi web.');
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,application/pdf';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploading(true);
      setErrorMsg(null);
      try {
        const publicUrl = await uploadPaymentProof(file, file.name);
        setProofUrl(publicUrl);
        setProofFileName(file.name);
      } catch (e: any) {
        setErrorMsg(e?.message || 'Gagal mengunggah bukti bayar. Pastikan SQL migrasi 0011 sudah dijalankan.');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const totalPayable = Math.max(0, course.price - discount);
  const resolvedChildName = guestChildName.trim() || user?.children?.[0]?.name || 'Anak Ceria';
  const resolvedWhatsApp = guestWhatsApp.trim() || user?.phone || '';

  const handleConfirmOrder = async () => {
    setErrorMsg(null);
    if (totalPayable > 0 && !proofUrl) {
      setErrorMsg('Mohon unggah foto/screenshot bukti pembayaran terlebih dahulu sebelum mengirim.');
      return;
    }
    setSubmitting(true);
    try {
      await createOrder({
        courseId: course.id,
        childName: resolvedChildName,
        whatsapp: resolvedWhatsApp,
        voucherCode: appliedVoucher || null,
        discount,
        totalAmount: totalPayable,
        status: totalPayable === 0 ? 'paid' : 'pending',
        paymentMethod,
        paymentProofUrl: proofUrl || null,
      });

      await syncOrderToSheet({
        courseTitle: course.title,
        courseCategory: course.category,
        childName: resolvedChildName,
        whatsapp: resolvedWhatsApp,
        voucherCode: appliedVoucher || null,
        discount,
        totalAmount: totalPayable,
        status: totalPayable === 0 ? 'paid' : 'pending',
      }).catch(() => {});

      setStep(3);
    } catch (e: any) {
      setErrorMsg(e?.message || 'Gagal menyimpan pesanan. Pastikan SQL migrasi 0011 sudah dijalankan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseReset = () => {
    setStep(1);
    setVoucherCode('');
    setDiscount(0);
    setAppliedVoucher('');
    setGuestChildName('');
    setGuestWhatsApp('');
    setProofUrl('');
    setProofFileName('');
    setErrorMsg(null);
    onClose();
  };

  const handleConfirmWa = () => {
    const msg = encodeURIComponent(
      `Halo Admin Sobat Ceria, saya baru saja mendaftar kelas "${course.title}" untuk Ananda ${resolvedChildName} dengan total Rp ${totalPayable.toLocaleString('id-ID')} (${paymentMethod}). Bukti transfer sudah saya unggah di aplikasi. Mohon verifikasinya ya!`
    );
    const url = `https://wa.me/6285876332598?text=${msg}`;
    if (Platform.OS === 'web') window.open(url, '_blank');
    else Linking.openURL(url).catch(() => {});
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleCloseReset}>
      <View className="flex-1 bg-brand-navy/60 justify-center items-center p-4">
        <View className="bg-white w-full max-w-[460px] rounded-[32px] p-6 shadow-2xl max-h-[92vh]">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-lg font-black text-brand-navy">
                {step === 1 ? 'Detail Checkout' : step === 2 ? 'Pembayaran & Bukti Transfer' : 'Menunggu Verifikasi Admin'}
              </Text>
              <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">
                {step === 1 ? 'Langkah 1 dari 2 • Ringkasan' : step === 2 ? 'Langkah 2 dari 2 • Upload Bukti' : 'Pesanan Tercatat'}
              </Text>
            </View>
            <TouchableOpacity onPress={handleCloseReset} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
              <Feather name="x" size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {errorMsg && step !== 3 && (
              <View className="bg-rose-50 border border-rose-200 rounded-2xl p-3 mb-4 flex-row items-center gap-2">
                <Feather name="alert-circle" size={15} color="#E11D48" />
                <Text className="text-[11px] font-semibold text-rose-700 flex-1">{errorMsg}</Text>
              </View>
            )}

            {/* ===== STEP 1: RINGKASAN & VOUCHER ===== */}
            {step === 1 && (
              <>
                <View className="flex-row justify-between items-start bg-gray-50 rounded-2xl p-4 border border-gray-200 mb-3">
                  <View className="flex-1 mr-2">
                    <Text className="text-[9px] font-extrabold text-brand-primary uppercase tracking-wider mb-1">
                      {course.category} • {course.ageRange}
                    </Text>
                    <Text className="text-xs font-bold text-brand-navy">{course.title}</Text>
                    {course.facilitator && (
                      <Text className="text-[10px] text-gray-500 mt-1">Fasilitator: {course.facilitator}</Text>
                    )}
                  </View>
                  <Text className="text-xs font-black text-brand-navy">Rp {course.price.toLocaleString('id-ID')}</Text>
                </View>

                {vouchers.length > 0 && (
                  <View className="bg-brand-pastel rounded-xl py-2.5 px-3.5 mb-4 border border-brand-primary/10 flex-row items-center justify-center gap-1.5">
                    <Feather name="tag" size={13} color="#8B22C0" />
                    <Text className="text-[10px] font-extrabold text-brand-primary text-center">
                      Gunakan voucher "{vouchers[0].code}" untuk diskon Rp {Number(vouchers[0].discount_amount || 0).toLocaleString('id-ID')}!
                    </Text>
                  </View>
                )}

                {/* Voucher Input */}
                <View className="mb-4">
                  <Text className="text-[10px] font-black text-brand-navy mb-1.5 uppercase tracking-wider">
                    Gunakan Kode Promo
                  </Text>
                  <View className="flex-row gap-2">
                    <TextInput
                      className="flex-1 h-11 bg-gray-50 border border-gray-300 rounded-xl px-3.5 text-xs text-brand-navy"
                      placeholder="Masukkan kode voucher..."
                      placeholderTextColor="#9CA3AF"
                      value={voucherCode}
                      onChangeText={setVoucherCode}
                      autoCapitalize="characters"
                    />
                    <TouchableOpacity className="bg-brand-navy rounded-xl px-5 justify-center items-center" onPress={handleApplyVoucher}>
                      <Text className="text-white font-extrabold text-xs">Klaim</Text>
                    </TouchableOpacity>
                  </View>
                  {appliedVoucher ? (
                    <View className="flex-row items-center gap-1 mt-1.5">
                      <Feather name="check-circle" size={12} color="#059669" />
                      <Text className="text-[10px] text-emerald-600 font-extrabold">
                        Voucher "{appliedVoucher}" berhasil dipasang! (-Rp {discount.toLocaleString('id-ID')})
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Guest Checkout Fields */}
                {!user && (
                  <View className="mb-4">
                    <Text className="text-[10px] font-black text-brand-navy mb-1.5 uppercase tracking-wider">
                      Informasi Orang Tua &amp; Anak
                    </Text>
                    <TextInput
                      className="w-full h-11 bg-gray-50 border border-gray-300 rounded-xl px-3.5 text-xs text-brand-navy mb-2"
                      placeholder="Nama Anak (e.g. Arka)"
                      placeholderTextColor="#9CA3AF"
                      value={guestChildName}
                      onChangeText={setGuestChildName}
                    />
                    <TextInput
                      className="w-full h-11 bg-gray-50 border border-gray-300 rounded-xl px-3.5 text-xs text-brand-navy"
                      placeholder="Nomor WhatsApp Orang Tua"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="phone-pad"
                      value={guestWhatsApp}
                      onChangeText={setGuestWhatsApp}
                    />
                  </View>
                )}

                {/* Price Breakdown */}
                <View className="bg-brand-cream rounded-2xl p-4 border border-brand-orange/10 mb-5">
                  <Text className="text-[10px] font-black text-brand-navy mb-3 uppercase tracking-wider">Ringkasan Pembayaran</Text>
                  <View className="flex-row justify-between mb-2">
                    <Text className="text-[11px] text-gray-500">Harga Sesi Kelas</Text>
                    <Text className="text-[11px] font-bold text-brand-navy">Rp {course.price.toLocaleString('id-ID')}</Text>
                  </View>
                  {discount > 0 && (
                    <View className="flex-row justify-between mb-2">
                      <Text className="text-[11px] text-gray-500">Diskon Promo</Text>
                      <Text className="text-[11px] font-bold text-emerald-600">- Rp {discount.toLocaleString('id-ID')}</Text>
                    </View>
                  )}
                  <View className="flex-row justify-between border-t border-brand-navy/10 pt-2.5 mt-1.5">
                    <Text className="text-xs font-extrabold text-brand-navy">Total Pembayaran</Text>
                    <Text className="text-sm font-black text-brand-primary">Rp {totalPayable.toLocaleString('id-ID')}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  className="bg-brand-primary h-12 rounded-2xl justify-center items-center mb-2 shadow-lg flex-row gap-2"
                  onPress={handleGoToPayment}
                >
                  <Text className="text-white font-extrabold text-xs">Lanjut ke Pembayaran</Text>
                  <Feather name="arrow-right" size={14} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity className="h-9 justify-center items-center" onPress={handleCloseReset}>
                  <Text className="text-rose-600 font-extrabold text-xs">Batal</Text>
                </TouchableOpacity>
              </>
            )}

            {/* ===== STEP 2: INSTRUKSI TRANSFER & UPLOAD BUKTI ===== */}
            {step === 2 && (
              <>
                <View className="bg-[#162E5C] rounded-2xl p-4 mb-4">
                  <Text className="text-[10px] font-bold text-white/75 uppercase tracking-wider">Total yang Harus Dibayar</Text>
                  <Text className="text-2xl font-black text-white mt-0.5">Rp {totalPayable.toLocaleString('id-ID')}</Text>
                  <Text className="text-[11px] text-white/80 mt-1">
                    {course.title} • Ananda {resolvedChildName}
                  </Text>
                </View>

                <Text className="text-[10px] font-black text-brand-navy mb-2 uppercase tracking-wider">Pilih Metode Pembayaran</Text>
                <View className="flex-col gap-2 mb-4">
                  {PAYMENT_METHODS.map((m) => {
                    const active = paymentMethod === m.key;
                    return (
                      <TouchableOpacity
                        key={m.key}
                        onPress={() => setPaymentMethod(m.key)}
                        className={`p-3.5 rounded-2xl border ${active ? 'bg-rose-50/70 border-[#D82B5A]' : 'bg-gray-50 border-gray-200'}`}
                      >
                        <View className="flex-row items-center justify-between">
                          <Text className="text-xs font-extrabold text-[#162E5C]">{m.key}</Text>
                          <View className={`w-4 h-4 rounded-full border items-center justify-center ${active ? 'border-[#D82B5A] bg-[#D82B5A]' : 'border-gray-300'}`}>
                            {active && <Feather name="check" size={10} color="#FFFFFF" />}
                          </View>
                        </View>
                        <Text className="text-[10px] text-gray-500 mt-1">{m.desc}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 mb-4">
                  <Text className="text-[11px] font-extrabold text-amber-900 mb-1">Instruksi Pembayaran Resmi</Text>
                  <Text className="text-[11px] text-amber-800 leading-relaxed">
                    Lakukan pembayaran sesuai nominal di atas melalui QRIS / rekening resmi Sobat Ceria (hubungi Admin di WA +62 858-7633-2598 jika butuh kode QRIS), lalu unggah bukti transfer di bawah ini.
                  </Text>
                </View>

                <Text className="text-[10px] font-black text-brand-navy mb-1.5 uppercase tracking-wider">
                  Upload Bukti Transfer / Screenshot *
                </Text>
                <TouchableOpacity
                  disabled={uploading}
                  onPress={handlePickProof}
                  className="border-2 border-dashed border-[#D82B5A]/50 bg-rose-50/30 rounded-2xl p-4 items-center justify-center mb-3 flex-row gap-2"
                >
                  {uploading ? <ActivityIndicator size="small" color="#D82B5A" /> : <Feather name="upload" size={16} color="#D82B5A" />}
                  <Text className="text-xs font-extrabold text-[#D82B5A]">
                    {uploading ? 'Mengunggah bukti bayar...' : proofUrl ? `Terunggah: ${proofFileName || 'Bukti Bayar'} (Ganti)` : 'Pilih Foto / PDF Bukti Bayar'}
                  </Text>
                </TouchableOpacity>

                {!!proofUrl && !proofUrl.toLowerCase().endsWith('.pdf') && (
                  <Image
                    source={{ uri: proofUrl }}
                    style={{ width: '100%', height: 150, borderRadius: 16, marginBottom: 14 }}
                    resizeMode="cover"
                  />
                )}

                <View className="flex-row gap-2.5 mt-2">
                  <TouchableOpacity
                    disabled={submitting}
                    onPress={() => {
                      setErrorMsg(null);
                      setStep(1);
                    }}
                    className="px-4 h-12 rounded-2xl border border-gray-200 justify-center items-center"
                  >
                    <Text className="text-xs font-bold text-gray-600">Kembali</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={submitting || uploading}
                    onPress={handleConfirmOrder}
                    className="flex-1 bg-[#D82B5A] h-12 rounded-2xl justify-center items-center flex-row gap-2 shadow-md"
                  >
                    {submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Feather name="check-circle" size={15} color="#FFFFFF" />}
                    <Text className="text-white font-extrabold text-xs">
                      {submitting ? 'Mengirim...' : 'Kirim Bukti & Daftar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* ===== STEP 3: KONFIRMASI MENUNGGU VERIFIKASI ADMIN ===== */}
            {step === 3 && (
              <View className="items-center py-3">
                <View className="w-16 h-16 rounded-full bg-amber-50 border-2 border-amber-400 items-center justify-center mb-3">
                  <Feather name="clock" size={30} color="#D97706" />
                </View>
                <Text className="text-base font-black text-[#162E5C] text-center mb-1">
                  Pendaftaran &amp; Bukti Bayar Diterima!
                </Text>
                <Text className="text-xs text-gray-600 text-center leading-relaxed mb-4">
                  Pesanan kelas <Text className="font-bold text-[#162E5C]">{course.title}</Text> untuk Ananda{' '}
                  <Text className="font-bold">{resolvedChildName}</Text> berstatus{' '}
                  <Text className="font-bold text-amber-600">Menunggu Verifikasi Admin</Text>. Admin akan mengonfirmasi pembayaran Anda maksimal 1×24 jam.
                </Text>

                <TouchableOpacity
                  onPress={handleConfirmWa}
                  className="w-full bg-emerald-600 py-3.5 rounded-2xl items-center justify-center flex-row gap-2 mb-2.5 shadow-sm"
                >
                  <Feather name="message-circle" size={15} color="#FFFFFF" />
                  <Text className="text-white text-xs font-extrabold">Konfirmasi Cepat via WhatsApp Admin</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleCloseReset}
                  className="w-full bg-[#162E5C] py-3 rounded-2xl items-center justify-center"
                >
                  <Text className="text-white text-xs font-bold">Selesai &amp; Tutup</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
