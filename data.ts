export interface Product {
  id: string;
  name: string;
  category: string;
  subCategory: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  rating: number;
  reviewsCount: number;
  soldCount: number;
  description: string;
  tags: string[];
  features: string[];
  seller: {
    name: string;
    location: string;
    verified: boolean;
    image: string;
  };
}

export interface Order {
  id: string;
  productName: string;
  productImage: string;
  status: 'Dikirim' | 'Diproses' | 'Pending' | 'Selesai' | 'Dibatalkan';
  transactionId: string;
  deliveryDate: string;
  price: number;
  paymentMethod?: 'bank_transfer' | 'qris' | 'cod';
  bankName?: string;
  recipientName?: string;
  recipientPhone?: string;
  shippingAddress?: string;
  courier?: string;
  notes?: string;
}

export interface SecurityLog {
  timestamp: string;
  event: string;
  type: 'INFO' | 'WARNING' | 'SECURE' | 'THREAT_BLOCKED';
  ipAddress: string;
}

export interface TrafficRecord {
  month: string;
  itemsSold: number;
  revenue: number;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-hoodie-vintage",
    name: "Hoodie Vintage Champion Retro",
    category: "Fashion",
    subCategory: "Pakaian / Jaket",
    price: 125000,
    originalPrice: 450000,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.8,
    reviewsCount: 42,
    soldCount: 95,
    description: "Hoodie Vintage Champion original secondhand impor. Kondisi sangat terawat 9/10, warna navy solid, karet rib kencang. Sangat cocok dan nyaman dipakai kuliah pagi hari di Malang yang bersuhu sejuk.",
    tags: ["Thrift", "Kondisi 9/10"],
    features: [
      "Original Impor Brand",
      "Karet Rib Sangat Kencang",
      "Warna Navy Pekat No Minus"
    ],
    seller: {
      name: "Thrift Malang Center",
      location: "Lowokwaru",
      verified: true,
      image: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-buku-kuliah",
    name: "Buku Kalkulus Purcell Edisi 9",
    category: "Edukasi",
    subCategory: "Buku Kuliah",
    price: 65000,
    originalPrice: 220000,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1510172951991-859a69907ac5?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.6,
    reviewsCount: 18,
    soldCount: 54,
    description: "Buku Kalkulus Purcell jilid 1 edisi ke-9 bahasa Indonesia untuk mahasiswa teknik, MIPA, atau informatika. Bekas pakai sendiri saat TPB di UB (Universitas Brawijaya). Kondisi lumayan ada coretan tipis pensil, halaman komplit.",
    tags: ["Kuliah UB/UM", "Edisi 9"],
    features: [
      "Cover Disampul Plastik",
      "Teks & Grafik Sangat Jelas",
      "Halaman Komplit 100%"
    ],
    seller: {
      name: "Galeri Buku Mahasiswa",
      location: "Klojen",
      verified: true,
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-keyboard-rexus",
    name: "Mechanical Keyboard Rexus Daiva",
    category: "Elektronik",
    subCategory: "Komputer",
    price: 195000,
    originalPrice: 380000,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1618384887929-16ec33faf9c1?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.7,
    reviewsCount: 31,
    soldCount: 88,
    description: "Keyboard mekanikal Rexus Daiva layout ringkas 65%. Outemu Blue Switch dengan bunyi clicky yang mantap untuk pengerjaan tugas kuliah maupun gaming santai di kosan. Lengkap dengan kemasan box dan keycap puller bawaan.",
    tags: ["Nego Tipis", "Lengkap Box"],
    features: [
      "Outemu Blue Switch Clicky",
      "RGB Backlight Nyala Semua Mode",
      "Koneksi Kabel Type-C Copotan"
    ],
    seller: {
      name: "Kios Gadget Malang",
      location: "Lowokwaru",
      verified: true,
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-ransel-eiger",
    name: "Tas Ransel Kuliah Eiger 25L",
    category: "Aksesoris",
    subCategory: "Tas Ransel",
    price: 210000,
    originalPrice: 550000,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1577733966973-d680bffd2e80?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.9,
    reviewsCount: 29,
    soldCount: 72,
    description: "Tas ransel gunung/kuliah Eiger original bervolume 25 liter. Memiliki slot laptop yang muat hingga laptop berukuran 15.6 inci. Desain ergonomis dengan busa punggung tebal dan jahitan kokoh bebas jebol.",
    tags: ["Original Eiger", "Waterproof"],
    features: [
      "Kompartemen Laptop 15.6\"",
      "Terpasang Raincover Anti Air",
      "Ritsleting Normal Lancar"
    ],
    seller: {
      name: "Mahasiswa Sukses Store",
      location: "Blimbing",
      verified: true,
      image: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-lampu-belajar",
    name: "Lampu Meja Belajar Estetik LED Xiaomi",
    category: "Rumah Tangga",
    subCategory: "Perabot Kos",
    price: 85000,
    originalPrice: 180000,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1532372320978-9b4d7a92b24d?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.5,
    reviewsCount: 15,
    soldCount: 40,
    description: "Lampu meja belajar LED portabel Xiaomi Mijia rechargeable. Ditenagai oleh baterai internal yang tahan 4 jam pemakaian tanpa harus tersambung colokan listrik. Pilihan terbaik saat mati lampu kosan melanda.",
    tags: ["Minimalis", "Xiaomi Eco"],
    features: [
      "Kontrol Sentuh 3 Tingkat Cahaya",
      "Dudukan Kokoh & Fleksibel",
      "Pengisian Daya Kabel MicroUSB"
    ],
    seller: {
      name: "Mahasiswa Sukses Store",
      location: "Lowokwaru",
      verified: true,
      image: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-sweater-knit",
    name: "Sweater Rajut Oversize Vintage",
    category: "Fashion",
    subCategory: "Pakaian Wanita",
    price: 75000,
    originalPrice: 150000,
    image: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.7,
    reviewsCount: 22,
    soldCount: 50,
    description: "Sweater rajut vintage oversize retro berwarna terracota lembut yang super estetis. Material wol rajut sedang yang tidak gatal dan nyaman dipakai saat nongkrong santai di kafe-kafe bukit Malang.",
    tags: ["Kondisi 9.5/10", "No Minus"],
    features: [
      "Ukuran Oversize Fit XL",
      "Serat Benang Rajut Rapat",
      "Warna Sangat Cerah Alami"
    ],
    seller: {
      name: "Thrift Malang Center",
      location: "Sukun",
      verified: true,
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-speaker-jbl",
    name: "Speaker Bluetooth JBL Go 2 Original",
    category: "Elektronik",
    subCategory: "Audio",
    price: 175000,
    originalPrice: 420000,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.8,
    reviewsCount: 16,
    soldCount: 38,
    description: "Speaker portable nirkabel JBL Go 2 original warna hitam arang. Dimensi mungil namun suara bass mengelegar bulat sangat jernih. Masa pakai baterai prima penuh hingga 5 jam pemutaran audio non-stop.",
    tags: ["IPX7 Waterproof", "Bass Mantap"],
    features: [
      "Garansi Resmi IMS Sudah Lewat",
      "Fisik Mulus Bebas Dent 93%",
      "Kabel Pengisian Daya Orisinal"
    ],
    seller: {
      name: "Kios Gadget Malang",
      location: "Blimbing",
      verified: true,
      image: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=100"
    }
  },
  {
    id: "prod-sepatu-vans",
    name: "Sepatu Vans Old Skool Original",
    category: "Fashion",
    subCategory: "Sepatu",
    price: 320000,
    originalPrice: 899000,
    image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=600",
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&q=80&w=600"
    ],
    rating: 4.9,
    reviewsCount: 12,
    soldCount: 25,
    description: "Sepatu sneakers ikonik ikon Vans Old Skool klasik kombinasi hitam-putih. Size ukuran 41 dengan kondisi tapak sol wafel kode IFC masih dominan tebal dan grip aman. Dipakai wajar harian.",
    tags: ["Original Vans", "Size 41 UB"],
    features: [
      "Sol Wafel Kode IFC Tebal",
      "Material Kanvas Suede Klasik",
      "Termasuk Box Asli & Kertas Tisu"
    ],
    seller: {
      name: "Thrift Malang Center",
      location: "Lowokwaru",
      verified: true,
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
    }
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "#ORD-2024-001",
    productName: "Hoodie Vintage Champion Retro",
    productImage: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600",
    status: "Dikirim",
    transactionId: "TRX-99281A",
    deliveryDate: "28 May 2026",
    price: 125000
  },
  {
    id: "#ORD-2024-002",
    productName: "Buku Kalkulus Purcell Edisi 9",
    productImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
    status: "Diproses",
    transactionId: "TRX-99282B",
    deliveryDate: "Menunggu",
    price: 65000
  }
];

export const MONTHLY_TRAFFIC: TrafficRecord[] = [
  { month: "Jan", itemsSold: 120, revenue: 32000000 },
  { month: "Feb", itemsSold: 145, revenue: 38000000 },
  { month: "Mar", itemsSold: 110, revenue: 29000000 },
  { month: "Apr", itemsSold: 210, revenue: 58000000 },
  { month: "May", itemsSold: 175, revenue: 45000000 },
  { month: "Jun", itemsSold: 240, revenue: 62000000 },
  { month: "Jul", itemsSold: 155, revenue: 41000000 }
];

export const MONTHLY_TRAFFIC_PREV: TrafficRecord[] = [
  { month: "Jan", itemsSold: 100, revenue: 25000000 },
  { month: "Feb", itemsSold: 115, revenue: 30000000 },
  { month: "Mar", itemsSold: 95, revenue: 22000000 },
  { month: "Apr", itemsSold: 160, revenue: 42000000 },
  { month: "May", itemsSold: 140, revenue: 35000000 },
  { month: "Jun", itemsSold: 190, revenue: 49000000 },
  { month: "Jul", itemsSold: 130, revenue: 32000000 }
];

export const INITIAL_SECURITY_LOGS: SecurityLog[] = [
  { timestamp: "07:15:33", event: "Admin session authenticated securely via TLS 1.3", type: "SECURE", ipAddress: "192.168.1.45" },
  { timestamp: "07:10:04", event: "Blocked SQL injection attempt on GET /api/v1/products", type: "THREAT_BLOCKED", ipAddress: "45.18.23.99" },
  { timestamp: "06:45:12", event: "Data synchronization integrity hashed perfectly via SHA-256", type: "SECURE", ipAddress: "System Process" },
  { timestamp: "05:12:01", event: "Automatic fallback SSL policy verified successfully", type: "INFO", ipAddress: "Security Oracle" },
  { timestamp: "04:30:52", event: "Suspicious scraping pattern detected - rate limit applied", type: "WARNING", ipAddress: "185.22.41.15" }
];
