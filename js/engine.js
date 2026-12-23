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
    loan: cfg.money < 0 ? Math.abs(cfg.money) : 0, // dette de départ = prêt, pas d'argent négatif en plus
    ownsHome: false, homeValue: 0,
    properties: [], stocks: [], cryptos: [],
    car: null, insurance: null, pension: 0,
    partner: null, married: false, pregnant: 0, children: [], pet: null,
    week: 0, log: [], history: [],
    flags: {}, cooldowns: {},
    lastBilan: null, lastMonthBilan: null, monthAcc: null, lastDeltas: null,
    ending: null,
  };
  if (cfg.money < 0) S.player.money = 0; // la dette de départ est dans S.loan, pas dans money (évite le double comptage)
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

/* ---------- Semaine (1 décision = 1 semaine ; 4 semaines = 1 mois) ---------- */
const WEEKS_PER_MONTH = 4;

function playWeek() {
  if (S.ending) return S.ending;
  S.week++;
  const p = S.player, c = countryOf(S);
  const W = WEEKS_PER_MONTH;
  const bilan = { revenus: [], depenses: [], date: weekLabel(), kind: 'semaine' };

  // accumulateur mensuel
  if (!S.monthAcc) S.monthAcc = { revenus: [], depenses: [] };
  const acc = S.monthAcc;
  const pushBoth = (arr, item) => { bilan[arr].push(item); acc[arr].push(item); };

  if (S.week % (12 * W) === 0) { p.age++; addLog(`🎂 ${p.name} a ${p.age} ans.`); }

  // Naissance (9 mois = 36 semaines)
  if (S.pregnant > 0) { S.pregnant--; if (S.pregnant === 0) { const name = pick(['Liam','Emma','Noah','Jade','Gabriel','Louise','Arthur','Chloée','Raphaël','Alice']); S.children.push({ name, age: 0, love: 80 }); p.happiness += 15; addLog(`👶 NAISSANCE de ${name} ! Bonheur +15.`); } }
  S.children.forEach(ch => { if (S.week % (12 * W) === 0) ch.age++; });

  // --- Dépenses hebdo (mensuel / 4) ---
  if (S.children.length) { const cost = Math.round(childCost(S) * S.children.length / W); p.money -= cost; pushBoth('depenses', { label: `👶 Enfants (${S.children.length})`, amount: -cost }); }
  if (S.pet) { const cost = Math.round(30 / W); p.money -= cost; pushBoth('depenses', { label: `${S.pet}`, amount: -cost }); }
  if (S.car) { const cost = Math.round(80 * c.costOfLiving / W); p.money -= cost; S.car.wear = Math.min(100, S.car.wear + 0.25); S.car.value = Math.max(500, Math.round(S.car.value * 0.9988)); pushBoth('depenses', { label: '🚗 Entretien voiture', amount: -cost }); }
  if (S.insurance) { const cost = Math.round(S.insurance.monthly / W); p.money -= cost; pushBoth('depenses', { label: '🛡️ Assurance santé', amount: -cost }); }
  if (!S.ownsHome) { const r = Math.round(rentFor(S) / W); p.money -= r; pushBoth('depenses', { label: `🏠 Loyer (niveau ${TIER_NAMES[lifestyleTier(S)]})`, amount: -r }); }
  else {
    pushBoth('depenses', { label: '🏠 Propriétaire (pas de loyer)', amount: 0 });
    const entretien = Math.round(lifestyleTier(S) * 80 * c.costOfLiving / W);
    if (entretien > 0) { p.money -= entretien; pushBoth('depenses', { label: '🔧 Entretien logement', amount: -entretien }); }
  }
  // Charges de vie selon le niveau de vie (télécom, transport, abonnements...)
  const lifeCost = Math.round((30 + lifestyleTier(S) * 70) * c.costOfLiving / W);
  p.money -= lifeCost; pushBoth('depenses', { label: '🧾 Charges de vie', amount: -lifeCost });

  // --- Revenus hebdo ---
  (S.properties || []).forEach(pr => { const r = Math.round(pr.rent / W); p.money += r; if (!S.ownsHome || pr.value !== S.homeValue) pushBoth('revenus', { label: `🏢 Loyer ${pr.name}`, amount: r }); });
  if (S.job) { const s = Math.round(S.job.salary / W); p.money += s; pushBoth('revenus', { label: `💼 Salaire (${S.job.title})`, amount: s }); }
  if (S.married && S.partner && S.partner.income) { const half = Math.round(S.partner.income / 2 / W); p.money += half; pushBoth('revenus', { label: '💞 Revenu conjoint (50%)', amount: half }); }
  (S.stocks || []).forEach(st => { const dv = Math.round(st.shares * st.price * 0.02 / 48); if (dv > 0) { p.money += dv; pushBoth('revenus', { label: `📈 Dividendes ${stockById(st.id).name}`, amount: dv }); } });
  if (S.pension > 0) { const i = Math.round(S.pension * 0.02 / 48); S.pension += i; pushBoth('revenus', { label: '🏦 Intérêts retraite', amount: i }); }

  // Marchés : cours chaque semaine (volatilité réduite pour garder la même amplitude mensuelle)
  (S.stocks || []).forEach(st => { const s0 = stockById(st.id); st.price = Math.max(1, Math.round(st.price * (1 + (rand() - 0.48) * s0.vol / 2))); });
  (S.cryptos || []).forEach(cr => { const c0 = cryptoById(cr.id); cr.price = Math.max(0.0001, cr.price * (1 + (rand() - 0.45) * c0.vol / 2)); });

  // Entreprise (hebdo)
  if (S.company) { const co = tickCompany(c, p, W); pushBoth('revenus', { label: `🏢 ${co.name} — CA`, amount: co.weeklyRevenue }); if (co.weeklyCosts > 0) pushBoth('depenses', { label: `🏢 Salaires + charges`, amount: -co.weeklyCosts }); }

  // Dette (0,5%/mois → /4 par semaine)
  if (S.loan > 0) { const i = Math.round(S.loan * 0.005 / W); p.money -= i; pushBoth('depenses', { label: '🏦 Intérêts dette', amount: -i }); }

  // Usure
  p.health = clamp(p.health - (rand() < 0.3 ? 1 : 0), 1, 100);
  p.happiness = clamp(p.happiness + (S.job || S.company ? 1 : 0) - (rand() < 0.5 ? 1 : 0), 0, 100);
  if (S.partner) S.partner.love = clamp(S.partner.love - (rand() < 0.4 ? 1 : 0), 0, 100);

  S.lastBilan = bilan;
  const total = bilan.revenus.reduce((a, r) => a + r.amount, 0) + bilan.depenses.reduce((a, r) => a + r.amount, 0);

  // --- Fin de mois : bilan mensuel complet ---
  if (S.week % W === 0) {
    const mb = { revenus: acc.revenus, depenses: acc.depenses, date: weekLabel(), kind: 'mois' };
    S.lastMonthBilan = mb;
    S.monthAcc = null;
    const mtotal = mb.revenus.reduce((a, r) => a + r.amount, 0) + mb.depenses.reduce((a, r) => a + r.amount, 0);
    addLog(`📒📅 BILAN MENSUEL ${mb.date} : ${mtotal >= 0 ? '+' : ''}${fmtMoney(mtotal)} — ${mb.revenus.length} revenus, ${mb.depenses.length} dépenses.`);
  } else {
    addLog(`📒 Semaine ${weekLabel()} : ${total >= 0 ? '+' : ''}${fmtMoney(total)}.`);
  }

  const end = checkEndings();
  if (end) return end;
  save();
  return null;
}

function tickCompany(c, p, W) {
  const co = S.company;
  const market = 0.7 + rand() * 0.6 + Math.sin(S.week / 24) * 0.15;
  const monthlyRev = Math.round((500 + co.marketing * 800 + co.employees * 600 + co.rd * 150) * (1 + p.skills / 80) * market * c.opportunity);
  co.weeklyRevenue = Math.round(monthlyRev / W);
  co.monthlyRevenue = monthlyRev;
  co.weeklyCosts = Math.round((co.employees * 1200 * c.costOfLiving + 200 * c.costOfLiving + co.rd * 300) / W);
  const profit = co.weeklyRevenue - co.weeklyCosts;
  co.cash += profit;
  co.value = Math.max(0, Math.round(co.value * (1 + profit / 400000) + co.rd * 50 + (profit > 0 ? 120 : -80)));
  if (S.loan > 0 && co.cash > S.loan) { co.cash -= S.loan; addLog(`🏦 Prêt remboursé depuis ${co.name} !`); S.loan = 0; }
  if (S.week % W === 0) addLog(`🏢 ${co.name} : CA hebdo ${fmtMoney(co.weeklyRevenue)}, résultat ${fmtMoney(profit)}.`);
  return co;
}

/* ---------- Événements ---------- */
function eventWeight(e) { return typeof e.weight === 'function' ? e.weight(S) : (e.weight ?? 10); }
function currentEvent() {
  // Mémoïsé par semaine : même événement (et son trigger) jusqu'au prochain choix
  if (S._evWeek === S.week && S._evId) {
    const cached = EVENTS.find(x => x.id === S._evId);
    if (cached) return cached;
  }
  let pool = EVENTS.filter(e => (!e.condition || e.condition(S)) && eventWeight(e) > 0 && S.week >= (S.cooldowns[e.id] || 0));
  if (!pool.length) { pool = EVENTS.filter(e => !e.condition || e.condition(S)); for (const e of pool) S.cooldowns[e.id] = 0; }
  const total = pool.reduce((s, e) => s + eventWeight(e), 0) || 1;
  let r = Math.random() * total;
  let chosen = pool[0];
  for (const e of pool) { r -= eventWeight(e); if (r <= 0) { chosen = e; break; } }
  if (chosen.trigger) chosen.trigger(S);
  S._evWeek = S.week;
  S._evId = chosen.id;
  return chosen;
}

function applyChoice(event, choiceIndex) {
  const before = snapshot();
  const choice = event.choices[choiceIndex];
  if (choice.condition && !choice.condition(S)) return null;
  playWeek();
  const result = sober(choice.apply(S));
  S.cooldowns[event.id] = S.week + EVENT_COOLDOWN;
  // tracer le coût/gain du choix dans le bilan du mois
  const moneyDelta = S.player.money - before.money;
  if (S.lastBilan && Math.abs(moneyDelta) > 0.5) {
    const net = moneyDelta; // inclut déjà salaire/loyer du mois; on isole le choix via history
  }
  const deltas = computeDeltas(before);
  const v = verdict(deltas);
  S.lastDeltas = { deltas, verdict: v, eventTag: event.tag, choiceLabel: choice.label, result };
  S.history.unshift({ date: weekLabel(), tag: event.tag, choice: choice.label, result, deltas, verdict: v });
  if (S.history.length > 150) S.history.length = 150;
  addLog(`👉 [${event.tag}] ${choice.label} → ${result}`);
  const end = checkEndings();
  save();
  return end || { event, result };
}

/* Ton sobre : on retire les emojis de tête et les "!" des résultats (interface garde ses icônes) */
function sober(t) {
  if (!t || typeof t !== 'string') return t;
  return t.replace(/^[🎉🚀💸🔥✨🌟💯😱🤑🎊🤩😭⚠️🚨]+ ?/, '').replace(/ !+/g, '.').replace(/\s+!/g, '.');
}

/* ---------- Actions libres (ne font JAMAIS avancer le temps) ---------- */
function commitAction(label, result, before) {
  result = sober(result);
  const deltas = computeDeltas(before);
  const v = verdict(deltas);
  S.lastDeltas = { deltas, verdict: v, eventTag: '🎬 Action libre', choiceLabel: label, result };
  S.history.unshift({ date: weekLabel(), tag: '🎬 Action', choice: label, result, deltas, verdict: v });
  addLog(`🎬 ${label} → ${result}`);
  const end = checkEndings();
  save();
  return end || { result, deltas, verdict: v };
}

function lifeAction(actionId) {
  const action = ACTIONS.find(a => a.id === actionId);
  if (!action || (action.condition && !action.condition(S))) return null;
  const before = snapshot();
  const result = action.apply(S);
  return commitAction(action.label, result, before);
}

/* ---------- Actions avec montant / paramètre choisi par le joueur ---------- */
function customAction(id, params) {
  const p = S.player;
  const before = snapshot();
  let result = '';
  if (id === 'buy_stock') {
    const st = stockById(params.stockId);
    const amount = Math.round(params.amount);
    if (amount < 10) result = 'Montant trop faible.';
    else if (amount > p.money) result = 'Fonds insuffisants.';
    else {
      const qty = amount / st.price;
      p.money -= amount;
      S.stocks = S.stocks || [];
      const ex = S.stocks.find(x => x.id === st.id);
      if (ex) { ex.avg = (ex.avg * ex.shares + amount) / (ex.shares + qty); ex.shares += qty; } else S.stocks.push({ id: st.id, shares: qty, avg: st.price, price: st.price });
      result = `📈 Tu achètes ${qty.toFixed(2)} action(s) ${st.name} @ ${fmtMoney(st.price)} pour ${fmtMoney(amount)}.`;
    }
  } else if (id === 'buy_crypto') {
    const c = cryptoById(params.cryptoId);
    const amount = Math.round(params.amount);
    if (amount < 10) result = 'Montant trop faible.';
    else if (amount > p.money) result = 'Fonds insuffisants.';
    else {
      const qty = amount / c.price;
      p.money -= amount;
      S.cryptos = S.cryptos || [];
      const ex = S.cryptos.find(x => x.id === c.id);
      if (ex) { ex.avg = (ex.avg * ex.amount + amount) / (ex.amount + qty); ex.amount += qty; } else S.cryptos.push({ id: c.id, amount: qty, avg: c.price, price: c.price });
      result = `🪙 Tu achètes ${qty.toFixed(4)} ${c.name} pour ${fmtMoney(amount)}.`;
    }
  } else if (id === 'pension_deposit') {
    const amount = Math.round(params.amount);
    if (amount > p.money) result = 'Fonds insuffisants.';
    else if (amount < 50) result = 'Minimum 50 €.';
    else { p.money -= amount; S.pension = (S.pension || 0) + amount; result = `🏦 +${fmtMoney(amount)} versés sur ton épargne retraite (2%/an composés). Total : ${fmtMoney(S.pension)}.`; }
  } else if (id === 'insure') {
    const plans = { basic: { name: 'Basique', monthly: Math.round(20 * countryOf(S).costOfLiving), cover: 0.3 }, standard: { name: 'Standard', monthly: Math.round(40 * countryOf(S).costOfLiving), cover: 0.5 }, premium: { name: 'Premium', monthly: Math.round(80 * countryOf(S).costOfLiving), cover: 0.7 } };
    const plan = plans[params.plan];
    if (!plan) result = 'Formule inconnue.';
    else if (S.insurance) result = 'Tu es déjà assuré.';
    else { S.insurance = { monthly: plan.monthly, cover: plan.cover, name: plan.name }; p.health += 3; result = `🛡️ Assurance ${plan.name} souscrite : -${fmtMoney(plan.monthly)}/mois, remboursements ${Math.round(plan.cover*100)}% des soins. Santé +3.`; }
  } else if (id === 'buy_property') {
    const prop = params.property;
    if (!prop) result = 'Aucun bien choisi.';
    else if (prop.price > p.money) result = 'Fonds insuffisants.';
    else {
      p.money -= prop.price;
      S.properties = S.properties || [];
      S.properties.push({ name: prop.name, value: prop.price, rent: prop.rent });
      if (!S.ownsHome) { S.ownsHome = true; S.homeValue = prop.price; }
      result = `🏡 ${prop.name} acheté pour ${fmtMoney(prop.price)}${S.ownsHome ? ' — tu y vis, fini le loyer !' : ''} Loyer : +${fmtMoney(prop.rent)}/mois.`;
    }
  } else if (id === 'sell_property') {
    const i = params.index;
    if (!S.properties || !S.properties[i]) result = 'Bien introuvable.';
    else {
      const prop = S.properties[i];
      const sell = Math.round(prop.value * (0.9 + rand() * 0.3));
      p.money += sell;
      S.properties.splice(i, 1);
      if (S.ownsHome && S.homeValue === prop.value) { S.ownsHome = false; S.homeValue = 0; }
      result = `🏡 ${prop.name} vendu ${fmtMoney(sell)} (${sell >= prop.value ? 'plus-value +' : 'moins-value '}${fmtMoney(Math.abs(sell - prop.value))}).`;
    }
  }
  return commitAction('🎬 ' + id, result, before);
}

/* Génère une liste de biens disponibles à l'achat */
/* La liste des biens disponibles dépend du niveau de vie : plus tu es riche, plus tu vois de gros biens */
function propertyListings() {
  const sqm = countryOf(S).pricePerSqm || 4000;
  const tier = lifestyleTier(S);
  const catalogs = [
    [ // tier 0 — modeste
      { name: 'Chambre en colocation', m2: 12, mult: 0.35 },
      { name: 'Studio 25 m²', m2: 25, mult: 0.9 },
      { name: '2-pièces 45 m²', m2: 45, mult: 1.0 },
    ],
    [ // tier 1 — confortable
      { name: 'Studio 25 m²', m2: 25, mult: 0.9 },
      { name: '2-pièces 45 m²', m2: 45, mult: 1.0 },
      { name: '3-pièces 65 m²', m2: 65, mult: 1.15 },
      { name: 'Local commercial 60 m²', m2: 60, mult: 1.5 },
    ],
    [ // tier 2 — aisé
      { name: 'Appartement standing 80 m²', m2: 80, mult: 1.6 },
      { name: 'Maison 120 m² + jardin', m2: 120, mult: 1.4 },
      { name: 'Duplex 110 m²', m2: 110, mult: 1.8 },
      { name: 'Local commercial 60 m²', m2: 60, mult: 1.5 },
    ],
    [ // tier 3 — luxueux
      { name: 'Penthouse 150 m² terrasse', m2: 150, mult: 2.6 },
      { name: 'Villa 250 m² + piscine', m2: 250, mult: 2.2 },
      { name: 'Hôtel particulier 400 m²', m2: 400, mult: 3.0 },
      { name: 'Château + domaine 20 ha', m2: 800, mult: 6.0 },
      { name: 'Île privée', m2: 5000, mult: 30.0 },
    ],
  ];
  const defs = catalogs[Math.min(tier, 3)];
  return defs.map(d => {
    const price = Math.round(d.m2 * sqm * d.mult / 1000) * 1000;
    return { name: d.name, price, rent: Math.round(price * 0.0045 / 10) * 10 }; // rendement brut ~5,4%/an
  });
}

/* ---------- Fins ----------
   Règle : la partie ne s'arrête QUE à la mort du perso (santé 0 ou âge 90).
   Tous les autres "trophées" (riche, licorne, entrepreneur...) se débloquent
   en cours de partie sans arrêter le jeu. */
function isGameOver(e) { return e.id === 'death' || e.id.startsWith('retired'); }

function checkEndings() {
  // Trophées débloqués (sans game over)
  S.newTrophies = [];
  for (const e of ENDINGS) {
    if (isGameOver(e)) continue;
    if (e.check(S) && !S.flags['trophy_' + e.id]) {
      S.flags['trophy_' + e.id] = true;
      S.newTrophies.push(e);
      addLog(`🏆 TROPHÉE débloqué : ${e.trophy} ${e.title} !`);
    }
  }
  // Game over uniquement à la mort
  const go = ENDINGS.filter(isGameOver).sort((a, b) => a.priority - b.priority);
  for (const e of go) {
    if (e.check(S)) {
      S.ending = e;
      // le trophée "principal" = meilleur trophée débloqué, sinon la fin elle-même
      const trophies = ENDINGS.filter(x => !isGameOver(x) && S.flags['trophy_' + x.id]).sort((a, b) => a.priority - b.priority);
      S.bestTrophy = trophies[0] || e;
      addLog(`🏁 Fin de vie : ${e.trophy} ${e.title}`);
      save();
      return e;
    }
  }
  save();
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
function addLog(msg) { S.log.unshift(`[${weekLabel()}] ${msg}`); if (S.log.length > 200) S.log.length = 200; }
const MONTHS_FR = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
function monthLabel() { const mIdx = Math.floor(S.week / WEEKS_PER_MONTH); return `${MONTHS_FR[mIdx % 12]} ${2026 + Math.floor(mIdx / 12)}`; }
function weekLabel() { return `${monthLabel()} · S${(S.week % WEEKS_PER_MONTH) + 1}`; }
function currentDateLabel() { return weekLabel(); }

/* ---------- Sauvegarde ---------- */
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() { try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
