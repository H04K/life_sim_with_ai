/* ============================================================
   LIFE 2.0 — V2 — Moteur de jeu
   - bilan mensuel détaillé (revenus / dépenses)
   - deltas de conséquences après chaque choix
   - anti-répétition des événements (cooldown)
   - historique des choix avec conséquences
   - relation, mariage, grossesse, enfants
   ============================================================ */

const SAVE_KEY = 'life2_save_v2';

let S = null;

function newGame(cfg) {
  S = {
    player: {
      name: cfg.name, age: cfg.age, country: cfg.country,
      money: cfg.money, health: cfg.health, happiness: cfg.happiness,
      skills: cfg.skills, reputation: 10,
    },
    backstory: cfg.backstory || '',
    companyName: cfg.companyName || null,
    company: null, job: null,
    loan: 0, ownsHome: false, homeValue: 0, rentalIncome: 0,
    partner: null, married: false, pregnant: 0, children: [], pet: null,
    month: 0,
    log: [], history: [],
    flags: {}, cooldowns: {},
    lastBilan: null, lastDeltas: null,
    ending: null,
  };
  addLog(`🎬 ${S.player.name} entre dans la vie à ${S.player.age} ans — ${countryOf(S).flag} ${countryOf(S).name}. ${S.backstory}`);
  save();
  return S;
}

/* ---------- Snapshot pour calculer les deltas ---------- */
function snapshot() {
  return {
    money: S.player.money, health: S.player.health, happiness: S.player.happiness,
    skills: S.player.skills, reputation: S.player.reputation, age: S.player.age,
    love: S.partner ? S.partner.love : null,
    companyCash: S.company ? S.company.cash : null,
    companyValue: S.company ? S.company.value : null,
    children: S.children.length, loan: S.loan,
  };
}

function computeDeltas(before) {
  const d = [];
  const p = S.player;
  const add = (emoji, label, delta, unit) => { if (Math.abs(delta) > 0.5) d.push({ emoji, label, delta: Math.round(delta), unit }); };
  add('💰', 'Argent', p.money - before.money, '€');
  add('❤️', 'Santé', p.health - before.health, '');
  add('😊', 'Bonheur', p.happiness - before.happiness, '');
  add('🧠', 'Skills', p.skills - before.skills, '');
  add('⭐', 'Réputation', p.reputation - before.reputation, '');
  add('🎂', 'Âge', p.age - before.age, ' an');
  if (before.love !== null && S.partner) add('💞', 'Amour', S.partner.love - before.love, '');
  if (before.companyCash !== null && S.company) add('🏦', 'Tréso boîte', S.company.cash - before.companyCash, '€');
  if (before.companyValue !== null && S.company) add('📈', 'Valo boîte', S.company.value - before.companyValue, '€');
  if (S.children.length !== before.children) add('👶', 'Enfants', S.children.length - before.children, '');
  if (S.loan !== before.loan) add('🏛️', 'Dette', S.loan - before.loan, '€');
  return d;
}

function verdict(deltas) {
  const score = deltas.reduce((sum, d) => {
    if (d.label === 'Argent' || d.label === 'Valo boîte' || d.label === 'Tréso boîte') return sum + d.delta / 500;
    if (d.label === 'Santé' || d.label === 'Bonheur' || d.label === 'Amour' || d.label === 'Skills' || d.label === 'Réputation') return sum + d.delta / 5;
    return sum - Math.abs(d.delta); // dette, âge...
  }, 0);
  if (score >= 4) return { emoji: '🌟', text: 'Décision excellente !' };
  if (score >= 1.5) return { emoji: '👍', text: 'Bonne décision.' };
  if (score >= -1) return { emoji: '😐', text: 'Effet neutre.' };
  if (score >= -4) return { emoji: '👎', text: 'Mauvaise décision...' };
  return { emoji: '💀', text: 'Aïe. Conséquences lourdes.' };
}

/* ---------- Bilan mensuel ---------- */
function playMonth() {
  if (S.ending) return S.ending;
  S.month++;
  const p = S.player;
  const c = countryOf(S);
  const bilan = { revenus: [], depenses: [], date: monthLabel() };

  if (S.month % 12 === 0) { p.age++; addLog(`🎂 ${p.name} a ${p.age} ans.`); }

  // Grossesse
  if (S.pregnant > 0) {
    S.pregnant--;
    if (S.pregnant === 0) {
      const name = pick(['Liam','Emma','Noah','Jade','Gabriel','Louise','Arthur','Chloé',' Raphaël','Alice']);
      S.children.push({ name, age: 0, love: 80 });
      p.happiness += 15;
      addLog(`👶 NAISSANCE ! ${name} vient de naître ! Bonheur +15.`);
    }
  }
  // Enfants vieillissent et coûtent
  S.children.forEach(ch => { if (S.month % 12 === 0) ch.age++; });
  if (S.children.length > 0) {
    const cost = childCost(S) * S.children.length;
    p.money -= cost;
    bilan.depenses.push({ label: `👶 Enfants (${S.children.length})`, amount: -cost });
  }
  if (S.pet) { p.money -= 30; bilan.depenses.push({ label: `${S.pet} (nourriture)`, amount: -30 }); }

  // Revenus
  if (S.rentalIncome > 0) { p.money += Math.round(S.rentalIncome); bilan.revenus.push({ label: '🏢 Loyers perçus', amount: Math.round(S.rentalIncome) }); }
  if (S.job) { p.money += S.job.salary; bilan.revenus.push({ label: `💼 Salaire (${S.job.title})`, amount: S.job.salary }); }
  if (S.married && S.partner && S.partner.income) { const half = Math.round(S.partner.income / 2); p.money += half; bilan.revenus.push({ label: `💞 Revenu conjoint (50%)`, amount: half }); }

  // Dépenses
  if (!S.ownsHome) { const r = rentFor(S); p.money -= r; bilan.depenses.push({ label: '🏠 Loyer', amount: -r }); }

  // Entreprise
  if (S.company) {
    const co = tickCompany(c, p);
    bilan.revenus.push({ label: `🏢 ${co.name} — CA`, amount: co.monthlyRevenue });
    bilan.depenses.push({ label: `🏢 Salaires + charges`, amount: -(co.salaries + co.charges) });
  }

  // Dette
  if (S.loan > 0) { const interest = Math.round(S.loan * 0.01); p.money -= interest; bilan.depenses.push({ label: '🏦 Intérêts dette (1%)', amount: -interest }); }

  // Usure
  p.health = clamp(p.health - randInt(0, 2), 1, 100);
  p.happiness = clamp(p.happiness - randInt(0, 1) + (S.job || S.company ? 1 : 0), 0, 100);
  if (S.partner) S.partner.love = clamp(S.partner.love - randInt(0, 1), 0, 100);

  S.lastBilan = bilan;
  const total = bilan.revenus.reduce((a, r) => a + r.amount, 0) + bilan.depenses.reduce((a, r) => a + r.amount, 0);
  addLog(`📒 Bilan ${bilan.date} : ${total >= 0 ? '+' : ''}${fmtMoney(total)} (${bilan.revenus.length} revenus, ${bilan.depenses.length} dépenses).`);

  const end = checkEndings();
  if (end) return end;
  save();
  return null;
}

function tickCompany(c, p) {
  const co = S.company;
  const marketFactor = 0.7 + rand() * 0.6 + Math.sin(S.month / 6) * 0.15;
  co.monthlyRevenue = Math.round((500 + co.marketing * 800 + co.employees * 600) * (1 + p.skills / 80) * marketFactor * c.opportunity);
  co.salaries = co.employees * Math.round(1200 * c.costOfLiving);
  co.charges = Math.round(200 * c.costOfLiving + co.rd * 300);
  const profit = co.monthlyRevenue - co.salaries - co.charges;
  co.cash += profit;
  co.value = Math.max(0, Math.round(co.value * (1 + profit / 100000 * 0.1) + co.rd * 200 + (profit > 0 ? 500 : -300)));
  if (S.loan > 0 && co.cash > S.loan) { co.cash -= S.loan; addLog(`🏦 Prêt remboursé depuis la trésorerie de ${co.name} !`); S.loan = 0; }
  addLog(`🏢 ${co.name} : CA ${fmtMoney(co.monthlyRevenue)}, résultat ${fmtMoney(profit)}.`);
  return co;
}

/* ---------- Événements avec anti-répétition ---------- */
function eventWeight(e) { return typeof e.weight === 'function' ? e.weight(S) : (e.weight ?? 10); }

function currentEvent() {
  let pool = EVENTS.filter(e => {
    if (e.condition && !e.condition(S)) return false;
    if (eventWeight(e) <= 0) return false;
    const cd = S.cooldowns[e.id] || 0;
    if (S.month < cd) return false;
    return true;
  });
  if (pool.length === 0) {
    // fallback : ignorer les cooldowns pour ne jamais bloquer le jeu
    pool = EVENTS.filter(e => !e.condition || e.condition(S));
    for (const e of pool) S.cooldowns[e.id] = 0;
  }
  const total = pool.reduce((sum, e) => sum + eventWeight(e), 0) || 1;
  let r = Math.random() * total;
  for (const e of pool) { r -= eventWeight(e); if (r <= 0) return e; }
  return pool[0];
}

function applyChoice(event, choiceIndex) {
  const before = snapshot();
  const choice = event.choices[choiceIndex];
  if (choice.condition && !choice.condition(S)) return null;

  playMonth();
  const result = choice.apply(S);

  S.cooldowns[event.id] = S.month + EVENT_COOLDOWN;
  const deltas = computeDeltas(before);
  const v = verdict(deltas);
  S.lastDeltas = { deltas, verdict: v, eventTag: event.tag, choiceLabel: choice.label, result };

  S.history.unshift({ date: monthLabel(), tag: event.tag, choice: choice.label, result, deltas, verdict: v });
  if (S.history.length > 100) S.history.length = 100;
  addLog(`👉 [${event.tag}] ${choice.label} → ${result}`);

  const end = checkEndings();
  save();
  return end || { event, result };
}

/* ---------- Fins ---------- */
function checkEndings() {
  const sorted = [...ENDINGS].sort((a, b) => a.priority - b.priority);
  for (const e of sorted) {
    if (e.check(S)) { S.ending = e; addLog(`🏁 ${e.trophy} ${e.title}`); save(); return e; }
  }
  return null;
}

/* ---------- Actions entreprise ---------- */
function companyAction(action) {
  const co = S.company;
  if (!co) return 'Pas d\'entreprise.';
  switch (action) {
    case 'hire': if (co.cash < 2000) return 'Trésorerie insuffisante.'; co.cash -= 2000; co.employees++; return `👥 +1 employé (-2 000 € tréso).`; 
    case 'rd': if (co.cash < 1000) return 'Trésorerie insuffisante.'; co.cash -= 1000; co.rd++; return `🔬 R&D +1 (-1 000 €).`;
    case 'marketing': if (co.cash < 1500) return 'Trésorerie insuffisante.'; co.cash -= 1500; co.marketing++; return `📣 Marketing +1 (-1 500 €).`;
    case 'repay': { const amt = Math.min(S.loan, co.cash); if (amt <= 0) return 'Rien à rembourser.'; co.cash -= amt; S.loan -= amt; return `🏦 ${fmtMoney(amt)} remboursés.`; }
    case 'sell': { const v = co.value; S.player.money += v; const name = co.name; S.company = null; return `💰 ${name} vendue pour ${fmtMoney(v)} !`; }
  }
  return 'Action inconnue.';
}

/* ---------- Logs / dates ---------- */
function addLog(msg) { S.log.unshift(`[${monthLabel()}] ${msg}`); if (S.log.length > 150) S.log.length = 150; }
function monthLabel() {
  const months = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
  return `${months[S.month % 12]} ${2026 + Math.floor(S.month / 12)}`;
}
function currentDateLabel() { return monthLabel(); }

/* ---------- Sauvegarde ---------- */
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() { try { const raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
function wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
