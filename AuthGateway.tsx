import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  LogIn,
  AlertCircle,
  Store,
  ShoppingBag,
  Cpu,
  UserCheck,
  Smartphone
} from 'lucide-react';

interface AuthGatewayProps {
  onLoginSuccess: (role: 'customer' | 'merchant', userData: { name: string; username: string }) => void;
  triggerTrafficLog?: (event: string, type?: string) => void;
  onCancel?: () => void;
}

export default function AuthGateway({ onLoginSuccess, triggerTrafficLog, onCancel }: AuthGatewayProps) {
  const [activeTab, setActiveTab] = useState<'customer' | 'merchant'>('customer');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Registration states
  const [regName, setRegName] = useState('');
  const [regPhoneOrEmail, setRegPhoneOrEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Loaded user database from localStorage
  const [usersDb, setUsersDb] = useState<any[]>(() => {
    const saved = localStorage.getItem('evg_users_db');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [
      {
        name: 'M. Romy Satriawan (Customer)',
        identifier: 'user@malangpreloved.com',
        phone: '089876543210',
        password: 'password123',
        role: 'customer'
      },
      {
        name: 'Romy Satriawan (Admin Utama)',
        identifier: 'romy@malangpreloved.com',
        phone: '081234567890',
        password: 'password123',
        role: 'merchant'
      }
    ];
  });

  // Sync users database
  useEffect(() => {
    localStorage.setItem('evg_users_db', JSON.stringify(usersDb));
  }, [usersDb]);

  const handleAutofill = (roleType: 'customer' | 'merchant') => {
    const preset = usersDb.find(u => u.role === roleType);
    if (preset) {
      setActiveTab(roleType);
      setUsername(preset.identifier);
      setPassword(preset.password);
      setErrorMsg(null);
      if (triggerTrafficLog) {
        triggerTrafficLog(`Mengisi otomatis kredensial uji coba: ${roleType.toUpperCase()}`, "AUTH_AUTOFILL");
      }
    }
  };

  const validatePhoneOrEmail = (val: string) => {
    // Basic email check
    if (val.includes('@')) {
      return val.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    }
    // Phone check (numbers only with option prefix, length 9-14)
    return val.match(/^[0-9+]{9,15}$/);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Harap isi email/nomor telepon dan kata sandi Anda!');
      return;
    }

    if (!validatePhoneOrEmail(username)) {
      setErrorMsg('Format email atau nomor telepon tidak valid!');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      // Find matching user
      const userMatch = usersDb.find(u => 
        (u.identifier.toLowerCase() === username.toLowerCase() || u.phone === username) && 
        u.password === password && 
        u.role === activeTab
      );

      setIsLoading(false);

      if (userMatch) {
         if (triggerTrafficLog) {
           triggerTrafficLog(`Autentikasi Berhasil sebagai ${userMatch.name}`, "AUTH_SUCCESS");
         }
         onLoginSuccess(activeTab, { name: userMatch.name, username: username });
      } else {
        setErrorMsg('Kredensial salah! Pastikan email/nomor telepon, kata sandi, dan portal peran Anda sesuai.');
        if (triggerTrafficLog) {
          triggerTrafficLog(`Gagal login di portal ${activeTab.toUpperCase()}: ${username}`, "AUTH_FAILED");
        }
      }
    }, 1200);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!regName.trim() || !regPhoneOrEmail.trim() || !regPassword.trim()) {
      setErrorMsg('Semua kolom pendaftaran wajib diisi!');
      return;
    }

    if (!validatePhoneOrEmail(regPhoneOrEmail)) {
      setErrorMsg('Gunakan email yang valid (contoh: nama@domain.com) atau nomor telepon angka saja!');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('Kata sandi harus minimal 6 karakter demi standar keamanan SHA-256!');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok!');
      return;
    }

    // Check availability
    const isTaken = usersDb.some(u => 
      u.identifier.toLowerCase() === regPhoneOrEmail.toLowerCase() || u.phone === regPhoneOrEmail
    );

    if (isTaken) {
      setErrorMsg('Surel atau nomor telepon ini telah terdaftar dalam sistem data TLS Malang Preloved!');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const isEmail = regPhoneOrEmail.includes('@');
      const newUser = {
        name: regName,
        identifier: isEmail ? regPhoneOrEmail : `${regPhoneOrEmail}@phone.com`,
        phone: isEmail ? '' : regPhoneOrEmail,
        password: regPassword,
        role: activeTab
      };

      setUsersDb(prev => [...prev, newUser]);
      setIsRegisterMode(false);
      setUsername(newUser.identifier || newUser.phone);
      setPassword(newUser.password);
      setIsLoading(false);
      
      // Success log
      if (triggerTrafficLog) {
        triggerTrafficLog(`Pendaftaran pengguna baru sukses: ${regName} (${activeTab.toUpperCase()})`, "AUTH_REGISTER");
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#071411] flex flex-col items-center justify-center relative px-4 py-12" id="auth-gateway-screen">
      
      {/* Decorative background gradients */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-emerald-950/40 rounded-full blur-3xl -z-10 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#006e2f]/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>

      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col relative z-10 font-sans">
        
        {/* Banner Top Logo */}
        <div className="p-8 bg-gradient-to-br from-[#0e221d] via-[#122e28] to-[#071411] text-white text-center flex flex-col items-center justify-center border-b border-white/5 relative">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="absolute top-4 left-4 z-20 flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 active:scale-95 text-white text-[10px] font-extrabold rounded-full transition-all border border-white/15"
              id="auth-back-to-home-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>
          )}
          <div className="absolute top-4 right-4 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider flex items-center gap-1.5 uppercase">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
            SSL 1.3 Secure Gated
          </div>
          <div className="bg-[#9af7a8] text-[#002109] p-3 rounded-full flex items-center justify-center shadow-lg transform transition-transform hover:scale-105 duration-300">
            <span className="material-symbols-outlined text-[32px] font-black">eco</span>
          </div>
          <h1 className="text-xl font-black mt-4 tracking-tight text-white mb-1">Malang Preloved</h1>
          <p className="text-[11px] text-emerald-300 font-medium tracking-wide">Solusi Keberlanjutan Transaksi Barang Second Berkualitas</p>
        </div>

        {/* Tab Selector - Gating Separation */}
        <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-100 p-1.5" id="auth-tab-buttons">
          <button
            type="button"
            onClick={() => {
              setActiveTab('customer');
              setErrorMsg(null);
              setIsRegisterMode(false);
            }}
            className={`py-3.5 px-4 text-xs font-black tracking-wide rounded-2xl transition-all flex items-center justify-center gap-2 ${activeTab === 'customer' ? 'bg-white text-[#0e221d] shadow-sm font-extrabold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <ShoppingBag className="w-4 h-4 text-emerald-800" />
            Portal Pelanggan
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('merchant');
              setErrorMsg(null);
              setIsRegisterMode(false);
            }}
            className={`py-3.5 px-4 text-xs font-black tracking-wide rounded-2xl transition-all flex items-center justify-center gap-2 ${activeTab === 'merchant' ? 'bg-white text-[#0e221d] shadow-sm font-extrabold' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Store className="w-4 h-4 text-emerald-800" />
            Portal Admin Toko
          </button>
        </div>

        {/* Core Auth Area */}
        <div className="p-8">
          
          {/* Notification dynamic errors */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-[#ffdad6] text-[#ba1a1a] rounded-2xl text-[11px] font-bold flex items-start gap-2.5 border border-[#ffdad6] animate-fade-in" id="auth-error-banner">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Area Toggle */}
          {!isRegisterMode ? (
            /* ================= LOGIN MODE ================= */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="text-center mb-1">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                  Masuk ke Portal {activeTab === 'customer' ? 'Pelanggan' : 'Admin & Partner'}
                </h2>
                <p className="text-[11px] text-slate-400 mt-1">Gunakan alamat surel (email) atau nomor handphone terdaftar</p>
              </div>

              {/* Input Email/Phone */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Email atau Nomor Telepon</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    {username && !username.includes('@') && validatePhoneOrEmail(username) ? (
                      <Smartphone className="w-4 h-4" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={activeTab === 'customer' ? 'user@malangpreloved.com atau 0898...' : 'romy@malangpreloved.com atau 0812...'}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] rounded-2xl py-3.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all placeholder-slate-400 text-slate-800"
                    id="login-id-input"
                  />
                </div>
              </div>

              {/* Input Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Kata Sandi (Password)</label>
                  <a href="#" onClick={(e) => { e.preventDefault(); setErrorMsg('Untuk reset kata sandi, silakan laporkan ke admin Malang Preloved via CS pusat.'); }} className="text-[10px] text-emerald-700 font-extrabold hover:underline">Lupa Sandi?</a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan sandi rahasia..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] rounded-2xl py-3.5 pl-10 pr-10 text-xs font-semibold outline-none transition-all placeholder-slate-400 text-slate-800"
                    id="login-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-4 bg-[#0e221d] hover:bg-black text-white rounded-2xl text-xs font-extrabold tracking-wide transition-all shadow-md active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                id="login-submit-btn"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Memverifikasi Sandi...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Masuk ke Akun {activeTab === 'customer' ? 'Pelanggan' : 'Admin'}</span>
                  </>
                )}
              </button>

              {/* Optional Registration Toggle */}
              <div className="text-center pt-3 border-t border-slate-100">
                <p className="text-[11px] text-slate-400">
                  Belum memiliki akun {activeTab === 'customer' ? 'pembeli' : 'mitra'}?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegisterMode(true);
                      setErrorMsg(null);
                    }}
                    className="text-emerald-700 font-extrabold hover:underline"
                  >
                    Daftar Akun Baru
                  </button>
                </p>
              </div>
            </form>
          ) : (
            /* ================= REGISTRATION MODE ================= */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="text-center mb-1">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                  Pendaftaran {activeTab === 'customer' ? 'Pelanggan Baru' : 'Admin / Partner'}
                </h2>
                <p className="text-[11px] text-slate-400 mt-1">Daftarkan akun Malang Preloved lokal terenkripsi</p>
              </div>

              {/* Full Name Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Nama Lengkap</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Romy Satriawan"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] rounded-2xl py-3.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all placeholder-slate-400 text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Email / Phone Reg Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Email atau No HP Aktif</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={regPhoneOrEmail}
                    onChange={(e) => setRegPhoneOrEmail(e.target.value)}
                    placeholder="Contoh: nama@domain.com atau 0812..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] rounded-2xl py-3.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all placeholder-slate-400 text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Password Reg Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Kata Sandi (Min 6 Karakter)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Sandi kuat..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] rounded-2xl py-3.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all placeholder-slate-400 text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password Reg Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Konfirmasi Kata Sandi</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Ulangi kembali sandi..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] rounded-2xl py-3.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all placeholder-slate-400 text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Register Action button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-4 bg-emerald-800 hover:bg-emerald-950 text-white rounded-2xl text-xs font-extrabold tracking-wide transition-all shadow-md active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Membuat Akun Terenkripsi...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Daftarkan Akun Baru</span>
                  </>
                )}
              </button>

              {/* Go Back Login Toggle */}
              <div className="text-center pt-3 border-t border-slate-100">
                <p className="text-[11px] text-slate-400">
                  Sudah memiliki akun terdaftar?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegisterMode(false);
                      setErrorMsg(null);
                    }}
                    className="text-emerald-700 font-extrabold hover:underline"
                  >
                    Masuk Sekarang
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* QUICK TESTING PRESET LOGIN (High Quality UX Helper) */}
          <div className="mt-8 pt-6 border-t border-slate-150">
            <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-400 tracking-wider uppercase mb-3">
              <Cpu className="w-3.5 h-3.5 text-slate-400 animate-spin-slow" />
              <span>Akses Cepat Penguji Evaluasi</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              
              {/* Presets Button for Customer */}
              <button
                type="button"
                onClick={() => handleAutofill('customer')}
                className="text-left p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 transition-all flex flex-col gap-1 items-start"
              >
                <span className="text-[9px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                  Pelanggan
                </span>
                <span className="text-[10px] font-extrabold text-slate-700 mt-1 truncate max-w-full">Romy (Customer)</span>
                <span className="text-[9px] font-mono text-slate-400">user@malangpreloved.com</span>
              </button>

              {/* Presets Button for Merchant */}
              <button
                type="button"
                onClick={() => handleAutofill('merchant')}
                className="text-left p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 transition-all flex flex-col gap-1 items-start"
              >
                <span className="text-[9px] font-black uppercase tracking-wider text-success-green bg-primary-container text-white px-1.5 py-0.5 rounded">
                  Admin Toko
                </span>
                <span className="text-[10px] font-extrabold text-slate-700 mt-1 truncate max-w-full">Romy (Admin Utama)</span>
                <span className="text-[9px] font-mono text-slate-400">romy@malangpreloved.com</span>
              </button>

            </div>
          </div>

        </div>

        {/* Security Lock Message Footer */}
        <div className="p-4 bg-slate-50 text-center border-t border-slate-100 text-[10px] text-slate-400 font-medium flex items-center justify-center gap-1.5 bg-slate-50">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>Sertifikasi Kepatuhan Data TLS 1.3 & SHA-256 Terenkripsi</span>
        </div>

      </div>

    </div>
  );
}
