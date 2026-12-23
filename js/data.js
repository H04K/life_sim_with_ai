/* ============================================================
   LIFE 2.0 — V3 — Données core (pays, marchés, fins, helpers)
   ============================================================ */

const COUNTRIES = [
  { id: 'fr', flag: '🇫🇷', name: 'France — Paris',        pricePerSqm: 4500, costOfLiving: 1.0,  opportunity: 0.7,  tax: 0.8,  healthcare: 0.9,  stability: 0.9,
    desc: 'Équilibre correct. Aides sociales, marché du travail protégé.' },
  { id: 'us', flag: '🇺🇸', name: 'USA — San Francisco',   pricePerSqm: 11000, costOfLiving: 1.5,  opportunity: 1.4, tax: 0.7,  healthcare: 0.55, stability: 0.8,
    desc: 'Eldorado des startups, salaires hauts... mais santé chère.' },
  { id: 'uk', flag: '🇬🇧', name: 'UK — Londres',          pricePerSqm: 7200, costOfLiving: 1.35, opportunity: 1.1, tax: 0.7,  healthcare: 0.85, stability: 0.85,
    desc: 'Place financière mondiale, loyers explosifs.' },
  { id: 'de', flag: '🇩🇪', name: 'Allemagne — Berlin',    pricePerSqm: 5000, costOfLiving: 0.95, opportunity: 0.95, tax: 0.75, healthcare: 0.9,  stability: 0.95,
    desc: 'Économie solide, culture engineering.' },
  { id: 'jp', flag: '🇯🇵', name: 'Japon — Tokyo',         pricePerSqm: 8500, costOfLiving: 1.3,  opportunity: 0.8,  tax: 0.75, healthcare: 0.95, stability: 1.0,
    desc: 'Excellence tech, pression sociale forte.' },
  { id: 'th', flag: '🇹🇭', name: 'Thaïlande — Bangkok',  pricePerSqm: 2600, costOfLiving: 0.45, opportunity: 0.75, tax: 0.95, healthcare: 0.6,  stability: 0.6,
    desc: 'Nomade-friendly, pas cher, soins moyens.' },
  { id: 'br', flag: '🇧🇷', name: 'Brésil — São Paulo',    pricePerSqm: 2200, costOfLiving: 0.55, opportunity: 0.85, tax: 0.65, healthcare: 0.6,  stability: 0.5,
    desc: 'Marché immense, entrepreneuriat dynamique.' },
  { id: 'ae', flag: '🇦🇪', name: 'EAU — Dubaï',           pricePerSqm: 4800, costOfLiving: 0.9,  opportunity: 1.2,  tax: 1.0,  healthcare: 0.85, stability: 0.8,
    desc: 'Zéro impôt, business-friendly, hub international.' },
  { id: 'sg', flag: '🇸🇬', name: 'Singapour',             pricePerSqm: 12000, costOfLiving: 1.25, opportunity: 1.25, tax: 0.95, healthcare: 0.95, stability: 0.98,
    desc: 'Hub asiatique ultra-efficace, cher mais sûr.' },
  { id: 'pt', flag: '🇵🇹', name: 'Portugal — Lisbonne',   pricePerSqm: 3400, costOfLiving: 0.65, opportunity: 0.6,  tax: 0.85, healthcare: 0.8,  stability: 0.9,
    desc: 'Douceur de vivre, coût bas.' },
  { id: 'in', flag: '🇮🇳', name: 'Inde — Bangalore',      pricePerSqm: 1600, costOfLiving: 0.35, opportunity: 1.0,  tax: 0.8,  healthcare: 0.5,  stability: 0.6,
    desc: 'Silicon Valley de l\'Inde, opportunités tech folles.' },
  { id: 'ng', flag: '🇳🇬', name: 'Nigeria — Lagos',       pricePerSqm: 1300, costOfLiving: 0.4,  opportunity: 0.8,  tax: 0.6,  healthcare: 0.4,  stability: 0.4,
    desc: 'Plus grande économie d\'Afrique, risques élevés.' },
  { id: 'ca', flag: '🇨🇦', name: 'Canada — Toronto',      pricePerSqm: 6200, costOfLiving: 1.1,  opportunity: 0.85, tax: 0.75, healthcare: 0.9,  stability: 0.95,
    desc: 'Sérénité, nature, tech croissante.' },
  { id: 'au', flag: '🇦🇺', name: 'Australie — Sydney',    pricePerSqm: 8200, costOfLiving: 1.3,  opportunity: 0.85, tax: 0.7,  healthcare: 0.9,  stability: 0.95,
    desc: 'Qualité de vie top, salaires hauts.' },
  { id: 'es', flag: '🇪🇸', name: 'Espagne — Barcelone',   pricePerSqm: 3300, costOfLiving: 0.75, opportunity: 0.7,  tax: 0.75, healthcare: 0.85, stability: 0.8,
    desc: 'Soleil, vie sociale riche.' },
  { id: 'ke', flag: '🇰🇪', name: 'Kenya — Nairobi',       pricePerSqm: 1300, costOfLiving: 0.45, opportunity: 0.75, tax: 0.7,  healthcare: 0.5,  stability: 0.55,
    desc: 'Silicon Savannah, mobile money.' },
  { id: 'mx', flag: '🇲🇽', name: 'Mexique — Mexico',      pricePerSqm: 2100, costOfLiving: 0.6,  opportunity: 0.75, tax: 0.7,  healthcare: 0.6,  stability: 0.6,
    desc: 'Proximité US, coût bas, startups en croissance.' },
  { id: 'vn', flag: '🇻🇳', name: 'Vietnam — Hô Chi Minh', pricePerSqm: 1900, costOfLiving: 0.4,  opportunity: 0.85, tax: 0.85, healthcare: 0.6,  stability: 0.75,
    desc: 'Tech hub émergent, coût mini.' },
];

const SITUATIONS = [
  { id: 'poor',   emoji: '🎒', name: 'Démunis',        startMoney: 800,    desc: 'Presque rien. Survie d\'abord.' },
  { id: 'debt',   emoji: '💳', name: 'Endetté',        startMoney: -2000,  desc: 'Des dettes à rembourser. Pression.' },
  { id: 'middle', emoji: '🏠', name: 'Classe moyenne', startMoney: 8000,   desc: 'Une vie stable, un petit pécule.' },
  { id: 'rich',   emoji: '💎', name: 'Aisé',           startMoney: 60000,  desc: 'Un bon capital de départ.' },
  { id: 'random', emoji: '🎲', name: 'Surprise !',     startMoney: null,   desc: 'Le hasard décide de ta naissance.' },
];

const BACKSTORIES = [
  'Tu grandis dans un petit appartement, entre les factures et les rêves.',
  'Tes parents t\'ont tout donné... ou presque. Rien n\'est acquis.',
  'Famille nombreuse, débrouille obligatoire.',
  'Bourse d\'études, petits boulots, mais une envie folle de t\'en sortir.',
  'Ton oncle t\'a laissé un peu d\'argent. Une chance... ou une responsabilité.',
  'Tu as quitté le foyer jeune. Autonomie brutale, liberté totale.',
  'Famille aisée mais exigeante : réussir, c\'est la seule option.',
  'Crise familiale, tu dois tout assumer seul(e) du jour au lendemain.',
];

const START_AGE_MIN = 18, START_AGE_MAX = 45, DEATH_AGE = 90;
const EVENT_COOLDOWN = 24; // semaines (= 6 mois) → moins de répétitions

/* ---------- Marchés ---------- */
const STOCKS = [
  { id: 'TNOV', name: 'TechNova',      sector: 'tech',     price: 120, vol: 0.18 },
  { id: 'GREN', name: 'GreenEnergy',   sector: 'énergie',  price: 45,  vol: 0.22 },
  { id: 'PHAR', name: 'PharmaPlus',    sector: 'santé',   price: 80,  vol: 0.12 },
  { id: 'AUTO', name: 'AutoMoto',      sector: 'auto',    price: 60,  vol: 0.20 },
  { id: 'FOOD', name: 'FoodCorp',      sector: 'agro',    price: 30,  vol: 0.10 },
];
const CRYPTOS = [
  { id: 'NVX', name: 'NovaCoin',  price: 2500, vol: 0.45 },
  { id: 'DOG', name: 'DoggoCoin', price: 0.12, vol: 0.60 },
];

/* ---------- Fins ---------- */
const ENDINGS = [
  { id: 'death', trophy: '⚰️', title: 'Mort prématurée', priority: 0, check: s => s.player.health <= 0,
    desc: s => `Ta santé a lâché à ${s.player.age} ans. Une vie interrompue trop tôt...` },
  { id: 'bankrupt', trophy: '💸', title: 'Ruiné', priority: 1, check: s => totalWealth(s) <= -8000,
    desc: s => `Les dettes t'ont englouti. Faillite personnelle à ${s.player.age} ans.` },
  { id: 'billionaire', trophy: '🤑', title: 'MILLIARDAIRE', priority: 2, check: s => totalWealth(s) >= 1_000_000_000,
    desc: () => 'Un milliard d\'actifs. Légende vivante de la finance mondiale.' },
  { id: 'unicorn', trophy: '🦄', title: 'LICORNE', priority: 3, check: s => s.company && s.company.value >= 10_000_000,
    desc: s => `${s.company.name} vaut plus de 10 M€. Ta startup est une licorne !` },
  { id: 'ipo', trophy: '📈', title: 'INTRODUCTION EN BOURSE', priority: 4, check: s => s.flags.ipo === true,
    desc: s => `Ta boîte ${s.company ? s.company.name : ''} est cotée en bourse. Wall Street t'applaudit.` },
  { id: 'millionaire', trophy: '💰', title: 'Millionnaire', priority: 5, check: s => totalWealth(s) >= 1_000_000,
    desc: () => 'Plus d\'un million d\'euros d\'actifs. Objectif richesse atteint.' },
  { id: 'ceo_empire', trophy: '👔', title: 'CEO d\'empire', priority: 6, check: s => s.company && s.company.value >= 1_000_000 && s.player.age >= 55,
    desc: s => `À ${s.player.age} ans, ${s.company.name} est un empire. Retraite de CEO triomphale.` },
  { id: 'entrepreneur', trophy: '🚀', title: 'Entrepreneur accompli', priority: 7, check: s => s.company && s.company.value >= 100_000,
    desc: s => `Ta boîte ${s.company ? s.company.name : ''} prospère (${fmtMoney(s.company ? s.company.value : 0)}).` },
  { id: 'family', trophy: '👨‍👩‍👧‍👦', title: 'Famille exemplaire', priority: 8, check: s => s.children.length >= 2 && s.children.every(c => (c.love || 50) > 60) && s.player.age >= 50,
    desc: s => `${s.children.length} enfants épanouis, une famille soudée. Ta plus belle réussite.` },
  { id: 'globetrotter', trophy: '✈️', title: 'Nomade du monde', priority: 9, check: s => (s.flags.travelCount || 0) >= 6 && s.player.age >= 45,
    desc: s => `${s.flags.travelCount || 0} voyages dans le monde. Mille souvenirs, aucune adresse fixe.` },
  { id: 'influencer', trophy: '📱', title: 'Influenceur / Célébrité', priority: 10, check: s => s.player.reputation >= 95 && s.player.age >= 35,
    desc: () => 'Ta réputation est mondiale. Tes choix de vie font les gros titres.' },
  { id: 'retired_rich', trophy: '🌴', title: 'Retraité doré', priority: 11, check: s => s.player.age >= DEATH_AGE && totalWealth(s) >= 500_000,
    desc: () => `À ${DEATH_AGE} ans, riche et serein. Retraite dorée.` },
  { id: 'retired_ok', trophy: '🏡', title: 'Retraité paisible', priority: 12, check: s => s.player.age >= DEATH_AGE && totalWealth(s) >= 50_000,
    desc: () => `À ${DEATH_AGE} ans, une retraite confortable. La belle vie simple.` },
  { id: 'retired_poor', trophy: '🪑', title: 'Retraité modeste', priority: 13, check: s => s.player.age >= DEATH_AGE,
    desc: () => `À ${DEATH_AGE} ans, modeste mais debout. Tu as vécu une vraie vie.` },
];

/* ---------- Helpers ---------- */
function countryOf(s) { return COUNTRIES.find(c => c.id === s.player.country) || COUNTRIES[0]; }
function salaryFor(s) { const c = countryOf(s); return Math.round((1400 + s.player.skills * 32 + s.player.reputation * 10 + (s.player.degree ? 400 : 0)) * c.opportunity * (0.8 + c.costOfLiving * 0.3) / 10) * 10; }
/* Une offre d'emploi ne peut jamais être inférieure au salaire actuel */
function proposedSalary(s) {
  const base = salaryFor(s);
  const current = s.job ? s.job.salary : 0;
  return Math.max(Math.round(base / 10) * 10, Math.round(current * 1.05 / 10) * 10);
}
/* Niveau de vie (0 modeste → 3 luxueux) selon le patrimoine */
function lifestyleTier(s) {
  const w = totalWealth(s);
  if (w < 10000) return 0;
  if (w < 150000) return 1;
  if (w < 1000000) return 2;
  return 3;
}
const TIER_NAMES = ['Modeste', 'Confortable', 'Aisé', 'Luxueux'];
/* Le loyer suit le niveau de vie : plus on a, plus on loue grand ; colocation = /2, grand logement = +40% */
function rentFor(s) {
  let base = 850 * countryOf(s).costOfLiving * (1 + lifestyleTier(s) * 0.7);
  if (s.flags && s.flags.coloc) base /= 2;
  if (s.flags && s.flags.biggerFlat) base *= 1.4;
  return Math.round(base / 10) * 10;
}
function freelanceGain(s) { return Math.round((150 + s.player.skills * 8) * (0.8 + rand() * 0.5)); }
function startupCost(s) { return Math.round(5000 * countryOf(s).costOfLiving / 100) * 100; }
function loanAmount(s) { return Math.round((2000 + s.player.reputation * 100) / 100) * 100; }
function propertyPrice(s) { return Math.round(60 * (countryOf(s).pricePerSqm || 4000) / 100) * 100; }
function childCost(s) { return Math.round(600 * countryOf(s).costOfLiving); }
function carPrice(s) { return Math.round(8000 * countryOf(s).costOfLiving / 100) * 100; }
function newCompany(s) {
  const names = ['NovaCorp','PixelWorks','GreenLeaf','UrbanGo','DataForge','Skyline Labs','BoldIdeas','NextWave','Lumina','Vertex'];
  return { name: s.companyName || pick(names), cash: 0, employees: 0, rd: 1, marketing: 1, value: startupCost(s), angelShare: 0, monthlyRevenue: 0, hq: null };
}
function totalWealth(s) {
  let w = s.player.money + (s.company ? s.company.cash + s.company.value * (1 - (s.company.angelShare || 0)) : 0) - (s.loan || 0) + (s.pension || 0);
  (s.properties || []).forEach(p => w += p.value);
  (s.stocks || []).forEach(st => w += st.shares * st.price);
  (s.cryptos || []).forEach(c => w += c.amount * c.price);
  if (s.car) w += s.car.value;
  return w;
}
function stockById(id) { return STOCKS.find(x => x.id === id); }
function cryptoById(id) { return CRYPTOS.find(x => x.id === id); }

function rand() { return Math.random(); }
function randInt(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return sign + Math.abs(Math.round(n)).toLocaleString('fr-FR') + ' €';
}
