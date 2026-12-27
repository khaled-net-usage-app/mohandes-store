/* ============================================================
   مركز المهندس — بيانات المتجر
   عدّل من هنا: رقم الواتساب، اسم المحل، المنتجات، الأسعار
   ============================================================ */

const SHOP = {
  name: "متجر المهندس",
  tagline: "إلكترونيات وإكسسوارات الموبايل",
  hours: "من ٢ الظهر لـ ١١ بالليل",
  // رقم الواتساب بالصيغة الدولية من غير + (01025700481)
  whatsapp: "201025700481",
  whatsappDisplay: "01025700481",
  // لو عايز تضيف رقم تاني يظهر في الفوتر
  extraPhone: "",
};

/* السعر المبدئي بيتكتب هنا. عدّله من لوحة التحكم أو من الملف ده مباشرة. */
const SEED_PRODUCTS = [
  {
    id: "p1",
    name: "كابل Type-C شحن سريع 6A",
    model: "Covo C7",
    spec: "شحن 6 أمبير · متوافق SuperVOOC",
    category: "كابلات",
    price: 120,
    image: "c7.jpg",
    published: true,
  },
  {
    id: "p2",
    name: "كابل 60W ماكس (ميكرو + Type-C)",
    model: "Covo C10",
    spec: "شحن 60 واط · كابل مجدول متين",
    category: "كابلات",
    price: 150,
    image: "c10.jpg",
    published: true,
  },
  {
    id: "p3",
    name: "شاحن ميكرو 2 أمبير بكابله",
    model: "Covo M12",
    spec: "شاحن سريع 2A · معاه كابل ميكرو",
    category: "شواحن",
    price: 150,
    image: "m12.jpg",
    published: true,
  },
  {
    id: "p4",
    name: "شاحن 2 أمبير بكابل شحن",
    model: "Covo",
    spec: "شاحن عادي 2A · حماية من التسخين",
    category: "شواحن",
    price: 130,
    image: "chg2a.jpg",
    published: true,
  },
  {
    id: "p5",
    name: "شاحن دبل USB 2.4 أمبير",
    model: "Covo M15",
    spec: "مخرجين USB · شحن سريع 2.4A",
    category: "شواحن",
    price: 200,
    image: "m15.jpg",
    published: true,
  },
  {
    id: "p6",
    name: "شاحن SuperVOOC 45 واط",
    model: "Oppo · معاه كابل Type-C",
    spec: "شحن سريع 45W · كابل Type-C معاه",
    category: "شواحن",
    price: 450,
    image: "vooc.jpg",
    published: true,
  },
  {
    id: "p7",
    name: "سماعة سلكية ستيريو",
    model: "Covo S12 · أبيض",
    spec: "صوت ستيريو · مايك ومفتاح",
    category: "سماعات",
    price: 100,
    image: "s12.jpg",
    published: true,
  },
  {
    id: "p8",
    name: "سماعة إن إير ستيريو",
    model: "Covo S15 · أسود",
    spec: "صوت نقي · كابل مجدول",
    category: "سماعات",
    price: 120,
    image: "s15.jpg",
    published: true,
  },
];

const SEED_ORDERS = [
  {
    id: "o1",
    customer: "أحمد م.",
    phone: "0100 000 0000",
    items: "كابل Type-C 6A × 2",
    total: 240,
    status: "new",
    at: "من ١٨ دقيقة",
  },
  {
    id: "o2",
    customer: "منة ع.",
    phone: "0111 000 0000",
    items: "شاحن SuperVOOC 45 واط × 1",
    total: 450,
    status: "new",
    at: "من ساعة",
  },
  {
    id: "o3",
    customer: "محمود س.",
    phone: "0122 000 0000",
    items: "سماعة S15 × 1",
    total: 120,
    status: "done",
    at: "امبارح",
  },
];
