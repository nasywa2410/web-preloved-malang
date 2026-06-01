import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Truck,
  CreditCard,
  QrCode,
  HandCoins,
  Check,
  Copy,
  Info,
  Clock,
  Sparkles,
  HelpCircle,
  Smartphone,
  Leaf
} from 'lucide-react';

interface CheckoutPaymentFlowProps {
  cartSummary: {
    itemCount: number;
    subtotal: number;
    itemPrices: Array<{ name: string; qty: number; total: number }>;
  };
  recipientName: string;
  setRecipientName: (val: string) => void;
  recipientPhone: string;
  setRecipientPhone: (val: string) => void;
  shippingAddress: string;
  setShippingAddress: (val: string) => void;
  selectedCourier: string;
  setSelectedCourier: (val: string) => void;
  selectedPaymentMethod: 'bank_transfer' | 'qris' | 'cod';
  setSelectedPaymentMethod: (val: 'bank_transfer' | 'qris' | 'cod') => void;
  selectedBank: string;
  setSelectedBank: (val: string) => void;
  paymentTimer: number;
  setPaymentTimer: (val: number) => void;
  onCancel: () => void;
  onConfirmSuccess: () => void;
}

export default function CheckoutPaymentFlow({
  cartSummary,
  recipientName,
  setRecipientName,
  recipientPhone,
  setRecipientPhone,
  shippingAddress,
  setShippingAddress,
  selectedCourier,
  setSelectedCourier,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  selectedBank,
  setSelectedBank,
  paymentTimer,
  setPaymentTimer,
  onCancel,
  onConfirmSuccess
}: CheckoutPaymentFlowProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [simulatedSuccess, setSimulatedSuccess] = useState<boolean>(false);
  const [paymentStep, setPaymentStep] = useState<'details' | 'verification'>('details');

  // Multi-option data
  const banks = [
    { code: 'BCA', name: 'PT Bank Central Asia Tbk', norek: '8093 0214 7710 400', holder: 'MALANG PRELOVED' },
    { code: 'MANDIRI', name: 'PT Bank Mandiri (Persero) Tbk', norek: '122 00 2407710 32', holder: 'MALANG PRELOVED' },
    { code: 'BRI', name: 'PT Bank Rakyat Indonesia', norek: '0341 01 0240771 508', holder: 'MALANG PRELOVED' },
    { code: 'BNI', name: 'PT Bank Negara Indonesia Tbk', norek: '0982 4077 10', holder: 'MALANG PRELOVED' }
  ];

  const currentBankData = banks.find(b => b.code === selectedBank) || banks[0];

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyValue = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentTotal = cartSummary.subtotal;

  const handleSimulatePaymentDone = () => {
    setSimulatedSuccess(true);
    setTimeout(() => {
      onConfirmSuccess();
    }, 1500);
  };

  return (
    <div className="flex-grow flex flex-col lg:flex-row gap-8 animate-fade-in" id="checkout-container">
      
      {/* Left Pane - Forms, shipping, payment picker */}
      <div className="flex-grow space-y-6">
        
        {/* Back header navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors flex items-center justify-center border border-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-black text-slate-805 tracking-tight leading-none">Pembayaran Transaksi Aman</h2>
            <p className="text-[11px] text-slate-500 mt-1">Isi rincian pengiriman & pilih opsi gerbang pembayaran hijau Anda.</p>
          </div>
        </div>

        {/* Phase 1: Shipping and Recipient Address Info */}
        <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="bg-emerald-50 text-emerald-800 p-2 rounded-xl border border-emerald-100">
              <MapPin className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-850 uppercase tracking-wider leading-none">1. Informasi Penerima & Tujuan</h3>
              <p className="text-[10px] text-slate-400 mt-1">Gunakan alamat yang valid untuk armada motor listrik kami.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Nama Lengkap Penerima</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-800"
                placeholder="Romy Satriawan"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">No. Telepon Aktif</label>
              <input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                className="w-full text-xs font-mono font-bold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-800"
                placeholder="0812xxxxxxxx"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Alamat Lengkap Pengiriman</label>
            <textarea
              rows={2}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-800"
              placeholder="Sebutkan jalan, nomor rumah, RT/RW, kecamatan, kota dan kode pos"
            ></textarea>
          </div>

          {/* Delivery Courier picker */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Opsi Kurir Ramah Lingkungan</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { name: 'Eco Express (Neutral Carbon)', val: 'Eco Express Delivery (Dibuat Netral CO2)', est: '1-3 Hari', price: 'Gratis' },
                { name: 'Same-Day EV Motor', val: 'EV Motorcycle Instant Delivery', est: 'Hari Ini', price: 'Rp 15.000 Extra' },
                { name: 'Recycled Ocean Freight', val: 'Sustainable Cargo Cargo-Recycle', est: '4-7 Hari', price: 'Gratis' }
              ].map(c => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedCourier(c.val)}
                  className={`p-3 text-left rounded-2xl border transition-all flex flex-col justify-between ${selectedCourier === c.val ? 'bg-emerald-50 border-emerald-300 shadow-sm' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                >
                  <p className="text-[11px] font-extrabold text-slate-800 leading-tight">{c.name}</p>
                  <div className="flex justify-between items-center w-full mt-3">
                    <span className="text-[9px] font-bold text-slate-400">{c.est}</span>
                    <span className="bg-white px-2 py-0.5 rounded-md text-[9px] font-black text-[#006e2f] border border-[#9af7a8]/40">{c.price}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Phase 2: Select Payment Method Gated System */}
        <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="bg-emerald-50 text-emerald-800 p-2 rounded-xl border border-emerald-100">
              <CreditCard className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-850 uppercase tracking-wider leading-none">2. Metode Pembayaran Terverifikasi</h3>
              <p className="text-[10px] text-slate-400 mt-1">Semua pilihan dilindungi oleh garansi enkripsi Malang Preloved.</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {/* Bank Transfer Tab */}
            <button
              type="button"
              onClick={() => {
                setSelectedPaymentMethod('bank_transfer');
                setPaymentTimer(300); // refresh timer
              }}
              className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 text-center text-xs font-extrabold ${selectedPaymentMethod === 'bank_transfer' ? 'bg-[#e7f7f2] border-emerald-500 text-emerald-900 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
              id="pay-tab-bank"
            >
              <CreditCard className="w-5 h-5 text-emerald-800" />
              <span>Transfer Bank</span>
            </button>

            {/* QRIS Tab */}
            <button
              type="button"
              onClick={() => {
                setSelectedPaymentMethod('qris');
                setPaymentTimer(300); // refresh timer
              }}
              className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 text-center text-xs font-extrabold ${selectedPaymentMethod === 'qris' ? 'bg-[#e7f7f2] border-emerald-500 text-emerald-900 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
              id="pay-tab-qris"
            >
              <QrCode className="w-5 h-5 text-emerald-800" />
              <span>QRIS Instan</span>
            </button>

            {/* COD Tab */}
            <button
              type="button"
              onClick={() => {
                setSelectedPaymentMethod('cod');
              }}
              className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 text-center text-xs font-extrabold ${selectedPaymentMethod === 'cod' ? 'bg-[#e7f7f2] border-emerald-500 text-emerald-900 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
              id="pay-tab-cod"
            >
              <HandCoins className="w-5 h-5 text-emerald-800" />
              <span>Bayar COD</span>
            </button>
          </div>

          {/* DYNAMIC CARD DETAIL ACCORDING TO PAY OPTION */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mt-4 space-y-4">
            
            {/* OPSI: TRANSFER BANK */}
            {selectedPaymentMethod === 'bank_transfer' && (
              <div className="space-y-4 animate-fade-in" id="pay-detail-bank">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-black uppercase text-slate-500">Pilih Virtual Account Bank</p>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600">
                    <Clock className="w-3.5 h-3.5 fill-amber-100 text-amber-600" />
                    <span>Batas Bayar: {formatTimer(paymentTimer)}</span>
                  </div>
                </div>

                {/* Bank Badges list */}
                <div className="grid grid-cols-4 gap-2">
                  {banks.map(b => (
                    <button
                      key={b.code}
                      onClick={() => setSelectedBank(b.code)}
                      className={`py-2 px-1 text-center font-black rounded-lg border text-[11px] transition-all ${selectedBank === b.code ? 'bg-[#0e221d] text-white border-black' : 'bg-white text-slate-600 border-slate-150 hover:bg-slate-100'}`}
                    >
                      {b.code}
                    </button>
                  ))}
                </div>

                {/* Active bank details card */}
                <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-3.5 relative overflow-hidden">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">{currentBankData.name}</p>
                      <p className="text-sm font-black text-[#002109] mt-1">Nomor Rekening Virtual:</p>
                    </div>
                    <span className="bg-emerald-150 text-emerald-800 text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">
                      {currentBankData.code}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <p className="text-base font-black font-semibold text-slate-800 tracking-wider">
                      {currentBankData.norek}
                    </p>
                    <button
                      onClick={() => handleCopyValue(currentBankData.norek)}
                      className="p-1 px-2.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold flex items-center gap-1 text-slate-600 hover:text-black active:scale-95 transition-all"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#006e2f]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <p className="text-slate-400">Atas Nama Rekening</p>
                      <p className="font-extrabold text-[#002109] mt-0.5">{currentBankData.holder}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Jumlah Harus Dibayar</p>
                      <p className="font-black text-emerald-800 mt-0.5">Rp {currentTotal.toLocaleString('id-ID')}</p>
                    </div>
                  </div>

                  {/* Payment Guide bullet list */}
                  <div className="text-[10px] text-slate-500 pt-3 border-t border-slate-100 leading-relaxed space-y-1">
                    <p>1. Transfer tepat sesuai total tagihan hingga angka terakhir.</p>
                    <p>2. Transmisi verifikasi akan memantau mutasi secara otomatis tanpa slip kertas.</p>
                  </div>
                </div>
              </div>
            )}

            {/* OPSI: QRIS INSTAN */}
            {selectedPaymentMethod === 'qris' && (
              <div className="space-y-4 animate-fade-in text-center flex flex-col items-center" id="pay-detail-qris">
                <div className="flex justify-between items-center w-full">
                  <p className="text-[10px] font-black uppercase text-slate-500 text-left">Pindai Kode QRIS</p>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600">
                    <Clock className="w-3.5 h-3.5 fill-amber-100 text-amber-600" />
                    <span>Masa Berlaku: {formatTimer(paymentTimer)}</span>
                  </div>
                </div>

                {/* Simulated high-fidelity QR Code block containing visual boxes */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center max-w-[210px] relative overflow-hidden group">
                  {/* Top Branding banner */}
                  <div className="flex items-center justify-between w-full border-b border-rose-500 pb-1.5 mb-3">
                    <span className="text-[10px] font-black text-red-650 tracking-wider">QRIS</span>
                    <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest text-[#0e221d]">NATIONAL</span>
                  </div>

                  {/* The Code Grid Box mockup layout */}
                  <div className="w-32 h-32 bg-slate-100 relative rounded-lg overflow-hidden border border-slate-200 flex items-center justify-center">
                    {/* Fake structural QR corner squares */}
                    <div className="absolute top-1 left-1 w-6 h-6 border-4 border-slate-900 bg-white flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-slate-900"></div>
                    </div>
                    <div className="absolute top-1 right-1 w-6 h-6 border-4 border-slate-900 bg-white flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-slate-900"></div>
                    </div>
                    <div className="absolute bottom-1 left-1 w-6 h-6 border-4 border-slate-900 bg-white flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-slate-900"></div>
                    </div>
                    {/* Fake micro dots pattern */}
                    <div className="grid grid-cols-6 gap-2 w-20 h-20 opacity-80">
                      {Array.from({ length: 36 }).map((_, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-xs ${i % 3 === 0 || i % 4 === 1 ? 'bg-slate-900' : 'bg-transparent'}`}></div>
                      ))}
                    </div>
                    {/* Center small logo */}
                    <div className="absolute bg-[#e7f7f2] p-1 border-2 border-slate-400 rounded-md">
                      <Leaf className="w-3 h-3 text-[#006e2f] fill-[#006e2f]" />
                    </div>
                  </div>

                  {/* Bottom total label */}
                  <div className="pt-2 text-[11px] font-black tracking-tight text-slate-800 mt-2 hover:scale-105 transition-transform">
                    Rp {currentTotal.toLocaleString('id-ID')}
                  </div>

                  {/* Trust overlay line */}
                  <div className="text-[8px] font-bold text-slate-400 mt-1 uppercase tracking-wider">Scan Via E-Wallet &amp; M-Banking</div>
                </div>

                {/* E-wallet brand icons integration list */}
                <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-slate-400 font-bold">
                  <span>Gopay</span>
                  <span>OVO</span>
                  <span>Dana</span>
                  <span>ShopeePay</span>
                  <span>LinkAja</span>
                  <span>BCA Mobile</span>
                </div>

                <div className="bg-emerald-50 text-[10.5px] border border-emerald-500/10 p-3 rounded-xl max-w-md text-left text-slate-600 font-medium">
                  Informasi: Pindai gambar pembayaran di atas memakai aplikasi e-wallet pilihan Anda. Keamanan enkripsi kami akan mendeteksi penyelesaian secara instan.
                </div>
              </div>
            )}

            {/* OPSI: CASH ON DELIVERY (COD) */}
            {selectedPaymentMethod === 'cod' && (
              <div className="space-y-4 animate-fade-in" id="pay-detail-cod">
                <div className="flex items-center gap-2 text-[#006e2f] border-b border-slate-200 pb-2">
                  <HandCoins className="w-4.5 h-4.5" />
                  <span className="text-xs font-black uppercase tracking-wider">Metode Tunai di Tempat (COD)</span>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-4">
                  {/* Warnings & Promises */}
                  <div className="flex items-start gap-2.5">
                    <Info className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="text-[11px] font-black text-slate-800">Syarat &amp; Kebijakan Pengiriman COD:</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">
                        Pastikan untuk menyediakan pembayaran dengan jumlah dana pas sebesar <span className="text-emerald-800 font-black">Rp {currentTotal.toLocaleString('id-ID')}</span> saat kurir internal listrik kami sampai di alamat tujuan.
                      </p>
                    </div>
                  </div>

                  {/* Eco delivery card details */}
                  <div className="p-3 bg-emerald-50/55 rounded-lg border border-emerald-100 flex items-center justify-between text-[11px]">
                    <div className="space-y-1">
                      <p className="font-extrabold text-emerald-950">📦 Pengiriman Zero Waste Pack</p>
                      <p className="text-emerald-800 font-medium leading-none">Armada motor listrik & kemasan tas serat rami daur ulang.</p>
                    </div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hidden sm:inline">CO2-FREE</span>
                  </div>

                  {/* Safety note */}
                  <p className="text-[10px] text-slate-400 italic">
                    Catatan Keamanan: Demi menjaga keaslian kurir, Anda akan mendapatkan kode token pengaman di halaman Pesanan Saya setelah transaksi disetujui.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Right Pane - Strict detailed checkout receipt */}
      <aside className="w-full lg:w-[380px] shrink-0">
        <div className="bg-[#e7f7f2]/50 p-6 rounded-3xl border border-outline-variant/20 sticky top-24 smooth-shadow space-y-6">
          <div className="border-b border-outline-variant/30 pb-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-primary mb-1">
              Rincian Pembayaran
            </h2>
            <p className="text-[10px] text-slate-400 leading-none">Evaluasi transaksi sebelum persetujuan.</p>
          </div>

          <div className="space-y-4">
            {/* Direct catalog items in checkout summary */}
            <div className="space-y-2">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Item Pembelian Anda</p>
              <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                {cartSummary.itemPrices.map((item, id) => (
                  <div key={id} className="flex justify-between items-center text-xs text-slate-700 font-medium">
                    <span className="truncate">{item.name} <span className="text-slate-400 font-mono text-[11px]">({item.qty}x)</span></span>
                    <span className="font-bold text-slate-900 whitespace-nowrap">Rp {item.total.toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Address Context summary */}
            <div className="space-y-1 text-left text-xs bg-white rounded-xl p-3 border border-slate-150">
              <p className="text-[9px] font-black text-slate-400 uppercase">Kirim Ke Alamat:</p>
              <p className="font-extrabold text-slate-800 truncate">{recipientName}</p>
              <p className="text-[10px] text-slate-500 font-medium">{recipientPhone}</p>
              <p className="text-[10px] text-slate-400 truncate mt-1">{shippingAddress}</p>
              <p className="text-[9px] text-emerald-800 font-black flex items-center gap-1 mt-1 uppercase">
                <Truck className="w-3 h-3 text-emerald-800" />
                <span>{selectedCourier.substring(0, 30)}...</span>
              </p>
            </div>

            <hr className="border-slate-200" />

            {/* Total summaries */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-500">
                <span>Subtotal ({cartSummary.itemCount} Barang)</span>
                <span>Rp {cartSummary.subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Ongko Kirim ({selectedCourier.includes('Same-Day') ? 'S-Day' : 'Eco'})</span>
                <span>{selectedCourier.includes('Same-Day') ? 'Rp 15.000' : 'Gratis'}</span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Biaya Admin Gateway</span>
                <span>Gratis Proteksi</span>
              </div>
            </div>

            {/* Total Pay Box */}
            <div className="bg-[#0e221d] text-white p-4 rounded-2xl flex justify-between items-end">
              <div>
                <span className="text-[10px] font-bold text-emerald-300 uppercase leading-none block">Total Pembayaran</span>
                <span className="text-xs text-slate-300 font-semibold mt-1 inline-block">Metode: {selectedPaymentMethod === 'bank_transfer' ? `Bank (${selectedBank})` : selectedPaymentMethod === 'qris' ? 'QRIS Nasional' : 'COD (Tunai)'}</span>
              </div>
              <span className="text-base font-black text-white">
                Rp {(selectedCourier.includes('Same-Day') ? currentTotal + 15000 : currentTotal).toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* SIMULATE & CONFIRM BTN INTERFACES */}
          <div className="space-y-2">
            
            {/* Interactive check simulator for simulation triggers */}
            {(selectedPaymentMethod === 'bank_transfer' || selectedPaymentMethod === 'qris') && (
              <button
                type="button"
                onClick={handleSimulatePaymentDone}
                disabled={simulatedSuccess}
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-[10.5px] font-black transition-all flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-white animate-spin" />
                <span>Simulasikan Status Bayar Sukses</span>
              </button>
            )}

            {/* Final completion step */}
            <button
              onClick={() => {
                if (!recipientName.trim()) {
                  alert("Tolong isi rincian nama penerima terlebih dahulu.");
                  return;
                }
                setSimulatedSuccess(true);
                setTimeout(() => {
                  onConfirmSuccess();
                }, 1000);
              }}
              disabled={simulatedSuccess}
              className={`w-full py-4 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow active:scale-95 ${simulatedSuccess ? 'bg-emerald-900 border-emerald-950 text-white' : 'bg-emerald-800 hover:bg-emerald-950 text-white'}`}
            >
              {simulatedSuccess ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-white animate-pulse" />
                  <span>Verifikasi Sukses...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Konfirmasi &amp; Selesaikan</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-[10.5px] font-extrabold transition-colors flex justify-center items-center"
            >
              Kembali ke Keranjang
            </button>
          </div>

          <div className="flex items-center gap-1.5 justify-center text-[9px] text-slate-400 font-extrabold uppercase mt-4">
            <ShieldCheck className="w-4 h-4 text-[#006e2f]" />
            <span>Malang Preloved SSL 256-bit Secure Gated Payments</span>
          </div>

        </div>
      </aside>

    </div>
  );
}
