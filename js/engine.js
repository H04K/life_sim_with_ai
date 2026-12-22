/* ============================================================
   LIFE 2.0 — Moteur de jeu
   ============================================================ */

const SAVE_KEY = 'life2_save_v1';

let S = null; // état courant

function newGame(cfg) {
  S = {
    player: {
      name: cfg.name,
      age: cfg.age,
      country: cfg.country,
      money: cfg.money,
      health: cfg.health,
      happiness: cfg.happiness,
      skills: cfg.skills,
      reputation: 10,
    },
    companyName: cfg.companyName || null,
    company: null,
    job: null,
    loan: 0,
    ownsHome: false,
    homeValue: 0,
    rentalIncome: 0,
    partner: false,
    month: 0,
    log: [],
    ending: null,
    trophies: [],
  };
  addLog(`🎬 ${S.player.name} naît de zéro dans la vie à ${S.player.age} ans, ${countryOf(S).flag} ${countryOf(S).name}.`);
  save();
  return S;
}

/* ---------- Boucle mensuelle ---------- */
function playMonth() {
  if (S.ending) return S.ending;

  S.month++;
  const c = countryOf(S);
  const p = S.player;

  // Vieillissement
  if (S.month % 12 === 0) {
    p.age++;
    addLog(`🎂 ${p.name} a maintenant ${p.age} ans.`);
  }

  // Revenus passifs
  if (S.rentalIncome > 0) { p.money += S.rentalIncome; addLog(`🏢 Loyer perçu : +${fmtMoney(S.rentalIncome)}.`); }

  // Salaire
  if (S.job) { p.money += S.job.salary; addLog(`💼 Salaire : +${fmtMoney(S.job.salary)}.`); }

  // Loyer
  if (!S.ownsHome) { p.money -= rentFor(S); }

  // Entreprise : économie mensuelle
  if (S.company) tickCompany();

  // Dette : intérêts mensuels (1% du prêt restant)
  if (S.loan > 0) {
    const interest = Math.round(S.loan * 0.01);
    S.loan -= 0; // le prêt se rembourse via les remboursements explicites
    p.money -= interest;
    addLog(`🏦 Intérêts du prêt : -${fmtMoney(interest)}.`);
  }

  // Usure naturelle
  p.health = clamp(p.health - randInt(0, 2), 1, 100);
  p.happiness = clamp(p.happiness - randInt(0, 1) + (S.job || S.company ? 1 : 0), 0, 100);

  // Vérifier fins automatiques
  const end = checkEndings();
  if (end) return end;

  save();
  return null;
}

function tickCompany() {
  const co = S.company;
  const p = S.player;
  const c = countryOf(S);

  // Revenus = base * marketing * (1 + skills/100) * employés * hasard marché
  const marketFactor = 0.7 + rand() * 0.6 + (S.month > 6 ? Math.sin(S.month / 6) * 0.15 : 0);
  co.monthlyRevenue = Math.round(
    (500 + co.marketing * 800 + co.employees * 600) * (1 + p.skills / 80) * marketFactor * c.opportunity
  );
  const salaries = co.employees * Math.round(1200 * c.costOfLiving);
  const charges = Math.round(200 * c.costOfLiving + co.rd * 300);
  const profit = co.monthlyRevenue - salaries - charges;
  co.cash += profit;
  p.money += 0; // le salaire du dirigeant est dans la boîte

  // Croissance de la valeur
  co.value = Math.max(0, Math.round(co.value * (1 + profit / 100000 * 0.1) + co.rd * 200 + (profit > 0 ? 500 : -300)));

  // Remboursement automatique de la dette si trésorerie OK
  if (S.loan > 0 && co.cash > S.loan) {
    co.cash -= S.loan;
    addLog(`🏦 Prêt remboursé intégralement depuis la trésorerie de ${co.name} !`);
    S.loan = 0;
  }

  addLog(`🏢 ${co.name} : CA ${fmtMoney(co.monthlyRevenue)}, charges ${fmtMoney(salaries + charges)}, résultat ${fmtMoney(profit)}.`);
}

/* ---------- Événements ---------- */
function eventWeight(e) {
  return typeof e.weight === 'function' ? e.weight(S) : (e.weight ?? 10);
}

function currentEvent() {
  const pool = EVENTS.filter(e => (!e.condition || e.condition(S)) && eventWeight(e) > 0);
  const total = pool.reduce((sum, e) => sum + eventWeight(e), 0);
  let r = Math.random() * total;
  for (const e of pool) {
    r -= eventWeight(e);
    if (r <= 0) return e;
  }
  return pool[0];
}

function applyChoice(event, choiceIndex) {
  const choice = event.choices[choiceIndex];
  if (choice.condition && !choice.condition(S)) return null;
  playMonth();
  const result = choice.apply(S);
  addLog(`👉 ${result}`);
  const end = checkEndings();
  save();
  return end || { event, result };
}

/* ---------- Fins ---------- */
function checkEndings() {
  // ordre de priorité
  for (const e of ENDINGS) {
    if (e.check(S)) {
      S.ending = e;
      if (!S.trophies.includes(e.id)) S.trophies.push(e.id);
      addLog(`🏁 ${e.trophy} ${e.title}`);
      save();
      return e;
    }
  }
  return null;
}

/* ---------- Entreprise : actions ---------- */
function companyAction(action) {
  const co = S.company;
  if (!co) return 'Pas d\'entreprise.';
  switch (action) {
    case 'hire':
      if (co.cash < 2000) return 'Pas assez de trésorerie pour recruter.';
      co.cash -= 2000; co.employees++;
      return `👥 +1 employé recruté (-2 000 € de trésorerie).`;
    case 'rd':
      if (co.cash < 1000) return 'Pas assez de trésorerie.';
      co.cash -= 1000; co.rd++;
      return '🔬 Investissement R&D : -1 000 €. Innovation +.';
    case 'marketing':
      if (co.cash < 1500) return 'Pas assez de trésorerie.';
      co.cash -= 1500; co.marketing++;
      return '📣 Campagne marketing : -1 500 €. Visibilité +.';
    case 'repay': {
      const amt = Math.min(S.loan, co.cash);
      if (amt <= 0) return 'Aucun prêt à rembourser ou trésorerie insuffisante.';
      co.cash -= amt; S.loan -= amt;
      return `🏦 ${fmtMoney(amt)} remboursés sur le prêt.`;
    }
    case 'sell': {
      const v = co.value;
      S.player.money += v;
      const name = co.name;
      S.company = null;
      return `💰 ${name} vendue pour ${fmtMoney(v)} !`;
    }
  }
  return 'Action inconnue.';
}

/* ---------- Divers ---------- */
function addLog(msg) {
  const date = monthLabel();
  S.log.unshift(`[${date}] ${msg}`);
  if (S.log.length > 120) S.log.length = 120;
}

function monthLabel() {
  const months = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
  const year = startYear() + Math.floor(S.month / 12);
  return `${months[S.month % 12]} ${year}`;
}
function startYear() { return 2026 - (S.player.age - 0) + 0; } // approximatif: année de "naissance" fictive
function currentDateLabel() { return monthLabel(); }

/* ---------- Sauvegarde ---------- */
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() { try { const raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
function wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
