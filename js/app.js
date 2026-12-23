/* ============================================================
   LIFE 2.0 — V3 — Interface
   ============================================================ */

const app = document.getElementById('app');
let currentEventObj = null;

/* ---------- Accueil ---------- */
function showHome() {
  const save = load();
  app.innerHTML = `
    <div class="landing">
      <div class="logo">🎮</div>
      <h1>LIFE 2.0</h1>
      <p>Simule une vie entière.<br />Pop n'importe où dans le monde, tombe amoureux, monte ta boîte,<br />joue en bourse, deviens riche... ou finis ruiné.<br />Chaque décision affiche ses conséquences. 🏆</p>
      <a class="btn" href="game.html">▶ Jouer</a>
      ${save ? `<br /><br /><a class="btn secondary small" href="game.html?continue=1">↻ Reprendre (${save.player.name}, ${currentDateLabelOf(save)})</a>` : ''}
      <p style="margin-top:24px;font-size:.8rem;color:#7a7a9a">💡 Ajoute ce site à ton écran d'accueil pour y jouer comme une appli.</p>
    </div>`;
}

/* ---------- Création ---------- */
let cfg = { name: '', age: 25, country: 'fr', money: 8000, health: 80, happiness: 60, skills: 20, companyName: '', backstory: '' };
function randomizeCfg() {
  const c = pick(COUNTRIES), sit = pick(SITUATIONS.filter(s => s.id !== 'random'));
  cfg.age = randInt(START_AGE_MIN, START_AGE_MAX); cfg.country = c.id; cfg.money = sit.startMoney;
  cfg.backstory = pick(BACKSTORIES) + ` Tu démarres à ${c.flag} ${c.name} — ${sit.name.toLowerCase()}, ${fmtMoney(sit.startMoney)}.`;
  renderCreateForm();
}
function renderCreateForm() {
  app.innerHTML = `
    <h2 class="screen-title">🧬 Crée ton personnage</h2>
    <div class="form-group"><label>Prénom / Surnom</label><input type="text" id="f-name" maxlength="20" placeholder="Ex: Alex" value="${cfg.name}" /></div>
    <button class="btn secondary small" id="btn-random" style="width:100%;margin-bottom:16px">🎲 Naissance aléatoire</button>
    <div id="backstory" style="background:var(--card);border-radius:12px;padding:12px 14px;font-size:.85rem;color:var(--muted);font-style:italic;margin-bottom:16px;display:${cfg.backstory ? 'block' : 'none'}">${cfg.backstory}</div>
    <div class="form-group"><label>Âge de départ : <b id="age-val">${cfg.age}</b> ans</label><input type="range" id="f-age" min="${START_AGE_MIN}" max="${START_AGE_MAX}" value="${cfg.age}" /></div>
    <div class="form-group"><label>🌍 Où pop-tu dans la vie ? (${COUNTRIES.length} destinations)</label><div class="country-grid" id="country-grid"></div></div>
    <div class="form-group"><label>💼 Situation de départ</label><div class="situation-row" id="sit-row"></div></div>
    <div class="form-group"><label>🏢 Nom de ta future entreprise (optionnel)</label><input type="text" id="f-company" maxlength="24" placeholder="Ex: NovaCorp" value="${cfg.companyName}" /></div>
    <button class="btn" id="btn-start" style="width:100%">✨ Commencer ma vie</button>`;
  document.getElementById('f-name').oninput = e => cfg.name = e.target.value;
  document.getElementById('f-company').oninput = e => cfg.companyName = e.target.value;
  document.getElementById('f-age').oninput = e => { cfg.age = +e.target.value; document.getElementById('age-val').textContent = cfg.age; };
  document.getElementById('btn-random').onclick = randomizeCfg;
  const cg = document.getElementById('country-grid');
  COUNTRIES.forEach(c => {
    const el = document.createElement('div');
    el.className = 'country-card' + (cfg.country === c.id ? ' selected' : '');
    el.innerHTML = `<div class="flag">${c.flag}</div><div class="cname">${c.name}</div><div class="cmods">💸 ×${c.costOfLiving} · 🚀 ×${c.opportunity} · 🏥 ${Math.round(c.healthcare*100)}% · 🛡️ ${Math.round(c.stability*100)}%</div>`;
    el.title = c.desc;
    el.onclick = () => { cfg.country = c.id; cfg.backstory = ''; renderCreateForm(); };
    cg.appendChild(el);
  });
  const sr = document.getElementById('sit-row');
  SITUATIONS.forEach(s => {
    const el = document.createElement('div');
    el.className = 'sit-card' + (cfg.money === s.startMoney ? ' selected' : '');
    el.innerHTML = `<div class="emoji">${s.emoji}</div><div class="sname">${s.name}</div><div class="sdesc">${s.startMoney !== null ? fmtMoney(s.startMoney) : '?'}</div>`;
    el.onclick = () => { if (s.id === 'random') randomizeCfg(); else { cfg.money = s.startMoney; renderCreateForm(); } };
    sr.appendChild(el);
  });
  document.getElementById('btn-start').onclick = () => {
    if (!cfg.name.trim()) { toast('Donne un nom à ton perso !'); return; }
    cfg.health = clamp(90 - (cfg.age - 18) * 1.2 + randInt(-5, 5), 30, 100);
    cfg.happiness = cfg.money < 0 ? 35 : cfg.money > 50000 ? 75 : 60;
    cfg.skills = clamp(10 + (cfg.age - 18) * 1.5 + randInt(0, 10), 5, 60);
    newGame(cfg); showGame();
  };
}
function showCreate() {
  const saved = load();
  if (new URLSearchParams(location.search).has('continue') && saved) { S = saved; showGame(); return; }
  renderCreateForm();
}

/* ---------- Petits composants ---------- */
function statChip(emoji, val, color, label) {
  return `<div class="stat-chip" title="${label}"><div class="s-emoji">${emoji}</div><div class="s-val" style="color:${color}">${val}</div><div class="stat-bar"><div style="width:${clamp(typeof val === 'number' ? val : 50, 0, 100)}%;background:${color}"></div></div></div>`;
}
function deltasPanel() {
  if (!S.lastDeltas) return '';
  const { deltas, verdict, eventTag, choiceLabel } = S.lastDeltas;
  return `<div class="delta-panel"><div class="delta-verdict">${verdict.emoji} <b>${verdict.text}</b></div><div class="delta-sub">${eventTag} → ${choiceLabel}</div><div class="delta-chips">${deltas.map(d => `<span class="delta-chip ${d.delta >= 0 ? 'up' : 'down'}">${d.emoji} ${d.label} ${d.delta >= 0 ? '+' : ''}${d.delta}${d.unit === '€' ? ' €' : d.unit}</span>`).join('')}</div></div>`;
}
function bilanCols(b) {
  const total = b.revenus.reduce((a, r) => a + r.amount, 0) + b.depenses.reduce((a, r) => a + r.amount, 0);
  return `<div class="bilan-total">Total : <b style="color:${total >= 0 ? 'var(--green)' : 'var(--red)'}">${total >= 0 ? '+' : ''}${fmtMoney(total)}</b></div>
    <div class="bilan-cols">
      <div><div class="bilan-h">✅ Revenus</div>${b.revenus.map(r => `<div class="bilan-row"><span>${r.label}</span><b style="color:var(--green)">+${fmtMoney(r.amount)}</b></div>`).join('') || '<div class="bilan-row">—</div>'}</div>
      <div><div class="bilan-h">❌ Dépenses</div>${b.depenses.map(r => `<div class="bilan-row"><span>${r.label}</span><b style="color:${r.amount === 0 ? 'var(--muted)' : 'var(--red)'}">${r.amount === 0 ? '—' : fmtMoney(r.amount)}</b></div>`).join('') || '<div class="bilan-row">—</div>'}</div>
    </div>`;
}
function bilanPanel() {
  const parts = [];
  if (S.lastMonthBilan) parts.push(`<details class="panel bilan-panel" open><summary>📅 BILAN MENSUEL complet — ${S.lastMonthBilan.date}</summary>${bilanCols(S.lastMonthBilan)}</details>`);
  if (S.lastBilan) parts.push(`<details class="panel bilan-panel"><summary>📒 Cette semaine (${S.lastBilan.date}) — montants au prorata (mensuel ÷ 4)</summary>${bilanCols(S.lastBilan)}</details>`);
  return parts.join('');
}
function lifePanel() {
  const rows = [];
  rows.push(`<div class="life-row"><span>💞 Amour</span><b>${S.married ? '💍 Marié(e) — ' + (S.partner ? S.partner.name : '') : S.partner ? '❤️ ' + S.partner.name + ' (' + Math.round(S.partner.love) + '/100)' : '🚶 Célibataire'}</b></div>`);
  if (S.pregnant > 0) rows.push(`<div class="life-row"><span>🤰 Enceinte</span><b>accouchement dans ${S.pregnant} mois</b></div>`);
  if (S.children.length) rows.push(`<div class="life-row"><span>👶 Enfants</span><b>${S.children.map(c => `${c.name} ${c.age}a`).join(', ')}</b></div>`);
  rows.push(`<div class="life-row"><span>🏠 Logement</span><b>${S.ownsHome ? '🏠 Propriétaire' : '📄 Locataire — loyer ' + fmtMoney(rentFor(S)) + '/mois'}</b></div>`);
  if (S.car) rows.push(`<div class="life-row"><span>🚗 Voiture</span><b>valeur ${fmtMoney(S.car.value)} (usure ${S.car.wear}%)</b></div>`);
  if (S.pet) rows.push(`<div class="life-row"><span>🐾</span><b>${S.pet}</b></div>`);
  if (S.insurance) rows.push(`<div class="life-row"><span>🛡️ Assurance</span><b>${fmtMoney(S.insurance.monthly)}/mois</b></div>`);
  if (S.loan > 0) rows.push(`<div class="life-row"><span>🏦 Dette</span><b style="color:var(--red)">${fmtMoney(S.loan)}</b></div>`);
  if (S.pension > 0) rows.push(`<div class="life-row"><span>🏦 Retraite</span><b>${fmtMoney(S.pension)}</b></div>`);
  if (S.job) rows.push(`<div class="life-row"><span>💼 Emploi</span><b>${S.job.title} — ${fmtMoney(S.job.salary)}/mois (≈${fmtMoney(Math.round(S.job.salary/4))}/sem) · augmente à l'entretien annuel</b></div>`);
  rows.push(`<div class="life-row"><span>💎 Patrimoine total</span><b>${fmtMoney(totalWealth(S))}</b></div>`);
  const trophies = ENDINGS.filter(e => !e.id.startsWith('retired') && e.id !== 'death' && S.flags['trophy_' + e.id]);
  if (trophies.length) rows.push(`<div class="life-row"><span>🏆 Trophées</span><b>${trophies.map(t => t.trophy).join(' ')}</b></div>`);
  return `<details class="panel life-panel"><summary>👤 Ma vie en un coup d'œil</summary>${rows.join('')}</details>`;
}
function portfolioPanel() {
  if (!(S.stocks || []).length && !(S.cryptos || []).length && !(S.properties || []).length) return '';
  let html = `<details class="panel life-panel" open><summary>📊 Mes investissements</summary>`;
  (S.properties || []).forEach((pr, i) => { html += `<div class="life-row"><span>🏡 ${pr.name}</span><b>valeur ${fmtMoney(pr.value)} · +${fmtMoney(pr.rent)}/mois <button class="btn secondary small" data-prop="${i}" style="margin-left:8px;padding:4px 10px;font-size:.72rem">Vendre</button></b></div>`; });
  (S.stocks || []).forEach(st => { const s0 = stockById(st.id); const pl = Math.round(st.shares * (st.price - st.avg)); html += `<div class="life-row"><span>📈 ${s0.name}</span><b>${st.shares} act. @ ${fmtMoney(st.price)} (${pl >= 0 ? '+' : ''}${fmtMoney(pl)})</b></div>`; });
  (S.cryptos || []).forEach(cr => { const c0 = cryptoById(cr.id); const pl = Math.round(cr.amount * (cr.price - cr.avg)); html += `<div class="life-row"><span>🪙 ${c0.name}</span><b>${cr.amount.toFixed(4)} @ ${cr.price.toFixed(2)} (${pl >= 0 ? '+' : ''}${fmtMoney(pl)})</b></div>`; });
  return html + '</details>';
}
function actionsPanel() {
  const avail = ACTIONS.filter(a => !a.condition || a.condition(S));
  return `<details class="panel life-panel"><summary>🎬 Actions de vie (${avail.length} disponibles — ne font pas passer le temps)</summary>
    <div class="actions-grid">${avail.map(a => `<button class="choice-btn act-btn" data-action="${a.id}">${a.icon} ${a.label}</button>`).join('')}</div></details>`;
}
function historyPanel() {
  return `<details class="panel log"><summary>📜 Journal des décisions (${S.history.length})</summary>
    ${S.history.slice(0, 30).map(h => `<div class="hist-item"><div class="hist-head">[${h.date}] ${h.tag} — <i>${h.choice}</i> ${h.verdict.emoji}</div><div class="hist-result">${h.result}</div><div class="hist-deltas">${h.deltas.map(d => `<span class="delta-chip ${d.delta >= 0 ? 'up' : 'down'}">${d.emoji}${d.label} ${d.delta >= 0 ? '+' : ''}${d.delta}${d.unit === '€' ? '€' : d.unit}</span>`).join('')}</div></div>`).join('')}
  </details>`;
}
function companyPanel() {
  const co = S.company;
  return `<div class="company-panel"><h3>🏢 ${co.name} ${co.angelShare > 0 ? `<span style="font-size:.75rem;color:var(--gold)">(investisseurs ${Math.round(co.angelShare*100)}%)</span>` : ''} ${co.hq ? '🏛️' : ''}</h3>
    <div class="c-stats">
      <div class="row"><div class="lbl">Trésorerie</div><div class="val" style="color:${co.cash < 0 ? 'var(--red)' : 'var(--green)'}">${fmtMoney(co.cash)}</div></div>
      <div class="row"><div class="lbl">Valorisation</div><div class="val">${fmtMoney(co.value)}</div></div>
      <div class="row"><div class="lbl">Employés</div><div class="val">${co.employees}</div></div>
      <div class="row"><div class="lbl">Dernier CA</div><div class="val">${fmtMoney(co.monthlyRevenue || 0)}/mois</div></div>
    </div></div>`;
}
function companyActions() {
  return `<div class="event-card" style="border-left-color:var(--gold)"><div class="e-tag">🏢 Gestion de ${S.company.name}</div>
    <button class="choice-btn" data-act="hire">👥 Recruter <span class="c-hint">-2 000 € tréso, + CA</span></button>
    <button class="choice-btn" data-act="fire">📉 Licencier <span class="c-hint">-1 employé, boîte -3%</span></button>
    <button class="choice-btn" data-act="rd">🔬 R&D <span class="c-hint">-1 000 €</span></button>
    <button class="choice-btn" data-act="marketing">📣 Marketing <span class="c-hint">-1 500 €</span></button>
    <button class="choice-btn" data-act="hq">🏛️ Acheter un siège <span class="c-hint">-20 000 € tréso, boîte valorisée</span></button>
    ${S.loan > 0 ? `<button class="choice-btn" data-act="repay">🏦 Rembourser la dette <span class="c-hint">Dette : ${fmtMoney(S.loan)}</span></button>` : ''}
    <button class="choice-btn" data-act="sell">💰 Vendre la boîte <span class="c-hint">+${fmtMoney(S.company.value)}</span></button>
  </div>`;
}

/* ---------- Écran de jeu ---------- */
function showGame() {
  if (!S) { const s = load(); if (s) S = s; else { showCreate(); return; } }
  if (S.ending) { showEnding(S.ending); return; }
  currentEventObj = currentEvent();
  const p = S.player, c = countryOf(S);
  const choices = currentEventObj.choices.filter(ch => !ch.condition || ch.condition(S));

  const agePct = clamp((p.age - START_AGE_MIN) / (DEATH_AGE - START_AGE_MIN) * 100, 0, 100);
  app.innerHTML = `
    <div class="hud">
      <div class="hud-top"><span class="hud-date">📅 ${currentDateLabel()}</span><span class="hud-money ${p.money < 0 ? 'negative' : ''}">${fmtMoney(p.money)}</span></div>
      <div class="age-bar-wrap">
        <div class="age-bar-label"><span>🎂 ${p.age} ans</span><span>durée de vie max : ${DEATH_AGE} ans</span></div>
        <div class="age-bar"><div style="width:${agePct}%"></div></div>
      </div>
      <div class="hud-stats">
        ${statChip('❤️', Math.round(p.health), p.health > 50 ? 'var(--green)' : 'var(--red)', 'Santé')}
        ${statChip('😊', Math.round(p.happiness), 'var(--gold)', 'Bonheur')}
        ${statChip('🧠', Math.round(p.skills), 'var(--accent2)', 'Skills')}
        ${statChip('⭐', Math.round(p.reputation), 'var(--green)', 'Réputation')}
        ${statChip(S.partner ? '💞' : '🌍', S.partner ? Math.round(S.partner.love) : c.flag, 'var(--red)', S.partner ? 'Amour' : 'Pays')}
      </div>
    </div>
    ${deltasPanel()}
    ${bilanPanel()}
    ${S.company ? companyPanel() : ''}
    ${lifePanel()}
    ${portfolioPanel()}
    ${actionsPanel()}
    <div class="event-card">
      <div class="e-tag">${currentEventObj.tag}</div>
      <div class="e-text">${currentEventObj.text(S)}</div>
      ${choices.map((ch, i) => `<button class="choice-btn" data-i="${i}">${ch.label}${ch.hint ? `<span class="c-hint">${typeof ch.hint === 'function' ? ch.hint(S) : ch.hint}</span>` : ''}</button>`).join('')}
    </div>
    ${S.company ? companyActions() : ''}
    ${historyPanel()}
    <button class="btn danger small" id="btn-abandon" style="margin-top:14px">🏳️ Abandonner la partie</button>`;

  app.querySelectorAll('.choice-btn:not(.act-btn)').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.i;
      const real = currentEventObj.choices.filter(ch => !ch.condition || ch.condition(S));
      const choice = real[i];
      const idx = currentEventObj.choices.indexOf(choice);
      const res = applyChoice(currentEventObj, idx);
      if (res && res.id) showEnding(res); else { showGame(); showNewTrophies(); }
    };
  });
  app.querySelectorAll('.act-btn').forEach(btn => {
    btn.onclick = () => {
      const action = ACTIONS.find(a => a.id === btn.dataset.action);
      if (action && action.custom) { openCustomModal(action); return; }
      const res = lifeAction(btn.dataset.action);
      if (res && res.id) showEnding(res); else { showGame(); showNewTrophies(); }
    };
  });
  app.querySelectorAll('[data-prop]').forEach(btn => {
    btn.onclick = () => {
      const res = customAction('sell_property', { index: +btn.dataset.prop });
      if (res && res.id) showEnding(res); else { showGame(); showNewTrophies(); }
    };
  });
  document.getElementById('btn-abandon').onclick = () => { if (confirm('Abandonner cette vie ?')) { wipeSave(); S = null; showCreate(); } };
}

/* ---------- Modale de montant / paramètre choisi ---------- */
function openCustomModal(action) {
  const kind = action.custom.kind;
  let body = '';
  if (kind === 'stock' || kind === 'crypto') {
    const list = kind === 'stock' ? STOCKS : CRYPTOS;
    const cur = (kind === 'stock' ? (S.stocks || []) : (S.cryptos || [])).map(x => ({ id: x.id, price: x.price }));
    const priceOf = id => { const ex = cur.find(x => x.id === id); return ex ? ex.price : list.find(l => l.id === id).price; };
    body = `<div class="form-group"><label>Quoi acheter ?</label><select id="m-pick">${list.map(l => `<option value="${l.id}">${l.name} — ${fmtMoney(priceOf(l.id))}</option>`).join('')}</select></div>
      <div class="form-group"><label>Montant : <b id="m-amt-val">${fmtMoney(Math.min(1000, S.player.money))}</b> (dispo : ${fmtMoney(S.player.money)})</label>
      <input type="range" id="m-amt" min="10" max="${Math.max(10, Math.floor(S.player.money))}" step="10" value="${Math.min(1000, Math.max(10, Math.floor(S.player.money)))}" /></div>`;
  } else if (kind === 'amount') {
    body = `<div class="form-group"><label>${action.custom.label} — dispo : ${fmtMoney(S.player.money)}</label>
      <input type="range" id="m-amt" min="${action.custom.min}" max="${Math.max(action.custom.min, Math.floor(S.player.money))}" step="50" value="${Math.min(500, Math.max(action.custom.min, Math.floor(S.player.money)))}" />
      <b id="m-amt-val">${fmtMoney(Math.min(500, Math.max(action.custom.min, Math.floor(S.player.money))))}</b></div>`;
  } else if (kind === 'insurance') {
    const c = countryOf(S);
    body = `<div class="form-group"><label>Choisis ta formule (prélèvement mensuel)</label>
      <div class="ins-plan" data-plan="basic"><b>🛡️ Basique</b><span>${fmtMoney(Math.round(20 * c.costOfLiving))}/mois — soins remboursés à 30%</span></div>
      <div class="ins-plan" data-plan="standard"><b>🛡️🛡️ Standard</b><span>${fmtMoney(Math.round(40 * c.costOfLiving))}/mois — soins remboursés à 50%</span></div>
      <div class="ins-plan" data-plan="premium"><b>🛡️🛡️🛡️ Premium</b><span>${fmtMoney(Math.round(80 * c.costOfLiving))}/mois — soins remboursés à 70%</span></div></div>`;
  } else if (kind === 'property') {
    const listings = propertyListings();
    body = `<div class="form-group"><label>Biens disponibles (${countryOf(S).flag} ${countryOf(S).name}) — dispo : ${fmtMoney(S.player.money)}</label>
      ${listings.map((pr, i) => `<div class="ins-plan" data-propbuy="${i}"><b>🏡 ${pr.name}</b><span>${fmtMoney(pr.price)} — rapportera +${fmtMoney(pr.rent)}/mois</span></div>`).join('')}</div>`;
  }
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `<div class="modal"><h3>${action.icon} ${action.label}</h3>${body}<div style="display:flex;gap:10px;margin-top:18px"><button class="btn" id="m-ok" style="flex:1">Valider</button><button class="btn secondary" id="m-cancel" style="flex:1">Annuler</button></div></div>`;
  document.body.appendChild(modal);
  const amt = modal.querySelector('#m-amt');
  if (amt) amt.oninput = () => { modal.querySelector('#m-amt-val').textContent = fmtMoney(+amt.value); };
  modal.querySelector('#m-cancel').onclick = () => modal.remove();
  modal.querySelectorAll('.ins-plan').forEach(p => p.onclick = () => {
    modal.querySelectorAll('.ins-plan').forEach(x => x.classList.remove('selected'));
    p.classList.add('selected');
  });
  modal.querySelector('#m-ok').onclick = () => {
    let res = null;
    if (kind === 'stock') res = customAction('buy_stock', { stockId: modal.querySelector('#m-pick').value, amount: +amt.value });
    else if (kind === 'crypto') res = customAction('buy_crypto', { cryptoId: modal.querySelector('#m-pick').value, amount: +amt.value });
    else if (kind === 'amount') res = customAction('pension_deposit', { amount: +amt.value });
    else if (kind === 'insurance') {
      const sel = modal.querySelector('.ins-plan.selected');
      if (!sel) { toast('Choisis une formule.'); return; }
      res = customAction('insure', { plan: sel.dataset.plan });
    } else if (kind === 'property') {
      const sel = modal.querySelector('.ins-plan.selected');
      if (!sel) { toast('Choisis un bien.'); return; }
      res = customAction('buy_property', { property: propertyListings()[+sel.dataset.propbuy] });
    }
    modal.remove();
    if (res && res.id) showEnding(res); else { showGame(); showNewTrophies(); }
  };
}

function showNewTrophies() {
  if (S.newTrophies) S.newTrophies.forEach(t => toast(`🏆 Trophée débloqué : ${t.trophy} ${t.title} !`));
  S.newTrophies = [];
}

/* ---------- Fin ---------- */
function showEnding(ending) {
  const p = S.player;
  const trophies = ENDINGS.filter(e => !['death'].includes(e.id) && !e.id.startsWith('retired') && S.flags['trophy_' + e.id]);
  const best = S.bestTrophy || ending;
  app.innerHTML = `
    <div class="ending">
      <div class="trophy">${best.trophy}</div>
      <h1>${ending.title}</h1>
      <p class="end-desc">${ending.desc(S)}</p>
      ${trophies.length ? `<div class="trophies-row">${trophies.map(t => `<span class="trophy-badge" title="${t.title}">${t.trophy}</span>`).join('')}</div><p style="font-size:.8rem;color:var(--muted);margin-bottom:16px">${trophies.length} trophée(s) débloqué(s) pendant ta vie</p>` : ''}
      <div class="final-stats">
        <div class="row"><span>👤</span><span>${p.name}, ${p.age} ans — ${countryOf(S).flag} ${countryOf(S).name}</span></div>
        <div class="row"><span>💎 Patrimoine total</span><span>${fmtMoney(totalWealth(S))}</span></div>
        <div class="row"><span>🏢 Entreprise</span><span>${S.company ? S.company.name + ' (' + fmtMoney(S.company.value) + ')' : 'Aucune'}</span></div>
        <div class="row"><span>💼 Emploi</span><span>${S.job ? S.job.title + ' — ' + fmtMoney(S.job.salary) + '/mois' : 'Aucun'}</span></div>
        <div class="row"><span>💞 Vie amoureuse</span><span>${S.married ? 'Marié(e)' : S.partner ? 'En couple' : 'Célibataire'}${S.children.length ? ' · 👶 ' + S.children.length + ' enfant(s)' : ''}</span></div>
        <div class="row"><span>❤️ Santé</span><span>${Math.round(p.health)}/100</span></div>
        <div class="row"><span>😊 Bonheur</span><span>${Math.round(p.happiness)}/100</span></div>
        <div class="row"><span>📅 Durée</span><span>${S.week} semaines (${Math.floor(S.week / 48)} ans) · ${S.history.length} décisions</span></div>
      </div>
      <button class="btn" id="btn-again">🔄 Rejouer</button><br /><br /><a class="btn secondary small" href="index.html">🏠 Accueil</a>
    </div>`;
  document.getElementById('btn-again').onclick = () => { wipeSave(); S = null; showCreate(); };
}

/* ---------- Divers ---------- */
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
function currentDateLabelOf(st) { const m = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc']; const mo = Math.floor(st.week / 4); return `${m[mo % 12]} ${2026 + Math.floor(mo / 12)} · S${(st.week % 4) + 1}`; }

function initGamePage() {
  const saved = load();
  if (new URLSearchParams(location.search).has('continue') && saved) { S = saved; showGame(); return; }
  if (saved) {
    app.innerHTML = `<div class="landing"><div class="logo">🎮</div><h1>LIFE 2.0</h1>
      <p>Une partie de <b>${saved.player.name}</b> existe (${currentDateLabelOf(saved)}, ${fmtMoney(saved.player.money)}).</p>
      <button class="btn" id="btn-resume">↻ Reprendre ma vie</button><br /><br /><button class="btn secondary" id="btn-new">✨ Nouvelle vie</button></div>`;
    document.getElementById('btn-resume').onclick = () => { S = saved; showGame(); };
    document.getElementById('btn-new').onclick = () => { wipeSave(); S = null; showCreate(); };
  } else showCreate();

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (btn && S && S.company) { const msg = companyAction(btn.dataset.act); toast(msg); addLog('🏢 ' + msg); save(); showGame(); }
  });
}

if (document.getElementById('app')) {
  if (location.pathname.endsWith('game.html')) initGamePage();
  else showHome();
}
