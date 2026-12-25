export const CITIES = [
  { id: "semua", label: "Semua kota" },
  { id: "batu", label: "Batu" },
  { id: "malang", label: "Malang" },
];

export const CATEGORIES = [
  { id: "specialty", label: "Specialty Coffee" },
  { id: "bakery", label: "Bakery & Coffee" },
  { id: "work", label: "Work From Cafe" },
  { id: "view", label: "Coffee With a View" },
  { id: "hidden", label: "Hidden Gems" },
  { id: "budget", label: "Budget Coffee" },
  { id: "date", label: "Date Spots" },
  { id: "roastery", label: "Coffee Roastery" },
  { id: "warkop", label: "Warkop" },
];

export const BUDGETS = [
  { id: "semua", label: "Semua budget" },
  { id: "hemat", label: "Hemat, di bawah 25 rb" },
  { id: "sedang", label: "Sedang, 25 sampai 50 rb" },
  { id: "lega", label: "Lebih longgar, 50 rb ke atas" },
];

export const MOODS = [
  { id: "semua", label: "Semua suasana" },
  { id: "santai", label: "Santai" },
  { id: "kerja", label: "Mau kerja" },
  { id: "ngedate", label: "Ngedate" },
  { id: "keluarga", label: "Bareng keluarga" },
  { id: "teman", label: "Bareng teman" },
  { id: "cepat", label: "Cepat, langsung jalan" },
];

export const NEED_SHORTCUTS = [
  { label: "Mau kerja", filters: { mood: "kerja", category: "work" } },
  { label: "Ngedate", filters: { mood: "ngedate", category: "date" } },
  { label: "Hemat", filters: { budget: "hemat", category: "budget" } },
  { label: "Ada view", filters: { category: "view" } },
  { label: "Warkop", filters: { category: "warkop" } },
  { label: "Bawa keluarga", filters: { mood: "keluarga" } },
  { label: "Hidden gem", filters: { category: "hidden" } },
];

/** Approximate coordinates for the offline illustrated map only. */
export const PLACES = [
  {
    id: "leom",
    name: "Leom",
    city: "malang",
    area: "Kayutangan",
    lat: -7.9782,
    lng: 112.6304,
    categories: ["specialty", "bakery", "date"],
    moods: ["santai", "ngedate", "teman"],
    budget: "sedang",
    price: "Sekitar 28–45 rb per orang",
    hours: "08.00–22.00",
    address: "Kawasan Kayutangan, Malang",
    blurb:
      "Entri katalog untuk yang mau kopi plus roti, duduk agak lama, atau ngajak orang tanpa suasana terlalu formal.",
    menu: [
      { name: "Es kopi susu", price: "28 rb" },
      { name: "Pour over", price: "35 rb" },
      { name: "Roti sobek cokelat", price: "22 rb" },
    ],
    named: true,
  },
  {
    id: "retrorika",
    name: "Retrorika Coffee Bar",
    city: "malang",
    area: "Klojen",
    lat: -7.9736,
    lng: 112.6288,
    categories: ["specialty", "work", "date"],
    moods: ["kerja", "ngedate", "santai"],
    budget: "sedang",
    price: "Sekitar 30–50 rb per orang",
    hours: "09.00–23.00",
    address: "Sekitar Klojen, Malang",
    blurb:
      "Entri katalog untuk meja kerja sore, obrolan pelan, atau mampir setelah jalan di pusat kota.",
    menu: [
      { name: "Americano", price: "25 rb" },
      { name: "Cappuccino", price: "32 rb" },
      { name: "Manual brew", price: "38 rb" },
    ],
    named: true,
  },
  {
    id: "sontoloyo",
    name: "Kopi Sontoloyo",
    city: "malang",
    area: "Kota lama",
    lat: -7.9814,
    lng: 112.6261,
    categories: ["warkop", "hidden", "budget"],
    moods: ["cepat", "teman", "santai"],
    budget: "hemat",
    price: "Sekitar 8–18 rb per orang",
    hours: "06.30–21.00",
    address: "Gang di kota lama Malang",
    blurb:
      "Entri katalog untuk kopi sederhana, duduk sebentar, dan suasana warung yang tidak dibuat-buat.",
    menu: [
      { name: "Kopi tubruk", price: "8 rb" },
      { name: "Kopi susu warung", price: "12 rb" },
      { name: "Gorengan", price: "5 rb" },
    ],
    named: true,
  },
  {
    id: "teras-ijen",
    name: "Teras Ijen",
    city: "malang",
    area: "Ijen",
    lat: -7.9668,
    lng: 112.6215,
    categories: ["view", "date", "specialty"],
    moods: ["ngedate", "santai", "teman"],
    budget: "lega",
    price: "Sekitar 45–70 rb per orang",
    hours: "10.00–22.00",
    address: "Sisi boulevard Ijen, Malang",
    blurb:
      "Tempat contoh untuk sore yang lebih pelan, meja di teras, dan kopi yang dinikmati sambil melihat jalan.",
    menu: [
      { name: "Latte", price: "36 rb" },
      { name: "Cold brew", price: "38 rb" },
      { name: "Pisang bakar", price: "24 rb" },
    ],
  },
  {
    id: "meja-klojen",
    name: "Meja Panjang Klojen",
    city: "malang",
    area: "Klojen",
    lat: -7.9759,
    lng: 112.6327,
    categories: ["work", "specialty", "bakery"],
    moods: ["kerja", "santai"],
    budget: "sedang",
    price: "Sekitar 27–42 rb per orang",
    hours: "07.30–21.30",
    address: "Dekat alun-alun sisi selatan, Malang",
    blurb:
      "Tempat contoh untuk bawa laptop: colokan, meja panjang, dan menu yang tidak perlu dipikir lama.",
    menu: [
      { name: "Kopi susu gula aren", price: "27 rb" },
      { name: "Long black", price: "24 rb" },
      { name: "Croissant", price: "20 rb" },
    ],
  },
  {
    id: "oven-kayutangan",
    name: "Oven Kayutangan",
    city: "malang",
    area: "Kayutangan",
    lat: -7.9796,
    lng: 112.6318,
    categories: ["bakery", "date", "specialty"],
    moods: ["santai", "ngedate", "keluarga"],
    budget: "sedang",
    price: "Sekitar 30–48 rb per orang",
    hours: "07.00–21.00",
    address: "Koridor Kayutangan, Malang",
    blurb:
      "Tempat contoh untuk pagi: roti hangat, kopi susu, dan tempat duduk yang masih muat untuk dua atau empat orang.",
    menu: [
      { name: "Kopi susu", price: "26 rb" },
      { name: "Pain au chocolat", price: "22 rb" },
      { name: "Sourdough toast", price: "28 rb" },
    ],
  },
  {
    id: "warkop-oro",
    name: "Warkop Oro-oro",
    city: "malang",
    area: "Oro-oro Dowo",
    lat: -7.9689,
    lng: 112.6274,
    categories: ["warkop", "budget", "hidden"],
    moods: ["cepat", "teman", "keluarga"],
    budget: "hemat",
    price: "Sekitar 7–16 rb per orang",
    hours: "05.30–22.30",
    address: "Oro-oro Dowo, Malang",
    blurb:
      "Tempat contoh untuk kopi pagi yang murah, obrolan tetangga, dan tidak perlu pesan menu rumit.",
    menu: [
      { name: "Kopi hitam", price: "7 rb" },
      { name: "Teh hangat", price: "5 rb" },
      { name: "Indomie plus telur", price: "14 rb" },
    ],
  },
  {
    id: "sangrai-lowokwaru",
    name: "Sangrai Lowokwaru",
    city: "malang",
    area: "Lowokwaru",
    lat: -7.9512,
    lng: 112.6148,
    categories: ["roastery", "specialty", "work"],
    moods: ["kerja", "santai", "teman"],
    budget: "sedang",
    price: "Sekitar 28–55 rb per orang",
    hours: "09.00–20.00",
    address: "Lowokwaru, Malang",
    blurb:
      "Tempat contoh untuk yang mau mencium aroma sangrai, beli biji, atau duduk sebentar sambil coba batch baru.",
    menu: [
      { name: "Filter hari ini", price: "30 rb" },
      { name: "Espresso", price: "22 rb" },
      { name: "Biji 200 g", price: "85 rb" },
    ],
  },
  {
    id: "gang-blimbing",
    name: "Gang Kopi Blimbing",
    city: "malang",
    area: "Blimbing",
    lat: -7.9418,
    lng: 112.6412,
    categories: ["hidden", "budget", "warkop"],
    moods: ["cepat", "teman", "santai"],
    budget: "hemat",
    price: "Sekitar 10–20 rb per orang",
    hours: "08.00–21.00",
    address: "Gang kecil di Blimbing, Malang",
    blurb:
      "Tempat contoh yang tidak terlihat dari jalan besar. Cocok kalau kamu sudah capek tempat yang ramai di feed.",
    menu: [
      { name: "Es kopi susu rumah", price: "15 rb" },
      { name: "Kopi jahe", price: "12 rb" },
      { name: "Pisang goreng", price: "8 rb" },
    ],
  },
  {
    id: "kedai-dieng",
    name: "Kedai Keluarga Dieng",
    city: "malang",
    area: "Dieng",
    lat: -7.9644,
    lng: 112.6169,
    categories: ["bakery", "budget", "work"],
    moods: ["keluarga", "santai", "kerja"],
    budget: "hemat",
    price: "Sekitar 18–30 rb per orang",
    hours: "07.00–21.00",
    address: "Dieng, Malang",
    blurb:
      "Tempat contoh untuk keluarga: ada yang manis, ada yang pahit, dan kursi yang tidak terlalu rapat.",
    menu: [
      { name: "Cokelat hangat", price: "18 rb" },
      { name: "Kopi susu", price: "20 rb" },
      { name: "Roti bakar", price: "16 rb" },
    ],
  },
  {
    id: "teras-sawojajar",
    name: "Teras Sawojajar",
    city: "malang",
    area: "Sawojajar",
    lat: -7.9725,
    lng: 112.6558,
    categories: ["view", "work", "date"],
    moods: ["kerja", "ngedate", "santai"],
    budget: "sedang",
    price: "Sekitar 26–40 rb per orang",
    hours: "10.00–22.00",
    address: "Sawojajar, Malang",
    blurb:
      "Tempat contoh di sisi timur kota, untuk yang mau suasana lebih longgar daripada pusat.",
    menu: [
      { name: "Matcha latte", price: "30 rb" },
      { name: "Kopi susu", price: "26 rb" },
      { name: "Kentang", price: "18 rb" },
    ],
  },
  {
    id: "kopi-lereng",
    name: "Kopi Lereng Batu",
    city: "batu",
    area: "Sisir",
    lat: -7.8718,
    lng: 112.5264,
    categories: ["view", "specialty", "date"],
    moods: ["ngedate", "santai", "teman"],
    budget: "sedang",
    price: "Sekitar 28–48 rb per orang",
    hours: "08.00–21.00",
    address: "Sisir, Batu",
    blurb:
      "Tempat contoh untuk udara lebih dingin, duduk di teras, dan kopi yang diminum pelan setelah jalan.",
    menu: [
      { name: "Kopi susu panas", price: "28 rb" },
      { name: "V60", price: "34 rb" },
      { name: "Ubi goreng", price: "16 rb" },
    ],
  },
  {
    id: "warkop-alun-batu",
    name: "Warkop Alun-alun Batu",
    city: "batu",
    area: "Alun-alun Batu",
    lat: -7.8704,
    lng: 112.5289,
    categories: ["warkop", "budget", "hidden"],
    moods: ["cepat", "keluarga", "teman"],
    budget: "hemat",
    price: "Sekitar 8–18 rb per orang",
    hours: "06.00–22.00",
    address: "Dekat alun-alun Batu",
    blurb:
      "Tempat contoh untuk mampir setelah jalan di pusat Batu, tanpa harus masuk kafe yang ramai.",
    menu: [
      { name: "Kopi tubruk", price: "8 rb" },
      { name: "Susu jahe", price: "12 rb" },
      { name: "Pisang rebus", price: "7 rb" },
    ],
  },
  {
    id: "oven-batu",
    name: "Oven & Cangkir Batu",
    city: "batu",
    area: "Temas",
    lat: -7.8776,
    lng: 112.5312,
    categories: ["bakery", "date", "specialty"],
    moods: ["keluarga", "ngedate", "santai"],
    budget: "sedang",
    price: "Sekitar 30–50 rb per orang",
    hours: "07.30–20.30",
    address: "Temas, Batu",
    blurb:
      "Tempat contoh untuk pagi di Batu: roti, cokelat, dan meja yang muat untuk keluarga kecil.",
    menu: [
      { name: "Cappuccino", price: "30 rb" },
      { name: "Cinnamon roll", price: "24 rb" },
      { name: "Chocolate croissant", price: "22 rb" },
    ],
  },
  {
    id: "meja-batu",
    name: "Meja Jendela Batu",
    city: "batu",
    area: "Ngaglik",
    lat: -7.8689,
    lng: 112.5231,
    categories: ["work", "specialty", "bakery"],
    moods: ["kerja", "santai"],
    budget: "sedang",
    price: "Sekitar 27–44 rb per orang",
    hours: "08.00–21.00",
    address: "Ngaglik, Batu",
    blurb:
      "Tempat contoh untuk kerja seharian di kota yang lebih sepi: jendela besar, colokan, dan kopi yang bisa diulang.",
    menu: [
      { name: "Batch brew", price: "24 rb" },
      { name: "Latte", price: "32 rb" },
      { name: "Banana bread", price: "20 rb" },
    ],
  },
  {
    id: "sangrai-selecta",
    name: "Sangrai Selecta",
    city: "batu",
    area: "Selecta",
    lat: -7.8548,
    lng: 112.5186,
    categories: ["roastery", "specialty", "view"],
    moods: ["santai", "teman", "keluarga"],
    budget: "lega",
    price: "Sekitar 40–65 rb per orang",
    hours: "09.00–18.00",
    address: "Arah Selecta, Batu",
    blurb:
      "Tempat contoh untuk yang naik ke utara Batu: sangrai, udara dingin, dan waktu yang tidak dikejar.",
    menu: [
      { name: "Cupping mini", price: "45 rb" },
      { name: "Filter", price: "32 rb" },
      { name: "Biji 200 g", price: "90 rb" },
    ],
  },
  {
    id: "gang-temas",
    name: "Gang Kopi Temas",
    city: "batu",
    area: "Temas",
    lat: -7.8798,
    lng: 112.5344,
    categories: ["hidden", "budget", "warkop"],
    moods: ["cepat", "teman", "santai"],
    budget: "hemat",
    price: "Sekitar 10–18 rb per orang",
    hours: "07.00–21.00",
    address: "Gang di Temas, Batu",
    blurb:
      "Tempat contoh yang mudah terlewat. Cocok kalau kamu sudah di Batu tapi ingin yang lebih kecil.",
    menu: [
      { name: "Es kopi susu", price: "14 rb" },
      { name: "Kopi hitam", price: "8 rb" },
      { name: "Tahu isi", price: "6 rb" },
    ],
  },
  {
    id: "lampu-sisir",
    name: "Lampu Kecil Sisir",
    city: "batu",
    area: "Sisir",
    lat: -7.8735,
    lng: 112.5248,
    categories: ["date", "view", "specialty"],
    moods: ["ngedate", "santai"],
    budget: "lega",
    price: "Sekitar 48–75 rb per orang",
    hours: "15.00–23.00",
    address: "Sisir, Batu",
    blurb:
      "Tempat contoh untuk malam: lampu redup, dua kursi, dan minuman yang tidak perlu buru-buru dihabiskan.",
    menu: [
      { name: "Affogato", price: "38 rb" },
      { name: "Mocktail kopi", price: "42 rb" },
      { name: "Cheesecake", price: "32 rb" },
    ],
  },
  {
    id: "teras-songgoriti",
    name: "Teras Songgoriti",
    city: "batu",
    area: "Songgoriti",
    lat: -7.8912,
    lng: 112.4978,
    categories: ["view", "hidden", "date"],
    moods: ["santai", "ngedate", "keluarga"],
    budget: "sedang",
    price: "Sekitar 30–50 rb per orang",
    hours: "08.00–19.00",
    address: "Songgoriti, Batu",
    blurb:
      "Tempat contoh di sisi barat Batu, untuk yang mau view hijau dan ritme yang lebih pelan.",
    menu: [
      { name: "Kopi susu panas", price: "28 rb" },
      { name: "Wedang", price: "18 rb" },
      { name: "Jagung bakar", price: "15 rb" },
    ],
  },
  {
    id: "kedai-junrejo",
    name: "Kedai Junrejo",
    city: "batu",
    area: "Junrejo",
    lat: -7.9014,
    lng: 112.5486,
    categories: ["budget", "work", "bakery"],
    moods: ["kerja", "keluarga", "santai"],
    budget: "hemat",
    price: "Sekitar 16–28 rb per orang",
    hours: "07.00–21.00",
    address: "Junrejo, antara Batu dan Malang",
    blurb:
      "Tempat contoh di jalur antara dua kota, untuk yang mau duduk, nugas, atau istirahat tanpa masuk pusat wisata.",
    menu: [
      { name: "Kopi susu", price: "18 rb" },
      { name: "Teh tarik", price: "14 rb" },
      { name: "Roti bakar", price: "12 rb" },
    ],
  },
];

export const PHOTOS = {
  hero: {
    src: "/photos/pourover-manual.jpg",
    w: 1920,
    h: 1278,
    alt: "Air panas dituang ke dripper kaca di atas teko pour-over",
    pos: "58% 42%",
  },
  heroMobile: {
    src: "/photos/kurasu-exterior.jpg",
    w: 1920,
    h: 2880,
    alt: "Barista di meja kedai kopi Kurasu",
    pos: "50% 38%",
  },
  pastry: {
    src: "/photos/croissant-latte.jpg",
    w: 1920,
    h: 1446,
    alt: "Croissant mentega dan latte di meja kayu",
    pos: "50% 55%",
  },
  room: {
    src: "/photos/cafe-cozy.jpg",
    w: 1920,
    h: 2876,
    alt: "Interior kafe dengan jendela besar dan kursi kayu",
    pos: "50% 40%",
  },
  suggest: {
    src: "/photos/almond-croissant.jpg",
    w: 1920,
    h: 1446,
    alt: "Almond croissant di piring",
    pos: "50% 50%",
  },
};

export const CATEGORY_TILES = [
  { id: "specialty", photo: "/photos/cat-specialty.jpg", w: 1920, h: 1280, pos: "52% 58%" },
  { id: "bakery", photo: "/photos/croissant-shop.jpg", w: 1920, h: 1440, pos: "48% 62%" },
  { id: "work", photo: "/photos/cat-work.jpg", w: 1920, h: 1280, pos: "46% 55%" },
  { id: "view", photo: "/photos/cat-view.jpg", w: 1920, h: 1280, pos: "48% 42%" },
  { id: "hidden", photo: "/photos/cat-hidden.jpg", w: 1920, h: 1440, pos: "42% 48%" },
  { id: "budget", photo: "/photos/cat-budget.jpg", w: 1920, h: 1280, pos: "46% 52%" },
  { id: "date", photo: "/photos/cat-date.jpg", w: 1920, h: 1278, pos: "52% 38%" },
  { id: "roastery", photo: "/photos/cat-roastery.jpg", w: 1920, h: 1348, pos: "50% 48%" },
  { id: "warkop", photo: "/photos/warkop-warung.jpg", w: 960, h: 720, pos: "50% 45%" },
];

export const MAP_BOUNDS = {
  west: 112.47,
  east: 112.68,
  north: -7.83,
  south: -8.03,
};

export const MAP_IMAGE = {
  src: "/photos/map-batu-malang.jpg",
  w: 1222,
  h: 1176,
};

const PLACE_SHOTS = {
  leom: { src: "/photos/place-leom.jpg", w: 1920, h: 3413, pos: "50% 62%" },
  retrorika: { src: "/photos/place-retrorika.jpg", w: 1200, h: 796, pos: "50% 48%" },
  sontoloyo: { src: "/photos/place-sontoloyo.jpg", w: 1280, h: 1707, pos: "50% 58%" },
  "teras-ijen": { src: "/photos/place-teras-ijen.jpg", w: 1920, h: 2560, pos: "50% 42%" },
  "meja-klojen": { src: "/photos/place-meja-klojen.jpg", w: 1920, h: 3413, pos: "50% 42%" },
  "oven-kayutangan": { src: "/photos/place-oven-kayutangan.jpg", w: 1920, h: 1440, pos: "48% 52%" },
  "warkop-oro": { src: "/photos/place-warkop-oro.jpg", w: 1920, h: 1440, pos: "50% 42%" },
  "sangrai-lowokwaru": { src: "/photos/place-sangrai-lowokwaru.jpg", w: 1920, h: 1080, pos: "50% 48%" },
  "gang-blimbing": { src: "/photos/place-gang-blimbing.jpg", w: 1920, h: 1399, pos: "50% 48%" },
  "kedai-dieng": { src: "/photos/place-kedai-dieng.jpg", w: 1920, h: 1082, pos: "50% 48%" },
  "teras-sawojajar": { src: "/photos/place-teras-sawojajar.jpg", w: 1920, h: 1080, pos: "50% 52%" },
  "kopi-lereng": { src: "/photos/place-kopi-lereng.jpg", w: 1920, h: 1080, pos: "50% 48%" },
  "warkop-alun-batu": { src: "/photos/place-warkop-alun-batu.jpg", w: 1920, h: 1440, pos: "42% 58%" },
  "oven-batu": { src: "/photos/place-oven-batu.jpg", w: 1920, h: 1080, pos: "50% 58%" },
  "meja-batu": { src: "/photos/place-meja-batu.jpg", w: 1200, h: 2133, pos: "50% 55%" },
  "sangrai-selecta": { src: "/photos/place-sangrai-selecta.jpg", w: 1920, h: 1280, pos: "50% 48%" },
  "gang-temas": { src: "/photos/place-gang-temas.jpg", w: 1920, h: 1080, pos: "50% 48%" },
  "lampu-sisir": { src: "/photos/place-lampu-sisir.jpg", w: 1920, h: 1080, pos: "50% 52%" },
  "teras-songgoriti": { src: "/photos/place-teras-songgoriti.jpg", w: 1200, h: 2133, pos: "50% 48%" },
  "kedai-junrejo": { src: "/photos/place-kedai-junrejo.jpg", w: 1920, h: 1278, pos: "50% 48%" },
};

export const FEATURED_IDS = ["leom", "retrorika", "kopi-lereng", "oven-batu", "teras-ijen", "meja-klojen"];

export const PHOTO_CREDITS =
  "Foto ilustrasi dari Wikimedia Commons (CC0, CC BY, CC BY-SA): Muhamad Fahrizal Leo Pratama, Bennylin, D.W. Fisher-Freberg, Bahnfrend, Christophe95, Adam Jones, Indonesiagood, Esther Rossini, Rennytan, Gunarta, nugroho adhi, BlueberryCheeseCream, Monika Wahi, RasyaAbhirama13, Ardy Suckier, Firzafp, Prayitno, Cun Cun, Ibnurustamaji, Losarindocell, Nenad Stojkovic, Pinerineks, Hersy ardianty a, Zahwa Afrianti, CSIRO. Bukan foto tempat di katalog. Peta © OpenStreetMap contributors.";

export function placeShot(place) {
  return PLACE_SHOTS[place.id] ?? PLACE_SHOTS.leom;
}

export function cityLabel(id) {
  return id === "batu" ? "Batu" : "Malang";
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function budgetLabel(id) {
  if (id === "hemat") return "Hemat";
  if (id === "sedang") return "Sedang";
  if (id === "lega") return "Lebih longgar";
  if (id === "under25") return "Di bawah Rp25 rb";
  if (id === "25-50") return "Rp25–50 rb";
  if (id === "50-75") return "Rp50–75 rb";
  if (id === "over75") return "Di atas Rp75 rb";
  return id;
}

export const TYPES = [
  { id: "semua", label: "Semua jenis" },
  { id: "coffee-shop", label: "Coffee shop" },
  { id: "cafe", label: "Café" },
  { id: "warkop", label: "Warkop" },
  { id: "roastery", label: "Roastery" },
];

export const MENUS = [
  { id: "semua", label: "Semua menu" },
  { id: "v60", label: "V60" },
  { id: "kopi-susu", label: "Kopi susu" },
  { id: "matcha", label: "Matcha" },
  { id: "cold-brew", label: "Cold brew" },
  { id: "pastry", label: "Pastry" },
];

export const VIEWS = [
  { id: "semua", label: "Semua view" },
  { id: "mountain", label: "Gunung" },
  { id: "garden", label: "Taman" },
  { id: "city", label: "Kota" },
  { id: "outdoor", label: "Outdoor" },
];

export const BUDGET_BANDS = [
  { id: "semua", label: "Semua budget" },
  { id: "under25", label: "Di bawah Rp25 rb" },
  { id: "25-50", label: "Rp25–50 rb" },
  { id: "50-75", label: "Rp50–75 rb" },
  { id: "over75", label: "Di atas Rp75 rb" },
];

export const BUDGET_BANDS_SHORT = [
  { id: "semua", label: "Semua budget" },
  { id: "under25", label: "< Rp25 rb" },
  { id: "25-50", label: "Rp25–50 rb" },
  { id: "50-75", label: "Rp50–75 rb" },
  { id: "over75", label: "> Rp75 rb" },
];

export const ACTIVITY = [
  { id: "semua", label: "Semua suasana" },
  { id: "wfc", label: "WFC" },
  { id: "nongkrong", label: "Nongkrong" },
  { id: "date", label: "Date" },
  { id: "keluarga", label: "Keluarga" },
  { id: "tenang", label: "Tenang" },
];

export const MOOD_TILES = [
  { id: "specialty", label: "Specialty Coffee", photo: "/photos/cat-specialty.jpg", w: 1920, h: 1280, pos: "52% 58%", filters: { category: "specialty" } },
  { id: "warkop", label: "Warkop", photo: "/photos/warkop-warung.jpg", w: 960, h: 720, pos: "50% 45%", filters: { type: "warkop" } },
  { id: "work", label: "Work From Café", photo: "/photos/cat-work.jpg", w: 1920, h: 1280, pos: "46% 55%", filters: { mood: "wfc" } },
  { id: "hidden", label: "Hidden Gems", photo: "/photos/cat-hidden.jpg", w: 1920, h: 1440, pos: "42% 48%", filters: { category: "hidden" } },
  { id: "view", label: "Coffee with a View", photo: "/photos/cat-view.jpg", w: 1920, h: 1280, pos: "48% 42%", filters: { category: "view" } },
  { id: "bakery", label: "Pastry & Bakery", photo: "/photos/croissant-shop.jpg", w: 1920, h: 1440, pos: "48% 62%", filters: { category: "bakery" } },
  { id: "outdoor", label: "Outdoor", photo: "/photos/bromo-view.jpg", w: 1920, h: 1280, pos: "50% 40%", filters: { view: "outdoor" } },
  { id: "pet", label: "Pet Friendly", photo: "/photos/cafe-cozy.jpg", w: 1920, h: 2876, pos: "50% 40%", filters: { pet: "ya" } },
];

export const COLLECTIONS = [
  {
    id: "gunung",
    title: "Ngopi sambil lihat gunung",
    lead: "Titik contoh yang di katalog ini ditandai punya view.",
    photo: "/photos/cat-view.jpg",
    w: 1920,
    h: 1280,
    pos: "48% 42%",
    match: (place) => place.categories.includes("view"),
  },
  {
    id: "nugas",
    title: "Tempat nugas yang nyaman",
    lead: "Titik contoh yang di katalog ini ditandai untuk kerja.",
    photo: "/photos/cat-work.jpg",
    w: 1920,
    h: 1280,
    pos: "46% 55%",
    match: (place) => place.categories.includes("work") || place.moods.includes("kerja"),
  },
  {
    id: "hemat",
    title: "Kopi enak tanpa bikin dompet nangis",
    lead: "Titik contoh dengan kisaran per orang di bawah Rp25 rb. Bukan harga resmi.",
    photo: "/photos/cat-budget.jpg",
    w: 1920,
    h: 1280,
    pos: "46% 52%",
    match: (place) => place.budget === "hemat",
  },
];

export const POSTCARDS = [
  { src: "/photos/pourover-manual.jpg", w: 1920, h: 1278, alt: "Tuang pour-over, foto ilustrasi", pos: "58% 42%" },
  { src: "/photos/cat-view.jpg", w: 1920, h: 1280, alt: "Sawah dan gunung, foto ilustrasi", pos: "48% 42%" },
  { src: "/photos/croissant-latte.jpg", w: 1920, h: 1446, alt: "Croissant dan latte, foto ilustrasi", pos: "50% 55%" },
];

function menuTags(place) {
  const text = place.menu.map((item) => item.name.toLowerCase()).join(" ");
  const tags = [];
  if (/(v60|pour over|manual brew|filter|batch brew)/.test(text)) tags.push("v60");
  if (/kopi susu/.test(text)) tags.push("kopi-susu");
  if (/matcha/.test(text)) tags.push("matcha");
  if (/cold brew/.test(text)) tags.push("cold-brew");
  if (/(roti|croissant|toast|bread|pain|roll|pastry|cheesecake)/.test(text) || place.categories.includes("bakery")) tags.push("pastry");
  return tags;
}

function placeType(place) {
  if (place.categories.includes("warkop")) return "warkop";
  if (place.categories.includes("roastery")) return "roastery";
  if (place.categories.includes("bakery")) return "cafe";
  return "coffee-shop";
}

function placeViews(place) {
  if (!place.categories.includes("view")) return place.city === "malang" ? ["city"] : ["outdoor"];
  return place.city === "batu" ? ["mountain", "outdoor"] : ["city", "outdoor"];
}

function activityTags(place) {
  const tags = [];
  if (place.moods.includes("kerja") || place.categories.includes("work")) tags.push("wfc");
  if (place.moods.includes("teman") || place.moods.includes("cepat")) tags.push("nongkrong");
  if (place.moods.includes("ngedate") || place.categories.includes("date")) tags.push("date");
  if (place.moods.includes("keluarga")) tags.push("keluarga");
  if (place.moods.includes("santai")) tags.push("tenang");
  return tags;
}

function budgetBand(place) {
  if (place.budget === "hemat") return "under25";
  if (place.budget === "sedang") return "25-50";
  return "50-75";
}

function cheapestItem(place) {
  const priced = place.menu
    .map((item) => {
      const n = Number(String(item.price).replace(/[^\d]/g, ""));
      return Number.isFinite(n) ? { name: item.name, price: item.price, n } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.n - b.n);
  return priced[0] ?? null;
}

export function enrichPlace(place) {
  return {
    ...place,
    type: placeType(place),
    menus: menuTags(place),
    views: placeViews(place),
    activities: activityTags(place),
    band: budgetBand(place),
    cheapest: cheapestItem(place),
    minOrder: null,
    petFriendly: null,
  };
}

export const CATALOG = PLACES.map(enrichPlace);

export function typeLabel(id) {
  return TYPES.find((item) => item.id === id)?.label ?? id;
}

export function directionsUrl(place) {
  const query = `${place.name} ${cityLabel(place.city)}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
