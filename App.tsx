import { useState, useEffect, useMemo, FormEvent } from 'react';
import {
  Search,
  ShoppingCart,
  MessageSquare,
  Settings,
  User,
  ShieldCheck,
  ShieldAlert,
  SlidersHorizontal,
  Plus,
  Minus,
  Trash2,
  Heart,
  TrendingUp,
  LineChart,
  Grid,
  ClipboardList,
  UserCheck,
  Lock,
  Globe,
  PlusCircle,
  Sparkles,
  SearchCode,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Star,
  Check,
  Menu,
  Download,
  AlertOctagon,
  Cpu,
  RefreshCw,
  HelpCircle,
  ChevronLeft,
  X
} from 'lucide-react';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  MONTHLY_TRAFFIC,
  MONTHLY_TRAFFIC_PREV,
  INITIAL_SECURITY_LOGS,
  Product,
  Order,
  SecurityLog,
} from './data';
import ChatSystem from './components/ChatSystem';
import AuthGateway from './components/AuthGateway';
import { LogOut, LogIn } from 'lucide-react';
import { SellerPopup, CategoriesModal, SustainableHub, GiftGuideWizard } from './components/CustomerPopups';
import CheckoutPaymentFlow from './components/CheckoutPaymentFlow';
import MerchantOrderConsole from './components/MerchantOrderConsole';
import UserProfileSettingsDetail from './components/UserProfileSettingsDetail';
import MerchantProfileSettingsDetail from './components/MerchantProfileSettingsDetail';

export default function App() {
  // Global & Local States loaded from localStorage for true persistency
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('evg_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Reset if we detect old product list (doesn't contain our new preloved items like prod-hoodie-vintage)
        const hasNewVibe = parsed.some((p: any) => p.id === 'prod-hoodie-vintage');
        if (!hasNewVibe) {
          return INITIAL_PRODUCTS;
        }
        // Polyfill images array and update with latest static data (for image/metadata fixes)
        return parsed.map((p: any) => {
          const staticMatch = INITIAL_PRODUCTS.find(ip => ip.id === p.id);
          if (staticMatch) {
            return {
              ...p,
              // Keep their customized values if they modified them, but synchronize images if they match original static properties
              image: staticMatch.image,
              images: staticMatch.images && staticMatch.images.length > 0 ? staticMatch.images : [staticMatch.image]
            };
          }
          return {
            ...p,
            images: p.images && p.images.length > 0 ? p.images : [p.image]
          };
        });
      } catch (e) {
        return INITIAL_PRODUCTS;
      }
    }
    return INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('evg_orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const hasNewOrder = parsed.some((o: any) => o.productName.includes("Champion") || o.productName.includes("Kalkulus"));
        if (!hasNewOrder) {
          return INITIAL_ORDERS;
        }
        return parsed;
      } catch (e) {
        return INITIAL_ORDERS;
      }
    }
    return INITIAL_ORDERS;
  });

  // Shopping Cart state: { productId: quantity }
  const [cart, setCart] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('evg_cart');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const keys = Object.keys(parsed);
        if (keys.includes('prod-tote') || keys.includes('prod-soap') || !keys.some(k => k.startsWith('prod-'))) {
          return { "prod-sepatu-vans": 1, "prod-hoodie-vintage": 2 };
        }
        return parsed;
      } catch (e) {
        return { "prod-sepatu-vans": 1, "prod-hoodie-vintage": 2 };
      }
    }
    return { "prod-sepatu-vans": 1, "prod-hoodie-vintage": 2 };
  });

  // Selected Cart items state for subtotal calculations
  const [selectedCartItems, setSelectedCartItems] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('evg_cart_selected');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.includes('prod-tote') || parsed.includes('prod-soap')) {
          return new Set(["prod-sepatu-vans", "prod-hoodie-vintage"]);
        }
        return new Set(parsed);
      } catch (e) {
        return new Set(["prod-sepatu-vans", "prod-hoodie-vintage"]);
      }
    }
    return new Set(["prod-sepatu-vans", "prod-hoodie-vintage"]);
  });

  // Persists store state on change
  useEffect(() => {
    localStorage.setItem('evg_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('evg_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('evg_cart', JSON.stringify(cart));
  }, [cart]);

  // Authentication & Perspective separation states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('evg_is_logged_in');
    return saved === 'true';
  });
  const [currentUser, setCurrentUser] = useState<{ name: string; username: string } | null>(() => {
    const saved = localStorage.getItem('evg_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(false);

  // Views & Screen state
  const [role, setRole] = useState<'customer' | 'merchant'>(() => {
    const saved = localStorage.getItem('evg_logged_role');
    const savedLoggedIn = localStorage.getItem('evg_is_logged_in');
    if (savedLoggedIn !== 'true') return 'customer'; // Default guest to customer storefront
    return saved === 'merchant' ? 'merchant' : 'customer';
  });
  const [customerScreen, setCustomerScreen] = useState<'storefront' | 'product-detail' | 'cart' | 'profile' | 'chat'>('storefront');
  const [merchantScreen, setMerchantScreen] = useState<'analytics' | 'riwayat-penjualan' | 'profile' | 'cms-security' | 'chat'>('riwayat-penjualan');

  // Shared state for chat routing attachment
  const [chatAttachment, setChatAttachment] = useState<{
    type: 'product' | 'order';
    id: string;
    name: string;
    image: string;
    priceOrStatus: string;
  } | null>(null);

  // Currently viewed and detailed product
  const [activeProductId, setActiveProductId] = useState<string>("prod-hoodie-vintage");
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  // Reset image index when active product shifts
  useEffect(() => {
    setActiveImageIndex(0);
  }, [activeProductId]);

  // Interaction logs stream for real-time monitoring
  const [liveTrafficLogs, setLiveTrafficLogs] = useState<Array<{ time: string; event: string; user: string; type: string }>>([
    { time: "07:16:10", event: "Memuat halaman utama", user: "USR-9824-MX", type: "STORE_VIEW" },
    { time: "07:15:45", event: "Melihat produk Hoodie Vintage Champion", user: "USR-9824-MX", type: "VIEW_DETAIL" },
    { time: "07:14:30", event: "Mempertahankan keranjang belanja", user: "Guest-3291", type: "CART_LOAD" }
  ]);

  // Security Module Logs state
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(INITIAL_SECURITY_LOGS);

  // Security toggles configuration
  const [securityShield, setSecurityShield] = useState(true);
  const [rateLimiter, setRateLimiter] = useState(true);
  const [dbHashing, setDbHashing] = useState(true);
  const [simulatedRequestCount, setSimulatedRequestCount] = useState(0);

  // Traffic and analytics selection ('Tahun Ini' vs 'Tahun Lalu')
  const [trafficTimeline, setTrafficTimeline] = useState<'Tahun Ini' | 'Tahun Lalu'>('Tahun Ini');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('All');

  // Checkout and payment step states
  const [cartStep, setCartStep] = useState<'cart_list' | 'checkout_payment'>('cart_list');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'bank_transfer' | 'qris' | 'cod'>('bank_transfer');
  const [selectedBank, setSelectedBank] = useState<string>('BCA');
  const [shippingAddress, setShippingAddress] = useState<string>('Jl. Ijen No. 12, Klojen, Malang, 65119');
  const [recipientName, setRecipientName] = useState<string>('Romy Satriawan');
  const [recipientPhone, setRecipientPhone] = useState<string>('081234567890');
  const [activeProfileSubTab, setActiveProfileSubTab] = useState<string | null>(null);
  const [activeMerchantSubTab, setActiveMerchantSubTab] = useState<string | null>(null);
  const [selectedCourier, setSelectedCourier] = useState<string>('Eco Express Delivery (Dibuat Netral CO2)');
  const [paymentTimer, setPaymentTimer] = useState<number>(300); // 5 menit countdown for QRIS/Payment

  // Counts down payment timer for checkout methods
  useEffect(() => {
    let interval: any = null;
    if (cartStep === 'checkout_payment' && paymentTimer > 0) {
      interval = setInterval(() => {
        setPaymentTimer(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [cartStep, paymentTimer]);


  // Customer Seller detail popup info (Alternative to Kunjungi Toko merchant portal bypass)
  const [selectedSellerToShow, setSelectedSellerToShow] = useState<any | null>(null);

  // Selected merchant order for processing details
  const [selectedMerchantOrder, setSelectedMerchantOrder] = useState<Order | null>(null);

  // Top Nav detailed interactive states
  const [showCategoriesModal, setShowCategoriesModal] = useState<boolean>(false);
  const [showSustainableHub, setShowSustainableHub] = useState<boolean>(false);
  const [showGiftGuideModal, setShowGiftGuideModal] = useState<boolean>(false);

  // Gift Guide Interactive Wizard states
  const [giftTarget, setGiftTarget] = useState<string>('Kerabat/Teman');
  const [giftBudget, setGiftBudget] = useState<string>('All');
  const [giftFocus, setGiftFocus] = useState<string>('All');
  const [giftRecommendations, setGiftRecommendations] = useState<Product[]>([]);

  // New product form inputs (CMS feature)
  const [newProductName, setNewProductName] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('Skincare');
  const [newProductSub, setNewProductSub] = useState('Perawatan Kulit');
  const [newProductPrice, setNewProductPrice] = useState(150000);
  const [newProductOrigPrice, setNewProductOrigPrice] = useState(200000);
  const [newProductImg, setNewProductImg] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  const [newProductTags, setNewProductTags] = useState('Eco-Friendly');
  const [newProductFeatures, setNewProductFeatures] = useState('Material Alami, Bebas Paraben');

  // Dynamic notification messages
  const [showNotification, setShowNotification] = useState<string | null>(null);

  const activeProduct = useMemo(() => {
    return products.find(p => p.id === activeProductId) || products[0];
  }, [products, activeProductId]);

  // Dynamic trigger when user does actions to simulate Live traffic metrics
  const triggerTrafficLog = (event: string, type: string = "USER_ACTION") => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const newLog = {
      time: timeStr,
      event: event,
      user: role === 'customer' ? "USR-9824-MX" : "EVG-8472-MX (Merchant)",
      type: type
    };
    setLiveTrafficLogs(prev => [newLog, ...prev].slice(0, 15));

    // Also push to security logs if applicable
    if (securityShield) {
      const secLog: SecurityLog = {
        timestamp: timeStr,
        event: `Sistem mendeteksi aktivitas legal: ${event} oleh ${newLog.user}`,
        type: 'INFO',
        ipAddress: "192.168.1.45"
      };
      setSecurityLogs(prev => [secLog, ...prev].slice(0, 15));
    }
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: 'Pending' | 'Diproses' | 'Dikirim' | 'Selesai' | 'Dibatalkan', message: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { 
          ...o, 
          status: nextStatus, 
          deliveryDate: nextStatus === 'Selesai' ? 'Diterima Hari Ini' : nextStatus === 'Dikirim' ? 'Sedang Dikirim EV' : o.deliveryDate 
        };
      }
      return o;
    }));
    triggerTrafficLog(`Admin memperbarui pesanan ${orderId} ke status ${nextStatus}: ${message}`, "ADMIN_ACTION");
    setNotification(`Status pesanan ${orderId} diperbarui menjadi ${nextStatus}!`);
  };

  // Set Interval for Simulated live traffic hits
  useEffect(() => {
    const interval = setInterval(() => {
      const mockEvents = [
        "Pengguna Guest-7212 mengakses halaman katalog",
        "Melakukan pencarian produk: 'Hoodie'",
        "Guest-8911 menambahkan 'Sepatu Vans' ke dalam keranjang",
        "Menampilkan rincian transaksi #TRX-8921A",
        "Mengunduh laporan performa kuartal keuangan",
        "Melakukan checkout otomatis untuk 1 barang",
        "Session ID USR-9824-MX diperpanjang secara otomatis",
        "Mengakses Dashboard penjualan real-time",
        "Memuat rincian produk 'Buku Kalkulus Purcell Edisi 9'"
      ];
      const selectedEvent = mockEvents[Math.floor(Math.random() * mockEvents.length)];
      const randomUser = `Guest-${Math.floor(Math.random() * 9000 + 1000)}`;

      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];

      setLiveTrafficLogs(prev => [
        { time: timeStr, event: selectedEvent, user: randomUser, type: "SIMULATED_HIT" },
        ...prev
      ].slice(0, 15));
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  // Filtered Products for the Storefront Catalog
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = selectedCategory === 'All' || p.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // Cart Management Functions
  const handleAddToCart = (productId: string) => {
    setCart(prev => {
      const current = prev[productId] || 0;
      return { ...prev, [productId]: current + 1 };
    });
    // Add to Selected state automatically
    setSelectedCartItems(prev => {
      const next = new Set(prev);
      next.add(productId);
      return next;
    });
    triggerTrafficLog("Menambahkan barang ke keranjang", "ADD_TO_CART");
    setNotification("Berhasil ditambahkan ke keranjang!");
  };

  const updateCartQuantity = (productId: string, amount: number) => {
    setCart(prev => {
      const current = prev[productId] || 0;
      const nextQty = Math.max(0, current + amount);
      const next = { ...prev };
      if (nextQty === 0) {
        delete next[productId];
      } else {
        next[productId] = nextQty;
      }
      return next;
    });
    triggerTrafficLog(`Mengubah kuantitas produk id: ${productId}`, "QTY_UPDATED");
  };

  const removeCartItem = (productId: string) => {
    setCart(prev => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    triggerTrafficLog(`Menghapus produk id: ${productId} dari keranjang`, "REMOVE_CART");
  };

  const toggleSelectCartItem = (productId: string) => {
    setSelectedCartItems(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const toggleSelectAllCart = () => {
    const allInCartKeys = Object.keys(cart);
    if (selectedCartItems.size === allInCartKeys.length) {
      setSelectedCartItems(new Set());
    } else {
      setSelectedCartItems(new Set(allInCartKeys));
    }
  };

  // Notification helper
  const setNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  // Calculated Order Summary values
  const cartSummary = useMemo(() => {
    let itemPrices: Array<{ name: string; qty: number; total: number }> = [];
    let subtotal = 0;
    let itemCount = 0;

    (Object.entries(cart) as [string, number][]).forEach(([prodId, qty]) => {
      if (selectedCartItems.has(prodId)) {
        const p = products.find(prod => prod.id === prodId);
        if (p) {
          const total = p.price * qty;
          subtotal += total;
          itemCount += qty;
          itemPrices.push({ name: p.name, qty, total });
        }
      }
    });

    return {
      itemPrices,
      subtotal,
      itemCount
    };
  }, [cart, selectedCartItems, products]);

  // CSV Generator for Kelola Keuangan
  const handleExportCSV = () => {
    triggerTrafficLog("Audit ekspor catatan pendapatan ke dokumen CSV", "SECURE_AUDIT");
    const headers = "TANGGAL,ID TRANSAKSI,BARANG TERJUAL,NOMINAL_PENDAPATAN\n";
    const transactions = [
      "12 Agustus 2024,#TRX-8921A,45 Items,Rp 2.450.000",
      "11 Agustus 2024,#TRX-8920B,12 Items,Rp 850.000",
      "10 Agustus 2024,#TRX-8919C,89 Items,Rp 5.120.000",
      "09 Agustus 2024,#TRX-8918D,34 Items,Rp 1.890.000",
      "08 Agustus 2024,#TRX-8917E,112 Items,Rp 7.650.000"
    ].join("\n");

    const blob = new Blob([headers + transactions], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Catatan_Pendapatan_Malang_Preloved.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotification("Laporan CSV berhasil diunduh secara aman!");
  };

  // Demo Security Limiter Simulator
  const triggerSimulatedRequest = () => {
    setSimulatedRequestCount(prev => {
      const next = prev + 1;
      if (rateLimiter && next > 4) {
        // block
        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0];
        setSecurityLogs(prevLogs => [
          {
            timestamp: timeStr,
            event: "BLOCKED: Traffic spikes above rate limits. IP flagged as suspicious scraper",
            type: "THREAT_BLOCKED",
            ipAddress: "192.168.1.100"
          },
          ...prevLogs
        ]);
        setNotification("BLOCKED! Rate limit terlampaui. Modul keamanan memblokir IP.");
        return 0;
      }
      return next;
    });

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    setSecurityLogs(prevLogs => [
      {
        timestamp: timeStr,
        event: `Akses ping terverifikasi (${simulatedRequestCount + 1}/5). SHA-256 Integritas Data Aman`,
        type: "SECURE",
        ipAddress: "192.168.1.100"
      },
      ...prevLogs
    ]);
  };

  // CMS: Add new product
  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newProductName) {
      setNotification("Gagal: Nama produk wajib diisi!");
      return;
    }

    const nextId = `prod-${Date.now()}`;
    const newProd: Product = {
      id: nextId,
      name: newProductName,
      category: newProductCategory,
      subCategory: newProductSub,
      price: Number(newProductPrice) || 99000,
      originalPrice: Number(newProductOrigPrice) || undefined,
      image: newProductImg || "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=600",
      images: [newProductImg || "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=600"],
      rating: 4.8,
      reviewsCount: 1,
      soldCount: 0,
      description: newProductDesc || "Produk kualitas terbaik, diproduksi secara berkelanjutan untuk kelestarian ekosistem dan kesehatan pengguna.",
      tags: newProductTags.split(',').map(t => t.trim()),
      features: newProductFeatures.split(',').map(f => f.trim()),
      seller: {
        name: "EcoLiving Boutique",
        location: "Lowokwaru",
        verified: true,
        image: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=100"
      }
    };

    setProducts(prev => [newProd, ...prev]);
    setNotification("Produk baru berhasil ditambahkan ke katalog!");
    triggerTrafficLog(`Menambahkan produk baru via CMS: ${newProductName}`, "CMS_ADD_PRODUCT");

    // Reset Form
    setNewProductName('');
    setNewProductImg('');
    setNewProductDesc('');
  };

  // Switch Active view helper
  const changeScreenCustomer = (screen: 'storefront' | 'product-detail' | 'cart' | 'profile' | 'chat') => {
    if (!isLoggedIn && (screen === 'profile' || screen === 'chat')) {
      setShowAuthScreen(true);
      setNotification("Silakan masuk atau daftar terlebih dahulu untuk mengakses menu ini.");
      return;
    }
    setCartStep('cart_list');
    setCustomerScreen(screen);
    triggerTrafficLog(`Pindah ke layar pembeli: ${screen.toUpperCase()}`, "PAGE_NAVIGATION");
  };

  const changeScreenMerchant = (screen: 'analytics' | 'riwayat-penjualan' | 'profile' | 'cms-security' | 'chat') => {
    if (!isLoggedIn) {
      setShowAuthScreen(true);
      setNotification("Silakan masuk sebagai Mitra/Admin Toko terlebih dahulu.");
      return;
    }
    setMerchantScreen(screen);
    triggerTrafficLog(`Pindah ke layar merchant: ${screen.toUpperCase()}`, "PAGE_NAVIGATION");
  };

  // Authentication Handlers for Gate Separation
  const handleLoginSuccess = (loginRole: 'customer' | 'merchant', userData: { name: string; username: string }) => {
    setIsLoggedIn(true);
    setCurrentUser(userData);
    setRole(loginRole);
    setShowAuthScreen(false);
    localStorage.setItem('evg_is_logged_in', 'true');
    localStorage.setItem('evg_current_user', JSON.stringify(userData));
    localStorage.setItem('evg_logged_role', loginRole);
    setNotification(`Selamat Datang kembali, ${userData.name}!`);
    
    if (loginRole === 'customer') {
      setCustomerScreen('storefront');
    } else {
      setMerchantScreen('riwayat-penjualan');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setRole('customer');
    setShowAuthScreen(false);
    setCustomerScreen('storefront');
    localStorage.removeItem('evg_is_logged_in');
    localStorage.removeItem('evg_current_user');
    localStorage.removeItem('evg_logged_role');
    setNotification("Sesi Anda telah aman ditutup. Berada di mode penjelajah.");
  };

  if (showAuthScreen) {
    return (
      <div className="min-h-screen flex flex-col font-sans select-none bg-[#071411]" id="malangpreloved-app">
        <AuthGateway 
          onLoginSuccess={handleLoginSuccess} 
          triggerTrafficLog={triggerTrafficLog} 
          onCancel={() => setShowAuthScreen(false)}
        />
        {showNotification && (
          <div className="fixed bottom-6 right-6 bg-[#0e221d] text-white px-5 py-3 rounded-xl shadow-2xl border border-emerald-900/10 z-50 flex items-center gap-2 animate-fade-in">
            <Sparkles className="w-5 h-5 text-success-green animate-spin" />
            <span className="text-xs font-semibold">{showNotification}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans select-none" id="malangpreloved-app">
      
      {/* SECURE SESSION STATUS BAR & DEV PREVIEW SWITCHER */}
      <div className="bg-[#0e221d] text-white py-3 px-[16px] md:px-[40px] sticky top-0 z-50 shadow-md flex flex-wrap gap-4 items-center justify-between border-b border-[#0d3830]" id="role-hub-bar">
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <div className="bg-success-green/20 text-success-green p-1.5 rounded-full flex items-center justify-center border border-success-green/25">
                <ShieldCheck className="w-4 h-4 text-success-green" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[10px] font-black uppercase text-slate-300 tracking-wider">Sesi Aktif</p>
                  <span className="w-1.5 h-1.5 bg-success-green rounded-full animate-pulse"></span>
                </div>
                <p className="text-xs font-extrabold text-white">
                  {currentUser?.name} <span className="text-success-green font-mono">({role === 'customer' ? 'Pelanggan' : 'Mitra Admin'})</span>
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="bg-emerald-500/15 text-emerald-400 p-1.5 rounded-full flex items-center justify-center border border-emerald-500/20">
                <span className="material-symbols-outlined text-[18px]">eco</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[10px] font-black uppercase text-amber-400 tracking-wider">Mode Penguji (Tamu)</p>
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>
                </div>
                <p className="text-xs font-extrabold text-white">
                  Katalog Terbuka <span className="text-emerald-400 font-semibold">(Tamu Tanpa Sesi)</span>
                </p>
              </div>
            </>
          )}
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Screen Switches restricted by Role */}
          {role === 'customer' ? (
            <div className="flex gap-1 bg-[#122e28] p-0.5 rounded-full border border-outline-variant/30">
              <button
                onClick={() => changeScreenCustomer('storefront')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${customerScreen === 'storefront' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Storefront
              </button>
              <button
                onClick={() => changeScreenCustomer('product-detail')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${customerScreen === 'product-detail' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Detail Produk
              </button>
              <button
                onClick={() => changeScreenCustomer('cart')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${customerScreen === 'cart' ? 'bg-[#edfdf8]/20 text-white font-bold relative' : 'text-slate-400 hover:text-white'}`}
              >
                Cart ({Object.keys(cart).length})
              </button>
              <button
                onClick={() => changeScreenCustomer('profile')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${customerScreen === 'profile' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                User Profile
              </button>
              <button
                onClick={() => changeScreenCustomer('chat')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${customerScreen === 'chat' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Chat Hub
              </button>
            </div>
          ) : (
            <div className="flex gap-1 bg-[#122e28] p-0.5 rounded-full border border-outline-variant/30">
              <button
                onClick={() => changeScreenMerchant('riwayat-penjualan')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${merchantScreen === 'riwayat-penjualan' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Orders
              </button>
              <button
                onClick={() => changeScreenMerchant('analytics')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${merchantScreen === 'analytics' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Analytics
              </button>
              <button
                onClick={() => changeScreenMerchant('profile')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${merchantScreen === 'profile' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Merchant Profil
              </button>
              <button
                onClick={() => changeScreenMerchant('chat')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${merchantScreen === 'chat' ? 'bg-[#edfdf8]/20 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Inbox Chat
              </button>
              <button
                onClick={() => changeScreenMerchant('cms-security')}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-full transition-all ${merchantScreen === 'cms-security' ? 'bg-success-green/30 text-success-green font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                <Sparkles className="w-3 h-3 text-success-green" />
                CMS &amp; Admin
              </button>
            </div>
          )}

          <span className="text-gray-600">|</span>

          {/* Dynamic Login/Logout Button based on Session */}
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 px-4 py-1.5 bg-[#ba1a1a] hover:bg-red-700 text-white text-[11px] font-extrabold rounded-full transition-all shadow-sm active:scale-95 animate-fade-in"
              title="Keluar dari Malang Preloved"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Sesi</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setShowAuthScreen(true);
                triggerTrafficLog("Membuka Pintu Masuk / Daftar", "AUTH_NAVIGATE");
              }}
              className="flex items-center gap-1 px-4 py-1.5 bg-success-green hover:bg-[#8aec9a] text-[#002109] text-[11px] font-black rounded-full transition-all shadow-md active:scale-95 animate-pulse"
              title="Masuk / Daftar Akun"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Masuk / Daftar</span>
            </button>
          )}
        </div>
      </div>

      {/* FLOATING ACTION ALERTS */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 bg-primary-container text-white px-5 py-3 rounded-xl shadow-2xl border border-secondary/30 z-50 flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-5 h-5 text-success-green animate-spin" />
          <span className="text-xs font-semibold">{showNotification}</span>
        </div>
      )}

      {/* ----------------- PERSPECTIVE A: CUSTOMER PORTAL ----------------- */}
      {role === 'customer' && (
        <div className="flex-grow flex flex-col min-h-screen">
          
          {/* TOP DESIGN NAVIGATION BAR (As seen in the 7th Wireframe) */}
          <nav className="bg-surface/70 backdrop-blur-xl border-b border-outline-variant/30 sticky top-0 z-40 shadow-sm w-full py-4 bg-white/75" id="customer-nav">
            <div className="flex justify-between items-center w-full px-[16px] md:px-[40px] max-w-[1280px] mx-auto gap-4">
              <div className="flex items-center gap-8">
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); changeScreenCustomer('storefront'); }}
                  className="text-headline-md font-extrabold tracking-tight text-primary flex items-center gap-1.5"
                >
                  <span className="text-secondary font-black">Malang Preloved</span>
                </a>

                {/* Desktop Nav Links */}
                <div className="hidden md:flex gap-6 items-center">
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedLocationFilter('All');
                      setSearchTerm('');
                      changeScreenCustomer('storefront');
                      setNotification("Menampilkan Katalog Lengkap!");
                    }}
                    className={`hover:text-primary transition-colors text-label-md font-extrabold text-xs pb-0.5 ${customerScreen === 'storefront' && !showCategoriesModal && !showSustainableHub && !showGiftGuideModal && selectedCategory === 'All' ? 'text-[#006e2f] border-b-2 border-[#006e2f]' : 'text-on-surface-variant'}`}
                  >
                    Shop
                  </button>
                  <button
                    onClick={() => {
                      setShowCategoriesModal(true);
                      triggerTrafficLog("Membuka Modul Eksplorasi Kategori", "NAV_MODAL");
                    }}
                    className={`hover:text-[#006e2f] transition-colors text-label-md font-extrabold text-xs pb-0.5 ${showCategoriesModal ? 'text-[#006e2f] border-b-2 border-[#006e2f]' : 'text-on-surface-variant'}`}
                  >
                    Categories
                  </button>
                  <button
                    onClick={() => {
                      setShowSustainableHub(true);
                      triggerTrafficLog("Membuka Peta Rencana Keberlanjutan (Sustainable Hub)", "NAV_MODAL");
                    }}
                    className={`hover:text-[#006e2f] transition-colors text-label-md font-extrabold text-xs pb-0.5 ${showSustainableHub ? 'text-[#006e2f] border-b-2 border-[#006e2f]' : 'text-on-surface-variant'}`}
                  >
                    Sustainable
                  </button>
                  <button
                    onClick={() => {
                      setShowGiftGuideModal(true);
                      triggerTrafficLog("Memulai Wizard Panduan Kado Hijau (Gift Guide)", "NAV_MODAL");
                    }}
                    className={`hover:text-[#006e2f] transition-colors text-label-md font-extrabold text-xs pb-0.5 ${showGiftGuideModal ? 'text-[#006e2f] border-b-2 border-[#006e2f]' : 'text-on-surface-variant'}`}
                  >
                    Gift Guide
                  </button>
                </div>
              </div>

              {/* Central Search bar */}
              <div className="flex-1 max-w-md mx-4 hidden sm:block">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-full py-2 pl-11 pr-4 text-xs font-medium focus:ring-2 focus:ring-primary-container outline-none transition-all placeholder-on-surface-variant"
                    placeholder="Pencarian Produk..."
                  />
                </div>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => changeScreenCustomer('cart')}
                  className="p-2 hover:bg-surface-container-high rounded-full transition-colors relative"
                  aria-label="Keranjang"
                >
                  <ShoppingCart className="w-5 h-5 text-primary" />
                  {Object.keys(cart).length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-promo-red rounded-full"></span>
                  )}
                </button>
                <button
                  onClick={() => {
                    changeScreenCustomer('chat');
                    setNotification("Beralih ke Chat Hub!");
                  }}
                  className="p-2 hover:bg-surface-container-high rounded-full transition-colors relative"
                  aria-label="Room Chat"
                >
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <span className="absolute -top-1 -right-1 bg-[#ba1a1a] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">3</span>
                </button>
                <button
                  onClick={() => changeScreenCustomer('profile')}
                  className="p-2 hover:bg-surface-container-high rounded-full transition-colors"
                  aria-label="Akun Pengguna"
                >
                  <User className="w-5 h-5 text-primary" />
                </button>
              </div>
            </div>
          </nav>

          {/* CUSTOMER VIEWS SCREEN MANAGER */}
          <div className="flex-grow">
            
            {/* VIEW 1: STOREFRONT */}
            {customerScreen === 'storefront' && (
              <div className="animate-fade-in">
                {/* Hero Banner (7th layout) */}
                <section className="relative w-full h-[480px] md:h-[580px] flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 z-0">
                    <img
                      src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200"
                      alt="Nature's Touch Hero Background"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[#0e221d]/85 mix-blend-multiply"></div>
                  </div>
                  <div className="relative z-10 text-center max-w-2xl px-margin-mobile md:px-margin-desktop text-white">
                    <span className="inline-block py-1 px-4 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold mb-4 uppercase tracking-wider font-bold">
                      NEW COLLECTION
                    </span>
                    <h1 className="text-display-lg-mobile md:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight">
                      Preloved Malang
                    </h1>
                    <p className="text-sm md:text-base font-medium text-slate-200 mb-8 max-w-lg mx-auto leading-relaxed">
                      Temukan berbagai barang second/preloved berkualitas tinggi dari kalangan mahasiswa Malang. Hemat kantong, dukung kelestarian sirkular ekonomi!
                    </p>
                    <div className="flex gap-4 justify-center">
                      <button
                        onClick={() => {
                          const mainProduct = products.find(p => p.id === 'prod-hoodie-vintage');
                          if (mainProduct) {
                            setActiveProductId(mainProduct.id);
                            setCustomerScreen('product-detail');
                          }
                        }}
                        className="bg-white text-primary px-8 py-3.5 rounded-full text-xs font-bold hover:bg-surface-dim transition-all shadow-md active:scale-95"
                      >
                        Lihat Produk Utama
                      </button>
                    </div>
                  </div>
                </section>

                {/* Standard wrapper layout */}
                <div className="max-w-[1280px] mx-auto px-[16px] md:px-[40px] py-12 flex flex-col gap-12">
                  
                  {/* Horizontally scrollable "Nearby Essentials" (7th layout) */}
                  <section className="flex flex-col gap-4">
                    <div className="flex justify-between items-end mb-2">
                      <div>
                        <h2 className="text-xl font-bold text-primary">Nearby Essentials</h2>
                        <p className="text-xs text-on-surface-variant">Sustainably crafted goods available locally.</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setNotification("Menggulung katalog ke produk sebelumnya")}
                          className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container-high text-primary flex items-center justify-center transition-colors border border-outline-variant/30"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => setNotification("Menggulung katalog ke produk selanjutnya")}
                          className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container-high text-primary flex items-center justify-center transition-colors border border-outline-variant/30"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex overflow-x-auto hide-scrollbar gap-6 pb-2 snap-x">
                      {products.slice(0, 4).map((p) => (
                        <div
                          key={p.id}
                          className="min-w-[260px] md:min-w-[300px] bg-white rounded-2xl border border-outline-variant/20 overflow-hidden snap-start flex flex-col hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer"
                          onClick={() => {
                            setActiveProductId(p.id);
                            changeScreenCustomer('product-detail');
                          }}
                        >
                          <div className="relative h-48 bg-surface-container overflow-hidden">
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            {p.tags.includes("NEW") && (
                              <div className="absolute top-3 left-3 bg-secondary-container text-on-secondary-container text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                                Local
                              </div>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setNotification(`Produk ${p.name} disukai!`);
                              }}
                              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/85 backdrop-blur shadow flex items-center justify-center hover:text-promo-red transition-colors text-on-surface-variant"
                            >
                              <Heart className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="p-4 flex flex-col flex-grow">
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-on-surface-variant">{p.category}</p>
                            <h3 className="text-body-lg font-bold text-primary mt-1 line-clamp-1">{p.name}</h3>
                            <div className="flex justify-between items-center mt-auto pt-4 border-t border-outline-variant/10">
                              <span className="text-xs font-extrabold text-[#006e2f]">
                                Rp {p.price.toLocaleString('id-ID')}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToCart(p.id);
                                }}
                                className="w-8 h-8 rounded-full bg-surface-container-high hover:bg-primary-container hover:text-white text-primary flex items-center justify-center transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Preloved & Vintage Hub Banner (7th layout bento element) */}
                  <section className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-3xl bg-[#fbfdfb] border border-emerald-100 p-8 md:p-10 shadow-sm relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-50 rounded-full blur-2xl opacity-60"></div>
                    <div className="md:col-span-2 flex flex-col justify-center relative z-10">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#006e2f] text-[10px] font-black tracking-wider uppercase mb-3.5 self-start">
                        ✨ Dukung Fashion Berkelanjutan
                      </div>
                      <h2 className="text-2xl font-extrabold text-[#002109] mb-2 font-sans tracking-tight">Thrift &amp; Preloved Pilihan Berkualitas</h2>
                      <p className="text-[12.5px] text-slate-650 max-w-xl leading-relaxed mb-6">
                        Memilih pakaian preloved adalah langkah nyata menurunkan limbah tekstil <span className="font-semibold text-emerald-800">fast fashion</span>! Di sini, setiap helai pakaian secondhand disortir ketat, dicuci bersih (<span className="font-semibold">laundry-ready 100% steril</span>), dan divalidasi keasliannya. Tampil stylish bergaya vintage tanpa merusak bumi dan dompet Anda.
                      </p>
                      <div>
                        <a
                          href="#"
                          onClick={(e) => { e.preventDefault(); setNotification("Menampilkan panduan perawatan & sertifikasi higienis preloved kami!"); }}
                          className="inline-flex items-center gap-2 text-xs font-black text-[#006e2f] hover:text-black transition-colors underline underline-offset-4 decoration-emerald-300"
                        >
                          Kenapa Berbelanja Preloved Di Sini? <ArrowRight className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                    <div className="hidden md:block rounded-2xl overflow-hidden h-48 bg-slate-50 border border-slate-100 relative shadow-sm">
                      <img
                        src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=600"
                        alt="Aesthetic clothing rack for thrift preloved clothing"
                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 left-2 bg-[#002109]/80 backdrop-blur-xs text-white text-[8.5px] font-bold px-2 py-0.5 rounded-md">
                        100% Curated Thrift
                      </div>
                    </div>
                  </section>

                  {/* Main Grid: Filters + New Arrivals */}
                  <div className="flex flex-col md:flex-row gap-8">
                    
                    {/* Filter Sidebar */}
                    <aside className="w-full md:w-60 shrink-0 flex flex-col gap-6 bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm h-fit">
                      <div>
                        <h3 className="text-sm font-bold border-b border-outline-variant/30 pb-3 text-primary uppercase tracking-wider mb-4">
                          Kategori
                        </h3>
                        <div className="flex flex-col gap-1.5">
                          {['All', 'Accessories', 'Wellness', 'Home', 'Smart Home'].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => { setSelectedCategory(cat); triggerTrafficLog(`Memfilter kategori: ${cat}`, "FILTER"); }}
                              className={`text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCategory === cat ? 'bg-success-green text-primary font-bold' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
                            >
                              {cat === 'All' ? 'Semua Kategori' : cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold border-b border-outline-variant/30 pb-3 text-primary uppercase tracking-wider mb-4">
                          Lokasi Store
                        </h3>
                        <div className="flex flex-col gap-2">
                          {['All', 'Lowokwaru', 'Blimbing', 'Klojen', 'Sukun'].map((loc) => (
                            <label key={loc} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-on-surface-variant hover:text-primary transition-colors">
                              <input
                                type="radio"
                                name="location"
                                checked={selectedLocationFilter === loc}
                                onChange={() => setSelectedLocationFilter(loc)}
                                className="w-4 h-4 text-primary focus:ring-slate-300"
                              />
                              <span>{loc === 'All' ? 'Semua Lokasi' : loc}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold pb-2 text-primary uppercase tracking-wider">Rentang Harga</h3>
                        <div className="bg-[#edfdf8] p-3 rounded-xl border border-outline-variant/30 text-[11px] font-semibold text-on-[#006e2f] text-center">
                          Rp 50.000 - Rp 5.000.000
                        </div>
                      </div>
                    </aside>

                    {/* Product Grid Area */}
                    <div className="flex-grow">
                      <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-primary">New Arrivals</h2>
                        <p className="text-xs text-on-surface-variant">Menampilkan {filteredProducts.length} hasil</p>
                      </div>

                      {filteredProducts.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-3xl border border-outline-variant/10">
                          <AlertTriangle className="w-12 h-12 text-[#ba1a1a] mx-auto mb-3" />
                          <p className="text-sm font-bold text-primary">Tidak ada produk ditemukan</p>
                          <p className="text-xs text-on-surface-variant mt-1">Coba kata kunci pencarian lainnya.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                          {filteredProducts.map((p) => (
                            <div
                              key={p.id}
                              onClick={() => {
                                setActiveProductId(p.id);
                                changeScreenCustomer('product-detail');
                              }}
                              className="bg-white rounded-2xl border border-outline-variant/20 overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                            >
                              <div className="relative aspect-square overflow-hidden bg-slate-50">
                                <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                {p.originalPrice && (
                                  <div className="absolute top-2.5 left-2.5 bg-[#ffdad6] text-[#93000a] text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                                    Diskon
                                  </div>
                                )}
                              </div>
                              <div className="p-4 flex flex-col flex-grow">
                                <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider">{p.category}</span>
                                <h3 className="text-xs font-bold text-primary mt-1 line-clamp-1">{p.name}</h3>
                                <div className="mt-auto pt-3 flex flex-wrap justify-between items-center gap-1">
                                  <div>
                                    <span className="text-xs font-black text-primary block">
                                      Rp {p.price.toLocaleString('id-ID')}
                                    </span>
                                    {p.originalPrice && (
                                      <span className="text-[10px] text-on-surface-variant line-through">
                                        Rp {p.originalPrice.toLocaleString('id-ID')}
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAddToCart(p.id);
                                    }}
                                    className="w-8 h-8 rounded-full bg-success-green hover:bg-[#006e2f] text-primary flex items-center justify-center transition-colors shadow-sm"
                                  >
                                    <ShoppingCart className="w-4 h-4 text-white" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            )}

            {/* VIEW 2: PRODUCT DETAIL PAGE */}
            {customerScreen === 'product-detail' && (
              <div className="max-w-[1280px] mx-auto px-[16px] md:px-[40px] py-12 animate-fade-in">
                <button
                  onClick={() => changeScreenCustomer('storefront')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary mb-6 hover:text-[#006e2f] transition-all bg-[#e7f7f2] px-4 py-2 rounded-full"
                >
                  <ChevronLeft className="w-4 h-4" /> Kembali Belanja
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Gallery */}
                  <div className="lg:col-span-7 flex flex-col gap-4 animate-slide-up">
                    <div className="w-full aspect-square rounded-3xl overflow-hidden bg-white border border-outline-variant/30 shadow-sm relative group">
                      <img 
                        src={(activeProduct.images && activeProduct.images[activeImageIndex]) || activeProduct.image} 
                        alt={activeProduct.name} 
                        className="w-full h-full object-cover transition-all duration-300 transform group-hover:scale-105" 
                      />
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="bg-success-green text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">PRELOVED</span>
                        <span className="bg-white/90 backdrop-blur text-primary text-[10px] font-bold px-3 py-1 rounded-full border border-outline-variant/30 shadow">Malang Mahasiswa</span>
                      </div>
                    </div>

                    {/* Carousel Thumbnail strip */}
                    <div className="flex gap-3 overflow-x-auto pb-1.5 pt-0.5">
                      {((activeProduct.images && activeProduct.images.length > 0) ? activeProduct.images : [activeProduct.image]).map((imgUrl, index) => (
                        <button 
                          key={index}
                          onClick={() => setActiveImageIndex(index)}
                          className={`w-20 h-20 rounded-2xl overflow-hidden shrink-0 transition-all duration-200 p-0.5 ${
                            activeImageIndex === index 
                              ? 'ring-2 ring-primary border-transparent scale-95 shadow-md' 
                              : 'border border-outline-variant/30 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={imgUrl} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover rounded-xl" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Info Column */}
                  <div className="lg:col-span-12 lg:-mt-2 xl:col-span-5 flex flex-col gap-6 animate-slide-up">
                    <div>
                      <div className="flex items-center gap-1 text-[11px] font-medium text-on-surface-variant uppercase tracking-wider mb-2">
                        <span>{activeProduct.category}</span>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                        <span className="text-[#006e2f]">{activeProduct.subCategory}</span>
                      </div>
                      <h1 className="text-2xl md:text-3xl font-extrabold text-primary leading-tight tracking-tight">
                        {activeProduct.name}
                      </h1>

                      <div className="flex items-baseline gap-4 mt-3">
                        <span className="text-2xl font-black text-primary">
                          Rp {activeProduct.price.toLocaleString('id-ID')}
                        </span>
                        {activeProduct.originalPrice && (
                          <span className="text-sm font-semibold text-on-surface-variant line-through">
                            Rp {activeProduct.originalPrice.toLocaleString('id-ID')}
                          </span>
                        )}
                      </div>

                      {/* Mock rating */}
                      <div className="flex items-center gap-2 mt-3">
                        <div className="flex text-success-green">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className="w-4 h-4 fill-success-green text-success-green" />
                          ))}
                        </div>
                        <span className="text-xs font-semibold text-on-surface-variant">
                          ({activeProduct.reviewsCount} Ulasan)
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs font-semibold text-success-green">Terjual {activeProduct.soldCount}+</span>
                      </div>
                    </div>

                    <div className="border-t border-b border-outline-variant/20 py-5 my-1">
                      <h3 className="text-xs font-bold text-primary mb-2 uppercase tracking-wider">Deskrisi Produk</h3>
                      <p className="text-xs text-on-surface-variant leading-relaxed text-justify">
                        {activeProduct.description}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {activeProduct.features.map((feat, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                            <span className="w-1.5 h-1.5 bg-[#28a551] rounded-full inline-block"></span>
                            {feat}
                          </li>
                        ))}
                      </ul>
                    </div>                    {/* Seller Banner */}
                    <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between font-sans">
                      <div className="flex items-center gap-3">
                        <img
                          src={activeProduct.seller.image}
                          alt="Seller logo"
                          className="w-12 h-12 rounded-full object-cover border-2 border-white"
                        />
                        <div>
                          <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                            {activeProduct.seller.name}
                            <span className="material-symbols-outlined text-success-green text-[16px] filled">verified</span>
                          </p>
                          <p className="text-[10px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[12px]">location_on</span>
                            {activeProduct.seller.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => {
                            setChatAttachment({
                              type: 'product',
                              id: activeProduct.id,
                              name: activeProduct.name,
                              image: activeProduct.image,
                              priceOrStatus: `Rp ${activeProduct.price.toLocaleString('id-ID')}`
                            });
                            changeScreenCustomer('chat');
                          }}
                          className="flex-grow sm:flex-none text-[11px] font-bold bg-[#edfdf8] hover:bg-emerald-100 text-[#006e2f] border border-[#9af7a8]/30 px-3.5 py-1.5 rounded-full transition-colors flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Tanya Penjual
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSellerToShow({
                              ...activeProduct.seller,
                              productId: activeProduct.id // save current product context too
                            });
                            triggerTrafficLog(`Melihat Informasi Toko Pembeli: ${activeProduct.seller.name}`, "SHOW_SELLER_POPUP");
                          }}
                          className="flex-grow sm:flex-none text-[11px] font-bold border border-outline-variant hover:bg-slate-50 text-slate-800 px-3.5 py-1.5 rounded-full transition-colors flex items-center justify-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[14px]">storefront</span> Kunjungi Toko
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-4 mt-2">
                      <button
                        onClick={() => handleAddToCart(activeProduct.id)}
                        className="flex-1 bg-[#e7f7f2] hover:bg-[#dcece7] text-[#006e2f] font-bold text-xs py-4 px-6 rounded-xl border border-[#97f4a5] flex justify-center items-center gap-2 transition-all active:scale-95"
                      >
                        <ShoppingCart className="w-4 h-4" /> Masukkan Keranjang
                      </button>
                      <button
                        onClick={() => {
                          handleAddToCart(activeProduct.id);
                          changeScreenCustomer('cart');
                          setNotification("Berhasil masuk ke checkout!");
                        }}
                        className="flex-1 bg-[#0e221d] hover:bg-[#000705] text-white font-bold text-xs py-4 px-6 rounded-xl flex justify-center items-center gap-1.5 transition-all active:scale-95 shadow-lg"
                      >
                        Beli Sekarang <ArrowRight className="w-4 h-4 text-white" />
                      </button>
                    </div>

                    {/* Trust indicators */}
                    <div className="grid grid-cols-3 gap-2 py-4 border-t border-outline-variant/20 text-center text-[10px] font-bold text-on-surface-variant">
                      <div className="flex flex-col items-center gap-1">
                        <span className="material-symbols-outlined text-[20px] text-success-green">local_shipping</span>
                        <span className="uppercase tracking-wider">Gratis Ongkir</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <span className="material-symbols-outlined text-[20px] text-primary">verified_user</span>
                        <span className="uppercase tracking-wider">Garansi Resmi</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <span className="material-symbols-outlined text-[20px] text-primary">replay</span>
                        <span className="uppercase tracking-wider">Retur 7 Hari</span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* VIEW 3: SHOPPING CART */}
            {customerScreen === 'cart' && (
              <div className="max-w-[1280px] mx-auto px-[16px] md:px-[40px] py-12 animate-fade-in" id="cart-screen">
                <h1 className="text-xl md:text-2xl font-black text-primary mb-6 flex items-center gap-2">
                  <ShoppingCart className="w-6 h-6 text-on-secondary-container" />
                  Keranjang Belanja
                </h1>

                {Object.keys(cart).length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-3xl border border-outline-variant/10">
                    <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-sm font-bold text-primary">Keranjang belanja Anda kosong</p>
                    <p className="text-xs text-on-surface-variant mt-1 mb-8">Mulailah mengeksplorasi pilihan ramah lingkungan kami!</p>
                    <button
                      onClick={() => changeScreenCustomer('storefront')}
                      className="bg-[#006e2f] text-white px-6 py-2.5 rounded-full text-xs font-bold transition-all"
                    >
                      Mulai Belanja
                    </button>
                  </div>
                ) : cartStep === 'checkout_payment' ? (
                  <CheckoutPaymentFlow
                    cartSummary={cartSummary}
                    recipientName={recipientName}
                    setRecipientName={setRecipientName}
                    recipientPhone={recipientPhone}
                    setRecipientPhone={setRecipientPhone}
                    shippingAddress={shippingAddress}
                    setShippingAddress={setShippingAddress}
                    selectedCourier={selectedCourier}
                    setSelectedCourier={setSelectedCourier}
                    selectedPaymentMethod={selectedPaymentMethod}
                    setSelectedPaymentMethod={setSelectedPaymentMethod}
                    selectedBank={selectedBank}
                    setSelectedBank={setSelectedBank}
                    paymentTimer={paymentTimer}
                    setPaymentTimer={setPaymentTimer}
                    onCancel={() => setCartStep('cart_list')}
                    onConfirmSuccess={() => {
                      triggerTrafficLog(`Menyelesaikan Pembayaran via ${selectedPaymentMethod.toUpperCase()} senilai Rp ${cartSummary.subtotal.toLocaleString('id-ID')}`, "PAYMENT_VERIFIED");
                      const newId = `#ORD-2026-${Math.floor(Math.random() * 899 + 100)}`;
                      const checkoutItem = cartSummary.itemPrices[0];
                      const newOrder: Order = {
                        id: newId,
                        productName: checkoutItem ? checkoutItem.name : "Pembelian Produk Malang Preloved",
                        productImage: checkoutItem ? (products.find(p => p.name === checkoutItem.name)?.image || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=200") : "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=200",
                        status: selectedPaymentMethod === 'bank_transfer' || selectedPaymentMethod === 'qris' ? 'Pending' : 'Diproses', // Pending waiting for bank verification, or Diproses for COD directly
                        transactionId: `TRX-${Math.floor(Math.random()*89999 + 10000)}Y`,
                        deliveryDate: "Estimasi 2 Hari",
                        price: cartSummary.subtotal,
                        paymentMethod: selectedPaymentMethod,
                        bankName: selectedPaymentMethod === 'bank_transfer' ? selectedBank : undefined,
                        recipientName: recipientName,
                        recipientPhone: recipientPhone,
                        shippingAddress: shippingAddress,
                        courier: selectedCourier,
                        notes: `Pesanan dibuat via platform Malang Preloved. Pengiriman aman dengan kurir ${selectedCourier}.`
                      };
                      setOrders(prev => [newOrder, ...prev]);
                      setCart({});
                      setSelectedCartItems(new Set());
                      setCartStep('cart_list');
                      setCustomerScreen('profile');
                      setNotification("Pembayaran Sukses Diverifikasi! Pesanan Anda sedang diproses oleh mitra.");
                    }}
                  />
                ) : (
                  <div className="flex flex-col lg:flex-row gap-8">
                    
                    {/* Items List */}
                    <div className="flex-grow flex flex-col gap-4">
                      
                      {/* Select All Row */}
                      <div className="flex justify-between items-center p-4 bg-white rounded-2xl border border-outline-variant/20 smooth-shadow">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCartItems.size === Object.keys(cart).length}
                            onChange={toggleSelectAllCart}
                            className="w-5 h-5 rounded border-outline-variant text-[#006e2f] focus:ring-[#006e2f]"
                          />
                          <span className="text-xs font-bold text-primary">Pilih Semua ({Object.keys(cart).length} item)</span>
                        </label>
                        <button
                          onClick={() => {
                            setCart({});
                            setSelectedCartItems(new Set());
                            setNotification("Katalog keranjang dibersihkan!");
                          }}
                          className="text-[#ba1a1a] hover:text-red-700 text-xs font-semibold flex items-center gap-1"
                        >
                          <Trash2 className="w-4 h-4" /> Hapus Semua
                        </button>
                      </div>

                      {/* Map items */}
                      {Object.entries(cart).map(([pId, qty]) => {
                        const product = products.find(p => p.id === pId);
                        if (!product) return null;

                        return (
                          <div
                            key={pId}
                            className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-3xl border transition-all ${selectedCartItems.has(pId) ? 'bg-[#edfdf8]/30 border-secondary/20 shadow-sm' : 'bg-white border-outline-variant/20'}`}
                          >
                            <div className="flex items-center gap-3 shrink-0">
                              <input
                                type="checkbox"
                                checked={selectedCartItems.has(pId)}
                                onChange={() => toggleSelectCartItem(pId)}
                                className="w-5 h-5 rounded border-outline-variant text-[#006e2f] focus:ring-[#006e2f] cursor-pointer"
                              />
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-20 h-20 rounded-xl object-cover border border-outline-variant/10"
                              />
                            </div>

                            <div className="flex-grow min-w-0">
                              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">{product.category}</p>
                              <h3 className="text-sm font-extrabold text-[#000705] truncate mt-0.5">{product.name}</h3>
                              <p className="text-xs font-bold text-primary-container mt-2">Rp {product.price.toLocaleString('id-ID')}</p>
                            </div>

                            <div className="flex items-center gap-4 justify-between w-full sm:w-auto mt-4 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100">
                              <button
                                onClick={() => setNotification(`Disimpan ke daftar keinginan!`)}
                                className="text-on-surface-variant hover:text-[#ba1a1a] transition-colors"
                              >
                                <Heart className="w-4 h-4" />
                              </button>
                              
                              <div className="flex items-center bg-[#e7f7f2] rounded-lg border border-outline-variant/30 select-none">
                                <button
                                  onClick={() => updateCartQuantity(pId, -1)}
                                  className="p-1 px-2 text-primary font-bold hover:bg-emerald-100 rounded-l-lg"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-10 text-center text-xs font-bold text-primary">{qty}</span>
                                <button
                                  onClick={() => updateCartQuantity(pId, 1)}
                                  className="p-1 px-2 text-primary font-bold hover:bg-emerald-100 rounded-r-lg"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <button
                                onClick={() => removeCartItem(pId)}
                                className="bg-slate-50 hover:bg-slate-100 p-2 rounded-full text-slate-400 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Order Summary Sidebar */}
                    <aside className="w-full lg:w-[380px] shrink-0 animate-slide-up">
                      <div className="bg-[#e7f7f2]/50 p-6 rounded-3xl border border-outline-variant/20 sticky top-24 smooth-shadow">
                        <h2 className="text-sm font-bold border-b border-outline-variant/30 pb-3 uppercase tracking-wider text-primary mb-4">
                          Ringkasan Belanja
                        </h2>

                        <div className="space-y-3 mb-6">
                          {cartSummary.itemPrices.map((item, id) => (
                            <div key={id} className="flex justify-between items-center text-xs text-on-surface-variant gap-4">
                              <span className="truncate">{item.name} ({item.qty}x)</span>
                              <span className="font-bold text-primary whitespace-nowrap">Rp {item.total.toLocaleString('id-ID')}</span>
                            </div>
                          ))}
                          
                          {cartSummary.itemPrices.length === 0 && (
                            <p className="text-[11px] text-gray-400 italic">Pilih barang di atas untuk proses beli</p>
                          )}

                          <hr className="border-outline-variant/20 my-2" />

                          <div className="flex justify-between items-center text-xs">
                            <span className="text-on-surface-variant font-medium">Subtotal ({cartSummary.itemCount} Barang)</span>
                            <span className="font-extrabold text-primary">Rp {cartSummary.subtotal.toLocaleString('id-ID')}</span>
                          </div>

                          <div className="flex justify-between items-center text-xs text-slate-500">
                            <span>Estimasi Ongkos Kirim</span>
                            <span>Gratis Keamanan</span>
                          </div>
                        </div>

                        <div className="bg-[#dcece7] p-4 rounded-2xl border border-outline-variant/30 mb-6 flex justify-between items-end">
                          <span className="text-xs font-bold text-primary">Total Harga</span>
                          <span className="text-lg font-black text-primary">
                            Rp {cartSummary.subtotal.toLocaleString('id-ID')}
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            if (!isLoggedIn) {
                              setShowAuthScreen(true);
                              setNotification("Silakan masuk atau pendaftaran terlebih dahulu untuk menyelesaikan transaksi.");
                              return;
                            }
                            if (cartSummary.itemCount === 0) {
                              setNotification("Gagal: Pilih minimal satu produk!");
                              return;
                            }
                            setCartStep('checkout_payment');
                            setPaymentTimer(300); // 5 menit countdown
                            triggerTrafficLog(`Memulai Formulir Rincian Pembayaran senilai Rp ${cartSummary.subtotal.toLocaleString('id-ID')}`, "CHECKOUT_INITIATED");
                            setNotification("Silakan isi rincian alamat tujuan dan tentukan metode pembayaran hibrida Anda.");
                          }}
                          disabled={cartSummary.itemCount === 0}
                          className="w-full py-4 bg-[#0e221d] hover:bg-black text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md active:scale-95 disabled:opacity-50"
                        >
                          Beli Sekarang ({cartSummary.itemCount}) <ChevronRight className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </aside>

                  </div>
                )}
              </div>
            )}

            {/* VIEW 4: USER PROFILE SCREEN */}
            {customerScreen === 'profile' && (
              activeProfileSubTab ? (
                <UserProfileSettingsDetail
                  activeTab={activeProfileSubTab}
                  onClose={() => setActiveProfileSubTab(null)}
                  onTabChange={(tab) => setActiveProfileSubTab(tab)}
                  orders={orders}
                  setOrders={setOrders}
                  recipientName={recipientName}
                  setRecipientName={setRecipientName}
                  recipientPhone={recipientPhone}
                  setRecipientPhone={setRecipientPhone}
                  shippingAddress={shippingAddress}
                  setShippingAddress={setShippingAddress}
                  setNotification={setNotification}
                  triggerTrafficLog={triggerTrafficLog}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                />
              ) : (
                <div className="max-w-[1280px] mx-auto px-[16px] md:px-[40px] py-12 animate-fade-in" id="profile-screen">
                  
                  {/* User Card */}
                  <section className="bg-surface-container-low rounded-3xl p-6 md:p-10 flex flex-col md:flex-row items-center gap-6 md:gap-8 border border-outline-variant/20 shadow-sm">
                    <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-white shadow flex-shrink-0">
                      <img
                        src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200"
                        alt="User profile avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2 flex-grow">
                      <h1 className="text-xl md:text-2xl font-black text-primary">{currentUser?.name || recipientName || 'Romy Satriawan'}</h1>
                      <p className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                        ID User: <span className="font-mono bg-white px-2 py-0.5 rounded text-primary border border-outline-variant/20">USR-{currentUser?.username?.split('@')[0]?.toUpperCase() || 'ROMY'}-MX</span>
                      </p>
                      <div className="mt-2 bg-[#97f4a5] text-primary px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shadow-sm">
                        <span className="material-symbols-outlined text-[14px]">verified</span>
                        Verified Account
                      </div>
                    </div>
                  </section>

                  {/* Sub Menu Grid */}
                  <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-[40px]">
                    
                    {[
                      { title: "Akun dan Keamanan", desc: "Kelola kata sandi, 2FA, dan sesi aktif secara aman", icon: "shield_person" },
                      { title: "Riwayat Transaksi", desc: "Lihat nota, struk pembayaran, dan status barang", icon: "receipt_long" },
                      { title: "Alamat", desc: "Kelola lokasi pengantaran utama dan kurir pilihan", icon: "home_pin" },
                      { title: "Pusat Bantuan", desc: "Hubungi Customer Service atau cari panduan", icon: "support_agent" },
                      { title: "Pembayaran", desc: "Kelola kartu kredit, dompet digital, dan data bank", icon: "payments" },
                      { title: "Informasi dan Kebijakan", desc: "Regulasi transaksi, panduan privasi & retur produk", icon: "policy" }
                    ].map((menu, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          const mapper: { [key: string]: string } = {
                            "Akun dan Keamanan": "akun",
                            "Riwayat Transaksi": "transaksi",
                            "Alamat": "alamat",
                            "Pusat Bantuan": "bantuan",
                            "Pembayaran": "pembayaran",
                            "Informasi dan Kebijakan": "kebijakan"
                          };
                          setActiveProfileSubTab(mapper[menu.title] || null);
                          triggerTrafficLog(`Buyer membuka sub-tab pengaturan: ${menu.title}`, "BUYER_ACTION");
                        }}
                        className="group flex p-5 bg-white rounded-2xl border border-outline-variant/20 hover:border-emerald-600 transition-all cursor-pointer shadow-sm hover:shadow hover:-translate-y-1"
                      >
                      <div className="w-10 h-10 rounded-full bg-slate-150 flex items-center justify-center text-primary group-hover:bg-[#0e221d] group-hover:text-white transition-all mr-4 bg-[#e7f7f2] shrink-0">
                        <span className="material-symbols-outlined text-[18px]">{menu.icon}</span>
                      </div>
                      <div className="flex-grow">
                        <h3 className="text-xs font-extrabold text-[#000705] group-hover:text-[#006e2f] transition-all">{menu.title}</h3>
                        <p className="text-[11px] text-gray-500 mt-1">{menu.desc}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 self-center group-hover:text-primary transition-all" />
                    </div>
                  ))}

                </section>

                {/* List status transaksi & Cs support */}
                <section className="mt-12 bg-white rounded-3xl p-6 border border-outline-variant/20 shadow-sm font-sans">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <h2 className="text-sm font-black text-[#000705] tracking-wide uppercase">Daftar Transaksi Aktif</h2>
                      <p className="text-[11px] text-gray-500 mt-0.5">Pantau status pesanan harian Anda dan konsultasikan langsung ke CS</p>
                    </div>
                    <button
                      onClick={() => {
                        setChatAttachment({
                          type: 'order',
                          id: 'CS-HELP-SUPPORT',
                          name: 'Pusat Bantuan Umum',
                          image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100',
                          priceOrStatus: 'Akun & Transaksi'
                        });
                        changeScreenCustomer('chat');
                      }}
                      className="text-[10px] font-extrabold bg-[#edfdf8] hover:bg-emerald-100 text-[#006e2f] px-3 py-1.5 rounded-full border border-[#97f4a5] flex items-center gap-1 transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5 animate-bounce text-success-green" /> Hubungi CS Pusat
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {orders.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-4 text-center">Belum ada riwayat transaksi aktif.</p>
                    ) : (
                      orders.map((o) => (
                        <div key={o.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50/70 border border-slate-100 hover:border-[#9af7a8]/50 rounded-2xl transition-colors gap-4 animate-fade-in">
                          <div className="flex items-center gap-3">
                            <img src={o.productImage} alt={o.productName} className="w-12 h-12 rounded-xl object-cover border" />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap font-sans">
                                <span className="text-[10px] font-mono font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded text-primary">{o.id}</span>
                                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${o.status === 'Dikirim' ? 'bg-[#edfdf8] text-success-green' : 'bg-amber-50 text-amber-700'}`}>{o.status}</span>
                              </div>
                              <h4 className="text-xs font-black text-primary mt-1">{o.productName}</h4>
                              <p className="text-[10px] font-semibold text-slate-500 mt-0.5">Total: Rp {o.price.toLocaleString('id-ID')}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setChatAttachment({
                                type: 'order',
                                id: o.id,
                                name: `Pesanan: ${o.productName}`,
                                image: o.productImage,
                                priceOrStatus: `Status: ${o.status} | ID: ${o.id}`
                              });
                              changeScreenCustomer('chat');
                            }}
                            className="bg-[#0e221d] hover:bg-black text-white px-3.5 py-1.5 rounded-full text-[10px] font-extrabold transition-all flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-white animate-spin-slow" /> Tanya CS
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
              )
            )}

            {/* VIEW 5: CUSTOMER CHAT SYSTEM */}
            {customerScreen === 'chat' && (
              <div className="max-w-[1280px] mx-auto px-[16px] md:px-[40px] py-12 animate-fade-in animate-fade-in" id="customer-chat-container">
                <ChatSystem
                  role="customer"
                  onBack={() => changeScreenCustomer('storefront')}
                  initialAttachment={chatAttachment}
                  clearAttachment={() => setChatAttachment(null)}
                  triggerTrafficLog={triggerTrafficLog}
                  setNotification={(msg) => setNotification(msg)}
                />
              </div>
            )}

            {/* INTERACTIVE CUSTOM OVERLAYS */}
            {selectedSellerToShow && (
              <SellerPopup
                seller={selectedSellerToShow}
                products={products}
                onClose={() => setSelectedSellerToShow(null)}
                onSelectProduct={(id) => {
                  setActiveProductId(id);
                  setCustomerScreen('product-detail');
                  setNotification("Membuka detail produk dari mitra toko ini.");
                }}
                onAddToCart={(id) => handleAddToCart(id)}
              />
            )}

            {showCategoriesModal && (
              <CategoriesModal
                onClose={() => setShowCategoriesModal(false)}
                onSelectCategory={(catName) => {
                  setSelectedCategory(catName);
                  setCustomerScreen('storefront');
                  setNotification(`Daftar produk difilter: Kategori ${catName}`);
                }}
              />
            )}

            {showSustainableHub && (
              <SustainableHub
                onClose={() => setShowSustainableHub(false)}
                onEnableEcoFilter={() => {
                  setSelectedCategory('Wellness'); // Focuses wellness which contains organic products
                  setCustomerScreen('storefront');
                  setNotification("Menampilkan produk berfokus kebugaran dan alami (Wellness & Eco).");
                }}
              />
            )}

            {showGiftGuideModal && (
              <GiftGuideWizard
                products={products}
                onClose={() => setShowGiftGuideModal(false)}
                onSelectProduct={(id) => {
                  setActiveProductId(id);
                  setCustomerScreen('product-detail');
                  setNotification("Membuka detail produk rekomendasi kado.");
                }}
                onAddToCart={(id) => handleAddToCart(id)}
              />
            )}

          </div>

          {/* SIMPLIFIED ACCESSIBLE FOOTER (7th mockup screen) */}
          <footer className="bg-surface-container-highest py-[40px] px-margin-desktop border-t border-outline-variant/30 mt-auto bg-slate-100">
            <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-on-surface-variant text-center md:text-left">
              <div className="flex flex-col gap-1.5 font-bold">
                <span className="text-[#006e2f] text-sm">Malang Preloved</span>
                <span>© 2026 Malang Preloved Commerce. Built for Sustainability.</span>
              </div>
              <div className="flex flex-wrap gap-6 justify-center">
                <a href="#" className="hover:underline">Privacy Policy</a>
                <a href="#" className="hover:underline">Terms of Service</a>
                <a href="#" className="hover:underline">Shipping Info</a>
                <a href="#" className="hover:underline text-[#006e2f]">Hubungi CS</a>
              </div>
            </div>
          </footer>

        </div>
      )}

      {/* ----------------- PERSPECTIVE B: MERCHANT PORTAL ----------------- */}
      {role === 'merchant' && (
        <div className="flex-grow flex flex-col md:flex-row min-h-screen">
          
          {/* SECURE SIDE DESKTOP NAVIGATION SIDEBAR (Mockup 1 & 6) */}
          <aside className="w-full md:w-64 bg-surface-container-low border-r border-outline-variant/20 shadow-md flex flex-col pt-6 shrink-0 z-10" id="merchant-sidebar">
            <div className="px-6 mb-8 flex justify-between items-center md:block">
              <div>
                <h1 className="text-lg font-black text-[#000705]">Malang Preloved</h1>
                <p className="text-[10px] uppercase tracking-wider text-[#006e2f] font-semibold">Merchant Portal</p>
              </div>
              <div className="bg-success-green/20 text-success-green px-2.5 py-0.5 rounded-full text-[9px] font-bold flex items-center md:hidden">
                AKTIF
              </div>
            </div>

            <nav className="flex-grow flex flex-col gap-1 px-3">
              <button
                onClick={() => changeScreenMerchant('riwayat-penjualan')}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${merchantScreen === 'riwayat-penjualan' ? 'bg-[#9af7a8] text-[#002109]' : 'text-on-surface-variant hover:bg-white'}`}
              >
                <ClipboardList className="w-4 h-4" />
                <span>Riwayat Penjualan</span>
              </button>

              <button
                onClick={() => changeScreenMerchant('analytics')}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${merchantScreen === 'analytics' ? 'bg-[#9af7a8] text-[#002109]' : 'text-on-surface-variant hover:bg-white'}`}
              >
                <LineChart className="w-4 h-4" />
                <span>Kelola Keuangan</span>
              </button>

              <button
                onClick={() => changeScreenMerchant('profile')}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${merchantScreen === 'profile' ? 'bg-[#9af7a8] text-[#002109]' : 'text-on-surface-variant hover:bg-white'}`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Profil Merchant</span>
              </button>

              <button
                onClick={() => changeScreenMerchant('chat')}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${merchantScreen === 'chat' ? 'bg-[#9af7a8] text-[#002109]' : 'text-on-surface-variant hover:bg-white'}`}
              >
                <div className="relative">
                  <MessageSquare className="w-4 h-4" />
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-[#ba1a1a] rounded-full animate-ping"></span>
                </div>
                <span>Inbox Chat Customer</span>
                <span className="ml-auto bg-[#ba1a1a] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">1</span>
              </button>

              <button
                onClick={() => changeScreenMerchant('cms-security')}
                className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-xs font-extrabold tracking-wide transition-all ${merchantScreen === 'cms-security' ? 'bg-primary-container text-white shadow-lg' : 'text-emerald-700 bg-white border border-outline-variant/20 hover:bg-emerald-50'}`}
              >
                <Sparkles className="w-4 h-4 animate-bounce text-success-green" />
                <span>CMS &amp; Keamanan</span>
              </button>
            </nav>

            {/* Sidebar bottom */}
            <div className="mt-auto p-4 border-t border-outline-variant/20 flex flex-col gap-2">
              <button
                onClick={() => {
                  setRole('customer');
                  setCustomerScreen('storefront');
                  setNotification("Dialihkan ke Katalog Storefront!");
                }}
                className="w-full bg-[#0e221d] hover:bg-[#000705] text-white py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <Globe className="w-3.5 h-3.5" />
                Buka Storefront
              </button>
              <p className="text-[9px] text-center text-slate-400 font-bold tracking-wide">SSL SECURED CONNECTION</p>
            </div>
          </aside>

          {/* MERCHANT MAIN CANVAS WORKSPACE */}
          <main className="flex-1 min-w-0 p-[16px] md:p-[40px] max-w-[1280px] mx-auto w-full md:w-auto flex flex-col">
            
            {/* Header / Top profile bar */}
            <header className="flex justify-between items-center border-b border-outline-variant/10 pb-4 mb-6" id="merchant-topbar">
              <div>
                <h2 className="text-xl font-extrabold text-[#000705] tracking-tight">
                  {merchantScreen === 'riwayat-penjualan' && "Riwayat Penjualan"}
                  {merchantScreen === 'analytics' && "Kelola Keuangan"}
                  {merchantScreen === 'profile' && "Profil Toko (Eco-Living Boutique)"}
                  {merchantScreen === 'chat' && "Inbox Chat Hubungan Pelanggan"}
                  {merchantScreen === 'cms-security' && "Panel Manajemen Konten & Admin"}
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">Sistem Admin Hub Malang Preloved Partner</p>
              </div>

              {/* User badge */}
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-primary">{currentUser?.name || recipientName || 'Romy Satriawan'}</p>
                  <p className="text-[9px] font-bold text-slate-400">{role === 'merchant' ? 'Mitra Admin' : 'Pelanggan'}</p>
                </div>
                <div className="w-9 h-9 rounded-full overflow-hidden border border-outline-variant/20 bg-slate-100">
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" alt="Admin Headshot" className="w-full h-full object-cover" />
                </div>
              </div>
            </header>

            {/* SCREEN VIEW SECTION */}

            {/* SCREEN B1: SALES HISTORY (1st Layout) */}
            {merchantScreen === 'riwayat-penjualan' && (
              <div className="animate-fade-in space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h3 className="text-sm font-black text-[#002109]">Kelola Pesanan &amp; Verifikasi Transaksi Masuk</h3>
                    <p className="text-[11px] text-slate-500">Klik baris pesanan untuk menyetujui, mengemas produk hijau, atau menugaskan kurir motor listrik.</p>
                  </div>
                  <button
                    onClick={() => setNotification("Daftar pesanan diperbarui otomatis!")}
                    className="bg-white hover:bg-slate-50 border border-outline-variant/30 text-xs px-4 py-2 rounded-full font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 self-start sm:self-center"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" /> Refresh List Data
                  </button>
                </div>

                {/* Main Detailed Orders Table */}
                <div className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden overflow-x-auto">
                  <table className="w-full text-left font-sans text-xs min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-outline-variant/20">
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500">ID & Penerima</th>
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500">Produk yang Dibeli</th>
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500">Sistem Pembayaran</th>
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500">Status</th>
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500">No. TRX &amp; Kurir</th>
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500 text-right">Total Hub</th>
                        <th className="p-4 uppercase tracking-wider text-[10px] font-bold text-slate-500 text-center">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                      {orders.map((o) => {
                        const getStatusStyle = (status: string) => {
                          switch (status) {
                            case 'Pending':
                              return 'bg-amber-100 text-amber-800 border border-amber-300';
                            case 'Diproses':
                              return 'bg-blue-100 text-blue-850 border border-blue-200';
                            case 'Dikirim':
                              return 'bg-indigo-100 text-indigo-850 border border-indigo-250';
                            case 'Selesai':
                              return 'bg-emerald-100 text-emerald-900 border border-emerald-305';
                            case 'Dibatalkan':
                              return 'bg-slate-100 text-slate-500 border border-slate-200 line-through';
                            default:
                              return 'bg-slate-100 text-slate-700';
                          }
                        };

                        const getMethodStyle = (method?: 'bank_transfer' | 'qris' | 'cod') => {
                          if (method === 'bank_transfer') {
                            return (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100/50">
                                Transfer {o.bankName || 'VA'}
                              </span>
                            );
                          }
                          if (method === 'qris') {
                            return (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-150">
                                QRIS Instan
                              </span>
                            );
                          }
                          if (method === 'cod') {
                            return (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
                                Tunai COD
                              </span>
                            );
                          }
                          return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-50 text-slate-500 border border-slate-150">Gopay/Manual</span>;
                        };

                        return (
                          <tr
                            key={o.id}
                            onClick={() => setSelectedMerchantOrder(o)}
                            className="hover:bg-[#edfdf8]/35 transition-colors cursor-pointer group"
                          >
                            {/* ID and Customer details cell */}
                            <td className="p-4">
                              <p className="font-extrabold text-primary text-xs tracking-tight group-hover:text-[#006e2f] transition-colors">{o.id}</p>
                              <p className="text-[10px] font-bold text-slate-600 mt-1">{o.recipientName || 'Romy Satriawan'}</p>
                            </td>

                            {/* Product Info cell */}
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img src={o.productImage} alt={o.productName} className="w-9 h-9 rounded-lg object-cover border border-slate-150 shrink-0" referrerPolicy="no-referrer" />
                                <div className="max-w-[150px]">
                                  <p className="font-semibold text-primary truncate leading-tight">{o.productName}</p>
                                  <p className="text-[9.5px] text-slate-400 font-medium truncate mt-0.5">{o.deliveryDate || 'N/A'}</p>
                                </div>
                              </div>
                            </td>

                            {/* Payment Method details cell */}
                            <td className="p-4">
                              <div className="space-y-1">
                                {getMethodStyle(o.paymentMethod)}
                              </div>
                            </td>

                            {/* Status label cell */}
                            <td className="p-4">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9.5px] font-black ${getStatusStyle(o.status)}`}>
                                {o.status === 'Pending' ? 'Menunggu Bayar' : o.status === 'Diproses' ? 'Dalam Kemasan' : o.status === 'Dikirim' ? 'Sedang Dikirim' : o.status === 'Selesai' ? 'Lunas Selesai' : o.status}
                              </span>
                            </td>

                            {/* Courier and ID code */}
                            <td className="p-4 text-slate-500 whitespace-nowrap">
                              <p className="font-semibold text-[10px] text-slate-700 truncate max-w-[120px]" title={o.courier}>{o.courier ? o.courier.replace(/Delivery|Motorcycle/g, '').trim() : 'Neutral Cargo'}</p>
                              <p className="text-[9.5px] font-mono text-slate-400 mt-0.5">{o.transactionId}</p>
                            </td>

                            {/* Price code */}
                            <td className="p-4 text-right font-black text-slate-900 text-xs">
                              Rp {o.price.toLocaleString('id-ID')}
                            </td>

                            {/* Process Action controller button */}
                            <td className="p-4 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedMerchantOrder(o);
                                }}
                                className="px-2.5 py-1 text-[10px] font-extrabold bg-[#0e221d] hover:bg-black text-white hover:text-success-green border border-black/10 rounded-lg transition-colors"
                              >
                                Kelola
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Extra guidance card for Merchant workspace administrators */}
                <div className="bg-[#e7f7f2]/40 rounded-3xl p-5 border border-emerald-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mt-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#0e221d] text-white p-2.5 rounded-2xl shrink-0">
                      <SlidersHorizontal className="w-5 h-5 text-success-green" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-800">Alur Keuangan Mandiri &amp; Gateway Mutasi</h4>
                      <p className="text-[10px] font-medium text-slate-500 mt-1">Setiap kali Anda menekan "Setujui Pembayaran" untuk VA/QRIS, atau "Konfirmasi Sampai" untuk COD, dana akan langsung tercatat masuk dan terdistribusi ke kurir.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setNotification("Membuka manual panduan logistik Malang Preloved v2.4")}
                    className="text-[10.5px] font-black text-emerald-800 bg-white hover:bg-slate-100 px-4.5 py-2 rounded-xl border border-slate-200 shadow-sm transition-all whitespace-nowrap active:scale-95"
                  >
                    Buka Panduan Logistik
                  </button>
                </div>

                {/* RENDER THE ORDER MANAGER CONSOLE MODAL POPUP IF SELECTED */}
                {selectedMerchantOrder && (
                  <MerchantOrderConsole
                    order={selectedMerchantOrder}
                    onClose={() => setSelectedMerchantOrder(null)}
                    onUpdateStatus={handleUpdateOrderStatus}
                  />
                )}
              </div>
            )}

            {/* SCREEN B2: FINANCIAL & GRAPH ANALYTICS (6th Layout) */}
            {merchantScreen === 'analytics' && (
              <div className="animate-fade-in space-y-8" id="financial-screen">
                
                {/* Widgets row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                  <div className="bg-white rounded-3xl p-6 border border-outline-variant/25 shadow-sm flex flex-col justify-between hover:border-emerald-500 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Barang Yang Terjual</h3>
                      <span className="material-symbols-outlined text-[#006e2f] bg-[#97f4a5] p-2 rounded-full">inventory_2</span>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Total barang yang terjual</p>
                      <p className="text-4xl font-extrabold text-[#000705] tracking-tight mt-1">1.248</p>
                      <div className="flex items-center gap-1 mt-2 text-success-green text-[10px] font-bold">
                        <span className="material-symbols-outlined text-[14px]">trending_up</span>
                        <span>+12.5% dari bulan lalu</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-outline-variant/25 shadow-sm flex flex-col justify-between hover:border-emerald-500 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Pendapatan Bersih</h3>
                      <span className="material-symbols-outlined text-white bg-primary-container p-2 rounded-full">payments</span>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Total pendapatan terekam</p>
                      <p className="text-4xl font-extrabold text-primary tracking-tight mt-1">Rp 45.2M</p>
                      <div className="flex items-center gap-1 mt-2 text-success-green text-[10px] font-bold">
                        <span className="material-symbols-outlined text-[14px]">trending_up</span>
                        <span>+8.2% dari bulan lalu</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sales Chart Section (CSS Alternating columns of the 6th screen) */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-outline-variant/20 shadow-sm relative">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <div>
                      <h3 className="text-[#000705] font-extrabold text-sm uppercase tracking-wider">Grafik Penjualan &amp; Pendapatan</h3>
                      <p className="text-xs text-slate-500">Analisis tren performa toko Anda tahun ini.</p>
                    </div>

                    {/* Button switches */}
                    <div className="flex bg-slate-55 p-1 rounded-xl border border-outline-variant/20 bg-slate-50">
                      {(['Tahun Ini', 'Tahun Lalu'] as const).map((timeline) => (
                        <button
                          key={timeline}
                          onClick={() => { setTrafficTimeline(timeline); triggerTrafficLog(`Mengubah diagram keuangan ke tahun: ${timeline}`, "CHART_TOGGLE"); }}
                          className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${trafficTimeline === timeline ? 'bg-[#0e221d] text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                          {timeline}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chart Legend */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#9af7a8]"></div>
                      <span className="text-[10px] text-slate-500 font-bold">Barang yang terjual</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#0e221d]"></div>
                      <span className="text-[10px] text-slate-500 font-bold">Pendapatan</span>
                    </div>
                  </div>

                  {/* Column chart bar height mock values based on year Selection */}
                  <div className="relative h-60 w-full flex items-end justify-between gap-3 pb-6 border-b border-slate-100 mt-4">
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6">
                      <div className="w-full h-px border-t border-slate-100"></div>
                      <div className="w-full h-px border-t border-slate-100"></div>
                      <div className="w-full h-px border-t border-slate-100"></div>
                    </div>

                    {(trafficTimeline === 'Tahun Ini' ? MONTHLY_TRAFFIC : MONTHLY_TRAFFIC_PREV).map((t, i) => {
                      const maxRevenueVal = 70000000;
                      const maxItemsSoldVal = 300;
                      const revPercent = (t.revenue / maxRevenueVal) * 100;
                      const itemsPercent = (t.itemsSold / maxItemsSoldVal) * 100;

                      return (
                        <div key={i} className="flex-1 flex items-end justify-center gap-2 h-full z-10 group relative">
                          {/* Items volume bar */}
                          <div
                            className="w-1/3 bg-[#9af7a8] hover:bg-[#7fda8e] rounded-t transition-all duration-300 relative shadow-sm"
                            style={{ height: `${itemsPercent}%` }}
                            title={`Tolak terjual: ${t.itemsSold} unit`}
                          >
                            <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none whitespace-nowrap">
                              {t.itemsSold} pcs
                            </div>
                          </div>

                          {/* Revenue Volume bar */}
                          <div
                            className="w-1/3 bg-[#0e221d] hover:bg-black rounded-t transition-all duration-300 relative shadow-sm"
                            style={{ height: `${revPercent}%` }}
                            title={`Pendapatan: Rp ${t.revenue.toLocaleString('id-ID')}`}
                          >
                            <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#0e221d] text-white text-[9px] px-1.5 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none whitespace-nowrap">
                              Rp {(t.revenue / 1000000).toFixed(1)}M
                            </div>
                          </div>

                          <span className="absolute -bottom-6 text-[10px] font-bold text-slate-400 uppercase">{t.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Catatan Pendapatan Table (6th layout bottom table) */}
                <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-xs font-extrabold text-[#000705] uppercase tracking-wider">Catatan Pendapatan</h3>
                    <button
                      onClick={handleExportCSV}
                      className="text-[#006e2f] hover:text-[#002109] font-bold text-xs flex items-center gap-1"
                    >
                      <Download className="w-4 h-4" /> Export CSV
                    </button>
                  </div>

                  <table className="w-full text-left font-sans text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-outline-variant/10 text-slate-500 font-bold uppercase text-[9px]">
                        <th className="p-4">Tanggal</th>
                        <th className="p-4">ID Transaksi</th>
                        <th className="p-4">Barang Terjual</th>
                        <th className="p-4 text-right">Nominal Pendapatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10 text-primary">
                      {[
                        { date: "12 Agustus 2024", id: "#TRX-8921A", items: 45, rev: "Rp 2.450.000" },
                        { date: "11 Agustus 2024", id: "#TRX-8920B", items: 12, rev: "Rp 850.000" },
                        { date: "10 Agustus 2024", id: "#TRX-8919C", items: 89, rev: "Rp 5.120.000" },
                        { date: "09 Agustus 2024", id: "#TRX-8918D", items: 34, rev: "Rp 1.890.000" },
                        { date: "08 Agustus 2024", id: "#TRX-8917E", items: 112, rev: "Rp 7.650.000" }
                      ].map((t, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 text-slate-500 font-medium">{t.date}</td>
                          <td className="p-4 font-mono font-bold text-slate-800">{t.id}</td>
                          <td className="p-4">
                            <span className="bg-[#e7f7f2] text-[#002109] px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-[#97f4a5]/40 inline-block">
                              {t.items} Items
                            </span>
                          </td>
                          <td className="p-4 text-right font-extrabold text-[#006e2f]">{t.rev}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* SCREEN B3: MERCHANT PROFILE (2nd Layout) */}
            {merchantScreen === 'profile' && (
              activeMerchantSubTab ? (
                <MerchantProfileSettingsDetail
                  activeTab={activeMerchantSubTab}
                  onClose={() => setActiveMerchantSubTab(null)}
                  onTabChange={(tab) => setActiveMerchantSubTab(tab)}
                  products={products}
                  setProducts={setProducts}
                  setNotification={setNotification}
                  triggerTrafficLog={triggerTrafficLog}
                />
              ) : (
                <div className="animate-fade-in space-y-6 text-left">
                  
                  {/* Banner Profile (2nd screen) */}
                  <section className="bg-surface-container-low rounded-3xl p-6 md:p-10 border border-outline-variant/20 flex flex-col md:flex-row items-center gap-6 shadow-sm">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white shadow-md shrink-0 bg-slate-50 flex items-center justify-center">
                      <img
                        src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=200"
                        alt="Merchant Logo avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-grow text-center md:text-left">
                      <h1 className="text-xl md:text-3xl font-extrabold text-primary">Eco-Living Boutique</h1>
                      <p className="text-xs font-semibold text-on-surface-variant mt-1.5 flex items-center justify-center md:justify-start gap-1.5">
                        Sarah Jenkins <span className="material-symbols-outlined text-success-green text-[18px] filled">verified</span>
                      </p>

                      <div className="bg-white p-3.5 rounded-xl border border-outline-variant/20 flex items-center justify-between mt-4 shadow-sm max-w-sm mx-auto md:ml-0">
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="material-symbols-outlined text-slate-400">badge</span>
                          <span className="text-slate-500 font-semibold">ID Merchant:</span>
                          <span className="font-mono bg-slate-100 text-slate-800 px-2 py-0.5 rounded">EVG-8472-MX</span>
                        </div>
                        <button
                          onClick={() => {
                            const idText = "EVG-8472-MX";
                            navigator.clipboard?.writeText?.(idText);
                            setNotification("ID Merchant disalin ke clipboard!");
                          }}
                          className="text-on-surface-variant hover:text-primary"
                          title="Copy ID"
                        >
                          <span className="material-symbols-outlined text-[16px]">content_copy</span>
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Sub Menu Links (2nd screen config) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2" id="merchant-policy-cards">
                    {[
                      { title: "Akun dan Keamanan", desc: "Kelola kata sandi, 2FA, dan data registrasi secure", icon: "shield_person" },
                      { title: "Pusat Bantuan", desc: "Dapatkan bantuan dari staf support premium", icon: "support_agent" },
                      { title: "Alamat Toko", desc: "Kelola kurir pick-up, radius pengiriman & area COD", icon: "storefront" },
                      { title: "Informasi dan Kebijakan", desc: "Tetapkan margin promosi dan kebijakan retur hijau", icon: "policy" },
                      { title: "Keuangan", desc: "Hubungkan rekening bank, kelola penarikan saldo instan", icon: "account_balance_wallet" },
                      { title: "Daftar Barang", desc: "Organisasikan inventaris, harga grosir & diskon promo", icon: "inventory_2" }
                    ].map((menu, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          const mapper: { [key: string]: string } = {
                            "Akun dan Keamanan": "akun",
                            "Pusat Bantuan": "bantuan",
                            "Alamat Toko": "alamat",
                            "Informasi dan Kebijakan": "kebijakan",
                            "Keuangan": "keuangan",
                            "Daftar Barang": "barang"
                          };
                          setActiveMerchantSubTab(mapper[menu.title] || null);
                          triggerTrafficLog(`Admin membuka sub-menu merchant: ${menu.title}`, "MERCHANT_ACTION");
                        }}
                        className="group flex p-5 bg-white rounded-2xl border border-outline-variant/20 hover:border-[#006e2f] hover:shadow-md transition-all cursor-pointer transform hover:-translate-y-1 shadow-sm"
                      >
                        <div className="w-10 h-10 rounded-full bg-slate-100 text-primary flex items-center justify-center shrink-0 mr-4 group-hover:bg-[#006e2f] group-hover:text-white transition-colors">
                          <span className="material-symbols-outlined text-[18px]">{menu.icon}</span>
                        </div>
                        <div className="flex-grow">
                          <h3 className="text-xs font-bold text-primary group-hover:text-[#006e2f] transition-colors">{menu.title}</h3>
                          <p className="text-[11px] text-gray-500 mt-1">{menu.desc}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 self-center" />
                      </div>
                    ))}
                  </div>

                </div>
              )
            )}

            {/* SCREEN B4: CMS + TRAFFIC AND SECURITY MODULE (User explicit custom request) */}
            {merchantScreen === 'cms-security' && (
              <div className="animate-fade-in space-y-8" id="admin-security-center">
                
                {/* Visual Intro card */}
                <div className="bg-gradient-to-r from-[#0e221d] to-[#4e635c] text-white p-6 rounded-3xl border border-outline-variant/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-md font-extrabold flex items-center gap-1.5 uppercase tracking-wide">
                      <Sparkles className="w-4 h-4 text-[#9af7a8] animate-pulse" />
                      Malang Preloved Control Deck
                    </h2>
                    <p className="text-xs text-slate-200 mt-1 max-w-xl">
                      Kelola daftar barang dinamis, pantau arus log aktivitas klik/view milik pelanggan secara real-time, dan optimalkan modul keamanan TLS/SHA-256 yang memproteksi database dari ancaman eksternal.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="bg-[#97f4a5] text-[#002109] text-[10px] font-bold px-3 py-1 rounded-full uppercase shadow">
                      Secure State Active
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* Grid Left: CMS FORM */}
                  <div className="bg-white rounded-3xl p-6 border border-outline-variant/20 shadow-sm flex flex-col gap-4">
                    <div className="border-b border-outline-variant/20 pb-3 flex items-center justify-between">
                      <h3 className="text-xs font-black text-[#000705] uppercase tracking-wider">
                        Sistem Manajemen Konten (CMS)
                      </h3>
                      <span className="text-[10px] font-bold text-[#006e2f] bg-[#e7f7f2] px-2.5 py-0.5 rounded-full">
                        Update Dinamis
                      </span>
                    </div>

                    <form onSubmit={handleAddProduct} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nama Barang</label>
                          <input
                            type="text"
                            required
                            value={newProductName}
                            onChange={(e) => setNewProductName(e.target.value)}
                            placeholder="Contoh: Premium Algae Body Lotion..."
                            className="w-full bg-slate-50 hover:bg-slate-100 border border-outline-variant/30 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 rounded-xl px-3 py-2 text-xs outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Kategori</label>
                          <select
                            value={newProductCategory}
                            onChange={(e) => setNewProductCategory(e.target.value)}
                            className="w-full bg-slate-50 border border-outline-variant/30 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 rounded-xl px-3 py-2 text-xs outline-none"
                          >
                            <option value="Skincare">Skincare</option>
                            <option value="Smart Home">Smart Home</option>
                            <option value="Accessories">Accessories</option>
                            <option value="Wellness">Wellness</option>
                            <option value="Home">Home</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Harga Jual (Rupiah)</label>
                          <input
                            type="number"
                            required
                            value={newProductPrice}
                            onChange={(e) => setNewProductPrice(Number(e.target.value))}
                            className="w-full bg-slate-50 border border-outline-variant/30 rounded-xl px-3 py-2 text-xs outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Harga Asal (Coret)</label>
                          <input
                            type="number"
                            value={newProductOrigPrice}
                            onChange={(e) => setNewProductOrigPrice(Number(e.target.value))}
                            className="w-full bg-slate-50 border border-outline-variant/30 rounded-xl px-3 py-2 text-xs outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Foto URL (Kosongkan untuk default)</label>
                        <input
                          type="text"
                          value={newProductImg}
                          onChange={(e) => setNewProductImg(e.target.value)}
                          placeholder="https://images.unsplash.com/your-image-url..."
                          className="w-full bg-slate-50 border border-outline-variant/30 rounded-xl px-3 py-2 text-xs outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Deskripsi Singkat</label>
                        <textarea
                          rows={2}
                          value={newProductDesc}
                          onChange={(e) => setNewProductDesc(e.target.value)}
                          placeholder="Tuliskan spesifikasi produk ramah lingkungan ini..."
                          className="w-full bg-slate-50 border border-outline-variant/30 rounded-xl px-3 py-2 text-xs outline-none resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-0.5">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Tags (Pisahkan koma)</label>
                          <input
                            type="text"
                            value={newProductTags}
                            onChange={(e) => setNewProductTags(e.target.value)}
                            className="w-full bg-slate-50 border border-outline-variant/30 rounded-xl px-3 py-1.5 text-xs outline-none"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Fitur Utama (Pisahkan koma)</label>
                          <input
                            type="text"
                            value={newProductFeatures}
                            onChange={(e) => setNewProductFeatures(e.target.value)}
                            className="w-full bg-slate-50 border border-outline-variant/30 rounded-xl px-3 py-1.5 text-xs outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#006e2f] hover:bg-[#002109] text-white py-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <PlusCircle className="w-4 h-4 text-white" />
                        Tambah Produk Baru Ke Toko
                      </button>
                    </form>
                  </div>

                  {/* Grid Right: REAL-TIME TRAFFIC LOGGER */}
                  <div className="flex flex-col gap-6">
                    
                    {/* Live Stream PageViews */}
                    <div className="bg-white rounded-3xl p-6 border border-outline-variant/20 shadow-sm">
                      <div className="border-b border-outline-variant/20 pb-3 flex items-center justify-between mb-4">
                        <h3 className="text-xs font-black text-primary uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-[#ba1a1a] rounded-full animate-ping"></span>
                          Monitoring Trafik Real-Time
                        </h3>
                        <span className="text-[9px] font-bold text-slate-400">Stream Live</span>
                      </div>

                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1 hide-scrollbar">
                        {liveTrafficLogs.map((log, index) => (
                          <div
                            key={index}
                            className="bg-[#edfdf8]/30 hover:bg-[#edfdf8]/60 p-2.5 rounded-xl border border-outline-variant/10 text-[11px] font-semibold text-slate-800 transition-colors flex items-center justify-between"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[9px] text-[#006e2f]">{log.time}</span>
                              <p className="text-slate-700">{log.event}</p>
                            </div>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-2 rounded">
                              {log.user}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* MODUL KEAMANAN (Security metrics toggles) */}
                    <div className="bg-white rounded-3xl p-6 border border-outline-variant/20 shadow-sm flex flex-col gap-4">
                      <div className="border-b border-outline-variant/20 pb-3 flex items-center justify-between">
                        <h3 className="text-xs font-black text-primary uppercase tracking-wider flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-[#ba1a1a]" />
                          Modul Keamanan &amp; Proteksi Data
                        </h3>
                        <span className="text-[10px] font-bold text-success-green border border-[#28a551]/30 bg-[#edfdf8] px-2.5 py-0.5 rounded-full">
                          Aktif
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3 bg-slate-50 rounded-xl border border-outline-variant/20 text-center flex flex-col justify-between">
                          <p className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">TLS 1.3 Shield</p>
                          <span className="text-xs font-black text-primary my-1">Secure Channel</span>
                          <button
                            onClick={() => {
                              setSecurityShield(!securityShield);
                              setNotification(securityShield ? "TLS Enkripsi dimatikan (Berbahaya!)" : "TLS 1.3 Enkripsi diaktifkan secara maksimal");
                            }}
                            className={`w-full py-1.5 rounded text-[9px] font-extrabold text-white transition-all ${securityShield ? 'bg-[#006e2f]' : 'bg-red-650 bg-[#ba1a1a]'}`}
                          >
                            {securityShield ? "DISABLE" : "ENABLE"}
                          </button>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl border border-outline-variant/20 text-center flex flex-col justify-between">
                          <p className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Rate Limiter</p>
                          <span className="text-xs font-black text-primary my-1">4 req / limits</span>
                          <button
                            onClick={() => {
                              setRateLimiter(!rateLimiter);
                              setNotification(rateLimiter ? "Rate Limiter dimatikan." : "Rate Limiter diaktifkan.");
                            }}
                            className={`w-full py-1.5 rounded text-[9px] font-extrabold text-white transition-all ${rateLimiter ? 'bg-[#006e2f]' : 'bg-red-650 bg-[#ba1a1a]'}`}
                          >
                            {rateLimiter ? "DISABLE" : "ENABLE"}
                          </button>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl border border-outline-variant/20 text-center flex flex-col justify-between">
                          <p className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Data Hashing</p>
                          <span className="text-xs font-black text-primary my-1">SHA-255 Hashed</span>
                          <button
                            onClick={() => {
                              setDbHashing(!dbHashing);
                              setNotification(dbHashing ? "SHA-256 Integritas Mati." : "SHA-256 Integritas Aktif.");
                            }}
                            className={`w-full py-1.5 rounded text-[9px] font-extrabold text-white transition-all ${dbHashing ? 'bg-[#006e2f]' : 'bg-red-650 bg-[#ba1a1a]'}`}
                          >
                            {dbHashing ? "DISABLE" : "ENABLE"}
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex gap-3">
                        <button
                          onClick={triggerSimulatedRequest}
                          className="flex-grow bg-[#0e221d] hover:bg-[#000705] text-white py-3 rounded-xl text-xs font-bold transition-all shadow active:scale-95"
                        >
                          Kirim Permintaan Keamanan (Simulasi Ping)
                        </button>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Audit logs table */}
                <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-outline-variant/20 bg-slate-50/50">
                    <h3 className="text-xs font-black text-primary uppercase tracking-wider">
                      Log Sistem Keamanan Audit
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans text-xs">
                      <thead className="bg-[#e1f1ec]/55 text-slate-500 font-bold uppercase text-[9px]">
                        <tr>
                          <th className="p-3">Waktu</th>
                          <th className="p-3">Event Keamanan</th>
                          <th className="p-3">Type</th>
                          <th className="p-3">Source IP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/10 font-medium text-slate-800">
                        {securityLogs.map((log, index) => (
                          <tr key={index} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 text-slate-400 font-mono text-[10px]">{log.timestamp}</td>
                            <td className="p-3 text-xs">{log.event}</td>
                            <td className="p-3">
                              <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold uppercase ${log.type === 'THREAT_BLOCKED' ? 'bg-[#ffdad6] text-[#ba1a1a]' : log.type === 'SECURE' ? 'bg-[#e7f7f2] text-[#006e2f]' : 'bg-slate-100 text-slate-500'}`}>
                                {log.type}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-slate-450 text-[10px]">{log.ipAddress}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* SCREEN B5: INBOX CHAT SYSTEM */}
            {merchantScreen === 'chat' && (
              <div className="animate-fade-in" id="merchant-chat-container">
                <ChatSystem
                  role="merchant"
                  onBack={() => changeScreenMerchant('riwayat-penjualan')}
                  triggerTrafficLog={triggerTrafficLog}
                  setNotification={(msg) => setNotification(msg)}
                />
              </div>
            )}

          </main>
        </div>
      )}

    </div>
  );
}
