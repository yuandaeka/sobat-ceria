import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import {
  VoucherData,
  fetchAllVouchersAdmin,
  createVoucher,
  updateVoucher,
  deleteVoucher,
} from '../../lib/data';

export default function AdminVoucherScreen({ user }: { user: UserProfile }) {
  const [vouchers, setVouchers] = useState<VoucherData[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VoucherData | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState('10000');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const loadVouchers = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchAllVouchersAdmin();
      setVouchers(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memuat daftar voucher dari Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setCode('');
    setDiscountAmount('15000');
    setDescription('');
    setIsActive(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (v: VoucherData) => {
    setEditing(v);
    setCode(v.code);
    setDiscountAmount(String(v.discount_amount));
    setDescription(v.description || '');
    setIsActive(v.is_active ?? true);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormError(null);
    if (!code.trim()) {
      setFormError('Kode voucher wajib diisi.');
      return;
    }
    const amt = parseInt(discountAmount.replace(/[^0-9]/g, ''), 10);
    if (isNaN(amt) || amt <= 0) {
      setFormError('Nominal diskon harus berupa angka lebih dari 0.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updateVoucher(editing.id, {
          code,
          discount_amount: amt,
          description,
          is_active: isActive,
        });
      } else {
        await createVoucher({
          code,
          discount_amount: amt,
          description,
          is_active: isActive,
        });
      }
      setModalOpen(false);
      await loadVouchers();
    } catch (err: any) {
      setFormError(
        err?.message || 'Gagal menyimpan voucher. Pastikan 0007_phase1_admin_parent_crud.sql sudah dijalankan.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (v: VoucherData) => {
    setTogglingId(v.id);
    try {
      const next = !(v.is_active ?? true);
      await updateVoucher(v.id, { is_active: next });
      setVouchers((prev) => prev.map((item) => (item.id === v.id ? { ...item, is_active: next } : item)));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mengubah status voucher.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = (v: VoucherData) => {
    const run = async () => {
      setSaving(true);
      try {
        await deleteVoucher(v.id);
        setModalOpen(false);
        await loadVouchers();
      } catch (err: any) {
        setFormError(err?.message || 'Gagal menghapus voucher.');
      } finally {
        setSaving(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Hapus voucher "${v.code}" secara permanen?`)) run();
    } else {
      Alert.alert('Hapus Voucher', `Hapus voucher "${v.code}" secara permanen?`, [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: run },
      ]);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#FAF7F2]" contentContainerStyle={{ padding: 24, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
      <View className="flex-row items-center justify-between mb-6 flex-wrap gap-3">
        <View>
          <Text className="text-xl font-extrabold text-[#132A5E]">Kelola Voucher</Text>
          <Text className="text-xs text-gray-500 font-medium mt-0.5">
            Atur kode promo & besaran diskon — otomatis sinkron ke halaman Orang Tua
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            onPress={loadVouchers}
            className="bg-white border border-gray-200 px-3.5 py-2.5 rounded-xl flex-row items-center gap-1.5 shadow-xs hover:bg-gray-50 transition"
          >
            <Feather name="refresh-cw" size={13} color="#4B5563" />
            <Text className="text-xs font-bold text-gray-700">Segarkan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openAdd}
            className="bg-[#C81E45] px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
          >
            <Feather name="plus" size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Tambah Voucher</Text>
          </TouchableOpacity>
        </View>
      </View>

      {errorMsg && (
        <View className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 mb-4 flex-row items-center gap-2">
          <Feather name="alert-circle" size={16} color="#DC2626" />
          <Text className="text-xs text-rose-700 font-semibold flex-1">{errorMsg}</Text>
        </View>
      )}

      <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden">
        {loading ? (
          <View className="py-12 items-center justify-center">
            <ActivityIndicator size="small" color="#C81E45" />
            <Text className="text-xs text-gray-500 font-medium mt-2">Memuat voucher...</Text>
          </View>
        ) : vouchers.length === 0 ? (
          <View className="py-12 items-center justify-center px-6">
            <Feather name="tag" size={30} color="#CBD5E1" />
            <Text className="text-sm font-bold text-gray-700 mt-3">Belum ada voucher</Text>
            <Text className="text-xs text-gray-500 mt-1 text-center">
              Klik "+ Tambah Voucher" untuk membuat kode promo pertama.
            </Text>
          </View>
        ) : (
          vouchers.map((v, i) => {
            const active = v.is_active ?? true;
            return (
              <View
                key={v.id}
                className={`flex-row items-center gap-3.5 px-5 py-4 ${
                  i < vouchers.length - 1 ? 'border-b border-[#F1F5F9]' : ''
                }`}
              >
                <View className="w-11 h-11 rounded-xl bg-[#F59E0B]/10 items-center justify-center shrink-0">
                  <Feather name="tag" size={19} color="#F59E0B" />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-sm font-extrabold text-[#1E293B]" numberOfLines={1}>{v.code}</Text>
                  <Text className="text-[11px] text-gray-500 font-medium mt-0.5" numberOfLines={1}>
                    {v.description || 'Kode promo Sobat Ceria'}
                  </Text>
                </View>
                <Text className="text-xs font-black text-[#C81E45]">
                  Rp {Number(v.discount_amount || 0).toLocaleString('id-ID')}
                </Text>
                <TouchableOpacity
                  onPress={() => handleToggleActive(v)}
                  disabled={togglingId === v.id}
                  className={`px-3 py-1 rounded-full ${active ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-100 border border-gray-200'}`}
                >
                  {togglingId === v.id ? (
                    <ActivityIndicator size="small" color="#059669" />
                  ) : (
                    <Text className={`text-[10px] font-bold ${active ? 'text-emerald-700' : 'text-gray-500'}`}>
                      {active ? 'Aktif' : 'Nonaktif'}
                    </Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => openEdit(v)}
                  className="w-9 h-9 rounded-full bg-[#C81E45]/10 items-center justify-center"
                >
                  <Feather name="edit-3" size={15} color="#C81E45" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => confirmDelete(v)}
                  className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                >
                  <Feather name="trash-2" size={15} color="#EF4444" />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>

      {/* MODAL TAMBAH / EDIT VOUCHER */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-black/60 items-center justify-center p-4">
          <View className="bg-white w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl">
            <View className="px-6 py-4 border-b border-gray-100 flex-row items-center justify-between bg-[#FAF6F0]/60">
              <Text className="text-base font-black text-[#132A5E]">
                {editing ? 'Ubah Voucher' : 'Tambah Voucher Baru'}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center">
                <Feather name="x" size={16} color="#4B5563" />
              </TouchableOpacity>
            </View>

            <View className="p-6 flex-col gap-3.5">
              {formError && (
                <View className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex-row items-center gap-2">
                  <Feather name="alert-circle" size={14} color="#DC2626" />
                  <Text className="text-xs text-rose-700 font-semibold flex-1">{formError}</Text>
                </View>
              )}

              <View>
                <Text className="text-xs font-bold text-gray-700 mb-1">Kode Promo *</Text>
                <TextInput
                  value={code}
                  onChangeText={(t) => setCode(t.toUpperCase())}
                  autoCapitalize="characters"
                  placeholder="Contoh: CERIA25"
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-bold"
                />
              </View>

              <View>
                <Text className="text-xs font-bold text-gray-700 mb-1">Nominal Diskon (Rp) *</Text>
                <TextInput
                  value={discountAmount}
                  onChangeText={setDiscountAmount}
                  keyboardType="numeric"
                  placeholder="15000"
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                />
              </View>

              <View>
                <Text className="text-xs font-bold text-gray-700 mb-1">Deskripsi Promo</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={2}
                  placeholder="Contoh: Diskon spesial untuk pendaftaran kelas tematik"
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 font-medium"
                />
              </View>

              <TouchableOpacity
                onPress={() => setIsActive(!isActive)}
                className="flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
              >
                <View>
                  <Text className="text-xs font-bold text-[#132A5E]">Status Voucher</Text>
                  <Text className="text-[10px] text-gray-500">Voucher aktif bisa diklaim Orang Tua</Text>
                </View>
                <View className={`px-3 py-1 rounded-full ${isActive ? 'bg-emerald-600' : 'bg-gray-300'}`}>
                  <Text className="text-white text-[10px] font-black">{isActive ? 'AKTIF' : 'NONAKTIF'}</Text>
                </View>
              </TouchableOpacity>

              <View className="flex-row gap-2.5 mt-2">
                {editing && (
                  <TouchableOpacity
                    onPress={() => confirmDelete(editing)}
                    disabled={saving}
                    className="bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl items-center justify-center"
                  >
                    <Feather name="trash-2" size={16} color="#DC2626" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={handleSave}
                  disabled={saving}
                  className="flex-1 bg-[#C81E45] hover:bg-[#9F1239] py-3 rounded-xl items-center justify-center flex-row gap-2"
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Feather name="save" size={15} color="#FFFFFF" />
                      <Text className="text-white text-xs font-black">
                        {editing ? 'Simpan Perubahan' : 'Simpan Voucher'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
