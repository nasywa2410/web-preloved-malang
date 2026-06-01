import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Check,
  CheckCircle,
  Clock,
  ArrowLeft,
  ChevronRight,
  User,
  Smartphone,
  Key,
  Lock,
  MapPin,
  Truck,
  Info,
  HelpCircle,
  CreditCard,
  Plus,
  Trash2,
  Copy,
  Leaf,
  AlertCircle,
  Sparkles,
  BookOpen,
  HeartHandshake,
  ArrowUpRight,
  RefreshCw,
  FileText,
  ShieldAlert,
  SlidersHorizontal,
  Mail,
  Send,
  Eye,
  EyeOff
} from 'lucide-react';
import { Order } from '../data';

interface UserProfileSettingsDetailProps {
  activeTab: string;
  onClose: () => void;
  onTabChange: (tab: string) => void;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  
  // App main state variables so that updates here propagate to the real system and checkout automatically!
  recipientName: string;
  setRecipientName: (val: string) => void;
  recipientPhone: string;
  setRecipientPhone: (val: string) => void;
  shippingAddress: string;
  setShippingAddress: (val: string) => void;

  setNotification: (msg: string) => void;
  triggerTrafficLog: (event: string, type?: string) => void;

  currentUser?: { name: string; username: string } | null;
  setCurrentUser?: (val: { name: string; username: string } | null) => void;
}

export default function UserProfileSettingsDetail({
  activeTab,
  onClose,
  onTabChange,
  orders,
  setOrders,
  recipientName,
  setRecipientName,
  recipientPhone,
  setRecipientPhone,
  shippingAddress,
  setShippingAddress,
  setNotification,
  triggerTrafficLog,
  currentUser,
  setCurrentUser
}: UserProfileSettingsDetailProps) {
  
  // Shared States / Internal Simulation States
  const [copiedValue, setCopiedValue] = useState<string>('');
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedValue(text);
    setNotification(`${label} berhasil disalin!`);
    setTimeout(() => setCopiedValue(''), 2000);
  };

  // States for Profile Info Editing (linked to local persistence)
  const [editName, setEditName] = useState(() => {
    return localStorage.getItem('evg_user_name') || recipientName || currentUser?.name || 'Romy Satriawan';
  });
  const [editPhone, setEditPhone] = useState(() => {
    return localStorage.getItem('evg_user_phone') || recipientPhone || '081234567890';
  });
  const [editEmail, setEditEmail] = useState(() => {
    return localStorage.getItem('evg_user_email') || (currentUser?.username?.includes('@') ? currentUser.username : 'romy@malangpreloved.com');
  });
  const [editUsername, setEditUsername] = useState(() => {
    return localStorage.getItem('evg_user_username') || (currentUser?.username?.includes('@') ? currentUser.username.split('@')[0] : currentUser?.username) || 'romysatriawan';
  });
  const [editGender, setEditGender] = useState(() => {
    return localStorage.getItem('evg_user_gender') || 'Laki-laki';
  });
  const [editBirthdate, setEditBirthdate] = useState(() => {
    return localStorage.getItem('evg_user_birthdate') || '1998-09-14';
  });

  const handleSaveProfileInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editPhone.trim() || !editEmail.trim() || !editUsername.trim()) {
      setNotification("Gagal: Nama Lengkap, Nomor HP, Email, dan Username wajib diisi!");
      return;
    }

    // Persist changes
    localStorage.setItem('evg_user_name', editName);
    localStorage.setItem('evg_user_phone', editPhone);
    localStorage.setItem('evg_user_email', editEmail);
    localStorage.setItem('evg_user_username', editUsername);
    localStorage.setItem('evg_user_gender', editGender);
    localStorage.setItem('evg_user_birthdate', editBirthdate);

    // Update parent states
    setRecipientName(editName);
    setRecipientPhone(editPhone);

    if (setCurrentUser) {
      const updatedUser = {
        name: editName,
        username: editEmail
      };
      setCurrentUser(updatedUser);
      localStorage.setItem('evg_current_user', JSON.stringify(updatedUser));
    }

    // Also update registered user database if exists
    const usersDbStr = localStorage.getItem('evg_users_db');
    if (usersDbStr) {
      try {
        const users = JSON.parse(usersDbStr);
        const updatedUsers = users.map((u: any) => {
          if (u.role === 'customer' || (currentUser && u.identifier === currentUser.username)) {
            return {
              ...u,
              name: editName,
              phone: editPhone,
              identifier: editEmail
            };
          }
          return u;
        });
        localStorage.setItem('evg_users_db', JSON.stringify(updatedUsers));
      } catch (err) {
        console.error("Error updating usersDb", err);
      }
    }

    setNotification("Sukses: Profil & seluruh data akun berhasil diperbarui secara aman!");
    triggerTrafficLog(`Buyer memperbarui seluruh rincian informasi data diri profil (${editName})`, "USER_PROFILE_UPDATE");
  };

  // 1. STATE AKUN DAN KEAMANAN
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [enable2FA, setEnable2FA] = useState(false);
  const [sessions, setSessions] = useState([
    { id: 1, os: 'Chrome on Windows', location: 'Malang, Indonesia (IP: 182.253.14.77)', date: 'Sedang Aktif', isCurrent: true },
    { id: 2, os: 'Safari on iPhone 15', location: 'Malang, East Java (IP: 103.123.54.12)', date: '2 jam yang lalu', isCurrent: false },
    { id: 3, os: 'Firefox on macOS', location: 'Surabaya, East Java (IP: 112.215.190.43)', date: '3 hari yang lalu', isCurrent: false }
  ]);
  const [securityLogs, setSecurityLogs] = useState([
    { id: 1, event: 'Berhasil login melalui Token JWT', time: 'Hari ini, 09:12' },
    { id: 2, event: 'Percobaan Verifikasi 2-Faktor', time: 'Kemarin, 14:05' },
    { id: 3, event: 'Perubahan sandi berhasil', time: '24 Mei 2026, 12:00' },
  ]);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      setNotification("Gagal: Semua kolom kata sandi wajib diisi!");
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotification("Gagal: Konfirmasi kata sandi tidak cocok!");
      return;
    }
    setNotification("Sukses: Kata sandi Anda berhasil diperbarui & diamankan!");
    setSecurityLogs(prev => [
      { id: Date.now(), event: 'Perubahan sandi berhasil dilakukan', time: 'Hari ini, Baru Saja' },
      ...prev
    ]);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    triggerTrafficLog("Buyer memperbarui kata sandi keamanan", "SECURITY_ACTION");
  };

  const handleTerminationOfOtherSessions = () => {
    setSessions(prev => prev.filter(s => s.isCurrent));
    setNotification("Sesi aktif perangkat lainnya berhasil diberhentikan!");
    triggerTrafficLog("Terminasi semua sesi eksternal", "SECURITY_ACTION");
  };

  // 2. STATE TRANSAC HISTORY & DETAIL
  const [selectedTxOrder, setSelectedTxOrder] = useState<Order | null>(null);
  const [trackingDetailSim, setTrackingDetailSim] = useState<boolean>(false);
  const [txFilter, setTxFilter] = useState<'Semua' | 'Pending' | 'Diproses' | 'Dikirim' | 'Selesai' | 'Dibatalkan'>('Semua');

  const filteredOrders = orders.filter(o => txFilter === 'Semua' ? true : o.status === txFilter);

  const getOrderStatusMeter = (status: string) => {
    const steps = [
      { key: 'Pending', label: 'Verifikasi Bayar' },
      { key: 'Diproses', label: 'Dipacking Hijau' },
      { key: 'Dikirim', label: 'Kurir Motor EV' },
      { key: 'Selesai', label: 'Diterima' }
    ];
    let currentIndex = 0;
    if (status === 'Diproses') currentIndex = 1;
    if (status === 'Dikirim') currentIndex = 2;
    if (status === 'Selesai') currentIndex = 3;
    if (status === 'Dibatalkan') currentIndex = -1;

    return (
      <div className="space-y-4">
        {status === 'Dibatalkan' ? (
          <div className="bg-red-50 p-4 rounded-2xl border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4.5 h-4.5" />
            <span>Pesanan ini telah dibatalkan oleh pembeli atau admin toko. Mutasi dana otomatis dikembalikan ke saldo dompet.</span>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
            {steps.map((st, idx) => {
              const isPassed = idx <= currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <div key={st.key} className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center border font-mono font-bold text-xs transition-all ${isCurrent ? 'bg-[#006e2f] text-white border-black animate-pulse' : isPassed ? 'bg-[#9af7a8] text-[#002109] border-[#006e2f]' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                    {idx + 1}
                  </div>
                  <span className={`mt-1.5 font-bold tracking-tight whitespace-nowrap block ${isCurrent ? 'text-primary font-black' : isPassed ? 'text-emerald-800' : 'text-slate-400'}`}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Dibatalkan' as const } : o));
    setNotification(`Sukses: Transaksi ${orderId} berhasil dibatalkan.`);
    if (selectedTxOrder?.id === orderId) {
      setSelectedTxOrder(prev => prev ? { ...prev, status: 'Dibatalkan' as const } : null);
    }
    triggerTrafficLog(`Buyer membatalkan pesanan: ${orderId}`, "BUYER_ACTION");
  };

  const handleMarkOrderCompleted = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Selesai' as const, deliveryDate: 'Diterima Hari Ini' } : o));
    setNotification(`Sukses!! Pesanan ${orderId} selesai. Terima kasih telah menjaga kelestarian bumi.`);
    if (selectedTxOrder?.id === orderId) {
      setSelectedTxOrder(prev => prev ? { ...prev, status: 'Selesai' as const, deliveryDate: 'Diterima Hari Ini' } : null);
    }
    triggerTrafficLog(`Buyer mengonfirmasi penyelesaian barang: ${orderId}`, "BUYER_ACTION");
  };

  // 3. STATE ALAMAT PENGIRIMAN
  const [addressList, setAddressList] = useState([
    { id: 1, label: 'Alamat Utama (Rumah)', name: 'Romy Satriawan', phone: '081234567890', text: 'Jl. Ijen No. 12, Klojen, Malang, 65119', isDefault: true },
    { id: 2, label: 'Alamat Kantor', name: 'Romy Satriawan (Admin Room)', phone: '081298765432', text: 'Kawasan Bisnis Soekarno Hatta No. 8, Lowokwaru, Malang, 65141', isDefault: false },
  ]);

  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrName, setNewAddrName] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrText, setNewAddrText] = useState('');
  const [showAddAddrForm, setShowAddAddrForm] = useState(false);

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLabel || !newAddrName || !newAddrPhone || !newAddrText) {
      setNotification("Gagal: Tolong lengkapi seluruh formulir data alamat!");
      return;
    }
    const newAddress = {
      id: Date.now(),
      label: newAddrLabel,
      name: newAddrName,
      phone: newAddrPhone,
      text: newAddrText,
      isDefault: false
    };

    setAddressList(prev => [...prev, newAddress]);
    setNotification("Alamat baru berhasil ditambahkan!");
    setNewAddrLabel('');
    setNewAddrName('');
    setNewAddrPhone('');
    setNewAddrText('');
    setShowAddAddrForm(false);
    triggerTrafficLog("Menambahkan alamat baru", "USER_ACTION");
  };

  const handleSetAddressDefault = (id: number) => {
    const activeObj = addressList.find(a => a.id === id);
    if (!activeObj) return;

    setAddressList(prev => prev.map(a => ({
      ...a,
      isDefault: a.id === id
    })));

    // Synchronize to Malang Preloved system checkout states directly!
    setRecipientName(activeObj.name);
    setRecipientPhone(activeObj.phone);
    setShippingAddress(activeObj.text);

    setNotification(`Alamat Utama diganti ke: ${activeObj.label}`);
    triggerTrafficLog(`Merubah alamat default: ${activeObj.label}`, "USER_ACTION");
  };

  const handleDeleteAddress = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetObj = addressList.find(a => a.id === id);
    if (targetObj?.isDefault) {
      setNotification("Gagal: Tidak dapat menghapus alamat default utama Anda!");
      return;
    }
    setAddressList(prev => prev.filter(a => a.id !== id));
    setNotification("Alamat berhasil dihapus.");
  };

  // 4. STATE PEMBAYARAN DIALIRI ENKRIPSI
  const [savedPaymentMethods, setSavedPaymentMethods] = useState([
    { id: 'pay-1', type: 'wallet', name: 'Malang Preloved Eco-Pay Balance', detail: 'Saldo Aktif: Rp 1.450.000', isDefault: true, extra: 'Cashback 2% Setiap Belanja' },
    { id: 'pay-2', type: 'va', name: 'Virtual Account Link (BCA)', detail: 'No. VA Terkunci: **** **** 400', isDefault: false },
    { id: 'pay-3', type: 'cc', name: 'Credit Card (Visa Platinum)', detail: 'Nomor Kartu: **** **** **** 8820', isDefault: false, extra: 'Exp: 11 / 2029' }
  ]);
  const [walletRefillAmount, setWalletRefillAmount] = useState<number>(0);
  const [showAddCard, setShowAddCard] = useState<boolean>(false);
  const [newCardNum, setNewCardNum] = useState<string>('');
  const [newCardExp, setNewCardExp] = useState<string>('');
  const [newCardBrand, setNewCardBrand] = useState<string>('Visa');

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCardNum.length < 12) {
      setNotification("Gagal: Nomor kartu kredit tidak valid!");
      return;
    }
    const newCard = {
      id: `pay-${Date.now()}`,
      type: 'cc' as const,
      name: `Credit Card (${newCardBrand})`,
      detail: `Nomor Kartu: **** **** **** ${newCardNum.substring(newCardNum.length - 4)}`,
      extra: `Exp: ${newCardExp || '12/2030'}`,
      isDefault: false
    };
    setSavedPaymentMethods(prev => [...prev, newCard]);
    setNotification("Kartu kredit baru berhasil diverifikasi & ditambahkan!");
    setNewCardNum('');
    setNewCardExp('');
    setShowAddCard(false);
  };

  // 5. PUSAT BANTUAN FAQ
  const [faqIndex, setFaqIndex] = useState<number | null>(null);
  const faqs = [
    { q: "Bagaimana cara kerja pengiriman neutral carbon?", a: "Semua kurir motor listrik Malang Preloved didukung oleh baterei ramah lingkungan. Emisi sisa kemasan kami dinetralisir sepenuhnya dengan menanam bibit bakau untuk setiap transaksi pesanan." },
    { q: "Berapa lama batas verifikasi pembayaran transfer bank dan QRIS?", a: "Sistem Virtual Account (BCA, Mandiri, BRI, BNI) dan QRIS memproses transaksi dalam kurun waktu 30 detik secara instan. Limit penyelesaian pembayaran adalah 5 menit." },
    { q: "Apakah ada ketentuan refund untuk pembatalan transaksi?", a: "Ya. Jika pesanan dibatalkan sebelum proses penyerahan kurir, dana akan langsung ditransfer kembali ke saldo dompet Malang Preloved Eco-Pay dalam porsi penuh tanpa biaya administrasi." },
    { q: "Bagaimana kemasan ramah lingkungan dapat ditarik kembali?", a: "Saat kurir motor EV mengantarkan pesanan berikutnya, Anda bisa mengembalikan tas serat rami daur ulang kami. Dapatkan poin hijau tambahan yang bernilai cashback!" }
  ];

  const [helpMsgCategory, setHelpMsgCategory] = useState('Pemesanan & Stok');
  const [helpMsgText, setHelpMsgText] = useState('');
  const [activeTickets, setActiveTickets] = useState([
    { id: 'TKT-909282', category: 'Layanan Pembayaran', subject: 'Klarifikasi Saldo Refill', date: '24 Mei 2026', status: 'Selesai' },
    { id: 'TKT-909550', category: 'Kendala Pengiriman', subject: 'Estimasi kedatangan Eco-Express', date: 'Hari ini', status: 'Sedang Di-Review' }
  ]);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!helpMsgText.trim()) {
      setNotification("Gagal: Silakan uraikan isi kendala Anda terlebih dahulu!");
      return;
    }
    const newTicket = {
      id: `TKT-${Math.floor(Math.random() * 89999 + 10000)}`,
      category: helpMsgCategory,
      subject: helpMsgText.substring(0, 35) + '...',
      date: 'Hari ini',
      status: 'Sedang Di-Review'
    };
    setActiveTickets(prev => [newTicket, ...prev]);
    setHelpMsgText('');
    setNotification("Sukses: Tiket masalah Anda berhasil terkirim ke Tim Solusi Malang Preloved!");
    triggerTrafficLog("Membuat tiket bantuan", "CONTACT_SUPPORT");
  };

  // 6. INFORMASI & KEBIJAKAN
  const [activeDocPolicy, setActiveDocPolicy] = useState<'privacy' | 'refund' | 'carbon'>('privacy');

  return (
    <div className="bg-slate-50 min-h-screen animate-fade-in" id="user-profile-settings-hub">
      
      {/* Top Banner section */}
      <div className="p-6 md:p-8 bg-gradient-to-br from-[#0e221d] to-[#071411] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full text-white transition-colors flex items-center justify-center border border-white/15"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-black text-white tracking-tight flex items-center gap-1.5">
              <ShieldCheck className="w-5 h-5 text-success-green" />
              <span>Detail Akun, Keamanan &amp; Pusat Transaksi</span>
            </h2>
            <p className="text-[11px] text-emerald-300">Konfigurasi alamat, kelola cara pembayaran, monitor riwayat nota, dan bantuan legal hijau.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-[10.5px] bg-[#edfdf8]/10 px-3.5 py-1.5 rounded-full border border-[#edfdf8]/15 font-mono font-bold text-success-green">
          <span>Client-Status: SECURE AES-256</span>
        </div>
      </div>

      {/* Main Grid Content Area */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Navigation left drawer */}
          <aside className="w-full lg:w-[280px] shrink-0">
            <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-1.5 font-sans">
              {[
                { id: 'akun', title: "Akun dan Keamanan", icon: ShieldCheck, color: 'text-emerald-700 bg-emerald-50' },
                { id: 'transaksi', title: "Riwayat Transaksi", icon: Clock, color: 'text-amber-700 bg-amber-50' },
                { id: 'alamat', title: "Alamat Saya", icon: MapPin, color: 'text-blue-700 bg-blue-50' },
                { id: 'pembayaran', title: "Cara Pembayaran", icon: CreditCard, color: 'text-rose-700 bg-rose-50' },
                { id: 'bantuan', title: "Pusat Bantuan", icon: HelpCircle, color: 'text-purple-700 bg-purple-50' },
                { id: 'kebijakan', title: "Kebijakan & Informasi", icon: BookOpen, color: 'text-teal-700 bg-teal-50' }
              ].map(item => {
                const isActive = activeTab.toLowerCase() === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                    }}
                    id={`profile-aside-tab-${item.id}`}
                    className={`flex items-center gap-3.5 w-full px-4 py-3 rounded-2xl text-[11.5px] font-black transition-all text-left ${isActive ? 'bg-[#0e221d] text-white shadow' : 'bg-transparent text-slate-700 hover:bg-slate-100'}`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? 'bg-white/10 text-success-green' : item.color}`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <span>{item.title}</span>
                  </button>
                );
              })}

              <hr className="my-3 border-slate-150" />
              
              <div className="p-3 bg-[#e7f7f2] rounded-xl border border-emerald-500/10 text-[9.5px] text-slate-500 font-semibold leading-relaxed">
                Platform Malang Preloved didukung oleh enkripsi hijau end-to-end. Detail pengiriman dilindungi oleh regulasi GDPR terbaru.
              </div>
            </div>
          </aside>

          {/* Details right segment panes */}
          <main className="flex-grow">
            
            {/* TAB: AKUN DAN KEAMANAN */}
            {activeTab.toLowerCase() === 'akun' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-8 animate-fade-in text-left">
                
                {/* Security Status Box */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#edfdf8]/70 border border-[#9af7a8]/50 rounded-2xl gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#006e2f] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Status Keamanan: SANGAT AMAN</h4>
                      <p className="text-[10.5px] text-slate-500 mt-1 leading-relaxed">Akun Anda dilindungi enkripsi mutasi 256-bit dan autentikasi berlapis. Kunci rahasia tersimpan di dalam sandbox browser aman.</p>
                    </div>
                  </div>
                  <span className="bg-[#97f4a5] text-[#002109] text-[9.5px] font-black px-3 py-1 rounded-full uppercase tracking-wider">AKTIF</span>
                </div>

                {/* EDITABLE PROFILE DATA FORM */}
                <div className="space-y-4 bg-slate-50/50 p-5 md:p-6 rounded-2xl border border-slate-200">
                  <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
                      <User className="w-4.5 h-4.5 text-[#006e2f]" />
                      <span>Data Profil &amp; Informasi Pengguna</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Perbarui data diri Anda secara lengkap demi keamanan verifikasi transaksi preloved di Malang.</p>
                  </div>

                  <form onSubmit={handleSaveProfileInfo} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Name field */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Nama Lengkap</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-white border border-slate-200 rounded-xl"
                          placeholder="Contoh: Romy Satriawan"
                        />
                      </div>

                      {/* Username field */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Username</label>
                        <input
                          type="text"
                          required
                          value={editUsername}
                          onChange={(e) => setEditUsername(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-white border border-slate-200 rounded-xl"
                          placeholder="username_anda"
                        />
                      </div>

                      {/* Email field */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Alamat Email</label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-white border border-slate-200 rounded-xl"
                          placeholder="nama@email.com"
                        />
                      </div>

                      {/* Phone field */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">No. Telepon / WhatsApp</label>
                        <input
                          type="text"
                          required
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-white border border-slate-200 rounded-xl"
                          placeholder="0812xxxxxxxx"
                        />
                      </div>

                      {/* Gender field */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Jenis Kelamin</label>
                        <select
                          value={editGender}
                          onChange={(e) => setEditGender(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="Laki-laki">Laki-laki</option>
                          <option value="Perempuan">Perempuan</option>
                          <option value="Lainnya">Lainnya / Tidak Ingin Menyebutkan</option>
                        </select>
                      </div>

                      {/* Birthdate field */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Tanggal Lahir</label>
                        <input
                          type="date"
                          value={editBirthdate}
                          onChange={(e) => setEditBirthdate(e.target.value)}
                          className="w-full text-xs font-semibold p-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#0e221d] hover:bg-black text-white rounded-xl text-xs font-black transition-all text-center uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow"
                    >
                      <Check className="w-4 h-4 text-emerald-350" />
                      <span>Simpan Perubahan Profil Pengguna</span>
                    </button>
                  </form>
                </div>

                {/* Sub-Section 1: Change password */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
                      <Key className="w-4.5 h-4.5 text-emerald-800" />
                      <span>Ubah Sandi Keamanan</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Kami sarankan untuk menggunakan kombinasi huruf besar, angka, dan karakter khusus.</p>
                  </div>

                  <form onSubmit={handleUpdatePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Sandi Lama</label>
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"}
                          value={oldPassword}
                          onChange={(e) => setOldPassword(e.target.value)}
                          className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Sandi Baru</label>
                      <input
                        type={showPass ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl"
                        placeholder="Minimal 8 Karakter"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black tracking-wider uppercase text-slate-500">Konfirmasi Sandi Baru</label>
                      <div className="flex gap-2">
                        <input
                          type={showPass ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl"
                          placeholder="Format Serupa"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(!showPass)}
                          className="p-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 transition-colors"
                        >
                          {showPass ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="sm:col-span-3 py-3 bg-[#0e221d] hover:bg-black text-white rounded-xl text-xs font-black transition-all text-center"
                    >
                      Perbarui Password Sekarang
                    </button>
                  </form>
                </div>

                {/* Sub-Section 2: Two-Factor Authenticator Toggle */}
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                      <Smartphone className="w-4.5 h-4.5 text-[#006e2f]" />
                      <span>Verifikasi 2-Langkah (Two-Factor Auth/2FA)</span>
                    </p>
                    <p className="text-[10.5px] text-slate-500 leading-relaxed max-w-lg">Gunakan aplikasi autentikator pilihan Anda untuk menghasilkan kunci akses OTP acak setiap kali melakukan login demi pengamanan maksimal.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEnable2FA(!enable2FA);
                      setNotification(enable2FA ? "Mati: Otentikasi dua langkah dinonaktifkan." : "Aktif: Silakan scan kode OTP Anda.");
                      triggerTrafficLog("Buyer menekan status tombol 2FA", "SECURITY_ACTION");
                    }}
                    className={`px-4.5 py-2.5 rounded-xl text-xs font-black transition-colors ${enable2FA ? 'bg-[#97f4a5] text-[#002109] border border-[#006e2f]' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'}`}
                  >
                    {enable2FA ? '✓ Aktif & Aman' : 'Mulai Nyalakan 2FA'}
                  </button>
                </div>

                {/* Sub-Section 3: Device session active list */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="w-4.5 h-4.5 text-rose-700" />
                      <span>Sesi Perangkat Aktif</span>
                    </h3>
                    <button
                      type="button"
                      onClick={handleTerminationOfOtherSessions}
                      className="text-[10px] font-black text-red-650 hover:underline hover:text-red-700 uppercase"
                    >
                      Keluarkan Semua Sesi Lainnya
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {sessions.map(s => (
                      <div key={s.id} className="py-3 flex justify-between items-center text-xs">
                        <div className="space-y-1">
                          <p className="font-extrabold text-[#002109] flex items-center gap-1.5">
                            <span>{s.os}</span>
                            {s.isCurrent && <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider">Sesi Ini</span>}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">{s.location}</p>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{s.date}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub-Section 4: Security logs audit */}
                <div className="p-4 bg-slate-900 rounded-2xl text-[10px] text-slate-350 font-mono space-y-1.5 leading-relaxed">
                  <p className="text-success-green font-bold">[LOG KEAMANAN INTEGRAL]:</p>
                  {securityLogs.map(log => (
                    <p key={log.id} className="truncate"><span className="text-slate-500">[{log.time}]</span> {log.event}</p>
                  ))}
                </div>

              </div>
            )}

            {/* TAB: RIWAYAT TRANSAKSI */}
            {activeTab.toLowerCase() === 'transaksi' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in text-left">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <Clock className="w-4.5 h-4.5 text-amber-700" />
                      <span>Riwayat Struk &amp; Nota Transaksi</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Gunakan tab filter berikut untuk menyaring nota transaksi pesanan harian Anda.</p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {(['Semua', 'Pending', 'Diproses', 'Dikirim', 'Selesai'] as const).map(tab => (
                      <button
                        key={tab}
                        onClick={() => setTxFilter(tab)}
                        className={`px-2.5 py-1 text-[10px] font-black rounded-lg border transition-all ${txFilter === tab ? 'bg-[#0e221d] text-white border-black' : 'bg-slate-50 text-slate-500 border-slate-150 hover:bg-slate-100'}`}
                      >
                        {tab === 'Pending' ? 'VA/QRIS Pending' : tab === 'Diproses' ? 'Diproses' : tab === 'Dikirim' ? 'Dikirim' : tab === 'Selesai' ? 'Selesai' : 'Semua'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* TX LIST VIEW */}
                <div className="space-y-3.5">
                  {filteredOrders.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
                      <p className="text-xs text-slate-400 italic">Tidak ditemukan riwayat transaksi untuk filter ini.</p>
                    </div>
                  ) : (
                    filteredOrders.map(o => {
                      const isSelected = selectedTxOrder?.id === o.id;
                      return (
                        <div
                          key={o.id}
                          className={`border rounded-2xl transition-all overflow-hidden ${isSelected ? 'border-emerald-600 bg-emerald-50/15 ring-1 ring-emerald-500/20' : 'border-slate-150 hover:border-slate-300 bg-white'}`}
                        >
                          <div
                            onClick={() => setSelectedTxOrder(isSelected ? null : o)}
                            className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
                          >
                            <div className="flex items-center gap-3.5">
                              <img src={o.productImage} alt={o.productName} className="w-11 h-11 object-cover rounded-xl border border-slate-150 shrink-0 referrerPolicy='no-referrer'" />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-mono text-[10.5px] font-extrabold text-slate-700">{o.id}</span>
                                  <span className="text-[9px] text-slate-400 font-bold">• {o.deliveryDate || 'Mencari Lokasi'}</span>
                                </div>
                                <h4 className="text-xs font-black text-slate-800 mt-1 leading-tight">{o.productName}</h4>
                                <p className="text-[11px] font-extrabold text-emerald-800 mt-1">Rp {o.price.toLocaleString('id-ID')}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-start">
                              <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${o.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : o.status === 'Dikirim' ? 'bg-sky-100 text-sky-800 border border-sky-300 animate-pulse' : o.status === 'Dibatalkan' ? 'bg-slate-100 text-slate-400 border border-slate-200 line-through' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
                                {o.status === 'Pending' ? 'Menunggu Bayar' : o.status === 'Diproses' ? 'Dipacking Aman' : o.status}
                              </span>
                              <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                            </div>
                          </div>

                          {/* ACCORDION TRANSACTION DETAILS & ACTION SYSTEM */}
                          {isSelected && (
                            <div className="p-5 border-t border-slate-150 bg-slate-50/50 space-y-5 animate-fade-in">
                              
                              {/* Visual tracker step diagram */}
                              <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Diagram Pemantauan Ekspedisi:</p>
                                {getOrderStatusMeter(o.status)}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                                
                                {/* Info 1: Delivery detail */}
                                <div className="space-y-1.5 p-3.5 bg-white rounded-xl border border-slate-150">
                                  <p className="text-[9.5px] font-black uppercase tracking-wide text-slate-400">Penerima &amp; Armada Logistik</p>
                                  <p className="font-extrabold text-slate-800">{o.recipientName || 'Romy Satriawan'}</p>
                                  <p className="text-slate-500 font-mono text-[10.5px]">{o.recipientPhone || '081234567890'}</p>
                                  <p className="text-slate-400 text-[10px] mt-1 leading-snug">{o.shippingAddress || 'Sesuai alamat default utama Malang Preloved'}</p>
                                  <p className="text-[10px] text-[#006e2f] font-bold flex items-center gap-1.5 mt-2 uppercase border-t pt-1.5">
                                    <Truck className="w-3.5 h-3.5" />
                                    <span>{o.courier || 'Eco Express (Carbon Neutral)'}</span>
                                  </p>
                                </div>

                                {/* Info 2: Payment and Security */}
                                <div className="space-y-2 p-3.5 bg-white rounded-xl border border-slate-150">
                                  <p className="text-[9.5px] font-black uppercase tracking-wide text-slate-400">Rincian Nota Finansial</p>
                                  <div className="flex justify-between font-bold">
                                    <span className="text-slate-400">Keamanan Gateway:</span>
                                    <span className="text-emerald-800">SSL Terenkripsi</span>
                                  </div>
                                  <div className="flex justify-between font-bold">
                                    <span className="text-slate-400">Status Gateway:</span>
                                    <span className="text-slate-800">{o.status === 'Pending' ? 'Awaiting Bank Mutasi' : 'Payment Settled'}</span>
                                  </div>
                                  <div className="flex justify-between font-bold pt-1 border-t text-sm">
                                    <span className="text-slate-800 font-black">Total Tagihan:</span>
                                    <span className="text-[#006e2f] font-black">Rp {o.price.toLocaleString('id-ID')}</span>
                                  </div>

                                  {/* Custom pending warning or instructions */}
                                  {o.status === 'Pending' && (
                                    <div className="p-2.5 bg-amber-50 text-amber-900 border border-amber-150 rounded-lg text-[10px] font-semibold leading-relaxed mt-1">
                                      Virtual Account VA {o.bankName || 'BCA'}: <span className="font-mono bg-white px-1.5 py-0.5 rounded border">{o.bankName === 'BCA' ? '8093 0214 7710 400' : '122 00 2407710 32'}</span>. Gunakan menu "Hubungi CS" dibawah jika ada kendala mutasi bank.
                                    </div>
                                  )}
                                </div>

                              </div>

                              {/* Interactive Action triggers */}
                              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-150">
                                {o.status === 'Pending' && (
                                  <button
                                    onClick={() => handleCancelOrder(o.id)}
                                    className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition-all ml-auto"
                                  >
                                    Batalkan Pembelian
                                  </button>
                                )}

                                {o.status === 'Dikirim' && (
                                  <button
                                    onClick={() => handleMarkOrderCompleted(o.id)}
                                    className="px-4.5 py-2.5 bg-[#006e2f] hover:bg-black text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ml-auto animate-pulse"
                                  >
                                    <CheckCircle className="w-4 h-4 text-[#9af7a8]" />
                                    <span>Konfirmasi Barang Diterima</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    setTrackingDetailSim(true);
                                    setTimeout(() => setTrackingDetailSim(false), 2200);
                                    setNotification("Pencarian koordinat motor listrik...");
                                  }}
                                  disabled={trackingDetailSim}
                                  className="px-4.5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-50"
                                >
                                  {trackingDetailSim ? (
                                    <>
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                      <span>Mendeteksi Satelit...</span>
                                    </>
                                  ) : (
                                    <>
                                      <MapPin className="w-3.5 h-3.5" />
                                      <span>Lacak Posisi Kurir Live</span>
                                    </>
                                  )}
                                </button>
                              </div>

                            </div>
                          )}

                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            )}

            {/* TAB: ALAMAT SAYA */}
            {activeTab.toLowerCase() === 'alamat' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in text-left">
                
                <div className="flex justify-between items-center border-b pb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-4.5 h-4.5 text-blue-800" />
                      <span>Manajemen Alamat Pengantaran</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Simpan hingga 5 lokasi pengiriman yang valid untuk kurir motor listrik Malang Preloved.</p>
                  </div>

                  <button
                    onClick={() => setShowAddAddrForm(!showAddAddrForm)}
                    className="p-2.5 px-4 bg-[#0e221d] hover:bg-black text-white text-xs font-black rounded-xl transition-all flex items-center gap-1 ml-auto active:scale-95 shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Alamat Baru</span>
                  </button>
                </div>

                {/* FORM ADD NEW ADDRESS MOCKUP */}
                {showAddAddrForm && (
                  <form onSubmit={handleAddNewAddress} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 animate-fade-in">
                    <p className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2 mb-2">
                      <Plus className="w-4.5 h-4.5 text-success-green" />
                      <span>Tambahkan Formulir Alamat Baru</span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Label Lokasi (e.g. Rumah, Kos)</label>
                        <input
                          type="text"
                          required
                          value={newAddrLabel}
                          onChange={(e) => setNewAddrLabel(e.target.value)}
                          placeholder="Rumah Baru, Kantor Cabang"
                          className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Nama Penerima</label>
                        <input
                          type="text"
                          required
                          value={newAddrName}
                          onChange={(e) => setNewAddrName(e.target.value)}
                          placeholder="Romy Satriawan"
                          className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">No. Telepon Aktif</label>
                        <input
                          type="text"
                          required
                          value={newAddrPhone}
                          onChange={(e) => setNewAddrPhone(e.target.value)}
                          placeholder="0812xxxxxxxx"
                          className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9.5px] font-black uppercase text-slate-500">Alamat Lengkap</label>
                      <textarea
                        rows={2}
                        required
                        value={newAddrText}
                        onChange={(e) => setNewAddrText(e.target.value)}
                        placeholder="Sebutkan nama jalan, RT/RW, kelurahan, kecamatan, kota, provinsi dan kode pos"
                        className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl"
                      ></textarea>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowAddAddrForm(false)}
                        className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl text-xs text-slate-600 font-extrabold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4.5 py-2 bg-[#006e2f] hover:bg-[#002109] rounded-xl text-xs font-black text-white"
                      >
                        Simpan Alamat
                      </button>
                    </div>
                  </form>
                )}

                {/* ADDRESS ITEMS LIST */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addressList.map(addr => (
                    <div
                      key={addr.id}
                      onClick={() => handleSetAddressDefault(addr.id)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${addr.isDefault ? 'border-blue-500 bg-blue-50/15 shadow-sm ring-1 ring-blue-500/10' : 'border-slate-150 bg-white hover:border-slate-300'}`}
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black bg-slate-100 text-[#002109] px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[9px] font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> Utama
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-xs font-black text-slate-800">{addr.name}</p>
                          <p className="text-[10.5px] font-mono text-slate-500 font-bold">{addr.phone}</p>
                          <p className="text-[11px] text-slate-600 leading-snug pt-1">{addr.text}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-5 pt-3 border-t border-slate-100 text-[10.5px]">
                        <span className="text-[10px] text-slate-400 font-bold">
                          {addr.isDefault ? '✓ Checkout Otomatis' : 'Klik untuk gunakan default'}
                        </span>
                        
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteAddress(addr.id, e)}
                            className="p-1 px-2.5 bg-red-50 hover:bg-red-150 text-red-650 rounded-md transition-colors flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB: CARA PEMBAYARAN */}
            {activeTab.toLowerCase() === 'pembayaran' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in text-left">
                
                <div className="flex justify-between items-center border-b pb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <CreditCard className="w-4.5 h-4.5 text-rose-800" />
                      <span>Metode Pembayaran Tersimpan Anda</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Simpan detail gerbang pembayaran Anda secara aman tanpa data terekspos keluar.</p>
                  </div>

                  <button
                    onClick={() => setShowAddCard(!showAddCard)}
                    className="p-2.5 px-4 bg-[#0e221d] hover:bg-black text-white text-xs font-black rounded-xl transition-all flex items-center gap-1 ml-auto active:scale-95 shadow"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Kartu</span>
                  </button>
                </div>

                {/* ADD CARD ACCORDION PANEL */}
                {showAddCard && (
                  <form onSubmit={handleAddCard} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 animate-fade-in">
                    <p className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                      <CreditCard className="w-4.5 h-4.5 text-rose-700" />
                      <span>Form Pendaftaran Kartu Baru</span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Nomor Kartu (Debit/Kredit)</label>
                        <input
                          type="text"
                          required
                          maxLength={16}
                          value={newCardNum}
                          onChange={(e) => setNewCardNum(e.target.value.replace(/\D/g,''))}
                          placeholder="4111 2222 3333 4444"
                          className="w-full text-xs font-mono p-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Exp Date (MM/YY)</label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={newCardExp}
                          onChange={(e) => setNewCardExp(e.target.value)}
                          placeholder="12/28"
                          className="w-full text-xs font-mono p-3 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Brand Provider</label>
                        <select
                          value={newCardBrand}
                          onChange={(e) => setNewCardBrand(e.target.value)}
                          className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl text-slate-700"
                        >
                          <option value="Visa">Visa Card</option>
                          <option value="Mastercard">Mastercard Worldwide</option>
                          <option value="JCB">JCB International</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowAddCard(false)}
                        className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl text-xs text-slate-600 font-extrabold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4.5 py-2 bg-[#006e2f] hover:bg-[#002109] rounded-xl text-xs font-black text-white"
                      >
                        Daftar &amp; Amankan
                      </button>
                    </div>
                  </form>
                )}

                {/* SAVED CARDS/WALLET LIST GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedPaymentMethods.map(pm => (
                    <div
                      key={pm.id}
                      className={`p-5 rounded-2xl border transition-all relative flex flex-col justify-between ${pm.isDefault ? 'border-emerald-500 bg-[#e7f7f2]/40 shadow-sm ring-1 ring-emerald-500/10' : 'border-slate-150 bg-white hover:border-slate-300'}`}
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[9.5px] font-black bg-[#0ea254]/15 text-[#006e2f] px-2 py-0.5 rounded">
                            {pm.type === 'wallet' ? 'ECOWALLET' : pm.type === 'va' ? 'BANK VA' : 'CREDIT CARD'}
                          </span>
                          
                          {pm.isDefault && (
                            <span className="text-[9.5px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-0.5">
                              ✓ Default Metode
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-xs font-black text-slate-900">{pm.name}</p>
                          <p className="text-xs font-mono font-bold text-slate-600">{pm.detail}</p>
                          {pm.extra && <p className="text-[10px] text-amber-600 font-extrabold flex items-center gap-0.5 mt-1.5">{pm.extra}</p>}
                        </div>
                      </div>

                      {/* Interactive refill action layout if target is wallet */}
                      {pm.type === 'wallet' && (
                        <div className="mt-5 pt-3.5 border-t border-slate-200/60 flex items-center gap-2">
                          <input
                            type="number"
                            value={walletRefillAmount === 0 ? '' : walletRefillAmount}
                            onChange={(e) => setWalletRefillAmount(parseInt(e.target.value) || 0)}
                            placeholder="Rp 100.000,..."
                            className="p-1 px-2.5 bg-white border border-slate-200 rounded-lg text-[10px] font-extrabold w-28 placeholder:text-slate-400 placeholder:font-normal"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (walletRefillAmount < 10000) {
                                setNotification("Gagal: Isi dana minimal Rp 10.000!");
                                return;
                              }
                              setSavedPaymentMethods(prev => prev.map(p => p.id === 'pay-1' ? {
                                ...p,
                                detail: `Saldo Aktif: Rp ${(1450000 + walletRefillAmount).toLocaleString('id-ID')}`
                              } : p));
                              setNotification(`Saldo Refill Sukses! Ditambahkan Rp ${walletRefillAmount.toLocaleString('id-ID')}`);
                              setWalletRefillAmount(0);
                              triggerTrafficLog(`Buyer mengisi dana EcoPay senilai Rp ${walletRefillAmount}`, "FIN_ACTION");
                            }}
                            className="p-1 px-3 bg-[#006e2f] hover:bg-black text-white text-[10px] font-black rounded-lg transition-colors"
                          >
                            Isi Saldo
                          </button>
                        </div>
                      )}

                    </div>
                  ))}
                </div>

                {/* Security trust notice footer */}
                <div className="p-3.5 bg-slate-900 rounded-xl text-xs text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-success-green animate-pulse" />
                  <span className="text-[10.5px] text-slate-400">Proteksi PCI-DSS tingkat tinggi mendeteksi penipuan siber secara preventif. Kunci token sandi dibersihkan otomatis per-sesi.</span>
                </div>

              </div>
            )}

            {/* TAB: PUSAT BANTUAN FAQ */}
            {activeTab.toLowerCase() === 'bantuan' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in text-left">
                
                {/* Header segment */}
                <div className="border-b pb-4">
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4.5 h-4.5 text-purple-800" />
                    <span>Layanan Bantuan Terintegrasi (CS Ticket Hub)</span>
                  </h3>
                  <p className="text-[10.5px] text-slate-400 mt-1">Butuh solusi cepat? Gunakan tab FAQ praktis atau hubungi Tim Sukses Pelanggan kami secara langsung.</p>
                </div>

                {/* FAQ ACCORDION COMPONENT LIST */}
                <div className="space-y-2">
                  <p className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider mb-2">Pertanyaan Populer</p>
                  {faqs.map((f, idx) => {
                    const isOpen = faqIndex === idx;
                    return (
                      <div key={idx} className="border border-slate-150 rounded-xl overflow-hidden transition-all bg-slate-50">
                        <button
                          type="button"
                          onClick={() => setFaqIndex(isOpen ? null : idx)}
                          className="w-full p-4 text-left font-black text-slate-800 text-xs flex justify-between items-center transition-colors hover:bg-slate-100"
                        >
                          <span>{f.q}</span>
                          <span className="text-purple-700 font-extrabold text-[14px]">
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="p-4 pt-1 bg-white border-t border-slate-150 text-[11px] text-slate-600 leading-relaxed font-semibold">
                            {f.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* WORK TICKET FORM & ACTIVE LIST SUB-GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  
                  {/* Form */}
                  <form onSubmit={handleSubmitTicket} className="p-4 bg-slate-50/70 border border-slate-150 rounded-2xl space-y-4">
                    <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                      <Send className="w-4 h-4 text-purple-700" />
                      <span>Buat Tiket Laporan Keluhan</span>
                    </p>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-400 uppercase">Kategori Kendala</label>
                      <select
                        value={helpMsgCategory}
                        onChange={(e) => setHelpMsgCategory(e.target.value)}
                        className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium"
                      >
                        <option value="Pemesanan &amp; Stok">Stok Produk &amp; Checkout Error</option>
                        <option value="Layanan Pembayaran">Autentikasi Saldo / Mutasi Bank</option>
                        <option value="Kendala Pengiriman">Kurir Motor EV Terlambat</option>
                        <option value="Lain-lain">Lain-lain / Saran Konservasi</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-400 uppercase">Uraikan Kendala Anda</label>
                      <textarea
                        rows={2}
                        required
                        value={helpMsgText}
                        onChange={(e) => setHelpMsgText(e.target.value)}
                        placeholder="Uraikan detail masalah Anda agar agen internal kami dapat memeriksa secepat mungkin..."
                        className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-purple-700 hover:bg-purple-950 text-white rounded-xl text-xs font-black transition-colors"
                    >
                      Kirim Tiket Laporan
                    </button>
                  </form>

                  {/* Active tickets status tracker list */}
                  <div className="space-y-3.5 p-4 bg-purple-50/20 border border-purple-500/10 rounded-2xl">
                    <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Tiket Pemeriksaan Aktif Anda</p>
                    
                    <div className="divide-y divide-slate-100 max-h-[160px] overflow-y-auto pr-1">
                      {activeTickets.map(t => (
                        <div key={t.id} className="py-2.5 flex justify-between items-start text-xs">
                          <div>
                            <p className="font-bold text-[#002109] text-[11px] truncate max-w-[150px]" title={t.subject}>{t.subject}</p>
                            <p className="text-[9.5px] text-slate-400 font-mono font-bold mt-0.5">{t.id} • {t.category}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider ${t.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 animate-pulse'}`}>
                            {t.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[9.5px] text-slate-400 italic text-center pt-2 border-t">Rerata pengerjaan tiket keluhan internal kami adalah 12 menit.</p>
                  </div>

                </div>

              </div>
            )}

            {/* TAB: KEBIJAKAN & INFORMASI LEGAL */}
            {activeTab.toLowerCase() === 'kebijakan' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in text-left">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4.5 h-4.5 text-teal-800" />
                      <span>Kebijakan Transaksi &amp; Edukasi Konservasi</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1 font-semibold text-slate-500">Patuhi regulasi ramah lingkungan yang mengikat demi ekosistem belanja bersama.</p>
                  </div>

                  <div className="flex gap-1">
                    {(['privacy', 'refund', 'carbon'] as const).map(doc => (
                      <button
                        key={doc}
                        onClick={() => setActiveDocPolicy(doc)}
                        className={`px-3 py-1.5 text-[10px] font-black rounded-lg border transition-all ${activeDocPolicy === doc ? 'bg-teal-850 text-white bg-[#0e221d] border-black' : 'bg-slate-50 text-slate-500 border-slate-150 hover:bg-slate-100'}`}
                      >
                        {doc === 'privacy' ? 'Data Privasi' : doc === 'refund' ? 'Refund Hijau' : 'Emisi Karbon'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* DOC CONTENT CONTAINER DISPLAY ACCORDING TO DOCUMENT SELECTION */}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-xs text-slate-650 font-medium leading-relaxed font-sans space-y-4">
                  
                  {activeDocPolicy === 'privacy' && (
                    <div className="space-y-3.5 animate-fade-in">
                      <h4 className="text-xs font-black text-slate-800 uppercase flex items-center gap-1">
                        <Lock className="w-4 h-4 text-[#006e2f]" />
                        <span>Komitmen Perlindungan Privasi Hijau (Green Data Standard)</span>
                      </h4>
                      <p>1. Kami memastikan data pendaftaran akun, nomor mutasi kartu, serta alamat rumah terlindungi sepenuhnya oleh standar sandboxing enkripsi JWT dan enkripsi AES-256 lokal.</p>
                      <p>2. Profil belanja serta track record logistik kurir tidak akan pernah kami distribusikan, sewakan, ataupun jual kepada pengiklan korporasi eksternal third party.</p>
                      <p>3. Seluruh metadata traffic direkam semata-mata untuk mengukur tingkat karbon bersih yang diselamatkan melalui log audit lalu lintas digital demi akurasi statistik.</p>
                    </div>
                  )}

                  {activeDocPolicy === 'refund' && (
                    <div className="space-y-3.5 animate-fade-in">
                      <h4 className="text-xs font-black text-slate-800 uppercase flex items-center gap-1">
                        <HeartHandshake className="w-4 h-4 text-[#006e2f]" />
                        <span>Aturan Pengembalian &amp; Refund Zero-Waste</span>
                      </h4>
                      <p>1. Pengajuan retur disetujui jika produk mengalami kerusakan fisik ekstrim selama masa transit kurir motor listrik motor-EV.</p>
                      <p>2. Produk dikemas kembali memakai tas daur ulang serat rami rami-pack orisinal untuk diserahkan ke depot jemputan terdekat.</p>
                      <p>3. Mutasi dana otomatis disalurkan langsung menuju rekening asal bank transfer atau saldo dompet Malang Preloved Eco-Pay dalam kurun waktu 1 jam paska pemeriksaan oleh kurir internal.</p>
                    </div>
                  )}

                  {activeDocPolicy === 'carbon' && (
                    <div className="space-y-3.5 animate-fade-in">
                      <h4 className="text-xs font-black text-[#006e2f] uppercase flex items-center gap-1">
                        <Leaf className="w-4.5 h-4.5 text-[#006e2f] fill-[#9af7a8]/40" />
                        <span>Sertifikasi Kontribusi Mangrove &amp; Karbon Netral</span>
                      </h4>
                      <p>1. Setiap transaksi pesanan Malang Preloved secara otomatis mendiskon margin platform sebesar 1.5% untuk dialokasikan langsung membiayai pengadaan bibit bakau siber-konservasi.</p>
                      <p>2. Pengiriman menggunakan motor elektrik terbukti menurunkan jejak emisi CO2 hingga 95% dibandingkan motor BBM biasa.</p>
                      <p>3. Ringkasan emisi bulanan dan jumlah pohon bakau yang akun Anda tanam tersertifikasi secara resmi oleh Green Earth Alliance dan dapat diekspor di menu Laporan Keuangan.</p>
                    </div>
                  )}

                </div>

                {/* Footer certifications logos */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-[9.5px] text-slate-400 font-extrabold uppercase border-t pt-4">
                  <span>Certified ISO 27018 Privasi</span>
                  <span>•</span>
                  <span>Green Earth Alliance verified</span>
                  <span>•</span>
                  <span>Zero Carbon certified</span>
                </div>

              </div>
            )}

          </main>

        </div>

      </div>

    </div>
  );
}
