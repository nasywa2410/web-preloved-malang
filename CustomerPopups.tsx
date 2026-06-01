import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  CheckCircle,
  ShieldCheck,
  Award,
  Leaf,
  MapPin,
  Gift,
  Coins,
  ChevronRight,
  Heart,
  ShoppingCart,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import { Product } from '../data';

// -------------------------------------------------------------
// Component 1: Seller Info Popup Modal
// -------------------------------------------------------------
interface SellerPopupProps {
  seller: {
    name: string;
    location: string;
    verified: boolean;
    image: string;
    productId?: string;
  };
  products: Product[];
  onClose: () => void;
  onSelectProduct: (id: string) => void;
  onAddToCart: (id: string) => void;
}

export function SellerPopup({ seller, products, onClose, onSelectProduct, onAddToCart }: SellerPopupProps) {
  // Find other items from this merchant
  const otherItems = products.filter(p => p.seller.name === seller.name && p.id !== seller.productId).slice(0, 3);

  return (
    <div className="fixed inset-0 bg-[#071411]/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="seller-info-modal">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col relative animate-scale-up">
        
        {/* Banner Top Green Accent */}
        <div className="h-2.5 bg-gradient-to-r from-emerald-500 via-success-green to-teal-500"></div>

        {/* Close Button Header */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-600 border border-slate-100 active:scale-90"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content Wrapper */}
        <div className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[85vh]">
          
          {/* Main Seller Bio Profile */}
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <img
              src={seller.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"}
              alt={seller.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/25 shadow-md shrink-0 referrerPolicy='no-referrer'"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-extrabold text-slate-800 text-base tracking-tight leading-tight">{seller.name}</h3>
                {seller.verified && (
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                    <ShieldCheck className="w-3 h-3 text-emerald-750" />
                    Verified Mitra
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-3 text-slate-500 text-xs">
                <span className="flex items-center gap-1 text-[11px] font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  {seller.location}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  4.9 (Seller Rating)
                </span>
              </div>
            </div>
          </div>

          {/* Environmental Ethos Card */}
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-500/10 space-y-2.5">
            <div className="flex items-center gap-1.5">
              <Leaf className="w-4.5 h-4.5 text-[#006e2f]" />
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#006e2f]">Komitmen Keberlanjutan Toko</h4>
            </div>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              Kami memprioritaskan pasokan lokal dari petani organik mandiri, menggunakan kemasan kertas daur ulang tanpa perekat plastik kimia, serta mendanai penanaman 1 bibit pohon mangrove lewat 2% keuntungan penjualan Anda.
            </p>

            {/* Micro badges actions */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="bg-white/80 text-[10px] text-slate-600 px-2.5 py-1 font-bold rounded-lg border border-slate-100 flex items-center gap-1">
                🌲 CO2 Netral
              </span>
              <span className="bg-white/80 text-[10px] text-slate-600 px-2.5 py-1 font-bold rounded-lg border border-slate-100 flex items-center gap-1">
                📦 Kemasan Kertas Daur Ulang
              </span>
            </div>
          </div>

          {/* Store Statistics Block (No Tech-Larping, purely informational) */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Zero Plastik</p>
              <p className="text-sm font-black text-slate-700 mt-0.5">100%</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Hutan Mangrove</p>
              <p className="text-sm font-black text-emerald-800 mt-0.5">+142 Sap</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Pengiriman</p>
              <p className="text-sm font-black text-slate-700 mt-0.5">Eco-Carbon</p>
            </div>
          </div>

          {/* Other Seller Products Segment (Interconnected Store Experience) */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Produk Mitra Lainnya</h4>
            
            {otherItems.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">Tidak ada produk pendukung alternatif lainnya saat ini.</p>
            ) : (
              <div className="space-y-2">
                {otherItems.map(p => (
                  <div key={p.id} className="p-2.5 hover:bg-slate-50 border border-slate-100 hover:border-slate-250 rounded-2xl flex gap-3 transition-all items-center justify-between">
                    <button 
                      onClick={() => {
                        onSelectProduct(p.id);
                        onClose();
                      }}
                      className="flex gap-3 text-left items-center flex-1"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-11 h-11 object-cover rounded-lg shrink-0 border border-slate-150 referrerPolicy='no-referrer'"
                      />
                      <div className="overflow-hidden">
                        <p className="text-[11px] font-black text-slate-700 truncate">{p.name}</p>
                        <p className="text-[10px] font-bold text-[#006e2f] mt-0.5">Rp {p.price.toLocaleString('id-ID')}</p>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => onAddToCart(p.id)}
                      className="p-2 bg-[#e7f7f2] hover:bg-success-green hover:text-white text-[#006e2f] rounded-lg shrink-0 transition-colors"
                      title="Taruh dalam keranjang"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Secure Assurance Badge */}
          <div className="flex items-center gap-1.5 justify-center pt-2 text-[9px] font-bold tracking-tight text-slate-400 uppercase">
            <ShieldCheck className="w-4 h-4 text-emerald-800" />
            <span>Kemitraan Terbuka Terverifikasi Malang Preloved Eco-Gated Gateway</span>
          </div>

        </div>

        {/* Modal Bottom Close Block */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 rounded-xl text-xs font-extrabold text-slate-700 active:scale-95 transition-all"
          >
            Kembali ke Produk
          </button>
        </div>

      </div>
    </div>
  );
}


// -------------------------------------------------------------
// Component 2: Categories Detailed Popup Directory Modal
// -------------------------------------------------------------
interface CategoriesModalProps {
  onClose: () => void;
  onSelectCategory: (category: string) => void;
}

export function CategoriesModal({ onClose, onSelectCategory }: CategoriesModalProps) {
  const categoryMetadata = [
    {
      name: 'Wellness',
      ecoTitle: '100% Organik & Alami',
      desc: 'Produk kesehatan, sabun artisan botanical, dan pembersih higienis bebas paraben untuk menjaga keseimbangan imunitas Anda.',
      co2: '-1.2 Kg CO2e',
      icon: 'spa',
      bgImg: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Home',
      ecoTitle: 'Bahan Daur Ulang Estetik',
      desc: 'Pot tanaman ramah lingkungan, tempat penyimpanan hiasan serat kelapa, dan amenities estetis hunian hemat ruang bento.',
      co2: '-3.8 Kg CO2e',
      icon: 'potted_plant',
      bgImg: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Accessories',
      ecoTitle: 'Zero Waste Sekali Pakai',
      desc: 'Tas belanja anyaman organik, botol tumbler terisolasi vakum, dan aksesoris personal tahan lama penekan tumpukan TPA sampah.',
      co2: '-2.1 Kg CO2e',
      icon: 'shopping_bag',
      bgImg: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Smart Home',
      ecoTitle: 'Hemat Energi Pintar',
      desc: 'Penjernih udara kayu walnut premium, penyerap kelembaban sensor efisien, dan lampu pintar terintegrasi daya surya hijau.',
      co2: '-5.5 Kg CO2e',
      icon: 'nest_eco_thermostat',
      bgImg: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&q=80&w=400'
    }
  ];

  return (
    <div className="fixed inset-0 bg-[#071411]/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="categories-guide-modal">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col relative animate-scale-up">
        
        {/* Banner header titles */}
        <div className="p-6 md:p-8 bg-gradient-to-br from-[#0e221d] to-[#071411] text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-2 mb-2 text-success-green">
            <span className="material-symbols-outlined text-[20px]">widgets</span>
            <p className="text-[10px] font-black uppercase tracking-wider">Katalog Segmentasi Hijau</p>
          </div>
          <h3 className="text-xl font-black">Eksplorasi Detail Kategori</h3>
          <p className="text-[11px] text-emerald-300 mt-1 max-w-md">Kamus taksonomi berkelanjutan Malang Preloved. Pelajari dampak lingkungan dari tiap kelompok produk kami.</p>
        </div>

        {/* Directory Card List grids */}
        <div className="p-6 md:p-8 space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {categoryMetadata.map(c => (
              <button
                key={c.name}
                onClick={() => {
                  onSelectCategory(c.name);
                  onClose();
                }}
                className="group text-left p-4 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 rounded-2xl transition-all hover:shadow-md flex flex-col justify-between relative overflow-hidden"
              >
                {/* Visual Corner Eco CO2 reduction badge */}
                <div className="absolute top-4 right-4 bg-[#e7f7f2] group-hover:bg-[#006e2f] text-[#006e2f] group-hover:text-white px-2 py-0.5 rounded-lg text-[9px] font-black transition-all flex items-center gap-1 border border-[#9af7a8]/40">
                  <Leaf className="w-3 h-3" />
                  {c.co2}
                </div>

                {/* Body Details */}
                <div className="space-y-2 mt-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#006e2f] bg-white p-2 border border-slate-150 rounded-xl leading-none font-bold text-[18px]">
                      {c.icon}
                    </span>
                    <div>
                      <h4 className="text-xs font-black text-slate-800 tracking-tight">{c.name}</h4>
                      <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider leading-none mt-0.5">{c.ecoTitle}</p>
                    </div>
                  </div>
                  
                  <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed pt-1.5">
                    {c.desc}
                  </p>
                </div>

                {/* Active Action banner footer */}
                <div className="flex items-center gap-1 text-[10px] text-emerald-800 font-extrabold mt-4 group-hover:translate-x-1.5 transition-transform">
                  <span>Lihat Produk Sedia</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}

          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs">
          <p className="text-[10px] text-slate-400 font-medium">Klik pada salah satu kategori untuk menyortir etalase belanja secara instan.</p>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 rounded-xl text-xs font-extrabold text-slate-700 active:scale-95"
          >
            Tutup Portal
          </button>
        </div>

      </div>
    </div>
  );
}


// -------------------------------------------------------------
// Component 3: Sustainable Hub & Roadmap counter Dashboard Modal
// -------------------------------------------------------------
interface SustainableHubProps {
  onClose: () => void;
  onEnableEcoFilter: () => void;
}

export function SustainableHub({ onClose, onEnableEcoFilter }: SustainableHubProps) {
  const [personalOffset, setPersonalOffset] = useState<number>(() => {
    const saved = localStorage.getItem('evg_offset_score');
    return saved ? parseFloat(saved) : 4.2;
  });

  const handlePlantTree = () => {
    const next = parseFloat((personalOffset + 1.5).toFixed(1));
    setPersonalOffset(next);
    localStorage.setItem('evg_offset_score', next.toString());
  };

  return (
    <div className="fixed inset-0 bg-[#071411]/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="sustainable-hub-modal">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col relative animate-scale-up">
        
        {/* Banner with tree background vibe */}
        <div className="p-6 md:p-8 bg-gradient-to-br from-[#0e221d] via-[#122e28] to-[#071411] text-white text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="bg-success-green/20 text-success-green border border-success-green/30 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 mx-auto mb-3">
            <Leaf className="w-3.5 h-3.5 animate-bounce" />
            Verified Eco Carbon Dashboard
          </div>
          <h3 className="text-xl font-black text-white">Hub Keberlanjutan Malang Preloved</h3>
          <p className="text-[11px] text-emerald-300 mt-1">Kami mendesain ekosistem perdagangan hijau yang berdampak nyata!</p>
        </div>

        {/* Dynamic Offset Interactive Widget */}
        <div className="p-6 md:p-8 space-y-6">
          
          {/* Main Counter Indicator */}
          <div className="bg-[#e7f7f2] rounded-2xl p-5 border border-[#9af7a8]/40 space-y-3 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">Perkiraan Jejak Karbon Terkurang</p>
                <p className="text-3xl font-black text-[#006e2f] mt-1">{personalOffset} kg CO2</p>
              </div>
              <div className="bg-white p-2.5 rounded-full shadow-sm">
                <Award className="w-6 h-6 text-emerald-700" />
              </div>
            </div>
            
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
              Jejak karbon ini diestimasi berdasarkan total produk bersertifikasi rendah-karbon (Bahan Organik atau Daur Ulang) yang Anda pilih dalam daftar produk Malang Preloved.
            </p>

            <button
              onClick={handlePlantTree}
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-950 text-white rounded-xl text-[10.5px] font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow"
            >
              <Sparkles className="w-3.5 h-3.5 text-success-green" />
              Tanam Virtual Sapling (+1.5 kg CO2 Saved)
            </button>
          </div>

          {/* Malang Preloved Global Statistics */}
          <div className="space-y-3">
            <div className="flex items-center gap-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>Dampak Komunitas Malang Preloved global</span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 text-center">
              <div className="p-3 border border-slate-100 rounded-xl bg-slate-50">
                <p className="text-[9px] font-bold uppercase text-slate-400">Total Pohon Ditanam</p>
                <p className="text-base font-black text-slate-700 mt-0.5">7.284 Pohon</p>
              </div>
              <div className="p-3 border border-slate-100 rounded-xl bg-slate-50">
                <p className="text-[9px] font-bold uppercase text-slate-400">Plastik Dihindari</p>
                <p className="text-base font-black text-slate-700 mt-0.5">24.520 Unit</p>
              </div>
            </div>
          </div>

          {/* Core Green Action Trigger */}
          <button
            onClick={() => {
              onEnableEcoFilter();
              onClose();
            }}
            className="w-full py-3.5 px-4 bg-[#0e221d] hover:bg-black text-white rounded-xl text-xs font-extrabold tracking-wide flex justify-center items-center gap-2 shadow transition-colors"
          >
            <span>Tampilkan Hanya Produk Bersertifikat Hijau</span>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
          </button>

        </div>

        {/* Dynamic close footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 text-xs">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-250 hover:bg-slate-350 rounded-xl text-xs font-extrabold text-slate-700"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
}


// -------------------------------------------------------------
// Component 4: Interactive Gift Guide Recommendation Wizard Modal
// -------------------------------------------------------------
interface GiftGuideWizardProps {
  products: Product[];
  onClose: () => void;
  onSelectProduct: (id: string) => void;
  onAddToCart: (id: string) => void;
}

export function GiftGuideWizard({ products, onClose, onSelectProduct, onAddToCart }: GiftGuideWizardProps) {
  // Wizard quiz states
  const [targetType, setTargetType] = useState<string>('Kerabat/Teman');
  const [budgetRange, setBudgetRange] = useState<string>('All');
  const [interestFocus, setInterestFocus] = useState<string>('All');
  const [recommendations, setRecommendations] = useState<Product[]>([]);

  // Calculate recommendation results
  const computeRecommendations = () => {
    let result = [...products];

    // Filter budget
    if (budgetRange === 'under-300k') {
      result = result.filter(p => p.price < 300000);
    } else if (budgetRange === '300k-1m') {
      result = result.filter(p => p.price >= 300000 && p.price <= 1000000);
    } else if (budgetRange === 'over-1m') {
      result = result.filter(p => p.price > 1000000);
    }

    // Filter focus categories
    if (interestFocus === 'wellness') {
      result = result.filter(p => p.category.toLowerCase() === 'wellness');
    } else if (interestFocus === 'home') {
      result = result.filter(p => p.category.toLowerCase() === 'home' || p.category.toLowerCase() === 'smart home');
    } else if (interestFocus === 'accessories') {
      result = result.filter(p => p.category.toLowerCase() === 'accessories');
    }

    // Limit to 3 items
    setRecommendations(result.slice(0, 3));
  };

  // Re-run recommendation calculations whenever user selection shifts
  useEffect(() => {
    computeRecommendations();
  }, [targetType, budgetRange, interestFocus, products]);

  return (
    <div className="fixed inset-0 bg-[#071411]/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="gift-guide-wizard-modal">
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col relative animate-scale-up">
        
        {/* Banner with sparkling gifts */}
        <div className="p-6 md:p-8 bg-gradient-to-br from-[#0e221d] via-[#122e28] to-[#071411] text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 text-success-green mb-1.5">
            <Gift className="w-4.5 h-4.5 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-wider">Malang Preloved Green Gift Finder</span>
          </div>
          <h3 className="text-xl font-black text-white">Panduan Kado Ramah Lingkungan</h3>
          <p className="text-[11px] text-emerald-300 mt-0.5">Hadiahkan produk fungsional minim limbah demi masa depan yang lebih lestari bersama.</p>
        </div>

        {/* Wizard questionnaire */}
        <div className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[60vh]">
          
          {/* Question 1: Recipient role */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">1. Untuk Siapa Kado Istimewa Ini?</label>
            <div className="grid grid-cols-4 gap-2">
              {['Kerabat/Teman', 'Pasangan', 'Keluarga', 'Rekan Kerja'].map(roleVal => (
                <button
                  key={roleVal}
                  type="button"
                  onClick={() => setTargetType(roleVal)}
                  className={`py-2 px-1 text-[10px] sm:text-xs font-extrabold rounded-xl border transition-all ${targetType === roleVal ? 'bg-success-green text-[#002109] border-success-green shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                >
                  {roleVal}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2: Anggaran / Budget */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">2. Berapa Alokasi Anggaran Anda?</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Semua', value: 'All' },
                { label: '< Rp 300rb', value: 'under-300k' },
                { label: 'Rp 300rb-1jt', value: '300k-1m' },
                { label: '> Rp 1jt', value: 'over-1m' }
              ].map(b => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setBudgetRange(b.value)}
                  className={`py-2 px-1 text-[10px] sm:text-xs font-extrabold rounded-xl border transition-all ${budgetRange === b.value ? 'bg-success-green text-[#002109] border-success-green shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question 3: Eco Passion Interest */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">3. Apa Bidang Minat Terbesar Mereka?</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Semua Bidang', value: 'All' },
                { label: 'Kesehatan/Wellness', value: 'wellness' },
                { label: 'Dekor Alami/Home', value: 'home' },
                { label: 'Gaya Hidup/Aksesoris', value: 'accessories' }
              ].map(i => (
                <button
                  key={i.value}
                  type="button"
                  onClick={() => setInterestFocus(i.value)}
                  className={`py-2 px-1 text-[10.5px] font-extrabold rounded-xl border transition-all ${interestFocus === i.value ? 'bg-success-green text-[#002109] border-success-green shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                >
                  {i.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic recommendations display */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Rekomendasi Kado Terbaik ({recommendations.length})</h4>
              <span className="text-[10px] font-bold text-slate-400">Berdasarkan data filter Anda</span>
            </div>

            {recommendations.length === 0 ? (
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-150 text-center space-y-1.5">
                <p className="text-xs font-bold text-slate-400">Kombinasi filter terlalu spesifik.</p>
                <button
                  type="button"
                  onClick={() => { setBudgetRange('All'); setInterestFocus('All'); }}
                  className="text-[10.5px] text-emerald-800 font-extrabold hover:underline"
                >
                  Atur ulang budget &amp; minat
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {recommendations.map(p => (
                  <div key={p.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-150 flex flex-col justify-between hover:border-emerald-200 hover:shadow-sm transition-all text-center">
                    <div className="space-y-2">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-24 object-cover rounded-xl border border-slate-200 referrerPolicy='no-referrer'"
                      />
                      <div>
                        <p className="text-[10.5px] font-black text-slate-700 line-clamp-1 leading-tight">{p.name}</p>
                        <p className="text-[10px] font-extrabold text-[#006e2f] mt-1">Rp {p.price.toLocaleString('id-ID')}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-3">
                      <button
                        onClick={() => {
                          onSelectProduct(p.id);
                          onClose();
                        }}
                        className="w-full py-1.5 bg-white border border-slate-300 hover:border-emerald-800 text-slate-600 hover:text-emerald-800 text-[9px] font-bold rounded-lg transition-colors inline-block"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => onAddToCart(p.id)}
                        className="w-full py-1.5 bg-emerald-800 hover:bg-emerald-950 text-white text-[9px] font-black rounded-lg transition-colors flex items-center justify-center gap-1"
                      >
                        <ShoppingCart className="w-2.5 h-2.5" />
                        Keranjang
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Wizard Footer controls */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          <button
            onClick={() => {
              setTargetType('Kerabat/Teman');
              setBudgetRange('All');
              setInterestFocus('All');
            }}
            className="text-[10.5px] text-slate-500 hover:text-black font-extrabold hover:underline"
          >
            Mulai Ulang Seleksi
          </button>
          
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-350 rounded-xl text-xs font-extrabold text-slate-700"
          >
            Selesai &amp; Kembali
          </button>
        </div>

      </div>
    </div>
  );
}
