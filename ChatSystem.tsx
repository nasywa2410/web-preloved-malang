import React, { useState, useEffect, useRef, FormEvent } from 'react';
import {
  Send,
  ArrowLeft,
  Bot,
  Sparkles,
  User,
  CheckCheck,
  Clock,
  Trash2,
  HelpCircle,
  Store,
  ShoppingBag,
  MessageSquare,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Cpu
} from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'merchant' | 'system' | 'ai';
  senderName: string;
  text: string;
  timestamp: string;
  attachment?: {
    type: 'product' | 'order';
    id: string;
    name: string;
    image: string;
    priceOrStatus: string;
  };
}

export interface ChatThread {
  id: string;
  title: string;
  subtitle: string;
  avatar: string;
  unreadCount: number;
  recipientRole: 'merchant' | 'ai' | 'cs';
  merchantId?: string;
  messages: ChatMessage[];
}

interface ChatSystemProps {
  role: 'customer' | 'merchant';
  onBack: () => void;
  initialAttachment?: {
    type: 'product' | 'order';
    id: string;
    name: string;
    image: string;
    priceOrStatus: string;
  } | null;
  clearAttachment?: () => void;
  triggerTrafficLog?: (event: string, type?: string) => void;
  setNotification?: (msg: string) => void;
}

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread-cs',
    title: 'Customer Service (Malang Preloved CS)',
    subtitle: 'Romy Satriawan (Admin Utama)',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100',
    unreadCount: 1,
    recipientRole: 'cs',
    messages: [
      {
        id: 'msg-cs-1',
        sender: 'merchant',
        senderName: 'Romy (Malang Preloved CS)',
        text: 'Halo! Ada yang bisa kami bantu mengenai pesanan atau kendala pengiriman Anda hari ini? Kami terhubung secara aman SSL.',
        timestamp: '15:10'
      }
    ]
  },
  {
    id: 'thread-ecoliving',
    title: 'EcoLiving Boutique',
    subtitle: 'Sarah Jenkins (Owner)',
    avatar: 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=100',
    unreadCount: 2,
    recipientRole: 'merchant',
    merchantId: 'EVG-8472-MX',
    messages: [
      {
        id: 'msg-eco-1',
        sender: 'merchant',
        senderName: 'Sarah Jenkins',
        text: 'Halo! Terima kasih telah berkunjung ke toko EcoLiving Boutique. Silakan kirim pertanyaan mengenai ketersediaan stok, bahan daur ulang, atau opsi bungkus kado hijau kami.',
        timestamp: '09:20'
      },
      {
        id: 'msg-eco-2',
        sender: 'merchant',
        senderName: 'Sarah Jenkins',
        text: 'Apakah produk botol bambu vakum kami menarik minat Anda?',
        timestamp: '09:22'
      }
    ]
  },
  {
    id: 'thread-ai',
    title: 'AI Eco-Assistant',
    subtitle: 'Gemini AI Advisor',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=100',
    unreadCount: 0,
    recipientRole: 'ai',
    messages: [
      {
        id: 'msg-ai-1',
        sender: 'ai',
        senderName: 'Gemini AI Assistant',
        text: 'Hai! Saya adalah AI Eco-Assistant Malang Preloved. Laporkan atau tanyakan saya apa saja seputar tips daur ulang, gaya hidup hijau, detail bahan ramah lingkungan, atau bagaimana mengurangi limbah plastik di rumah! 🌱',
        timestamp: '07:00'
      }
    ]
  }
];

export default function ChatSystem({
  role,
  onBack,
  initialAttachment,
  clearAttachment,
  triggerTrafficLog,
  setNotification
}: ChatSystemProps) {
  const [threads, setThreads] = useState<ChatThread[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('evg_chat_threads');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return INITIAL_THREADS;
        }
      } else {
        localStorage.setItem('evg_chat_threads', JSON.stringify(INITIAL_THREADS));
        return INITIAL_THREADS;
      }
    }
    return INITIAL_THREADS;
  });
  const [activeThreadId, setActiveThreadId] = useState<string>('thread-cs');
  const [inputText, setInputText] = useState<string>('');
  const [typingStates, setTypingStates] = useState<Record<string, boolean>>({});
  const [activeAttachment, setActiveAttachment] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync / verify threads from localStorage on load if needed
  useEffect(() => {
    const saved = localStorage.getItem('evg_chat_threads');
    if (saved) {
      try {
        setThreads(JSON.parse(saved));
      } catch (e) {
        setThreads(INITIAL_THREADS);
      }
    } else {
      setThreads(INITIAL_THREADS);
      localStorage.setItem('evg_chat_threads', JSON.stringify(INITIAL_THREADS));
    }
  }, []);

  // Save threads to localStorage on change
  const saveThreads = (updatedThreads: ChatThread[]) => {
    setThreads(updatedThreads);
    localStorage.setItem('evg_chat_threads', JSON.stringify(updatedThreads));
  };

  // Handle outside incoming attachments (e.g., from Product Detail / Orders page)
  useEffect(() => {
    if (initialAttachment) {
      setActiveAttachment(initialAttachment);

      // Determine proper thread routing
      let targetThreadId = 'thread-cs'; // default
      if (initialAttachment.type === 'product') {
        targetThreadId = 'thread-ecoliving'; // mock boutique
      }

      setActiveThreadId(targetThreadId);

      if (setNotification) {
        setNotification(`Melampirkan info ${initialAttachment.name} ke Chat!`);
      }
    }
  }, [initialAttachment]);

  // Scroll to bottom on thread focus or new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threads, activeThreadId, typingStates]);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0] || INITIAL_THREADS[0];

  // Simulated CS & Merchant replies based on inputs
  const triggerAutoReply = (threadId: string, userMessage: string) => {
    setTypingStates(prev => ({ ...prev, [threadId]: true }));

    setTimeout(() => {
      setTypingStates(prev => ({ ...prev, [threadId]: false }));

      const saved = localStorage.getItem('evg_chat_threads');
      if (!saved) return;
      
      let currentThreads: ChatThread[] = JSON.parse(saved);
      const targetThread = currentThreads.find(t => t.id === threadId);
      if (!targetThread) return;

      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);
      
      let replyText = '';
      let senderName = '';
      let senderType: 'merchant' | 'ai' | 'cs' = 'merchant';

      const lowMsg = userMessage.toLowerCase();

      if (targetThread.recipientRole === 'ai') {
        senderName = 'Gemini AI Assistant';
        senderType = 'ai';
        
        // Smart keyword response for Eco-assistant
        if (lowMsg.includes('plastik') || lowMsg.includes('bambu')) {
          replyText = 'Bambu merupakan material alternatif biodegradable terbaik karena laju tumbuhnya yang sangat cepat (hingga 90cm per hari!) tanpa memerlukan pupuk kimia. Sebaliknya, botol plastik sekali pakai membutuhkan waktu hingga 450 tahun untuk terurai dan terpecah menjadi mikroplastik yang merusak laut kita. Membawa Bamboo Eco Flask adalah langkah kecil berdampak besar! 🐼🌳';
        } else if (lowMsg.includes('biodegradable') || lowMsg.includes('urai') || lowMsg.includes('hancur')) {
          replyText = 'Material Biodegradable adalah bahan (seperti serat bambu, katun organik, pati singkong) yang dapat diuraikan sepenuhnya oleh mikroorganisme tanah kembali ke alam tanpa meninggalkan zat racun berpelepasan kimia dalam waktu relatif singkat (biasanya beberapa bulan). Sangat kontras dengan plastik polimer petrokimia! 🍂♻️';
        } else if (lowMsg.includes('tips') || lowMsg.includes('hemat') || lowMsg.includes('gaya hidup') || lowMsg.includes('hijau')) {
          replyText = 'Berikut adalah 3 Tips Praktis Gaya Hidup Zero-Waste hari ini:\n1. 🎒 **Bawa Tas Belanja Organik sendiri**: Kurangi kantong kresek kresek saat ke minimarket.\n2. 🥤 **Katupkan Sedotan Plastik**: Gunakan sedotan stainless steel atau tolak penggunaan sedotan.\n3. 🧴 **Gunakan Sabun Mandi Batang Artisan**: Sabun batang cold-pressed tradisional menggunakan kemasan kertas minimalis kraft dibanding botol pompa plastik berlapis pump.\nMulai petualangan hijau Anda dari hal terkecil!';
        } else if (lowMsg.includes('ready') || lowMsg.includes('stok') || lowMsg.includes('harga')) {
          replyText = 'Saya dapat memberikan informasi detail mengenai bahan, daur ulang, dan kelestarian barang tersebut! Namun untuk kepastian stok pergudangan merchant, silakan hubungi tim EcoLiving atau SustainGoods langsung via Thread Chat Toko ya! Ada bantuan lingkungan yang bisa saya ulas hari ini?';
        } else {
          replyText = 'Terima kasih atas pesan Anda! Saya didesain khusus untuk mengulas komitmen ekologis Malang Preloved. Saya menyarankan penggunaan produk katun organik, botol bambu isolasi vakum ganda, serta penghematan sampah kemasan. Apakah Anda ingin tips praktis mengenai daur ulang atau komparasi dampak emisi karbon produk harian? 🌿📊';
        }
      } else if (targetThread.recipientRole === 'cs') {
        senderName = 'Romy (Malang Preloved CS)';
        senderType = 'merchant';

        if (lowMsg.includes('lacak') || lowMsg.includes('kirim') || lowMsg.includes('pesanan')) {
          replyText = 'Tentu, untuk melacak pesanan Anda, silakan beralih ke menu "Profil" > "Riwayat Transaksi" untuk menyalin nomor resi pengiriman. Semua mitra kurir kami (Sicepat Go-Green, J&T Eco) berkomitmen melakukan carbon-offsetting pada rute transportasi mereka! 🚚💨';
        } else if (lowMsg.includes('refund') || lowMsg.includes('retur') || lowMsg.includes('batal')) {
          replyText = 'Kebijakan retur Malang Preloved menjamin pengembalian barang dalam 7 hari jika terdapat cacat pabrik atau tidak sesuai deskripsi. Harap kirimkan foto kemasan biodegradable Anda yang utuh beserta nomor transaksi #ORD-2024 agar segera diproses dana pengembalian ke saldo e-wallet Anda.';
        } else if (lowMsg.includes('error') || lowMsg.includes('bayar') || lowMsg.includes('aplikasi')) {
          replyText = 'Kami mohon maaf atas ketidaknyamanan tersebut. Pastikan koneksi SSL Anda stabil. Modul Proteksi Keamanan SHA-256 kami terkadang menolak pengulangan klik beruntun dalam waktu sempit demi mendepak scraping bots berbahaya. Silakan dicoba kembali dalam 1 menit!';
        } else {
          replyText = 'Halo! Pertanyaan Anda telah diterima di antrean CS Malang Preloved. Staf manusia kami akan segera memverifikasi detail akun USR-9824-MX Anda. Kami selalu mendukung kenyamanan transaksi belanja lestari Anda! 🤝🌱';
        }
      } else {
        // Toko / Merchant (Sarah Jenkins)
        senderName = 'Sarah - EcoLiving Owner';
        senderType = 'merchant';

        if (lowMsg.includes('ready') || lowMsg.includes('stok') || lowMsg.includes('ada')) {
          replyText = 'Halo Kak! Produk yang tercantum masih ready stok melimpah dan dikirim langsung dari workshop lokal kami di Lowokwaru, Malang. Pembelian hari ini akan dikemas menggunakan paper-wrap honeycomb biodegradable tebal bebas bubble wrap plastik! Silakan dicheckout ya 🌸';
        } else if (lowMsg.includes('kado') || lowMsg.includes('bungkus') || lowMsg.includes('gift')) {
          replyText = 'Sangat bisa kak! Kami menyediakan opsi bungkus kado eksklusif menggunakan kertas daur ulang bermotif botanikal dan diikat menggunakan tali rami alami yang bebas sampah mikroplastik. Harap tulis catatan pesanan "Opsi Kado Hijau" sebelum checkout!';
        } else if (lowMsg.includes('lokasi') || lowMsg.includes('cod') || lowMsg.includes('toko')) {
          replyText = 'Gudang utama kami berada di Lowokwaru, Malang. Untuk saat ini kami fokus melayani pengiriman online berasuransi hijau ke seluruh Indonesia demi menekan jejak karbon kendaraan retail offline. Kakak bisa dapat gratis ongkir lewat kurir terekomendasi!';
        } else {
          replyText = 'Terima kasih banyak telah menghubungi kami! Pesan Anda akan kami jadikan prioritas utama. Jika senggang silakan tinjau lembar spesifikasi keberlanjutan produk kami yang bersertifikasi organik. Apakah ada yang ingin ditanyakan lagi?';
        }
      }

      const newBotMsg: ChatMessage = {
        id: `msg-${Date.now()}-reply`,
        sender: senderType,
        senderName: senderName,
        text: replyText,
        timestamp: timeStr
      };

      const updated = currentThreads.map(t => {
        if (t.id === threadId) {
          // If customer is currently on this thread, don't increase unread, else do
          const isViewingCurrent = (role === 'customer' && activeThreadId === threadId);
          return {
            ...t,
            unreadCount: isViewingCurrent ? 0 : t.unreadCount + 1,
            messages: [...t.messages, newBotMsg]
          };
        }
        return t;
      });

      saveThreads(updated);
      
      if (triggerTrafficLog) {
        triggerTrafficLog(`Menerima balasan otomatis di room: ${targetThread.title}`, "INCOMING_CHAT");
      }
    }, 1800);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !activeAttachment) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: role === 'customer' ? 'customer' : 'merchant',
      senderName: role === 'customer' ? 'Nama Pengguna (Customer)' : 'Sarah (Merchant CS)',
      text: inputText,
      timestamp: timeStr,
      attachment: activeAttachment || undefined
    };

    const updatedThreads = threads.map(t => {
      if (t.id === activeThreadId) {
        return {
          ...t,
          unreadCount: 0,
          messages: [...t.messages, newMessage]
        };
      }
      return t;
    });

    saveThreads(updatedThreads);
    const textSent = inputText;
    
    // Clear Input and attachment state
    setInputText('');
    setActiveAttachment(null);
    if (clearAttachment) clearAttachment();

    if (triggerTrafficLog) {
      triggerTrafficLog(`Mengirim pesan chat di room: ${activeThread.title}`, "SEND_CHAT");
    }

    // Trigger simulated responder only if Customer sent the message
    if (role === 'customer') {
      triggerAutoReply(activeThreadId, textSent);
    }
  };

  const handleQuickQuestion = (qn: string) => {
    setInputText(qn);
    if (triggerTrafficLog) {
      triggerTrafficLog(`Memilih pertanyaan kilat FAQ`, "FAQ_CLICK");
    }
  };

  // Quick replies generator based on thread category
  const getQuickReplies = (thread: ChatThread) => {
    if (thread.recipientRole === 'ai') {
      return [
        'Apa itu material biodegradable?',
        'Mengapa botol bambu lebih berkelanjutan?',
        'Tips praktis gaya hidup hijau'
      ];
    } else if (thread.recipientRole === 'cs') {
      return [
        'Bagaimana cara melacak pesanan?',
        'Kebijakan retur produk rusak',
        'Mengapa transaksi saya error?'
      ];
    } else {
      return [
        'Apakah produk ready stok?',
        'Opsi bungkus kado ramah lingkungan',
        'Gudang toko berlokasi di mana?'
      ];
    }
  };

  const handleClearThreadHistory = (threadId: string) => {
    const updated = threads.map(t => {
      if (t.id === threadId) {
        return {
          ...t,
          messages: []
        };
      }
      return t;
    });
    saveThreads(updated);
    if (setNotification) setNotification('Riwayat percakapan berhasil dihapus!');
  };

  return (
    <div className="bg-slate-50 border border-outline-variant/20 rounded-3xl overflow-hidden shadow-xl flex flex-col md:flex-row h-[620px] md:h-[680px]" id="chat-system-module animate-fade-in">
      
      {/* COLUMN LEFT: ACTIVE CONVERSATION THREADS LIST */}
      <div className="w-full md:w-80 border-r border-outline-variant/15 flex flex-col bg-white">
        
        {/* Header Thread List */}
        <div className="p-4 bg-primary-container text-white border-b border-[#0f352e] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-success-green" />
            <h2 className="text-xs font-black tracking-wider uppercase">Saluran Chat {role === 'merchant' && 'Merchant'}</h2>
          </div>
          <button
            onClick={onBack}
            className="md:hidden p-1 hover:bg-white/10 rounded-full transition-colors"
            title="Keluar"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Security badge */}
        <div className="p-2.5 bg-[#edfdf8]/55 border-b border-outline-variant/10 flex items-center gap-2 justify-center text-[10px] font-bold text-[#006e2f]">
          <ShieldCheck className="w-3.5 h-3.5 text-success-green" />
          <span>Keamanan Enkripsi SSL 1.3 Terjamin</span>
        </div>

        {/* Threads Maps list */}
        <div className="flex-grow overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
          {threads.map(t => {
            const hasUnread = t.unreadCount > 0;
            const isSelected = t.id === activeThreadId;
            const lastMsg = t.messages[t.messages.length - 1];

            return (
              <button
                key={t.id}
                onClick={() => {
                  setActiveThreadId(t.id);
                  // Clear unread count on selection
                  const updated = threads.map(th => th.id === t.id ? { ...th, unreadCount: 0 } : th);
                  saveThreads(updated);
                }}
                className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-3 relative border ${isSelected ? 'bg-[#e7f7f2] border-secondary/20 shadow-sm' : 'border-transparent hover:bg-slate-50'}`}
              >
                {/* Avatar with dynamic indicator */}
                <div className="relative shrink-0">
                  <img src={t.avatar} alt={t.title} className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm" />
                  {t.recipientRole === 'ai' ? (
                    <div className="absolute -bottom-1 -right-1 bg-violet-650 bg-purple-700 text-white p-0.5 rounded-full border border-white">
                      <Sparkles className="w-2.5 h-2.5" />
                    </div>
                  ) : (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-success-green rounded-full border-2 border-white animate-pulse"></div>
                  )}
                </div>

                {/* Text meta */}
                <div className="flex-grow min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-extrabold text-primary truncate">{t.title}</h3>
                    <span className="text-[9px] font-mono text-slate-400 font-bold">{lastMsg ? lastMsg.timestamp : ''}</span>
                  </div>
                  <p className="text-[10px] font-semibold text-slate-500 truncate mt-0.5">{t.subtitle}</p>
                  <p className="text-[11px] text-slate-400 truncate mt-1">
                    {lastMsg ? lastMsg.text : <span className="italic">Tidak banyak catatan...</span>}
                  </p>
                </div>

                {/* Badges icons */}
                {hasUnread && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-promo-red text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow">
                    {t.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Info footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
          <p className="text-[9px] text-slate-400 font-bold tracking-wider">MALANG PRELOVED SYSTEM</p>
        </div>
      </div>

      {/* COLUMN RIGHT: CHATBOX VIEWER PANEL */}
      <div className="flex-grow flex flex-col bg-white">
        
        {/* Active conversation title header bar */}
        <div className="p-4 border-b border-outline-variant/15 flex items-center justify-between bg-white shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-1.5 hover:bg-slate-100 rounded-full transition-colors mr-1"
              title="Kembali"
            >
              <ArrowLeft className="w-4 h-4 text-primary" />
            </button>
            
            <div className="relative shrink-0">
              <img src={activeThread.avatar} alt={activeThread.title} className="w-10 h-10 rounded-full object-cover border" />
              {activeThread.recipientRole === 'ai' && (
                <span className="absolute -bottom-1 -right-1 bg-purple-600 text-white p-0.5 rounded-full border border-white">
                  <Sparkles className="w-2 h-2" />
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-primary">{activeThread.title}</span>
                {activeThread.recipientRole === 'ai' && (
                  <span className="bg-purple-100 text-purple-700 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <Cpu className="w-2 h-2" /> AI BOT
                  </span>
                )}
                {activeThread.recipientRole === 'cs' && (
                  <span className="bg-emerald-100 text-emerald-800 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full">CS STAFF</span>
                )}
              </div>
              <p className="text-[10px] font-semibold text-slate-400 mt-0.5 flex items-center gap-1">
                {activeThread.recipientRole === 'ai' ? 'Asisten Cerdas Lingkungan' : activeThread.subtitle}
                <span className="w-1.5 h-1.5 bg-success-green rounded-full inline-block animate-pulse"></span>
                <span className="text-success-green">Aktif</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleClearThreadHistory(activeThreadId)}
              className="p-2 hover:bg-[#ffdad6] hover:text-[#ba1a1a] text-slate-400 rounded-full transition-all"
              title="Bersihkan Percakapan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="text-[10px] font-bold text-slate-400 border border-slate-200 px-2.5 py-1 rounded-full hidden sm:inline bg-slate-50">
              ID: {activeThread.id}
            </div>
          </div>
        </div>

        {/* MESSAGES DISPLAY SCROLLABLE AREA */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6 bg-slate-50/70 space-y-4">
          
          {activeThread.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-10">
              <div className="w-14 h-14 rounded-full bg-[#e7f7f2] flex items-center justify-center text-primary mb-3">
                <MessageSquare className="w-6 h-6 text-success-green" />
              </div>
              <h3 className="text-xs font-black text-primary uppercase tracking-wide">Mulai Obrolan Baru</h3>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                Kirim pesan tentang spesifikasi, pengiriman, pesanan, atau biarkan asisten cerdas Malang Preloved menginspirasi Anda.
              </p>
            </div>
          ) : (
            activeThread.messages.map((msg) => {
              const isMe = (msg.sender === 'customer' && role === 'customer') || (msg.sender === 'merchant' && role === 'merchant');
              const isAi = msg.sender === 'ai';

              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 max-w-xl animate-fade-in ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  {/* Avatar bubble representation */}
                  <div className={`w-7 h-7 rounded-full overflow-hidden shrink-0 border border-slate-250 flex items-center justify-center text-xs font-bold ${isMe ? 'bg-[#006e2f] text-white' : isAi ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {isMe ? <User className="w-3.5 h-3.5" /> : isAi ? <Bot className="w-3.5 h-3.5 text-white" /> : <Store className="w-3.5 h-3.5" />}
                  </div>

                  {/* Bubble core body */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] text-slate-400 font-bold px-1">{msg.senderName}</span>
                    <div className={`p-3.5 rounded-2xl text-xs font-semibold leading-relaxed shadow-sm relative ${isMe ? 'bg-[#0e221d] text-white rounded-tr-none' : isAi ? 'bg-purple-50 border border-purple-100 text-purple-950 rounded-tl-none font-medium' : 'bg-white border text-primary rounded-tl-none'}`}>
                      {/* Attached Product / Order Card */}
                      {msg.attachment && (
                        <div className="mb-3.5 bg-slate-50/90 rounded-xl border border-outline-variant/20 p-2 text-slate-800 flex items-center gap-3 shadow-inner">
                          <img src={msg.attachment.image} alt={msg.attachment.name} className="w-12 h-12 rounded-lg object-cover" />
                          <div className="flex-grow min-w-0">
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{msg.attachment.type === 'product' ? 'Produk Terkait' : 'Pesanan CS'}</span>
                            <h4 className="text-[11px] font-black text-primary truncate mt-0.5">{msg.attachment.name}</h4>
                            <p className="text-[10px] font-extrabold text-[#006e2f] mt-0.5">{msg.attachment.priceOrStatus}</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Message body text */}
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                    {/* Time meta */}
                    <div className={`flex items-center gap-1 text-[9px] text-slate-400 font-medium px-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <span>{msg.timestamp}</span>
                      {isMe && <CheckCheck className="w-3.5 h-3.5 text-success-green" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Typing simulation bubble */}
          {typingStates[activeThreadId] && (
            <div className="flex items-center gap-2.5 mr-auto">
              <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-700 font-bold border">
                {activeThread.recipientRole === 'ai' ? <Bot className="w-3.5 h-3.5 text-slate-500" /> : <Store className="w-3.5 h-3.5 text-slate-500" />}
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[9px] text-slate-400 font-bold px-1">{activeThread.recipientRole === 'ai' ? 'Gemini AI Assistant' : activeThread.title}</span>
                <div className="bg-white border p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5 min-w-[70px] justify-center">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* QUICK REPLIES BAR (FAO/KEYWORDS RECOMMENDATION SYSTEM - Interconnect system) */}
        {role === 'customer' && (
          <div className="px-4 py-2 bg-white border-t border-slate-100 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
            {getQuickReplies(activeThread).map((qr, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleQuickQuestion(qr)}
                className="inline-block py-1.5 px-3 bg-[#e7f7f2] hover:bg-[#dcece7] border border-[#dcece7] text-[#006e2f] rounded-full text-[10px] font-extrabold cursor-pointer transition-all active:scale-95 whitespace-nowrap"
              >
                {qr}
              </button>
            ))}
          </div>
        )}

        {/* INPUT SEND CHAT BAR FORM */}
        <div className="p-4 border-t border-outline-variant/15 bg-white">
          <form onSubmit={handleSendMessage} className="flex flex-col gap-3">
            
            {/* Attachment Preview wrapper inside input bar */}
            {activeAttachment && (
              <div className="bg-[#edfdf8] p-2 rounded-xl border border-secondary/20 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src={activeAttachment.image} alt={activeAttachment.name} className="w-8 h-8 rounded-lg object-cover" />
                  <div>
                    <p className="text-[10px] font-black text-primary truncate max-w-xs">{activeAttachment.name}</p>
                    <p className="text-[9px] font-bold text-slate-500">{activeAttachment.priceOrStatus}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAttachment(null);
                    if (clearAttachment) clearAttachment();
                  }}
                  className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-[#ba1a1a] transition-all"
                  title="Batalkan Lampiran"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={activeThread.recipientRole === 'ai' ? 'Tanya asisten lingkungan... (e.g., pelajari tips hijau)' : 'Ketik pesan Anda di sini...'}
                className="flex-grow bg-slate-50 border border-outline-variant/30 text-xs font-semibold rounded-2xl px-4 py-3.5 focus:border-[#006e2f] focus:ring-1 focus:ring-[#006e2f] outline-none transition-all placeholder-slate-400"
              />
              <button
                type="submit"
                disabled={!inputText.trim() && !activeAttachment}
                className="p-3 bg-[#0e221d] hover:bg-black text-white rounded-2xl transition-all shadow-md active:scale-95 disabled:opacity-40 flex items-center justify-center shrink-0 w-12"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
            
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold px-1">
              <span>Malang Preloved Chat Secure Network</span>
              <span className="flex items-center gap-1 text-success-green">
                <ShieldCheck className="w-3.5 h-3.5" /> TLS 1.3 Active
              </span>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
