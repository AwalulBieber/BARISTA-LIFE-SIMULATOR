import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createCustomerSystem } from "./customerSystem";
import { createCityActivitySystem } from "./cityActivitySystem";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Coffee, DoorOpen, Hand, MousePointer2, RotateCcw, Settings2, Volume2, VolumeX, Smartphone, Wallet, CalendarDays, MapPin, MessageSquare, Instagram, Store, Trophy, Award } from "lucide-react";

type Target = { id: string; label: string; hint: string };
type CustomerInfo = { id: number; name: string; order: string; status: string };
type IngredientKey = "beans" | "milk" | "water" | "ice" | "sugarSyrup" | "flavorSyrup" | "chocolate" | "matcha" | "tea" | "taro" | "redVelvet" | "strawberrySyrup" | "potatoes" | "nuggets" | "indomie" | "eggs" | "sausage" | "meatballs" | "cheese" | "bread" | "butter";
type RecipeStep = { station: "grinder" | "counter" | "espresso" | "steam" | "fryer" | "stove" | "toaster"; label: string; instruction: string; ingredients: Partial<Record<IngredientKey, number>> };
type ActiveOrder = { id: number; ticket: string; name: string; order: string; step: number; steps: RecipeStep[]; weighed: string[]; toppings: string[]; qualityScore: number };
type SupplierItem = { key: IngredientKey; pack: number; price: number };
type DecorationItem = { key: string; name: string; detail: string; price: number };
const decorationCatalog: DecorationItem[] = [
  { key: "sofa", name: "Sofa dua dudukan", detail: "Area santai pelanggan", price: 850000 },
  { key: "round-table", name: "Meja bundar + kursi", detail: "Tambahan area duduk", price: 650000 },
  { key: "floor-lamp", name: "Lampu lantai", detail: "Pencahayaan sudut kedai", price: 275000 },
  { key: "wall-art", name: "Lukisan dinding", detail: "Aksen visual minimalis", price: 180000 },
  { key: "plant", name: "Tanaman indoor", detail: "Dekorasi hijau", price: 125000 },
  { key: "rug", name: "Karpet area santai", detail: "Karpet warna netral", price: 225000 },
  { key: "wall-shelf", name: "Rak dinding", detail: "Rak dekorasi tambahan", price: 320000 }
];
const progressionLevels = [
  { name: "Kedai Baru", xp: 0, subtitle: "Mulai bangun nama kedaimu." },
  { name: "Kedai Berkembang", xp: 150, subtitle: "Pelanggan mulai mengenal kedai." },
  { name: "Kedai Ramai", xp: 400, subtitle: "Operasional semakin stabil." },
  { name: "Coffee Shop Favorit", xp: 800, subtitle: "Kedai punya pelanggan setia." },
  { name: "Ikon Kota", xp: 1400, subtitle: "Bisnis kopi yang dikenal luas." }
];

const menuPrices: Record<string, number> = {
  "Es Kopi Susu": 18000, "Kopi Susu Gula Aren": 20000, "Vanilla Latte": 22000, "Caramel Latte": 22000,
  "Hazelnut Latte": 22000, "Butterscotch Latte": 23000, "Tiramisu Latte": 23000, Mocha: 22000,
  Cappuccino: 20000, "Cafe Latte": 20000, "Flat White": 20000, "Iced Latte": 19000,
  Americano: 15000, "Iced Americano": 16000, "Long Black": 15000, "Matcha Latte": 22000,
  "Iced Chocolate": 20000, "Hot Chocolate": 19000, "Hazelnut Chocolate": 22000, "Taro Latte": 20000,
  "Red Velvet": 20000, "Thai Tea": 16000, "Lemon Tea": 14000, "Strawberry Milk": 19000, "Milk Tea": 16000, "Kentang Goreng": 15000, "Chicken Nugget": 17000, "Indomie Goreng": 12000, "Indomie Kuah": 12000, "Roti Bakar": 15000
};
const cityDestinations = [
  { id: "shop", name: "Coffee shop", detail: "Kedai milikmu", x: 0, z: 7.5, icon: "☕" },
  { id: "minimart", name: "Toko sembako", detail: "Belanja kebutuhan harian", x: -11, z: 14.2, icon: "🛒" },
  { id: "photocopy", name: "Fotokopi", detail: "Ruko sebelah kedai", x: 11, z: 14.2, icon: "▤" },
  { id: "workshop", name: "Bengkel", detail: "Area servis kendaraan", x: -22, z: 21.3, icon: "🔧" },
  { id: "warung", name: "Warung", detail: "Tempat makan sekitar", x: 22, z: 21.3, icon: "🍜" },
  { id: "town", name: "Pusat kota", detail: "Area jalan utama", x: 0, z: 29, icon: "＋" }
] as const;
const supplierItems: SupplierItem[] = [
  { key: "beans", pack: 1000, price: 145000 }, { key: "milk", pack: 1000, price: 22000 },
  { key: "water", pack: 5000, price: 9000 }, { key: "ice", pack: 1000, price: 6000 },
  { key: "sugarSyrup", pack: 500, price: 18000 }, { key: "flavorSyrup", pack: 500, price: 35000 },
  { key: "chocolate", pack: 250, price: 28000 }, { key: "matcha", pack: 100, price: 42000 },
  { key: "tea", pack: 100, price: 16000 }, { key: "taro", pack: 250, price: 25000 },
  { key: "redVelvet", pack: 250, price: 27000 }, { key: "strawberrySyrup", pack: 500, price: 32000 },
  { key: "potatoes", pack: 1000, price: 28000 }, { key: "nuggets", pack: 500, price: 32000 },
  { key: "indomie", pack: 40, price: 140000 }, { key: "eggs", pack: 30, price: 60000 },
  { key: "sausage", pack: 500, price: 38000 }, { key: "meatballs", pack: 500, price: 42000 }, { key: "cheese", pack: 250, price: 35000 },
  { key: "bread", pack: 20, price: 40000 }, { key: "butter", pack: 250, price: 28000 }
];
const ingredientNames: Record<IngredientKey, string> = {
  beans: "Biji kopi (g)", milk: "Susu (ml)", water: "Air (ml)", ice: "Es batu (g)",
  sugarSyrup: "Gula cair (ml)", flavorSyrup: "Sirup rasa (ml)", chocolate: "Bubuk cokelat (g)",
  matcha: "Bubuk matcha (g)", tea: "Teh (g)", taro: "Bubuk taro (g)",
  redVelvet: "Bubuk red velvet (g)", strawberrySyrup: "Sirup strawberry (ml)", potatoes: "Kentang beku (g)", nuggets: "Chicken nugget (g)", indomie: "Mi instan (g)", eggs: "Telur (g)", sausage: "Sosis (g)", meatballs: "Bakso (g)", cheese: "Keju (g)", bread: "Roti tawar (g)", butter: "Mentega (g)"
};
const initialInventory: Record<IngredientKey, number> = {
  beans: 500, milk: 3000, water: 5000, ice: 2000, sugarSyrup: 500,
  flavorSyrup: 500, chocolate: 300, matcha: 200, tea: 200, taro: 200,
  redVelvet: 200, strawberrySyrup: 300, potatoes: 1000, nuggets: 500, indomie: 850, eggs: 550, sausage: 500, meatballs: 500, cheese: 250, bread: 1000, butter: 250
};
const espressoRecipe = (finish: string, finishItems: Partial<Record<IngredientKey, number>>, steamMilk = false): RecipeStep[] => {
  const finalItems = { ...finishItems };
  const milkAmount = steamMilk ? (finalItems.milk ?? 0) : 0;
  if (steamMilk) delete finalItems.milk;
  const steps: RecipeStep[] = [
    { station: "grinder", label: "GRINDER", instruction: "Timbang 18 gram biji kopi, masukkan ke grinder, lalu giling sampai halus merata.", ingredients: { beans: 18 } },
    { station: "counter", label: "AREA TAMPING", instruction: "Masukkan bubuk kopi ke portafilter, ratakan permukaannya, lalu tekan tamper sampai padat dan rata.", ingredients: {} },
    { station: "espresso", label: "MESIN ESPRESSO", instruction: "Pasang portafilter ke group head, letakkan cangkir, lalu ekstrak espresso dengan 36 ml air.", ingredients: { water: 36 } }
  ];
  if (milkAmount > 0) steps.push({ station: "steam", label: "STEAM MILK", instruction: "Tuang susu yang sudah ditimbang ke milk pitcher. Purge steam wand, posisikan ujung wand dekat permukaan susu, lalu steam sampai tekstur sesuai menu.", ingredients: { milk: milkAmount } });
  steps.push({ station: "counter", label: "AREA FINISHING", instruction: finish, ingredients: finalItems });
  return steps;
};
const milkRecipe = (base: string, finish: string, baseItems: Partial<Record<IngredientKey, number>>, finishItems: Partial<Record<IngredientKey, number>>, steamMilk = false): RecipeStep[] => {
  const finalItems = { ...finishItems };
  const milkAmount = steamMilk ? (finalItems.milk ?? 0) : 0;
  if (steamMilk) delete finalItems.milk;
  const steps: RecipeStep[] = [{ station: "counter", label: "AREA BARISTA", instruction: base, ingredients: baseItems }];
  if (milkAmount > 0) steps.push({ station: "steam", label: "STEAM MILK", instruction: "Timbang susu, tuang ke milk pitcher, lalu steam sampai panas dan teksturnya halus.", ingredients: { milk: milkAmount } });
  steps.push({ station: "counter", label: "AREA FINISHING", instruction: finish, ingredients: finalItems });
  return steps;
};
const recipes: Record<string, RecipeStep[]> = {
  "Es Kopi Susu": espressoRecipe("Tambahkan 150 ml susu, 15 ml gula cair, dan 100 gram es batu.", { milk: 150, sugarSyrup: 15, ice: 100 }),
  "Kopi Susu Gula Aren": espressoRecipe("Tambahkan susu, sirup rasa gula aren, dan es.", { milk: 150, flavorSyrup: 20, ice: 100 }),
  "Vanilla Latte": espressoRecipe("Tuangkan susu steamed dan sirup vanilla ke espresso.", { milk: 180, flavorSyrup: 15 }, true),
  "Caramel Latte": espressoRecipe("Tuangkan susu steamed dan sirup caramel ke espresso.", { milk: 180, flavorSyrup: 15 }, true),
  "Hazelnut Latte": espressoRecipe("Tuangkan susu steamed dan sirup hazelnut ke espresso.", { milk: 180, flavorSyrup: 15 }, true),
  "Butterscotch Latte": espressoRecipe("Tuangkan susu steamed dan sirup butterscotch ke espresso.", { milk: 180, flavorSyrup: 15 }, true),
  "Tiramisu Latte": espressoRecipe("Tuangkan susu steamed dan sirup tiramisu ke espresso.", { milk: 180, flavorSyrup: 15 }, true),
  "Mocha": espressoRecipe("Tuangkan susu steamed dan campuran cokelat ke espresso.", { milk: 150, chocolate: 20 }, true),
  "Cappuccino": espressoRecipe("Tuangkan microfoam ke espresso dan rapikan permukaannya.", { milk: 120 }, true),
  "Cafe Latte": espressoRecipe("Tuangkan susu steamed ke espresso.", { milk: 180 }, true),
  "Flat White": espressoRecipe("Tuangkan microfoam halus ke espresso.", { milk: 150 }, true),
  "Iced Latte": espressoRecipe("Tambahkan susu dingin dan es batu.", { milk: 180, ice: 100 }),
  "Americano": espressoRecipe("Tambahkan air ke espresso.", { water: 120 }),
  "Iced Americano": espressoRecipe("Tambahkan air dingin dan es batu.", { water: 120, ice: 120 }),
  "Long Black": espressoRecipe("Tuangkan espresso ke air panas.", { water: 120 }),
  "Matcha Latte": milkRecipe("Larutkan matcha dengan sedikit air.", "Tambahkan susu dan es, lalu aduk rata.", { matcha: 5, water: 30 }, { milk: 180, ice: 100 }),
  "Iced Chocolate": milkRecipe("Larutkan bubuk cokelat dengan sedikit air.", "Tambahkan susu dan es.", { chocolate: 25, water: 30 }, { milk: 180, ice: 100 }),
  "Hot Chocolate": milkRecipe("Larutkan bubuk cokelat dengan air hangat.", "Tuangkan susu steamed ke campuran cokelat.", { chocolate: 25, water: 40 }, { milk: 180 }, true),
  "Hazelnut Chocolate": milkRecipe("Larutkan cokelat dan sirup hazelnut.", "Tambahkan susu.", { chocolate: 20, flavorSyrup: 10, water: 30 }, { milk: 180 }),
  "Taro Latte": milkRecipe("Larutkan bubuk taro.", "Tambahkan susu dan es.", { taro: 20, water: 30 }, { milk: 180, ice: 100 }),
  "Red Velvet": milkRecipe("Larutkan bubuk red velvet.", "Tambahkan susu dan es.", { redVelvet: 20, water: 30 }, { milk: 180, ice: 100 }),
  "Thai Tea": milkRecipe("Seduh teh thai hingga pekat.", "Tambahkan susu dan es.", { tea: 8, water: 100 }, { milk: 120, ice: 100 }),
  "Lemon Tea": milkRecipe("Seduh teh dan campurkan lemon.", "Tambahkan gula cair dan es.", { tea: 5, water: 120 }, { sugarSyrup: 15, ice: 100 }),
  "Strawberry Milk": milkRecipe("Siapkan sirup strawberry di gelas.", "Tambahkan susu dan es.", { strawberrySyrup: 20 }, { milk: 180, ice: 100 }),
  "Milk Tea": milkRecipe("Seduh teh hingga pekat.", "Tambahkan susu dan gula cair.", { tea: 5, water: 100 }, { milk: 120, sugarSyrup: 10 }),
  "Kentang Goreng": [
    { station: "counter", label: "PORSI KENTANG", instruction: "Timbang 150 gram kentang beku untuk satu porsi.", ingredients: { potatoes: 150 } },
    { station: "fryer", label: "DEEP FRYER", instruction: "Masukkan kentang ke keranjang fryer, turunkan ke minyak, lalu goreng hingga keemasan.", ingredients: {} },
    { station: "counter", label: "PLATING", instruction: "Angkat kentang, tiriskan, lalu sajikan di piring.", ingredients: {} }
  ],
  "Chicken Nugget": [
    { station: "counter", label: "PORSI NUGGET", instruction: "Timbang 120 gram chicken nugget untuk satu porsi.", ingredients: { nuggets: 120 } },
    { station: "fryer", label: "DEEP FRYER", instruction: "Masukkan nugget ke keranjang fryer dan goreng hingga matang merata.", ingredients: {} },
    { station: "counter", label: "PLATING", instruction: "Angkat nugget, tiriskan, lalu sajikan dengan saus.", ingredients: {} }
  ],
  "Indomie Goreng": [
    { station: "counter", label: "SIAPKAN MI", instruction: "Ambil satu porsi mi instan dan timbang 85 gram.", ingredients: { indomie: 85 } },
    { station: "stove", label: "REBUS & MASAK", instruction: "Isi panci dengan 400 ml air, rebus mi hingga lunak, lalu tiriskan dan campurkan bumbu.", ingredients: { water: 400 } },
    { station: "counter", label: "PLATING", instruction: "Pindahkan mi ke piring dan rapikan topping sebelum disajikan.", ingredients: {} }
  ],
  "Indomie Kuah": [
    { station: "counter", label: "SIAPKAN MI", instruction: "Ambil satu porsi mi instan dan timbang 85 gram.", ingredients: { indomie: 85 } },
    { station: "stove", label: "REBUS & MASAK", instruction: "Rebus mi dalam 400 ml air hingga matang, lalu masukkan bumbu ke mangkuk dan tuangkan kuah.", ingredients: { water: 400 } },
    { station: "counter", label: "PLATING", instruction: "Pindahkan mi dan kuah ke mangkuk, lalu siapkan untuk disajikan.", ingredients: {} }
  ],
  "Roti Bakar": [
    { station: "counter", label: "SIAPKAN ROTI", instruction: "Timbang 100 gram roti tawar dan 10 gram mentega.", ingredients: { bread: 100, butter: 10 } },
    { station: "toaster", label: "PEMANGGANG ROTI", instruction: "Masukkan roti ke pemanggang, turunkan tuas, dan panggang sampai berwarna keemasan.", ingredients: {} },
    { station: "counter", label: "PLATING", instruction: "Angkat roti, susun di piring, lalu sajikan.", ingredients: {} }
  ]
};

const toastToppingOptions: { id: string; label: string; ingredient: IngredientKey; amount: number; price: number }[] = [
  { id: "toast-chocolate", label: "Cokelat", ingredient: "chocolate", amount: 20, price: 3000 },
  { id: "toast-cheese", label: "Keju", ingredient: "cheese", amount: 25, price: 4000 },
  { id: "toast-strawberry", label: "Strawberry", ingredient: "strawberrySyrup", amount: 15, price: 3000 }
];
const toppingOptions: { id: string; label: string; ingredient: IngredientKey; amount: number; price: number }[] = [
  { id: "egg", label: "Telur", ingredient: "eggs", amount: 50, price: 3000 },
  { id: "sausage", label: "Sosis", ingredient: "sausage", amount: 40, price: 4000 },
  { id: "meatballs", label: "Bakso", ingredient: "meatballs", amount: 50, price: 4000 },
  { id: "cheese", label: "Keju", ingredient: "cheese", amount: 20, price: 3000 }
];
const buildOrderSteps = (order: string, toppings: string[] = []): RecipeStep[] => {
  const base = recipes[order] ?? recipes["Americano"];
  if (!toppings.length) return base;
  if (order === "Roti Bakar") {
    const chosenToast = toastToppingOptions.filter(item => toppings.includes(item.id));
    const toastSteps: RecipeStep[] = chosenToast.map(item => ({ station: "counter", label: "TAMBAHKAN " + item.label.toUpperCase(), instruction: "Timbang " + item.amount + " gram " + item.label.toLowerCase() + ", lalu oleskan atau taburkan merata pada roti bakar.", ingredients: { [item.ingredient]: item.amount } }));
    return [...base.slice(0, -1), ...toastSteps, base[base.length - 1]];
  }
  if (!order.startsWith("Indomie")) return base;
  const chosen = toppingOptions.filter(item => toppings.includes(item.id));
  const toppingSteps: RecipeStep[] = chosen.map(item => ({
    station: item.id === "sausage" ? "fryer" : item.id === "cheese" ? "counter" : "stove",
    label: item.id === "egg" ? "REBUS TELUR" : item.id === "sausage" ? "GORENG SOSIS" : item.id === "meatballs" ? "REBUS BAKSO" : "SIAPKAN KEJU",
    instruction: item.id === "egg"
      ? "Timbang telur, rebus hingga matang, lalu kupas dan belah menjadi dua."
      : item.id === "sausage"
        ? "Timbang sosis, masukkan ke keranjang fryer, lalu goreng hingga matang."
        : item.id === "meatballs"
          ? "Timbang bakso, masukkan ke panci dan rebus hingga matang."
          : "Timbang keju, lalu siapkan taburan untuk mi.",
    ingredients: { [item.ingredient]: item.amount }
  }));
  return [...base.slice(0, -1), ...toppingSteps, base[base.length - 1]];
};

const targetInfo: Record<string, Target> = {
  counter: { id: "counter", label: "Meja barista", hint: "Area kerja barista. Peralatan kopi akan ditempatkan di sini." },
  espresso: { id: "espresso", label: "Mesin espresso", hint: "Pastikan dosis kopi sudah digiling dan ditimbang, lalu ekstrak espresso sesuai resep." },
  steam: { id: "steam", label: "Steam wand", hint: "Gunakan steam wand untuk memanaskan dan membentuk tekstur susu setelah susu ditimbang." },
  grinder: { id: "grinder", label: "Coffee grinder", hint: "Giling biji kopi sesuai dosis resep setelah menimbangnya di timbangan digital." },
  door: { id: "door", label: "Pintu depan", hint: "Pintu masuk coffee shop." },
  table: { id: "table", label: "Meja pelanggan", hint: "Area duduk pelanggan. Sistem pelanggan akan ditambahkan pada tahap berikutnya." },
  plant: { id: "plant", label: "Tanaman dekorasi", hint: "Dekorasi interior coffee shop." },
  scale: { id: "scale", label: "Timbangan digital", hint: "Timbang setiap bahan sesuai target resep sebelum digunakan." },
  fryer: { id: "fryer", label: "Deep fryer", hint: "Alat penggoreng untuk kentang dan chicken nugget." },
  stove: { id: "stove", label: "Kompor dapur", hint: "Kompor untuk merebus air dan memasak mi instan." },
  toaster: { id: "toaster", label: "Pemanggang roti", hint: "Pemanggang elektrik untuk membuat roti bakar." }
};

type Review = { id: number; customer: string; menu: string; rating: number; comment: string; day: number };
type PlayerAppearance = { name: string; skin: string; shirt: string; hair: string; pants: string; shoes: string; hairStyle: "Short" | "Curly" | "Long"; outfit: "T-shirt" | "Hoodie" | "Apron" };
const defaultPlayerAppearance: PlayerAppearance = { name: "Barista", skin: "#b97850", shirt: "#303b35", hair: "#24201d", pants: "#30343a", shoes: "#17191c", hairStyle: "Short", outfit: "Apron" };
type GameSettings = { audioVolume: number; invertCamera: boolean; uiScale: number; showInteractionHints: boolean; graphicsPreset: "Low" | "Medium" | "High" | "Ultra"; cameraSensitivity: number; moveSpeed: number; showCrosshair: boolean; autosaveEnabled: boolean; gameSpeed: number; gameLanguage: "Indonesia" | "English"; isMuted: boolean };
const defaultSettings: GameSettings = { audioVolume: 0.65, invertCamera: false, uiScale: 1, showInteractionHints: true, graphicsPreset: "Medium", cameraSensitivity: 1, moveSpeed: 1, showCrosshair: true, autosaveEnabled: true, gameSpeed: 1, gameLanguage: "Indonesia", isMuted: false };
function readSettings(): GameSettings {
  try { const raw = localStorage.getItem("barista-life-settings"); return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings; }
  catch { return defaultSettings; }
}
type GameSave = { version: 1; gameMode?: "Career" | "Sandbox"; progressionXp?: number; inventory: Record<IngredientKey, number>; money: number; openingTime: string; closingTime: string; equipmentCondition: number; dayNumber: number; gameMinute: number; revenue: number; expenses: number; servedCount: number; menuSales: Record<string, number>; reviews?: Review[]; menuPriceOverrides?: Record<string, number>; ownedDecorations?: string[]; promoName?: string; promoSeconds?: number; loyaltyVisits?: Record<string, number>; cityEvent?: string; cityEventMultiplier?: number; weather?: "Cerah" | "Mendung" | "Hujan" };

function readGameSave(slot = 1): GameSave | null {
  try {
    const raw = localStorage.getItem(`barista-life-save-slot-${slot}`);
    if (!raw) return null;
    const data = JSON.parse(raw) as GameSave;
    if (data.version !== 1 || typeof data.money !== "number" || !data.inventory) return null;
    return data;
  } catch { return null; }
}

function CharacterPreview({ appearance }: { appearance: PlayerAppearance }) {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#252b26");
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 1.55, 5.4);
    camera.lookAt(0, 1.08, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x343a32, 2));
    const key = new THREE.DirectionalLight(0xffe5c5, 2.2);
    key.position.set(2, 4, 4); scene.add(key);
    const fill = new THREE.DirectionalLight(0xc8d8ff, 0.65);
    fill.position.set(-3, 2, -2); scene.add(fill);
    const avatar = new THREE.Group(); scene.add(avatar);
    const skin = new THREE.MeshStandardMaterial({ color: appearance.skin, roughness: 0.86 });
    const shirt = new THREE.MeshStandardMaterial({ color: appearance.shirt, roughness: 0.9 });
    const hair = new THREE.MeshStandardMaterial({ color: appearance.hair, roughness: 0.95 });
    const pants = new THREE.MeshStandardMaterial({ color: appearance.pants, roughness: 0.95 });
    const shoes = new THREE.MeshStandardMaterial({ color: appearance.shoes, roughness: 0.95 });
    const apron = new THREE.MeshStandardMaterial({ color: "#a58a66", roughness: 0.95 });
    const dark = new THREE.MeshStandardMaterial({ color: "#34251f", roughness: 0.8 });
    const eye = new THREE.MeshStandardMaterial({ color: "#211b18", roughness: 0.5 });
    const make = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, sx=1, sy=1, sz=1) => {
      const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz); avatar.add(mesh); return mesh;
    };
    make(new THREE.CapsuleGeometry(0.24,0.5,5,12), shirt, 0,1.13,0,1,1,0.72);
    make(new THREE.SphereGeometry(0.22,20,16), skin, 0,1.82,0,0.92,1.12,0.88);
    make(new THREE.SphereGeometry(0.055,12,10),skin,-0.205,1.8,0,1,1.25,0.65);
    make(new THREE.SphereGeometry(0.055,12,10),skin,0.205,1.8,0,1,1.25,0.65);
    make(new THREE.SphereGeometry(0.225,20,14,0,Math.PI*2,0,Math.PI*0.58), hair, 0,1.91,-0.015,1.04,1.12,1);
    if (appearance.hairStyle === "Curly") {
      for(let n=0;n<9;n++){const angle=n/9*Math.PI*2;make(new THREE.SphereGeometry(0.075,10,8),hair,Math.cos(angle)*0.17,2.02+Math.sin(angle)*0.06,Math.sin(angle)*0.14,1,1,1);}
    } else if (appearance.hairStyle === "Long") {
      make(new THREE.CapsuleGeometry(0.075,0.32,4,8),hair,-0.19,1.73,-0.02,1,1,1);
      make(new THREE.CapsuleGeometry(0.075,0.32,4,8),hair,0.19,1.73,-0.02,1,1,1);
    }
    for(const side of [-1,1]){
      make(new THREE.SphereGeometry(0.022,10,8),eye,side*0.075,1.84,0.192,1,1,0.65);
      make(new THREE.BoxGeometry(0.07,0.014,0.018),dark,side*0.075,1.89,0.188);
    }
    make(new THREE.SphereGeometry(0.025,10,8),skin,0,1.79,0.205,0.8,1.3,0.8);
    make(new THREE.BoxGeometry(0.07,0.012,0.012),dark,0,1.735,0.195,1,1,1);
    const armL=make(new THREE.CapsuleGeometry(0.07,0.38,4,8),shirt,-0.3,1.12,0,1,1,1);
    const armR=make(new THREE.CapsuleGeometry(0.07,0.38,4,8),shirt,0.3,1.12,0,1,1,1);
    make(new THREE.SphereGeometry(0.065,12,10),skin,-0.3,0.86,0.015);
    make(new THREE.SphereGeometry(0.065,12,10),skin,0.3,0.86,0.015);
    make(new THREE.CapsuleGeometry(0.105,0.55,4,8),pants,-0.13,0.48,0,1,1,1);
    make(new THREE.CapsuleGeometry(0.105,0.55,4,8),pants,0.13,0.48,0,1,1,1);
    make(new THREE.BoxGeometry(0.22,0.12,0.38),shoes,-0.13,0.12,0.08);
    make(new THREE.BoxGeometry(0.22,0.12,0.38),shoes,0.13,0.12,0.08);
    if(appearance.outfit==="Apron"){
      make(new RoundedBoxGeometry(0.38,0.55,0.045,3,0.03),apron,0,1.13,0.27);
      make(new THREE.BoxGeometry(0.045,0.28,0.04),apron,-0.16,1.42,0.23);
      make(new THREE.BoxGeometry(0.045,0.28,0.04),apron,0.16,1.42,0.23);
      make(new THREE.BoxGeometry(0.13,0.09,0.012),dark,0,1.03,0.299);
    } else if(appearance.outfit==="Hoodie"){
      make(new THREE.TorusGeometry(0.19,0.07,8,16,Math.PI),shirt,0,1.45,-0.12,1,1,1);
      make(new THREE.BoxGeometry(0.012,0.22,0.012),dark,-0.035,1.13,0.26);
      make(new THREE.BoxGeometry(0.012,0.22,0.012),dark,0.035,1.13,0.26);
    }
    const floor = new THREE.Mesh(new THREE.CircleGeometry(0.9,32),new THREE.MeshStandardMaterial({color:"#343b34",roughness:1}));
    floor.rotation.x=-Math.PI/2;floor.position.y=0.015;scene.add(floor);
    let frame=0, tick=0;
    const animate=(time:number)=>{frame=requestAnimationFrame(animate);tick=time*0.00035;avatar.rotation.y=Math.sin(tick)*0.12;armL.rotation.z=Math.sin(tick*2)*0.035;armR.rotation.z=-Math.sin(tick*2)*0.035;renderer.render(scene,camera);};
    animate(0);
    const observer = new ResizeObserver(()=>{if(!host.clientWidth||!host.clientHeight)return;camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);});
    observer.observe(host);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();host.removeChild(renderer.domElement);renderer.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose();}});};
  }, [appearance]);
  return <div className="character-preview" ref={hostRef} aria-label="Pratinjau karakter 3D"/>;
}
export default function App() {
  const [loadedSave] = useState<GameSave | null>(() => readGameSave(1));
  const [settingsLoaded] = useState<GameSettings>(() => readSettings());
  const [mainMenuOpen, setMainMenuOpen] = useState(true);
  const [gameMode, setGameMode] = useState<"Career" | "Sandbox">(loadedSave?.gameMode ?? "Career");
  const [mainSettingsOpen, setMainSettingsOpen] = useState(false);
  const [characterEditorOpen, setCharacterEditorOpen] = useState(false);
  const [playerAppearance, setPlayerAppearance] = useState<PlayerAppearance>(() => { try { const value = localStorage.getItem("barista-life-character"); return value ? { ...defaultPlayerAppearance, ...JSON.parse(value) } : defaultPlayerAppearance; } catch { return defaultPlayerAppearance; } });
  const [settingsTab, setSettingsTab] = useState<"audio" | "graphics" | "controls" | "display" | "gameplay" | "language" | "about">("audio");
  const [invertCamera, setInvertCamera] = useState(settingsLoaded.invertCamera);
  const [uiScale, setUiScale] = useState(settingsLoaded.uiScale);
  const [showInteractionHints, setShowInteractionHints] = useState(settingsLoaded.showInteractionHints);
  const [graphicsPreset, setGraphicsPreset] = useState<GameSettings["graphicsPreset"]>(settingsLoaded.graphicsPreset);
  const [cameraSensitivity, setCameraSensitivity] = useState(settingsLoaded.cameraSensitivity);
  const [moveSpeed, setMoveSpeed] = useState(settingsLoaded.moveSpeed);
  const [showCrosshair, setShowCrosshair] = useState(settingsLoaded.showCrosshair);
  const [autosaveEnabled, setAutosaveEnabled] = useState(settingsLoaded.autosaveEnabled);
  const [gameSpeed, setGameSpeed] = useState(settingsLoaded.gameSpeed);
  const [gameLanguage, setGameLanguage] = useState<GameSettings["gameLanguage"]>(settingsLoaded.gameLanguage);
  const [activeSaveSlot, setActiveSaveSlot] = useState(1);
  const [saveSlotsOpen, setSaveSlotsOpen] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Target | null>(null);
  const [activeCustomer, setActiveCustomer] = useState<CustomerInfo | null>(null);
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [inventory, setInventory] = useState<Record<IngredientKey, number>>({ ...initialInventory, ...(loadedSave?.inventory ?? {}) });
  const [stockNotice, setStockNotice] = useState("");
  const [money, setMoney] = useState(loadedSave?.money ?? 50000000);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [decorationOpen, setDecorationOpen] = useState(false);
  const [ownedDecorations, setOwnedDecorations] = useState<string[]>(loadedSave?.ownedDecorations ?? []);
  const [supplierMessage, setSupplierMessage] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [operationsOpen, setOperationsOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [playerPosition, setPlayerPosition] = useState({ x: 0, z: 0 });
  const [cityWaypoint, setCityWaypoint] = useState<(typeof cityDestinations)[number] | null>(null);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [phoneTab, setPhoneTab] = useState<"home" | "bank" | "calendar" | "map" | "social" | "reviews" | "inventory" | "progress">("home");
  const [shopOpen, setShopOpen] = useState(true);
  const [openingTime, setOpeningTime] = useState(loadedSave?.openingTime ?? "08:00");
  const [closingTime, setClosingTime] = useState(loadedSave?.closingTime ?? "22:00");
  const [equipmentCondition, setEquipmentCondition] = useState(loadedSave?.equipmentCondition ?? 100);
  const [dayNumber, setDayNumber] = useState(loadedSave?.dayNumber ?? 1);
  const [gameMinute, setGameMinute] = useState(loadedSave?.gameMinute ?? 480);
  const [saveNotice, setSaveNotice] = useState(loadedSave ? "Save ditemukan" : "Belum ada save");
  const [utilityAccrued, setUtilityAccrued] = useState(60000);
  const [revenue, setRevenue] = useState(loadedSave?.revenue ?? 0);
  const [expenses, setExpenses] = useState(loadedSave?.expenses ?? 0);
  const [servedCount, setServedCount] = useState(loadedSave?.servedCount ?? 0);
  const [progressionXp, setProgressionXp] = useState(loadedSave?.progressionXp ?? (loadedSave?.servedCount ?? 0) * 50);
  const [menuSales, setMenuSales] = useState<Record<string, number>>(loadedSave?.menuSales ?? {});
  const [menuPriceOverrides, setMenuPriceOverrides] = useState<Record<string, number>>(loadedSave?.menuPriceOverrides ?? {});
  const [supplierQuantities, setSupplierQuantities] = useState<Partial<Record<IngredientKey, number>>>({});
  const [reviews, setReviews] = useState<Review[]>(loadedSave?.reviews ?? []);
  const [promoName, setPromoName] = useState(loadedSave?.promoName ?? "");
  const [promoSeconds, setPromoSeconds] = useState(loadedSave?.promoSeconds ?? 0);
  const [loyaltyVisits, setLoyaltyVisits] = useState<Record<string, number>>(loadedSave?.loyaltyVisits ?? {});
  const [cityEvent, setCityEvent] = useState(loadedSave?.cityEvent ?? "Hari Kota Normal");
  const [cityEventMultiplier, setCityEventMultiplier] = useState(loadedSave?.cityEventMultiplier ?? 1);
  const [weather, setWeather] = useState<"Cerah" | "Mendung" | "Hujan">(loadedSave?.weather ?? "Cerah");
  const [scaleReading, setScaleReading] = useState("");
  const [latteArtOpen, setLatteArtOpen] = useState(false);
  const [latteArtPattern, setLatteArtPattern] = useState<"heart" | "tulip" | "rosetta">("heart");
  const [latteArtStep, setLatteArtStep] = useState(0);
  const [latteArtFeedback, setLatteArtFeedback] = useState("");
  const [hint, setHint] = useState("Jelajahi ruko dan sentuh objek untuk berinteraksi.");
  const [joystick, setJoystick] = useState({ x: 0, y: 0 });
  const [isMuted, setIsMuted] = useState(settingsLoaded.isMuted);
  const [audioVolume, setAudioVolume] = useState(settingsLoaded.audioVolume);
  const [freeLook, setFreeLook] = useState(false);
  const joystickRef = useRef({ x: 0, y: 0 });
  const freeLookRef = useRef(false);
  const cameraSensitivityRef = useRef(1);
  const moveSpeedRef = useRef(1);
  const invertCameraRef = useRef(false);
  const previousMinuteRef = useRef(loadedSave?.gameMinute ?? 480);

  useEffect(() => {
    joystickRef.current = joystick;
  }, [joystick]);

  useEffect(() => {
    setScaleReading("");
  }, [activeOrder?.id, activeOrder?.step]);

  useEffect(() => {
    freeLookRef.current = freeLook;
  }, [freeLook]);

  useEffect(() => {
    const timer = window.setInterval(() => setGameMinute(value => (value + gameSpeed) % 1440), 1000);
    return () => window.clearInterval(timer);
  }, [gameSpeed]);

  useEffect(() => {
    cameraSensitivityRef.current = cameraSensitivity;
    moveSpeedRef.current = moveSpeed;
    invertCameraRef.current = invertCamera;
  }, [cameraSensitivity, moveSpeed, invertCamera]);

  useEffect(() => {
    localStorage.setItem("barista-life-character", JSON.stringify(playerAppearance));
    window.dispatchEvent(new CustomEvent("barista-player-appearance", { detail: playerAppearance }));
  }, [playerAppearance]);

  useEffect(() => {
    const settings: GameSettings = { audioVolume, invertCamera, uiScale, showInteractionHints, graphicsPreset, cameraSensitivity, moveSpeed, showCrosshair, autosaveEnabled, gameSpeed, gameLanguage, isMuted };
    try { localStorage.setItem("barista-life-settings", JSON.stringify(settings)); } catch { /* Browser storage may be unavailable. */ }
  }, [audioVolume, invertCamera, uiScale, showInteractionHints, graphicsPreset, cameraSensitivity, moveSpeed, showCrosshair, autosaveEnabled, gameSpeed, gameLanguage, isMuted]);

  useEffect(() => {
    let audio: AudioContext | null = null;
    const playSound = (event: Event) => {
      if (isMuted || audioVolume <= 0) return;
      const kind = (event as CustomEvent<string>).detail || "tap";
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") void audio.resume();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const now = audio.currentTime;
        const tones: Record<string, [number, number, number]> = {
          tap: [520, 0.045, 0.025], grinder: [115, 0.32, 0.035],
          espresso: [190, 0.42, 0.03], success: [740, 0.12, 0.04],
          error: [165, 0.16, 0.035], fry: [92, 0.48, 0.028],
          steam: [680, 0.34, 0.012], boil: [145, 0.5, 0.018],
          toast: [330, 0.16, 0.018], footstep: [78, 0.075, 0.018],
          traffic: [68, 0.65, 0.018], door: [245, 0.18, 0.025], rain: [1250, 0.7, 0.008]
        };
        const [frequency, duration, loudness] = tones[kind] ?? tones.tap;
        oscillator.type = kind === "grinder" || kind === "traffic" ? "sawtooth" : kind === "rain" || kind === "steam" || kind === "fry" ? "triangle" : "sine";
        oscillator.frequency.setValueAtTime(frequency, now);
        if (kind === "success") oscillator.frequency.exponentialRampToValueAtTime(1040, now + duration);
        if (kind === "traffic") oscillator.frequency.exponentialRampToValueAtTime(38, now + duration);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(loudness * audioVolume, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(now); oscillator.stop(now + duration + 0.02);
        if (["steam", "boil", "fry", "rain", "footstep"].includes(kind)) {
          const length = Math.max(1, Math.floor(audio.sampleRate * duration));
          const buffer = audio.createBuffer(1, length, audio.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (kind === "footstep" ? 0.22 : 0.5);
          const noise = audio.createBufferSource();
          const filter = audio.createBiquadFilter();
          const noiseGain = audio.createGain();
          noise.buffer = buffer;
          filter.type = kind === "rain" || kind === "steam" ? "highpass" : "lowpass";
          filter.frequency.value = kind === "rain" ? 3200 : kind === "steam" ? 1500 : kind === "footstep" ? 180 : 700;
          noiseGain.gain.setValueAtTime(loudness * audioVolume * 0.8, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          noise.connect(filter); filter.connect(noiseGain); noiseGain.connect(audio.destination);
          noise.start(now); noise.stop(now + duration);
        }
      } catch { /* Audio may be unavailable in the browser. */ }
    };
    window.addEventListener("barista-sound", playSound);
    return () => { window.removeEventListener("barista-sound", playSound); void audio?.close(); };
  }, [isMuted, audioVolume]);

  useEffect(() => {
    const toMinutes = (value: string) => {
      const [hours, minutes] = value.split(":").map(Number);
      return (hours || 0) * 60 + (minutes || 0);
    };
    const openAt = toMinutes(openingTime);
    const closeAt = toMinutes(closingTime);
    const withinHours = openAt <= closeAt
      ? gameMinute >= openAt && gameMinute < closeAt
      : gameMinute >= openAt || gameMinute < closeAt;
    setShopOpen(withinHours);
    window.dispatchEvent(new CustomEvent("barista-shop-status", { detail: withinHours }));
    if (previousMinuteRef.current === 1439 && gameMinute === 0) {
      setDayNumber(value => value + 1);
      const nextEvent = [
        { name: "Festival Kuliner", multiplier: 1.45 },
        { name: "Akhir Pekan Ramai", multiplier: 1.25 },
        { name: "Hari Gajian", multiplier: 1.2 },
        { name: "Hujan Deras", multiplier: 0.8 },
        { name: "Hari Kota Normal", multiplier: 1 }
      ][Math.floor(Math.random() * 5)];
      setCityEvent(nextEvent.name);
      setCityEventMultiplier(nextEvent.multiplier);
      const nextWeather = nextEvent.name === "Hujan Deras" ? "Hujan" : (["Cerah", "Mendung", "Hujan"] as const)[Math.floor(Math.random() * 3)];
      setWeather(nextWeather);
      setHint("Event kota hari ini: " + nextEvent.name + ".");
      if (gameMode === "Career") { setMoney(value => value - utilityAccrued); setExpenses(value => value + utilityAccrued); }
      setHint("Tagihan utilitas dibayar otomatis. Hari baru dimulai.");
    }
    previousMinuteRef.current = gameMinute;
  }, [gameMinute, openingTime, closingTime, gameMode]);

  useEffect(() => {
    const save: GameSave = { version: 1, gameMode, progressionXp, inventory, money, openingTime, closingTime, equipmentCondition, dayNumber, gameMinute, revenue, expenses, servedCount, menuSales, reviews, menuPriceOverrides, ownedDecorations, promoName, promoSeconds, loyaltyVisits, cityEvent, cityEventMultiplier, weather };
    if (!autosaveEnabled) return;
    try {
      localStorage.setItem(`barista-life-save-slot-${activeSaveSlot}`, JSON.stringify(save));
      setSaveNotice("Autosave aktif");
    } catch { setSaveNotice("Penyimpanan browser tidak tersedia"); }
  }, [inventory, money, openingTime, closingTime, equipmentCondition, dayNumber, gameMinute, revenue, expenses, servedCount, progressionXp, menuSales, reviews, menuPriceOverrides, ownedDecorations, promoName, promoSeconds, loyaltyVisits, cityEvent, cityEventMultiplier, weather, activeSaveSlot, autosaveEnabled, gameMode]);

  useEffect(() => {
    if (promoSeconds <= 0) {
      if (promoName) { setPromoName(""); window.dispatchEvent(new CustomEvent("barista-promo-boost", { detail: 1 })); }
      return;
    }
    const timer = window.setInterval(() => setPromoSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [promoSeconds, promoName]);

  const startPromotion = (name: string, cost: number, multiplier: number) => {
    if (promoSeconds > 0) { setSupplierMessage("Promosi sedang aktif. Tunggu sampai selesai."); return; }
    if (money < cost) { setSupplierMessage("Saldo tidak cukup untuk promosi ini."); return; }
    setMoney(value => value - cost);
    setExpenses(value => value + cost);
    setPromoName(name);
    setPromoSeconds(180);
    window.dispatchEvent(new CustomEvent("barista-promo-boost", { detail: multiplier }));
    setSupplierMessage(name + " aktif selama 3 jam waktu simulasi.");
  };

  const averageRating = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : 0;
  const shopLevelIndex = progressionLevels.reduce((current, level, index) => progressionXp >= level.xp ? index : current, 0);
  const shopLevel = progressionLevels[shopLevelIndex];
  const nextShopLevel = progressionLevels[shopLevelIndex + 1];
  const levelProgress = nextShopLevel ? Math.min(100, ((progressionXp - shopLevel.xp) / (nextShopLevel.xp - shopLevel.xp)) * 100) : 100;
  const regularCustomerCount = Object.values(loyaltyVisits).filter(count => count >= 2).length;
  const achievements = [
    { id: "first-cup", title: "Cangkir Pertama", detail: "Selesaikan pesanan pertamamu.", unlocked: servedCount >= 1, progress: Math.min(servedCount, 1), target: 1 },
    { id: "ten-orders", title: "Mulai Dikenal", detail: "Selesaikan 10 pesanan.", unlocked: servedCount >= 10, progress: Math.min(servedCount, 10), target: 10 },
    { id: "fifty-orders", title: "Barista Produktif", detail: "Selesaikan 50 pesanan.", unlocked: servedCount >= 50, progress: Math.min(servedCount, 50), target: 50 },
    { id: "five-days", title: "Konsisten Buka", detail: "Bertahan sampai hari ke-5.", unlocked: dayNumber >= 5, progress: Math.min(dayNumber, 5), target: 5 },
    { id: "regulars", title: "Punya Pelanggan Setia", detail: "Miliki 3 pelanggan yang kembali.", unlocked: regularCustomerCount >= 3, progress: Math.min(regularCustomerCount, 3), target: 3 },
    { id: "interior", title: "Kedai Nyaman", detail: "Miliki 5 dekorasi interior.", unlocked: ownedDecorations.length >= 5, progress: Math.min(ownedDecorations.length, 5), target: 5 },
    { id: "revenue", title: "Omzet Pertama", detail: "Raih omzet Rp1.000.000.", unlocked: revenue >= 1000000, progress: Math.min(revenue, 1000000), target: 1000000 }
  ];
  const reputation = reviews.length >= 25 && averageRating >= 4.7
    ? { name: "Favorit Kota", detail: "Toko favorit pelanggan", boost: 1.35, next: "Reputasi maksimal tercapai" }
    : reviews.length >= 10 && averageRating >= 4.2
      ? { name: "Terpercaya", detail: "Pelanggan mulai merekomendasikan toko", boost: 1.2, next: "Butuh 25 ulasan dan rating 4,7 untuk Favorit Kota" }
      : reviews.length >= 4 && averageRating >= 3.5
        ? { name: "Mulai Dikenal", detail: "Toko mulai mendapat perhatian", boost: 1.1, next: "Butuh 10 ulasan dan rating 4,2 untuk Terpercaya" }
        : { name: "Baru Buka", detail: "Bangun reputasi lewat pelayanan dan kualitas", boost: 1, next: "Butuh 4 ulasan dengan rating 3,5 untuk Mulai Dikenal" };

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("barista-reputation-boost", { detail: reputation.boost }));
  }, [reputation.boost]);

  useEffect(() => {
    const weatherDemandMultiplier = cityEvent === "Hujan Deras" ? 1 : weather === "Hujan" ? 0.85 : weather === "Mendung" ? 0.95 : 1;
    window.dispatchEvent(new CustomEvent("barista-city-event-boost", { detail: cityEventMultiplier * weatherDemandMultiplier }));
  }, [cityEventMultiplier, cityEvent, weather]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("barista-city-weather", { detail: weather }));
  }, [weather]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("barista-day-cycle", { detail: gameMinute }));
  }, [gameMinute]);

  const saveNow = (slot = activeSaveSlot) => {
    const save: GameSave = { version: 1, progressionXp, inventory, money, openingTime, closingTime, equipmentCondition, dayNumber, gameMinute, revenue, expenses, servedCount, menuSales, reviews, menuPriceOverrides, ownedDecorations, promoName, promoSeconds, loyaltyVisits, cityEvent, cityEventMultiplier, weather };
    try {
      localStorage.setItem(`barista-life-save-slot-${slot}`, JSON.stringify(save));
      setSaveNotice("Progress tersimpan");
    } catch { setSaveNotice("Gagal menyimpan di browser"); }
  };

  const loadGameSlot = (slot: number) => {
    const save = readGameSave(slot);
    if (!save) { setSaveNotice("Slot ini masih kosong"); return; }
    setActiveSaveSlot(slot);
    setGameMode(save.gameMode ?? "Career");
    setInventory({ ...initialInventory, ...save.inventory }); setMoney(save.money); setOpeningTime(save.openingTime); setClosingTime(save.closingTime);
    setEquipmentCondition(save.equipmentCondition); setDayNumber(save.dayNumber); setGameMinute(save.gameMinute);
    setRevenue(save.revenue); setExpenses(save.expenses); setServedCount(save.servedCount); setProgressionXp(save.progressionXp ?? save.servedCount * 50); setMenuSales(save.menuSales); setMenuPriceOverrides(save.menuPriceOverrides ?? {}); setOwnedDecorations(save.ownedDecorations ?? []);
    setReviews(save.reviews ?? []); setPromoName(save.promoName ?? ""); setPromoSeconds(save.promoSeconds ?? 0);
    setLoyaltyVisits(save.loyaltyVisits ?? {}); setCityEvent(save.cityEvent ?? "Hari Kota Normal");
    setCityEventMultiplier(save.cityEventMultiplier ?? 1); setWeather(save.weather ?? "Cerah");
    setSaveNotice("Slot " + slot + " dimuat"); setSaveSlotsOpen(false);
  };

  const getMenuPrice = (name: string) => menuPriceOverrides[name] ?? menuPrices[name] ?? 15000;
  const formattedGameTime = `${String(Math.floor(gameMinute / 60)).padStart(2, "0")}:${String(gameMinute % 60).padStart(2, "0")}`;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#b9c0b8");
    scene.fog = new THREE.Fog("#b9c0b8", 13, 34);

    // Lightweight weather particles: visible rainfall around the shop exterior.
    const rainPositions = new Float32Array(360 * 6);
    const rainGeometry = new THREE.BufferGeometry();
    const rainMaterial = new THREE.LineBasicMaterial({ color: "#b9cfe0", transparent: true, opacity: 0.48 });
    for (let i = 0; i < 360; i++) {
      const x = (Math.random() - 0.5) * 52;
      const y = Math.random() * 9;
      const z = 17 + (Math.random() - 0.5) * 38;
      const k = i * 6;
      rainPositions[k] = x; rainPositions[k + 1] = y; rainPositions[k + 2] = z;
      rainPositions[k + 3] = x - 0.08; rainPositions[k + 4] = y - 0.42; rainPositions[k + 5] = z;
    }
    rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
    const rain = new THREE.LineSegments(rainGeometry, rainMaterial);
    rain.visible = false;
    scene.add(rain);
    let rainyWeather = false;
    let currentWeather: "Cerah" | "Mendung" | "Hujan" = "Cerah";
    let currentGameMinute = 480;
    const interiorLampMaterial = new THREE.MeshStandardMaterial({ color: "#f4dfaa", emissive: "#f4b94f", emissiveIntensity: 0.15, roughness: 0.35 });
    const streetLampLights: THREE.PointLight[] = [];
    const lampLights = [-3.2, 0, 3.2].map((x) => {
      const fixture = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), interiorLampMaterial);
      fixture.position.set(x, 3.95, -0.4);
      scene.add(fixture);
      const light = new THREE.PointLight("#ffd89a", 0, 7, 1.7);
      light.position.set(x, 3.72, -0.4);
      scene.add(light);
      return light;
    });
    const applyEnvironment = () => {
      const hour = currentGameMinute / 60;
      const night = hour < 6 || hour >= 18;
      const dawn = hour >= 6 && hour < 8;
      const dusk = hour >= 16 && hour < 18;
      const daylight = night ? 0.24 : dawn || dusk ? 0.62 : 1;
      const weatherFactor = currentWeather === "Hujan" ? 0.58 : currentWeather === "Mendung" ? 0.78 : 1;
      const sky = night ? (currentWeather === "Hujan" ? "#252e3a" : "#303b50") : currentWeather === "Hujan" ? "#78858e" : currentWeather === "Mendung" ? "#9ba5a6" : dawn || dusk ? "#c69b79" : "#b9c0b8";
      scene.background = new THREE.Color(sky);
      scene.fog = new THREE.Fog(sky, 13, night ? 23 : currentWeather === "Hujan" ? 25 : 34);
      hemi.intensity = (night ? 0.72 : dawn || dusk ? 1.35 : 2.1) * weatherFactor;
      sun.intensity = (night ? 0.18 : dawn || dusk ? 1.9 : 3.2) * weatherFactor;
      sun.color.set(night ? "#899bc4" : dawn || dusk ? "#ffc18a" : "#fff0d7");
      sun.position.set(dusk ? 5 : -4, night ? 4 : 8, 5);
      lampLights.forEach((light) => { light.intensity = night ? 1.9 : dawn || dusk ? 0.75 : 0; });
      streetLampLights.forEach((light) => { light.intensity = night ? 1.15 : dawn || dusk ? 0.35 : 0; });
      interiorLampMaterial.emissiveIntensity = night ? 1.8 : dawn || dusk ? 0.8 : 0.15;
    };
    const applyWeather = (event: Event | "Cerah" | "Mendung" | "Hujan") => {
      currentWeather = typeof event === "string" ? event : (event as CustomEvent<"Cerah" | "Mendung" | "Hujan">).detail;
      rainyWeather = currentWeather === "Hujan";
      rain.visible = rainyWeather;
      applyEnvironment();
    };
    const applyDayCycle = (event: Event) => {
      currentGameMinute = (event as CustomEvent<number>).detail;
      applyEnvironment();
    };
    window.addEventListener("barista-city-weather", applyWeather);
    window.addEventListener("barista-day-cycle", applyDayCycle);

    const camera = new THREE.PerspectiveCamera(70, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 1.65, 4.35);
    camera.rotation.order = "YXZ";
    const playerView = new THREE.Group();
    const sleeveMaterial = new THREE.MeshStandardMaterial({ color: playerAppearance.shirt, roughness: 0.88 });
    const skinMaterial = new THREE.MeshStandardMaterial({ color: playerAppearance.skin, roughness: 0.9 });
    const armGeometry = new THREE.CapsuleGeometry(0.075, 0.32, 4, 8);
    const handGeometry = new THREE.SphereGeometry(0.085, 12, 10);
    const arms: THREE.Mesh[] = [];
    const hands: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(armGeometry, sleeveMaterial);
      arm.position.set(side * 0.23, -0.34, -0.62);
      arm.rotation.z = side * -0.48;
      playerView.add(arm);
      arms.push(arm);
      const hand = new THREE.Mesh(handGeometry, skinMaterial);
      hand.position.set(side * 0.31, -0.51, -0.68);
      playerView.add(hand);
      hands.push(hand);
    }
    camera.add(playerView);
    scene.add(camera);
    const updatePlayerAppearance = (event: Event) => {
      const appearance = (event as CustomEvent<PlayerAppearance>).detail;
      sleeveMaterial.color.set(appearance.shirt);
      skinMaterial.color.set(appearance.skin);
      const sleeveLength = appearance.outfit === "T-shirt" ? 0.72 : appearance.outfit === "Hoodie" ? 1.12 : 1;
      arms.forEach(arm => arm.scale.set(1, sleeveLength, 1));
    };
    window.addEventListener("barista-player-appearance", updatePlayerAppearance);
    updatePlayerAppearance(new CustomEvent("barista-player-appearance", { detail: playerAppearance }));

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    const applyGraphics = (preset: "Low" | "Medium" | "High" | "Ultra") => {
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const pixelRatio = preset === "Low" ? 0.65 : preset === "Medium" ? 0.9 : preset === "High" ? 1.15 : 1.4;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatio));
      renderer.shadowMap.enabled = preset !== "Low";
      renderer.shadowMap.type = preset === "High" || preset === "Ultra" ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
      const shadowSize = preset === "Low" ? 0 : preset === "Medium" ? (mobile ? 512 : 768) : preset === "High" ? (mobile ? 768 : 1536) : (mobile ? 1024 : 2048);
      if (shadowSize > 0) sun.shadow.mapSize.set(shadowSize, shadowSize);
      sun.shadow.camera.left = -32;
      sun.shadow.camera.right = 32;
      sun.shadow.camera.top = 28;
      sun.shadow.camera.bottom = -18;
      sun.shadow.camera.near = 0.5;
      sun.shadow.camera.far = 70;
      sun.shadow.bias = -0.00018;
      sun.shadow.normalBias = 0.025;
      sun.shadow.radius = preset === "Ultra" ? 4 : preset === "High" ? 3 : 1;
      sun.shadow.needsUpdate = true;
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    const handleGraphics = (event: Event) => applyGraphics((event as CustomEvent<"Low" | "Medium" | "High" | "Ultra">).detail);
    window.addEventListener("barista-graphics", handleGraphics);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight("#f3f0e7", "#77796d", 2.1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#fff0d7", 3.2);
    sun.position.set(-4, 8, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(768, 768);
    scene.add(sun);
    applyGraphics(graphicsPreset);
    applyWeather(weather);
    currentGameMinute = gameMinute;
    applyEnvironment();

    const mat = (color: string, roughness = 0.78, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const floorMat = mat("#b5aa98", 0.9);
    const wallMat = mat("#e6e2d8", 0.94);
    const darkMat = mat("#272a27", 0.72);
    const woodMat = mat("#76543a", 0.82);
    const metalMat = mat("#aeb5b1", 0.28, 0.68);
    const glassMat = new THREE.MeshStandardMaterial({ color: "#9db9b5", roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.35 });
    const makeSurfaceMap = (base: string, detail: string, kind: "stone" | "wood" | "asphalt") => {
      const canvas = document.createElement("canvas");
      canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
      let seed = 37;
      const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      if (kind === "wood") {
        for (let i = 0; i < 34; i++) {
          ctx.strokeStyle = detail; ctx.globalAlpha = .12 + rand() * .18; ctx.lineWidth = 1 + rand() * 2;
          const y = rand() * 256; ctx.beginPath(); ctx.moveTo(0, y);
          ctx.bezierCurveTo(70, y - 8 + rand() * 16, 180, y - 8 + rand() * 16, 256, y + rand() * 8); ctx.stroke();
        }
      } else {
        for (let i = 0; i < 1450; i++) {
          const alpha = kind === "asphalt" ? .08 + rand() * .2 : .05 + rand() * .13;
          ctx.globalAlpha = alpha; ctx.fillStyle = rand() > .5 ? detail : "#ffffff";
          const size = kind === "asphalt" ? 1 + rand() * 2.4 : 1 + rand() * 1.5;
          ctx.fillRect(rand() * 256, rand() * 256, size, size);
        }
      }
      ctx.globalAlpha = 1;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(kind === "wood" ? 2 : 3, kind === "wood" ? 1 : 3);
      return texture;
    };


    const addBox = (name: string, x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, target?: string) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.target = target;
      mesh.name = name;
      scene.add(mesh);
      return mesh;
    };
    const addRounded = (name: string, x: number, y: number, z: number, w: number, h: number, d: number, radius: number, material: THREE.Material, target?: string) => {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, radius), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.target = target;
      mesh.name = name;
      scene.add(mesh);
      return mesh;
    };
    const addCylinder = (name: string, x: number, y: number, z: number, top: number, bottom: number, height: number, material: THREE.Material, target?: string) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 24), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.target = target;
      mesh.name = name;
      scene.add(mesh);
      return mesh;
    };

    // Stage 6 — explorable Indonesian neighborhood outside the coffee shop.
    const cityGroundMat = mat("#85877d");
    const sidewalkMat = mat("#c5c0b3");
    const roadMat = mat("#343a3a");
    const laneMat = mat("#e6dfc9");
    floorMat.map = makeSurfaceMap("#b5aa98", "#6f695f", "stone");
    wallMat.map = makeSurfaceMap("#e6e2d8", "#aaa69c", "stone");
    woodMat.map = makeSurfaceMap("#76543a", "#2f2118", "wood");
    cityGroundMat.map = makeSurfaceMap("#85877d", "#4c504a", "stone");
    sidewalkMat.map = makeSurfaceMap("#c5c0b3", "#6c6b64", "stone");
    roadMat.map = makeSurfaceMap("#343a3a", "#0e1111", "asphalt");
    const addPbrSurfaceDetail = (material: THREE.MeshStandardMaterial, bumpScale: number) => {
      if (!material.map) return;
      const roughness = material.map.clone();
      roughness.colorSpace = THREE.NoColorSpace;
      roughness.needsUpdate = true;
      const bump = material.map.clone();
      bump.colorSpace = THREE.NoColorSpace;
      bump.needsUpdate = true;
      material.roughnessMap = roughness;
      material.bumpMap = bump;
      material.bumpScale = bumpScale;
      material.needsUpdate = true;
    };
    addPbrSurfaceDetail(floorMat, 0.045);
    addPbrSurfaceDetail(wallMat, 0.018);
    addPbrSurfaceDetail(woodMat, 0.035);
    addPbrSurfaceDetail(cityGroundMat, 0.055);
    addPbrSurfaceDetail(sidewalkMat, 0.04);
    addPbrSurfaceDetail(roadMat, 0.025);
    [floorMat, wallMat, woodMat, cityGroundMat, sidewalkMat, roadMat].forEach(material => {
      if (material.map) material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    });
    addBox("city-ground", 0, -0.28, 17, 54, 0.18, 38, cityGroundMat);
    addBox("front-sidewalk", 0, -0.12, 8.4, 54, 0.12, 3.8, sidewalkMat);
    addBox("city-road", 0, -0.17, 16.2, 54, 0.12, 11.2, roadMat);
    addBox("far-sidewalk", 0, -0.1, 24.9, 54, 0.14, 6.2, sidewalkMat);
    for (let x = -24; x <= 24; x += 6) {
      addBox("road-lane-marking", x, -0.095, 16.2, 3.2, 0.018, 0.13, laneMat);
    }
    // Raised curbs, tiled pedestrian paths, drainage and a marked crossing.
    const curbMat = mat("#777970");
    const tileJointMat = mat("#aaa79c");
    addBox("front-curb", 0, -0.035, 10.28, 54, 0.22, 0.22, curbMat);
    addBox("far-curb", 0, -0.025, 21.95, 54, 0.24, 0.24, curbMat);
    for (let x = -25; x <= 25; x += 2.5) {
      addBox("front-sidewalk-joint", x, -0.052, 8.45, 0.025, 0.012, 3.35, tileJointMat);
      addBox("far-sidewalk-joint", x, -0.025, 24.9, 0.025, 0.012, 5.7, tileJointMat);
    }
    for (let z = 12.4; z <= 20.1; z += 1.15) {
      addBox("zebra-crossing-stripe", 0, -0.088, z, 3.8, 0.025, 0.52, laneMat);
    }
    addBox("road-drain-channel", 0, -0.083, 10.62, 54, 0.035, 0.16, mat("#414744"));
    for (let x = -24; x <= 24; x += 1.2) {
      addBox("drain-grate-slot", x, -0.061, 10.62, 0.045, 0.012, 0.2, mat("#969a91", .35, .55));
    }
    const makeShopHouse = (x: number, z: number, width: number, height: number, wallColor: string, sign: string) => {
      const facade = mat(wallColor);
      const trim = mat("#303530");
      const glass = new THREE.MeshStandardMaterial({ color: "#78918d", roughness: .2, metalness: .1, transparent: true, opacity: .55 });
      addBox("neighbor-shophouse", x, height / 2, z, width, height, 5.2, facade);
      addBox("neighbor-roof", x, height + .12, z, width + .35, .24, 5.55, trim);
      addBox("neighbor-shop-sign", x, height - 1.05, z + 2.66, width * .82, .62, .12, trim);
      addBox("neighbor-sign-awning", x, height - 1.43, z + 2.72, width * .88, .12, .48, mat("#6c5544"));
      addBox("neighbor-window", x - width * .22, 1.65, z + 2.68, width * .32, 2.2, .08, glass);
      addBox("neighbor-window-left-frame", x - width * .39, 1.65, z + 2.75, .09, 2.35, .12, trim);
      addBox("neighbor-window-right-frame", x - width * .05, 1.65, z + 2.75, .09, 2.35, .12, trim);
      addBox("neighbor-window-crossbar", x - width * .22, 1.65, z + 2.76, width * .34, .075, .13, trim);
      addBox("neighbor-door", x + width * .22, 1.35, z + 2.7, .95, 2.7, .1, mat("#76543a"));
      addBox("neighbor-door-glass", x + width * .22, 1.68, z + 2.765, .58, 1.55, .035, glass);
      addBox("neighbor-door-handle", x + width * .22 - .32, 1.25, z + 2.81, .045, .28, .045, mat("#d2b77b", .35, .65));
      addBox("neighbor-plinth", x, .16, z + 2.64, width + .08, .22, .18, trim);
      addBox("neighbor-roof-edge", x, height + .28, z + 2.55, width + .45, .12, .28, mat("#555950"));
      // Facade depth: corner columns, upper-floor windows, sill, rain pipe and entrance steps.
      for (const side of [-1, 1]) {
        addBox("neighbor-facade-column", x + side * (width * .46), height / 2, z + 2.72, .16, height, .18, trim);
        addBox("neighbor-upper-window", x + side * width * .23, height - 2.45, z + 2.68, width * .27, .82, .075, glass);
        addBox("neighbor-upper-window-sill", x + side * width * .23, height - 2.88, z + 2.76, width * .31, .09, .22, trim);
      }
      addBox("neighbor-rain-downpipe", x + width * .48, height / 2, z + 2.84, .075, height, .075, mat("#777e79", .35, .55));
      addBox("neighbor-door-step", x + width * .22, .12, z + 3.02, 1.35, .22, .62, mat("#8b8b82"));
      addBox("neighbor-sign-light-bar", x, height - .67, z + 2.78, width * .72, .045, .07, mat("#e1c58d", .25, .5));
      const signCanvas = document.createElement("canvas");
      signCanvas.width = 512; signCanvas.height = 128;
      const signContext = signCanvas.getContext("2d");
      if (signContext) {
        signContext.fillStyle = "#252a25"; signContext.fillRect(0, 0, 512, 128);
        signContext.fillStyle = "#f1e8d5"; signContext.font = "bold 46px Arial";
        signContext.textAlign = "center"; signContext.textBaseline = "middle";
        signContext.fillText(sign, 256, 66, 470);
      }
      const texture = new THREE.CanvasTexture(signCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const signFace = new THREE.Mesh(new THREE.PlaneGeometry(width * .8, .48), new THREE.MeshBasicMaterial({ map: texture }));
      signFace.position.set(x, height - 1.05, z + 2.735); scene.add(signFace);
    };
    makeShopHouse(-11, 14.2, 7.2, 6.2, "#c6b49a", "TOKO SEMBAKO");
    makeShopHouse(11, 14.2, 7.2, 6.2, "#b8c2b4", "FOTOKOPI");
    makeShopHouse(-22, 21.3, 7.2, 7.2, "#c4c0b5", "BENGKEL");
    makeShopHouse(22, 21.3, 7.2, 7.2, "#c6b4a7", "WARUNG");
    const streetTrees: THREE.Group[] = [];
    for (const x of [-19, -7, 7, 19]) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .18, 1.7, 8), mat("#72533b"));
      trunk.position.y = .85; tree.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), mat("#58765a"));
      crown.position.y = 2.15; crown.scale.set(1.1, 1.15, 1); tree.add(crown);
      tree.position.set(x, 0, 10.3); scene.add(tree); streetTrees.push(tree);
    }
    for (const x of [-16, -5, 5, 16]) {
      addCylinder("streetlight-pole", x, 2.0, 10.1, .045, .065, 4, mat("#444a45", .4, .55));
      addBox("streetlight-arm", x + .45, 3.9, 10.1, .9, .07, .07, mat("#444a45", .4, .55));
      const streetLamp = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8), new THREE.MeshStandardMaterial({ color: "#f5dfaa", emissive: "#f5c46a", emissiveIntensity: .45, roughness: .3 }));
      streetLamp.position.set(x + .85, 3.82, 10.1); scene.add(streetLamp);
      const streetLight = new THREE.PointLight("#ffd99b", 0, 8, 1.8);
      streetLight.position.set(x + .85, 3.65, 10.1); scene.add(streetLight); streetLampLights.push(streetLight);
    }
    applyEnvironment();
    const waypointMarker = new THREE.Group();
    const waypointBeam = new THREE.Mesh(new THREE.CylinderGeometry(.08, .16, 3.2, 10), new THREE.MeshBasicMaterial({ color: "#f0c36a", transparent: true, opacity: .28 }));
    waypointBeam.position.y = 1.65; waypointMarker.add(waypointBeam);
    const waypointOrb = new THREE.Mesh(new THREE.SphereGeometry(.28, 14, 10), new THREE.MeshStandardMaterial({ color: "#ffe09a", emissive: "#e6a83c", emissiveIntensity: 1.1 }));
    waypointOrb.position.y = 3.35; waypointMarker.add(waypointOrb);
    const waypointRing = new THREE.Mesh(new THREE.TorusGeometry(.62, .055, 8, 24), new THREE.MeshBasicMaterial({ color: "#f0c36a" }));
    waypointRing.rotation.x = Math.PI / 2; waypointRing.position.y = .08; waypointMarker.add(waypointRing);
    waypointMarker.visible = false; scene.add(waypointMarker);
    const handleCityWaypoint = (event: Event) => {
      const point = (event as CustomEvent<{ x: number; z: number } | null>).detail;
      waypointMarker.visible = !!point;
      if (point) waypointMarker.position.set(point.x, 0, point.z);
    };
    window.addEventListener("barista-city-waypoint", handleCityWaypoint);
    const handleOrderGuide = (event: Event) => {
      const targetId = (event as CustomEvent<string | null>).detail;
      if (!targetId) { waypointMarker.visible = false; return; }
      const targetObject = clickable.find((object) => object.userData.target === targetId);
      if (!targetObject) return;
      const bounds = new THREE.Box3().setFromObject(targetObject);
      const center = bounds.getCenter(new THREE.Vector3());
      waypointMarker.position.set(center.x, 0, center.z);
      waypointMarker.visible = true;
    };
    window.addEventListener("barista-order-guide", handleOrderGuide);
    const trafficVehicles: { group: THREE.Group; speed: number; origin: number; range: number; wheels: THREE.Mesh[]; headlights: THREE.MeshStandardMaterial[]; taillights: THREE.MeshStandardMaterial[] }[] = [];
    const makeTrafficVehicle = (x: number, z: number, color: string, speed: number, scale = 1) => {
      const group = new THREE.Group();
      const bodyMat = mat(color, .42, .12);
      const windowMat = new THREE.MeshStandardMaterial({ color: "#91aaa9", roughness: .2, metalness: .1 });
      const body = new THREE.Mesh(new RoundedBoxGeometry(2.15, .68, 1.12, 4, .12), bodyMat);
      body.position.y = .68; group.add(body);
      const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.15, .52, .94, 4, .1), windowMat);
      cabin.position.set(-.12, 1.22, 0); group.add(cabin);
      // Automotive trim: windshield pillars, side glass divisions, bumpers, grille and mirrors.
      const trimMat = mat("#252a29", .38, .28);
      const chromeMat = mat("#aeb8b4", .24, .72);
      for (const side of [-1, 1]) {
        const sideWindow = new THREE.Mesh(new RoundedBoxGeometry(.72, .34, .018, 3, .025), windowMat);
        sideWindow.position.set(-.12, 1.25, side * .478); group.add(sideWindow);
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(.045, .43, .055), trimMat);
        pillar.position.set(-.12, 1.23, side * .49); group.add(pillar);
        const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(.12, .035, .035), trimMat);
        mirrorStem.position.set(.36, 1.24, side * .55); group.add(mirrorStem);
        const mirror = new THREE.Mesh(new RoundedBoxGeometry(.13, .09, .07, 3, .02), chromeMat);
        mirror.position.set(.42, 1.27, side * .59); group.add(mirror);
        const doorLine = new THREE.Mesh(new THREE.BoxGeometry(.012, .36, .012), trimMat);
        doorLine.position.set(-.55, .75, side * .565); group.add(doorLine);
        const handle = new THREE.Mesh(new RoundedBoxGeometry(.13, .035, .025, 3, .01), chromeMat);
        handle.position.set(-.35, .86, side * .575); group.add(handle);
      }
      const grille = new THREE.Mesh(new RoundedBoxGeometry(.28, .2, .035, 3, .025), trimMat);
      grille.position.set(1.09, .62, 0); group.add(grille);
      for (let bar = -2; bar <= 2; bar++) {
        const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(.012, .15, .012), chromeMat);
        grilleBar.position.set(1.115, .62, bar * .045); group.add(grilleBar);
      }
      const frontBumper = new THREE.Mesh(new RoundedBoxGeometry(.12, .1, 1.02, 3, .025), chromeMat);
      frontBumper.position.set(1.08, .39, 0); group.add(frontBumper);
      const rearBumper = new THREE.Mesh(new RoundedBoxGeometry(.12, .1, 1.02, 3, .025), chromeMat);
      rearBumper.position.set(-1.08, .39, 0); group.add(rearBumper);
      const plateMat = mat("#e6e8df", .45, .15);
      for (const px of [-1.145, 1.145]) {
        const plate = new THREE.Mesh(new RoundedBoxGeometry(.025, .11, .28, 3, .012), plateMat);
        plate.position.set(px, .54, 0); group.add(plate);
      }
      const wheels: THREE.Mesh[] = [];
      for (const wx of [-.68, .68]) for (const wz of [-.53, .53]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .13, 12), mat("#202321"));
        wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, .34, wz); group.add(wheel); wheels.push(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .142, 12), mat("#aeb5b1", .3, .65));
        hub.rotation.z = Math.PI / 2; hub.position.copy(wheel.position); group.add(hub);
      }
      const headlights: THREE.MeshStandardMaterial[] = [];
      const taillights: THREE.MeshStandardMaterial[] = [];
      for (const side of [-1, 1]) {
        const headMat = new THREE.MeshStandardMaterial({ color: "#fff0c2", emissive: "#ffe2a0", emissiveIntensity: .12, roughness: .3 });
        const head = new THREE.Mesh(new THREE.BoxGeometry(.055, .13, .22), headMat);
        head.position.set(1.085, .78, side * .34); group.add(head); headlights.push(headMat);
        const tailMat = new THREE.MeshStandardMaterial({ color: "#8e3028", emissive: "#d9362b", emissiveIntensity: .28, roughness: .4 });
        const tail = new THREE.Mesh(new THREE.BoxGeometry(.055, .12, .2), tailMat);
        tail.position.set(-1.085, .78, side * .34); group.add(tail); taillights.push(tailMat);
      }
      group.scale.setScalar(scale); group.position.set(x, 0, z); group.rotation.y = speed < 0 ? Math.PI : 0; scene.add(group);
      trafficVehicles.push({ group, speed, origin: x, range: 26, wheels, headlights, taillights });
    };
    makeTrafficVehicle(-17, 14.2, "#e8e5dc", 2.6, .9);
    makeTrafficVehicle(9, 18.1, "#a94f3e", -2.1, .82);
    makeTrafficVehicle(1, 14.2, "#315b72", 1.8, .72);
    const makeParkedMotorbike = (x: number, z: number, color: string) => {
      const bike = new THREE.Group();
      const frame = mat(color, .48, .15), rubber = mat("#202321");
      for (const wheelX of [-.48, .48]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(.27, .07, 8, 14), rubber);
        wheel.rotation.y = Math.PI / 2; wheel.position.set(wheelX, .34, 0); bike.add(wheel);
      }
      const body = new THREE.Mesh(new RoundedBoxGeometry(.82, .22, .24, 3, .05), frame);
      body.position.y = .68; bike.add(body);
      const seat = new THREE.Mesh(new RoundedBoxGeometry(.38, .12, .25, 3, .04), mat("#292b28"));
      seat.position.set(-.1, .84, 0); bike.add(seat);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .65), mat("#aeb5b1", .3, .7));
      handle.position.set(.48, .91, 0); bike.add(handle);
      bike.position.set(x, 0, z); scene.add(bike);
    };
    makeParkedMotorbike(4.1, 8.7, "#252a27");
    makeParkedMotorbike(5.1, 8.7, "#b54e39");
    // A small roadside kiosk and benches make the outside area feel lived-in.
    addBox("street-kiosk-body", -4.8, .85, 10.4, 2.2, 1.7, 1.45, mat("#d2b88e"));
    addBox("street-kiosk-awning", -4.8, 1.8, 10.4, 2.55, .16, 1.75, mat("#526c58"));
    addBox("street-bench-seat", 8.0, .52, 9.7, 1.8, .12, .48, mat("#76543a"));
    addBox("street-bench-back", 8.0, .95, 9.95, 1.8, .72, .12, mat("#76543a"));
    // Empty Indonesian shophouse shell.
    addBox("floor", 0, -0.12, 0, 12, 0.24, 12, floorMat);
    addBox("back-wall", 0, 2.1, -5.9, 12, 4.2, 0.2, wallMat);
    addBox("left-wall", -5.9, 2.1, 0, 0.2, 4.2, 12, wallMat);
    addBox("right-wall", 5.9, 2.1, 0, 0.2, 4.2, 12, wallMat);
    addBox("ceiling", 0, 4.25, 0, 12, 0.2, 12, mat("#d6d3ca"));
    // Interior finish: tiled floor joints, wall skirting and layered ceiling lighting.
    const groutMat = mat("#9c9385", .95);
    for (let x = -5; x <= 5; x += 1) addBox("floor-tile-joint", x, .006, 0, .012, .008, 11.5, groutMat);
    for (let z = -5; z <= 5; z += 1) addBox("floor-tile-joint", 0, .007, z, 11.5, .008, .012, groutMat);
    const skirtingMat = mat("#4b504c", .68);
    addBox("back-wall-skirting", 0, .12, -5.77, 11.55, .22, .055, skirtingMat);
    addBox("left-wall-skirting", -5.77, .12, 0, .055, .22, 11.55, skirtingMat);
    addBox("right-wall-skirting", 5.77, .12, 0, .055, .22, 11.55, skirtingMat);
    const ceilingTrimMat = mat("#aaa79e", .62);
    addBox("ceiling-trim-back", 0, 4.12, -5.72, 11.5, .08, .12, ceilingTrimMat);
    addBox("ceiling-trim-left", -5.72, 4.12, 0, .12, .08, 11.5, ceilingTrimMat);
    addBox("ceiling-trim-right", 5.72, 4.12, 0, .12, .08, 11.5, ceilingTrimMat);
    const lightGlow = new THREE.MeshStandardMaterial({ color: "#fff1d5", emissive: "#ffe1a8", emissiveIntensity: .72, roughness: .35 });
    for (const x of [-3.6, 0, 3.6]) for (const z of [-3.8, .2, 4.0]) {
      addRounded("ceiling-light-recess", x, 4.135, z, 1.05, .045, .42, .08, darkMat);
      addRounded("ceiling-light-panel", x, 4.105, z, .91, .025, .29, .055, lightGlow);
      addCylinder("ceiling-downlight-trim", x, 4.115, z + .72, .13, .13, .035, metalMat);
      addCylinder("ceiling-downlight-lens", x, 4.09, z + .72, .09, .09, .018, lightGlow);
    }
    // Cashier wall finish: framed menu board and compact order-number display.
    addRounded("cashier-menu-frame", -1.0, 2.85, -5.765, 2.15, 1.35, .075, .045, darkMat);
    addRounded("cashier-menu-board", -1.0, 2.85, -5.715, 2.0, 1.2, .025, .025, mat("#292d2a"));
    for (let row = 0; row < 5; row++) {
      addRounded("menu-board-line", -1.0, 3.22 - row * .18, -5.694, .95 - (row % 2) * .18, .025, .012, .006, mat("#d8d1c2"));
      addRounded("menu-board-price-line", -.18, 3.22 - row * .18, -5.694, .22, .025, .012, .006, mat("#bda77f"));
    }
    addRounded("cashier-display-housing", 1.25, 2.35, -5.75, .82, .48, .12, .045, darkMat);
    addRounded("cashier-display-screen", 1.25, 2.37, -5.68, .68, .3, .025, .025, mat("#263a35"));
    addRounded("cashier-display-glow", 1.25, 2.39, -5.66, .42, .035, .012, .006, lightGlow);
    // Subtle wall panel rhythm keeps the room from looking like a blank box.
    for (const x of [-4.6, -3.8, 3.9, 4.7]) addBox("back-wall-decorative-slat", x, 2.05, -5.765, .045, 3.55, .035, mat("#c9c2b5"));

    // Front window and entrance.
    addBox("front-left", -4.4, 2.1, 5.9, 3, 4.2, 0.2, wallMat);
    addBox("front-right", 4.4, 2.1, 5.9, 3, 4.2, 0.2, wallMat);
    addBox("front-top", 0, 3.75, 5.9, 5.8, 0.9, 0.2, wallMat);
    addBox("window-glass", -3.0, 2.0, 5.77, 2.6, 2.8, 0.06, glassMat);
    const door = addBox("door", 2.85, 1.55, 5.76, 1.55, 3.1, 0.12, woodMat, "door");

    // Counter and coffee equipment.
    addBox("counter-body", -0.5, 0.55, -2.0, 4.7, 1.1, 1.05, darkMat, "counter");
    addBox("counter-top", -0.5, 1.14, -2.0, 4.9, 0.12, 1.18, mat("#d7c5aa"), "counter");
    // Detailed cashier POS terminal, payment reader, receipt printer and cash drawer.
    addRounded("pos-terminal-base", 1.22, 1.235, -2.12, .48, .055, .38, .045, darkMat, "counter");
    addRounded("pos-terminal-neck", 1.22, 1.43, -2.16, .075, .36, .075, .025, metalMat, "counter");
    addRounded("pos-terminal-body", 1.22, 1.67, -2.16, .62, .48, .105, .045, mat("#202724"), "counter");
    addRounded("pos-terminal-glass", 1.22, 1.68, -2.101, .52, .365, .018, .025, mat("#263b3a", .24), "counter");
    addRounded("pos-screen-header", 1.22, 1.81, -2.087, .37, .025, .008, .004, mat("#9bb9a5"), "counter");
    for (let i=0;i<3;i++) addRounded("pos-screen-row", 1.12+i*.1, 1.62, -2.085, .065, .018, .008, .004, i===2?mat("#d6b56d"):mat("#78958a"), "counter");
    addRounded("pos-payment-terminal", .52, 1.31, -2.08, .32, .19, .25, .035, mat("#303936"), "counter");
    addRounded("payment-terminal-screen", .52, 1.385, -1.948, .23, .075, .012, .012, mat("#344b47"), "counter");
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) addRounded("payment-key", .45+j*.07, 1.285-i*.035, -1.94, .035, .018, .012, .006, i===2&&j===2?mat("#c69b55"):metalMat, "counter");
    addRounded("receipt-printer-body", -.18, 1.29, -2.13, .48, .24, .34, .035, mat("#e5e3dc"), "counter");
    addRounded("receipt-printer-slot", -.18, 1.414, -1.952, .31, .018, .012, .006, darkMat, "counter");
    addRounded("receipt-paper", -.18, 1.45, -1.96, .22, .065, .009, .004, mat("#fffdf4"), "counter");
    addRounded("cash-drawer-front", 1.0, .57, -1.445, 1.05, .28, .055, .025, mat("#3c413e"), "counter");
    addRounded("cash-drawer-handle", 1.0, .59, -1.407, .25, .035, .018, .009, metalMat, "counter");
    addRounded("cash-drawer-lock", 1.42, .59, -1.405, .045, .045, .018, .012, metalMat, "counter");
    addRounded("cash-drawer-indicator", .58, .59, -1.405, .055, .025, .012, .006, mat("#b58c4d"), "counter");
    // Small cashier accessories: change tray, banknotes, coins, scanner and spare receipt roll.
    addRounded("cash-change-tray", -1.05, 1.225, -2.12, .52, .045, .34, .035, mat("#565e59"), "counter");
    addRounded("change-tray-inner", -1.05, 1.251, -2.12, .43, .012, .25, .02, mat("#252b28"), "counter");
    for (let i=0;i<3;i++) {
      addCylinder("cashier-change-coin", -.91+i*.12, 1.27, -2.12, .038, .038, .012, mat(i===1?"#b8b9ad":"#b18b54", .32, .65), "counter");
    }
    addRounded("cashier-banknote-one", -1.12, 1.268, -2.16, .19, .012, .09, .008, mat("#78977e"), "counter");
    addRounded("cashier-banknote-two", -1.12, 1.282, -2.06, .19, .012, .09, .008, mat("#b4a276"), "counter");
    addRounded("barcode-scanner-base", 1.82, 1.22, -2.16, .28, .045, .22, .025, darkMat, "counter");
    addRounded("barcode-scanner-head", 1.82, 1.34, -2.16, .13, .22, .16, .035, mat("#303936"), "counter");
    addRounded("barcode-scanner-window", 1.82, 1.36, -2.073, .075, .09, .012, .012, mat("#8a4f49", .22), "counter");
    addCylinder("spare-receipt-roll", -.48, 1.34, -2.35, .085, .085, .11, mat("#f3f0e6"), "counter");
    addCylinder("receipt-roll-core", -.48, 1.34, -2.35, .027, .027, .115, mat("#b6afa1"), "counter");
    addRounded("cashier-pen", -.68, 1.28, -1.98, .025, .025, .24, .01, mat("#252b2a"), "counter");
    addRounded("cashier-pen-tip", -.68, 1.28, -1.85, .025, .025, .035, .008, metalMat, "counter");
    addRounded("cashier-order-bell-base", 1.85, 1.22, -1.78, .16, .035, .16, .025, metalMat, "counter");
    addCylinder("cashier-order-bell-dome", 1.85, 1.285, -1.78, .075, .075, .085, mat("#b7b9b0", .28, .7), "counter");
    addCylinder("cashier-order-bell-button", 1.85, 1.34, -1.78, .025, .025, .025, darkMat, "counter");



    // Compact barista prep extension and stainless wash station.
    addRounded("barista-prep-table", 3.75, 1.02, -4.55, 2.25, .16, 1.05, .035, mat("#c9b99f"), "counter");
    addRounded("prep-table-front-apron", 3.75, .78, -4.08, 2.12, .34, .07, .025, darkMat, "counter");
    addRounded("prep-table-leg-left", 2.82, .42, -4.55, .09, .84, .09, .025, metalMat, "counter");
    addRounded("prep-table-leg-right", 4.68, .42, -4.55, .09, .84, .09, .025, metalMat, "counter");
    addRounded("barista-sink-basin", 3.72, 1.115, -4.55, .92, .055, .65, .06, mat("#66716e", .35, .55), "sink");
    addRounded("sink-inner-well", 3.72, 1.145, -4.55, .72, .018, .46, .055, mat("#252d2a", .22, .4), "sink");
    addCylinder("sink-drain-ring", 3.72, 1.16, -4.55, .065, .065, .018, metalMat, "sink");
    addCylinder("sink-drain-hole", 3.72, 1.171, -4.55, .035, .035, .008, darkMat, "sink");
    addCylinder("sink-faucet-base", 3.72, 1.18, -4.88, .055, .055, .055, metalMat, "sink");
    addCylinder("sink-faucet-riser", 3.72, 1.34, -4.88, .025, .025, .28, metalMat, "sink");
    addCylinder("sink-faucet-spout", 3.72, 1.47, -4.72, .025, .025, .28, metalMat, "sink");
    addCylinder("sink-hot-handle", 3.48, 1.22, -4.88, .035, .035, .055, mat("#b86b5b"), "sink");
    addCylinder("sink-cold-handle", 3.96, 1.22, -4.88, .035, .035, .055, mat("#668ba2"), "sink");
    // Small draining rack with slots for washed pitchers and cups.
    addRounded("sink-drying-rack-base", 4.55, 1.13, -4.58, .52, .035, .62, .018, darkMat, "counter");
    for(let i=0;i<5;i++) addBox("drying-rack-rail", 4.35+i*.1, 1.17, -4.58, .012, .025, .55, metalMat, "counter");
    for(let i=0;i<3;i++) addCylinder("drying-rack-cup", 4.4+i*.14, 1.28, -4.58, .045, .045, .18, mat("#e9e8df"), "counter");
    // Wall-mounted storage for towels, cleaning tools and barista accessories.
    addRounded("barista-storage-cabinet", 3.75, 2.35, -5.52, 2.0, .95, .38, .045, mat("#3a403c"), "shelf");
    addRounded("storage-cabinet-door-left", 3.25, 2.35, -5.315, .94, .86, .035, .025, mat("#d5d0c5"), "shelf");
    addRounded("storage-cabinet-door-right", 4.25, 2.35, -5.315, .94, .86, .035, .025, mat("#d5d0c5"), "shelf");
    addCylinder("storage-door-knob-left", 3.68, 2.35, -5.285, .025, .025, .035, metalMat, "shelf");
    addCylinder("storage-door-knob-right", 3.82, 2.35, -5.285, .025, .025, .035, metalMat, "shelf");
    // Folded microfiber towels and a small utensil caddy on the prep surface.
    addRounded("barista-cloth-folded", 2.98, 1.13, -4.2, .32, .045, .24, .025, mat("#788b83"), "counter");
    addRounded("barista-cloth-fold-edge", 2.98, 1.16, -4.2, .28, .012, .035, .008, mat("#a9b8ae"), "counter");
    addRounded("utensil-caddy", 4.85, 1.25, -4.22, .22, .26, .22, .025, darkMat, "counter");
    for(let i=0;i<4;i++) addCylinder("caddy-utensil", 4.78+i*.045, 1.48, -4.22, .012, .012, .24, metalMat, "counter");
    // Compact lidded waste bin beside the prep table.
    addRounded("barista-waste-bin-body", 5.05, .48, -3.72, .42, .78, .42, .055, mat("#343b37"), "counter");
    addRounded("barista-waste-bin-lid", 5.05, .89, -3.72, .45, .055, .45, .025, metalMat, "counter");
    addRounded("barista-waste-bin-opening", 5.05, .925, -3.72, .2, .012, .12, .012, mat("#171b19"), "counter");
    addRounded("barista-waste-bin-foot-pedal", 5.05, .13, -3.43, .16, .035, .12, .012, metalMat, "counter");
    // Rounded commercial espresso machine with group-heads, cup warmer and controls.
    const machine = addRounded("espresso-machine", -1.65, 1.78, -2.0, 1.34, 1.08, 0.78, 0.1, metalMat, "espresso");
    addRounded("machine-front-panel", -1.65, 1.69, -1.59, 1.12, 0.53, 0.045, 0.035, darkMat, "espresso");
    addRounded("machine-display", -1.65, 2.08, -1.56, 0.43, 0.19, 0.04, 0.025, mat("#75b5a4", 0.28), "espresso");
    const brewButtons: THREE.Mesh[] = [];
    for (const x of [-2.03, -1.65, -1.27]) {
      brewButtons.push(addCylinder("brew-button", x, 1.98, -1.555, 0.045, 0.045, 0.035, mat("#d7d9d4", 0.24, 0.5), "espresso"));
    }
    const portafilterHandles: THREE.Mesh[] = [];
    for (const x of [-2.0, -1.3]) {
      addCylinder("group-head", x, 1.38, -1.58, 0.12, 0.12, 0.2, metalMat, "espresso");
      portafilterHandles.push(addRounded("portafilter-handle", x + 0.18, 1.32, -1.43, 0.32, 0.055, 0.07, 0.025, darkMat, "espresso"));
    }
    addRounded("drip-tray", -1.65, 1.22, -1.52, 1.05, 0.055, 0.32, 0.025, darkMat, "espresso");
    addCylinder("steam-wand", -0.98, 1.38, -1.52, 0.018, 0.025, 0.42, metalMat, "steam");
    addCylinder("steam-wand-tip", -0.98, 1.17, -1.52, 0.025, 0.025, 0.06, darkMat, "steam");
    addRounded("cup-warmer", -1.65, 2.34, -2.0, 1.18, 0.07, 0.65, 0.03, mat("#c3c9c5", 0.3, 0.65), "espresso");
    // Commercial espresso machine finish: casing seams, gauge, illuminated controls and cup rails.
    addRounded("machine-left-cheek", -2.31, 1.79, -1.98, 0.075, 0.92, 0.7, 0.025, darkMat, "espresso");
    addRounded("machine-right-cheek", -0.99, 1.79, -1.98, 0.075, 0.92, 0.7, 0.025, darkMat, "espresso");
    addRounded("machine-brand-plate", -1.65, 1.78, -1.525, 0.34, 0.13, 0.025, 0.018, mat("#c5a36d", .35, .55), "espresso");
    const gaugeRim = addCylinder("machine-pressure-gauge-rim", -2.12, 2.13, -1.55, .105, .105, .035, mat("#d8ddd8", .25, .65), "espresso");
    gaugeRim.rotation.x = Math.PI / 2;
    const gaugeFace = addCylinder("machine-pressure-gauge-face", -2.12, 2.13, -1.526, .083, .083, .012, mat("#e8e4d8", .45), "espresso");
    gaugeFace.rotation.x = Math.PI / 2;
    addBox("machine-gauge-needle", -2.12, 2.15, -1.515, .008, .055, .009, mat("#a74c3c"), "espresso");
    for (const x of [-2.05, -1.65, -1.25]) {
      addCylinder("machine-status-light", x, 1.56, -1.555, .022, .022, .018, mat("#7dbb91", .25), "espresso");
    }
    for (const x of [-2.1, -1.2]) {
      addCylinder("group-head-lock-ring", x, 1.29, -1.58, .145, .145, .045, mat("#c5cbc6", .25, .7), "espresso");
      addCylinder("portafilter-spout", x, 1.22, -1.47, .035, .025, .12, darkMat, "espresso");
    }
    for (const x of [-2.08, -1.22]) {
      addCylinder("cup-warmer-rail-post", x, 2.42, -2.0, .025, .025, .13, metalMat, "espresso");
    }
    addRounded("machine-drip-grate", -1.65, 1.255, -1.49, .88, .018, .12, .008, metalMat, "espresso");
    // Fine hardware on the espresso machine: wand swivel, steam valve and portafilter baskets.
    addCylinder("steam-wand-swivel", -0.98, 1.55, -1.52, .065, .065, .075, mat("#c7ceca", .22, .72), "steam");
    addCylinder("steam-valve-neck", -0.98, 1.7, -1.76, .045, .045, .16, metalMat, "steam");
    const steamValve = addCylinder("steam-valve-knob", -0.98, 1.79, -1.76, .095, .095, .07, darkMat, "steam");
    steamValve.rotation.x = Math.PI / 2;
    addCylinder("steam-wand-tip-ring", -0.98, 1.145, -1.52, .032, .032, .025, metalMat, "steam");
    for (const [x, z] of [[-1.0, -1.545], [-0.96, -1.545], [-0.98, -1.56]] as const) {
      const hole = addCylinder("steam-tip-outlet", x, 1.125, z, .007, .007, .008, darkMat, "steam");
      hole.rotation.x = Math.PI / 2;
    }
    for (const x of [-2.0, -1.3]) {
      addCylinder("portafilter-basket", x, 1.255, -1.43, .105, .105, .065, mat("#aeb6b1", .25, .7), "espresso");
      addCylinder("portafilter-neck", x, 1.205, -1.43, .045, .045, .09, darkMat, "espresso");
      addRounded("portafilter-handle-end", x + .42, 1.32, -1.43, .11, .065, .075, .025, mat("#252927"), "espresso");
    }
    // Small tactile controls and a defined machine chassis seam.
    for (const x of [-2.22, -1.08]) {
      addCylinder("machine-side-fastener", x, 1.42, -1.61, .018, .018, .012, mat("#929b95", .3, .6), "espresso");
    }
    addRounded("machine-lower-chassis-seam", -1.65, 1.13, -1.82, 1.2, .018, .42, .008, mat("#171a19"), "espresso");

    // Digital coffee scale with platform and readable display.
    addRounded("digital-scale-base", 1.05, 1.25, -2.0, 0.72, 0.12, 0.58, 0.055, darkMat, "scale");
    addRounded("digital-scale-platform", 1.05, 1.34, -2.0, 0.62, 0.045, 0.48, 0.025, metalMat, "scale");
    addRounded("digital-scale-display", 1.05, 1.32, -1.68, 0.3, 0.045, 0.1, 0.012, mat("#263b36"), "scale");
    addBox("digital-scale-readout", 1.05, 1.35, -1.67, 0.2, 0.012, 0.045, mat("#8ed6ae"), "scale");
    // Precision scale details: tactile keys, anti-slip feet and weighing-bowl rim.
    for (const x of [0.82, 1.05, 1.28]) {
      const key = addRounded("scale-control-key", x, 1.32, -1.755, 0.075, 0.025, 0.035, 0.012, mat("#c2c8c2", .32, .45), "scale");
      key.userData.target = "scale";
    }
    for (const x of [0.79, 1.31]) for (const z of [-2.21, -1.79]) {
      addCylinder("scale-rubber-foot", x, 1.18, z, 0.045, 0.045, 0.055, mat("#171a18"), "scale");
    }
    addRounded("scale-platform-rim", 1.05, 1.365, -2.0, 0.66, 0.018, 0.52, 0.012, mat("#d8ddd8", .3, .55), "scale");
    // Grinder with a transparent bean hopper and adjustment collar.
    addRounded("grinder-base", 0.0, 1.46, -2.0, 0.5, 0.52, 0.5, 0.09, darkMat, "grinder");
    addCylinder("grinder-collar", 0, 1.76, -2.0, 0.22, 0.22, 0.1, metalMat, "grinder");
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.43, 24), glassMat);
    hopper.position.set(0, 2.02, -2.0);
    hopper.castShadow = true;
    hopper.userData.target = "grinder";
    scene.add(hopper);
    addRounded("grinder-lid", 0, 2.25, -2.0, 0.39, 0.08, 0.39, 0.035, darkMat, "grinder");
    addRounded("grinder-button", 0, 1.52, -1.73, 0.13, 0.09, 0.035, 0.02, mat("#d9b77e"), "grinder");
    // Bean hopper contents, grind outlet, portafilter fork and dose controls.
    const beanMat = mat("#5a3825", .85, .02);
    for (let i = 0; i < 18; i++) {
      const angle = i * 2.399;
      const radius = .045 + (i % 4) * .026;
      const bean = new THREE.Mesh(new THREE.SphereGeometry(.027, 8, 6), beanMat);
      bean.scale.set(1.35, .72, .8);
      bean.position.set(Math.cos(angle) * radius, 1.91 + (i % 3) * .065, -2.0 + Math.sin(angle) * radius);
      bean.userData.target = "grinder"; scene.add(bean);
    }
    addRounded("grinder-chute", 0, 1.34, -1.72, .18, .12, .16, .025, darkMat, "grinder");
    addRounded("grinder-portafilter-fork", 0, 1.27, -1.62, .3, .035, .12, .012, metalMat, "grinder");
    addCylinder("grinder-dose-dial", .22, 1.58, -1.73, .055, .055, .045, metalMat, "grinder");
    // Grinder calibration details: stepped collar, grind-size marks and side adjuster.
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI * 2 / 16;
      const tick = addBox("grinder-adjustment-tick", Math.cos(angle) * .224, 1.76, -2.0 + Math.sin(angle) * .224, .025, .018, .012, mat("#e1e4df"), "grinder");
      tick.rotation.y = -angle;
    }
    addCylinder("grinder-adjustment-lock", .245, 1.76, -2.0, .045, .045, .055, darkMat, "grinder");
    addCylinder("grinder-adjustment-grip", .278, 1.76, -2.0, .025, .025, .035, mat("#d9b77e"), "grinder");
    addRounded("grinder-dose-display", .0, 1.64, -1.735, .19, .045, .018, .008, mat("#151a18"), "grinder");
    addBox("grinder-dose-digit", 0, 1.645, -1.722, .075, .012, .006, mat("#a9d5ad"), "grinder");
    // WDT distribution tool with fine needles and a weighted holder.
    addCylinder("wdt-tool-stand", 1.12, 1.315, -1.58, .105, .105, .045, darkMat, "counter");
    addCylinder("wdt-tool-handle", 1.12, 1.48, -1.58, .045, .055, .29, mat("#4b3327"), "counter");
    addCylinder("wdt-tool-cap", 1.12, 1.635, -1.58, .06, .06, .035, metalMat, "counter");
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      const needle = addBox("wdt-needle", 1.12 + Math.cos(angle) * .055, 1.335, -1.58 + Math.sin(angle) * .055, .006, .19, .006, metalMat, "counter");
      needle.rotation.z = Math.cos(angle) * .18;
      needle.rotation.x = Math.sin(angle) * .18;
    }
    // Espresso distributor: knurled adjustment ring and flat polished base.
    const pitcherDark = mat("#252b29", .42, .28);
    addCylinder("coffee-distributor-base", 1.55, 1.39, -1.58, .105, .105, .045, metalMat, "counter");
    addCylinder("coffee-distributor-body", 1.55, 1.49, -1.58, .085, .085, .16, pitcherDark, "counter");
    addCylinder("coffee-distributor-top", 1.55, 1.585, -1.58, .105, .105, .045, mat("#c4cbc6", .55, .38), "counter");
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI * 2 / 12;
      const grip = addBox("distributor-knurl", 1.55 + Math.cos(angle) * .088, 1.49, -1.58 + Math.sin(angle) * .088, .018, .105, .018, metalMat, "counter");
      grip.rotation.y = -angle;
    }
    // Puck screen and spare fine mesh discs stored flat beside the distributor.
    for (let layer = 0; layer < 2; layer++) {
      const y = 1.34 + layer * .035;
      addCylinder("puck-screen-disc", 1.92, y, -1.58, .085, .085, .012, metalMat, "counter");
      addCylinder("puck-screen-center", 1.92, y + .008, -1.58, .018, .018, .004, mat("#59615d"), "counter");
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        addCylinder("puck-screen-perforation", 1.92 + Math.cos(angle) * .052, y + .009, -1.58 + Math.sin(angle) * .052, .006, .006, .004, darkMat, "counter");
      }
    }

    // Barista hand tools: stainless milk pitcher, calibrated tamper and knock box.
    const pitcherSteel = mat("#b9c1bd", .82, .22);
    addCylinder("milk-pitcher-body", -1.12, 1.52, -1.62, .19, .145, .42, pitcherSteel, "steam");
    addCylinder("milk-pitcher-rim", -1.12, 1.735, -1.62, .19, .19, .035, metalMat, "steam");
    addCylinder("milk-pitcher-base", -1.12, 1.315, -1.62, .145, .145, .025, metalMat, "steam");
    const detailedPitcherHandle = new THREE.Mesh(new THREE.TorusGeometry(.145, .027, 8, 24, Math.PI * 1.65), pitcherSteel);
    detailedPitcherHandle.position.set(-1.32, 1.55, -1.62);
    detailedPitcherHandle.rotation.z = Math.PI / 2;
    detailedPitcherHandle.userData.target = "steam";
    detailedPitcherHandle.name = "milk-pitcher-handle";
    scene.add(detailedPitcherHandle);
    addRounded("pitcher-spout", -1.12, 1.735, -1.79, .12, .055, .11, .025, pitcherSteel, "steam");
    for (let i = 0; i < 3; i++) {
      addBox("pitcher-volume-mark", -1.12, 1.43 + i * .075, -1.472, .105, .009, .008, mat("#68716d"), "steam");
    }
    // Tamper base and ergonomic handle, placed beside the grinder.
    addCylinder("coffee-tamper-base", -.42, 1.39, -1.58, .105, .105, .045, metalMat, "counter");
    addCylinder("coffee-tamper-neck", -.42, 1.46, -1.58, .045, .045, .11, pitcherDark, "counter");
    addRounded("coffee-tamper-handle", -.42, 1.56, -1.58, .16, .14, .16, .065, mat("#4c3022", .55), "counter");
    addCylinder("tamper-stand-foot", -.42, 1.31, -1.58, .16, .16, .035, darkMat, "counter");
    // Knock box with removable insert, rubber bar and compact feet.
    addRounded("knock-box-body", .42, 1.43, -1.62, .48, .3, .4, .055, darkMat, "counter");
    addRounded("knock-box-rim", .42, 1.595, -1.62, .5, .045, .42, .025, metalMat, "counter");
    addRounded("knock-box-opening", .42, 1.62, -1.62, .34, .018, .27, .025, mat("#111513"), "counter");
    addCylinder("knock-box-rubber-bar", .42, 1.67, -1.62, .045, .045, .43, pitcherDark, "counter");
    for (const x of [.25, .59]) addCylinder("knock-box-rubber-foot", x, 1.275, -1.62, .035, .035, .055, pitcherDark, "counter");
    addRounded("knock-box-front-badge", .42, 1.46, -1.412, .16, .055, .012, .012, mat("#aeb8b2"), "counter");


    // Pour-over kettle with a gooseneck spout, lid and heat-safe handle.
    const kettleSteel = mat("#aeb8b5", .78, .2);
    addCylinder("gooseneck-kettle-body", -2.05, 1.49, -1.92, .205, .18, .34, kettleSteel, "counter");
    addCylinder("gooseneck-kettle-base", -2.05, 1.315, -1.92, .19, .19, .035, darkMat, "counter");
    addCylinder("gooseneck-kettle-lid", -2.05, 1.675, -1.92, .18, .18, .035, metalMat, "counter");
    addCylinder("kettle-lid-knob", -2.05, 1.725, -1.92, .045, .045, .045, pitcherDark, "counter");
    const kettleHandle = new THREE.Mesh(new THREE.TorusGeometry(.145, .026, 8, 22, Math.PI * 1.55), pitcherDark);
    kettleHandle.position.set(-1.83, 1.51, -1.92);
    kettleHandle.rotation.z = Math.PI / 2;
    kettleHandle.userData.target = "counter"; kettleHandle.name = "kettle-insulated-handle"; scene.add(kettleHandle);
    addCylinder("kettle-spout-neck", -2.25, 1.57, -1.92, .045, .035, .2, kettleSteel, "counter");
    addCylinder("kettle-spout-tip", -2.29, 1.68, -1.92, .022, .018, .075, kettleSteel, "counter");
    addRounded("kettle-temperature-gauge", -2.05, 1.49, -1.735, .105, .075, .018, .018, mat("#27302b"), "counter");
    addCylinder("kettle-gauge-needle", -2.05, 1.49, -1.718, .008, .008, .045, mat("#d6b779"), "counter");

    // Graduated measuring jug with a visible spout, handle and volume marks.
    const jugGlass = new THREE.MeshPhysicalMaterial({ color: "#b9d4cf", roughness: .12, transparent: true, opacity: .5, metalness: .05, transmission: .35 });
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(.12, .095, .27, 20, 1, true), jugGlass);
    jug.position.set(-1.58, 1.46, -1.9); jug.userData.target = "counter"; jug.name = "measuring-jug-glass"; scene.add(jug);
    addCylinder("measuring-jug-base", -1.58, 1.325, -1.9, .096, .096, .018, metalMat, "counter");
    addRounded("measuring-jug-spout", -1.58, 1.605, -2.015, .105, .045, .09, .018, jugGlass, "counter");
    const jugHandle = new THREE.Mesh(new THREE.TorusGeometry(.095, .018, 7, 18, Math.PI * 1.55), metalMat);
    jugHandle.position.set(-1.43, 1.47, -1.9); jugHandle.rotation.z = Math.PI / 2;
    jugHandle.userData.target = "counter"; jugHandle.name = "measuring-jug-handle"; scene.add(jugHandle);
    for (let i = 0; i < 4; i++) addBox("measuring-jug-graduation", -1.58, 1.38 + i * .055, -1.775, .055 + (i % 2) * .025, .006, .006, mat("#607b76"), "counter");

    // Airtight coffee-bean canister with clamp lid and a small label plate.
    addCylinder("coffee-bean-canister", .98, 1.49, -1.92, .13, .13, .31, mat("#3b3027", .45, .25), "counter");
    addCylinder("bean-canister-lid", .98, 1.66, -1.92, .14, .14, .045, metalMat, "counter");
    addRounded("bean-canister-clamp", .98, 1.62, -1.785, .055, .095, .025, .012, mat("#d4d8d2"), "counter");
    addRounded("bean-canister-label", .98, 1.49, -1.78, .16, .075, .012, .012, mat("#d9ded8"), "counter");
    for (let i = 0; i < 9; i++) {
      const bean = new THREE.Mesh(new THREE.SphereGeometry(.018, 7, 5), mat("#68452d"));
      bean.position.set(.98 + Math.cos(i * 2.4) * .065, 1.52 + (i % 3) * .035, -1.92 + Math.sin(i * 2.4) * .065);
      bean.userData.target = "counter"; scene.add(bean);
    }

    // Wall cup rack on the existing shelf: metal rails and neatly stacked cups.
    addBox("cup-rack-back-rail", -.5, 3.02, -5.28, 1.55, .045, .055, metalMat);
    addBox("cup-rack-bottom-rail", -.5, 2.91, -5.28, 1.55, .035, .055, metalMat);
    for (const x of [-1.22, .22]) addBox("cup-rack-side-support", x, 2.965, -5.28, .045, .16, .055, darkMat);
    for (let i = 0; i < 4; i++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(.085, .065, .16, 16), mat("#ecece5", .55));
      cup.position.set(-1.02 + i * .34, 3.0, -5.17);
      cup.rotation.x = Math.PI;
      cup.castShadow = true; cup.userData.target = "counter"; cup.name = "stacked-cup-" + i; scene.add(cup);
      addCylinder("cup-rack-hook", -1.02 + i * .34, 2.86, -5.28, .012, .012, .12, metalMat, "counter");
    }

    addBox("shelf", -0.5, 2.85, -5.55, 4.2, 0.12, 0.5, woodMat);
    for (let i = 0; i < 5; i++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 16), mat(["#b98b55", "#d6c6a5", "#8b9b85"][i % 3]));
      jar.position.set(-2.1 + i * 0.8, 3.12, -5.48);
      jar.castShadow = true;
      scene.add(jar);
    }

    // Commercial deep fryer for snack preparation.
    addRounded("fryer-body", 2.15, 1.0, -2.0, 1.0, 0.9, 0.82, 0.09, darkMat, "fryer");
    addRounded("fryer-rim", 2.15, 1.48, -2.0, 0.82, 0.08, 0.66, 0.04, metalMat, "fryer");
    addBox("fryer-oil", 2.15, 1.53, -2.0, 0.7, 0.025, 0.54, mat("#8a683b", 0.22), "fryer");
    addRounded("fryer-control", 2.15, 1.15, -1.56, 0.35, 0.2, 0.04, 0.025, mat("#b9c6bc"), "fryer");
    addCylinder("fryer-knob", 2.15, 1.15, -1.52, 0.055, 0.055, 0.05, mat("#343b36", 0.3, 0.4), "fryer");
    addRounded("fryer-control-label", 2.15, 1.3, -1.555, .22, .035, .018, .008, mat("#e0e1d8"), "fryer");
    addRounded("fryer-side-panel", 2.66, 1.02, -2.0, .045, .62, .62, .018, mat("#555c57"), "fryer");
    // Basket wire grid and insulated grip.
    for (let i = -2; i <= 2; i++) {
      addBox("fryer-basket-wire", 2.15 + i * .105, 1.735, -2.0, .012, .012, .42, metalMat, "fryer");
      addBox("fryer-basket-crosswire", 2.15, 1.735, -2.0 + i * .075, .58, .012, .012, metalMat, "fryer");
    }
    let stoveFlameRef: THREE.Mesh | null = null;
    let cookingPotRef: THREE.Mesh | null = null;
    let potWaterRef: THREE.Mesh | null = null;
    // Compact single-burner stove and cooking pot.
    addRounded("stove-body", 4.15, 1.0, -2.0, 1.05, 0.72, 0.85, 0.08, darkMat, "stove");
    addCylinder("stove-burner", 4.15, 1.4, -2.0, 0.29, 0.29, 0.08, metalMat, "stove");
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const grateArm = addBox("stove-pan-support", 4.15 + Math.cos(angle) * .22, 1.45, -2.0 + Math.sin(angle) * .22, .32, .045, .055, darkMat, "stove");
      grateArm.rotation.y = -angle;
    }
    addCylinder("stove-control-knob", 4.15, 1.12, -1.555, .075, .075, .06, mat("#bfc5bf", .28, .55), "stove");
    addRounded("stove-front-panel", 4.15, .96, -1.565, .52, .16, .045, .02, mat("#424944"), "stove");
    const stoveFlame = addCylinder("stove-flame", 4.15, 1.47, -2.0, 0.22, 0.22, 0.05, mat("#e58a43", 0.32), "stove");
    stoveFlame.visible = false;
    const cookingPot = addCylinder("cooking-pot", 4.15, 1.72, -2.0, 0.32, 0.32, 0.42, metalMat, "stove");
    const potWater = addCylinder("pot-water", 4.15, 1.91, -2.0, 0.275, 0.275, 0.025, mat("#6798a1", 0.18), "stove");
    addRounded("pot-handle-left", 3.78, 1.72, -2.0, 0.18, 0.07, 0.1, 0.025, darkMat, "stove");
    addRounded("pot-handle-right", 4.52, 1.72, -2.0, 0.18, 0.07, 0.1, 0.025, darkMat, "stove");
    stoveFlame.visible = false; cookingPot.visible = false; potWater.visible = false;
    stoveFlameRef = stoveFlame; cookingPotRef = cookingPot; potWaterRef = potWater;
    const fryerBasket = addRounded("fryer-basket", 2.15, 1.68, -2.0, 0.62, 0.1, 0.46, 0.025, metalMat, "fryer");
    addBox("fryer-basket-handle", 2.15, 1.72, -1.66, 0.08, 0.07, 0.48, darkMat, "fryer");
    fryerBasket.visible = false; if (stoveFlameRef) stoveFlameRef.visible = false; if (cookingPotRef) cookingPotRef.visible = false; if (potWaterRef) potWaterRef.visible = false;
    // Electric toaster for bread preparation.
    addRounded("toaster-body", 5.25, 1.42, -2.0, 0.88, 0.58, 0.62, 0.12, metalMat, "toaster");
    addRounded("toaster-top", 5.25, 1.72, -2.0, 0.72, 0.08, 0.48, 0.035, darkMat, "toaster");
    addRounded("toaster-slot-left", 5.05, 1.78, -2.0, 0.1, 0.025, 0.32, 0.015, mat("#171a18"), "toaster");
    addRounded("toaster-slot-right", 5.42, 1.78, -2.0, 0.1, 0.025, 0.32, 0.015, mat("#171a18"), "toaster");
    const toastSliceLeft = addRounded("toaster-bread-left", 5.05, 1.98, -2.0, 0.15, 0.34, 0.29, 0.035, mat("#d7a45d"), "toaster");
    const toastSliceRight = addRounded("toaster-bread-right", 5.42, 1.98, -2.0, 0.15, 0.34, 0.29, 0.035, mat("#d7a45d"), "toaster");
    toastSliceLeft.visible = false; toastSliceRight.visible = false;
    const toasterLever = addRounded("toaster-lever", 5.67, 1.48, -1.82, 0.07, 0.24, 0.07, 0.02, mat("#b7c1ba"), "toaster");
    addCylinder("toaster-browning-dial", 5.68, 1.32, -1.82, .065, .065, .055, darkMat, "toaster");
    addBox("toaster-indicator-window", 5.25, 1.48, -1.675, .14, .055, .018, mat("#8ec7a1", .25), "toaster");
    addRounded("toaster-base-tray", 5.25, 1.12, -2.0, .72, .045, .5, .025, darkMat, "toaster");
    for (const x of [4.95, 5.55]) addCylinder("toaster-rubber-foot", x, 1.105, -2.0, .045, .045, .07, mat("#171a18"), "toaster");
    // Customer seating zone: separated from the preparation line and circulation path.
    addRounded("table-top", 3.05, 0.95, 2.45, 1.5, 0.12, 1.2, 0.12, woodMat, "table");
    addCylinder("table-pedestal", 3.05, 0.47, 2.45, 0.22, 0.28, 0.86, darkMat, "table");
    addCylinder("table-foot", 3.05, 0.08, 2.45, 0.38, 0.38, 0.08, darkMat, "table");
    for (const [x, z] of [[2.15, 2.45], [3.95, 2.45], [3.05, 1.55], [3.05, 3.35]]) {
      addRounded("chair-seat", x, 0.5, z, 0.65, 0.12, 0.65, 0.09, woodMat, "table");
      const sideChair = Math.abs(x - 3.05) > 0.1;
      const backX = x < 3.05 ? x - 0.27 : x > 3.05 ? x + 0.27 : x;
      const backZ = sideChair ? z : z + (z < 2.45 ? -0.27 : 0.27);
      const chairBack = addRounded("chair-back", backX, 0.92, backZ, 0.65, 0.72, 0.12, 0.07, darkMat, "table");
      chairBack.rotation.y = x < 3.05 ? Math.PI / 2 : x > 3.05 ? -Math.PI / 2 : z > 2.45 ? Math.PI : 0;
      for (const dx of [-0.23, 0.23]) for (const dz of [-0.23, 0.23]) {
        addCylinder("chair-leg", x + dx, 0.25, z + dz, 0.025, 0.035, 0.48, darkMat, "table");
      }
    }

    // Lounge corner: upholstered two-seat sofa, cushions, side table and floor lamp.
    addRounded("lounge-rug", -2.65, 0.045, 2.55, 2.35, 0.055, 1.75, 0.12, mat("#77736a"), "table");
    addRounded("sofa-base", -2.65, 0.34, 2.78, 2.05, 0.42, 0.78, 0.14, mat("#333a38"), "table");
    addRounded("sofa-seat-cushion", -2.65, 0.59, 2.48, 1.86, 0.16, 0.58, 0.09, mat("#777d76"), "table");
    addRounded("sofa-backrest", -2.65, 0.91, 3.12, 2.05, 0.88, 0.18, 0.12, mat("#414946"), "table");
    for (const x of [-3.48, -2.65, -1.82]) addRounded("sofa-back-panel", x, 0.94, 3.005, 0.68, 0.68, 0.08, 0.07, mat("#59615b"), "table");
    for (const x of [-3.28, -2.02]) {
      const cushion = addRounded("sofa-cushion", x, 0.78, 2.78, 0.48, 0.38, 0.16, 0.08, mat("#c5b9a2"), "table");
      cushion.rotation.z = x < -2.65 ? -0.12 : 0.12;
    }
    for (const x of [-3.52, -1.78]) addCylinder("sofa-foot", x, 0.13, 2.78, 0.045, 0.045, 0.22, darkMat, "table");
    // Low coffee table with a slim metal frame and a small decor book.
    addRounded("lounge-table-top", -2.65, 0.48, 1.55, 1.15, 0.09, 0.68, 0.08, woodMat, "table");
    for (const x of [-3.08, -2.22]) for (const z of [1.3, 1.8]) addCylinder("lounge-table-leg", x, 0.24, z, 0.025, 0.03, 0.42, darkMat, "table");
    addRounded("lounge-table-book", -2.65, 0.54, 1.55, 0.34, 0.035, 0.24, 0.018, mat("#e9e5da"), "table");
    // Warm floor lamp and framed minimalist wall print.
    addCylinder("lounge-lamp-foot", -4.05, 0.09, 3.15, 0.2, 0.2, 0.12, darkMat, "table");
    addCylinder("lounge-lamp-pole", -4.05, 1.12, 3.15, 0.025, 0.025, 2.0, metalMat, "table");
    addCylinder("lounge-lamp-shade", -4.05, 2.08, 3.15, 0.18, 0.28, 0.3, mat("#d8c9a8"), "table");
    addRounded("minimal-wall-frame", -2.65, 2.25, 3.94, 1.45, 0.92, 0.07, 0.035, darkMat, "table");
    addRounded("minimal-wall-print", -2.65, 2.25, 3.895, 1.28, 0.75, 0.025, 0.018, mat("#e8e3d8"), "table");
    addRounded("wall-print-line-one", -2.65, 2.34, 3.875, 0.72, 0.035, 0.012, 0.006, darkMat, "table");
    addRounded("wall-print-line-two", -2.65, 2.17, 3.875, 0.42, 0.025, 0.012, 0.006, darkMat, "table");

    // Small tabletop service station: cup stand, straw jar, napkins and condiments.
    const cupStandBase = addCylinder("table-cup-stand-base", 2.72, 1.045, 2.45, 0.19, 0.19, 0.055, darkMat);
    const cupStandPole = addCylinder("table-cup-stand-pole", 2.72, 1.18, 2.45, 0.025, 0.025, 0.22, metalMat);
    const cupStandTop = addCylinder("table-cup-stand-top", 2.72, 1.31, 2.45, 0.17, 0.17, 0.045, metalMat);
    for (let i = 0; i < 3; i++) {
      const cup = addCylinder("stacked-paper-cup", 2.72, 1.37 + i * 0.075, 2.45, 0.105, 0.12, 0.075, mat("#f0eee5"));
      cup.rotation.x = Math.PI;
    }
    addCylinder("straw-holder", 3.62, 1.13, 2.17, 0.12, 0.14, 0.22, mat("#b8aa8d"));
    for (let i = 0; i < 5; i++) {
      const straw = addCylinder("table-straw", 3.55 + (i % 3) * 0.055, 1.31, 2.11 + Math.floor(i / 3) * 0.055, 0.009, 0.009, 0.34, mat(i % 2 ? "#d8bd91" : "#eee9dd"));
      straw.rotation.z = (i - 2) * 0.07;
    }
    addRounded("napkin-holder-base", 2.58, 1.055, 2.18, 0.28, 0.07, 0.22, 0.035, darkMat);
    addRounded("napkin-stack", 2.58, 1.115, 2.18, 0.23, 0.055, 0.17, 0.025, mat("#f2eee4"));
    addRounded("napkin-holder-arch", 2.58, 1.19, 2.18, 0.25, 0.12, 0.035, 0.015, metalMat);
    addCylinder("sugar-jar", 2.72, 1.14, 2.78, 0.09, 0.09, 0.2, mat("#d7d0bd"));
    addCylinder("sugar-jar-lid", 2.72, 1.25, 2.78, 0.095, 0.095, 0.035, metalMat);
    // AWALLSYIRUP tabletop bottle stand with three labeled syrup flavors.
    addRounded("awallsyirup-stand-base", 3.2, 1.055, 2.78, 0.58, 0.07, 0.27, 0.025, darkMat);
    addRounded("awallsyirup-stand-back-rail", 3.2, 1.2, 2.665, 0.58, 0.29, 0.035, 0.012, darkMat);
    addRounded("awallsyirup-stand-front-rail", 3.2, 1.12, 2.925, 0.58, 0.13, 0.035, 0.012, metalMat);
    const syrupFlavors = [
      { name: "VANILLA", color: "#d6ad62" },
      { name: "CARAMEL", color: "#98532d" },
      { name: "HAZELNUT", color: "#70442d" },
    ];
    syrupFlavors.forEach((flavor, index) => {
      const x = 3.02 + index * 0.18;
      addCylinder("awallsyirup-bottle", x, 1.19, 2.78, 0.065, 0.075, 0.19, mat(flavor.color));
      addCylinder("awallsyirup-bottle-neck", x, 1.305, 2.78, 0.035, 0.04, 0.045, mat(flavor.color));
      addCylinder("awallsyirup-cap", x, 1.345, -0.56, 0.039, 0.039, 0.035, darkMat);

      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = 512;
      labelCanvas.height = 256;
      const labelContext = labelCanvas.getContext("2d");
      if (labelContext) {
        labelContext.fillStyle = "#f4f0e7";
        labelContext.fillRect(0, 0, 512, 256);
        labelContext.fillStyle = "#171717";
        labelContext.textAlign = "center";
        labelContext.font = "bold 48px Arial";
        labelContext.fillText("AWALLSYIRUP", 256, 105);
        labelContext.font = "bold 34px Arial";
        labelContext.fillText(flavor.name, 256, 170);
        labelContext.fillRect(95, 190, 322, 5);
      }
      const labelTexture = new THREE.CanvasTexture(labelCanvas);
      labelTexture.colorSpace = THREE.SRGBColorSpace;
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.12, 0.075),
        new THREE.MeshBasicMaterial({ map: labelTexture })
      );
      label.name = "awallsyirup-label";
      label.position.set(x, 1.19, -0.482);
      label.castShadow = false;
      scene.add(label);
    });

    // Customer-facing takeaway service details: lids, sleeves and drink tray.
    const takeawayCupMat = mat("#f1efe7", .62);
    for (let i = 0; i < 2; i++) {
      const x = 2.25 + i * .42;
      addCylinder("takeaway-cup-body", x, 1.16, 2.72, .105, .082, .25, takeawayCupMat, "table");
      addCylinder("takeaway-cup-rim", x, 1.29, 2.72, .106, .106, .025, mat("#d8d8d0"), "table");
      addCylinder("takeaway-cup-lid", x, 1.315, 2.72, .11, .11, .035, darkMat, "table");
      addCylinder("takeaway-cup-lid-mouth", x, 1.338, 2.72, .035, .035, .012, mat("#d9ddd7"), "table");
      addRounded("takeaway-cup-sleeve", x, 1.13, 2.72, .18, .085, .18, .012, mat("#c5b69d"), "table");
      addRounded("takeaway-cup-sleeve-band", x, 1.13, 2.625, .13, .012, .008, .004, mat("#7c7568"), "table");
    }
    // Serving tray with anti-slip surface, raised rim and two ready-to-serve drinks.
    addRounded("serving-tray-base", 3.08, 1.045, 1.95, .78, .045, .52, .055, darkMat, "table");
    addRounded("serving-tray-inner", 3.08, 1.072, 1.95, .66, .012, .4, .035, mat("#555e58"), "table");
    for (const x of [2.7, 3.46]) addRounded("serving-tray-side-rim", x, 1.085, 1.95, .035, .065, .52, .015, metalMat, "table");
    for (const z of [1.69, 2.21]) addRounded("serving-tray-end-rim", 3.08, 1.085, z, .78, .065, .035, .015, metalMat, "table");
    addCylinder("served-iced-cup", 2.92, 1.22, 1.92, .095, .075, .25, mat("#d8e0d9", .2), "table");
    addCylinder("served-cup-lid", 2.92, 1.35, 1.92, .098, .098, .025, metalMat, "table");
    addCylinder("served-cup-straw", 2.92, 1.52, 1.92, .009, .009, .32, mat("#e9e5d9"), "table");
    addCylinder("served-hot-cup", 3.24, 1.2, 1.92, .085, .07, .21, takeawayCupMat, "table");
    addCylinder("served-hot-cup-lid", 3.24, 1.315, 1.92, .09, .09, .025, darkMat, "table");
    // Stirrer jar and individual paper-wrapped stirrers.
    addCylinder("stirrer-holder", 3.62, 1.14, 2.48, .075, .075, .19, mat("#d8d2c5"), "table");
    for (let i = 0; i < 6; i++) {
      const stirrer = addCylinder("wooden-stirrer", 3.58 + (i % 3) * .035, 1.29, 2.46 + Math.floor(i / 3) * .035, .006, .006, .25, mat("#b48a5a"), "table");
      stirrer.rotation.z = (i - 2.5) * .035;
    }
    // Condiment organizer with toothpicks and small sugar sachets.
    addRounded("condiment-organizer", 2.18, 1.13, 2.15, .28, .16, .22, .025, darkMat, "table");
    for (let i = 0; i < 4; i++) {
      addRounded("sugar-sachet", 2.08 + i * .065, 1.225, 2.1, .045, .13, .012, .006, mat("#eee9dc"), "table");
    }
    addCylinder("toothpick-cup", 2.18, 1.25, 2.25, .045, .045, .13, mat("#b7a17d"), "table");
    for (let i = 0; i < 5; i++) addCylinder("toothpick", 2.15 + i * .012, 1.36, 2.25, .003, .003, .16, mat("#d5b27e"), "table");
    // Small coasters and a subtle menu tent on the customer table.
    addCylinder("drink-coaster", 3.72, 1.025, 2.0, .13, .13, .018, mat("#a99b83"), "table");
    addRounded("table-menu-base", 3.72, 1.13, 2.82, .24, .025, .18, .015, darkMat, "table");
    addRounded("table-menu-card", 3.72, 1.25, 2.82, .22, .22, .018, .012, mat("#eeeae0"), "table");
    addRounded("menu-card-accent", 3.72, 1.27, 2.805, .14, .012, .008, .004, mat("#8a9a8c"), "table");

    //
    // Decorative plant.
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.42, 16), mat("#b9a58d"));
    pot.position.set(-4.7, 0.2, -4.7);
    scene.add(pot);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), mat("#607b5c"));
    leaves.position.set(-4.7, 1.0, -4.7);
    leaves.scale.set(0.8, 1.2, 0.8);
    leaves.userData.target = "plant";
    scene.add(leaves);

    // Purchased interior pieces are spawned in the shop when bought and restored from save data.
    const decorationGroups = new Map<string, THREE.Group>();
    const spawnDecoration = (key: string) => {
      if (decorationGroups.has(key)) return;
      const group = new THREE.Group();
      const addPart = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); };
      const wood = mat("#76543a"), dark = mat("#292d29"), cream = mat("#d9cbb4"), green = mat("#607b5c"), metal = mat("#aeb5b1", .32, .65);
      if (key === "sofa") { addPart(new THREE.BoxGeometry(2.15,.55,.82), cream, -2.7,.48,2.35); addPart(new THREE.BoxGeometry(2.15,.72,.22), dark,-2.7,1.08,2.68); for (const x of [-3.62,-1.78]) addPart(new THREE.BoxGeometry(.18,.48,.9), dark,x,.76,2.35); }
      if (key === "round-table") { addPart(new THREE.CylinderGeometry(.58,.58,.12,24), wood, -3.5,.92,-.1); addPart(new THREE.CylinderGeometry(.1,.16,.85,16), dark,-3.5,.45,-.1); for (const x of [-4.2,-2.8]) { addPart(new THREE.BoxGeometry(.58,.12,.58), cream,x,.48,-.1); addPart(new THREE.BoxGeometry(.58,.62,.1), dark,x,.82,.13); } }
      if (key === "floor-lamp") { addPart(new THREE.CylinderGeometry(.25,.28,.08,20), dark,4.55,.05,2.6); addPart(new THREE.CylinderGeometry(.035,.045,2.5,12), metal,4.55,1.28,2.6); addPart(new THREE.ConeGeometry(.36,.42,20), cream,4.55,2.65,2.6); }
      if (key === "wall-art") { addPart(new THREE.BoxGeometry(1.65,1.08,.09), dark,-2.7,2.65,-5.68); addPart(new THREE.BoxGeometry(1.48,.91,.035), cream,-2.7,2.65,-5.61); addPart(new THREE.BoxGeometry(.62,.08,.02), wood,-2.7,2.65,-5.58); }
      if (key === "plant") { addPart(new THREE.CylinderGeometry(.25,.2,.42,16), cream,4.6,.22,4.1); addPart(new THREE.SphereGeometry(.55,12,10), green,4.6,.92,4.1); }
      if (key === "rug") { addPart(new THREE.BoxGeometry(2.8,.035,1.8), cream,0,.02,2.7); addPart(new THREE.BoxGeometry(2.55,.012,1.55), wood,0,.045,2.7); }
      if (key === "wall-shelf") { addPart(new THREE.BoxGeometry(2.1,.12,.42), wood,3.25,2.55,-5.55); for (const x of [2.35,4.15]) addPart(new THREE.BoxGeometry(.1,.38,.32), dark,x,2.32,-5.55); for (let i=0;i<3;i++) addPart(new THREE.CylinderGeometry(.12,.12,.32,14), cream,2.65+i*.55,2.78,-5.55); }
      scene.add(group); decorationGroups.set(key, group);
    };
    const handleBuyDecoration = (event: Event) => spawnDecoration((event as CustomEvent<string>).detail);
    const handleRestoreDecorations = (event: Event) => ((event as CustomEvent<string[]>).detail ?? []).forEach(spawnDecoration);
    window.addEventListener("barista-buy-decoration", handleBuyDecoration);
    window.addEventListener("barista-restore-decorations", handleRestoreDecorations);
    // Ceiling lights.
    for (const x of [-3, 0, 3]) {
      const lamp = new THREE.PointLight("#fff0d5", 16, 8, 2);
      lamp.position.set(x, 3.85, -1.5);
      scene.add(lamp);
      addBox("lamp", x, 3.95, -1.5, 0.55, 0.08, 0.55, mat("#f2dfb8", 0.4));
    }

    // Small animated feedback props for hands-on coffee workflow.
    const grinderRotor = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.045, 20), mat("#d6d8d4", 0.25, 0.7));
    grinderRotor.position.set(0, 1.57, -1.69);
    grinderRotor.visible = false;
    scene.add(grinderRotor);
    const machineFlow = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.28, 12), new THREE.MeshStandardMaterial({ color: "#8b5b32", roughness: 0.35 }));
    machineFlow.position.set(-2.0, 1.19, -1.48);
    machineFlow.visible = false;
    scene.add(machineFlow);
    const espressoFlowMaterial = machineFlow.material as THREE.MeshStandardMaterial;
    const milkPourStream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.025, 0.34, 10),
      new THREE.MeshBasicMaterial({ color: "#e8d7b6", transparent: true, opacity: 0.78 })
    );
    milkPourStream.position.set(-0.38, 1.37, -1.42);
    milkPourStream.visible = false;
    scene.add(milkPourStream);
    const finishRings = new THREE.Group();
    for (let ringIndex = 0; ringIndex < 3; ringIndex++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22 + ringIndex * 0.07, 0.008, 6, 28),
        new THREE.MeshBasicMaterial({ color: "#ead8b8", transparent: true, opacity: 0.55 })
      );
      ring.rotation.x = Math.PI / 2;
      finishRings.add(ring);
    }
    finishRings.position.set(-0.2, 1.42, -1.42);
    finishRings.visible = false;
    scene.add(finishRings);
    const tamperTool = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.19, 16), metalMat);
    tamperTool.position.set(-0.72, 1.38, -1.7);
    tamperTool.visible = false;
    scene.add(tamperTool);
    const milkPitcher = new THREE.Group();
    const pitcherBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.14, 0.25, 20, 1, true), metalMat);
    pitcherBody.position.y = 0.13; milkPitcher.add(pitcherBody);
    const pitcherBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 20), metalMat);
    pitcherBase.position.y = 0.015; milkPitcher.add(pitcherBase);
    const pitcherHandle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 16, Math.PI * 1.65), metalMat);
    pitcherHandle.position.set(0.13, 0.14, 0); pitcherHandle.rotation.z = -Math.PI / 2; milkPitcher.add(pitcherHandle);
    milkPitcher.position.set(-0.65, 1.2, -1.42);
    milkPitcher.visible = false;
    scene.add(milkPitcher);
    const steamVapor = new THREE.Group();
    for (let puff = 0; puff < 4; puff++) {
      const vapor = new THREE.Mesh(
        new THREE.SphereGeometry(0.035 + puff * 0.004, 10, 8),
        new THREE.MeshBasicMaterial({ color: "#e7eee8", transparent: true, opacity: 0.28 })
      );
      vapor.position.set((puff - 1.5) * 0.045, 0.24 + (puff % 2) * 0.035, 0);
      steamVapor.add(vapor);
    }
    steamVapor.position.set(-0.65, 1.39, -1.42);
    steamVapor.visible = false;
    scene.add(steamVapor);
    // Small serving cup and foam artwork used for the latte-art finishing beat.
    const latteArt = new THREE.Group();
    const artCup = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.2, 28, 1, true), new THREE.MeshStandardMaterial({ color: "#f1eee7", roughness: 0.32 }));
    artCup.position.y = 0.1;
    latteArt.add(artCup);
    const artFoam = new THREE.Mesh(new THREE.CircleGeometry(0.176, 32), new THREE.MeshStandardMaterial({ color: "#ead8b8", roughness: 0.8 }));
    artFoam.rotation.x = -Math.PI / 2;
    artFoam.position.y = 0.205;
    latteArt.add(artFoam);
    const artInk = new THREE.MeshStandardMaterial({ color: "#a66b43", roughness: 0.65 });
    const makeArtStroke = (points: THREE.Vector3[], radius = 0.009) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const stroke = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 7, false), artInk);
      latteArt.add(stroke);
    };
    // Heart, tulip and rosetta-inspired patterns are arranged as selectable variants.
    const artVariants: THREE.Group[] = [];
    const heartArt = new THREE.Group();
    const heartCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, 0.218, 0.015), new THREE.Vector3(-0.12, 0.218, -0.045),
      new THREE.Vector3(-0.09, 0.218, -0.105), new THREE.Vector3(0, 0.218, -0.145),
      new THREE.Vector3(0.09, 0.218, -0.105), new THREE.Vector3(0.12, 0.218, -0.045),
      new THREE.Vector3(0.075, 0.218, 0.015)
    ]);
    heartArt.add(new THREE.Mesh(new THREE.TubeGeometry(heartCurve, 32, 0.012, 8, false), artInk));
    const heartTail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,0.218,-0.14),new THREE.Vector3(0,0.218,-0.04),new THREE.Vector3(0,0.218,0.11)]),20,0.008,7,false),artInk);
    heartArt.add(heartTail);
    const tulipArt = new THREE.Group();
    for (let petal = 0; petal < 3; petal++) {
      const z = -0.11 + petal * 0.065;
      const x = (petal - 1) * 0.055;
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0,0.218,0.12),new THREE.Vector3(x*0.5,0.218,z+0.04),new THREE.Vector3(x,0.218,z),new THREE.Vector3(x*0.65,0.218,z-0.035)]);
      tulipArt.add(new THREE.Mesh(new THREE.TubeGeometry(curve,16,0.01,7,false),artInk));
    }
    const rosettaArt = new THREE.Group();
    for (let leaf = 0; leaf < 5; leaf++) {
      const z = -0.12 + leaf * 0.055;
      const side = leaf % 2 ? 1 : -1;
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0,0.218,0.13),new THREE.Vector3(side*0.075,0.218,z+0.025),new THREE.Vector3(side*0.12,0.218,z),new THREE.Vector3(0,0.218,z-0.025)]);
      rosettaArt.add(new THREE.Mesh(new THREE.TubeGeometry(curve,16,0.009,7,false),artInk));
    }
    artVariants.push(heartArt,tulipArt,rosettaArt);
    artVariants.forEach((pattern, index) => { pattern.visible = index === 0; latteArt.add(pattern); });
    const selectArtPattern = (event: Event) => {
      const pattern = (event as CustomEvent<"heart" | "tulip" | "rosetta">).detail;
      const index = pattern === "heart" ? 0 : pattern === "tulip" ? 1 : 2;
      artVariants.forEach((variant, variantIndex) => { variant.visible = variantIndex === index; });
    };
    window.addEventListener("barista-latte-art-pattern", selectArtPattern);
    latteArt.position.set(-0.2, 1.19, -1.42);
    latteArt.visible = false;
    scene.add(latteArt);
    let toastLeftRef: THREE.Mesh | null = null;
    let toastRightRef: THREE.Mesh | null = null;
    let toasterLeverRef: THREE.Mesh | null = null;
    toastLeftRef = toastSliceLeft; toastRightRef = toastSliceRight; toasterLeverRef = toasterLever;
    let stationAnimation = "";
    let stationAnimationLeft = 0;
    let stationAnimationDuration = 1.8;
    let playerWalkPhase = 0;
    let footstepSoundCooldown = 0;
    let ambienceSoundCooldown = 0;
    let playerActionPulse = 0;
    const buttonRestY = brewButtons.map(button => button.position.y);
    const handleRestX = portafilterHandles.map(handle => handle.rotation.x);
    const handleRestY = portafilterHandles.map(handle => handle.position.y);
    const pitcherRestRotation = milkPitcher.rotation.z;
    const handleStationAnimation = (event: Event) => {
      stationAnimation = (event as CustomEvent<string>).detail;
      window.dispatchEvent(new CustomEvent("barista-sound", { detail: stationAnimation === "grinder" ? "grinder" : stationAnimation === "espresso" ? "espresso" : stationAnimation === "fry" ? "fry" : stationAnimation === "boil" ? "boil" : stationAnimation === "steam" ? "steam" : stationAnimation === "toast" ? "toast" : "tap" }));
      stationAnimationDuration = stationAnimation === "fry" || stationAnimation === "boil" || stationAnimation === "toast" ? 4.2 : stationAnimation === "steam" ? 3.2 : 1.8;
      stationAnimationLeft = stationAnimationDuration;
      playerActionPulse = 1;
      grinderRotor.visible = stationAnimation === "grinder";
      fryerBasket.visible = stationAnimation === "fry";
      if (stoveFlameRef) stoveFlameRef.visible = stationAnimation === "boil";
      if (cookingPotRef) cookingPotRef.visible = stationAnimation === "boil";
      if (potWaterRef) potWaterRef.visible = stationAnimation === "boil";
      if (toastLeftRef) toastLeftRef.visible = stationAnimation === "toast";
      if (toastRightRef) toastRightRef.visible = stationAnimation === "toast";
      machineFlow.visible = stationAnimation === "espresso";
      milkPourStream.visible = stationAnimation.startsWith("latte-pour-");
      finishRings.visible = stationAnimation === "latte-art";
      tamperTool.visible = stationAnimation === "tamping";
      milkPitcher.visible = stationAnimation === "finish" || stationAnimation === "steam" || stationAnimation.startsWith("latte-pour-");
      steamVapor.visible = stationAnimation === "steam";
      latteArt.visible = stationAnimation === "latte-art";
      brewButtons.forEach((button,index) => button.position.y = buttonRestY[index]);
      portafilterHandles.forEach((handle,index) => { handle.rotation.x = handleRestX[index]; handle.position.y = handleRestY[index]; });
    };
    window.addEventListener("barista-station-animation", handleStationAnimation);

    const customerSystem = createCustomerSystem(scene);
    const cityActivitySystem = createCityActivitySystem(scene);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const clickable: THREE.Object3D[] = [];
    scene.traverse((o) => { if (o instanceof THREE.Mesh && o.userData.target) clickable.push(o); });
    // Static obstacle bounds prevent the first-person player from walking through equipment and furniture.
    const solidTargets = new Set(["table", "espresso", "fryer", "stove", "toaster", "counter", "sink", "shelf", "plant"]);
    const collisionBoxes: THREE.Box3[] = [];
    scene.updateMatrixWorld(true);
    for (const object of clickable) {
      if (!solidTargets.has(String(object.userData.target))) continue;
      const bounds = new THREE.Box3().setFromObject(object);
      if (bounds.isEmpty() || bounds.max.y < 0.22 || bounds.min.y > 1.75) continue;
      bounds.min.x -= 0.24; bounds.max.x += 0.24;
      bounds.min.z -= 0.24; bounds.max.z += 0.24;
      collisionBoxes.push(bounds);
    }
    const collidesWithFurniture = (x: number, z: number) => collisionBoxes.some(bounds =>
      x >= bounds.min.x && x <= bounds.max.x && z >= bounds.min.z && z <= bounds.max.z
    );

    // A soft floor marker makes the currently reachable object clear without adding UI clutter.
    const interactionMarker = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.025, 6, 28),
      new THREE.MeshBasicMaterial({ color: "#e8c58c", transparent: true, opacity: 0.72, depthWrite: false })
    );
    interactionMarker.rotation.x = -Math.PI / 2;
    interactionMarker.position.y = 0.035;
    interactionMarker.visible = false;
    scene.add(interactionMarker);
    let hoveredTarget: THREE.Object3D | null = null;
    let interactionMarkerBaseScale = 1;
    const updateInteractionMarker = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(clickable, false)[0]?.object ?? null;
      hoveredTarget = hit;
      interactionMarker.visible = !!hit;
      if (hit) {
        const bounds = new THREE.Box3().setFromObject(hit);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        interactionMarker.position.set(center.x, 0.035, center.z);
        const radius = THREE.MathUtils.clamp(Math.max(size.x, size.z) * 0.62, 0.28, 1.15);
        interactionMarkerBaseScale = radius / 0.42;
        interactionMarker.scale.setScalar(interactionMarkerBaseScale);
      }
    };
    const onPointerMove = (event: PointerEvent) => updateInteractionMarker(event.clientX, event.clientY);
    renderer.domElement.addEventListener("pointermove", onPointerMove);

    let yaw = 0;
    let pitch = 0;
    let forward = 0;
    let side = 0;
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      keys.add(e.key.toLowerCase());
      if (["w", "a", "s", "d", " "].includes(e.key.toLowerCase())) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === renderer.domElement || freeLookRef.current) {
        yaw -= e.movementX * 0.002 * cameraSensitivityRef.current;
        pitch -= e.movementY * 0.002 * cameraSensitivityRef.current * (invertCameraRef.current ? -1 : 1);
        pitch = THREE.MathUtils.clamp(pitch, -1.15, 1.15);
      }
    };
    window.addEventListener("mousemove", onMouseMove);

    const onCanvasClick = (e: MouseEvent) => {
      if (freeLookRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([...clickable, ...customerSystem.getPickables()], false);
      const hit = hits[0]?.object;
      const customerId = hit?.userData.customerId as number | undefined;
      if (customerId !== undefined) {
        const customer = customerSystem.getCustomerInfo(customerId);
        if (customer) window.dispatchEvent(new CustomEvent("barista-customer", { detail: customer }));
        return;
      }
      const target = hit?.userData.target as string | undefined;
      if (target && targetInfo[target]) {
        window.dispatchEvent(new CustomEvent("barista-target", { detail: targetInfo[target] }));
      }
    };
    renderer.domElement.addEventListener("click", onCanvasClick);
    renderer.domElement.addEventListener("pointerleave", () => { hoveredTarget = null; interactionMarker.visible = false; });

    let lookTouchId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      // Track a dedicated right-side finger; left joystick touches never steal camera control.
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.clientX >= rect.left + rect.width * 0.42 && lookTouchId === null) {
          lookTouchId = touch.identifier;
          lastX = touch.clientX;
          lastY = touch.clientY;
        }
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (lookTouchId === null) return;
      let lookTouch: Touch | null = null;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === lookTouchId) { lookTouch = e.touches[i]; break; }
      }
      if (!lookTouch) return;
      const x = lookTouch.clientX;
      const y = lookTouch.clientY;
      yaw -= (x - lastX) * 0.004 * cameraSensitivityRef.current;
      pitch -= (y - lastY) * 0.004 * cameraSensitivityRef.current * (invertCameraRef.current ? -1 : 1);
      pitch = THREE.MathUtils.clamp(pitch, -1.15, 1.15);
      lastX = x; lastY = y;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (lookTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === lookTouchId) { lookTouchId = null; break; }
      }
    };
    renderer.domElement.addEventListener("touchstart", onTouchStart, { passive: true });
    renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: true });
    renderer.domElement.addEventListener("touchend", onTouchEnd, { passive: true });
    renderer.domElement.addEventListener("touchcancel", onTouchEnd, { passive: true });

    let frame = 0;
    let previousTime = 0;
    const animate = (time = 0) => {
      frame = requestAnimationFrame(animate);
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      customerSystem.update(delta);
      cityActivitySystem.update(delta, time);
      if (waypointMarker.visible) {
        waypointOrb.position.y = 3.25 + Math.sin(time * .004) * .22;
        waypointRing.rotation.z += delta * .8;
      }
      if (interactionMarker.visible) {
        interactionMarker.rotation.z += delta * 0.45;
        const markerPulse = 1 + Math.sin(time * 0.004) * 0.045;
        interactionMarker.scale.setScalar(interactionMarkerBaseScale * markerPulse);
        (interactionMarker.material as THREE.MeshBasicMaterial).opacity = 0.58 + (Math.sin(time * 0.004) + 1) * 0.1;
      }
      if (frame % 12 === 0) window.dispatchEvent(new CustomEvent("barista-player-position", { detail: { x: camera.position.x, z: camera.position.z } }));
      ambienceSoundCooldown = Math.max(0, ambienceSoundCooldown - delta);
      if (rainyWeather && ambienceSoundCooldown <= 0) {
        window.dispatchEvent(new CustomEvent("barista-sound", { detail: "rain" }));
        ambienceSoundCooldown = 1.35;
      }
      trafficVehicles.forEach(vehicle => {
        const previousX = vehicle.group.position.x;
        vehicle.group.position.x += vehicle.speed * delta;
        const crossedEdge = vehicle.speed > 0
          ? vehicle.group.position.x > vehicle.origin + vehicle.range
          : vehicle.group.position.x < vehicle.origin - vehicle.range;
        if (crossedEdge) {
          vehicle.group.position.x = vehicle.speed > 0 ? vehicle.origin - vehicle.range : vehicle.origin + vehicle.range;
          if (Math.abs(camera.position.z - vehicle.group.position.z) < 15 && Math.abs(camera.position.x - previousX) < 28) {
            window.dispatchEvent(new CustomEvent("barista-sound", { detail: "traffic" }));
          }
        }
        vehicle.wheels.forEach(wheel => { wheel.rotation.x += vehicle.speed * delta / 0.27; });
        const hour = currentGameMinute / 60;
        const nightDriving = hour < 6 || hour >= 18;
        const lowLight = nightDriving || (hour >= 6 && hour < 8) || (hour >= 16 && hour < 18);
        vehicle.headlights.forEach(material => { material.emissiveIntensity = nightDriving ? 1.7 : lowLight ? .65 : .12; });
        vehicle.taillights.forEach(material => { material.emissiveIntensity = nightDriving ? .85 : .28; });
      });
      if (rainyWeather) {
        const positions = rainGeometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < 360; i++) {
          const y = positions.getY(i * 2);
          const nextY = y - delta * 13;
          if (nextY < 0) {
            const x = (Math.random() - 0.5) * 52;
            const z = 17 + (Math.random() - 0.5) * 38;
            positions.setXYZ(i * 2, x, 8 + Math.random() * 2, z);
            positions.setXYZ(i * 2 + 1, x - 0.08, 7.58 + Math.random() * 2, z);
          } else {
            positions.setY(i * 2, nextY);
            positions.setY(i * 2 + 1, nextY - 0.42);
          }
        }
        positions.needsUpdate = true;
      }
      if (stationAnimationLeft > 0) {
        stationAnimationLeft -= delta;
        playerActionPulse = Math.max(0, stationAnimationLeft / stationAnimationDuration);
        if (stationAnimation === "grinder") grinderRotor.rotation.y += delta * 32;
        const actionProgress = 1 - stationAnimationLeft / stationAnimationDuration;
        const actionTap = Math.sin(Math.min(1, actionProgress * 2) * Math.PI);
        if (stationAnimation === "espresso") {
          brewButtons.forEach((button,index) => { button.position.y = buttonRestY[index] - actionTap * 0.025; });
          portafilterHandles.forEach((handle,index) => { handle.rotation.x = actionTap * 0.12; handle.position.y = handleRestY[index] + actionTap * 0.025; });
          machineFlow.scale.y = 0.82 + Math.sin(actionProgress * Math.PI * 10) * 0.16;
          machineFlow.material = espressoFlowMaterial;
          espressoFlowMaterial.opacity = 0.78 + Math.sin(actionProgress * Math.PI * 8) * 0.12;
          espressoFlowMaterial.transparent = true;
        }
        if (stationAnimation === "tamping") {
          tamperTool.position.y = 1.38 + Math.abs(Math.sin(actionProgress * Math.PI * 4)) * 0.12;
          tamperTool.rotation.y = Math.sin(actionProgress * Math.PI * 2) * 0.08;
        }
        if (stationAnimation === "finish") {
          milkPitcher.rotation.z = pitcherRestRotation + Math.sin(actionProgress * Math.PI * 2) * 0.32;
          milkPitcher.position.y = 1.2 + Math.sin(actionProgress * Math.PI) * 0.035;
        }
        if (stationAnimation === "steam") {
          milkPitcher.rotation.z = pitcherRestRotation + Math.sin(actionProgress * Math.PI * 4) * 0.055;
          milkPitcher.position.y = 1.2 + Math.sin(actionProgress * Math.PI * 6) * 0.012;
          steamVapor.scale.setScalar(0.75 + Math.abs(Math.sin(actionProgress * Math.PI * 5)) * 0.45);
          steamVapor.children.forEach((puff, index) => {
            puff.position.y = 0.2 + ((actionProgress * 0.7 + index * 0.19) % 1) * 0.2;
            puff.position.x = (index - 1.5) * 0.045 + Math.sin(actionProgress * 9 + index) * 0.018;
            const material = (puff as THREE.Mesh).material as THREE.MeshBasicMaterial;
            material.opacity = 0.12 + (1 - ((actionProgress * 0.7 + index * 0.19) % 1)) * 0.24;
          });
        }
        if (stationAnimation.startsWith("latte-pour-")) {
          const direction = stationAnimation.replace("latte-pour-", "");
          const shift = direction === "KIRI" ? -0.13 : direction === "KANAN" ? 0.13 : 0;
          const lift = direction === "ATAS" ? 0.09 : direction === "BAWAH" ? -0.025 : 0;
          milkPitcher.position.x = -0.65 + shift * Math.sin(actionProgress * Math.PI);
          milkPitcher.position.y = 1.2 + lift * Math.sin(actionProgress * Math.PI);
          milkPitcher.rotation.z = pitcherRestRotation - 0.38 * Math.sin(actionProgress * Math.PI);
          milkPourStream.position.x = -0.38 + shift * 0.55;
          milkPourStream.position.y = 1.36 + lift * 0.45;
          milkPourStream.scale.y = 0.72 + Math.sin(actionProgress * Math.PI) * 0.42;
          milkPourStream.rotation.z = shift * 0.45;
          (milkPourStream.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(actionProgress * Math.PI) * 0.5;
        }
        if (stationAnimation === "fry") {
          fryerBasket.position.y = 1.62 + Math.abs(Math.sin(actionProgress * Math.PI * 3)) * 0.16;
          fryerBasket.rotation.x = Math.sin(actionProgress * Math.PI * 3) * 0.035;
        }
        if (stationAnimation === "toast" && toastLeftRef && toastRightRef && toasterLeverRef) {
          toasterLeverRef.position.y = 1.48 - Math.sin(actionProgress * Math.PI) * 0.12;
          const toastLift = Math.max(0, (actionProgress - 0.78) / 0.22) * 0.18;
          toastLeftRef.position.y = 1.98 + toastLift;
          toastRightRef.position.y = 1.98 + toastLift;
        }
        if (stationAnimation === "boil" && potWaterRef) {
          potWaterRef.position.y = 1.91 + Math.sin(actionProgress * Math.PI * 12) * 0.018;
          potWaterRef.scale.setScalar(1 + Math.sin(actionProgress * Math.PI * 16) * 0.025);
        }
        if (stationAnimation === "latte-art") {
          latteArt.scale.setScalar(0.82 + Math.min(1, actionProgress * 2) * 0.18);
          latteArt.rotation.y = Math.sin(actionProgress * Math.PI) * 0.08;
          finishRings.children.forEach((ring, index) => {
            const pulse = (actionProgress * 1.5 + index * 0.22) % 1;
            ring.scale.setScalar(0.65 + pulse * 0.8);
            ((ring as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.48;
          });
        }
        if (stationAnimationLeft <= 0) {
          grinderRotor.visible = false; machineFlow.visible = false; milkPourStream.visible = false; finishRings.visible = false; tamperTool.visible = false; milkPitcher.visible = false; steamVapor.visible = false; latteArt.visible = false; fryerBasket.visible = false;
          machineFlow.scale.y = 1; espressoFlowMaterial.opacity = 1;
          milkPourStream.scale.y = 1; milkPourStream.position.set(-0.38, 1.37, -1.42); milkPourStream.rotation.set(0, 0, 0);
          finishRings.children.forEach(ring => { ring.scale.setScalar(1); ((ring as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.55; });
          if (toastLeftRef) toastLeftRef.visible = false; if (toastRightRef) toastRightRef.visible = false; if (toasterLeverRef) toasterLeverRef.position.y = 1.48;
          if (stoveFlameRef) stoveFlameRef.visible = false; if (cookingPotRef) cookingPotRef.visible = false; if (potWaterRef) potWaterRef.visible = false;
          latteArt.scale.setScalar(1); latteArt.rotation.y = 0;
          fryerBasket.position.y = 1.68; fryerBasket.rotation.x = 0;
          if (potWaterRef) { potWaterRef.position.y = 1.91; potWaterRef.scale.setScalar(1); }
          tamperTool.position.y = 1.38; tamperTool.rotation.y = 0;
          milkPitcher.rotation.z = pitcherRestRotation; milkPitcher.position.set(-0.65, 1.2, -1.42);
          brewButtons.forEach((button,index) => button.position.y = buttonRestY[index]);
          portafilterHandles.forEach((handle,index) => { handle.rotation.x = handleRestX[index]; handle.position.y = handleRestY[index]; });
          stationAnimation = "";
        }
      }
      const j = joystickRef.current;
      forward = (keys.has("w") ? 1 : 0) - (keys.has("s") ? 1 : 0) - j.y;
      side = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0) + j.x;
      const direction = new THREE.Vector3(side, 0, -forward);
      if (direction.lengthSq() > 0.001) {
        playerWalkPhase += delta * 9;
        direction.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        const step = direction.clone().multiplyScalar(0.075 * moveSpeedRef.current);
        const previousX = camera.position.x;
        const previousZ = camera.position.z;
        const nextX = previousX + step.x;
        const nextZ = previousZ + step.z;
        // Resolve X and Z separately so the player can slide along furniture instead of getting stuck.
        const candidateX = THREE.MathUtils.clamp(nextX, -25, 25);
        const candidateZ = THREE.MathUtils.clamp(nextZ, -5.2, 31);
        if (!collidesWithFurniture(candidateX, previousZ)) camera.position.x = candidateX;
        if (!collidesWithFurniture(camera.position.x, candidateZ)) camera.position.z = candidateZ;
        // Keep the player inside the shop footprint until they pass through the front entrance.
        if (camera.position.z <= 5.55) {
          camera.position.x = THREE.MathUtils.clamp(camera.position.x, -5.2, 5.2);
          camera.position.z = THREE.MathUtils.clamp(camera.position.z, -5.2, 5.55);
        } else {
          camera.position.x = THREE.MathUtils.clamp(camera.position.x, -25, 25);
          camera.position.z = THREE.MathUtils.clamp(camera.position.z, 5.56, 31);
        }
      }
      const moving = direction.lengthSq() > 0.001;
      footstepSoundCooldown = Math.max(0, footstepSoundCooldown - delta);
      if (moving && footstepSoundCooldown <= 0) {
        window.dispatchEvent(new CustomEvent("barista-sound", { detail: "footstep" }));
        footstepSoundCooldown = 0.42 / Math.max(0.7, moveSpeedRef.current);
      }
      const walkSway = moving ? Math.sin(playerWalkPhase) : 0;
      const stepBounce = moving ? Math.abs(Math.sin(playerWalkPhase * 2)) : 0;
      // Gentle first-person body motion keeps movement readable without making the camera uncomfortable.
      playerView.position.y = moving ? stepBounce * 0.018 : 0;
      playerView.position.x = moving ? Math.sin(playerWalkPhase) * 0.012 : 0;
      arms.forEach((arm, index) => {
        const sideSign = index === 0 ? -1 : 1;
        const actionProgress = playerActionPulse > 0 ? Math.sin((1 - playerActionPulse) * Math.PI) : 0;
        const dominantReach = index === 1 ? 1 : 0.62;
        const workMotion = actionProgress * dominantReach;
        const idleSway = Math.sin(time * 0.0018 + index * 0.8) * 0.012;
        arm.rotation.x = walkSway * 0.12 + idleSway + workMotion * 0.72;
        arm.rotation.z = sideSign * (-0.48 + walkSway * 0.08 - workMotion * 0.12);
        arm.rotation.y = sideSign * (moving ? walkSway * 0.045 : 0) + workMotion * (stationAnimation === "latte-art" ? 0.1 : 0.035);
        hands[index].rotation.x = workMotion * 0.45 + walkSway * 0.035;
        hands[index].rotation.z = sideSign * workMotion * 0.08;
      });
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
      camera.rotation.z = moving ? Math.sin(playerWalkPhase) * 0.006 : 0;
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const handleTarget = (e: Event) => {
      setActiveCustomer(null);
      setSelected((e as CustomEvent<Target>).detail);
      window.dispatchEvent(new CustomEvent("barista-sound", { detail: (e as CustomEvent<Target>).detail.id === "door" ? "door" : "tap" }));
    };
    const handleCustomer = (e: Event) => {
      setSelected(null);
      setActiveCustomer((e as CustomEvent<CustomerInfo>).detail);
    };
    const handleAcceptOrder = (e: Event) => customerSystem.acceptOrder((e as CustomEvent<number>).detail);
    const handleServeOrder = (e: Event) => customerSystem.serveOrder((e as CustomEvent<number>).detail);
    const handleCancelOrder = (e: Event) => customerSystem.cancelOrder((e as CustomEvent<number>).detail);
    const handleShopStatus = (e: Event) => customerSystem.setOpen((e as CustomEvent<boolean>).detail);
    const handlePromoBoost = (e: Event) => customerSystem.setSpawnMultiplier((e as CustomEvent<number>).detail);
    const handleReputationBoost = (e: Event) => customerSystem.setReputationMultiplier((e as CustomEvent<number>).detail);
    const handleCityEventBoost = (e: Event) => customerSystem.setCityEventMultiplier((e as CustomEvent<number>).detail);
    const handleLoyaltyUpdate = (e: Event) => customerSystem.rememberCustomer((e as CustomEvent<string>).detail);
    Object.keys(loadedSave?.loyaltyVisits ?? {}).forEach(name => customerSystem.rememberCustomer(name));
    const handlePlayerPosition = (event: Event) => setPlayerPosition((event as CustomEvent<{ x: number; z: number }>).detail);
    window.addEventListener("barista-player-position", handlePlayerPosition);
    window.addEventListener("barista-target", handleTarget);
    window.addEventListener("barista-customer", handleCustomer);
    window.addEventListener("barista-accept-order", handleAcceptOrder);
    window.addEventListener("barista-serve-order", handleServeOrder);
    window.addEventListener("barista-cancel-order", handleCancelOrder);
    window.addEventListener("barista-shop-status", handleShopStatus);
    window.addEventListener("barista-promo-boost", handlePromoBoost);
    window.addEventListener("barista-reputation-boost", handleReputationBoost);
    window.addEventListener("barista-city-event-boost", handleCityEventBoost);
    window.addEventListener("barista-loyalty-update", handleLoyaltyUpdate);
    customerSystem.setReputationMultiplier(reputation.boost);
    customerSystem.setCityEventMultiplier(cityEventMultiplier);
    if (promoSeconds > 0) {
      const initialBoost = promoName === "Banner depan toko" ? 1.8 : promoName === "Promosi sosial" ? 1.5 : 1.35;
      customerSystem.setSpawnMultiplier(initialBoost);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("barista-station-animation", handleStationAnimation);
      window.removeEventListener("barista-player-position", handlePlayerPosition);
      window.removeEventListener("barista-city-waypoint", handleCityWaypoint);
      window.removeEventListener("barista-order-guide", handleOrderGuide);
      window.removeEventListener("barista-target", handleTarget);
      window.removeEventListener("barista-customer", handleCustomer);
      window.removeEventListener("barista-accept-order", handleAcceptOrder);
      window.removeEventListener("barista-serve-order", handleServeOrder);
      window.removeEventListener("barista-cancel-order", handleCancelOrder);
      window.removeEventListener("barista-shop-status", handleShopStatus);
      window.removeEventListener("barista-promo-boost", handlePromoBoost);
      window.removeEventListener("barista-reputation-boost", handleReputationBoost);
      window.removeEventListener("barista-city-event-boost", handleCityEventBoost);
      window.removeEventListener("barista-latte-art-pattern", selectArtPattern);
      window.removeEventListener("barista-city-weather", applyWeather);
      window.removeEventListener("barista-day-cycle", applyDayCycle);
      window.removeEventListener("barista-graphics", handleGraphics);
      window.removeEventListener("barista-player-appearance", updatePlayerAppearance);
      camera.remove(playerView);
      scene.remove(milkPitcher);
      milkPitcher.traverse(object => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
      armGeometry.dispose(); handGeometry.dispose(); sleeveMaterial.dispose(); skinMaterial.dispose();
      window.removeEventListener("barista-loyalty-update", handleLoyaltyUpdate);
      window.removeEventListener("barista-station-animation", handleStationAnimation);
      renderer.domElement.removeEventListener("click", onCanvasClick);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("touchstart", onTouchStart);
      renderer.domElement.removeEventListener("touchmove", onTouchMove);
      renderer.domElement.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("barista-city-weather", applyWeather);
      window.removeEventListener("barista-buy-decoration", handleBuyDecoration);
      window.removeEventListener("barista-restore-decorations", handleRestoreDecorations);
      decorationGroups.forEach(group => { scene.remove(group); group.traverse(object => { if (object instanceof THREE.Mesh) object.geometry.dispose(); }); });
      rainGeometry.dispose(); rainMaterial.dispose();
      customerSystem.dispose();
      cityActivitySystem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => { window.dispatchEvent(new CustomEvent("barista-restore-decorations", { detail: ownedDecorations })); }, [ownedDecorations]);
  useEffect(() => { window.dispatchEvent(new CustomEvent("barista-graphics", { detail: graphicsPreset })); }, [graphicsPreset]);

  const startLook = () => {
    setFreeLook((v) => !v);
    if (!freeLook && mountRef.current) mountRef.current.querySelector("canvas")?.requestPointerLock?.();
    else if (document.pointerLockElement) document.exitPointerLock();
  };

  const joystickPointerId = useRef<number | null>(null);
  const setStick = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const radius = Math.max(1, Math.min(rect.width, rect.height) * 0.5);
    const dx = (e.clientX - (rect.left + rect.width / 2)) / radius;
    const dy = (e.clientY - (rect.top + rect.height / 2)) / radius;
    const length = Math.hypot(dx, dy);
    const scale = length > 1 ? 1 / length : 1;
    setJoystick({ x: dx * scale, y: dy * scale });
  };

  return (
    <main className="game-shell" style={{ "--ui-scale": uiScale } as React.CSSProperties}>
      <div className="scene" ref={mountRef} />
      {mainMenuOpen && <div className="main-menu-overlay"><div className="main-menu-panel"><div className="main-menu-logo"><Coffee size={30}/></div><h1>BARISTA LIFE<br/><span>SIMULATOR</span></h1><p className="main-menu-subtitle">{gameLanguage==="English" ? "Build your dream coffee shop, craft drinks, and grow your business." : "Bangun coffee shop impianmu, racik minuman, dan kembangkan bisnismu."}</p><div className="main-menu-actions">{loadedSave && <button className="main-menu-primary" onClick={() => { setGameMode(loadedSave.gameMode ?? "Career"); setMainMenuOpen(false); setMainSettingsOpen(false); }}>{gameLanguage==="English"?"CONTINUE GAME":"LANJUTKAN PERMAINAN"}</button>}<button className="main-menu-primary" onClick={() => { setGameMode("Career"); setMoney(50000000); setInventory({ ...initialInventory }); setProgressionXp(0); setRevenue(0); setExpenses(0); setServedCount(0); setMenuSales({}); setOwnedDecorations([]); setReviews([]); setLoyaltyVisits({}); setEquipmentCondition(100); setDayNumber(1); setGameMinute(480); setMainMenuOpen(false); setMainSettingsOpen(false); setHint("Karier baru dimulai. Kelola modal Rp50.000.000 dan kembangkan kedaimu."); }}>{gameLanguage==="English"?"CAREER MODE":"MODE KARIER"}</button><button className="sandbox-mode" onClick={() => { setGameMode("Sandbox"); setMoney(999999999); setInventory(current => Object.fromEntries(Object.keys(current).map(key => [key, 999999])) as Record<IngredientKey, number>); setProgressionXp(0); setRevenue(0); setExpenses(0); setServedCount(0); setMenuSales({}); setOwnedDecorations([]); setReviews([]); setLoyaltyVisits({}); setEquipmentCondition(100); setDayNumber(1); setGameMinute(480); setMainMenuOpen(false); setMainSettingsOpen(false); setHint("Mode Sandbox aktif. Uang dan stok tidak terbatas; nikmati eksperimen kedaimu."); }}>{gameLanguage==="English"?"SANDBOX · FREE BUILD":"SANDBOX · BEBAS BERKREASI"}</button><button onClick={() => { setMainMenuOpen(false); setSaveSlotsOpen(true); }}>LOAD GAME</button><button onClick={() => setMainSettingsOpen(value => !value)}>{gameLanguage==="English"?"SETTINGS":"PENGATURAN"}</button><button onClick={() => { setCharacterEditorOpen(value => !value); setMainSettingsOpen(false); }}>{gameLanguage==="English"?"CHARACTER":"KARAKTER"}</button></div>{characterEditorOpen && <div className="settings-layout character-editor"><section className="settings-content"><strong>{gameLanguage==="English"?"PLAYER CUSTOMIZATION":"KUSTOMISASI PEMAIN"}</strong><CharacterPreview appearance={playerAppearance}/><label>{gameLanguage==="English"?"Character name":"Nama karakter"}<input maxLength={18} value={playerAppearance.name} onChange={e=>setPlayerAppearance(v=>({...v,name:e.target.value}))}/></label><label>{gameLanguage==="English"?"Skin tone":"Warna kulit"}<select value={playerAppearance.skin} onChange={e=>setPlayerAppearance(v=>({...v,skin:e.target.value}))}><option value="#f0c7a5">Terang</option><option value="#d99b72">Sawo matang terang</option><option value="#b97850">Sawo matang</option><option value="#75452f">Gelap</option></select></label><label>{gameLanguage==="English"?"Hair style":"Model rambut"}<select value={playerAppearance.hairStyle} onChange={e=>setPlayerAppearance(v=>({...v,hairStyle:e.target.value as PlayerAppearance["hairStyle"]}))}><option value="Short">Pendek</option><option value="Curly">Keriting</option><option value="Long">Panjang</option></select></label><label>{gameLanguage==="English"?"Hair color":"Warna rambut"}<select value={playerAppearance.hair} onChange={e=>setPlayerAppearance(v=>({...v,hair:e.target.value}))}><option value="#24201d">Hitam</option><option value="#493326">Cokelat gelap</option><option value="#8b6948">Cokelat</option><option value="#b4a18a">Abu-abu</option></select></label><label>{gameLanguage==="English"?"Pants color":"Warna celana"}<select value={playerAppearance.pants} onChange={e=>setPlayerAppearance(v=>({...v,pants:e.target.value}))}><option value="#30343a">Abu gelap</option><option value="#17191c">Hitam</option><option value="#354b68">Navy</option><option value="#a6a49b">Abu terang</option><option value="#76513d">Cokelat</option></select></label><label>{gameLanguage==="English"?"Shoes color":"Warna sepatu"}<select value={playerAppearance.shoes} onChange={e=>setPlayerAppearance(v=>({...v,shoes:e.target.value}))}><option value="#17191c">Hitam</option><option value="#e7e3d8">Putih</option><option value="#76513d">Cokelat</option><option value="#354b68">Navy</option></select></label><label>{gameLanguage==="English"?"Clothing color":"Warna pakaian"}<select value={playerAppearance.shirt} onChange={e=>setPlayerAppearance(v=>({...v,shirt:e.target.value}))}><option value="#303b35">Hitam kehijauan</option><option value="#17191c">Hitam</option><option value="#e7e3d8">Putih tulang</option><option value="#354b68">Biru navy</option><option value="#76513d">Cokelat</option><option value="#7a3434">Marun</option></select></label><label>{gameLanguage==="English"?"Outfit style":"Model pakaian"}<select value={playerAppearance.outfit} onChange={e=>setPlayerAppearance(v=>({...v,outfit:e.target.value as PlayerAppearance["outfit"]}))}><option value="T-shirt">T-shirt</option><option value="Hoodie">Hoodie</option><option value="Apron">Apron barista</option></select></label><p>{gameLanguage==="English"?"Changes are saved automatically. Sleeves and hands are visible in first-person view.":"Perubahan tersimpan otomatis. Lengan dan tangan akan terlihat saat bermain dari sudut pandang orang pertama."}</p></section></div>}{mainSettingsOpen && <div className="settings-layout"><nav className="settings-tabs">{([["audio","Audio"],["graphics",gameLanguage==="English"?"Graphics":"Grafis"],["controls",gameLanguage==="English"?"Controls":"Kontrol"],["display",gameLanguage==="English"?"Display":"Tampilan"],["gameplay","Gameplay"],["language",gameLanguage==="English"?"Language":"Bahasa"],["about",gameLanguage==="English"?"About":"Tentang"]] as const).map(([key,label])=><button className={settingsTab===key?"active":""} key={key} onClick={()=>setSettingsTab(key)}>{label}</button>)}</nav><section className="settings-content"><strong>{settingsTab==="audio"?"AUDIO":settingsTab==="graphics"?(gameLanguage==="English"?"GRAPHICS":"GRAFIS"):settingsTab==="controls"?(gameLanguage==="English"?"CONTROLS":"KONTROL"):settingsTab==="display"?(gameLanguage==="English"?"DISPLAY":"TAMPILAN"):settingsTab==="gameplay"?"GAMEPLAY":settingsTab==="language"?(gameLanguage==="English"?"LANGUAGE":"BAHASA"):(gameLanguage==="English"?"ABOUT THE GAME":"TENTANG GAME")}</strong>{settingsTab==="audio"&&<><label>{gameLanguage==="English"?"Game sound":"Suara game"} <button onClick={()=>setIsMuted(v=>!v)}>{isMuted?"MUTE":"AKTIF"}</button></label><label>Volume efek suara <b>{Math.round(audioVolume * 100)}%</b></label><input type="range" min="0" max="1" step="0.05" value={audioVolume} onChange={e=>setAudioVolume(Number(e.target.value))}/><button onClick={()=>window.dispatchEvent(new CustomEvent("barista-sound",{detail:"success"}))}>{gameLanguage==="English"?"TEST SOUND":"UJI SUARA"}</button><p>Efek suara antarmuka dibuat langsung di browser. Musik latar dan rekaman suara mesin belum tersedia.</p></>}{settingsTab==="graphics"&&<><label>{gameLanguage==="English"?"Graphics quality":"Kualitas grafis"}<select value={graphicsPreset} onChange={e=>setGraphicsPreset(e.target.value as typeof graphicsPreset)}><option>Low</option><option>Medium</option><option>High</option><option>Ultra</option></select></label><p>Preset mengatur resolusi render dan kualitas bayangan.</p></>}{settingsTab==="controls"&&<><label>{gameLanguage==="English"?"Camera sensitivity":"Sensitivitas kamera"} <b>{cameraSensitivity.toFixed(1)}×</b></label><input type="range" min="0.5" max="2" step="0.1" value={cameraSensitivity} onChange={e=>setCameraSensitivity(Number(e.target.value))}/><label>{gameLanguage==="English"?"Movement speed":"Kecepatan gerak"} <b>{moveSpeed.toFixed(1)}×</b></label><input type="range" min="0.5" max="1.8" step="0.1" value={moveSpeed} onChange={e=>setMoveSpeed(Number(e.target.value))}/><label>{gameLanguage==="English"?"Vertical camera direction":"Arah kamera vertikal"} <button onClick={()=>setInvertCamera(v=>!v)}>{invertCamera?"TERBALIK":"NORMAL"}</button></label></>}{settingsTab==="display"&&<><label>Crosshair <button onClick={()=>setShowCrosshair(v=>!v)}>{showCrosshair?"TAMPIL":"SEMBUNYI"}</button></label><label>{gameLanguage==="English"?"Interaction hints":"Petunjuk interaksi"} <button onClick={()=>setShowInteractionHints(v=>!v)}>{showInteractionHints?"TAMPIL":"SEMBUNYI"}</button></label><label>{gameLanguage==="English"?"Interface size":"Ukuran antarmuka"}<select value={uiScale} onChange={e=>setUiScale(Number(e.target.value))}><option value={0.85}>Kecil · 85%</option><option value={1}>Normal · 100%</option><option value={1.15}>Besar · 115%</option></select></label></>}{settingsTab==="gameplay"&&<><label>Autosave <button onClick={()=>setAutosaveEnabled(v=>!v)}>{autosaveEnabled?"AKTIF":"NONAKTIF"}</button></label><label>Kecepatan waktu <select value={gameSpeed} onChange={e=>setGameSpeed(Number(e.target.value))}><option value={1}>Normal · 1×</option><option value={2}>Cepat · 2×</option><option value={3}>Sangat cepat · 3×</option></select></label></>}{settingsTab==="language"&&<><label>{gameLanguage==="English"?"Menu language":"Bahasa menu"} <select value={gameLanguage} onChange={e=>setGameLanguage(e.target.value as typeof gameLanguage)}><option>Indonesia</option><option>English</option></select></label><p>Pilihan bahasa tersimpan; penerjemahan seluruh isi game akan diterapkan bertahap.</p></>}{settingsTab==="about"&&<><p><b>BARISTA LIFE SIMULATOR</b><br/>Browser coffee shop simulator<br/>Build 0.1.0 · Prototype</p></>}<button className="settings-reset" onClick={()=>{setAudioVolume(defaultSettings.audioVolume);setIsMuted(defaultSettings.isMuted);setGraphicsPreset(defaultSettings.graphicsPreset);setCameraSensitivity(defaultSettings.cameraSensitivity);setMoveSpeed(defaultSettings.moveSpeed);setInvertCamera(defaultSettings.invertCamera);setShowCrosshair(defaultSettings.showCrosshair);setShowInteractionHints(defaultSettings.showInteractionHints);setUiScale(defaultSettings.uiScale);setAutosaveEnabled(defaultSettings.autosaveEnabled);setGameSpeed(defaultSettings.gameSpeed);setGameLanguage(defaultSettings.gameLanguage);}}> {gameLanguage==="English"?"RESET ALL SETTINGS":"PULIHKAN PENGATURAN"} </button></section></div>}<div className="main-menu-footer">BARISTA LIFE SIMULATOR <span>·</span> EARLY ACCESS</div></div></div>}
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Coffee size={18} /></div><div><strong>BARISTA LIFE</strong><span>SIMULATOR</span></div></div>
        <div className="top-status"><span className="live-dot" /> {gameMode === "Sandbox" ? "SANDBOX" : "CAREER"} · {shopOpen ? (gameLanguage==="English"?"SHOP OPEN":"TOKO BUKA") : (gameLanguage==="English"?"SHOP CLOSED":"TOKO TUTUP")} {promoSeconds > 0 && <><i /> PROMO AKTIF</>} <i /> DAY {String(dayNumber).padStart(2,"0")} · {formattedGameTime}</div>
        <div className="top-actions"><strong className="money-display">Rp {money.toLocaleString("id-ID")}</strong><button className="icon-button phone-launch" onClick={() => setPhoneOpen(true)} aria-label="Buka smartphone"><Smartphone size={17} /></button><div className="quick-menu-wrap"><button className="icon-button" onClick={() => setQuickMenuOpen(value => !value)} aria-label="Menu utama"><Settings2 size={18} /></button>{quickMenuOpen && <div className="quick-menu"><button onClick={() => { saveNow(); setQuickMenuOpen(false); }}>Simpan permainan · Slot {activeSaveSlot}</button><button onClick={() => { setSaveSlotsOpen(true); setQuickMenuOpen(false); }}>Kelola slot save</button><button onClick={() => { setMainMenuOpen(true); setMainSettingsOpen(true); setQuickMenuOpen(false); }}>Pengaturan</button><button onClick={() => { setOperationsOpen(true); setQuickMenuOpen(false); }}>Operasional</button><button onClick={() => { setReportOpen(true); setQuickMenuOpen(false); }}>Laporan</button><button onClick={() => { setSupplierOpen(true); setQuickMenuOpen(false); }}>Supplier</button><button onClick={() => { setDecorationOpen(true); setQuickMenuOpen(false); }}>Interior & dekorasi</button><button onClick={() => { setIsMuted(value => !value); setQuickMenuOpen(false); }}>{isMuted ? "Aktifkan suara" : "Matikan suara"}</button></div>}</div></div>
      </header>
      {showCrosshair && <div className="crosshair" />}
      
      
      {showInteractionHints && <div className="bottom-hint"><MousePointer2 size={15} /><span>{selected ? selected.label : hint}</span><kbd>CLICK / TAP</kbd></div>}
      <div className="mobile-controls">
        <div className="joystick-zone" onPointerDown={(e) => { e.preventDefault(); joystickPointerId.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); setStick(e); }} onPointerMove={(e) => { if (joystickPointerId.current === e.pointerId) { e.preventDefault(); setStick(e); } }} onPointerUp={(e) => { if (joystickPointerId.current === e.pointerId) { joystickPointerId.current = null; setJoystick({ x: 0, y: 0 }); } }} onPointerCancel={(e) => { if (joystickPointerId.current === e.pointerId) { joystickPointerId.current = null; setJoystick({ x: 0, y: 0 }); } }} onLostPointerCapture={() => { joystickPointerId.current = null; setJoystick({ x: 0, y: 0 }); }}>
          <div className="joystick-base"><div className="joystick-knob" style={{ transform: `translate(${joystick.x * 22}px, ${joystick.y * 22}px)` }} /></div>
        </div>
        <button className="look-button" onClick={startLook}><RotateCcw size={17} /> {freeLook ? "SELESAI" : "KAMERA"}</button>
      </div>

      {phoneOpen && <div className="phone-overlay">
        <div className="phone-device">
          <div className="phone-notch"></div>
          <div className="phone-head"><div><span className="hud-label">SMARTPHONE</span><strong>BARISTA MOBILE</strong></div><button className="phone-close" onClick={() => setPhoneOpen(false)}>×</button></div>
          {phoneTab === "home" && <>
            <div className="phone-greeting"><span>DAY {String(dayNumber).padStart(2,"0")} · {formattedGameTime}</span><h2>Selamat bekerja!</h2><p>Kelola coffee shop dari satu perangkat.</p></div>
            <div className="phone-app-grid">
              <button onClick={() => setPhoneTab("bank")}><Wallet/><strong>Bank</strong><small>Saldo & transaksi</small></button>
              <button onClick={() => setPhoneTab("inventory")}><Store/><strong>Stok bahan</strong><small>Persediaan bahan baku</small></button>
              <button onClick={() => setPhoneTab("calendar")}><CalendarDays/><strong>Kalender</strong><small>Jadwal usaha</small></button>
              <button onClick={() => setPhoneTab("map")}><MapPin/><strong>Peta</strong><small>Kota & tujuan</small></button>
              <button onClick={() => setPhoneTab("social")}><Instagram/><strong>Sosial media</strong><small>Promosi toko</small></button>
              <button onClick={() => setPhoneTab("reviews")}><MessageSquare/><strong>Ulasan</strong><small>Feedback pelanggan</small></button>
               <button onClick={() => setPhoneTab("progress")}><Trophy/><strong>Progres usaha</strong><small>Level & pencapaian</small></button>
              <button onClick={() => { setPhoneOpen(false); setSupplierOpen(true); }}><Store/><strong>Supplier</strong><small>Belanja stok</small></button>
            </div>
          </>}
          {phoneTab !== "home" && <div className="phone-page">
            <button className="phone-back" onClick={() => setPhoneTab("home")}>← KEMBALI</button>
            {phoneTab === "progress" && <>
              <span className="hud-label">PERKEMBANGAN BISNIS</span><h2>Progres usaha</h2>
              <div className="progress-level-card">
                <div className="progress-level-top"><span>LEVEL {shopLevelIndex + 1}</span><Award size={22}/></div>
                <strong>{shopLevel.name}</strong><p>{shopLevel.subtitle}</p>
                <div className="progress-xp-row"><b>{progressionXp.toLocaleString("id-ID")} XP</b><small>{nextShopLevel ? (nextShopLevel.xp - progressionXp).toLocaleString("id-ID") + " XP menuju level berikutnya" : "Level tertinggi tercapai"}</small></div>
                <div className="progress-level-track"><i style={{ width: levelProgress + "%" }}/></div>
                {nextShopLevel && <small className="progress-next-level">Berikutnya: {nextShopLevel.name} · {nextShopLevel.xp} XP</small>}
              </div>
              <div className="progress-stats-grid">
                <div><span>Pesanan selesai</span><strong>{servedCount}</strong></div>
                <div><span>Hari berjalan</span><strong>{dayNumber}</strong></div>
                <div><span>Pelanggan setia</span><strong>{regularCustomerCount}</strong></div>
                <div><span>Dekorasi dimiliki</span><strong>{ownedDecorations.length}</strong></div>
              </div>
              <div className="achievement-heading"><Trophy size={15}/><strong>PENCAPAIAN</strong><small>{achievements.filter(item => item.unlocked).length}/{achievements.length} terbuka</small></div>
              <div className="achievement-list">{achievements.map(item => <div className={"achievement-row" + (item.unlocked ? " unlocked" : "")} key={item.id}><span className="achievement-icon">{item.unlocked ? "★" : "◇"}</span><div><strong>{item.title}</strong><small>{item.detail}</small><div className="achievement-track"><i style={{ width: (item.progress / item.target * 100) + "%" }}/></div></div><b>{item.unlocked ? "TERBUKA" : item.id === "revenue" ? "Rp " + item.progress.toLocaleString("id-ID") : item.progress + "/" + item.target}</b></div>)}</div>
              <p className="report-note">XP didapat setiap kali pesanan selesai. Kualitas produksi yang lebih baik memberi XP tambahan. Progres tersimpan otomatis di slot save aktif.</p>
            </>}

            {phoneTab === "inventory" && <>
              <span className="hud-label">PERSEDIAAN TOKO</span><h2>Stok bahan</h2>
              <div className="phone-balance"><small>Total jenis bahan</small><strong>21 bahan</strong></div>
              {(["beans","milk","water","ice","sugarSyrup","flavorSyrup","chocolate","matcha","tea","taro","redVelvet","strawberrySyrup","potatoes","nuggets","indomie","eggs","sausage","meatballs","cheese","bread","butter"] as IngredientKey[]).map(key => <div className="phone-stat" key={key}><span>{ingredientNames[key]}</span><b>{inventory[key].toLocaleString("id-ID")}</b></div>)}
              <p className="report-note">Stok berkurang saat bahan digunakan dalam proses pembuatan pesanan.</p>
            </>}
            {phoneTab === "bank" && <>
              <span className="hud-label">BANK DIGITAL</span><h2>Rekening usaha</h2>
              <div className="phone-balance"><small>Saldo tersedia</small><strong>Rp {money.toLocaleString("id-ID")}</strong></div>
              <div className="phone-stat"><span>Total pendapatan</span><b>Rp {revenue.toLocaleString("id-ID")}</b></div>
              <div className="phone-stat"><span>Total pengeluaran tercatat</span><b>Rp {expenses.toLocaleString("id-ID")}</b></div>
              <p className="report-note">Transaksi mengikuti aktivitas permainan. Rincian penjualan tersedia di menu Laporan.</p>
            </>}
            {phoneTab === "calendar" && <>
              <span className="hud-label">KALENDER USAHA</span><h2>Hari ke-{dayNumber}</h2>
              <div className="phone-balance"><small>Waktu simulasi</small><strong>{formattedGameTime}</strong></div>
              <div className="phone-stat"><span>Jam buka</span><b>{openingTime}</b></div><div className="phone-stat"><span>Jam tutup</span><b>{closingTime}</b></div>
              <div className="phone-stat"><span>Status</span><b>{shopOpen ? "Buka" : "Tutup"}</b></div>
              <div className="phone-stat"><span>Cuaca kota</span><b>{weather === "Cerah" ? "☀ Cerah" : weather === "Mendung" ? "☁ Mendung" : "🌧 Hujan"}</b></div>
              <div className="phone-stat"><span>Suasana waktu</span><b>{gameMinute < 360 || gameMinute >= 1080 ? "Malam" : gameMinute < 480 || gameMinute >= 960 ? "Pagi / Sore" : "Siang"}</b></div>
              <div className="city-event-card"><span>EVENT KOTA HARI INI</span><strong>{cityEvent}</strong><p>{cityEventMultiplier > 1 ? "Suasana kota lebih ramai, peluang pelanggan meningkat." : cityEventMultiplier < 1 ? "Cuaca kurang mendukung, pelanggan cenderung berkurang." : "Aktivitas kota berjalan seperti biasa."}</p><b>{cityEventMultiplier > 1 ? "+" : ""}{Math.round((cityEventMultiplier - 1) * 100)}% kedatangan pelanggan</b></div>
              <p className="report-note">Pergantian hari dan pembayaran utilitas berjalan otomatis pada pukul 00:00.</p>
            </>}
            {phoneTab === "map" && <>
              <span className="hud-label">PETA KOTA</span><h2>Area sekitar</h2>
              <div className="city-map-status"><span>POSISI SEKARANG</span><strong>{playerPosition.z <= 5.55 ? "Di dalam coffee shop" : playerPosition.z > 26 ? "Pusat kota" : playerPosition.x < -15 ? "Area bengkel" : playerPosition.x > 15 ? "Area warung" : "Jalan sekitar kedai"}</strong><small>X {playerPosition.x.toFixed(1)} · Z {playerPosition.z.toFixed(1)}</small></div>
              <div className="phone-map city-live-map">
                <div className="map-road road-one"></div><div className="map-road road-two"></div>
                <span className="map-pin shop-pin">☕<small>Kedai</small></span>
                <span className="map-pin home-pin">🛒<small>Sembako</small></span>
                <span className="map-pin town-pin">＋<small>Pusat</small></span>
                <span className="map-pin player-live-pin" style={{ left: (Math.max(3, Math.min(97, (playerPosition.x + 25) / 50 * 100))) + "%", top: (Math.max(5, Math.min(95, (playerPosition.z - 5) / 26 * 100))) + "%" }}>●<small>Kamu</small></span>
                {cityWaypoint && <span className="map-pin waypoint-live-pin" style={{ left: ((cityWaypoint.x + 25) / 50 * 100) + "%", top: ((cityWaypoint.z - 5) / 26 * 100) + "%" }}>◆<small>Tujuan</small></span>}
              </div>
              {cityWaypoint && <div className="city-waypoint-status"><span>TUJUAN NAVIGASI</span><strong>{cityWaypoint.name}</strong><small>Jarak garis lurus ±{Math.round(Math.hypot(cityWaypoint.x-playerPosition.x, cityWaypoint.z-playerPosition.z))} m</small><button onClick={() => { setCityWaypoint(null); window.dispatchEvent(new CustomEvent("barista-city-waypoint", { detail: null })); }}>HAPUS TUJUAN</button></div>}
              <div className="city-destination-list"><strong>DESTINASI SEKITAR</strong>{cityDestinations.map(destination => <button key={destination.id} className={cityWaypoint?.id === destination.id ? "active" : ""} onClick={() => { setCityWaypoint(destination); window.dispatchEvent(new CustomEvent("barista-city-waypoint", { detail: destination })); setHint("Tujuan dipasang: " + destination.name + ". Ikuti penanda cahaya di dunia 3D."); }}><span>{destination.icon}</span><span><b>{destination.name}</b><small>{destination.detail}</small></span><em>{Math.round(Math.hypot(destination.x-playerPosition.x,destination.z-playerPosition.z))} m</em></button>)}</div>
              <p className="report-note">Peta mengikuti posisi pemain secara langsung. Pilih tujuan untuk menampilkan penanda cahaya di dunia 3D.</p>
            </>}
            {phoneTab === "social" && <>
              <span className="hud-label">MEDIA SOSIAL TOKO</span><h2>Promosi coffee shop</h2>
              <div className="phone-post"><strong>@coffee.shop</strong><p>Ngopi santai hari ini. Mampir dan temukan menu favoritmu!</p><small>Posting simulasi toko</small></div>
              <div className="phone-stat"><span>Status promosi</span><b>{promoSeconds > 0 ? promoName + " · " + Math.floor(promoSeconds / 60) + "m " + (promoSeconds % 60) + "s" : "Tidak aktif"}</b></div>
              <div className="promo-actions">
                <button disabled={promoSeconds > 0 || money < 50000} onClick={() => startPromotion("Promosi sosial", 50000, 1.5)}><strong>Promosi sosial</strong><small>Rp 50.000 · jangkauan pelanggan naik</small></button>
                <button disabled={promoSeconds > 0 || money < 100000} onClick={() => startPromotion("Banner depan toko", 100000, 1.8)}><strong>Pasang banner</strong><small>Rp 100.000 · peluang kedatangan naik lebih besar</small></button>
                <button disabled={promoSeconds > 0 || money < 35000} onClick={() => startPromotion("Sebar flyer", 35000, 1.35)}><strong>Bagikan flyer</strong><small>Rp 35.000 · promosi lokal</small></button>
              </div>
              <div className="phone-stat"><span>Pesanan selesai</span><b>{servedCount}</b></div>
              <p className="report-note">Promosi mempercepat kedatangan pelanggan selama 3 jam waktu simulasi. Biaya masuk laporan pengeluaran.</p>
            </>}
            {phoneTab === "reviews" && <>
              <span className="hud-label">ULASAN PELANGGAN</span><h2>Reputasi toko</h2>
              <div className="phone-balance"><small>Rating rata-rata · {reviews.length} ulasan</small><strong>{reviews.length ? averageRating.toFixed(1) + " / 5 ★" : "Belum ada rating"}</strong></div>
              <div className="phone-stat"><span>Pesanan selesai</span><b>{servedCount}</b></div>
              <div className="phone-stat"><span>Ulasan tercatat</span><b>{reviews.length}</b></div>
              <div className="reputation-card">
                <span>LEVEL REPUTASI</span>
                <strong>{reputation.name}</strong>
                <p>{reputation.detail}</p>
                <div className="reputation-track"><i style={{ width: `${Math.min(100, reviews.length >= 25 ? 100 : reviews.length >= 10 ? reviews.length / 25 * 100 : reviews.length >= 4 ? reviews.length / 10 * 100 : reviews.length / 4 * 100)}%` }} /></div>
                <small>{reputation.next}</small>
              </div>
              <div className="phone-stat"><span>Dampak reputasi</span><b>+{Math.round((reputation.boost - 1) * 100)}% peluang kedatangan</b></div>
              <div className="phone-stat"><span>Pelanggan langganan</span><b>{Object.values(loyaltyVisits).filter(count => count >= 2).length}</b></div>
              <div className="loyalty-summary"><strong>PROGRAM LOYALITAS</strong><p>Pelanggan yang sudah berkunjung minimal 2 kali masuk daftar langganan.</p></div>
              {Object.entries(loyaltyVisits).filter(([, count]) => count >= 2).sort((a,b) => b[1]-a[1]).slice(0, 8).map(([name, count]) => <div className="phone-stat" key={name}><span>★ {name}</span><b>{count} kunjungan</b></div>)}
              {reviews.length ? <div className="review-list">{reviews.slice().reverse().slice(0, 8).map(review => <div className="phone-post" key={review.id}><strong>{review.customer} · {"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</strong><p>{review.comment}</p><small>{review.menu} · Hari ke-{review.day}</small></div>)}</div> : <div className="phone-post"><strong>Belum ada ulasan masuk</strong><p>Ulasan akan tercatat otomatis setelah pesanan diselesaikan pelanggan.</p></div>}
            </>}
          </div>}
          <div className="phone-footer"><span>BARISTA LIFE SIMULATOR</span><span>● ● ●</span></div>
        </div>
      </div>}
      {operationsOpen && <div className="interaction-card report-card operations-card">
        <button className="close-card" onClick={() => setOperationsOpen(false)}>×</button>
        <span className="hud-label">MANAJEMEN TOKO · DAY {String(dayNumber).padStart(2,"0")}</span>
        <h2>Operasional coffee shop</h2>
        <div className="operations-status"><span>Status toko</span><strong className={shopOpen ? "positive" : "negative"}>{shopOpen ? "BUKA" : "TUTUP"}</strong></div>
        <label className="operation-field">Jam buka<input type="time" value={openingTime} onChange={e => setOpeningTime(e.target.value)} /></label>
        <label className="operation-field">Jam tutup<input type="time" value={closingTime} onChange={e => setClosingTime(e.target.value)} /></label>
        <p className="report-note">Status toko mengikuti jam simulasi secara otomatis. Ubah jadwal untuk mengatur waktu operasional.</p>
        <div className="operations-status"><span>Kondisi mesin</span><strong>{equipmentCondition}%</strong></div>
        <div className="condition-track"><span style={{ width: equipmentCondition + "%" }} /></div>
        <p>Mesin yang sering digunakan perlu dirawat agar tetap prima.</p>
        <button className="action-button" disabled={equipmentCondition >= 100 || (gameMode === "Career" && money < 125000)} onClick={() => { if (gameMode === "Career") { setMoney(v => v - 125000); setExpenses(v => v + 125000); } setEquipmentCondition(v => Math.min(100, v + 35)); }}>{equipmentCondition >= 100 ? "MESIN DALAM KONDISI BAIK" : "RAWAT MESIN · RP 125.000"}</button>
        <div className="operations-status"><span>Tagihan utilitas harian</span><strong>Rp {utilityAccrued.toLocaleString("id-ID")}</strong></div>
        <div className="business-menu-prices"><strong className="hud-label">ATUR HARGA MENU</strong><p className="report-note">Harga baru langsung berlaku untuk pesanan berikutnya dan tersimpan di save.</p>{Object.entries(menuPrices).map(([name]) => <label className="business-price-row" key={name}><span>{name}</span><input aria-label={"Harga " + name} type="number" min="1000" step="1000" value={getMenuPrice(name)} onChange={event => { const next = Math.max(1000, Math.round(Number(event.target.value) || 1000)); setMenuPriceOverrides(current => ({ ...current, [name]: next })); }} /></label>)}</div>
        <p className="report-note">Tagihan simulasi harian: listrik Rp45.000 + air Rp15.000. Tagihan otomatis dibayar saat pergantian hari.</p>
        <p className="report-note">Hari berganti otomatis pada pukul 00:00. Tagihan listrik dan air langsung dibayar dan dicatat ke laporan.</p>
      </div>}
      {reportOpen && <div className="interaction-card report-card">
        <button className="close-card" onClick={() => setReportOpen(false)}>×</button>
        <span className="hud-label">KEUANGAN USAHA · DAY {String(dayNumber).padStart(2,"0")}</span>
        <h2>Laporan operasional</h2>
        <div className="report-grid">
          <div><span>Pendapatan penjualan</span><strong>Rp {revenue.toLocaleString("id-ID")}</strong></div>
          <div><span>Belanja bahan</span><strong>Rp {expenses.toLocaleString("id-ID")}</strong></div>
          <div><span>Penjualan selesai</span><strong>{servedCount} pesanan</strong></div>
          <div><span>Saldo kas</span><strong>Rp {money.toLocaleString("id-ID")}</strong></div>
        </div>
        <div className="report-profit"><span>Selisih penjualan - belanja bahan</span><strong className={revenue-expenses>=0?"positive":"negative"}>Rp {(revenue-expenses).toLocaleString("id-ID")}</strong></div>
        <span className="hud-label report-subtitle">MENU TERJUAL</span>
        {Object.keys(menuSales).length ? <div className="report-sales">{Object.entries(menuSales).sort((a,b)=>b[1]-a[1]).map(([name,count])=><div key={name}><span>{name}</span><strong>{count} terjual</strong></div>)}</div> : <p>Belum ada pesanan yang diselesaikan.</p>}
        <p className="report-note">Laporan ini menghitung transaksi dan pembelian sejak sesi permainan dimulai. Biaya utilitas dicatat saat tutup hari; perawatan mesin dapat dibeli di panel operasional.</p>
      </div>}
      {decorationOpen && <div className="interaction-card decoration-card"><button className="close-card" onClick={() => setDecorationOpen(false)}>×</button><span className="hud-label">KATALOG INTERIOR · UPGRADE KEDAI</span><h2>Interior & dekorasi</h2><p>Belanja furnitur untuk mengembangkan suasana kedai. Barang yang sudah dibeli akan muncul di dalam ruangan dan tersimpan di save.</p><div className="decoration-balance">Saldo usaha <strong>Rp {money.toLocaleString("id-ID")}</strong></div><div className="decoration-list">{decorationCatalog.map(item => { const owned = ownedDecorations.includes(item.key); return <div className="decoration-row" key={item.key}><div className="decoration-copy"><strong>{item.name}</strong><small>{item.detail}</small><b>Rp {item.price.toLocaleString("id-ID")}</b></div><button disabled={owned || (gameMode === "Career" && money < item.price)} onClick={() => { if (gameMode === "Career") { setMoney(value => value - item.price); setExpenses(value => value + item.price); } setOwnedDecorations(value => [...value, item.key]); window.dispatchEvent(new CustomEvent("barista-buy-decoration", { detail: item.key })); setHint(item.name + " berhasil dibeli dan ditempatkan di kedai."); }}>{owned ? "DIMILIKI" : "BELI"}</button></div>; })}</div><p className="report-note">Dekorasi dibeli satu kali. Biaya tercatat sebagai pengeluaran usaha.</p></div>}
      {supplierOpen && <div className="interaction-card supplier-card">
        <button className="close-card" onClick={() => setSupplierOpen(false)}>×</button>
        <span className="hud-label">SUPPLIER · TOKO BAHAN</span>
        <h2>Belanja bahan baku</h2>
        <p>Saldo usaha: <strong>Rp {money.toLocaleString("id-ID")}</strong>. Pilih kemasan untuk menambah stok.</p>
        <div className="supplier-list">
          {supplierItems.map((item) => <div className="supplier-row" key={item.key}>
            <div><strong>{ingredientNames[item.key]}</strong><small>{item.pack} {item.key === "milk" || item.key === "water" || item.key.toLowerCase().includes("syrup") ? "ml" : "g"} / pack</small></div>
            <div className="supplier-buy"><b>Rp {(item.price * (supplierQuantities[item.key] ?? 1)).toLocaleString("id-ID")}</b><select aria-label={"Jumlah kemasan " + ingredientNames[item.key]} value={supplierQuantities[item.key] ?? 1} onChange={event => setSupplierQuantities(current => ({ ...current, [item.key]: Number(event.target.value) }))}><option value={1}>1 pack</option><option value={2}>2 pack</option><option value={5}>5 pack</option><option value={10}>10 pack</option></select><button disabled={gameMode === "Career" && money < item.price * (supplierQuantities[item.key] ?? 1)} onClick={() => {
              const quantity = supplierQuantities[item.key] ?? 1;
              const total = item.price * quantity;
              if (gameMode === "Career") { setMoney(value => value - total); setExpenses(value => value + total); }
              setInventory(prev => ({ ...prev, [item.key]: prev[item.key] + item.pack * quantity }));
              setSupplierMessage(quantity + " pack " + ingredientNames[item.key] + " berhasil dibeli. Total Rp " + total.toLocaleString("id-ID") + ".");
            }}>BELI</button></div>
          </div>)}
        </div>
        {supplierMessage && <p className="scale-feedback">{supplierMessage}</p>}
      </div>}
      {activeCustomer && <div className="interaction-card">
        <button className="close-card" onClick={() => setActiveCustomer(null)}>×</button>
        <span className="hud-label">PELANGGAN</span>
        <h2>{activeCustomer.name}</h2>
        <p>Pesanan: <strong>{activeCustomer.order}</strong></p>
        <p>Status: {activeCustomer.status === "queue" ? "Menunggu dilayani" : activeCustomer.status === "preparing" ? "Pesanan sedang dibuat" : activeCustomer.status === "sit" ? "Duduk menikmati pesanan" : activeCustomer.status === "walkToSeat" ? "Menuju meja" : activeCustomer.status === "leave" ? "Sedang meninggalkan kedai" : "Sedang masuk kedai"}</p>
        {activeCustomer.status === "queue" && (activeOrder ? <div className="order-busy-note"><strong>BARISTA SEDANG MELAYANI</strong><p>Selesaikan tiket {activeOrder.ticket} terlebih dahulu. Pelanggan ini tetap berada di antrean.</p></div> : <button className="action-button" onClick={() => {
          window.dispatchEvent(new CustomEvent("barista-accept-order", { detail: activeCustomer.id }));
          setActiveOrder({ id: activeCustomer.id, ticket: "BL-" + String(dayNumber).padStart(2,"0") + "-" + String(servedCount + 1).padStart(4,"0"), name: activeCustomer.name, order: activeCustomer.order, step: 0, steps: buildOrderSteps(activeCustomer.order), weighed: [], toppings: [], qualityScore: 100 });
          const firstStep = buildOrderSteps(activeCustomer.order)[0];
          window.dispatchEvent(new CustomEvent("barista-order-guide", { detail: firstStep?.ingredients && Object.keys(firstStep.ingredients).length ? "scale" : firstStep?.station ?? "counter" }));
          setHint("Pesanan diterima. Ikuti penanda emas menuju timbangan atau peralatan pertama.");
          setActiveCustomer(null);
        }}><Hand size={16} /> TERIMA PESANAN</button>)}
        {activeCustomer.status === "preparing" && <p>Pesanan ini sedang diproses di area barista.</p>}
      </div>}

      {latteArtOpen && <div className="interaction-card latte-art-card">
        <span className="hud-label">LATTE ART · FINISHING</span>
        <h2>Buat pola di atas kopi</h2>
        <p>Pilih pola, lalu lakukan gerakan pitcher sesuai urutan. Setiap gerakan yang benar menambah progres.</p>
        <div className="latte-patterns">
          {(["heart", "tulip", "rosetta"] as const).map(pattern => <button className={latteArtPattern === pattern ? "active" : ""} key={pattern} onClick={() => { setLatteArtPattern(pattern); setLatteArtStep(0); setLatteArtFeedback("Pola " + pattern + " dipilih. Mulai dari gerakan pertama."); window.dispatchEvent(new CustomEvent("barista-latte-art-pattern", { detail: pattern })); }}>{pattern === "heart" ? "Heart" : pattern === "tulip" ? "Tulip" : "Rosetta"}</button>)}
        </div>
        <div className="latte-art-progress"><span style={{ width: `${latteArtStep / ({ heart: 3, tulip: 4, rosetta: 5 }[latteArtPattern]) * 100}%` }} /></div>
        <strong>Gerakan {latteArtStep + 1} / {{ heart: 3, tulip: 4, rosetta: 5 }[latteArtPattern]}</strong>
        <div className="latte-art-controls">
          {(["KIRI", "TENGAH", "KANAN", "ATAS", "BAWAH"] as const).map(move => <button key={move} onClick={() => {
            const sequences = { heart: ["KIRI", "KANAN", "TENGAH"], tulip: ["TENGAH", "ATAS", "TENGAH", "BAWAH"], rosetta: ["KIRI", "KANAN", "KIRI", "KANAN", "TENGAH"] } as const;
            const sequence = sequences[latteArtPattern] as readonly string[];
            const expected = sequence[latteArtStep];
            if (move === expected) {
              const next = latteArtStep + 1;
              setLatteArtStep(next);
              window.dispatchEvent(new CustomEvent("barista-station-animation", { detail: "latte-pour-" + move }));
              setLatteArtFeedback(next >= sequence.length ? "Pola selesai! Latte art berhasil dibuat." : "Gerakan tepat. Lanjutkan.");
              if (next >= sequence.length) {
                window.dispatchEvent(new CustomEvent("barista-latte-art-pattern", { detail: latteArtPattern }));
                window.dispatchEvent(new CustomEvent("barista-station-animation", { detail: "latte-art" }));
                window.dispatchEvent(new CustomEvent("barista-sound", { detail: "success" }));
                window.setTimeout(() => setLatteArtOpen(false), 1100);
              }
            } else {
              setLatteArtStep(0);
              setLatteArtFeedback("Gerakan kurang tepat. Urutan diulang dari awal.");
              window.dispatchEvent(new CustomEvent("barista-sound", { detail: "error" }));
            }
          }}>{move}</button>)}
        </div>
        <p className="scale-feedback">{latteArtFeedback}</p>
        <button className="close-card" onClick={() => setLatteArtOpen(false)}>×</button>
      </div>}
      {selected?.id === "scale" && <div className="interaction-card scale-card">
        <button className="close-card" onClick={() => setSelected(null)}>×</button>
        <span className="hud-label">TIMBANGAN DIGITAL</span>
        <h2>Takaran bahan</h2>
        {!activeOrder ? <p>Terima pesanan pelanggan terlebih dahulu.</p> : (() => {
          const step = activeOrder.steps[activeOrder.step];
          const next = step ? Object.entries(step.ingredients).find(([key]) => !activeOrder.weighed.includes(activeOrder.step + ":" + key)) : undefined;
          if (!next) return <p>Semua bahan pada tahap ini sudah ditimbang. Kembali ke peralatan untuk melanjutkan.</p>;
          const [key, amount] = next as [IngredientKey, number];
          const reading = Number(scaleReading);
          const accurate = scaleReading.trim() !== "" && Number.isFinite(reading) && Math.abs(reading - amount) <= 0.5;
          return <>
            <p>Bahan: <strong>{ingredientNames[key]}</strong></p>
            <div className="scale-target"><span>TARGET RESEP</span><strong>{amount} <small>{key === "milk" || key.toLowerCase().includes("syrup") || key === "water" ? "ml" : "g"}</small></strong></div>
            <div className="scale-live-display">
              <span>BERAT / VOLUME TERBACA</span>
              <strong>{scaleReading === "" ? "0.0" : Number(scaleReading).toFixed(1)} <small>{key === "milk" || key.toLowerCase().includes("syrup") || key === "water" ? "ml" : "g"}</small></strong>
              <em className={accurate ? "scale-status is-ready" : "scale-status"}>{accurate ? "TAKARAN TEPAT" : Number(scaleReading || 0) > amount + 0.5 ? "TERLALU BANYAK" : "TAMBAHKAN BAHAN"}</em>
              <div className="scale-meter"><span style={{ width: `${Math.min(100, Math.max(0, Number(scaleReading || 0) / amount * 100))}%` }} /></div>
              <small className="scale-remaining">{accurate ? "Target tercapai" : "Sisa " + Math.max(0, amount - Number(scaleReading || 0)).toFixed(1) + " untuk mencapai target"}</small>
            </div>
            <div className="scale-controls">
              <button type="button" onClick={() => setScaleReading(String(Math.max(0, Number(scaleReading || 0) - 5)))}>−5</button>
              <button type="button" onClick={() => setScaleReading(String(Math.max(0, Number(scaleReading || 0) - 1)))}>−1</button>
              <button type="button" onClick={() => setScaleReading(String(Math.max(0, Number(scaleReading || 0) - 0.1)))}>−0.1</button>
              <button type="button" onClick={() => setScaleReading(String(Number(scaleReading || 0) + 0.1))}>+0.1</button>
              <button type="button" onClick={() => setScaleReading(String(Number(scaleReading || 0) + 1))}>+1</button>
              <button type="button" onClick={() => setScaleReading(String(Number(scaleReading || 0) + 5))}>+5</button>
              <button type="button" onClick={() => setScaleReading(String(Number(scaleReading || 0) + 10))}>+10</button>
            </div>
            <button type="button" className="scale-tare" onClick={() => setScaleReading("")}><RotateCcw size={13}/> TARE / KOSONGKAN TIMBANGAN</button>
            <p className="scale-feedback">{accurate ? "Berat sudah sesuai resep (toleransi ±0,5). Catat takaran untuk mengunci bahan." : "Tambahkan atau kurangi bahan sampai angka timbangan sama dengan target."}</p>
            {inventory[key] < amount && <p className="scale-feedback scale-error">Stok tidak cukup. Tersedia {inventory[key]} saja, sedangkan resep membutuhkan {amount}.</p>}
            <button className="action-button" disabled={!accurate || inventory[key] < amount} onClick={() => {
              const deviation = Math.abs(reading - amount);
              const stepQuality = Math.max(70, Math.round(100 - deviation * 40));
              setActiveOrder({ ...activeOrder, weighed: [...activeOrder.weighed, activeOrder.step + ":" + key], qualityScore: Math.min(activeOrder.qualityScore, stepQuality) });
              setScaleReading("");
              setHint("Takaran " + ingredientNames[key] + " berhasil ditimbang dan dicatat.");
            }}>KUNCI HASIL TIMBANG</button>
          </>;
        })()}
      </div>}
      {selected && selected.id !== "scale" && <div className="interaction-card">
        <button className="close-card" onClick={() => setSelected(null)}>×</button>
        <span className="hud-label">INTERAKSI OBJEK</span>
        <h2>{selected.label}</h2>
        <p>{selected.hint}</p>
        {selected.id === "door" && <button className="action-button" onClick={() => setHint("Pintu siap dikembangkan dengan animasi buka/tutup.")}><DoorOpen size={16} /> INTERAKSI PINTU</button>}
        {(selected.id === "espresso" || selected.id === "steam" || selected.id === "grinder" || selected.id === "counter" || selected.id === "fryer" || selected.id === "stove" || selected.id === "toaster") && <button className="action-button" onClick={() => {
          if (!activeOrder) { setHint("Terima pesanan pelanggan terlebih dahulu untuk menggunakan peralatan."); return; }
          const currentStep = activeOrder.steps[activeOrder.step];
          if (!currentStep) { setHint("Tahapan selesai. Buka panel pesanan untuk menyerahkan minuman."); return; }
          const required = currentStep.station;
          if (selected.id !== required) {
            setHint("Tahap ini membutuhkan " + currentStep.label + ". Pilih area yang sesuai.");
            return;
          }
          const missingWeighing = Object.keys(currentStep.ingredients).filter((key) => !activeOrder.weighed.includes(activeOrder.step + ":" + key));
          if (missingWeighing.length) {
            setHint("Timbang bahan terlebih dahulu di timbangan digital.");
            setSelected({ id: "scale", label: "Timbangan digital", hint: "Semua bahan pada tahap ini wajib ditimbang sesuai takaran resep." });
            return;
          }
          const shortages = Object.entries(currentStep.ingredients).filter(([key, amount]) => inventory[key as IngredientKey] < (amount ?? 0));
          if (shortages.length) {
            setStockNotice("Stok kurang: " + shortages.map(([key, amount]) => ingredientNames[key as IngredientKey] + " (butuh " + amount + ", tersedia " + inventory[key as IngredientKey] + ")").join(", "));
            setHint("Bahan belum cukup. Lengkapi stok sebelum melanjutkan.");
            return;
          }
          setInventory((prev) => {
            const next = { ...prev };
            if (gameMode === "Career") for (const [key, amount] of Object.entries(currentStep.ingredients)) next[key as IngredientKey] -= amount ?? 0;
            return next;
          });
          setStockNotice("");
          const action = selected.id === "counter"
            ? (currentStep.label.toUpperCase().includes("TAMPING") ? "tamping" : "finish")
            : selected.id === "steam" ? "steam" : selected.id === "fryer" ? "fry" : selected.id === "stove" ? "boil" : selected.id === "toaster" ? "toast" : selected.id;
          window.dispatchEvent(new CustomEvent("barista-station-animation", { detail: action }));
          const latteMenu = /latte|cappuccino|flat white|kopi susu/i.test(activeOrder.order);
          if (selected.id === "counter" && action === "finish" && latteMenu) {
            setLatteArtPattern("heart");
            window.dispatchEvent(new CustomEvent("barista-latte-art-pattern", { detail: "heart" }));
            setLatteArtStep(0);
            setLatteArtFeedback("Pilih pola, lalu ikuti gerakan pitcher di layar.");
            setLatteArtOpen(true);
          }
          setActiveOrder({ ...activeOrder, step: activeOrder.step + 1 });
          const nextStep = activeOrder.steps[activeOrder.step + 1];
          window.dispatchEvent(new CustomEvent("barista-order-guide", { detail: nextStep ? (nextStep.ingredients && Object.keys(nextStep.ingredients).length ? "scale" : nextStep.station) : null }));
          setHint(nextStep
            ? "Tahap selesai. Ikuti penanda emas menuju " + (nextStep.ingredients && Object.keys(nextStep.ingredients).length ? "timbangan digital" : nextStep.label) + "."
            : "Semua tahap selesai. Buka tiket pesanan untuk menyerahkan pesanan ke pelanggan.");
          setSelected(null);
        }}><Hand size={16} /> GUNAKAN {selected.id === "espresso" ? "MESIN" : selected.id === "steam" ? "STEAM WAND" : selected.id === "grinder" ? "GRINDER" : selected.id === "fryer" ? "DEEP FRYER" : selected.id === "stove" ? "KOMPOR" : selected.id === "toaster" ? "PEMANGGANG" : "AREA BARISTA"}</button>}
      </div>}
      {saveSlotsOpen && <div className="modal-backdrop"><div className="interaction-card save-slots-card"><button className="close-card" onClick={() => setSaveSlotsOpen(false)}>×</button><span className="hud-label">PENYIMPANAN LOKAL</span><h2>Slot permainan</h2><p>Pilih slot untuk menyimpan atau melanjutkan progres.</p>{[1,2,3].map(slot => { const data = readGameSave(slot); return <div className="save-slot-row" key={slot}><div><strong>Slot {slot} {activeSaveSlot === slot ? "· AKTIF" : ""}</strong><small>{data ? "Hari ke-" + data.dayNumber + " · Rp " + data.money.toLocaleString("id-ID") : "Kosong"}</small></div><button onClick={() => { setActiveSaveSlot(slot); saveNow(slot); setSaveSlotsOpen(false); }}>{data ? "TIMPA" : "SIMPAN"}</button><button disabled={!data} onClick={() => loadGameSlot(slot)}>MUAT</button></div>; })}<p className="report-note">Autosave akan mengikuti slot yang terakhir dipilih. Data tersimpan di browser/perangkat ini.</p></div></div>}
      {stockNotice && <div className="stock-warning"><strong>STOK BAHAN KURANG</strong><span>{stockNotice}</span></div>}
      {activeOrder && <div className="interaction-card order-card">
        <button className="close-card" onClick={() => { window.dispatchEvent(new CustomEvent("barista-cancel-order", { detail: activeOrder.id })); setActiveOrder(null); }}>×</button>
        <span className="hud-label">TIKET {activeOrder.ticket} · PESANAN AKTIF</span>
        <h2>{activeOrder.order}</h2>
        <div className="order-customer-line"><span>Pelanggan</span><strong>{activeOrder.name}</strong></div>
        <div className="order-customer-line"><span>Harga menu</span><strong>Rp {getMenuPrice(activeOrder.order).toLocaleString("id-ID")}</strong></div>
        {activeOrder.step === 0 && (activeOrder.order.startsWith("Indomie") || activeOrder.order === "Roti Bakar") && <div className="topping-picker"><strong>TOPPING OPSIONAL</strong><div className="topping-options">{(activeOrder.order === "Roti Bakar" ? toastToppingOptions : toppingOptions).map(item => <button key={item.id} className={activeOrder.toppings.includes(item.id) ? "selected" : ""} onClick={() => { const next = activeOrder.toppings.includes(item.id) ? activeOrder.toppings.filter(id => id !== item.id) : [...activeOrder.toppings, item.id]; setActiveOrder({ ...activeOrder, toppings: next, steps: buildOrderSteps(activeOrder.order, next), weighed: [] }); }}>{item.label} · +Rp{item.price.toLocaleString("id-ID")}</button>)}</div><small>Pilih topping sebelum mulai memasak. Semua topping wajib ditimbang.</small></div>}
        <p>{(activeOrder.steps[activeOrder.step]?.instruction ?? "Pesanan siap diserahkan ke pelanggan.")}</p>
        {Object.entries(activeOrder.steps[activeOrder.step]?.ingredients ?? {}).length > 0 && <div className="recipe-ingredient-list">
          <span>TAKARAN RESEP · TAHAP INI</span>
          {Object.entries(activeOrder.steps[activeOrder.step]?.ingredients ?? {}).map(([key, amount]) => {
            const weighed = activeOrder.weighed.includes(activeOrder.step + ":" + key);
            const unit = key === "milk" || key.toLowerCase().includes("syrup") || key === "water" ? "ml" : "g";
            return <div key={key}><span>{ingredientNames[key as IngredientKey]}</span><strong>{amount} {unit}</strong><em className={weighed ? "is-weighed" : ""}>{weighed ? "TERTIMBANG" : "BELUM"}</em></div>;
          })}
        </div>}
        <div className="order-progress"><span style={{width: ((activeOrder.step + 1) / (activeOrder.steps.length + 1) * 100) + "%"}} /></div>
        <p className="order-step">PROGRES PRODUKSI · LANGKAH {Math.min(activeOrder.step + 1, activeOrder.steps.length + 1)} / {activeOrder.steps.length + 1}</p>
         <p className="order-ticket-note">Tiket ini hanya selesai setelah seluruh takaran tervalidasi dan pesanan diserahkan ke pelanggan.</p>
        <div className="order-quality"><span>KUALITAS TAKARAN</span><strong>{activeOrder.qualityScore}%</strong><i><b style={{ width: activeOrder.qualityScore + "%" }} /></i></div>
        {activeOrder.step < activeOrder.steps.length ? <p className="order-instruction">Gunakan: <strong>{activeOrder.steps[activeOrder.step]?.label}</strong>. Tutup panel ini, lalu klik peralatan di dalam kedai.</p> : <button className="action-button" onClick={() => {
          window.dispatchEvent(new CustomEvent("barista-serve-order", { detail: activeOrder.id }));
          const toppingTotal = [...toppingOptions, ...toastToppingOptions].filter(item => activeOrder.toppings.includes(item.id)).reduce((sum, item) => sum + item.price, 0);
           const sale = getMenuPrice(activeOrder.order) + toppingTotal;
          setRevenue((value) => value + sale);
          setMoney((value) => value + sale);
          setServedCount((value) => value + 1);
           setProgressionXp(value => value + 50 + Math.round(activeOrder.qualityScore / 5));
          setEquipmentCondition((value) => Math.max(0, value - 2));
          setMenuSales((value) => ({ ...value, [activeOrder.order]: (value[activeOrder.order] ?? 0) + 1 }));
          const rating = activeOrder.qualityScore >= 98 ? 5 : activeOrder.qualityScore >= 90 ? 4 : 3;
          const comments: Record<number, string[]> = {
            3: ["Rasanya cukup enak, masih bisa ditingkatkan.", "Pelayanan oke, rasa sesuai.", "Minumannya lumayan untuk teman santai."],
            4: ["Rasa enak dan penyajiannya rapi.", "Suka sama minumannya, bakal mampir lagi.", "Menu sesuai ekspektasi."],
            5: ["Enak banget, jadi menu favorit!", "Rasa dan penyajiannya mantap.", "Pengalaman ngopi yang menyenangkan."]
          };
          setReviews(value => [...value, { id: Date.now(), customer: activeOrder.name, menu: activeOrder.order, rating, comment: comments[rating][Math.floor(Math.random() * comments[rating].length)], day: dayNumber }].slice(-40));
          setLoyaltyVisits(value => ({ ...value, [activeOrder.name]: (value[activeOrder.name] ?? 0) + 1 }));
          window.dispatchEvent(new CustomEvent("barista-loyalty-update", { detail: activeOrder.name }));
          setHint("Pesanan diserahkan. Pelanggan menuju meja.");
          setActiveOrder(null);
        }}><Coffee size={16} /> SERAHKAN PESANAN</button>}
      </div>}
      <div className="build-tag"><Settings2 size={13} /> BUILD 0.1.0 · INTERACTION TEST</div>
    </main>
  );
}