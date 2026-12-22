/* ============================================================
   LIFE 2.0 — V3 — Moteur
   ============================================================ */

const SAVE_KEY = 'life2_save_v3';
let S = null;

function newGame(cfg) {
  S = {
    player: { name: cfg.name, age: cfg.age, country: cfg.country, money: cfg.money, health: cfg.health, happiness: cfg.happiness, skills: cfg.skills, reputation: 10, degree: null },
    backstory: cfg.backstory || '',
    companyName: cfg.companyName || null,
    company: null, job: null,
    loan: cfg.money < 0 ? Math.abs(cfg.money) : 0,
    ownsHome: false, homeValue: 0,
    properties: [], stocks: [], cryptos: [],
    car: null, insurance: null, pension: 0,
    partner: null, married: false, pregnant: 0, children: [], pet: null,
    month: 0, log: [], history: [],
    flags: {}, cooldowns: {},
    lastBilan: null, lastDeltas: null,
    ending: null,
  };
  if (cfg.money < 0) S.player.money = cfg.money; // dette de départ = argent négatif + loan
  addLog(`🎬 ${S.player.name} entre dans la vie à ${S.player.age} ans — ${countryOf(S).flag} ${countryOf(S).name}. ${S.backstory}`);
  save();
  return S;
}

/* ---------- Deltas ---------- */
function snapshot() {
  return {
    money: S.player.money, health: S.player.health, happiness: S.player.happiness,
    skills: S.player.skills, reputation: S.player.reputation, age: S.player.age,
    love: S.partner ? S.partner.love : null,
    companyCash: S.company ? S.company.cash : null,
    companyValue: S.company ? S.company.value : null,
    children: S.children.length, loan: S.loan,
    wealth: totalWealth(S),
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
  add('💎', 'Patrimoine', totalWealth(S) - before.wealth, '€');
  return d;
}
function verdict(deltas) {
  const score = deltas.reduce((sum, d) => {
    if (['Argent', 'Valo boîte', 'Tréso boîte', 'Patrimoine'].includes(d.label)) return sum + d.delta / 500;
    if (['Santé', 'Bonheur', 'Amour', 'Skills', 'Réputation'].includes(d.label)) return sum + d.delta / 5;
    return sum - Math.abs(d.delta);
  }, 0);
  if (score >= 4) return { emoji: '🌟', text: 'Décision excellente !' };
  if (score >= 1.5) return { emoji: '👍', text: 'Bonne décision.' };
  if (score >= -1) return { emoji: '😐', text: 'Effet neutre.' };
  if (score >= -4) return { emoji: '👎', text: 'Mauvaise décision...' };
  return { emoji: '💀', text: 'Aïe. Conséquences lourdes.' };
}

/* ---------- Mois ---------- */
function playMonth() {
  if (S.ending) return S.ending;
  S.month++;
  const p = S.player, c = countryOf(S);
  const bilan = { revenus: [], depenses: [], date: monthLabel() };

  if (S.month % 12 === 0) { p.age++; addLog(`🎂 ${p.name} a ${p.age} ans.`); }

  // Naissance
  if (S.pregnant > 0) { S.pregnant--; if (S.pregnant === 0) { const name = pick(['Liam','Emma','Noah','Jade','Gabriel','Louise','Arthur','Chloé','Raphaël','Alice']); S.children.push({ name, age: 0, love: 80 }); p.happiness += 15; addLog(`👶 NAISSANCE de ${name} ! Bonheur +15.`); } }
  S.children.forEach(ch => { if (S.month % 12 === 0) ch.age++; });
  if (S.children.length) { const cost = childCost(S) * S.children.length; p.money -= cost; bilan.depenses.push({ label: `👶 Enfants (${S.children.length})`, amount: -cost }); }
  if (S.pet) { p.money -= 30; bilan.depenses.push({ label: `${S.pet}`, amount: -30 }); }
  if (S.car) { const wear = Math.round(80 * c.costOfLiving); p.money -= wear; S.car.wear = Math.min(100, S.car.wear + 1); S.car.value = Math.max(500, Math.round(S.car.value * 0.995)); bilan.depenses.push({ label: '🚗 Entretien voiture', amount: -wear }); }
  if (S.insurance) { p.money -= S.insurance.monthly; bilan.depenses.push({ label: '🛡️ Assurance santé', amount: -S.insurance.monthly }); }

  // Revenus
  (S.properties || []).forEach(pr => { const r = pr.rent; p.money += r; if (!S.ownsHome || pr.value !== S.homeValue) bilan.revenus.push({ label: `🏢 Loyer ${pr.name}`, amount: r }); });
  if (S.job) { p.money += S.job.salary; bilan.revenus.push({ label: `💼 Salaire (${S.job.title})`, amount: S.job.salary }); }
  if (S.married && S.partner && S.partner.income) { const half = Math.round(S.partner.income / 2); p.money += half; bilan.revenus.push({ label: '💞 Revenu conjoint (50%)', amount: half }); }
  // Dividendes actions (2%/an estimé)
  (S.stocks || []).forEach(st => { const dv = Math.round(st.shares * st.price * 0.02 / 12); if (dv > 0) { p.money += dv; bilan.revenus.push({ label: `📈 Dividendes ${stockById(st.id).name}`, amount: dv }); } });
  // Pension : intérêts composés 2%/an
  if (S.pension > 0) { const i = Math.round(S.pension * 0.02 / 12); S.pension += i; bilan.revenus.push({ label: '🏦 Intérêts épargne retraite', amount: i }); }

  // Dépenses fixes
  if (!S.ownsHome) { const r = rentFor(S); p.money -= r; bilan.depenses.push({ label: '🏠 Loyer', amount: -r }); }
  else bilan.depenses.push({ label: '🏠 (Propriétaire : pas de loyer)', amount: 0 });

  // Marchés : mise à jour des cours
  (S.stocks || []).forEach(st => { const s0 = stockById(st.id); st.price = Math.max(1, Math.round(st.price * (1 + (rand() - 0.48) * s0.vol))); });
  (S.cryptos || []).forEach(cr => { const c0 = cryptoById(cr.id); cr.price = Math.max(0.0001, cr.price * (1 + (rand() - 0.45) * c0.vol)); });

  // Entreprise
  if (S.company) { const co = tickCompany(c, p); bilan.revenus.push({ label: `🏢 ${co.name} — CA`, amount: co.monthlyRevenue }); if (co.salaries + co.charges > 0) bilan.depenses.push({ label: `🏢 Salaires + charges`, amount: -(co.salaries + co.charges) }); }

  // Dette
  if (S.loan > 0) { const i = Math.round(S.loan * 0.005); p.money -= i; bilan.depenses.push({ label: '🏦 Intérêts dette (0,5%)', amount: -i }); }

  // Usure
  p.health = clamp(p.health - randInt(0, 1), 1, 100);
  p.happiness = clamp(p.happiness + (S.job || S.company ? 1 : 0) - randInt(0, 1), 0, 100);
  if (S.partner) S.partner.love = clamp(S.partner.love - randInt(0, 1), 0, 100);

  S.lastBilan = bilan;
  const total = bilan.revenus.reduce((a, r) => a + r.amount, 0) + bilan.depenses.reduce((a, r) => a + r.amount, 0);
  addLog(`📒 Bilan ${bilan.date} : ${total >= 0 ? '+' : ''}${fmtMoney(total)}.`);

  const end = checkEndings();
  if (end) return end;
  save();
  return null;
}

function tickCompany(c, p) {
  const co = S.company;
  const market = 0.7 + rand() * 0.6 + Math.sin(S.month / 6) * 0.15;
  co.monthlyRevenue = Math.round((500 + co.marketing * 800 + co.employees * 600 + co.rd * 150) * (1 + p.skills / 80) * market * c.opportunity);
  co.salaries = co.employees * Math.round(1200 * c.costOfLiving);
  co.charges = Math.round(200 * c.costOfLiving + co.rd * 300);
  const profit = co.monthlyRevenue - co.salaries - co.charges;
  co.cash += profit;
  co.value = Math.max(0, Math.round(co.value * (1 + profit / 100000 * 0.1) + co.rd * 200 + (profit > 0 ? 500 : -300)));
  if (S.loan > 0 && co.cash > S.loan) { co.cash -= S.loan; addLog(`🏦 Prêt remboursé depuis ${co.name} !`); S.loan = 0; }
  addLog(`🏢 ${co.name} : CA ${fmtMoney(co.monthlyRevenue)}, résultat ${fmtMoney(profit)}.`);
  return co;
}

/* ---------- Événements ---------- */
function eventWeight(e) { return typeof e.weight === 'function' ? e.weight(S) : (e.weight ?? 10); }
function currentEvent() {
  let pool = EVENTS.filter(e => (!e.condition || e.condition(S)) && eventWeight(e) > 0 && S.month >= (S.cooldowns[e.id] || 0));
  if (!pool.length) { pool = EVENTS.filter(e => !e.condition || e.condition(S)); for (const e of pool) S.cooldowns[e.id] = 0; }
  const total = pool.reduce((s, e) => s + eventWeight(e), 0) || 1;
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
  // tracer le coût/gain du choix dans le bilan du mois
  const moneyDelta = S.player.money - before.money;
  if (S.lastBilan && Math.abs(moneyDelta) > 0.5) {
    const net = moneyDelta; // inclut déjà salaire/loyer du mois; on isole le choix via history
  }
  const deltas = computeDeltas(before);
  const v = verdict(deltas);
  S.lastDeltas = { deltas, verdict: v, eventTag: event.tag, choiceLabel: choice.label, result };
  S.history.unshift({ date: monthLabel(), tag: event.tag, choice: choice.label, result, deltas, verdict: v });
  if (S.history.length > 150) S.history.length = 150;
  addLog(`👉 [${event.tag}] ${choice.label} → ${result}`);
  const end = checkEndings();
  save();
  return end || { event, result };
}

/* ---------- Actions libres (ne font pas avancer le temps) ---------- */
function lifeAction(actionId) {
  const action = ACTIONS.find(a => a.id === actionId);
  if (!action || (action.condition && !action.condition(S))) return null;
  const before = snapshot();
  const result = action.apply(S);
  const deltas = computeDeltas(before);
  const v = verdict(deltas);
  S.lastDeltas = { deltas, verdict: v, eventTag: '🎬 Action libre', choiceLabel: action.label, result };
  S.history.unshift({ date: monthLabel(), tag: '🎬 Action', choice: action.label, result, deltas, verdict: v });
  addLog(`🎬 ${action.label} → ${result}`);
  const end = checkEndings();
  save();
  return end || { result, deltas, verdict: v };
}

/* ---------- Fins ---------- */
function checkEndings() {
  const sorted = [...ENDINGS].sort((a, b) => a.priority - b.priority);
  for (const e of sorted) { if (e.check(S)) { S.ending = e; addLog(`🏁 ${e.trophy} ${e.title}`); save(); return e; } }
  return null;
}

/* ---------- Actions entreprise ---------- */
function companyAction(action) {
  const co = S.company;
  if (!co) return 'Pas d\'entreprise.';
  switch (action) {
    case 'hire': if (co.cash < 2000) return 'Trésorerie insuffisante.'; co.cash -= 2000; co.employees++; return `👥 +1 employé (-2 000 €).`;
    case 'fire': if (co.employees <= 0) return 'Aucun employé.'; co.employees--; co.value = Math.round(co.value * 0.97); return `📉 -1 employé (plan social). Boîte -3% de valeur.`;
    case 'rd': if (co.cash < 1000) return 'Trésorerie insuffisante.'; co.cash -= 1000; co.rd++; return `🔬 R&D +1 (-1 000 €).`;
    case 'marketing': if (co.cash < 1500) return 'Trésorerie insuffisante.'; co.cash -= 1500; co.marketing++; return `📣 Marketing +1 (-1 500 €).`;
    case 'hq': { const cost = Math.round(20000 * countryOf(S).costOfLiving); if (co.cash < cost || co.hq) return co.hq ? 'Siège déjà acquis.' : 'Trésorerie insuffisante.'; co.cash -= cost; co.hq = true; co.value += Math.round(cost * 0.5); return `🏢 Siège social acquis (-${fmtMoney(cost)}), boîte valorisée.`; }
    case 'repay': { const amt = Math.min(S.loan, co.cash); if (amt <= 0) return 'Rien à rembourser.'; co.cash -= amt; S.loan -= amt; return `🏦 ${fmtMoney(amt)} remboursés.`; }
    case 'sell': { const v = co.value; S.player.money += v; const n = co.name; S.company = null; return `💰 ${n} vendue pour ${fmtMoney(v)} !`; }
  }
  return 'Action inconnue.';
}

/* ---------- Logs / dates ---------- */
function addLog(msg) { S.log.unshift(`[${monthLabel()}] ${msg}`); if (S.log.length > 200) S.log.length = 200; }
function monthLabel() { const m = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc']; return `${m[S.month % 12]} ${2026 + Math.floor(S.month / 12)}`; }
function currentDateLabel() { return monthLabel(); }

/* ---------- Sauvegarde ---------- */
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() { try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
