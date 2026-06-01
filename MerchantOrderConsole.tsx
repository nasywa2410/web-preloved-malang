import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle,
  Truck,
  CreditCard,
  QrCode,
  HandCoins,
  MapPin,
  Smartphone,
  Calendar,
  DollarSign,
  User,
  ExternalLink,
  MessageSquare,
  AlertTriangle,
  Award,
  Sparkles,
  Info,
  Clock,
  ThumbsUp
} from 'lucide-react';
import { Order } from '../data';

interface MerchantOrderConsoleProps {
  order: Order;
  onClose: () => void;
  onUpdateStatus: (orderId: string, nextStatus: 'Pending' | 'Diproses' | 'Dikirim' | 'Selesai' | 'Dibatalkan', message: string) => void;
}

export default function MerchantOrderConsole({ order, onClose, onUpdateStatus }: MerchantOrderConsoleProps) {
  const [internalLog, setInternalLog] = useState<string[]>([]);
  const [processingTime, setProcessingTime] = useState<string>('');

  const addLog = (msg: string) => {
    setInternalLog(prev => [`[${new Date().toLocaleTimeString('id-ID')}] ${msg}`, ...prev]);
  };

  const getPaymentBadge = (method?: 'bank_transfer' | 'qris' | 'cod', bankName?: string) => {
    switch (method) {
      case 'bank_transfer':
        return (
          <span className="bg-blue-100 text-blue-800 text-[10px] font-black px-2.5 py-1 rounded-lg flex items-center gap-1 border border-blue-250">
            <CreditCard className="w-3.5 h-3.5" />
            Transfer VA {bankName || 'BCA'}
          </span>
        );
      case 'qris':
        return (
          <span className="bg-red-150 text-rose-800 text-[10px] font-black px-2.5 py-1 rounded-lg flex items-center gap-1 border border-rose-200">
            <QrCode className="w-3.5 h-3.5" />
            QRIS Instan Otomatis
          </span>
        );
      case 'cod':
        return (
          <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2.5 py-1 rounded-lg flex items-center gap-1 border border-amber-250">
            <HandCoins className="w-3.5 h-3.5" />
            COD (Bayar Tunai di Tempat)
          </span>
        );
      default:
        return (
          <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5" />
            Mandiri Virtual Account
          </span>
        );
    }
  };

  const currentStatusLabel = (status: string) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="bg-rose-100 text-rose-800 text-xs font-black px-3 py-1.5 rounded-full border border-rose-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 animate-spin text-rose-700" />
            Menunggu Verifikasi Pembayaran
          </span>
        );
      case 'Diproses':
        return (
          <span className="bg-blue-100 text-blue-800 text-xs font-black px-3 py-1.5 rounded-full border border-blue-250 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-700" />
            Lunas / Diproses (Siap Kemas)
          </span>
        );
      case 'Dikirim':
        return (
          <span className="bg-sky-150 text-sky-800 text-xs font-black px-3 py-1.5 rounded-full border border-sky-350 flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 animate-bounce text-sky-700" />
            Dalam Pengantaran Motor EV
          </span>
        );
      case 'Selesai':
        return (
          <span className="bg-emerald-150 text-emerald-800 text-xs font-black px-3 py-1.5 rounded-full border border-emerald-300 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-800" />
            Selesai &amp; Dana Diterima
          </span>
        );
      case 'Dibatalkan':
        return (
          <span className="bg-slate-150 text-slate-650 text-xs font-black px-3 py-1.5 rounded-full border border-slate-200 flex items-center gap-1">
            <X className="w-3.5 h-3.5" />
            Transaksi Dibatalkan
          </span>
        );
      default:
        return <span className="bg-slate-100 text-slate-600 px-3 py-1.5 text-xs font-bold rounded-full">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-[#071411]/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="merchant-order-panel">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-emerald-950/10 flex flex-col relative animate-scale-up">
        
        {/* Top Gradient Header Branding */}
        <div className="p-6 md:p-8 bg-gradient-to-br from-[#0e221d] via-[#122e28] to-[#071411] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white border border-white/10 active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-success-green">
              <ShieldCheck className="w-4.5 h-4.5" />
              <p className="text-[10px] font-black uppercase tracking-wider">Layanan Penilai Keuangan &amp; Logistik Terintegrasi</p>
            </div>
            <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
              <span>Konsol Eksekusi Pesanan: {order.id}</span>
            </h3>
            <p className="text-[11px] text-emerald-300">Hub validasi Merchant. Perbarui status logistik kurir motor listrik secara terarah.</p>
          </div>

          <div className="shrink-0">
            {currentStatusLabel(order.status)}
          </div>
        </div>

        {/* Content Body Grid */}
        <div className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[60vh] text-left">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Column A: Product list Detail and Payment Status */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Item dalam Transaksi</p>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl flex gap-3.5 items-center">
                  <img
                    src={order.productImage}
                    alt={order.productName}
                    className="w-14 h-14 object-cover rounded-xl border border-slate-200 shrink-0 referrerPolicy='no-referrer'"
                  />
                  <div className="overflow-hidden">
                    <p className="text-xs font-black text-slate-800 truncate">{order.productName}</p>
                    <p className="text-[10.5px] font-semibold text-slate-400 mt-0.5">ID Transaksi: {order.transactionId}</p>
                    <p className="text-xs font-black text-[#006e2f] mt-1.5">Rp {order.price.toLocaleString('id-ID')}</p>
                  </div>
                </div>
              </div>

              {/* Secure Payment detail validation */}
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-500/10 space-y-3.5">
                <div className="flex justify-between items-center border-b border-emerald-950/5 pb-2">
                  <p className="text-[10px] font-black uppercase text-[#006e2f] tracking-wide">Metode Pembayaran Pilihan</p>
                  {getPaymentBadge(order.paymentMethod, order.bankName)}
                </div>

                {/* Validation Info Box according to custom method chosen */}
                {order.paymentMethod === 'bank_transfer' && (
                  <div className="space-y-1 text-xs text-slate-650 font-medium">
                    <p className="text-[11px] leading-relaxed">
                      Sistem terdaftar sebagai <span className="font-bold text-slate-800">Virtual Account {order.bankName || 'BCA'}</span>. Pengirim wajib mentransfer total <span className="font-extrabold text-[#006e2f]">Rp {order.price.toLocaleString('id-ID')}</span>.
                    </p>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-150 text-[10.5px] font-mono mt-2 text-slate-500 leading-tight">
                      ✓ No. VA: {order.bankName === 'BCA' ? '8093 0214 7710 400' : '122 00 2407710 32'}<br/>
                      ✓ Status Bayar: {order.status === 'Pending' ? '❌ Belum Terdeteksi' : '✅ Lunas Otomatis'}
                    </div>
                  </div>
                )}

                {order.paymentMethod === 'qris' && (
                  <div className="space-y-1 text-xs text-slate-650 font-medium">
                    <p className="text-[11px] leading-relaxed">
                      Pembeli melunasi via <span className="font-bold text-slate-800">QRIS Instan Nasional</span>. Gateway pembayaran kami memverifikasi langsung tanpa konfirmasi cetak kertas manual.
                    </p>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-150 text-[10.5px] font-mono mt-2 text-slate-500 leading-tight">
                      ✓ QRIS National Gateway • Terenkripsi SSL<br/>
                      ✓ Status API Link: {order.status === 'Pending' ? '❌ Menunggu Scan / Dana Masuk' : '✅ Transaksi Lunas Terverifikasi'}
                    </div>
                  </div>
                )}

                {order.paymentMethod === 'cod' && (
                  <div className="space-y-1 text-xs text-slate-650 font-medium col-span-2">
                    <p className="text-[11px] leading-relaxed">
                      Metode pembayaran <span className="font-black text-amber-700">COD (Tunai di Tempat)</span>. Pembeli memegang uang kas pas sebesar <span className="font-extrabold text-[#006e2f]">Rp {order.price.toLocaleString('id-ID')}</span>.
                    </p>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-150 text-[10.5px] font-semibold mt-2 text-amber-900 bg-amber-50 leading-relaxed">
                      ⚠ PENTING: Kurir listrik wajib memverifikasi uang pas di tempat tujuan sebelum melepaskan kemasan segel barang produk.
                    </div>
                  </div>
                )}

                {!order.paymentMethod && (
                  <p className="text-[11.5px] text-slate-500">
                    Metode pembayaran warisan (Legacy). Terverifikasi melalui slip bank manual terdahulu.
                  </p>
                )}
              </div>
            </div>

            {/* Column B: Shipment destination detail */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Detail Tujuan Pengantaran</p>
                
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-3">
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase leading-none font-bold">Penerima Paket</p>
                      <p className="font-extrabold text-slate-800 mt-1">{order.recipientName || 'Romy Satriawan'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Smartphone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase leading-none font-bold">Kontak Handphone</p>
                      <p className="font-bold text-slate-700 font-mono mt-1">{order.recipientPhone || '081234567890'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#006e2f] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase leading-none font-bold">Alamat Pengiriman</p>
                      <p className="font-medium text-slate-650 mt-1 leading-snug">
                        {order.shippingAddress || 'Jl. Ijen No. 12, Klojen, Malang, 65119'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-2 border-t border-slate-200">
                    <Truck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase leading-none font-bold">Pilihan Jasa Kurir</p>
                      <p className="font-black text-slate-800 mt-1 text-[11px]">
                        {order.courier || 'Eco Express Delivery (Dibuat Netral CO2)'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes or warning segment */}
              <div className="p-3.5 bg-yellow-50 rounded-xl border border-yellow-200 flex gap-2 text-[10.5px] font-semibold text-yellow-905 items-start">
                <AlertTriangle className="w-4.5 h-4.5 text-yellow-600 shrink-0 mt-0.5" />
                <p className="leading-snug">
                  Pembelian ini mendukung program konservasi penanaman mangrove lokal. Status order wajib dilaporkan secara jujur demi pencatatan karbon bersih.
                </p>
              </div>
            </div>

          </div>

          {/* INTERNAL WORKFLOW LOGS CONSOLE */}
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Histori Riwayat Log Pemrosesan</p>
            <div className="bg-slate-900 text-slate-200 p-3 rounded-2xl font-mono text-[9.5px] h-24 overflow-y-auto leading-relaxed space-y-1">
              <p className="text-[#9af7a8] font-bold">[SYSTEM] Konsol logs pemrosesan pesanan {order.id} siap digunakan.</p>
              <p className="text-slate-405">[SYSTEM] Pembayaran tervalidasi via {order.paymentMethod || 'manual VA'}.</p>
              {internalLog.map((log, i) => (
                <p key={i} className="text-[#a5f3fc]">{log}</p>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Bottom Administrative Action Controller */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-2.5 items-center justify-between">
          
          {/* Cancel/Void Buttons (Only available before shipped) */}
          <div className="flex gap-2">
            {(order.status === 'Pending' || order.status === 'Diproses') && (
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(order.id, 'Dibatalkan', "Batalkan transaksi pembeli ini.");
                  addLog("Mengganti status order menjadi Dibatalkan atas instruksi admin.");
                }}
                className="px-3.5 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition-colors active:scale-95"
              >
                Batalkan Pesanan
              </button>
            )}
          </div>

          <div className="flex gap-2 ml-auto">
            {/* ACTION STEP 1: APPROVE PENDING VA/QRIS */}
            {order.status === 'Pending' && (
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(order.id, 'Diproses', "Pembayaran terverifikasi lunas. Memperbarui status ke 'Diproses'.");
                  addLog("Menyetujui dana masuk VA/QRIS. Status pindah ke 'Diproses' (siap dikemas).");
                }}
                className="px-4.5 py-2.5 bg-[#0e221d] hover:bg-black text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 shadow"
              >
                <ThumbsUp className="w-4 h-4 text-success-green" />
                <span>Setujui Pembayaran &amp; Proses</span>
              </button>
            )}

            {/* ACTION STEP 2: PACK AND DISPATCH COURIER */}
            {order.status === 'Diproses' && (
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(order.id, 'Dikirim', "Produk dikemas ramah lingkungan & diserahkan ke armada listrik.");
                  addLog("Status pesanan diperbarui menjadi 'Dikirim'. Kurir motor listrik dalam perjalanan.");
                }}
                className="px-4.5 py-2.5 bg-sky-800 hover:bg-sky-950 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 shadow"
              >
                <Truck className="w-4 h-4 text-sky-300" />
                <span>Kirim via Armada Motor EV</span>
              </button>
            )}

            {/* ACTION STEP 3: CONFLICT COMPLETE */}
            {order.status === 'Dikirim' && (
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(order.id, 'Selesai', "Pesanan diterima pembeli dengan baik. Dana dicarikan ke dompet.");
                  addLog("Pesanan ditandai 'Selesai'. Hasil pendapatan dialokasikan ke rekening penjual.");
                }}
                className="px-4.5 py-2.5 bg-emerald-800 hover:bg-emerald-950 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 shadow"
              >
                <CheckCircle className="w-4 h-4 text-emerald-300" />
                <span>Konfirmasi Barang Sampai</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 rounded-xl text-xs font-extrabold text-slate-700 transition-colors"
            >
              Kembali
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
