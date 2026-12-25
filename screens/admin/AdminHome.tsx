import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Platform, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../../types';
import { fetchAdminUsersList } from '../../lib/profile';
import {
  fetchAllCoursesAdmin,
  fetchAllOrdersAdmin,
  fetchAllScreeningsAdmin,
  updateOrderStatus,
  OrderData,
} from '../../lib/data';

const DAYS = [
  { day: 'Sen', date: '22' },
  { day: 'Sel', date: '23' },
  { day: 'Rab', date: '24', active: true },
  { day: 'Kam', date: '25' },
  { day: 'Jum', date: '26' },
];

export default function AdminHome({
  user,
  onNavigate,
}: {
  user: UserProfile;
  onNavigate: (key: string) => void;
}) {
  const name = user?.parentName || 'Admin';
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'A';

  const [search, setSearch] = useState('');
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [pendingUsers, setPendingUsers] = useState<number>(0);
  const [activeCourses, setActiveCourses] = useState<number>(8);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [pendingScreenings, setPendingScreenings] = useState<number>(0);

  useEffect(() => {
    fetchAdminUsersList()
      .then((list) => {
        setTotalUsers(list.length);
        setPendingUsers(list.filter((u) => u.status === 'pending').length);
      })
      .catch(() => {});

    fetchAllCoursesAdmin()
      .then((list) => setActiveCourses(list.filter((c) => c.isActive).length))
      .catch(() => {});

    fetchAllOrdersAdmin()
      .then((list) => setOrders(list))
      .catch(() => {});

    fetchAllScreeningsAdmin()
      .then((list) => setPendingScreenings(list.filter((s) => s.reviewStatus === 'pending').length))
      .catch(() => {});
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status === 'paid')
    .reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

  const handleConfirmOrderPaid = async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, 'paid');
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'paid' } : o)));
    } catch (e: any) {
      const msg = e?.message || 'Gagal mengonfirmasi pembayaran.';
      if (Platform.OS === 'web') window.alert(msg);
      else alert(msg);
    }
  };

  const handleOpenProof = (url: string) => {
    if (Platform.OS === 'web') window.open(url, '_blank', 'noopener,noreferrer');
    else Linking.openURL(url).catch(() => {});
  };

  const filteredOrders = orders
    .filter((o) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (o.courses?.title || '').toLowerCase().includes(q) ||
        (o.child_name || '').toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    })
    .slice(0, 10);

  const notifications = [
    {
      title: pendingOrdersCount > 0 ? `${pendingOrdersCount} order menunggu konfirmasi bayar` : 'Semua pembayaran order sudah diverifikasi',
      waktu: 'Verifikasi Pembayaran',
      color: '#F59E0B',
      icon: 'credit-card',
      target: 'Dashboard',
    },
    {
      title: pendingUsers > 0 ? `${pendingUsers} pendaftar role menunggu approval` : 'Semua pendaftar role telah ditinjau',
      waktu: 'Live dari Supabase',
      color: '#C81E45',
      icon: 'users',
      target: 'Kelola Pengguna',
    },
    {
      title: pendingScreenings > 0 ? `${pendingScreenings} hasil screening menunggu review` : 'Screening STPPA terpantau aman',
      waktu: 'Live dari Supabase',
      color: '#2DA9E9',
      icon: 'activity',
      target: 'Verifikasi Screening',
    },
  ];

  return (
    <View className="flex-1 flex-row">
      {/* ===== MAIN CANVAS ===== */}
      <ScrollView
        className="flex-1 bg-[#FAF7F2]"
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Action Bar */}
        <View className="flex-row items-center gap-3 mb-5">
          <View className="flex-1 flex-row items-center bg-white rounded-xl px-4 py-2.5 border border-[#F1F5F9] shadow-sm">
            <Feather name="search" size={16} color="#94A3B8" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              className="flex-1 ml-2 text-sm text-[#1E293B]"
              placeholder="Cari order, nama anak, atau kelas..."
              placeholderTextColor="#94A3B8"
            />
          </View>
          <TouchableOpacity
            className="bg-[#C81E45] px-5 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm hover:bg-[#9F1239] transition"
            onPress={() => onNavigate('Kelola Kelas')}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text className="text-white text-sm font-bold">Tambah Kelas</Text>
          </TouchableOpacity>
          <View className="bg-white px-3.5 py-2.5 rounded-xl border border-[#F1F5F9] shadow-sm flex-row items-center gap-1.5">
            <View className="w-2 h-2 rounded-full bg-emerald-500" />
            <Text className="text-xs font-bold text-[#1E293B]">Supabase Live</Text>
          </View>
        </View>

        {/* Hero Banner */}
        <View className="rounded-2xl p-6 mb-6 flex-row items-center justify-between relative overflow-hidden">
          <View className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(135deg, #162E5C 0%, #8B22C0 100%)' } as any} />
          <View className="absolute -top-10 -right-6 w-40 h-40 rounded-full bg-white/10" />
          <View className="relative z-10 flex-1 pr-4 max-w-xl">
            <Text className="text-white/80 text-[11px] font-bold uppercase tracking-wider mb-1">Dashboard Admin</Text>
            <Text className="text-2xl font-black text-white mb-2">Halo, {name}!</Text>
            <Text className="text-white/90 text-sm leading-relaxed mb-4">
              Tercatat {totalUsers} pengguna terdaftar, {orders.length} transaksi order, dan {activeCourses} kelas aktif di database Supabase.
            </Text>
            <TouchableOpacity
              className="bg-white self-start px-5 py-2.5 rounded-lg flex-row items-center gap-2 hover:bg-indigo-50 transition"
              onPress={() => onNavigate('Laporan')}
            >
              <Feather name="bar-chart-2" size={15} color="#162E5C" />
              <Text className="text-[#162E5C] text-sm font-bold">Lihat Laporan</Text>
            </TouchableOpacity>
          </View>
          <View className="relative z-10 hidden md:flex items-center justify-center mr-2">
            <View className="w-28 h-28 rounded-full bg-white/15 border border-white/25 items-center justify-center">
              <Feather name="shield" size={48} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Statistik */}
        <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Ringkasan Platform (Live Database)</Text>
        <View className="flex-row gap-3 mb-6" style={{ flexWrap: 'wrap' }}>
          {[
            { label: 'Total Pengguna', value: String(totalUsers), icon: 'users', color: '#162E5C' },
            { label: 'Total Order', value: String(orders.length), icon: 'shopping-bag', color: '#C81E45' },
            { label: 'Total Pendapatan', value: `Rp ${totalRevenue.toLocaleString('id-ID')}`, icon: 'dollar-sign', color: '#30B864' },
            { label: 'Kelas Aktif', value: `${activeCourses} kelas`, icon: 'book-open', color: '#8B22C0' },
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

        {/* Order Terbaru & Verifikasi Pembayaran */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center gap-2">
            <Text className="text-base font-extrabold text-[#132A5E]">Order &amp; Verifikasi Pembayaran</Text>
            {pendingOrdersCount > 0 && (
              <View className="bg-amber-100 px-2.5 py-0.5 rounded-full">
                <Text className="text-[10px] font-black text-amber-800">{pendingOrdersCount} Menunggu</Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={() => onNavigate('Laporan')} className="flex-row items-center gap-1">
            <Text className="text-[#C81E45] text-xs font-bold">Lihat Laporan</Text>
            <Feather name="chevron-right" size={14} color="#C81E45" />
          </TouchableOpacity>
        </View>
        <View className="bg-white rounded-2xl border border-[#F1F5F9] shadow-sm overflow-hidden mb-6">
          {filteredOrders.length === 0 ? (
            <View className="py-8 items-center justify-center">
              <Text className="text-xs text-gray-400 font-medium">
                Belum ada transaksi order kelas tercatat di Supabase.
              </Text>
            </View>
          ) : (
            filteredOrders.map((o, idx) => {
              const isPending = o.status === 'pending';
              return (
                <View
                  key={o.id}
                  className={`flex-row items-center justify-between px-5 py-3.5 ${
                    idx < filteredOrders.length - 1 ? 'border-b border-[#F1F5F9]' : ''
                  } ${isPending ? 'bg-amber-50/40' : ''}`}
                  style={{ flexWrap: 'wrap', gap: 10 }}
                >
                  <View className="flex-1" style={{ minWidth: 200 }}>
                    <View className="flex-row items-center gap-2">
                      <Text className="text-xs font-black text-[#132A5E]">#{o.id.slice(0, 6).toUpperCase()}</Text>
                      <Text className="text-xs font-bold text-[#1E293B]" numberOfLines={1}>
                        {o.courses?.title || 'Program Kelas'}
                      </Text>
                    </View>
                    <Text className="text-[11px] text-gray-500 mt-0.5">
                      Ananda {o.child_name || '-'} • {o.payment_method || 'Transfer / QRIS'} • Rp {Number(o.total_amount || 0).toLocaleString('id-ID')}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-2">
                    {!!o.payment_proof_url && (
                      <TouchableOpacity
                        onPress={() => handleOpenProof(o.payment_proof_url!)}
                        className="bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                      >
                        <Feather name="image" size={11} color="#2563EB" />
                        <Text className="text-[10px] font-bold text-blue-700">Lihat Bukti</Text>
                      </TouchableOpacity>
                    )}

                    {isPending ? (
                      <TouchableOpacity
                        onPress={() => handleConfirmOrderPaid(o.id)}
                        className="bg-emerald-600 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                      >
                        <Feather name="check" size={11} color="#FFFFFF" />
                        <Text className="text-[10px] font-bold text-white">Konfirmasi Lunas</Text>
                      </TouchableOpacity>
                    ) : (
                      <View className="bg-emerald-50 px-2.5 py-1 rounded-full">
                        <Text className="text-[10px] font-bold text-emerald-700 uppercase">Lunas</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* ===== RIGHT PANEL ===== */}
      <View className="hidden xl:flex w-80 bg-white border-l border-[#F1F5F9] flex-col">
        <ScrollView contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center gap-2">
              <TouchableOpacity onPress={() => onNavigate('Kelola Pengguna')} className="w-9 h-9 rounded-full bg-gray-50 items-center justify-center relative">
                <Feather name="bell" size={16} color="#64748B" />
                {pendingUsers > 0 && <View className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C81E45] border border-white" />}
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="items-end">
                <Text className="text-xs font-extrabold text-[#1E293B]">{name}</Text>
                <Text className="text-[10px] text-gray-400 font-medium">Admin</Text>
              </View>
              <View className="w-9 h-9 rounded-full bg-[#162E5C] items-center justify-center">
                <Text className="text-white text-xs font-black">{initials}</Text>
              </View>
            </View>
          </View>

          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Kalender Operasional</Text>
          <View className="flex-row gap-2 mb-6">
            {DAYS.map((d) => (
              <View key={d.date} className={`flex-1 items-center rounded-xl py-2.5 ${d.active ? 'bg-[#162E5C] shadow-md' : 'bg-gray-50'}`}>
                <Text className={`text-[10px] font-bold ${d.active ? 'text-white/80' : 'text-gray-400'}`}>{d.day}</Text>
                <Text className={`text-sm font-extrabold mt-0.5 ${d.active ? 'text-white' : 'text-[#1E293B]'}`}>{d.date}</Text>
              </View>
            ))}
          </View>

          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Notifikasi Sistem</Text>
          <View className="flex-col gap-2.5 mb-6">
            {notifications.map((n) => (
              <TouchableOpacity key={n.title} onPress={() => onNavigate(n.target)} className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: `${n.color}20` }}>
                  <Feather name={n.icon as any} size={17} color={n.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-extrabold text-[#1E293B]" numberOfLines={2}>{n.title}</Text>
                  <Text className="text-[10px] text-gray-400 font-medium">{n.waktu}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-sm font-extrabold text-[#132A5E] mb-3">Aksi Cepat</Text>
          <View className="flex-col gap-2.5">
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-[#162E5C] rounded-xl px-4 py-3 hover:bg-[#0B1F4B] transition"
              onPress={() => onNavigate('Kelola Kelas')}
            >
              <Feather name="book-open" size={16} color="#FFFFFF" />
              <Text className="text-white text-xs font-bold">Kelola Kelas</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-gray-50 border border-[#F1F5F9] rounded-xl px-4 py-3 hover:bg-gray-100 transition"
              onPress={() => onNavigate('Kelola Voucher')}
            >
              <Feather name="tag" size={16} color="#64748B" />
              <Text className="text-[#1E293B] text-xs font-bold">Kelola Voucher</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-3 bg-gray-50 border border-[#F1F5F9] rounded-xl px-4 py-3 hover:bg-gray-100 transition"
              onPress={() => onNavigate('Kelola Worksheet')}
            >
              <Feather name="file-text" size={16} color="#64748B" />
              <Text className="text-[#1E293B] text-xs font-bold">Kelola Worksheet</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
