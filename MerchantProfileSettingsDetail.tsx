import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Check,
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
  EyeOff,
  Store,
  DollarSign,
  Briefcase,
  Layers,
  Settings,
  Flame,
  CheckCircle,
  PenTool,
  Clock,
  ExternalLink,
  Edit2
} from 'lucide-react';
import { Product } from '../data';

interface MerchantProfileSettingsDetailProps {
  activeTab: string;
  onClose: () => void;
  onTabChange: (tab: string) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setNotification: (msg: string) => void;
  triggerTrafficLog: (event: string, type?: string) => void;
}

export default function MerchantProfileSettingsDetail({
  activeTab,
  onClose,
  onTabChange,
  products,
  setProducts,
  setNotification,
  triggerTrafficLog
}: MerchantProfileSettingsDetailProps) {

  const [copiedValue, setCopiedValue] = useState<string>('');
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText?.(text);
    setCopiedValue(text);
    setNotification(`${label} berhasil disalin!`);
    setTimeout(() => setCopiedValue(''), 2000);
  };

  // ==========================================
  // 1. STATE AKUN DAN KEAMANAN MERCHANT
  // ==========================================
  const [merchantPin, setMerchantPin] = useState('240771');
  const [newPin, setNewPin] = useState('');
  const [isPinVisible, setIsPinVisible] = useState(false);
  const [restrictIp, setRestrictIp] = useState(false);
  const [adminRoles, setAdminRoles] = useState([
    { name: 'Sarah Jenkins', role: 'Pemilik Toko (Super Admin)', email: 'sarah@malangpreloved.com' },
    { name: 'Tommy Wijaya', role: 'Manajer Stok & Kurir', email: 'tommy@malangpreloved.com' },
  ]);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('Manajer Stok & Kurir');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [showAddAdmin, setShowAddAdmin] = useState(false);

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 6) {
      setNotification("Gagal: PIN Keamanan wajib berupa 6 digit angka!");
      return;
    }
    setMerchantPin(newPin);
    setNewPin('');
    setNotification("Sukses: PIN Penarikan & Verifikasi toko berhasil diubah!");
    triggerTrafficLog("Admin merubah PIN penarikan keuangan", "MERCHANT_SECURITY");
  };

  const handleAddAdminRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName || !newAdminEmail) {
      setNotification("Gagal: Lengkapi kolom nama dan email admin baru!");
      return;
    }
    setAdminRoles(prev => [...prev, { name: newAdminName, role: newAdminRole, email: newAdminEmail }]);
    setNotification(`Hak akses berhasil ditambahkan untuk ${newAdminName}`);
    setNewAdminName('');
    setNewAdminEmail('');
    setShowAddAdmin(false);
    triggerTrafficLog(`Menambahkan admin kolaborator baru: ${newAdminName}`, "MERCHANT_ACTION");
  };

  const handleRemoveAdminRole = (email: string) => {
    if (email === 'sarah@malangpreloved.com') {
      setNotification("Gagal: Pemilik utama tidak boleh dihapus!");
      return;
    }
    setAdminRoles(prev => prev.filter(r => r.email !== email));
    setNotification("Hak akses admin berhasil dicabut.");
    triggerTrafficLog("Mencabut akses kolaborator admin", "MERCHANT_ACTION");
  };

  // ==========================================
  // 2. PUSAT BANTUAN MERCHANT
  // ==========================================
  const [faqIndex, setFaqIndex] = useState<number | null>(null);
  const merchantFaqs = [
    { q: "Berapa potongan komisi penjualan di platform Malang Preloved?", a: "Potongan biaya komisi kami adalah 0.0% (GRATIS) untuk 6 bulan pertama demi mendukung Usaha Kecil Menengah Hijau. Setelah itu hanya dikenai biaya Rp 1.500 per transaksi logistik." },
    { q: "Kapan dana hasil penjualan saya dapat ditarik?", a: "Dana dari pembeli langsung masuk ke saldo rekening virtual Anda seketika setelah pembeli atau kurir kami mengonfirmasi barang telah diterima dengan baik di tangan konsumen." },
    { q: "Bagaimana jika barang retur karena kemasan rusak?", a: "Malang Preloved menyediakan kompensasi dana pemulihan karbon hingga Rp 250.000 untuk setiap pengembalian kemasan serat rami kami yang rusak dalam perjalanan ekspedisi." }
  ];

  const [ticketCategory, setTicketCategory] = useState('Pencairan Keuangan');
  const [ticketDescription, setTicketDescription] = useState('');
  const [merchantTickets, setMerchantTickets] = useState([
    { id: 'M-TKT-1082', topic: 'Pencairan Dana', desc: 'Settle transaksi BCA lambat 3 menit', date: 'Hari ini', status: 'Selesai' },
    { id: 'M-TKT-1090', topic: 'Logistik EV', desc: 'Permintaan rute kurir motor listrik depo timur', date: 'Kemarin', status: 'Dalam Proses' }
  ]);

  const handleSubmitMerchantTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketDescription.trim()) {
      setNotification("Gagal: Deskripsikan isu teknis Anda terlebih dahulu!");
      return;
    }
    const newTkt = {
      id: `M-TKT-${Math.floor(Math.random() * 8000 + 1000)}`,
      topic: ticketCategory,
      desc: ticketDescription,
      date: 'Hari ini, Baru saja',
      status: 'Pengecekan Tim IT'
    };
    setMerchantTickets(prev => [newTkt, ...prev]);
    setTicketDescription('');
    setNotification("Sukses: Tiket sengketa merchant terkirim langsung ke Head of Merchant Care.");
    triggerTrafficLog("Merchant mengirim tiket bantuan prioritas", "MERCHANT_SUPPORT");
  };

  // ==========================================
  // 3. ALAMAT TOKO & DEPO EXPEDISI
  // ==========================================
  const [warehouses, setWarehouses] = useState([
    { id: 'w-1', name: 'Gudang Utama Lowokwaru', pic: 'Teddy Permana', phone: '081399882200', address: 'Kavling Malang Preloved No. 15, Jalan Soekarno Hatta, Lowokwaru, Kota Malang, Jawa Timur 65141', isMain: true },
    { id: 'w-2', name: 'Depo Transit Klojen', pic: 'Doni Sutirta', phone: '081244009922', address: 'Depo Vintage Heritage Blok C3, Jalan Ijen No. 12, Klojen, Kota Malang, Jawa Timur 65119', isMain: false }
  ]);
  const [showAddWarehouse, setShowAddWarehouse] = useState(false);
  const [newWHName, setNewWHName] = useState('');
  const [newWHPic, setNewWHPic] = useState('');
  const [newWHPhone, setNewWHPhone] = useState('');
  const [newWHAddress, setNewWHAddress] = useState('');

  const handleAddWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWHName || !newWHPic || !newWHPhone || !newWHAddress) {
      setNotification("Gagal: Mohon lengkapi semua isian alamat pergudangan!");
      return;
    }
    const newW = {
      id: `w-${Date.now()}`,
      name: newWHName,
      pic: newWHPic,
      phone: newWHPhone,
      address: newWHAddress,
      isMain: false
    };
    setWarehouses(prev => [...prev, newW]);
    setNotification("Gudang pick-up baru berhasil diregistrasi!");
    setNewWHName('');
    setNewWHPic('');
    setNewWHPhone('');
    setNewWHAddress('');
    setShowAddWarehouse(false);
  };

  const handleSetMainWarehouse = (id: string) => {
    setWarehouses(prev => prev.map(w => ({ ...w, isMain: w.id === id })));
    const selected = warehouses.find(w => w.id === id);
    setNotification(`Gudang pick-up utama dialihkan ke: ${selected?.name}`);
    triggerTrafficLog(`Merubah gudang utama toko: ${selected?.name}`, "MERCHANT_ACTION");
  };

  const handleDeleteWarehouse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const targeted = warehouses.find(w => w.id === id);
    if (targeted?.isMain) {
      setNotification("Gagal: Gudang utama tidak bisa dihapus!");
      return;
    }
    setWarehouses(prev => prev.filter(w => w.id !== id));
    setNotification("Gudang berhasil dihapus.");
  };

  // ==========================================
  // 4. INFORMASI DAN KEBIJAKAN TOKO
  // ==========================================
  const [shopBio, setShopBio] = useState('Pusat perabot rumah tangga organik, kemasan biodegradable serat rami daur ulang, & pembersih ramah lingkungan premium.');
  const [refundPeriod, setRefundPeriod] = useState('7 Hari Tukar Bersertifikasi');
  const [commitOffsetPercent, setCommitOffsetPercent] = useState<number>(2);
  const [operationalHours, setOperationalHours] = useState('Senin - Sabtu (08:00 - 18:00 WIB)');

  const handleUpdatePolicies = (e: React.FormEvent) => {
    e.preventDefault();
    setNotification("Kebijakan, Biografi, & Alokasi Komitmen Hijau berhasil disimpan!");
    triggerTrafficLog(`Merchant mengupdate preferensi toko (Komitmen Carbon Offset: ${commitOffsetPercent}%)`, "MERCHANT_ACTION");
  };

  // ==========================================
  // 5. KEUANGAN & PENARIKAN SALDO INSTAN
  // ==========================================
  const [merchantBalance, setMerchantBalance] = useState<number>(45800000); // Rp 45.800.000
  const [merchantBank, setMerchantBank] = useState({ name: 'BCA (Bank Central Asia)', accountNum: '8093240771', holderName: 'MALANG PRELOVED INC' });
  const [withdrawAmountSim, setWithdrawAmountSim] = useState<string>('');
  const [inputWithdrawPin, setInputWithdrawPin] = useState<string>('');
  const [payoutLogs, setPayoutLogs] = useState([
    { id: 'WD-891002', amount: 8500000, bank: 'BCA (8093***)', date: '21 Mei 2026', status: 'Selesai' },
    { id: 'WD-891005', amount: 12000000, bank: 'BCA (8093***)', date: '15 Mei 2026', status: 'Selesai' }
  ]);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const handleWithdrawFunds = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = parseInt(withdrawAmountSim.replace(/\D/g, ''));
    if (!cleanAmount || cleanAmount <= 0) {
      setNotification("Gagal: Masukkan jumlah nominal penarikan saldo!");
      return;
    }
    if (cleanAmount > merchantBalance) {
      setNotification("Gagal: Saldo toko Anda tidak mencukupi!");
      return;
    }
    if (inputWithdrawPin !== merchantPin) {
      setNotification("Gagal: PIN Keamanan tidak sesuai!");
      return;
    }

    setIsWithdrawing(true);
    setTimeout(() => {
      setMerchantBalance(prev => prev - cleanAmount);
      const newPayout = {
        id: `WD-${Math.floor(Math.random() * 89000 + 10000)}`,
        amount: cleanAmount,
        bank: 'BCA (8093***)',
        date: 'Hari ini, Detik Ini',
        status: 'Selesai'
      };
      setPayoutLogs(prev => [newPayout, ...prev]);
      setWithdrawAmountSim('');
      setInputWithdrawPin('');
      setIsWithdrawing(false);
      setNotification(`Sukses!! Saldo sejumlah Rp ${cleanAmount.toLocaleString('id-ID')} berhasil ditransfer secara instan ke rekening Anda.`);
      triggerTrafficLog(`Penarikan dana tunai merchant senilai Rp ${cleanAmount.toLocaleString('id-ID')}`, "FINANCE_DISBURSEMENT");
    }, 1800);
  };

  // ==========================================
  // 6. DAFTAR BARANG (INVENTORY MANAGEMENT)
  // ==========================================
  const [editProductItem, setEditProductItem] = useState<Product | null>(null);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState<number>(150000);
  const [newProdCategory, setNewProdCategory] = useState('Fashion');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=300');
  const [newProdImagesList, setNewProdImagesList] = useState<string[]>([]);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [mockProgress, setMockProgress] = useState<number | null>(null);
  const [mediaInputVal, setMediaInputVal] = useState('');

  const handleStartEditProduct = (p: Product) => {
    setEditProductItem(p);
    setNewProdName(p.name);
    setNewProdPrice(p.price);
    setNewProdCategory(p.category || 'Fashion');
    setNewProdDesc(p.description);
    setNewProdImage(p.image);
    setNewProdImagesList(p.images && p.images.length > 0 ? [...p.images] : [p.image]);
    setShowAddProductModal(true);
    setNotification(`Mengubah rincian produk: ${p.name}`);
  };

  const handleQuickStockAdjust = (prodId: string, diff: number) => {
    setProducts(prev => prev.map(p => {
      if (p.id === prodId) {
        // We simulate soldCount as a metric or tag for quick update
        const currentSales = p.soldCount || 0;
        const targetSales = Math.max(0, currentSales + diff);
        setNotification(`Persediaan produk ${p.name} disesuaikan!`);
        return { ...p, soldCount: targetSales };
      }
      return p;
    }));
  };

  const handlePresetMockUpload = (url: string, type: 'image' | 'video') => {
    setMockProgress(10);
    const interval = setInterval(() => {
      setMockProgress(p => {
        if (p === null) return null;
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setNewProdImagesList(prev => {
              if (prev.includes(url)) return prev;
              return [...prev, url];
            });
            if (type === 'image' && !newProdImage) {
              setNewProdImage(url);
            }
            setNotification(`Sukses: ${type === 'video' ? 'Video Review' : 'Foto Produk'} berhasil diunggah.`);
            setMockProgress(null);
          }, 400);
          return 100;
        }
        return p + 30;
      });
    }, 150);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdDesc.trim()) {
      setNotification("Gagal: Nama dan deskripsi produk wajib diisi!");
      return;
    }

    const coverImg = newProdImage || (newProdImagesList[0] || "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=600");
    const mediaList = newProdImagesList.length > 0 ? newProdImagesList : [coverImg];

    if (editProductItem) {
      // Edit mode
      setProducts(prev => prev.map(p => {
        if (p.id === editProductItem.id) {
          return {
            ...p,
            name: newProdName,
            category: newProdCategory,
            price: newProdPrice,
            image: coverImg,
            images: mediaList,
            description: newProdDesc
          };
        }
        return p;
      }));
      setNotification(`Sukses: Rincian produk "${newProdName}" berhasil diperbarui!`);
      triggerTrafficLog(`Admin merubah rincian produk: ${newProdName}`, "CMS_EDIT_PRODUCT");
    } else {
      // Create mode
      const newP: Product = {
        id: `prod-${Date.now()}`,
        name: newProdName,
        category: newProdCategory,
        subCategory: 'Preloved Malang',
        price: newProdPrice,
        originalPrice: newProdPrice + Math.floor(newProdPrice * 0.15),
        image: coverImg,
        images: mediaList,
        rating: 4.8,
        reviewsCount: 1,
        soldCount: 0,
        description: newProdDesc,
        tags: ['Retro', 'Thrift Malang'],
        features: ['Kondisi Istimewa 9.5/10', 'Original Impor'],
        seller: {
          name: 'Eco-Living Boutique',
          location: 'Lowokwaru',
          verified: true,
          image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=200'
        }
      };
      setProducts(prev => [newP, ...prev]);
      setNotification("Produk baru berhasil ditambahkan ke Etalase!");
      triggerTrafficLog(`Admin meluncurkan produk baru: ${newProdName}`, "CMS_ADD_PRODUCT");
    }

    // Reset states
    setNewProdName('');
    setNewProdPrice(150000);
    setNewProdDesc('');
    setNewProdImage('https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=300');
    setNewProdImagesList([]);
    setEditProductItem(null);
    setShowAddProductModal(false);
  };

  const handleDeleteProduct = (prodId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProducts(prev => prev.filter(p => p.id !== prodId));
    setNotification("Sukses: Produk telah ditarik dari peredaran toko.");
    triggerTrafficLog(`Menghapus produk dari katalog: ${prodId}`, "CMS_DELETE_PRODUCT");
  };

  return (
    <div className="bg-slate-50 min-h-screen animate-fade-in text-left" id="merchant-profile-settings-hub">
      
      {/* Top Banner section */}
      <div className="p-6 md:p-8 bg-gradient-to-br from-[#071411] to-[#0e221d] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-emerald-500/10">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full text-white transition-colors flex items-center justify-center border border-white/15"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-black text-white tracking-tight flex items-center gap-1.5">
              <Store className="w-5 h-5 text-success-green" />
              <span>Detail Admin, Finansial &amp; Inventaris Toko</span>
            </h2>
            <p className="text-[11px] text-emerald-300">Pantau rekening, setel lokasi penjemputan logistik, dan kelola kelengkapan katalog dagang Anda.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-[10.5px] bg-[#edfdf8]/10 px-3.5 py-1.5 rounded-full border border-[#edfdf8]/15 font-mono font-bold text-success-green">
          <span>Merchant-Status: ONLINE & VERIFIED</span>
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
                { id: 'bantuan', title: "Pusat Bantuan", icon: HelpCircle, color: 'text-purple-700 bg-purple-50' },
                { id: 'alamat', title: "Alamat Toko", icon: MapPin, color: 'text-blue-700 bg-blue-50' },
                { id: 'kebijakan', title: "Informasi dan Kebijakan", icon: FileText, color: 'text-teal-700 bg-teal-50' },
                { id: 'keuangan', title: "Keuangan & Penarikan", icon: DollarSign, color: 'text-amber-700 bg-amber-50' },
                { id: 'barang', title: "Daftar Barang (Katalog)", icon: CheckCircle, color: 'text-rose-700 bg-rose-50' }
              ].map(item => {
                const isActive = activeTab.toLowerCase() === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`flex items-center gap-3.5 w-full px-4 py-3 rounded-2xl text-[11.5px] font-black transition-all text-left ${isActive ? 'bg-[#002109] text-white shadow' : 'bg-transparent text-slate-700 hover:bg-slate-100'}`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? 'bg-white/10 text-success-green' : item.color}`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <span>{item.title}</span>
                  </button>
                );
              })}

              <hr className="my-3 border-slate-150" />
              
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-500/10 text-[9.5px] text-slate-500 font-semibold leading-relaxed">
                Eco-Living Boutique terdaftar resmi di Malang Preloved. Nilai dekarbonisasi real-time diposting langsung di dashboard.
              </div>
            </div>
          </aside>

          {/* Details right segment panes */}
          <main className="flex-grow">
            
            {/* TAB 1: AKUN DAN KEAMANAN MERCHANT */}
            {activeTab.toLowerCase() === 'akun' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-8 animate-fade-in">
                
                {/* Security Info Banner */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#edfdf8]/70 border border-[#9af7a8]/50 rounded-2xl gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#006e2f] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">Autentikasi Finansial Merchant</h4>
                      <p className="text-[10.5px] text-slate-500 mt-1 leading-relaxed">Dana saldo masuk, laporan pajak, and otentikasi penarikan saldo dilindungi oleh sistem token PIN sandi toko internal Anda.</p>
                    </div>
                  </div>
                </div>

                {/* Secure Pin change */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
                      <Lock className="w-4.5 h-4.5 text-[#006e2f]" />
                      <span>Atur PIN Finansial 6 Digit</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Digunakan untuk memastikan keamanan setiap pengiriman pembayaran token atau instruksi pencairan saldo penarikan.</p>
                  </div>

                  <form onSubmit={handleUpdatePin} className="max-w-md space-y-3">
                    <div className="flex gap-3">
                      <div className="relative flex-grow">
                        <input
                          type={isPinVisible ? "text" : "password"}
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value.replace(/\D/g,''))}
                          maxLength={6}
                          placeholder="Masukkan PIN baru (angka)"
                          className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => setIsPinVisible(!isPinVisible)}
                          className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                        >
                          {isPinVisible ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                        </button>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-3 bg-[#002109] hover:bg-black text-white text-xs font-black rounded-xl transition-all"
                      >
                        Ubah PIN
                      </button>
                    </div>
                    <p className="text-[9.5px] text-slate-400 italic">PIN Toko saat ini: <span className="font-mono font-bold text-slate-600">{isPinVisible ? merchantPin : '******'}</span></p>
                  </form>
                </div>

                {/* Staff Collaborator Permissions Roles */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <User className="w-4.5 h-4.5 text-blue-700" />
                      <span>Manajemen Hak Akses Admin</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddAdmin(!showAddAdmin)}
                      className="text-[10.5px] font-black text-[#006e2f] hover:underline uppercase"
                    >
                      {showAddAdmin ? 'Tutup Form' : '+ Tambah Staff'}
                    </button>
                  </div>

                  {/* Add Admin collaborator form */}
                  {showAddAdmin && (
                    <form onSubmit={handleAddAdminRole} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500">Nama Staff</label>
                        <input
                          type="text"
                          required
                          value={newAdminName}
                          onChange={(e) => setNewAdminName(e.target.value)}
                          placeholder="Nama lengkap..."
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500">Alamat Email</label>
                        <input
                          type="email"
                          required
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          placeholder="johndoe@email.com"
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500">Tingkat Hak Akses</label>
                        <div className="flex gap-2">
                          <select
                            value={newAdminRole}
                            onChange={(e) => setNewAdminRole(e.target.value)}
                            className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg cursor-pointer"
                          >
                            <option value="Manajer Stok & Kurir">Manajer Stok & Kurir</option>
                            <option value="Finance & Tax Auditor">Finance & Tax Auditor</option>
                            <option value="Customer Relations CS">Customer Relations CS</option>
                          </select>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-[#002109] hover:bg-black text-white rounded-lg text-xs font-black transition-all shrink-0"
                          >
                            Simpan Access
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-slate-100">
                    {adminRoles.map((admin, idx) => (
                      <div key={idx} className="py-3 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-extrabold text-[#002109]">{admin.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{admin.email} • <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 px-2.5 rounded-full text-[9px] font-bold">{admin.role}</span></p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAdminRole(admin.email)}
                          className="text-[10px] text-red-600 hover:underline font-bold"
                        >
                          Cabut Akses
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub IP lockdown toggle */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-700" />
                      <span>Kunci IP Sesi Admin</span>
                    </p>
                    <p className="text-[10px] text-slate-500">Batasi akses penutupan CMS dan integrasi keuangan hanya untuk alamat IP yang terdaftar.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRestrictIp(!restrictIp);
                      setNotification(restrictIp ? "IP lock dimatikan." : "IP lock aktif (Hanya memperbolehkan IP asal pemilik).");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10.5px] font-black transition-all ${restrictIp ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-slate-250 text-slate-700 border border-slate-150 bg-slate-100 hover:bg-slate-200'}`}
                  >
                    {restrictIp ? 'Lock Aktif' : 'Nyalakan IP Lock'}
                  </button>
                </div>

              </div>
            )}

            {/* TAB 2: PUSAT BANTUAN MERCHANT */}
            {activeTab.toLowerCase() === 'bantuan' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in">
                
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4.5 h-4.5 text-purple-800" />
                    <span>Dukungan Eksekutif Mitra Penjual</span>
                  </h3>
                  <p className="text-[10.5px] text-slate-400 mt-1">Tim Malang Preloved Support siap melayani isu teknis mutasi bank, audit logistik, atau sistem kemasan rami 24/7.</p>
                </div>

                {/* FAQ Merchant block */}
                <div className="space-y-2 border-b pb-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Panduan FAQ Mitra:</p>
                  {merchantFaqs.map((faq, i) => (
                    <div key={i} className="border border-slate-100 rounded-xl overflow-hidden">
                      <button
                        onClick={() => setFaqIndex(faqIndex === i ? null : i)}
                        className="w-full text-left p-3.5 bg-slate-50 hover:bg-slate-100 transition-colors flex justify-between items-center text-xs font-bold text-slate-700"
                      >
                        <span>{faq.q}</span>
                        <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${faqIndex === i ? 'rotate-90' : ''}`} />
                      </button>
                      {faqIndex === i && (
                        <div className="p-3.5 bg-white text-[11px] text-slate-500 border-t border-slate-100 leading-relaxed font-semibold">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Ticket and submission form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* form */}
                  <form onSubmit={handleSubmitMerchantTicket} className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <p className="text-xs font-black text-[#002109] flex items-center gap-1 uppercase tracking-wide">
                      <Send className="w-4 h-4 text-success-green" />
                      <span>Ajukan Tiket Prioritas</span>
                    </p>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-slate-500">Isu Kategori</label>
                      <select
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value)}
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="Pencairan Keuangan">Pencairan Keuangan &amp; Bank</option>
                        <option value="Komplain Logistik">Komplain Logistik Kurir EV</option>
                        <option value="Katalog CMS Block">Katalog / Blokir CMS</option>
                        <option value="Kerusakan Kemasan">Kerusakan Asuransi Kemasan</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-slate-500">Uraian Kendala Teknis</label>
                      <textarea
                        rows={2}
                        required
                        value={ticketDescription}
                        onChange={(e) => setTicketDescription(e.target.value)}
                        placeholder="Uraikan nomor order, kendala transaksi, atau keluhan pick-up."
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg text-slate-700"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-[#002109] hover:bg-black text-white text-xs font-black rounded-lg transition-all"
                    >
                      Kirim Tiket Solusi
                    </button>
                  </form>

                  {/* Ticket List log */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Status Pengajuan Live:</p>
                    <div className="space-y-2.5">
                      {merchantTickets.map(t => (
                        <div key={t.id} className="p-3 bg-white border border-slate-150 rounded-xl space-y-1 shadow-sm">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-mono font-bold text-slate-600">{t.id}</span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${t.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 font-bold'}`}>
                              {t.status}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-800">{t.topic}</p>
                          <p className="text-[10px] text-slate-400 leading-snug">{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 3: ALAMAT TOKO & DEPO EXPEDISI */}
            {activeTab.toLowerCase() === 'alamat' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in">
                
                <div className="flex justify-between items-center border-b pb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-4.5 h-4.5 text-blue-800" />
                      <span>Lokasi Gudang Penjemputan (Pick-Up)</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Tentukan lokasi penyerahan barang pesanan hijau kepada kurir motor listrik depo kami.</p>
                  </div>

                  <button
                    onClick={() => setShowAddWarehouse(!showAddWarehouse)}
                    className="p-2 px-3.5 bg-[#002109] hover:bg-black text-white text-xs font-black rounded-xl transition-all flex items-center gap-1 ml-auto"
                  >
                    <Plus className="w-4 h-4" /> Add Depo
                  </button>
                </div>

                {/* form */}
                {showAddWarehouse && (
                  <form onSubmit={handleAddWarehouse} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <p className="text-xs font-black text-slate-800 uppercase border-b pb-1">Daftarkan Gudang Baru</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Nama Gudang/Cabang"
                        value={newWHName}
                        onChange={(e) => setNewWHName(e.target.value)}
                        className="text-xs p-2.5 bg-white border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nama PIC"
                        value={newWHPic}
                        onChange={(e) => setNewWHPic(e.target.value)}
                        className="text-xs p-2.5 bg-white border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Kontak Telepon"
                        value={newWHPhone}
                        onChange={(e) => setNewWHPhone(e.target.value)}
                        className="text-xs p-2.5 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <textarea
                      required
                      placeholder="Alamat lengkap depo jemput..."
                      value={newWHAddress}
                      onChange={(e) => setNewWHAddress(e.target.value)}
                      className="text-xs p-2.5 w-full bg-white border border-slate-200 rounded-lg"
                    ></textarea>
                    
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowAddWarehouse(false)}
                        className="px-3.5 py-1.5 bg-slate-200 text-xs font-bold text-slate-600 rounded-lg"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-[#002109] text-xs font-black text-white rounded-lg"
                      >
                        Simpan Depo
                      </button>
                    </div>
                  </form>
                )}

                {/* list warehouses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {warehouses.map(w => (
                    <div
                      key={w.id}
                      onClick={() => handleSetMainWarehouse(w.id)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${w.isMain ? 'border-blue-500 bg-blue-50/15 shadow-sm ring-1 ring-blue-500/10' : 'border-slate-150 bg-white hover:border-slate-200'}`}
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black bg-slate-100 text-[#002109] px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                            ID: {w.id}
                          </span>
                          {w.isMain && (
                            <span className="text-[9px] font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> Utama
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <p className="text-xs font-black text-slate-800">{w.name}</p>
                          <p className="text-[10px] text-slate-500 font-bold">PIC: {w.pic} ({w.phone})</p>
                          <p className="text-[10.5px] text-slate-400 mt-1.5 leading-snug">{w.address}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100 text-[10.5px]">
                        <span className="text-[10px] text-slate-400 font-bold">
                          {w.isMain ? '✓ Lokasi Pengambilan Utama' : 'Klik untuk jadikan default pick-up'}
                        </span>
                        
                        {!w.isMain && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteWarehouse(w.id, e)}
                            className="p-1 px-2.5 bg-red-50 hover:bg-red-150 text-red-650 rounded-md transition-colors flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB 4: INFORMASI TOKO DAN KEBIJAKAN HIJAU */}
            {activeTab.toLowerCase() === 'kebijakan' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in">
                
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4.5 h-4.5 text-teal-850" />
                    <span>Preferensi &amp; Kebijakan Operasional Toko</span>
                  </h3>
                  <p className="text-[10.5px] text-slate-400 mt-1">Ubah ringkasan profil visual serta margin komitmen dekarbonisasi sosial dari setiap profit usaha.</p>
                </div>

                <form onSubmit={handleUpdatePolicies} className="space-y-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Bio Deskripsi Toko</label>
                    <textarea
                      rows={3}
                      value={shopBio}
                      onChange={(e) => setShopBio(e.target.value)}
                      className="w-full text-xs p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:bg-white transition-colors"
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Garansi Retur Hijau</label>
                      <input
                        type="text"
                        value={refundPeriod}
                        onChange={(e) => setRefundPeriod(e.target.value)}
                        className="w-full text-xs p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Jam Operasional Merchant</label>
                      <input
                        type="text"
                        value={operationalHours}
                        onChange={(e) => setOperationalHours(e.target.value)}
                        className="w-full text-xs p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Carbon offset commitment allocation target selector */}
                  <div className="p-5 bg-emerald-50 border border-emerald-500/10 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="text-xs font-black text-emerald-990 uppercase tracking-wider flex items-center gap-1.5">
                        <Leaf className="w-4 h-4 text-[#006e2f] shrink-0" />
                        <span>Alokasi Keuntungan untuk Penyelamatan Bumi</span>
                      </p>
                      <span className="bg-[#97f4a5] text-[#002109] font-black font-mono text-xs px-3 py-1 rounded-full">{commitOffsetPercent}% Profit</span>
                    </div>

                    <p className="text-[10.5px] text-slate-500 leading-relaxed">Nilai presentase ini dipotong secara aman dari laba bersih penjualan Anda untuk pembiayaan program reforestasi bakau mangrove otomatis bersertifikasi dwi-mingguan.</p>

                    <div className="flex gap-2.5 pt-1">
                      {[1, 2, 5, 10].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setCommitOffsetPercent(val)}
                          className={`px-4 py-2 text-xs font-black rounded-lg transition-all ${commitOffsetPercent === val ? 'bg-[#002109] text-[#9af7a8] border border-[#002109]' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
                        >
                          {val}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#002109] hover:bg-black text-white text-xs font-black rounded-xl transition-all uppercase tracking-wider"
                  >
                    Simpan Semua Preferensi Toko
                  </button>
                </form>

              </div>
            )}

            {/* TAB 5: KEUANGAN & PENARIKAN SALDO INSTAN */}
            {activeTab.toLowerCase() === 'keuangan' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in">
                
                {/* Balance details */}
                <div className="bg-gradient-to-br from-[#002109] to-[#0a1e19] text-white p-6 rounded-3xl border border-emerald-500/15 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">Saldo Toko Siap Tarik (Netto)</p>
                    <h2 className="text-xl md:text-3xl font-black font-mono tracking-tight text-success-green">Rp {merchantBalance.toLocaleString('id-ID')}</h2>
                    <p className="text-[9.5px] text-slate-400">Hub: {merchantBank.name} - ({merchantBank.accountNum})</p>
                  </div>

                  <span className="text-[10px] bg-white/10 px-3 py-1.5 rounded-full border border-white/10 text-[#9af7a8] font-bold">
                    ✓ Rekening Terverifikasi OJK
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* form penarikan */}
                  <form onSubmit={handleWithdrawFunds} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <p className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1">
                      <CreditCard className="w-4 h-4 text-emerald-800" />
                      <span>Instruksi Penarikan Kilat</span>
                    </p>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-slate-500">Nominal Penarikan (IDR)</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 font-bold text-slate-500 text-xs">Rp</span>
                        <input
                          type="text"
                          required
                          value={withdrawAmountSim}
                          onChange={(e) => setWithdrawAmountSim(e.target.value.replace(/\D/g, ''))}
                          placeholder="e.g. 5,000,000"
                          className="w-full text-xs font-mono font-bold p-2.5 pl-9 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="space-y-1 col-span-2">
                      <label className="text-[9px] font-black uppercase text-slate-500">PIN Keamanan Finansial Toko</label>
                      <input
                        type="password"
                        required
                        maxLength={6}
                        value={inputWithdrawPin}
                        onChange={(e) => setInputWithdrawPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="6 Digit PIN Toko"
                        className="w-full text-xs font-mono p-2.5 bg-white border border-slate-200 rounded-xl"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isWithdrawing}
                      className="w-full py-3 bg-[#002109] hover:bg-black text-white text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {isWithdrawing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-success-green" />
                          <span>Memotong Mutasi Bank...</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight className="w-4 h-4 text-success-green" />
                          <span>Cairkan Dana Instan (Mutasi Bank)</span>
                        </>
                      )}
                    </button>
                    <p className="text-[8.5px] text-slate-400 italic text-center leading-relaxed">Pajak PPh 21 final 0.5% (jika ada) ditanggung langsung oleh platform untuk UMKM Hijau.</p>
                  </form>

                  {/* payout files logs history */}
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Histori Pencairan Dana Terakhir:</p>
                    <div className="space-y-2">
                      {payoutLogs.map(log => (
                        <div key={log.id} className="p-3 bg-white border border-slate-150 rounded-xl flex justify-between items-center text-xs shadow-sm">
                          <div>
                            <p className="font-extrabold text-slate-800">Rp {log.amount.toLocaleString('id-ID')}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{log.date} • {log.bank}</p>
                          </div>
                          <span className="text-[9.5px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                            Selesai ✓
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 6: DAFTAR BARANG (INVENTORY MANAGEMENT) */}
            {activeTab.toLowerCase() === 'barang' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in" id="inventory-tab-pnl">
                
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b pb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                      <Layers className="w-4.5 h-4.5 text-rose-800" />
                      <span>Manajemen Etalase &amp; Inventaris Toko</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400 mt-1">Sesuaikan stok cadangan, diskon barang, atau pasang pengumuman komitmen dekarbonisasi.</p>
                  </div>

                  <button
                    onClick={() => {
                      setEditProductItem(null);
                      setNewProdName('');
                      setNewProdPrice(150000);
                      setNewProdCategory('Fashion');
                      setNewProdDesc('');
                      setNewProdImage('https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=300');
                      setNewProdImagesList([]);
                      setShowAddProductModal(!showAddProductModal);
                    }}
                    className="p-2 px-4 bg-[#002109] hover:bg-black text-white text-xs font-black rounded-xl transition-all flex items-center gap-1 self-start sm:self-center"
                    id="add-prod-btn"
                  >
                    <Plus className="w-4 h-4" /> {showAddProductModal && !editProductItem ? 'Tutup Formulir' : 'Tambah Produk'}
                  </button>
                </div>

                {/* ADD/EDIT PRODUCT SIMULATION INVENTORY MODAL/FORM */}
                {showAddProductModal && (
                  <form onSubmit={handleSaveProduct} className="p-6 bg-slate-50 border border-slate-200 rounded-3xl space-y-4" id="inventory-editor-form">
                    <p className="text-xs font-black text-slate-800 uppercase border-b pb-2 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
                      {editProductItem ? `Ubah Rincian Produk (${editProductItem.id})` : 'Unggah Produk Baru ke Etalase'}
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500">Nama Produk</label>
                        <input
                          type="text"
                          required
                          value={newProdName}
                          onChange={(e) => setNewProdName(e.target.value)}
                          placeholder="Contoh: Sweater Rajut Oversize Vintage"
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                          id="editor-prod-name"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500">Harga Jual (IDR)</label>
                        <input
                          type="number"
                          required
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(parseInt(e.target.value) || 0)}
                          placeholder="e.g. 150000"
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                          id="editor-prod-price"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-slate-500">Kategori Katalog</label>
                        <select
                          value={newProdCategory}
                          onChange={(e) => setNewProdCategory(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl cursor-pointer focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                          id="editor-prod-category"
                        >
                          <option value="Fashion">Fashion</option>
                          <option value="Aksesoris">Aksesoris</option>
                          <option value="Elektronik">Elektronik</option>
                          <option value="Rumah Tangga">Rumah Tangga</option>
                          <option value="Edukasi">Edukasi</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Media Manager Section */}
                      <div className="bg-white p-4 border border-slate-200 rounded-2xl space-y-3">
                        <span className="text-[10px] font-black text-slate-600 block uppercase">Pengelola Media (Gambar &amp; Video)</span>
                        
                        {/* URL input */}
                        <div className="space-y-1">
                          <label className="text-[9px] font-semibold text-slate-400">Link URL Media Cover / Gambar Utama</label>
                          <input
                            type="text"
                            required
                            value={newProdImage}
                            onChange={(e) => {
                              setNewProdImage(e.target.value);
                              if (newProdImagesList.length === 0) {
                                setNewProdImagesList([e.target.value]);
                              } else {
                                setNewProdImagesList(prev => [e.target.value, ...prev.slice(1)]);
                              }
                            }}
                            className="w-full text-[10.5px] font-mono p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                            placeholder="https://images.unsplash.com/..."
                            id="editor-primary-img"
                          />
                        </div>

                        {/* List of custom images and videos */}
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-semibold text-slate-400 flex justify-between items-center">
                            <span>Galeri Media Tambahan ({newProdImagesList.length} file)</span>
                            <span className="text-[8.5px] text-[#006e2f] font-mono">*Mendukung JPG/MP4</span>
                          </label>
                          
                          {newProdImagesList.length > 0 ? (
                            <div className="grid grid-cols-5 gap-1.5 max-h-[140px] overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                              {newProdImagesList.map((mediaUrl, idx) => {
                                const isVid = mediaUrl?.toLowerCase().endsWith('.mp4') || mediaUrl?.toLowerCase().endsWith('.webm') || mediaUrl?.toLowerCase().endsWith('.mov') || mediaUrl?.includes('video');
                                return (
                                  <div key={idx} className="relative aspect-square bg-slate-200 rounded-lg overflow-hidden border border-slate-300 group">
                                    {isVid ? (
                                      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center text-[8px] text-white">
                                        <span className="text-[10px]">📹</span>
                                        <span className="font-mono scale-90">VIDEO</span>
                                      </div>
                                    ) : (
                                      <img src={mediaUrl} alt={`Preval ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setNewProdImagesList(prev => prev.filter((_, i) => i !== idx));
                                        setNotification("Media dihapus dari galeri.");
                                      }}
                                      className="absolute inset-0 bg-red-600/95 text-white font-black text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150"
                                    >
                                      Hapus
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-[9.5px] text-slate-450 italic py-1 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">Belum ada media galeri tambahan.</p>
                          )}
                        </div>

                        {/* Direct input adder */}
                        <div className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={mediaInputVal}
                            onChange={(e) => setMediaInputVal(e.target.value)}
                            placeholder="Tambahkan URL (Gambar atau Video .mp4)"
                            className="flex-grow text-[10px] font-mono p-1.5 px-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                            id="editor-media-input"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (mediaInputVal.trim()) {
                                setNewProdImagesList(prev => [...prev, mediaInputVal.trim()]);
                                setMediaInputVal('');
                                setNotification("Media ditambahkan ke galeri produk!");
                              }
                            }}
                            className="bg-[#0e221d] text-white p-1 text-[10px] font-bold px-3 rounded-lg hover:bg-black transition-colors shrink-0"
                          >
                            Tambah
                          </button>
                        </div>
                      </div>

                      {/* SIMULATED UPLOAD BOX */}
                      <div className="bg-white p-4 border border-slate-200 rounded-2xl flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-black text-slate-600 block uppercase mb-1">Simulasi Unggah Berkas</span>
                          <p className="text-[9px] text-slate-450 leading-relaxed mb-3">Klik opsi cerdas di bawah untuk mensimulasikan proses transfer data uploader video (MP4) atau foto berkualitas tinggi secara instan.</p>
                        </div>

                        {mockProgress !== null ? (
                          <div className="bg-slate-50 rounded-xl border p-4 text-center my-auto transition-all duration-200">
                            <RefreshCw className="w-5 h-5 text-emerald-800 animate-spin mx-auto mb-2" />
                            <p className="text-[11px] font-black text-emerald-950">Sedang Mengirim Data Media...</p>
                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mt-2 border border-slate-300">
                              <div className="bg-emerald-600 h-full transition-all duration-150" style={{ width: `${mockProgress}%` }}></div>
                            </div>
                            <span className="text-[9px] text-slate-400 font-mono mt-1 block">{mockProgress}% diunggah</span>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handlePresetMockUpload("https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600", "image")}
                              className="p-1 px-2 border hover:border-slate-400 text-[10px] text-left rounded-xl transition-all font-semibold hover:bg-slate-50 text-slate-700 flex flex-col justify-between h-14"
                            >
                              <span className="text-xs">🧥 Closet</span>
                              <span className="text-[8.5px] text-slate-400">Sweater Vintage (Img)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePresetMockUpload("https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=600", "image")}
                              className="p-1 px-2 border hover:border-slate-400 text-[10px] text-left rounded-xl transition-all font-semibold hover:bg-slate-50 text-slate-700 flex flex-col justify-between h-14"
                            >
                              <span className="text-xs">👕 Apparels</span>
                              <span className="text-[8.5px] text-slate-400">Cotton Shirt (Img)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePresetMockUpload("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4", "video")}
                              className="p-1 px-2 border border-[#006e2f]/20 hover:border-[#006e2f] text-[10px] text-left rounded-xl transition-all font-semibold hover:bg-[#edfdf8]/30 text-emerald-900 bg-emerald-50/20 flex flex-col justify-between h-14"
                            >
                              <span className="text-xs flex items-center gap-1">📹 Video Walkthrough</span>
                              <span className="text-[8.5px] text-emerald-700">Teaser Review (.MP4)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePresetMockUpload("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", "video")}
                              className="p-1 px-2 border border-[#006e2f]/20 hover:border-[#006e2f] text-[10px] text-left rounded-xl transition-all font-semibold hover:bg-[#edfdf8]/30 text-emerald-900 bg-emerald-50/20 flex flex-col justify-between h-14"
                            >
                              <span className="text-xs flex items-center gap-1">🎥 Real-life Showcase</span>
                              <span className="text-[8.5px] text-emerald-700">Walk Demo (.MP4)</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-slate-500">Deskripsi Kegunaan &amp; Catatan Kondisi (Preloved)</label>
                      <textarea
                        rows={2}
                        required
                        value={newProdDesc}
                        onChange={(e) => setNewProdDesc(e.target.value)}
                        placeholder="Contoh: Kondisi terawat 95% bagus, kancing lengkap, warna masih solid, bahan sangat tebal..."
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                        id="editor-prod-desc"
                      ></textarea>
                    </div>

                    <div className="flex gap-2 justify-end border-t pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditProductItem(null);
                          setShowAddProductModal(false);
                        }}
                        className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-750 rounded-xl text-xs font-bold transition-all"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#002109] hover:bg-black text-white rounded-xl text-xs font-black transition-all"
                      >
                        {editProductItem ? 'Simpan Perubahan' : 'Pasang di Etalase'}
                      </button>
                    </div>
                  </form>
                )}

                {/* INVENTORY ITEM LIST GRID */}
                <div className="space-y-3">
                  {products.map(p => (
                    <div
                      key={p.id}
                      className="p-4 bg-white border border-slate-150 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-350 transition-colors shadow-sm"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-150 shrink-0 bg-slate-50 relative">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          {p.images && p.images.some(url => url?.toLowerCase().endsWith('.mp4') || url?.toLowerCase().endsWith('.webm') || url?.toLowerCase().endsWith('.mov') || url?.includes('video')) && (
                            <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-white text-[7.5px] font-bold px-1 rounded">
                              📹 VIDEO
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="bg-slate-100 text-[#002109] text-[8.5px] font-bold px-1.5 py-0.2 rounded font-mono uppercase">{p.id}</span>
                            <span className="text-[9.5px] bg-[#edfdf8] text-[#006e2f] border border-[#9af7a8]/35 font-bold px-1.5 py-0.2 rounded">• {p.category}</span>
                            {p.images && p.images.length > 1 && (
                              <span className="text-[8.5px] text-slate-400 font-semibold bg-slate-100 px-1 py-0.2 rounded">+{p.images.length - 1} Media Lainnya</span>
                            )}
                          </div>
                          <h4 className="text-xs font-black text-slate-800 mt-0.5 leading-snug">{p.name}</h4>
                          <p className="text-[11px] font-black text-[#006e2f] mt-0.5">Rp {p.price.toLocaleString('id-ID')}</p>
                        </div>
                      </div>

                      {/* Stock Adjust and removal segment */}
                      <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between border-t sm:border-0 pt-3 sm:pt-0">
                        
                        <div className="flex items-center gap-2">
                          <span className="text-[10.5px] font-bold text-slate-500">Est. Terjual:</span>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-1 px-2 rounded-xl border border-slate-150">
                            <button
                              type="button"
                              onClick={() => handleQuickStockAdjust(p.id, -1)}
                              className="text-xs font-black text-red-650 w-5 h-5 rounded hover:bg-slate-200 flex items-center justify-center transition-colors"
                            >
                              -
                            </button>
                            <span className="text-xs font-mono font-black text-slate-800 min-w-[20px] text-center">
                              {p.soldCount || 0}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStockAdjust(p.id, 1)}
                              className="text-xs font-black text-[#006e2f] w-5 h-5 rounded hover:bg-slate-200 flex items-center justify-center transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEditProduct(p)}
                            title="Edit Detail Produk"
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-850 rounded-xl transition-all shrink-0 active:scale-95 flex items-center justify-center border border-slate-200"
                            id={`edit-p-${p.id}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleDeleteProduct(p.id, e)}
                            title="Tarik Produk"
                            className="p-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl transition-all shrink-0 active:scale-95 border border-red-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

          </main>
        </div>
      </div>

    </div>
  );
}
