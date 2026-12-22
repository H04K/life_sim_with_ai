/* ============================================================
   LIFE 2.0 — V2 — Données du jeu
   ============================================================ */

const COUNTRIES = [
  { id: 'fr', flag: '🇫🇷', name: 'France — Paris',        costOfLiving: 1.0,  opportunity: 0.7,  tax: 0.8,  healthcare: 0.9,  stability: 0.9,
    desc: `Équilibre correct. Aides sociales, marché du travail protégé.` },
  { id: 'us', flag: '🇺🇸', name: 'USA — San Francisco',   costOfLiving: 1.5,  opportunity: 1.4, tax: 0.7,  healthcare: 0.55, stability: 0.8,
    desc: `Eldorado des startups, salaires hauts... mais santé chère et précarité.` },
  { id: 'uk', flag: '🇬🇧', name: 'UK — Londres',          costOfLiving: 1.35, opportunity: 1.1, tax: 0.7,  healthcare: 0.85, stability: 0.85,
    desc: `Place financière mondiale, cosmopolitain, loyers explosifs.` },
  { id: 'de', flag: '🇩🇪', name: 'Allemagne — Berlin',    costOfLiving: 0.95, opportunity: 0.95, tax: 0.75, healthcare: 0.9,  stability: 0.95,
    desc: `Économie solide, culture engineering, coût contenu.` },
  { id: 'jp', flag: '🇯🇵', name: 'Japon — Tokyo',         costOfLiving: 1.3,  opportunity: 0.8,  tax: 0.75, healthcare: 0.95, stability: 1.0,
    desc: `Excellence tech, discipline, pression sociale forte.` },
  { id: 'th', flag: '🇹🇭', name: 'Thaïlande — Bangkok',  costOfLiving: 0.45, opportunity: 0.75, tax: 0.95, healthcare: 0.6,  stability: 0.6,
    desc: `Nomade-friendly, pas cher, soins moyens.` },
  { id: 'br', flag: '🇧🇷', name: 'Brésil — São Paulo',    costOfLiving: 0.55, opportunity: 0.85, tax: 0.65, healthcare: 0.6,  stability: 0.5,
    desc: `Marché immense, entrepreneuriat dynamique, inégalités.` },
  { id: 'ae', flag: '🇦🇪', name: 'EAU — Dubaï',           costOfLiving: 0.9,  opportunity: 1.2,  tax: 1.0,  healthcare: 0.85, stability: 0.8,
    desc: `Zéro impôt, business-friendly, hub international.` },
  { id: 'sg', flag: '🇸🇬', name: 'Singapour',             costOfLiving: 1.25, opportunity: 1.25, tax: 0.95, healthcare: 0.95, stability: 0.98,
    desc: `Hub asiatique ultra-efficace, cher mais sûr.` },
  { id: 'pt', flag: '🇵🇹', name: 'Portugal — Lisbonne',   costOfLiving: 0.65, opportunity: 0.6,  tax: 0.85, healthcare: 0.8,  stability: 0.9,
    desc: `Douceur de vivre, coût bas, moins d'opportunités corporate.` },
  { id: 'in', flag: '🇮🇳', name: 'Inde — Bangalore',      costOfLiving: 0.35, opportunity: 1.0,  tax: 0.8,  healthcare: 0.5,  stability: 0.6,
    desc: `Silicon Valley de l'Inde, salaires bas, opportunités tech folles.` },
  { id: 'ng', flag: '🇳🇬', name: 'Nigeria — Lagos',       costOfLiving: 0.4,  opportunity: 0.8,  tax: 0.6,  healthcare: 0.4,  stability: 0.4,
    desc: `Plus grande économie d'Afrique, opportunités énormes, risques élevés.` },
  { id: 'ca', flag: '🇨🇦', name: 'Canada — Toronto',      costOfLiving: 1.1,  opportunity: 0.85, tax: 0.75, healthcare: 0.9,  stability: 0.95,
    desc: `Sérénité, nature, opportunités tech croissantes.` },
  { id: 'au', flag: '🇦🇺', name: 'Australie — Sydney',    costOfLiving: 1.3,  opportunity: 0.85, tax: 0.7,  healthcare: 0.9,  stability: 0.95,
    desc: `Qualité de vie top, salaires hauts, loin de tout.` },
  { id: 'es', flag: '🇪🇸', name: 'Espagne — Barcelone',   costOfLiving: 0.75, opportunity: 0.7,  tax: 0.75, healthcare: 0.85, stability: 0.8,
    desc: `Soleil, vie sociale riche, chômage des jeunes élevé.` },
  { id: 'ke', flag: '🇰🇪', name: 'Kenya — Nairobi',       costOfLiving: 0.45, opportunity: 0.75, tax: 0.7,  healthcare: 0.5,  stability: 0.55,
    desc: `Silicon Savannah africaine, entrepreneuriat mobile money.` },
  { id: 'mx', flag: '🇲🇽', name: 'Mexique — Mexico',      costOfLiving: 0.6,  opportunity: 0.75, tax: 0.7,  healthcare: 0.6,  stability: 0.6,
    desc: `Proximité US, coût bas, scène startup en croissance.` },
  { id: 'vn', flag: '🇻🇳', name: 'Vietnam — Hô Chi Minh', costOfLiving: 0.4,  opportunity: 0.85, tax: 0.85, healthcare: 0.6,  stability: 0.75,
    desc: `Usine du monde devenue tech hub, coût de vie mini.` },
];

const SITUATIONS = [
  { id: 'poor',   emoji: '🎒', name: 'Démunis',        startMoney: 500,    desc: `Presque rien. Survie d'abord.` },
  { id: 'debt',   emoji: '💳', name: 'Endetté',        startMoney: -3000,  desc: `Des dettes à rembourser. Pression.` },
  { id: 'middle', emoji: '🏠', name: 'Classe moyenne', startMoney: 8000,   desc: `Une vie stable, un petit pécule.` },
  { id: 'rich',   emoji: '💎', name: 'Aisé',           startMoney: 60000,  desc: `Un bon capital de départ.` },
  { id: 'random', emoji: '🎲', name: 'Surprise !',     startMoney: null,   desc: `Laisse le hasard décider de ta naissance.` },
];

const BACKSTORIES = [
  `Tu grandis dans un petit appartement, entre les factures et les rêves.`,
  `Tes parents t'ont tout donné... ou presque. Rien n'est acquis.`,
  `Famille nombreuse, débrouille obligatoire. Tu as appris tôt que rien n'est gratuit.`,
  `Bourse d'études, petits boulots, mais une envie folle de t'en sortir.`,
  `Ton oncle t'a laissé un peu d'argent. Une chance... ou une responsabilité.`,
  `Tu as quitté le foyer jeune. Autonomie brutale, liberté totale.`,
  `Famille aisée mais exigeante : réussir, c'est la seule option.`,
  `Crise familiale, tu dois tout assumer seul(e) du jour au lendemain.`,
];

const START_AGE_MIN = 18, START_AGE_MAX = 45, DEATH_AGE = 85;
const EVENT_COOLDOWN = 5; // mois avant qu'un même événement puisse retomber

/* ============================================================
   ÉVÉNEMENTS — chaque choix a des conséquences visibles (deltas)
   ============================================================ */
const EVENTS = [
  // ---------- EMPLOI ----------
  {
    id: 'job_offer', tag: '💼 Emploi', weight: s => s.job ? 1 : 16,
    text: () => `Une entreprise ${pick(['tech','de conseil','industrielle','de logistique','éditoriale'])} te contacte. Ton profil intéresse ${pick(['les RH','le fondateur','un chasseur de têtes'])}.`,
    choices: [
      { label: '✅ Accepter le poste', hint: s => `Salaire ~${fmtMoney(salaryFor(s))}/mois`, apply: s => { s.job = { salary: salaryFor(s), title: pick(['Développeur','Consultant','Chef de projet','Commercial','Designer']) }; s.player.reputation += 3; s.player.happiness += 2; return `Tu signes comme ${s.job.title}. Salaire : ${fmtMoney(s.job.salary)}/mois.`; } },
      { label: '🤝 Refuser mais négocier', hint: '50/50', apply: s => { if (rand() < 0.5) { const sal = Math.round(salaryFor(s) * 1.15); s.job = { salary: sal, title: 'Négociateur' }; s.player.skills += 3; return `Négociation réussie : ${fmtMoney(sal)}/mois !`; } s.player.happiness -= 3; return `L'employeur campe sur ses positions. Tu restes sans emploi, amer.`; } },
      { label: '❌ Refuser', hint: 'Tu vise plus haut', apply: s => { if (rand() < 0.35) { const sal = Math.round(salaryFor(s) * 1.3); s.job = { salary: sal, title: pick(['Manager','Architecte','Directeur']) }; s.player.reputation += 5; return `Bonne intuition ! Poste senior décroché : ${fmtMoney(sal)}/mois.`; } s.player.skills += 2; return `Rien de mieux pour l'instant. Tu continues à chercher (Skills +2).`; } },
    ],
  },
  {
    id: 'job_review', tag: '💼 Travail', weight: s => s.job ? 10 : 0, condition: s => !!s.job,
    text: s => `C'est l'entretien annuel chez ${pick(['ton boss','les RH','le comité de direction'])}. On évalue ton travail de ces derniers mois.`,
    choices: [
      { label: 'Demander une augmentation', hint: s => `Actuellement ${fmtMoney(s.job.salary)}/mois`, apply: s => { const r = rand() + s.player.skills / 200; if (r > 0.45) { const old = s.job.salary; s.job.salary = Math.round(old * (1.08 + s.player.skills / 500)); s.player.happiness += 6; return `🎉 Augmentation accordée : ${fmtMoney(old)} → ${fmtMoney(s.job.salary)}/mois ! Bonheur +6.`; } s.player.happiness -= 4; return `Refusé. "On verra l'année prochaine." Bonheur -4.`; } },
      { label: 'Demander une promotion', hint: 'Nouveau poste', apply: s => { if (s.player.skills > 55 && rand() < 0.5) { s.job.title = 'Senior ' + s.job.title; s.job.salary = Math.round(s.job.salary * 1.25); s.player.skills += 5; s.player.reputation += 6; return `🚀 Promotion ! Nouveau poste : Senior ${s.job.title}, ${fmtMoney(s.job.salary)}/mois.`; } s.player.happiness -= 2; return `Pas de poste disponible pour l'instant. Bonheur -2.`; } },
      { label: 'Rester discret', hint: 'Sûr mais statique', apply: s => { s.player.happiness += 1; return `Entretien tranquille. Rien ne change.`; } },
    ],
  },
  {
    id: 'layoff_risk', tag: '⚠️ licenciement', weight: s => s.job ? 3 : 0, condition: s => !!s.job,
    text: () => `Des rumeurs de plan social courent dans ton entreprise. L'air est électrique.`,
    choices: [
      { label: 'Se rendre indispensable', hint: 'Skills +, mais santé -', apply: s => { s.player.skills += 4; s.player.health -= 4; if (rand() < 0.7) { s.player.reputation += 3; return `Tes collègues te voient comme un pilier. Tu es sauvé. Réputation +3.`; } const severance = Math.round(s.job.salary * 2); s.job = null; s.player.money += severance; return `💼 Licenciement malgré tout... mais indemnité de ${fmtMoney(severance)}.`; } },
      { label: 'Préparer un plan B', hint: 'Recherche en parallèle', apply: s => { if (rand() < 0.5) { const sal = salaryFor(s); s.job = { salary: Math.round(sal * 1.1), title: s.job.title }; return `Tu trouves mieux ailleurs avant même le plan social : ${fmtMoney(s.job.salary)}/mois.`; } s.player.skills += 3; return `Tu renforces ton CV. Skills +3. Le licenciement finit par tomber.`; s.player.happiness -= 3; s.job = null; return null; } },
    ],
  },

  // ---------- QUOTIDIEN / LOGEMENT ----------
  {
    id: 'rent', tag: '🏠 Loyer', weight: 22, condition: s => !s.ownsHome,
    text: s => `Le propriétaire réclame le loyer de ${countryOf(s).name.split('—')[0].trim()}.`,
    choices: [
      { label: '💸 Payer le loyer', hint: s => `-${fmtMoney(rentFor(s))}/mois`, apply: s => { s.money -= rentFor(s); return `Loyer payé : -${fmtMoney(rentFor(s))}.`; } },
      { label: '🤝 Négocier une réduction', hint: '30% de réussite', apply: s => { if (rand() < 0.3) { const r = Math.round(rentFor(s) * 0.7); s.money -= r; s.player.happiness += 2; return `Le proprio accepte temporairement : -${fmtMoney(r)}.`; } s.player.happiness -= 4; s.money -= rentFor(s); return `Refus sec. Tu paies plein pot et le proprio te déteste (-${fmtMoney(rentFor(s))}, Bonheur -4).`; } },
    ],
  },
  {
    id: 'move_country', tag: '✈️ Déménagement', weight: s => 6, condition: s => true,
    text: s => `Une opportunité te tente ailleurs : ${pick(COUNTRIES.filter(c => c.id !== s.player.country).map(c => c.flag + ' ' + c.name))}.`,
    choices: [
      { label: '📦 Déménager !', hint: s => `Coût du déménagement : -${fmtMoney(1500 * countryOf(s).costOfLiving)}`, apply: s => { const c = Math.round(1500 * countryOf(s).costOfLiving); s.player.money -= c; s.player.country = pick(COUNTRIES.filter(x => x.id !== s.player.country)).id; if (s.job && rand() < 0.6) { s.job = null; } s.player.happiness += 6; s.player.reputation = Math.max(0, s.player.reputation - 5); return `🌍 Nouveau départ dans ${countryOf(s).flag} ${countryOf(s).name} ! (-${fmtMoney(c)})${s.job ? '' : ' Tu as perdu ton emploi en partant.'} Bonheur +6.`; } },
      { label: '🏠 Rester', hint: 'La stabilité a du valeur', apply: s => { s.player.happiness += 2; return `Tu restes. Parfois, rester c'est aussi un choix. Bonheur +2.`; } },
    ],
  },
  {
    id: 'real_estate', tag: '🏡 Achat immobilier', weight: s => (!s.ownsHome && s.player.money > 15000) ? 10 : 2, condition: s => !s.ownsHome,
    text: () => `Un bien est en vente près de chez toi : ${pick(['un studio','un 2-pièces','une petite maison avec jardin','un appartement louable'])}.`,
    choices: [
      { label: '🏠 Acheter pour y vivre', hint: s => `-${fmtMoney(propertyPrice(s))}`, condition: s => s.player.money >= propertyPrice(s), apply: s => { const p = propertyPrice(s); s.player.money -= p; s.ownsHome = true; s.homeValue = p; s.player.happiness += 8; s.flags.boughtHome = true; return `🏠 Bien acheté pour ${fmtMoney(p)} ! Fini le loyer. Bonheur +8.`; } },
      { label: '🏢 Acheter pour louer', hint: s => `-${fmtMoney(Math.round(propertyPrice(s)*0.8))}`, condition: s => s.player.money >= propertyPrice(s) * 0.8, apply: s => { const p = Math.round(propertyPrice(s) * 0.8); s.player.money -= p; s.rentalIncome = (s.rentalIncome || 0) + Math.round(p * 0.006); s.flags.rental = true; return `🏢 Bien locatif acquis pour ${fmtMoney(p)}. Revenu locatif : +${fmtMoney(Math.round(p*0.006))}/mois.`; } },
      { label: '⏳ Attendre', hint: 'Rien', apply: s => `Tu préfères attendre d'avoir plus de capital.` },
    ],
  },

  // ---------- SANTÉ ----------
  {
    id: 'health_check', tag: '❤️ Santé', weight: s => s.player.health < 45 ? 30 : 8,
    text: s => s.player.health < 45
      ? `Tu te sens vraiment mal. Vertiges, fatigue chronique... Ton corps réclame de l'attention.`
      : `Un bilan de santé de routine.`,
    choices: [
      { label: '🩺 Aller chez le médecin', hint: s => `~${fmtMoney(80 * (1.5 - countryOf(s).healthcare))}`, apply: s => { const c = Math.round(80 * (1.5 - countryOf(s).healthcare)); s.player.money -= c; s.player.health = Math.min(100, s.player.health + 18); return `Consultation : -${fmtMoney(c)}. Santé +18.`; } },
      { label: '💊 Ignorer, ça ira mieux', hint: 'Gratuit mais risqué', apply: s => { if (rand() < 0.5) { s.player.health = Math.max(5, s.player.health - 15); return `Mauvaise idée. Santé -15.`; } s.player.health = Math.min(100, s.player.health + 5); return `Finalement ça passe. Santé +5.`; } },
      { label: '🏃 Faire du sport', hint: 'Gratuit, lent, efficace', apply: s => { s.player.health = Math.min(100, s.player.health + 8); s.player.happiness += 3; s.flags.sporty = true; return `Sport régulier : Santé +8, Bonheur +3.`; } },
    ],
  },
  {
    id: 'illness', tag: '🤒 Maladie', weight: s => s.player.health < 60 ? 16 : 5,
    text: () => pick([`Grippe carabinée.`,`Migraine atroce depuis 3 jours.`,`Intoxication alimentaire.`,`Grosse fatigue qui traîne.`,`Allergie saisonnière violente.`]),
    choices: [
      { label: '💊 Se soigner', hint: s => `-${fmtMoney(Math.round(50 * (1.5 - countryOf(s).healthcare)))}`, apply: s => { const c = Math.round(50 * (1.5 - countryOf(s).healthcare)); s.player.money -= c; s.player.health = Math.min(100, s.player.health + 12); return `Soins : -${fmtMoney(c)}. Santé +12.`; } },
      { label: '😷 Travailler quand même', hint: 'Gratuit mais risqué', apply: s => { if (rand() < 0.5) { s.player.health = Math.max(5, s.player.health - 12); return `Tu forces. Santé -12, et tu risques de contaminer tout le monde.`; } s.player.health = Math.min(100, s.player.health + 3); return `Tu tiens le coup. Santé +3.`; } },
    ],
  },
  {
    id: 'burnout', tag: '🔥 Burnout', weight: s => (s.job && s.player.health < 35) ? 20 : 0, condition: s => !!s.job,
    text: () => `Tu ne dors plus, tu rêves de deadlines. Ton corps et ton esprit crient stop.`,
    choices: [
      { label: '🛑 Arrêt maladie', hint: 'Santé +20 mais carrière -', apply: s => { s.player.health = Math.min(100, s.player.health + 20); s.player.reputation -= 3; s.player.happiness += 5; return `Tu t'arrêtes. Santé +20, Bonheur +5, mais ta réputation en prend un coup (-3).`; } },
      { label: '💪 Continuer à fond', hint: 'Santé -15, Skills +3', apply: s => { s.player.health = Math.max(5, s.player.health - 15); s.player.skills += 3; return `Tu encaisses. Santé -15 mais tu progresses (Skills +3). Jusqu'à quand ?`; } },
    ],
  },

  // ---------- SOCIAL / AMOUR ----------
  {
    id: 'meet_someone', tag: '💕 Rencontre', weight: s => !s.partner ? 12 : 2,
    condition: s => !s.partner,
    text: () => pick([`Tu as flashé sur quelqu'un au café.`,`Un ami commun te présente quelqu'un qui te plaît.`,`Une appli de rencontre te matche avec un profil intéressant.`,`Ton voisin / ta voisine n'est pas indifférent(e)...`]) ,
    choices: [
      { label: '💘 Aller vers cette personne', hint: 'Risque émotionnel', apply: s => { const r = rand(); if (r < 0.6) { s.partner = { name: pick(['Léa','Marc','Sofia',' Karim','Emma','Lucas','Inès','Thomas','Awa','Hugo']), love: 40, income: 0 }; s.player.happiness += 12; s.flags.inLove = true; return `💕 C'est le début d'une belle histoire avec ${s.partner.name} ! Bonheur +12.`; } s.player.happiness -= 6; return `💔 Ça n'a pas matché. Bonheur -6.`; } },
      { label: '🚶 Rester célibataire', hint: 'Focus perso', apply: s => { s.player.skills += 2; return `Tu te concentres sur toi. Skills +2.`; } },
    ],
  },
  {
    id: 'couple_moment', tag: '💞 En couple', weight: s => s.partner ? 12 : 0, condition: s => !!s.partner,
    text: s => pick([
      `${s.partner.name} te propose un week-end surprise.`,
      `Petite dispute avec ${s.partner.name} sur ${pick(['les tâches ménagères','l\'argent','le temps passé ensemble','la belle-famille'])}.`,
      `${s.partner.name} a une grosse journée au travail.`,
    ]),
    choices: [
      { label: '💖 Être présent(e), écouter', hint: 'Amour +', apply: s => { s.partner.love = clamp(s.partner.love + 10, 0, 100); s.player.happiness += 8; return `Tu l'écoutes vraiment. Amour +10, Bonheur +8.`; } },
      { label: '😤 Être sec(he)', hint: 'Amour -', apply: s => { s.partner.love = clamp(s.partner.love - 12, 0, 100); s.player.happiness -= 5; return `Tension dans le couple. Amour -12, Bonheur -5.`; } },
      { label: '🎁 Offrir un cadeau', hint: s => `-${fmtMoney(60 * countryOf(s).costOfLiving)}`, apply: s => { const c = Math.round(60 * countryOf(s).costOfLiving); s.player.money -= c; s.partner.love = clamp(s.partner.love + 8, 0, 100); s.player.happiness += 5; return `Un cadeau qui fait plaisir (-${fmtMoney(c)}). Amour +8, Bonheur +5.`; } },
    ],
  },
  {
    id: 'marriage_proposal', tag: '💍 Mariage', weight: s => (s.partner && s.partner.love > 60 && s.player.age > 21 && !s.married) ? 10 : 0,
    condition: s => !!s.partner && !s.married,
    text: s => `${s.partner.name} te regarde bizarrement depuis ce matin...`,
    choices: [
      { label: '💍 Dire OUI !', hint: s => `Coût de la cérémonie : ~${fmtMoney(Math.round(5000 * countryOf(s).costOfLiving))}`, condition: s => s.player.money > 5000 * countryOf(s).costOfLiving, apply: s => { const c = Math.round(5000 * countryOf(s).costOfLiving); s.player.money -= c; s.married = true; s.partner.love = 100; s.player.happiness += 20; s.flags.married = true; return `💒 MARIAGE ! Cérémonie à ${fmtMoney(c)}. ${s.partner.name} est aux anges. Amour = 100, Bonheur +20 !`; } },
      { label: '🤔 Demander du temps', hint: 'Amour -5', apply: s => { s.partner.love = clamp(s.partner.love - 5, 0, 100); s.player.happiness -= 3; return `Tu hésites. ${s.partner.name} est vexé(e). Amour -5.`; } },
      { label: '❌ Refuser', hint: 'Rupture probable', apply: s => { if (rand() < 0.5) { s.flags.brokenHeart = true; s.partner = null; s.player.happiness -= 15; return `💔 ${'Rupture. Tu as le cœur brisé. Bonheur -15.'}`; } s.partner.love = clamp(s.partner.love - 10, 0, 100); return `Tu refuses doucement. Amour -10.`; } },
    ],
  },
  {
    id: 'baby_project', tag: '👶 Projet bébé', weight: s => ((s.married || (s.partner && s.partner.love > 70)) && s.player.age < 45 && s.children.length === 0) ? 8 : 0,
    condition: s => s.married || (s.partner && s.partner.love > 70),
    text: s => `${s.partner ? s.partner.name + ' te' : 'Tu te'} parles d'agrandir la famille...`,
    choices: [
      { label: '👶 On essaie !', hint: 'Une grossesse démarre', apply: s => { s.pregnant = 9; s.partner && (s.partner.love = clamp(s.partner.love + 5, 0, 100)); s.player.happiness += 10; s.flags.wantsBaby = true; return `👶 Une grossesse commence ! Dans 9 mois... Bonheur +10.`; } },
      { label: '⏳ Pas tout de suite', hint: 'Rien', apply: s => { s.player.happiness += 1; return `Vous décidez d'attendre. Bonheur +1.`; } },
    ],
  },
  {
    id: 'child_event', tag: '🧒 Enfants', weight: s => s.children.length > 0 ? 14 : 0, condition: s => s.children.length > 0,
    text: s => pick(s.children.map(c => `${c.name} (${c.age} ans)`)) + ` ${pick(['a eu une bonne note','est malade','veut un nouveau jeu vidéo','a cassé la fenêtre du voisin','a un spectacle à l\'école'])}.`,
    choices: [
      { label: '❤️ T\'occuper de tout', hint: 'Temps + amour', apply: s => { s.player.happiness += 6; s.children.forEach(c => c.love = clamp((c.love||50) + 4, 0, 100)); s.player.health -= 2; return `Tu passes du temps avec tes enfants. Bonheur +6, Santé -2 (fatigue).`; } },
      { label: '💸 Gâter / payer', hint: s => `-${fmtMoney(Math.round(100 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(100 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness += 4; return `Tu payes (-${fmtMoney(c)}). Bonheur +4.`; } },
      { label: '📵 Laisser se débrouiller', hint: 'Risqué', apply: s => { if (rand() < 0.5) { s.player.happiness += 2; return `Ça se passe bien. Bonheur +2.`; } s.children.forEach(c => c.love = clamp((c.love||50) - 8, 0, 100)); s.player.happiness -= 6; return `Mauvaise ambiance à la maison. Enfants mécontents, Bonheur -6.`; } },
    ],
  },
  {
    id: 'divorce', tag: '💔 Séparation', weight: s => (s.married && s.partner && s.partner.love < 25) ? 15 : 0, condition: s => !!s.married,
    text: s => `Ça fait des mois que ${s.partner.name} et toi ne vous parlez plus. Le silence pèse.`,
    choices: [
      { label: '💔 Accepter la séparation', hint: 'Coûteux', apply: s => { const c = Math.round(8000 * countryOf(s).costOfLiving); s.player.money -= c; s.married = false; if (rand() < 0.5 && s.children.length > 0) { s.flags.custody = true; } s.partner = null; s.player.happiness -= 12; s.flags.divorced = true; return `💔 Divorce prononcé (-${fmtMoney(c)})${s.flags.custody ? ', garde des enfants' : ''}. Bonheur -12.`; } },
      { label: '🕊️ Tenter une thérapie de couple', hint: s => `-${fmtMoney(Math.round(800 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(800 * countryOf(s).costOfLiving); s.player.money -= c; if (rand() < 0.55) { s.partner.love = clamp(s.partner.love + 30, 0, 100); s.player.happiness += 8; return `💞 La thérapie fonctionne ! Amour +30, Bonheur +8.`; } s.partner.love = clamp(s.partner.love - 10, 0, 100); s.player.happiness -= 8; return `Trop tard. La thérapie échoue (-${fmtMoney(c)}). Amour -10.`; } },
    ],
  },

  // ---------- ARGENT / INVESTISSEMENTS ----------
  {
    id: 'invest_offer', tag: '📈 Investissement', weight: s => s.player.money > 500 ? 10 : 0,
    text: () => pick([
      `Un ami te propose d'investir dans ${pick(['une appli de livraison','un food truck','une crypto prometteuse','une plantation','un bar à thème'])}.`,
      `Ton banquier te propose un fonds ${pick(['diversifié','immobilier','tech'])} à ${randInt(3, 9)}%/an.`,
      `Un ${pick(['terrain','appartement','local commercial'])} est à saisir "rapidement".`,
    ]),
    choices: [
      { label: '💵 Investir 1 000 €', hint: '-1 000 €', apply: s => { s.player.money -= 1000; const r = rand(); if (r < 0.35) { const g = Math.round(1000 * (1 + randInt(10, 60) / 100)); s.player.money += g; s.player.skills += 3; return `🎉 Coup de chance ! Tu récupères ${fmtMoney(g)} (gain net +${fmtMoney(g - 1000)}). Skills +3.`; } if (r < 0.7) { s.player.money += 1000; return `😐 Neutre : tu récupères tes 1 000 €.`; } s.player.money += 200; s.player.happiness -= 4; return `💸 Mauvais investissement : tu ne récupères que 200 €. Bonheur -4.`; } },
      { label: '🚀 Investir 10 000 €', hint: 'Gros gain ou grosse perte', condition: s => s.player.money > 12000, apply: s => { s.player.money -= 10000; const r = rand(); if (r < 0.3) { const g = Math.round(10000 * (1 + randInt(50, 200) / 100)); s.player.money += g; s.player.reputation += 8; return `🚀 JACKPOT ! Revente à ${fmtMoney(g)} ! Réputation +8.`; } if (r < 0.6) { const g = Math.round(10000 * (1 - randInt(10, 40) / 100)); s.player.money += g; return `😬 Perte partielle : ${fmtMoney(g)} récupérés.`; } return `🔥 Catastrophe. Les 10 000 € partis en fumée.`; } },
      { label: '🚫 Refuser', hint: 'Prudence', apply: s => { s.player.happiness += 2; return `Tu refuses poliment. Bonheur +2.`; } },
    ],
  },
  {
    id: 'scam', tag: '⚠️ Arnaque', weight: s => 4 + (100 - s.player.skills) / 15,
    text: () => pick([
      `Un "prince" étranger te promet une fortune contre un petit virement...`,
      `Email : "Félicitations, vous avez gagné un iPhone !" Clique ici.`,
      `Appel : "votre banque a détecté une fraude, donnez vos codes".`,
      `Un faux support technique veut "réparer" ton ordinateur à distance.`,
    ]),
    choices: [
      { label: '🛡️ Ne pas tomber dans le piège', hint: 'Vigilance', apply: s => { s.player.skills += 2; return `Tu flaires l'arnaque. Skills +2. Ouf.`; } },
      { label: '😬 Te laisser tenter...', hint: 'Très dangereux', apply: s => { const loss = Math.round(Math.min(s.player.money * 0.3 + 100, Math.max(0, s.player.money))); s.player.money -= loss; s.player.happiness -= 8; return `💸 ARNAQUÉ ! Tu perds ${fmtMoney(loss)}. Bonheur -8.`; } },
    ],
  },
  {
    id: 'lottery', tag: '🎰 Loterie', weight: 6, condition: s => s.player.money > 10,
    text: () => `Le buraliste te tend un ticket : "Allez, aujourd'hui c'est peut-être ton jour."`,
    choices: [
      { label: '🎟️ Acheter un ticket (10 €)', hint: 'Rêve éveillé', apply: s => { s.player.money -= 10; if (rand() < 0.03) { const g = randInt(5000, 50000); s.player.money += g; s.player.happiness += 15; return `🎰🎰 GAGNANT !! +${fmtMoney(g)} !!! Bonheur +15 !`; } s.player.happiness += 1; return `Rien. 10 € de perdus... mais l'espoir fait vivre.`; } },
      { label: '🚭 Ne pas jouer', hint: 'Rationnel', apply: s => { s.player.happiness += 1; return `Tu préfères garder tes 10 €. Sage.`; } },
    ],
  },
  {
    id: 'inheritance', tag: '💌 Héritage', weight: 4,
    text: () => pick([`Un notaire t'appelle : un oncle éloigné vient de décéder.`,`Une cousine que tu connais à peine te lègue quelque chose.`]),
    choices: [
      { label: '📜 Accepter l\'héritage', hint: 'Gros +', apply: s => { const g = randInt(2000, 40000); s.player.money += g; s.player.happiness += 6; s.flags.inherited = true; return `💌 Héritage reçu : +${fmtMoney(g)}. Bonheur +6.`; } },
      { label: '🙏 Refuser par principe', hint: 'Karma', apply: s => { s.player.happiness += 3; s.player.reputation += 2; return `Tu refuses. Bonheur +3, Réputation +2.`; } },
    ],
  },
  {
    id: 'tax_audit', tag: '🧾 Contrôle fiscal', weight: s => totalWealth(s) > 100000 ? 6 : 1,
    text: () => `Un courrier officiel : l'administration fiscale veut vérifier tes déclarations.`,
    choices: [
      { label: '🤝 Coopérer pleinement', hint: 'Légal mais stressant', apply: s => { const fine = rand() < 0.3 ? Math.round(totalWealth(s) * 0.02) : 0; s.player.money -= fine; s.player.happiness -= 5; return fine > 0 ? `🧾 Redressement : -${fmtMoney(fine)}. Bonheur -5.` : `✅ Contrôle clean. Rien à payer, juste du stress.`; } },
      { label: '🙈 Tenter de cacher', hint: 'Très risqué', apply: s => { if (rand() < 0.6) { const fine = Math.round(totalWealth(s) * 0.08); s.player.money -= fine; s.player.happiness -= 12; s.flags.fraud = true; return `🚨 Fraude détectée ! Amende salée : -${fmtMoney(fine)}. Bonheur -12.`; } s.player.happiness += 2; return `Tu t'en sors cette fois. Ouf.`; } },
    ],
  },
  {
    id: 'market_crash', tag: '📉 Crise', weight: () => 5,
    text: () => pick([`Mauvaise nouvelle : les marchés s'effondrent.`,`Crise économique mondiale, les investisseurs paniquent.`,`Une bulle spéculative vient d'éclater.`]),
    choices: [
      { label: '📉 Tout vendre en panique', hint: 'Verrouille les pertes', apply: s => { if (s.company) { s.company.value = Math.round(s.company.value * 0.7); return `📉 Panique générale : ta boîte perd 30% de valeur.`; } s.player.money = Math.round(s.player.money * 0.95); return `Tu réduis ton exposition. -5% de ton cash.`; } },
      { label: '🦁 Acheter au plus bas', hint: s => s.player.money > 2000 ? 'Risqué, potentiellement génial' : 'Tu n\'as pas les moyens', condition: s => s.player.money > 2000, apply: s => { s.player.money -= 2000; if (rand() < 0.6) { const g = 3600; s.player.money += g; return `🚀 Rebond incroyable ! +${fmtMoney(g)}.`; } return `Le marché continue de chuter. Tes 2 000 € fondent.`; } },
      { label: '🧘 Ne rien faire', hint: 'Attendre', apply: s => { if (s.company) s.company.value = Math.round(s.company.value * 0.92); s.player.happiness -= 2; return `Tu attends que ça passe${s.company ? ' (ta boîte perd 8% de valeur)' : ''}. Bonheur -2.`; } },
    ],
  },

  // ---------- CARRIÈRE / SKILLS ----------
  {
    id: 'training', tag: '📚 Formation', weight: () => 10,
    text: () => `Une formation certifiante est disponible : ${pick(['management','data science','marketing digital','finance','négociation','design UX'])}.`,
    choices: [
      { label: '🎓 Suivre la formation (150 €)', hint: '-150 €, Skills +8', apply: s => { s.player.money -= 150; s.player.skills = clamp(s.player.skills + 8, 0, 100); s.flags.studied = true; return `Certification obtenue. Skills +8.`; } },
      { label: '📺 Auto-formation gratuite', hint: 'Skills +3', apply: s => { s.player.skills = clamp(s.player.skills + 3, 0, 100); return `YouTube power. Skills +3.`; } },
      { label: '❌ Pas le temps', hint: 'Rien', apply: s => `Tu zappes.` },
    ],
  },
  {
    id: 'freelance', tag: '💻 Freelance', weight: s => s.player.skills > 30 ? 12 : 4,
    text: () => `Un client a vu ton profil et propose une mission de ${pick(['développement','design','rédaction','consulting','traduction'])}.`,
    choices: [
      { label: '✅ Accepter', hint: s => `Gain ~${fmtMoney(freelanceGain(s))}`, apply: s => { const g = freelanceGain(s); s.player.money += g; s.player.skills = clamp(s.player.skills + 2, 0, 100); s.player.happiness += 2; return `Mission livrée : +${fmtMoney(g)}. Skills +2.`; } },
      { label: '❌ Refuser', hint: 'Focus', apply: s => { s.player.happiness -= 1; return `Tu refuses.`; } },
    ],
  },
  {
    id: 'networking', tag: '🤝 Réseau', weight: () => 9,
    text: () => `Un afterwork pro / meetup est organisé dans ta ville.`,
    choices: [
      { label: '🍷 Y participer', hint: s => `-${fmtMoney(Math.round(30 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(30 * countryOf(s).costOfLiving); s.player.money -= c; s.player.reputation = clamp(s.player.reputation + 6, 0, 100); s.player.skills += 2; s.player.happiness += 3; return `Contacts intéressants ! -${fmtMoney(c)}. Réputation +6, Skills +2.`; } },
      { label: '🏠 Rester chez toi', hint: 'Gratuit', apply: s => { s.player.happiness += 2; return `Soirée tranquille. Bonheur +2.`; } },
    ],
  },
  {
    id: 'side_hustle', tag: '🛠️ Side project', weight: () => 10,
    text: () => `Le week-end, tu pourrais bricoler ${pick(['des meubles','des sites web','des gâteaux','des cours particuliers'])} pour arrondir les fins de mois.`,
    choices: [
      { label: '🔨 Y consacrer du temps', hint: s => `+~${fmtMoney(50 + s.player.skills)}`, apply: s => { const g = Math.round(50 + s.player.skills); s.player.money += g; s.player.skills += 1; s.player.health -= 2; return `+${fmtMoney(g)} gagnés. Skills +1, Santé -2.`; } },
      { label: '😴 Te reposer', hint: 'Santé +5', apply: s => { s.player.health = Math.min(100, s.player.health + 5); s.player.happiness += 4; return `Week-end reposant. Santé +5, Bonheur +4.`; } },
    ],
  },
  {
    id: 'bonus', tag: '💰 Prime', weight: s => s.job ? 8 : 3, condition: s => !!s.job,
    text: () => `Ton employeur annonce une prime exceptionnelle pour bons résultats.`,
    choices: [
      { label: '🎉 Accepter la prime', hint: s => `+${fmtMoney(Math.round(s.job.salary * 0.5))}`, apply: s => { const b = Math.round(s.job.salary * 0.5); s.player.money += b; s.player.happiness += 5; return `Prime de ${fmtMoney(b)} ! Bonheur +5.`; } },
    ],
  },

  // ---------- VOYAGES / LOISIRS ----------
  {
    id: 'travel', tag: '✈️ Voyage', weight: s => s.player.money > 400 ? 9 : 0,
    text: () => `Offre de dernière minute : ${pick(['3 jours à Lisbonne','une semaine en Thaïlande','un city-trip à New York','un road-trip en Patagonie','un safari au Kenya'])}.`,
    choices: [
      { label: '✈️ Partir !', hint: s => `-${fmtMoney(Math.round(500 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(500 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness += 14; s.player.health += 3; s.player.skills += 1; s.flags.traveled = true; return `✨ Voyage incroyable ! -${fmtMoney(c)}. Bonheur +14, Santé +3.`; } },
      { label: '💼 Rester travailler', hint: 'Capitaliser', apply: s => { s.player.skills += 2; return `Tu restes concentré. Skills +2.`; } },
    ],
  },
  {
    id: 'hobby', tag: '🎨 Loisir', weight: () => 8,
    text: () => `Tu as envie de te remettre à ${pick(['la photo','la musique','la cuisine','le jardinage','les échecs','l\'écriture'])}.`,
    choices: [
      { label: '🎨 Pratiquer', hint: 'Bonheur +, petit coût', apply: s => { const c = 30; s.player.money -= c; s.player.happiness += 7; s.player.health += 2; s.flags.creative = true; return `Tu crées. -${fmtMoney(c)}. Bonheur +7, Santé +2.`; } },
      { label: '😴 Pas maintenant', hint: 'Rien', apply: s => `Tu remets à plus tard.` },
    ],
  },
  {
    id: 'pet', tag: '🐶 Animal', weight: () => 5,
    text: () => `Tu passes devant un refuge. Un chien / un chat te regarde avec ces yeux-là...`,
    choices: [
      { label: '🐾 Adopter !', hint: 'Compagnie +, coût mensuel', apply: s => { s.pet = pick(['🐶 Rex','🐱 Minette','🐶 Bella','🐱 Félix']); s.player.happiness += 10; s.player.health += 2; s.flags.pet = true; return `🐾 ${s.pet} rejoint la famille ! Bonheur +10, Santé +2. (Coût mensuel : ~30 €)`; } },
      { label: '💙 Ne pas adopter', hint: 'Rien', apply: s => { s.player.happiness -= 2; return `Tu résistes... à peine. Bonheur -2.`; } },
    ],
  },

  // ---------- ENTREPRISE ----------
  {
    id: 'startup_idea', tag: '💡 Créer ma boîte', weight: s => (!s.company && s.player.skills > 40 && s.player.money > 1500) ? 22 : (s.company ? 0 : 3),
    condition: s => !s.company,
    text: s => `Depuis des semaines, une idée te trotte dans la tête : créer ${pick(['une appli de livraison locale','un SaaS de gestion pour PME','une marque de vêtements éco-responsables','une agence de marketing digital','un café avec espace coworking','une plateforme de freelances'])}.`,
    choices: [
      { label: '🚀 Lancer avec mon apport', hint: s => `Coût : ${fmtMoney(startupCost(s))}`, condition: s => s.player.money >= startupCost(s), apply: s => { const cost = startupCost(s); s.player.money -= cost; s.company = newCompany(s); s.company.cash = Math.round(cost * 0.5); s.flags.fundedSelf = true; return `🎉 "${s.company.name}" est créée avec ${fmtMoney(cost)} d'apport perso !`; } },
      { label: '🏦 Lancer avec un prêt bancaire', hint: s => `Emprunt ~${fmtMoney(loanAmount(s))} (taux selon réputation)`, condition: s => s.player.reputation > 25 && s.player.money > 500, apply: s => { const L = loanAmount(s); s.player.money += L; s.loan = (s.loan || 0) + L; s.company = newCompany(s); s.company.cash = L; s.flags.fundedLoan = true; return `🏦 Prêt de ${fmtMoney(L)} obtenu. "${s.company.name}" démarre endettée mais capitalisée.`; } },
      { label: '👼 Lancer avec un business angel', hint: s => `+${fmtMoney(loanAmount(s) * 2)} mais -20% de la boîte`, condition: s => s.player.reputation > 35, apply: s => { const L = loanAmount(s) * 2; s.player.money += Math.round(L * 0.3); s.company = newCompany(s); s.company.cash = L; s.company.angelShare = 0.2; s.flags.fundedAngel = true; return `👼 Un business angel investit ${fmtMoney(L)} contre 20% des parts. "${s.company.name}" décolle !`; } },
      { label: '🌍 Lancer via crowdfunding', hint: 'Beaucoup de petits dons, réputation +', condition: s => s.player.reputation > 15, apply: s => { const L = Math.round(loanAmount(s) * 0.5); s.player.money += L; s.company = newCompany(s); s.company.cash = L; s.player.reputation = clamp(s.player.reputation + 8, 0, 100); s.flags.fundedCrowd = true; return `🌍 Campagne crowdfunding réussie : +${fmtMoney(L)}. Réputation +8. "${s.company.name}" est lancée !`; } },
      { label: '🤔 Pas maintenant', hint: 'Réfléchir encore', apply: s => { s.player.happiness += 1; return `Tu remets à plus tard.`; } },
    ],
  },
  {
    id: 'company_decision', tag: '🏢 Décision CEO', weight: s => s.company ? 14 : 0, condition: s => !!s.company,
    text: s => pick([
      `Réunion de direction chez ${s.company.name} : faut-il pivot ?`,
      `Un gros contrat se présente mais exige toute l'équipe.`,
      `Le marché évolue : ${pick(['les clients veulent du remote','une nouvelle régulation arrive','la concurrence s\'intensifie'])}.`,
      `Tes employés réclament ${pick(['une augmentation','le télétravail','des stock-options','un 4e jour de congé'])}.`,
    ]),
    choices: [
      { label: '✅ Accepter / investir', hint: 'Trésorerie -, potentiel +', apply: s => { const cost = Math.min(s.company.cash, Math.round(1500 * countryOf(s).costOfLiving)); s.company.cash -= cost; if (rand() < 0.6) { s.company.value += cost * 2; s.company.marketing += 1; s.player.happiness += 4; return `Décision payante : -${fmtMoney(cost)} de trésorerie, boîte valorisée +${fmtMoney(cost * 2)} !`; } s.player.happiness -= 3; return `La décision se révèle moyenne (-${fmtMoney(cost)}). Bonheur -3.`; } },
      { label: '❌ Refuser / temporiser', hint: 'Économie', apply: s => { s.company.value = Math.round(s.company.value * 0.98); s.player.happiness += 1; return `Tu joues la prudence. La boîte stagne un peu (-2% de valeur).`; } },
    ],
  },
  {
    id: 'competitor_attack', tag: '⚔️ Concurrent', weight: s => s.company ? 8 : 0, condition: s => !!s.company,
    text: s => `Un concurrent agressif lance une guerre des prix contre ${s.company.name}.`,
    choices: [
      { label: '⚔️ Riposter (marketing massif)', hint: 'Trésorerie -', apply: s => { const c = Math.min(s.company.cash, 2000); s.company.cash -= c; s.company.marketing += 2; if (rand() < 0.55) { s.company.value = Math.round(s.company.value * 1.1); return `⚔️ Ta riposte paye ! -${fmtMoney(c)}, boîte +10% de valeur.`; } return `La guerre des prix fait mal : -${fmtMoney(c)}, boîte -5% de valeur.`; s.company.value = Math.round(s.company.value * 0.95); } },
      { label: '🎯 Se différencier (R&D)', hint: 'Trésorerie -', apply: s => { const c = Math.min(s.company.cash, 1500); s.company.cash -= c; s.company.rd += 2; s.company.value += 800; return `🎯 Bonne stratégie : -${fmtMoney(c)}, R&D +2, boîte +${fmtMoney(800)}.`; } },
      { label: '🕊️ Laisser passer', hint: 'Perte de parts de marché', apply: s => { s.company.value = Math.round(s.company.value * 0.9); s.player.happiness += 2; return `Tu laisses filer. La boîte perd 10% de valeur mais tu dors tranquille.`; } },
    ],
  },
  {
    id: 'funding_round', tag: '💰 Levée de fonds', weight: s => (s.company && s.company.value > 50000) ? 8 : 0, condition: s => !!s.company && s.company.value > 50000,
    text: s => `Un fonds d'investissement s'intéresse à ${s.company.name} et propose une levée de fonds.`,
    choices: [
      { label: '🤝 Accepter la levée', hint: 'Gros cash, dilution', apply: s => { const L = Math.round(s.company.value * (0.3 + rand() * 0.3)); s.company.cash += L; s.company.angelShare = (s.company.angelShare || 0) + 0.15; s.company.value = Math.round(s.company.value * 1.4); s.player.reputation += 10; s.flags.raised = true; return `💰 Levée de ${fmtMoney(L)} ! Dilution 15%, mais ${s.company.name} vaut maintenant ${fmtMoney(s.company.value)}. Réputation +10.`; } },
      { label: '🚫 Garder le contrôle', hint: '100% de la boîte', apply: s => { s.player.happiness += 2; return `Tu préfères garder 100% de ta boîte. Bonheur +2.`; } },
    ],
  },
  {
    id: 'company_crisis', tag: '🚨 Crise boîte', weight: s => (s.company && s.company.cash < 0) ? 25 : 0, condition: s => !!s.company && s.company.cash < 0,
    text: s => `🚨 ${s.company.name} est en négatif de ${fmtMoney(s.company.cash)}. Les fournisseurs réclament leur dû.`,
    choices: [
      { label: '💉 Apport perso pour sauver la boîte', hint: 'Ton argent perso', condition: s => s.player.money > 1000, apply: s => { const need = Math.abs(s.company.cash) + 500; const pay = Math.min(need, s.player.money); s.player.money -= pay; s.company.cash += pay; s.player.happiness -= 5; return `Tu injectes ${fmtMoney(pay)} de ta poche. La boîte survit... pour l'instant. Bonheur -5.`; } },
      { label: '🏦 Nouveau prêt d\'urgence', hint: 'Dette +, taux élevé', apply: s => { const L = Math.abs(s.company.cash) + 2000; s.company.cash += L; s.loan = (s.loan || 0) + Math.round(L * 1.2); s.player.happiness -= 4; return `Prêt d'urgence de ${fmtMoney(L)} (avec 20% de pénalités). Dette totale : ${fmtMoney(s.loan)}.`; } },
      { label: '🔥 Déposer le bilan', hint: 'Fin de la boîte', apply: s => { const v = 0; s.flags.bankruptCompany = true; s.company = null; s.player.happiness -= 15; return `🔥 Faillite de ta boîte. Tu repars de zéro côté entreprise. Bonheur -15.`; } },
    ],
  },

  // ---------- DIVERS ----------
  {
    id: 'friends', tag: '🎉 Amis', weight: () => 10,
    text: () => `Des amis t'invitent à ${pick(['un barbecue','une soirée','un week-end','un concert','un escape game'])}.`,
    choices: [
      { label: '🎉 Y aller', hint: s => `-${fmtMoney(Math.round(40 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(40 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness += 10; s.player.reputation += 2; return `Bonne soirée ! -${fmtMoney(c)}. Bonheur +10.`; } },
      { label: '🏠 Refuser', hint: 'Économie', apply: s => { s.player.happiness -= 4; return `Tu restes chez toi, un peu seul. Bonheur -4.`; } },
    ],
  },
  {
    id: 'unexpected_expense', tag: '🚗 Imprévu', weight: s => s.player.money > 200 ? 8 : 0,
    text: () => pick([`Ta voiture rend l'âme.`,`Ton téléphone tombe dans l'eau.`,`La machine à laver inonde la cuisine.`,`Ton vélo a été volé.`,`Une amende surprise arrive.`]),
    choices: [
      { label: '🔧 Payer', hint: s => `-${fmtMoney(Math.round(300 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(300 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness -= 3; return `Réparation : -${fmtMoney(c)}. Bonheur -3.`; } },
      { label: '🙅 S\'en passer', hint: 'Inconfort', apply: s => { s.player.happiness -= 6; return `Tu fais sans. Pénible. Bonheur -6.`; } },
    ],
  },
  {
    id: 'charity', tag: '🎁 Solidarité', weight: s => s.player.money > 1000 ? 5 : 0,
    text: () => `Une association cherche des dons pour ${pick(['une école','une banque alimentaire','un refuge pour animaux','la recherche médicale'])}.`,
    choices: [
      { label: '💝 Donner 200 €', hint: '-200 €, karma +', apply: s => { s.player.money -= 200; s.player.happiness += 8; s.player.reputation += 4; return `Geste solidaire. Bonheur +8, Réputation +4.`; } },
      { label: '🚫 Ne rien donner', hint: 'Rien', apply: s => `Tu gardes ton argent pour l'instant.` },
    ],
  },
  {
    id: 'bank_loan_offer', tag: '🏦 Prêt bancaire', weight: s => s.player.reputation > 40 ? 7 : 3,
    text: () => `Ta banque te propose un prêt à taux préférentiel.`,
    choices: [
      { label: '💰 Emprunter', hint: s => `+${fmtMoney(loanAmount(s))}, dette +`, apply: s => { const L = loanAmount(s); s.player.money += L; s.loan = (s.loan || 0) + L; s.flags.borrowed = true; return `Prêt de ${fmtMoney(L)} crédité. Dette totale : ${fmtMoney(s.loan)}.`; } },
      { label: '🚫 Refuser', hint: 'Pas de dette', apply: s => `Tu préfères avancer sans crédit.` },
    ],
  },
];

/* ============================================================
   FINS
   ============================================================ */
const ENDINGS = [
  { id: 'death', trophy: '⚰️', title: 'Mort prématurée', priority: 0, check: s => s.player.health <= 0,
    desc: s => `Ta santé a lâché à ${s.player.age} ans. Une vie interrompue trop tôt...` },
  { id: 'bankrupt', trophy: '💸', title: 'Ruiné', priority: 1, check: s => totalWealth(s) <= -10000,
    desc: s => `Les dettes t'ont englouti. Faillite personnelle à ${s.player.age} ans.` },
  { id: 'billionaire', trophy: '🤑', title: 'MILLIARDAIRE', priority: 2, check: s => totalWealth(s) >= 1_000_000_000,
    desc: () => `Un milliard d'actifs. Tu fais partie des plus grandes fortunes de la planète. Légende vivante.` },
  { id: 'unicorn', trophy: '🦄', title: 'LICORNE', priority: 3, check: s => s.company && s.company.value >= 10_000_000,
    desc: s => `${s.company.name} vaut plus de 10 M€. Ta startup est devenue une licorne !` },
  { id: 'millionaire', trophy: '💰', title: 'Millionnaire', priority: 4, check: s => totalWealth(s) >= 1_000_000,
    desc: () => `Plus d'un million d'euros d'actifs. Objectif richesse atteint.` },
  { id: 'ceo_empire', trophy: '👔', title: 'CEO d\'empire', priority: 5, check: s => s.company && s.company.value >= 1_000_000 && s.player.age >= 55,
    desc: s => `À ${s.player.age} ans, ${s.company.name} est un empire. Retraite de CEO triomphale.` },
  { id: 'entrepreneur', trophy: '🚀', title: 'Entrepreneur accompli', priority: 6, check: s => s.company && s.company.value >= 100_000,
    desc: s => `Ta boîte ${s.company ? s.company.name : ''} prospère (${fmtMoney(s.company ? s.company.value : 0)}). Tu as monté un vrai business.` },
  { id: 'family_man', trophy: '👨‍👩‍👧‍👦', title: 'Père/Mère de famille exemplaire', priority: 7, check: s => s.children.length >= 2 && s.children.every(c => (c.love || 50) > 60) && s.player.age >= 50,
    desc: s => `${s.children.length} enfants épanouis, une famille soudée. Ta plus belle réussite.` },
  { id: 'globetrotter', trophy: '✈️', title: 'Nomade du monde', priority: 8, check: s => (s.flags.traveledCount || 0) >= 5 && s.player.age >= 45,
    desc: s => `Tu as sillonné la planète. ${s.flags.traveledCount || 0} voyages. Aucune adresse fixe, mille souvenirs.` },
  { id: 'retired_rich', trophy: '🌴', title: 'Retraité doré', priority: 9, check: s => s.player.age >= DEATH_AGE && totalWealth(s) >= 500_000,
    desc: () => `À ${DEATH_AGE} ans, riche et serein. Retraite dorée bien méritée.` },
  { id: 'retired_ok', trophy: '🏡', title: 'Retraité paisible', priority: 10, check: s => s.player.age >= DEATH_AGE && totalWealth(s) >= 50_000,
    desc: () => `À ${DEATH_AGE} ans, une retraite confortable. La belle vie simple.` },
  { id: 'retired_poor', trophy: '🪑', title: 'Retraité modeste', priority: 11, check: s => s.player.age >= DEATH_AGE,
    desc: () => `À ${DEATH_AGE} ans, modeste mais debout. Tu as vécu une vraie vie.` },
];

/* ============================================================
   Helpers
   ============================================================ */
function countryOf(s) { return COUNTRIES.find(c => c.id === s.player.country) || COUNTRIES[0]; }
function salaryFor(s) { const c = countryOf(s); return Math.round((800 + s.player.skills * 30 + s.player.reputation * 10) * c.opportunity * (0.8 + c.costOfLiving * 0.3) / 10) * 10; }
function rentFor(s) { return Math.round(600 * countryOf(s).costOfLiving / 10) * 10; }
function freelanceGain(s) { return Math.round((150 + s.player.skills * 8) * (0.8 + rand() * 0.5)); }
function startupCost(s) { return Math.round(3000 * countryOf(s).costOfLiving); }
function loanAmount(s) { return Math.round((2000 + s.player.reputation * 100) / 100) * 100; }
function propertyPrice(s) { return Math.round(30000 * countryOf(s).costOfLiving / 1000) * 1000; }
function childCost(s) { return Math.round(250 * countryOf(s).costOfLiving); }
function newCompany(s) {
  const names = ['NovaCorp','PixelWorks','GreenLeaf','UrbanGo','DataForge','Skyline Labs','BoldIdeas','NextWave','Lumina','Vertex'];
  return { name: s.companyName || pick(names), cash: 0, employees: 0, rd: 1, marketing: 1, value: startupCost(s), angelShare: 0, monthlyRevenue: 0 };
}
function totalWealth(s) { return s.player.money + (s.company ? s.company.cash + s.company.value : 0) + (s.homeValue || 0) - (s.loan || 0); }

function rand() { return Math.random(); }
function randInt(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return sign + Math.abs(Math.round(n)).toLocaleString('fr-FR') + ' €';
}
