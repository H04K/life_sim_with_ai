/* ============================================================
   LIFE 2.0 — Données du jeu (MVP)
   ============================================================ */

const COUNTRIES = [
  { id: 'fr', flag: '🇫🇷', name: 'France — Paris',        costOfLiving: 1.0,  opportunity: 0.7, tax: 0.8,  healthcare: 0.9,  stability: 0.9,
    desc: 'Équilibre correct. Aides sociales, marché du travail protégé.' },
  { id: 'us', flag: '🇺🇸', name: 'USA — San Francisco',   costOfLiving: 1.5,  opportunity: 1.4, tax: 0.7,  healthcare: 0.55, stability: 0.8,
    desc: ' Eldorado des startups, salaires hauts... mais santé chère et précarité.' },
  { id: 'uk', flag: '🇬🇧', name: 'UK — Londres',          costOfLiving: 1.35, opportunity: 1.1, tax: 0.7,  healthcare: 0.85, stability: 0.85,
    desc: 'Place financière mondiale, cosmopolitain, loyers explosifs.' },
  { id: 'de', flag: '🇩🇪', name: 'Allemagne — Berlin',    costOfLiving: 0.95, opportunity: 0.95, tax: 0.75, healthcare: 0.9,  stability: 0.95,
    desc: 'Économie solide, engineering culture, coût de la vie contenu.' },
  { id: 'jp', flag: '🇯🇵', name: 'Japon — Tokyo',         costOfLiving: 1.3,  opportunity: 0.8,  tax: 0.75, healthcare: 0.95, stability: 1.0,
    desc: 'Excellence tech, discipline, mais pression sociale forte.' },
  { id: 'th', flag: '🇹🇭', name: 'Thaïlande — Bangkok',  costOfLiving: 0.45, opportunity: 0.75, tax: 0.95, healthcare: 0.6,  stability: 0.6,
    desc: 'Nomade-friendly, pas cher, mais soins moyens et instabilité.' },
  { id: 'br', flag: '🇧🇷', name: 'Brésil — São Paulo',    costOfLiving: 0.55, opportunity: 0.85, tax: 0.65, healthcare: 0.6,  stability: 0.5,
    desc: 'Marché immense, entrepreneuriat dynamique, insécurité/inégalités.' },
  { id: 'ae', flag: '🇦🇪', name: 'EAU — Dubaï',           costOfLiving: 0.9,  opportunity: 1.2,  tax: 1.0,  healthcare: 0.85, stability: 0.8,
    desc: 'Zéro impôt, business-friendly, hub international. Coût de vie élevé.' },
  { id: 'sg', flag: '🇸🇬', name: 'Singapour',             costOfLiving: 1.25, opportunity: 1.25, tax: 0.95, healthcare: 0.95, stability: 0.98,
    desc: 'Hub asiatique ultra-efficace, cher mais sûr et fiscalement doux.' },
  { id: 'pt', flag: '🇵🇹', name: 'Portugal — Lisbonne',   costOfLiving: 0.65, opportunity: 0.6,  tax: 0.85, healthcare: 0.8,  stability: 0.9,
    desc: 'Douceur de vivre, coût bas, moins d\'opportunités corporate.' },
  { id: 'in', flag: '🇮🇳', name: 'Inde — Bangalore',      costOfLiving: 0.35, opportunity: 1.0,  tax: 0.8,  healthcare: 0.5,  stability: 0.6,
    desc: 'Silicon Valley de l\'Inde, salaires bas, opportunités tech folles.' },
  { id: 'ng', flag: '🇳🇬', name: 'Nigeria — Lagos',       costOfLiving: 0.4,  opportunity: 0.8,  tax: 0.6,  healthcare: 0.4,  stability: 0.4,
    desc: 'Plus grande économie d\'Afrique, énormes opportunités, risques élevés.' },
];

const SITUATIONS = [
  { id: 'poor',   emoji: '🎒', name: 'Démunis',    startMoney: 500,    desc: 'Presque rien. Survie d\'abord.' },
  { id: 'debt',   emoji: '💳', name: 'Endetté',    startMoney: -3000,   desc: 'Des dettes à rembourser. Pression.' },
  { id: 'middle', emoji: '🏠', name: 'Classe moyenne', startMoney: 8000, desc: 'Une vie stable, un petit pécule.' },
  { id: 'rich',   emoji: '💎', name: 'Aisé',       startMoney: 60000,   desc: 'Un bon capital de départ.' },
];

const START_AGE_MIN = 18, START_AGE_MAX = 45, DEATH_AGE = 85;

/* ---------- Événements mensuels ----------
   condition(state) -> bool (optionnel)
   weight(state) -> nombre (pondération, défaut 10)
   text(state) -> string
   choices: [{ label, hint, apply(state) -> string (résumé log) }] */
const EVENTS = [
  {
    id: 'job_offer', tag: '💼 Emploi', weight: s => s.job ? 2 : 14,
    condition: s => true,
    text: s => `Une entreprise ${pick(['tech','de conseil','industrielle','de logistique'])} te contacte. Ton profil intéresse ${pick(['les RH','le fondateur','un chasseur de têtes'])}.`,
    choices: [
      { label: 'Accepter le poste', hint: s => `Salaire ~${fmtMoney(salaryFor(s))}/mois`, apply: s => { s.job = { salary: salaryFor(s) }; s.money += 0; s.reputation += 3; s.happiness += 2; return `Tu signes. Nouveau salaire : ${fmtMoney(s.job.salary)}/mois.`; } },
      { label: 'Refuser, tu préfères chercher mieux', hint: 'Risqué mais peut payer plus', apply: s => { if (rand() < 0.4) { const sal = salaryFor(s) * 1.25; s.job = { salary: sal }; s.reputation += 5; return `Bonne intuition ! Tu décroches mieux : ${fmtMoney(sal)}/mois.`; } s.skills += 2; return 'Tu refuses. Rien de mieux pour l\'instant, mais tu gagnes en expertise.'; } },
      { label: 'Négocier le salaire', hint: '50/50', apply: s => { if (rand() < 0.5) { const sal = salaryFor(s) * 1.15; s.job = { salary: sal }; s.skills += 3; return `Négociation réussie : ${fmtMoney(sal)}/mois !`; } s.happiness -= 3; return 'L\'employeur campe sur ses positions. Tu restes sans emploi.'; } },
    ],
  },
  {
    id: 'rent', tag: '🏠 Quotidien', weight: 20, condition: s => !s.ownsHome,
    text: s => `Le propriétaire réclame le loyer de ${countryOf(s).name.split('—')[0].trim()}.`,
    choices: [
      { label: 'Payer le loyer', hint: s => `-${fmtMoney(rentFor(s))}`, apply: s => { s.money -= rentFor(s); return `Loyer payé : -${fmtMoney(rentFor(s))}.`; } },
      { label: 'Tenter de négocier', hint: '30% d\'économiser, 70% le proprio s\'énerve', apply: s => { if (rand() < 0.3) { const r = rentFor(s) * 0.7; s.money -= r; s.happiness += 2; return `Le proprio accepte une réduction temporaire : -${fmtMoney(r)}.`; } s.happiness -= 5; s.reputation -= 2; const r = rentFor(s); s.money -= r; return `Refus catégorique. Tu paies plein pot (-${fmtMoney(r)}) et le proprio te déteste un peu.`; } },
    ],
  },
  {
    id: 'health_check', tag: '❤️ Santé', weight: s => s.player.health < 40 ? 30 : 8,
    condition: s => true,
    text: s => s.player.health < 40
      ? 'Tu te sens vraiment mal. Vertiges, fatigue chronique... Ton corps te réclame de l\'attention.'
      : 'Un bilan de santé de routine.',
    choices: [
      { label: 'Aller chez le médecin', hint: s => `Coût selon le pays (~${fmtMoney(80 * (1.5 - countryOf(s).healthcare))})`, apply: s => { const c = 80 * (1.5 - countryOf(s).healthcare); s.money -= c; s.player.health = Math.min(100, s.player.health + 18); return `Consultation : -${fmtMoney(c)}. Santé +18.`; } },
      { label: 'Ignorer, ça ira mieux tout seul', hint: 'Gratuit mais risqué', apply: s => { if (rand() < 0.5) { s.player.health = Math.max(5, s.player.health - 15); return 'Mauvaise idée. Ta santé baisse de 15.'; } s.player.health = Math.min(100, s.player.health + 5); return 'Finalement ça passe. Santé +5.'; } },
      { label: 'Faire du sport régulièrement', hint: 'Gratuit, lent mais efficace', apply: s => { s.player.health = Math.min(100, s.player.health + 8); s.player.happiness += 3; return 'Sport : Santé +8, Bonheur +3.'; } },
    ],
  },
  {
    id: 'friends', tag: '🎉 Social', weight: 12,
    text: () => 'Des amis t\'invitent à ' + pick(['un barbecue', 'une soirée', 'un week-end', 'un concert']) + '.',
    choices: [
      { label: 'Y aller', hint: s => `-${fmtMoney(40 * countryOf(s).costOfLiving)}`, apply: s => { const c = 40 * countryOf(s).costOfLiving; s.money -= c; s.player.happiness += 10; s.player.reputation += 2; return `Bonne soirée ! -${fmtMoney(c)}, Bonheur +10.`; } },
      { label: 'Refuser, trop cher', hint: 'Économie mais isolement', apply: s => { s.player.happiness -= 5; return 'Tu restes chez toi. Bonheur -5.'; } },
      { label: 'Proposer une alternative gratuite', hint: 'Pique-nique, rando...', apply: s => { if (rand() < 0.7) { s.player.happiness += 6; return 'Belle balade entre amis. Bonheur +6.'; } s.player.happiness -= 2; return 'L\'ambiance est un peu froide. Bonheur -2.'; } },
    ],
  },
  {
    id: 'invest_offer', tag: '📈 Investissement', weight: 10, condition: s => s.player.money > 500,
    text: s => pick([
      `Un ami te propose d'investir dans ${pick(['une appli de livraison','un food truck','une crypto prometteuse','une plantation de mangues'])}.`,
      `Ton banquier te propose un fonds ${pick(['diversifié','immobilier','tech'])} à ${randInt(3, 9)}% de rendement annuel.` ,
      `Une connaissance te parle d'un ${pick(['terrain','appartement','local commercial'])} à saisir rapidement.`,
    ]),
    choices: [
      { label: 'Investir 1 000 €', hint: s => `-1 000 € — rendement incertain`, apply: s => { s.player.money -= 1000; const r = rand(); if (r < 0.35) { const g = 1000 * (1 + randInt(10, 60) / 100); s.player.money += g; s.player.skills += 3; return `🎉 Coup de chance ! Tu récupères ${fmtMoney(g)}. Gain net positif, Skills +3.`; } if (r < 0.7) { return '😐 L\'investissement stagne. Tu récupères tes 1 000 €.'; } s.player.money += 200; s.player.happiness -= 4; return `💸 Mauvais investissement... Tu ne récupères que 200 €. Bonheur -4.`; } },
      { label: 'Investir 10 000 € (gros)', hint: 'Gros gain ou grosse perte', condition: s => s.player.money > 12000, apply: s => { s.player.money -= 10000; const r = rand(); if (r < 0.3) { const g = 10000 * (1 + randInt(50, 200) / 100); s.player.money += g; s.player.reputation += 8; return `🚀 JACKPOT ! Tu revends pour ${fmtMoney(g)} ! Réputation +8.`; } if (r < 0.6) { const g = 10000 * (1 - randInt(10, 40) / 100); s.player.money += g; return `😬 Perte partielle : tu récupères ${fmtMoney(g)}.`; } return '🔥 Catastrophe. Les 10 000 € sont partis en fumée.'; } },
      { label: 'Refuser', hint: 'La prudence avant tout', apply: s => { s.player.happiness += 2; return 'Tu refuses poliment. Bonheur +2 (tranquillité).'; } },
    ],
  },
  {
    id: 'scam', tag: '⚠️ Arnaque', weight: s => 4 + (100 - s.player.skills) / 20,
    text: () => pick([
      'Un prince étranger te promet une fortune contre un petit virement...',
      'Un email : "Félicitations, vous avez gagné un iPhone !" Clique ici.',
      'Quelqu\'un t\'appelle : ta banque a détecté une fraude, donne tes codes.',
      'Un faux support technique veut "réparer" ton ordinateur à distance.',
    ]),
    choices: [
      { label: 'Ne pas tomber dans le piège', hint: 'Vigilance', apply: s => { s.player.skills += 2; return 'Tu flaires l\'arnaque. Skills +2. Ouf.'; } },
      { label: 'Te laisser tenter...', hint: 'Dangereux', apply: s => { const loss = Math.min(s.player.money * 0.3 + 100, Math.max(0, s.player.money)); s.player.money -= loss; s.player.happiness -= 8; return `💸 Arnaque ! Tu perds ${fmtMoney(loss)}. Bonheur -8.`; } },
    ],
  },
  {
    id: 'training', tag: '📚 Formation', weight: 10,
    text: () => 'Une formation en ligne / un MOOC est disponible sur ' + pick(['le management','le code','le marketing digital','la finance','la négociation']) + '.',
    choices: [
      { label: 'Suivre la formation (100 €)', hint: '-100 €, Skills +8', apply: s => { s.player.money -= 100; s.player.skills = Math.min(100, s.player.skills + 8); return 'Formation terminée. Skills +8.'; } },
      { label: 'Auto-formation gratuite', hint: 'Gratuit, Skills +3', apply: s => { s.player.skills = Math.min(100, s.player.skills + 3); s.player.happiness += 1; return 'YouTube power. Skills +3.'; } },
      { label: 'Pas le temps', hint: 'Rien', apply: s => 'Tu zappes. Rien ne change.' },
    ],
  },
  {
    id: 'freelance', tag: '💻 Freelance', weight: s => s.player.skills > 30 ? 12 : 4,
    text: s => `Un client potentiel a vu ton profil. Mission freelance de ${pick(['développement','design','rédaction','consulting'])}.`,
    choices: [
      { label: 'Accepter la mission', hint: s => `Gain ~${fmtMoney(freelanceGain(s))}`, apply: s => { const g = freelanceGain(s); s.player.money += g; s.player.skills += 2; s.player.happiness += 2; return `Mission livrée : +${fmtMoney(g)}. Skills +2.`; } },
      { label: 'Refuser', hint: 'Tu préfères te concentrer', apply: s => { s.player.happiness -= 1; return 'Tu refuses. Rien ne change.'; } },
    ],
  },
  {
    id: 'startup_idea', tag: '💡 Idée de boîte', weight: s => (s.player.skills > 45 && !s.company && s.player.money > 2000) ? 25 : (s.company ? 0 : 3),
    condition: s => !s.company,
    text: s => `Depuis des semaines, une idée te trotte dans la tête : créer ${pick(['une appli de livraison locale','un SaaS de gestion pour PME','une marque de vêtements éco-responsables','une agence de marketing digital','un café avec espace coworking'])}. ${s.player.money > 20000 ? 'Tu as assez pour te lancer sérieusement.' : 'Il te faudra un petit capital.'}`,
    choices: [
      { label: '🚀 Créer ma boîte !', hint: s => `Coût de départ : ${fmtMoney(startupCost(s))}`, condition: s => s.player.money >= startupCost(s), apply: s => { const cost = startupCost(s); s.player.money -= cost; s.company = newCompany(s); return `🎉 Ta boîte "${s.company.name}" est créée ! Capital de départ : ${fmtMoney(cost)}.`; } },
      { label: 'Prendre un prêt bancaire', hint: s => `Emprunt de ${fmtMoney(loanAmount(s))}`, condition: s => s.player.money >= 500 && s.player.reputation > 20, apply: s => { const L = loanAmount(s); s.player.money += L; s.loan = (s.loan || 0) + L; s.company = newCompany(s); s.company.cash += L; return `🏦 Prêt de ${fmtMoney(L)} obtenu. Ta boîte "${s.company.name}" démarre avec dette.`; } },
      { label: 'Pas maintenant', hint: 'Tu réfléchis encore', apply: s => { s.player.happiness += 1; return 'Tu remets à plus tard.'; } },
    ],
  },
  {
    id: 'bank_loan_offer', tag: '🏦 Banque', weight: s => s.player.reputation > 40 ? 8 : 3,
    text: () => 'Ta banque te propose un prêt à taux avantageux.',
    choices: [
      { label: s => `Emprunter ${fmtMoney(loanAmount(s))}`, hint: 'Trésorerie +, dette +', apply: s => { const L = loanAmount(s); s.player.money += L; s.loan = (s.loan || 0) + L; return `Prêt de ${fmtMoney(L)} crédité. Dette totale : ${fmtMoney(s.loan)}.`; } },
      { label: 'Refuser', hint: 'Pas de dette', apply: s => 'Tu préfères avancer sans crédit. Sage décision.' },
    ],
  },
  {
    id: 'car_breakdown', tag: '🚗 Imprévus', weight: 8, condition: s => s.player.money > 200,
    text: () => pick(['Ta voiture rend l\'âme.', 'Ton téléphone vient de tomber dans l\'eau.', 'La machine à laver explose (évacuation des eaux comprise).', 'Ton vélo a été volé.']),
    choices: [
      { label: 'Réparer / remplacer', hint: s => `-${fmtMoney(300 * countryOf(s).costOfLiving)}`, apply: s => { const c = 300 * countryOf(s).costOfLiving; s.player.money -= c; s.player.happiness -= 3; return `Réparation : -${fmtMoney(c)}. Bonheur -3.`; } },
      { label: 'Se débrouiller sans', hint: 'Inconfort', apply: s => { s.player.happiness -= 6; return 'Tu fais sans. C\'est pénible. Bonheur -6.'; } },
    ],
  },
  {
    id: 'travel', tag: '✈️ Voyage', weight: 9, condition: s => s.player.money > 400,
    text: s => `Une offre de dernière minute : ${pick(['3 jours à Lisbonne','une semaine en Thaïlande','un city-trip à New York','un road-trip en Patagonie'])}.`,
    choices: [
      { label: 'Partir !', hint: s => `-${fmtMoney(500 * countryOf(s).costOfLiving)}`, apply: s => { const c = 500 * countryOf(s).costOfLiving; s.player.money -= c; s.player.happiness += 14; s.player.health += 3; s.player.skills += 1; return `✨ Voyage incroyable ! -${fmtMoney(c)}. Bonheur +14, Santé +3.`; } },
      { label: 'Rester travailler', hint: 'Capitaliser', apply: s => { s.player.skills += 2; return 'Tu restes concentré. Skills +2.'; } },
    ],
  },
  {
    id: 'real_estate', tag: '🏡 Immobilier', weight: s => s.player.money > 15000 && !s.ownsHome ? 10 : 2,
    condition: s => !s.ownsHome,
    text: s => `Un bien est en vente près de chez toi : ${pick(['un studio','un 2-pièces','une petite maison'])}. Bonne affaire potentielle.`,
    choices: [
      { label: 'Acheter', hint: s => `-${fmtMoney(propertyPrice(s))}`, condition: s => s.player.money >= propertyPrice(s), apply: s => { const p = propertyPrice(s); s.player.money -= p; s.ownsHome = true; s.player.happiness += 8; s.homeValue = p; return `🏠 Bien acheté pour ${fmtMoney(p)} ! Plus de loyer. Bonheur +8.`; } },
      { label: 'Investir dans un bien locatif', hint: s => `-${fmtMoney(propertyPrice(s) * 0.8)}`, condition: s => s.player.money >= propertyPrice(s) * 0.8, apply: s => { const p = propertyPrice(s) * 0.8; s.player.money -= p; s.rentalIncome = (s.rentalIncome || 0) + p * 0.006; return `🏢 Bien locatif acquis pour ${fmtMoney(p)}. Revenu locatif : +${fmtMoney(p * 0.006)}/mois.`; } },
      { label: 'Trop tôt', hint: 'Rien', apply: s => 'Tu préfères attendre d\'avoir plus de capital.' },
    ],
  },
  {
    id: 'relationship', tag: '💕 Amour', weight: 10,
    text: () => pick(['Tu as flashé sur quelqu\'un.', 'Un ami commun te présente quelqu\'un qui te plaît.', 'Une appli de rencontre te matche avec quelqu\'un d\'intéressant.']),
    choices: [
      { label: 'Aller vers cette personne', hint: 'Risque émotionnel', apply: s => { const r = rand(); if (r < 0.6) { s.partner = true; s.player.happiness += 12; return '💕 C\'est le début d\'une belle histoire ! Bonheur +12.'; } s.player.happiness -= 6; return '💔 Ça n\'a pas matché. Bonheur -6.'; } },
      { label: 'Rester célibataire', hint: 'Focus perso', apply: s => { s.player.skills += 2; return 'Tu te concentres sur toi. Skills +2.'; } },
    ],
  },
  {
    id: 'market_crash', tag: '📉 Crise', weight: s => s.company ? 6 : 3,
    text: () => pick(['Mauvaise nouvelle : les marchés s\'effondrent.', 'Crise économique mondiale, les investisseurs paniquent.', 'Une bulle spéculative vient d\'éclater.']),
    choices: [
      { label: 'Tout vendre en catastrophe', hint: 'Verrouiller les pertes', apply: s => { if (s.company) { s.company.value *= 0.7; s.company.cash *= 0.85; return '📉 Tu cèdes dans la panique. L\'entreprise perd 30% de valeur.'; } s.player.money *= 0.95; return 'Tu réduis ton train de vie. -5% de ton cash.'; } },
      { label: 'Tenir bon, acheter au plus bas', hint: s => s.player.money > 2000 ? 'Risqué mais potentiellement génial' : 'Tu n\'as pas les moyens', condition: s => s.player.money > 2000, apply: s => { s.player.money -= 2000; const r = rand(); if (r < 0.6) { const g = 2000 * 1.8; s.player.money += g; return `🚀 Rebond incroyable ! +${fmtMoney(g)}.`; } return 'Le marché continue de chuter. Tes 2 000 € fondent.'; } },
      { label: 'Ne rien faire', hint: 'Attendre que ça passe', apply: s => { if (s.company) s.company.value *= 0.9; s.player.happiness -= 2; return 'Tu attends. L\'entreprise perd 10% de valeur si tu en as une.'; } },
    ],
  },
  {
    id: 'bonus', tag: '💰 Bonne nouvelle', weight: s => s.job ? 8 : 4,
    condition: s => !!s.job,
    text: () => 'Ton employeur annonce une prime exceptionnelle.',
    choices: [
      { label: 'Accepter la prime', hint: s => `+${fmtMoney(s.job.salary * 0.5)}`, apply: s => { const b = s.job.salary * 0.5; s.player.money += b; s.player.happiness += 5; return `Prime de ${fmtMoney(b)} ! Bonheur +5.`; } },
    ],
  },
  {
    id: 'side_hustle', tag: '🛠️ Side project', weight: 10,
    text: () => 'Le week-end, tu bricoles ' + pick(['des meubles','des sites web','des gâteaux','des réparations']) + ' pour arrondir les fins de mois.',
    choices: [
      { label: 'Y consacrer du temps', hint: s => `+${fmtMoney(50 + s.player.skills)}`, apply: s => { const g = 50 + s.player.skills; s.player.money += g; s.player.skills += 1; s.player.health -= 2; return `+${fmtMoney(g)} gagnés. Skills +1, Santé -2 (fatigue).`; } },
      { label: 'Te reposer', hint: 'Santé +5', apply: s => { s.player.health = Math.min(100, s.player.health + 5); s.player.happiness += 4; return 'Week-end reposant. Santé +5, Bonheur +4.'; } },
    ],
  },
  {
    id: 'illness', tag: '🤒 Maladie', weight: s => s.player.health < 60 ? 15 : 5,
    text: () => pick(['Grippe carabinée.','Migraine atroce depuis 3 jours.','Intoxication alimentaire.','Grosse fatigue qui traîne.']),
    choices: [
      { label: 'Se soigner', hint: s => `-${fmtMoney(50 * (1.5 - countryOf(s).healthcare))}`, apply: s => { const c = 50 * (1.5 - countryOf(s).healthcare); s.player.money -= c; s.player.health = Math.min(100, s.player.health + 12); return `Soins : -${fmtMoney(c)}. Santé +12.`; } },
      { label: 'Travailler quand même', hint: 'Gratuit mais risqué', apply: s => { if (rand() < 0.5) { s.player.health = Math.max(5, s.player.health - 12); if (s.job) s.player.money += s.job.salary * 0.1; return 'Tu forces. Santé -12.'; } s.player.health = Math.min(100, s.player.health + 3); return 'Tu tiens le coup. Santé +3.'; } },
    ],
  },
  {
    id: 'networking', tag: '🤝 Réseau', weight: 9,
    text: () => 'Un événement de networking / afterwork pro est organisé dans ta ville.',
    choices: [
      { label: 'Y participer', hint: s => `-${fmtMoney(30 * countryOf(s).costOfLiving)}`, apply: s => { const c = 30 * countryOf(s).costOfLiving; s.player.money -= c; s.player.reputation += 6; s.player.skills += 2; s.player.happiness += 3; return `Contacts intéressants ! -${fmtMoney(c)}. Réputation +6, Skills +2.`; } },
      { label: 'Rester chez toi', hint: 'Gratuit', apply: s => { s.player.happiness += 2; return 'Soirée tranquille. Bonheur +2.'; } },
    ],
  },
  {
    id: 'charity', tag: '🎁 Solidarité', weight: 5, condition: s => s.player.money > 1000,
    text: () => 'Une association cherche des dons pour ' + pick(['une école','une banque alimentaire','un refuge pour animaux','la recherche médicale']) + '.',
    choices: [
      { label: 'Faire un don de 200 €', hint: '-200 €, karma +', apply: s => { s.player.money -= 200; s.player.happiness += 8; s.player.reputation += 4; return 'Geste solidaire. Bonheur +8, Réputation +4.'; } },
      { label: 'Ne rien donner', hint: 'Rien', apply: s => 'Tu préfères garder ton argent pour l\'instant.' },
    ],
  },
  {
    id: 'company_proposal', tag: '🤝 Proposition', weight: s => s.company ? 12 : 0,
    condition: s => !!s.company,
    text: s => pick([
      `Un associé potentiel veut investir ${fmtMoney(5000)} dans ${s.company.name} contre 30% des parts.`,
      `Un gros client propose un contrat juteux mais exigeant : beaucoup de travail.`,
      `Un concurrent te propose de racheter ta boîte.`,
      `Un fonds d'investissement te fait une offre de financement.`,
    ]),
    choices: [
      { label: 'Accepter la proposition', hint: 'Voir le détail', apply: s => { const r = rand(); if (r < 0.5) { const g = 5000; s.company.cash += g; s.company.value += g * 2; s.player.reputation += 5; return `🤝 Partenariat conclu ! +${fmtMoney(g)} de trésorerie, entreprise valorisée.`; } s.company.cash -= 1000; s.player.happiness -= 5; return 'Le partenariat tourne mal. -1 000 € de trésorerie.'; } },
      { label: 'Refuser', hint: 'Garder le contrôle total', apply: s => { s.player.happiness += 2; return 'Tu gardes 100% de ta boîte. Bonheur +2.'; } },
    ],
  },
];

/* ---------- Fins ---------- */
const ENDINGS = [
  { id: 'death', trophy: '⚰️', title: 'Mort prématurée', check: s => s.player.health <= 0,
    desc: s => `Ta santé a lâché à ${s.player.age} ans. Une vie interrompue trop tôt...` },
  { id: 'bankrupt', trophy: '💸', title: 'Ruiné', check: s => s.player.money <= -10000 && (!s.company || s.company.cash <= -5000),
    desc: s => `Les dettes t'ont englouti. Faillite personnelle à ${s.player.age} ans.` },
  { id: 'billionaire', trophy: '🤑', title: 'MILLIARDAIRE', check: s => totalWealth(s) >= 1_000_000_000,
    desc: () => 'Un milliard. Tu fais partie des plus grandes fortunes de la planète. Légende vivante.' },
  { id: 'millionaire', trophy: '💰', title: 'Millionnaire', check: s => totalWealth(s) >= 1_000_000 && totalWealth(s) < 1_000_000_000,
    desc: () => 'Plus d\'un million d\'euros d\'actifs. Tu as réussi financièrement.' },
  { id: 'unicorn', trophy: '🦄', title: 'LICORNE', check: s => s.company && s.company.value >= 10_000_000,
    desc: s => `${s.company.name} vaut plus de 10 M€. Ta startup est devenue une licorne !` },
  { id: 'ceo_empire', trophy: '👔', title: 'CEO d\'empire', check: s => s.company && s.company.value >= 1_000_000 && s.player.age >= 60,
    desc: s => `À ${s.player.age} ans, ${s.company.name} est un empire. Tu prends ta retraite de CEO triomphal.` },
  { id: 'entrepreneur', trophy: '🚀', title: 'Entrepreneur accompli', check: s => s.company && s.company.value >= 100_000,
    desc: s => `Ta boîte ${s.company ? s.company.name : ''} prospère. Tu as prouvé que tu pouvais monter un business.` },
  { id: 'retired_rich', trophy: '🌴', title: 'Retraité doré', check: s => s.player.age >= DEATH_AGE && totalWealth(s) >= 500_000,
    desc: s => `À ${DEATH_AGE} ans, riche et serein. Tu profites de ta retraite bien méritée.` },
  { id: 'retired_ok', trophy: '🏡', title: 'Retraité paisible', check: s => s.player.age >= DEATH_AGE && totalWealth(s) >= 50_000,
    desc: s => `À ${DEATH_AGE} ans, une retraite confortable sans être riche. La belle vie simple.` },
  { id: 'retired_poor', trophy: '🪑', title: 'Retraité modeste', check: s => s.player.age >= DEATH_AGE,
    desc: s => `À ${DEATH_AGE} ans, la retraite est modeste. Mais tu as vécu une vraie vie.` },
];

/* ---------- Helpers data ---------- */
function countryOf(s) { return COUNTRIES.find(c => c.id === s.player.country) || COUNTRIES[0]; }
function salaryFor(s) {
  const c = countryOf(s);
  return Math.round((800 + s.player.skills * 30 + s.player.reputation * 10) * c.opportunity * (0.8 + c.costOfLiving * 0.3) / 10) * 10;
}
function rentFor(s) { return Math.round(600 * countryOf(s).costOfLiving / 10) * 10; }
function freelanceGain(s) { return Math.round((150 + s.player.skills * 8) * (0.8 + rand() * 0.5)); }
function startupCost(s) { return Math.round(3000 * countryOf(s).costOfLiving); }
function loanAmount(s) { return Math.round((2000 + s.player.reputation * 100) / 100) * 100; }
function propertyPrice(s) { return Math.round(30000 * countryOf(s).costOfLiving / 1000) * 1000; }
function newCompany(s) {
  const names = ['NovaCorp','PixelWorks','GreenLeaf','UrbanGo','DataForge','Skyline Labs','BoldIdeas','NextWave'];
  return {
    name: s.companyName || pick(names),
    cash: startupCost(s) * 0.5,
    employees: 0, rd: 1, marketing: 1,
    value: startupCost(s),
    monthlyRevenue: 0,
  };
}
function totalWealth(s) {
  return s.player.money + (s.company ? s.company.cash + s.company.value : 0) + (s.homeValue || 0) - (s.loan || 0);
}

/* ---------- Utils ---------- */
function rand() { return Math.random(); }
function randInt(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return sign + Math.abs(Math.round(n)).toLocaleString('fr-FR') + ' €';
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
