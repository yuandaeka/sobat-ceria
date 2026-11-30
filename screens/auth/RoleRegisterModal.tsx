import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { registerRoleUser } from '../../lib/profile';

type RegisterableRole = 'volunteer' | 'teacher' | 'collaboration' | 'partner';

interface RoleRegisterModalProps {
  role: RegisterableRole | null;
  onClose: () => void;
  onSuccess?: () => void;
}

interface RoleConfig {
  label: string;
  badge: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
}

const ROLE_CONFIGS: Record<RegisterableRole, RoleConfig> = {
  volunteer: {
    label: 'Relawan Anak',
    badge: 'RELAWAN ANAK',
    title: 'Daftar Volunteer Sobat Ceria',
    description: 'Bagi mahasiswa, pegiat anak, atau siapa saja yang berjiwa sosial untuk mendampingi kegiatan bermain edukatif.',
    icon: 'heart',
    color: '#B45309',
    bgColor: '#FFD10025',
  },
  teacher: {
    label: 'Tenaga Pendidik',
    badge: 'TENAGA PENDIDIK',
    title: 'Daftar Guru / Tutor Sobat Ceria',
    description: 'Bagi sarjana/praktisi PAUD, Psikologi, dan Pendidikan Khusus. Modul stimulasi siap ajar & jadwal fleksibel.',
    icon: 'users',
    color: '#5A3B8B',
    bgColor: '#5A3B8B1A',
  },
  collaboration: {
    label: 'Project & Media',
    badge: 'PROJECT & MEDIA',
    title: 'Daftar Kolaborasi Program',
    description: 'Terbuka untuk brand edukasi anak, komunitas parenting, event organizer, media, maupun program CSR.',
    icon: 'share-2',
    color: '#2DA9E9',
    bgColor: '#2DA9E91A',
  },
  partner: {
    label: 'Klinis & Sekolah',
    badge: 'KLINIS & SEKOLAH',
    title: 'Daftar Mitra Sobat Ceria',
    description: 'Sinergi rujukan bersama psikolog anak, dokter spesialis, terapis wicara & sensori, serta kolaborasi kelas TK/PAUD.',
    icon: 'shield',
    color: '#30B864',
    bgColor: '#30B8641A',
  },
};

const WIZARD_STEPS = [
  { num: 1, title: 'Data Diri' },
  { num: 2, title: 'Detail' },
  { num: 3, title: 'Akun & Kirim' },
  { num: 4, title: 'Approve' },
];

export default function RoleRegisterModal({ role, onClose, onSuccess }: RoleRegisterModalProps) {
  // Step state: 1 = Data Diri, 2 = Detail Kualifikasi, 3 = Buat Akun (Email & Password) & Final, 4 = Menunggu Approve Admin
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);

  // Common fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Role-specific fields
  // Volunteer
  const [city, setCity] = useState('');
  const [occupation, setOccupation] = useState('');
  const [availability, setAvailability] = useState('Sabtu & Minggu');
  const [motivation, setMotivation] = useState('');

  // Teacher
  const [education, setEducation] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experienceYears, setExperienceYears] = useState('1');
  const [teacherNotes, setTeacherNotes] = useState('');

  // Collaboration
  const [institutionName, setInstitutionName] = useState('');
  const [projectType, setProjectType] = useState('');
  const [proposalNote, setProposalNote] = useState('');

  // Partner
  const [brandName, setBrandName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [websiteSocial, setWebsiteSocial] = useState('');

  // Status state
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (role) {
      setStep(1);
      setErrorMessage(null);
      setAgreed(true);
    }
  }, [role]);

  if (!role) return null;
  const config = ROLE_CONFIGS[role];

  const validateStep1 = (): boolean => {
    setErrorMessage(null);
    if (!fullName.trim() || !phone.trim()) {
      setErrorMessage('Harap lengkapi Nama Lengkap dan Nomor WhatsApp Aktif Anda.');
      return false;
    }
    if (role === 'volunteer' && !city.trim()) {
      setErrorMessage('Harap isi domisili / kota asal Anda.');
      return false;
    }
    if (role === 'teacher' && !education.trim()) {
      setErrorMessage('Harap isi pendidikan terakhir / jurusan Anda.');
      return false;
    }
    if (role === 'collaboration' && !institutionName.trim()) {
      setErrorMessage('Harap isi nama instansi / lembaga / komunitas Anda.');
      return false;
    }
    if (role === 'partner' && !brandName.trim()) {
      setErrorMessage('Harap isi nama brand / klinik / sekolah Anda.');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    setErrorMessage(null);
    if (role === 'teacher' && !specialization.trim()) {
      setErrorMessage('Harap isi bidang spesialisasi ajar Anda.');
      return false;
    }
    if (role === 'collaboration' && !projectType.trim()) {
      setErrorMessage('Harap isi bentuk kolaborasi yang ditawarkan.');
      return false;
    }
    if (role === 'partner' && !businessType.trim()) {
      setErrorMessage('Harap isi jenis kemitraan yang diinginkan.');
      return false;
    }
    return true;
  };

  const validateStep3 = (): boolean => {
    setErrorMessage(null);
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Harap buat Alamat Email dan Kata Sandi (Password) untuk akun login Anda.');
      return false;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setErrorMessage('Format alamat email belum valid. Contoh: nama@email.com');
      return false;
    }
    if (password.length < 6) {
      setErrorMessage('Password minimal terdiri dari 6 karakter.');
      return false;
    }
    if (!agreed) {
      setErrorMessage('Harap centang pernyataan kebenaran data sebelum mengirim formulir.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setErrorMessage(null);
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const handleSubmit = async () => {
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!validateStep3()) {
      return;
    }

    let roleData: Record<string, any> = {};
    if (role === 'volunteer') {
      roleData = { city, occupation, availability, motivation };
    } else if (role === 'teacher') {
      roleData = { education, specialization, experienceYears, notes: teacherNotes };
    } else if (role === 'collaboration') {
      roleData = { institutionName, projectType, proposalNote };
    } else if (role === 'partner') {
      roleData = { brandName, businessType, websiteSocial };
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      await registerRoleUser({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password: password.trim(),
        role,
        roleData,
      });

      setStep(4);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      const msg = err?.message || 'Terjadi kesalahan saat mendaftar. Silakan coba beberapa saat lagi.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setErrorMessage(null);
    onClose();
  };

  const getSummaryRows = (): { label: string; value: string }[] => {
    if (role === 'volunteer') {
      return [
        { label: 'Domisili / Kota', value: city || '-' },
        { label: 'Status / Pekerjaan', value: occupation || '-' },
        { label: 'Ketersediaan Waktu', value: availability || '-' },
        { label: 'Motivasi', value: motivation || '-' },
      ];
    }
    if (role === 'teacher') {
      return [
        { label: 'Pendidikan Terakhir', value: education || '-' },
        { label: 'Pengalaman Mengajar', value: `${experienceYears || '0'} tahun` },
        { label: 'Spesialisasi Ajar', value: specialization || '-' },
        { label: 'Catatan Portofolio', value: teacherNotes || '-' },
      ];
    }
    if (role === 'collaboration') {
      return [
        { label: 'Nama Instansi / Komunitas', value: institutionName || '-' },
        { label: 'Bentuk Kolaborasi', value: projectType || '-' },
        { label: 'Ringkasan Ide / Proposal', value: proposalNote || '-' },
      ];
    }
    return [
      { label: 'Nama Brand / Klinik / Sekolah', value: brandName || '-' },
      { label: 'Jenis Kemitraan', value: businessType || '-' },
      { label: 'Website / Instagram', value: websiteSocial || '-' },
    ];
  };

  return (
    <Modal visible={!!role} animationType="fade" transparent onRequestClose={handleResetAndClose}>
      <View className="flex-1 bg-black/60 items-center justify-center p-3 md:p-6">
        <View className="bg-white w-full max-w-xl rounded-[2.5rem] overflow-hidden shadow-2xl max-h-[92vh] flex-col">
          {/* Modal Header */}
          <View className="px-6 pt-6 pb-4 border-b border-gray-100 bg-[#FAF6F0]/70">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center gap-3 flex-1 pr-3">
                <View
                  className="w-12 h-12 rounded-2xl items-center justify-center shadow-xs shrink-0"
                  style={{ backgroundColor: config.bgColor }}
                >
                  <Feather name={config.icon as any} size={22} color={config.color} />
                </View>
                <View className="flex-1">
                  <View className="self-start px-2.5 py-0.5 rounded-full mb-1" style={{ backgroundColor: config.bgColor }}>
                    <Text className="text-[9px] font-black uppercase tracking-wider" style={{ color: config.color }}>
                      {config.badge}
                    </Text>
                  </View>
                  <Text className="text-base md:text-lg font-black text-[#162E5C]" numberOfLines={1}>
                    {config.title}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleResetAndClose}
                className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center hover:bg-gray-200 transition shrink-0"
              >
                <Feather name="x" size={18} color="#4B5563" />
              </TouchableOpacity>
            </View>

            {/* Stepper Progress Bar */}
            <View className="flex-row items-center justify-between px-1">
              {WIZARD_STEPS.map((s, idx) => {
                const isDone = step > s.num || (step === 4 && s.num === 4);
                const isCurrent = step === s.num;
                const activeColor = step === 4 ? '#10B981' : config.color;
                return (
                  <React.Fragment key={s.num}>
                    <View className="items-center" style={{ minWidth: 58 }}>
                      <View
                        className="w-7 h-7 rounded-full items-center justify-center border-2"
                        style={{
                          backgroundColor: isDone || isCurrent ? activeColor : '#FFFFFF',
                          borderColor: isDone || isCurrent ? activeColor : '#E2E8F0',
                        }}
                      >
                        {isDone ? (
                          <Feather name="check" size={13} color="#FFFFFF" />
                        ) : (
                          <Text
                            className="text-[11px] font-black"
                            style={{ color: isCurrent ? '#FFFFFF' : '#94A3B8' }}
                          >
                            {s.num}
                          </Text>
                        )}
                      </View>
                      <Text
                        className="text-[10px] font-bold mt-1 text-center"
                        style={{ color: isDone || isCurrent ? '#162E5C' : '#94A3B8' }}
                      >
                        {s.title}
                      </Text>
                    </View>
                    {idx < WIZARD_STEPS.length - 1 && (
                      <View
                        className="flex-1 h-0.5 mx-1 mb-4 rounded-full"
                        style={{ backgroundColor: step > s.num ? activeColor : '#E2E8F0' }}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </View>
          </View>

          {/* Modal Body */}
          <ScrollView
            contentContainerStyle={{ padding: 24, paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
          >
            {errorMessage && step !== 4 ? (
              <View className="bg-rose-50 border border-rose-200 rounded-2xl p-3 flex-row items-center gap-2.5 mb-4">
                <Feather name="alert-circle" size={16} color="#E11D48" />
                <Text className="text-xs text-rose-700 font-semibold flex-1">{errorMessage}</Text>
              </View>
            ) : null}

            {/* ========== TAHAP 1: DATA DIRI & PROFIL DASAR ========== */}
            {step === 1 && (
              <View className="flex-col gap-4">
                <View>
                  <Text className="text-[11px] font-black uppercase tracking-wider mb-1" style={{ color: config.color }}>
                    Tahap 1 dari 3 • Data Diri {config.label}
                  </Text>
                  <Text className="text-xs text-gray-500 font-medium leading-relaxed">
                    {config.description}
                  </Text>
                </View>

                <View className="flex-col gap-3.5">
                  <View>
                    <Text className="text-xs font-bold text-gray-700 mb-1">
                      Nama Lengkap {role === 'partner' || role === 'collaboration' ? '(Nama PIC)' : ''} *
                    </Text>
                    <TextInput
                      value={fullName}
                      onChangeText={setFullName}
                      placeholder="Contoh: Kak Zahra Nurul"
                      placeholderTextColor="#9CA3AF"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                    />
                  </View>

                  <View>
                    <Text className="text-xs font-bold text-gray-700 mb-1">Nomor WhatsApp Aktif *</Text>
                    <TextInput
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                      placeholder="08123456789"
                      placeholderTextColor="#9CA3AF"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                    />
                  </View>

                  {role === 'volunteer' && (
                    <View className="flex-row gap-3" style={{ flexWrap: 'wrap' }}>
                      <View className="flex-1" style={{ minWidth: 200 }}>
                        <Text className="text-xs font-bold text-gray-700 mb-1">Domisili / Kota Asal *</Text>
                        <TextInput
                          value={city}
                          onChangeText={setCity}
                          placeholder="Contoh: Surakarta / Jakarta Selatan"
                          placeholderTextColor="#9CA3AF"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        />
                      </View>
                      <View className="flex-1" style={{ minWidth: 200 }}>
                        <Text className="text-xs font-bold text-gray-700 mb-1">Status / Pekerjaan</Text>
                        <TextInput
                          value={occupation}
                          onChangeText={setOccupation}
                          placeholder="Contoh: Mahasiswa Psikologi S1"
                          placeholderTextColor="#9CA3AF"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        />
                      </View>
                    </View>
                  )}

                  {role === 'teacher' && (
                    <View className="flex-row gap-3" style={{ flexWrap: 'wrap' }}>
                      <View className="flex-1" style={{ minWidth: 200 }}>
                        <Text className="text-xs font-bold text-gray-700 mb-1">Pendidikan Terakhir / Jurusan *</Text>
                        <TextInput
                          value={education}
                          onChangeText={setEducation}
                          placeholder="Contoh: S1 PGPAUD / S1 Psikologi"
                          placeholderTextColor="#9CA3AF"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        />
                      </View>
                      <View style={{ minWidth: 140 }}>
                        <Text className="text-xs font-bold text-gray-700 mb-1">Pengalaman (Tahun)</Text>
                        <TextInput
                          value={experienceYears}
                          onChangeText={setExperienceYears}
                          keyboardType="numeric"
                          placeholder="Contoh: 2"
                          placeholderTextColor="#9CA3AF"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        />
                      </View>
                    </View>
                  )}

                  {role === 'collaboration' && (
                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Nama Instansi / Lembaga / Komunitas *</Text>
                      <TextInput
                        value={institutionName}
                        onChangeText={setInstitutionName}
                        placeholder="Contoh: Komunitas Ibu Cerdas / Universitas X"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>
                  )}

                  {role === 'partner' && (
                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Nama Brand / Usaha / Klinik / Sekolah *</Text>
                      <TextInput
                        value={brandName}
                        onChangeText={setBrandName}
                        placeholder="Contoh: Klinik Tumbuh Kembang Sehat / TK Mutiara"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>
                  )}
                </View>

                <View className="flex-row gap-3 pt-3">
                  <TouchableOpacity
                    onPress={handleResetAndClose}
                    className="px-5 py-3.5 rounded-full border border-gray-200 items-center justify-center"
                  >
                    <Text className="text-gray-600 text-xs font-bold">Batal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleNext}
                    className="flex-1 py-3.5 rounded-full items-center justify-center shadow-md flex-row gap-2"
                    style={{ backgroundColor: config.color }}
                  >
                    <Text className="text-white text-xs font-black">Lanjut ke Tahap 2</Text>
                    <Feather name="arrow-right" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ========== TAHAP 2: DETAIL KUALIFIKASI & RENCANA ========== */}
            {step === 2 && (
              <View className="flex-col gap-4">
                <View>
                  <Text className="text-[11px] font-black uppercase tracking-wider mb-1" style={{ color: config.color }}>
                    Tahap 2 dari 3 • Detail & Kualifikasi {config.label}
                  </Text>
                  <Text className="text-xs text-gray-500 font-medium">
                    Ceritakan detail kualifikasi atau rencana bergabung Anda agar tim Sobat Ceria mudah melakukan review.
                  </Text>
                </View>

                {/* Form Spesifik Volunteer */}
                {role === 'volunteer' && (
                  <View className="flex-col gap-3.5">
                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Ketersediaan Waktu Pendampingan</Text>
                      <TextInput
                        value={availability}
                        onChangeText={setAvailability}
                        placeholder="Contoh: Sabtu & Minggu, Hari Libur"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Motivasi Bergabung (Singkat)</Text>
                      <TextInput
                        value={motivation}
                        onChangeText={setMotivation}
                        multiline
                        numberOfLines={4}
                        placeholder="Ceritakan ketertarikan Anda mendampingi anak-anak..."
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        style={{ minHeight: 96, textAlignVertical: 'top' }}
                      />
                    </View>
                  </View>
                )}

                {/* Form Spesifik Tutor / Guru */}
                {role === 'teacher' && (
                  <View className="flex-col gap-3.5">
                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Bidang Spesialisasi Ajar *</Text>
                      <TextInput
                        value={specialization}
                        onChangeText={setSpecialization}
                        placeholder="Contoh: Sensory Play, Calistung Ceria, STEM Usia Dini"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Catatan Portofolio / Sertifikasi</Text>
                      <TextInput
                        value={teacherNotes}
                        onChangeText={setTeacherNotes}
                        multiline
                        numberOfLines={4}
                        placeholder="Pengalaman mengajar di TK / sertifikasi Montessori..."
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        style={{ minHeight: 96, textAlignVertical: 'top' }}
                      />
                    </View>
                  </View>
                )}

                {/* Form Spesifik Collaboration */}
                {role === 'collaboration' && (
                  <View className="flex-col gap-3.5">
                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Bentuk Kolaborasi yang Ditawarkan *</Text>
                      <TextInput
                        value={projectType}
                        onChangeText={setProjectType}
                        placeholder="Contoh: Program CSR, Seminar Parenting, Media Partner"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Ringkasan Ide / Proposal Kegiatan</Text>
                      <TextInput
                        value={proposalNote}
                        onChangeText={setProposalNote}
                        multiline
                        numberOfLines={4}
                        placeholder="Tuliskan gambaran singkat rencana kolaborasi..."
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                        style={{ minHeight: 96, textAlignVertical: 'top' }}
                      />
                    </View>
                  </View>
                )}

                {/* Form Spesifik Partner */}
                {role === 'partner' && (
                  <View className="flex-col gap-3.5">
                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Jenis Kemitraan *</Text>
                      <TextInput
                        value={businessType}
                        onChangeText={setBusinessType}
                        placeholder="Contoh: Franchise Toolkit, Lokasi/Venue Kelas, Sinergi Medis"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>

                    <View>
                      <Text className="text-xs font-bold text-gray-700 mb-1">Website / Instagram Bisnis</Text>
                      <TextInput
                        value={websiteSocial}
                        onChangeText={setWebsiteSocial}
                        placeholder="Contoh: @klinik.sehat atau www.klinik.com"
                        placeholderTextColor="#9CA3AF"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                      />
                    </View>
                  </View>
                )}

                <View className="flex-row gap-3 pt-3">
                  <TouchableOpacity
                    onPress={handleBack}
                    className="px-5 py-3.5 rounded-full border border-gray-200 items-center justify-center flex-row gap-1.5"
                  >
                    <Feather name="arrow-left" size={14} color="#475569" />
                    <Text className="text-gray-600 text-xs font-bold">Kembali</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleNext}
                    className="flex-1 py-3.5 rounded-full items-center justify-center shadow-md flex-row gap-2"
                    style={{ backgroundColor: config.color }}
                  >
                    <Text className="text-white text-xs font-black">Lanjut Buat Akun</Text>
                    <Feather name="arrow-right" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ========== TAHAP 3: BUAT AKUN LOGIN (EMAIL & PASSWORD) & FINAL ========== */}
            {step === 3 && (
              <View className="flex-col gap-4">
                <View>
                  <Text className="text-[11px] font-black uppercase tracking-wider mb-1" style={{ color: config.color }}>
                    Tahap 3 dari 3 • Buat Akun Login & Kirim
                  </Text>
                  <Text className="text-xs text-gray-500 font-medium">
                    Langkah terakhir! Buat email & kata sandi yang akan Anda pakai untuk login setelah disetujui Admin.
                  </Text>
                </View>

                {/* Form Akun Login */}
                <View className="flex-col gap-3">
                  <View>
                    <Text className="text-xs font-bold text-gray-700 mb-1">Alamat Email Akun *</Text>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholder="email@anda.com"
                      placeholderTextColor="#9CA3AF"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                    />
                  </View>

                  <View>
                    <Text className="text-xs font-bold text-gray-700 mb-1">Buat Kata Sandi (Password) *</Text>
                    <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5">
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        placeholder="Minimal 6 karakter"
                        placeholderTextColor="#9CA3AF"
                        className="flex-1 py-2.5 text-xs text-gray-800 font-medium"
                      />
                      <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)} className="pl-2 py-2">
                        <Feather name={showPassword ? 'eye-off' : 'eye'} size={15} color="#64748B" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* Ringkasan Data yang Sudah Diisi */}
                <View className="bg-[#FAF6F0] rounded-2xl p-4 border border-gray-200/70">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-[11px] font-black text-[#162E5C] uppercase tracking-wider">
                      Ringkasan Data ({config.label})
                    </Text>
                    <View className="flex-row items-center gap-3">
                      <TouchableOpacity onPress={() => setStep(1)}>
                        <Text className="text-[10px] font-bold" style={{ color: config.color }}>Ubah Tahap 1</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setStep(2)}>
                        <Text className="text-[10px] font-bold" style={{ color: config.color }}>Ubah Tahap 2</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View className="flex-col gap-1.5">
                    <View className="flex-row justify-between gap-2">
                      <Text className="text-xs text-gray-500">Nama Lengkap</Text>
                      <Text className="text-xs font-bold text-[#162E5C] text-right flex-1">{fullName}</Text>
                    </View>
                    <View className="flex-row justify-between gap-2">
                      <Text className="text-xs text-gray-500">WhatsApp</Text>
                      <Text className="text-xs font-bold text-[#162E5C] text-right flex-1">{phone}</Text>
                    </View>
                    {getSummaryRows().map((row) => (
                      <View key={row.label} className="flex-row justify-between gap-2">
                        <Text className="text-xs text-gray-500">{row.label}</Text>
                        <Text className="text-xs font-bold text-[#162E5C] text-right flex-1">{row.value}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Pernyataan Persetujuan */}
                <TouchableOpacity
                  onPress={() => setAgreed((prev) => !prev)}
                  className="flex-row items-start gap-2.5 bg-white border border-gray-200 rounded-2xl p-3.5"
                >
                  <View
                    className="w-5 h-5 rounded-md items-center justify-center mt-0.5 shrink-0 border"
                    style={{
                      backgroundColor: agreed ? config.color : '#FFFFFF',
                      borderColor: agreed ? config.color : '#CBD5E1',
                    }}
                  >
                    {agreed && <Feather name="check" size={12} color="#FFFFFF" />}
                  </View>
                  <Text className="text-[11px] text-gray-600 font-medium leading-relaxed flex-1">
                    Saya menyatakan data di atas benar dan siap menunggu proses persetujuan (approve) dari Tim Admin Sobat Ceria.
                  </Text>
                </TouchableOpacity>

                <View className="flex-row gap-3 pt-2">
                  <TouchableOpacity
                    disabled={submitting}
                    onPress={handleBack}
                    className="px-5 py-3.5 rounded-full border border-gray-200 items-center justify-center flex-row gap-1.5"
                  >
                    <Feather name="arrow-left" size={14} color="#475569" />
                    <Text className="text-gray-600 text-xs font-bold">Kembali</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={submitting}
                    className="flex-1 py-3.5 rounded-full items-center justify-center shadow-md flex-row gap-2"
                    style={{ backgroundColor: config.color }}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Feather name="send" size={14} color="#FFFFFF" />
                        <Text className="text-white text-xs font-black">Kirim Pendaftaran</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ========== TAHAP 4 (FINAL): MENUNGGU APPROVAL ADMIN ========== */}
            {step === 4 && (
              <View className="items-center py-4">
                <View className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-500 items-center justify-center mb-4 shadow-sm">
                  <Feather name="check-circle" size={40} color="#10B981" />
                </View>
                <View className="bg-amber-50 border border-amber-200 px-3 py-1 rounded-full mb-2.5 flex-row items-center gap-1.5">
                  <Feather name="clock" size={12} color="#D97706" />
                  <Text className="text-[10px] font-black text-amber-700 uppercase tracking-wider">
                    Menunggu Approve Admin
                  </Text>
                </View>
                <Text className="text-xl md:text-2xl font-black text-[#162E5C] text-center mb-2">
                  Formulir Berhasil Dikirim!
                </Text>
                <Text className="text-xs text-gray-600 font-medium text-center max-w-md leading-relaxed mb-5">
                  Terima kasih <Text className="font-bold text-[#162E5C]">{fullName}</Text>. Pendaftaran Anda sebagai{' '}
                  <Text className="font-bold" style={{ color: config.color }}>{config.label}</Text> sudah masuk ke antrean Admin Sobat Ceria.
                </Text>

                {/* Status Alur Approval */}
                <View className="w-full bg-[#FAF6F0] rounded-2xl p-4 border border-gray-200/60 mb-6 flex-col gap-3">
                  <View className="flex-row items-center gap-3">
                    <View className="w-7 h-7 rounded-full bg-emerald-500 items-center justify-center shrink-0">
                      <Feather name="check" size={14} color="#FFFFFF" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-extrabold text-[#162E5C]">1. Formulir & Akun Terkirim</Text>
                      <Text className="text-[11px] text-gray-500">Data tersimpan aman di sistem Sobat Ceria.</Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-3">
                    <View className="w-7 h-7 rounded-full bg-amber-500 items-center justify-center shrink-0">
                      <Feather name="clock" size={13} color="#FFFFFF" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-extrabold text-amber-700">2. Sedang Ditinjau Admin (Estimasi 1×24 Jam)</Text>
                      <Text className="text-[11px] text-gray-500">
                        Notifikasi persetujuan dikirim ke Email (<Text className="font-bold">{email}</Text>) & WhatsApp (<Text className="font-bold">{phone}</Text>).
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-3 opacity-70">
                    <View className="w-7 h-7 rounded-full bg-gray-200 items-center justify-center shrink-0">
                      <Feather name="unlock" size={13} color="#64748B" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-gray-600">3. Akun Disetujui & Siap Login</Text>
                      <Text className="text-[11px] text-gray-500">
                        Setelah di-approve Admin, Anda bisa langsung masuk ke Dashboard {config.label}.
                      </Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleResetAndClose}
                  className="w-full bg-[#162E5C] py-3.5 rounded-full items-center justify-center shadow-md"
                >
                  <Text className="text-white text-xs font-black">Selesai & Kembali ke Beranda</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
