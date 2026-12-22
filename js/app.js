/* ============================================================
   LIFE 2.0 — V2 — Interface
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
      <p>Simule une vie entière.<br />Pop n'importe où dans le monde, tombe amoureux,<br />monte ta boîte, deviens riche... ou finis ruiné.<br />Chaque choix a des conséquences visibles. 🏆</p>
      <a class="btn" href="game.html">▶ Jouer</a>
      ${save ? `<br /><br /><a class="btn secondary small" href="game.html?continue=1">↻ Reprendre (${save.player.name}, ${currentDateLabelOf(save)})</a>` : ''}
      <p style="margin-top:24px;font-size:.8rem;color:#7a7a9a">💡 Ajoute ce site à ton écran d'accueil pour y jouer comme une appli.</p>
    </div>`;
}

/* ---------- Création de perso ---------- */
let cfg = { name: '', age: 25, country: 'fr', money: 8000, health: 80, happiness: 60, skills: 20, companyName: '', backstory: '' };

function randomizeCfg() {
  const c = pick(COUNTRIES), sit = pick(SITUATIONS.filter(s => s.id !== 'random'));
  cfg.age = randInt(START_AGE_MIN, START_AGE_MAX);
  cfg.country = c.id;
  cfg.money = sit.startMoney;
  cfg.backstory = pick(BACKSTORIES) + ` Tu démarres à ${c.flag} ${c.name} avec ${fmtMoney(sit.startMoney)} (${sit.name.toLowerCase()}).`;
  renderCreateForm();
}

function renderCreateForm() {
  app.innerHTML = `
    <h2 class="screen-title">🧬 Crée ton personnage</h2>
    <div class="form-group">
      <label>Prénom / Surnom</label>
      <input type="text" id="f-name" maxlength="20" placeholder="Ex: Alex" value="${cfg.name}" />
    </div>
    <div style="display:flex;gap:10px;align-items:center;margin-bottom:16px">
      <button class="btn secondary small" id="btn-random" style="flex:1">🎲 Naissance aléatoire</button>
    </div>
    <div id="backstory" style="background:var(--card);border-radius:12px;padding:12px 14px;font-size:.85rem;color:var(--muted);font-style:italic;margin-bottom:16px;display:${cfg.backstory ? 'block' : 'none'}">${cfg.backstory}</div>
    <div class="form-group">
      <label>Âge de départ : <b id="age-val">${cfg.age}</b> ans</label>
      <input type="range" id="f-age" min="${START_AGE_MIN}" max="${START_AGE_MAX}" value="${cfg.age}" />
    </div>
    <div class="form-group">
      <label>🌍 Où pop-tu dans la vie ?</label>
      <div class="country-grid" id="country-grid"></div>
    </div>
    <div class="form-group">
      <label>💼 Situation de départ</label>
      <div class="situation-row" id="sit-row"></div>
    </div>
    <div class="form-group">
      <label>🏢 Nom de ta future entreprise (optionnel)</label>
      <input type="text" id="f-company" maxlength="24" placeholder="Ex: NovaCorp" value="${cfg.companyName}" />
    </div>
    <button class="btn" id="btn-start" style="width:100%">✨ Commencer ma vie</button>
  `;

  document.getElementById('f-name').oninput = e => cfg.name = e.target.value;
  document.getElementById('f-company').oninput = e => cfg.companyName = e.target.value;
  document.getElementById('f-age').oninput = e => { cfg.age = +e.target.value; document.getElementById('age-val').textContent = cfg.age; };
  document.getElementById('btn-random').onclick = randomizeCfg;

  const cg = document.getElementById('country-grid');
  COUNTRIES.forEach(c => {
    const el = document.createElement('div');
    el.className = 'country-card' + (cfg.country === c.id ? ' selected' : '');
    el.innerHTML = `<div class="flag">${c.flag}</div><div class="cname">${c.name}</div>
      <div class="cmods">💸 ×${c.costOfLiving} · 🚀 ×${c.opportunity} · 🏥 ${Math.round(c.healthcare*100)}% · 🛡️ ${Math.round(c.stability*100)}%</div>`;
    el.title = c.desc;
    el.onclick = () => { cfg.country = c.id; cfg.backstory = ''; renderCreateForm(); };
    cg.appendChild(el);
  });

  const sr = document.getElementById('sit-row');
  SITUATIONS.forEach(s => {
    const el = document.createElement('div');
    el.className = 'sit-card' + (cfg.money === s.startMoney ? ' selected' : '');
    el.innerHTML = `<div class="emoji">${s.emoji}</div><div class="sname">${s.name}</div><div class="sdesc">${s.startMoney !== null ? fmtMoney(s.startMoney) : '?'}</div>`;
    el.onclick = () => {
      if (s.id === 'random') { cfg.money = pick(SITUATIONS.filter(x => x.id !== 'random')).startMoney; randomizeCfg(); }
      else { cfg.money = s.startMoney; renderCreateForm(); }
    };
    sr.appendChild(el);
  });

  document.getElementById('btn-start').onclick = () => {
    if (!cfg.name.trim()) { toast('Donne un nom à ton perso !'); return; }
    cfg.health = clamp(90 - (cfg.age - 18) * 1.2 + randInt(-5, 5), 30, 100);
    cfg.happiness = cfg.money < 0 ? 35 : cfg.money > 50000 ? 75 : 60;
    cfg.skills = clamp(10 + (cfg.age - 18) * 1.5 + randInt(0, 10), 5, 60);
    newGame(cfg);
    showGame();
  };
}

function showCreate() {
  const hasContinue = new URLSearchParams(location.search).has('continue');
  const saved = load();
  if (hasContinue && saved) { S = saved; showGame(); return; }
  renderCreateForm();
}

/* ---------- HUD ---------- */
function statChip(emoji, val, color, label) {
  return `<div class="stat-chip" title="${label}"><div class="s-emoji">${emoji}</div><div class="s-val" style="color:${color}">${val}</div><div class="stat-bar"><div style="width:${clamp(typeof val === 'number' ? val : 50, 0, 100)}%;background:${color}"></div></div></div>`;
}

/* ---------- Panneau conséquences (deltas) ---------- */
function deltasPanel() {
  if (!S.lastDeltas) return '';
  const { deltas, verdict, eventTag, choiceLabel } = S.lastDeltas;
  if (!deltas.length) return `<div class="delta-panel"><b>${verdict.emoji} ${verdict.text}</b><div class="delta-sub">${eventTag} → ${choiceLabel}</div></div>`;
  return `
    <div class="delta-panel">
      <div class="delta-verdict">${verdict.emoji} <b>${verdict.text}</b></div>
      <div class="delta-sub">${eventTag} → ${choiceLabel}</div>
      <div class="delta-chips">
        ${deltas.map(d => `<span class="delta-chip ${d.delta >= 0 ? 'up' : 'down'}">${d.emoji} ${d.label} ${d.delta >= 0 ? '+' : ''}${d.delta}${d.unit === '€' ? ' €' : d.unit}</span>`).join('')}
      </div>
    </div>`;
}

/* ---------- Panneau bilan du mois ---------- */
function bilanPanel() {
  const b = S.lastBilan;
  if (!b) return '';
  const total = b.revenus.reduce((a, r) => a + r.amount, 0) + b.depenses.reduce((a, r) => a + r.amount, 0);
  return `
    <details class="bilan-panel">
      <summary>💸 Bilan de ${b.date} : <b style="color:${total >= 0 ? 'var(--green)' : 'var(--red)'}">${total >= 0 ? '+' : ''}${fmtMoney(total)}</b></summary>
      <div class="bilan-cols">
        <div><div class="bilan-h">✅ Revenus</div>${b.revenus.map(r => `<div class="bilan-row"><span>${r.label}</span><b style="color:var(--green)">+${fmtMoney(r.amount)}</b></div>`).join('') || '<div class="bilan-row">—</div>'}</div>
        <div><div class="bilan-h">❌ Dépenses</div>${b.depenses.map(r => `<div class="bilan-row"><span>${r.label}</span><b style="color:var(--red)">${fmtMoney(r.amount)}</b></div>`).join('') || '<div class="bilan-row">—</div>'}</div>
      </div>
    </details>`;
}

/* ---------- Panneau vie perso (relation/enfants/maison) ---------- */
function lifePanel() {
  const p = S.player;
  const rows = [];
  rows.push(`<div class="life-row"><span>💞 Vie amoureuse</span><b>${S.married ? '💍 Marié(e) à ' + (S.partner ? S.partner.name : '') : S.partner ? '❤️ En couple avec ' + S.partner.name + ' (' + Math.round(S.partner.love) + '%)' : '🚶 Célibataire'}</b></div>`);
  if (S.pregnant > 0) rows.push(`<div class="life-row"><span>🤰 Enceinte</span><b>Accouchement dans ${S.pregnant} mois</b></div>`);
  if (S.children.length) rows.push(`<div class="life-row"><span>👶 Enfants</span><b>${S.children.map(c => `${c.name} (${c.age} ans)`).join(', ')}</b></div>`);
  rows.push(`<div class="life-row"><span>🏠 Logement</span><b>${S.ownsHome ? 'Propriétaire (' + fmtMoney(S.homeValue) + ')' : 'Locataire (' + fmtMoney(rentFor(S)) + '/mois)'}</b></div>`);
  if (S.pet) rows.push(`<div class="life-row"><span>🐾 Animal</span><b>${S.pet}</b></div>`);
  if (S.loan > 0) rows.push(`<div class="life-row"><span>🏦 Dette</span><b style="color:var(--red)">${fmtMoney(S.loan)}</b></div>`);
  if (S.job) rows.push(`<div class="life-row"><span>💼 Emploi</span><b>${S.job.title} — ${fmtMoney(S.job.salary)}/mois</b></div>`);
  return `<details class="life-panel"><summary>👤 Ma vie en un coup d'œil</summary>${rows.join('')}</details>`;
}

/* ---------- Historique des choix ---------- */
function historyPanel() {
  return `
    <details class="log"><summary>📜 Journal des décisions (${S.history.length})</summary>
      ${S.history.slice(0, 30).map(h => `
        <div class="hist-item">
          <div class="hist-head">[${h.date}] ${h.tag} — <i>${h.choice}</i> ${h.verdict.emoji}</div>
          <div class="hist-result">${h.result}</div>
          <div class="hist-deltas">${h.deltas.map(d => `<span class="delta-chip ${d.delta >= 0 ? 'up' : 'down'}">${d.emoji}${d.label} ${d.delta >= 0 ? '+' : ''}${d.delta}${d.unit === '€' ? '€' : d.unit}</span>`).join('')}</div>
        </div>`).join('')}
    </details>`;
}

/* ---------- Écran de jeu ---------- */
function showGame() {
  if (!S) { const s = load(); if (s) S = s; else { showCreate(); return; } }
  if (S.ending) { showEnding(S.ending); return; }

  currentEventObj = currentEvent();
  const p = S.player;
  const c = countryOf(S);
  const choices = currentEventObj.choices.filter(ch => !ch.condition || ch.condition(S));

  app.innerHTML = `
    <div class="hud">
      <div class="hud-top">
        <span class="hud-date">📅 ${currentDateLabel()} · ${p.age} ans</span>
        <span class="hud-money ${p.money < 0 ? 'negative' : ''}">${fmtMoney(p.money)}</span>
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

    <div class="event-card">
      <div class="e-tag">${currentEventObj.tag}</div>
      <div class="e-text">${currentEventObj.text(S)}</div>
      ${choices.map((ch, i) => `
        <button class="choice-btn" data-i="${i}">
          ${ch.label}
          ${ch.hint ? `<span class="c-hint">${typeof ch.hint === 'function' ? ch.hint(S) : ch.hint}</span>` : ''}
        </button>`).join('')}
    </div>

    ${S.company ? companyActions() : ''}

    ${historyPanel()}
    <button class="btn danger small" id="btn-abandon" style="margin-top:14px">🏳️ Abandonner la partie</button>
  `;

  app.querySelectorAll('.choice-btn').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.i;
      const realChoices = currentEventObj.choices.filter(ch => !ch.condition || ch.condition(S));
      const choice = realChoices[i];
      const idx = currentEventObj.choices.indexOf(choice);
      const res = applyChoice(currentEventObj, idx);
      if (res && res.id) showEnding(res); else showGame();
    };
  });

  document.getElementById('btn-abandon').onclick = () => {
    if (confirm('Abandonner cette vie et recommencer ?')) { wipeSave(); S = null; showCreate(); }
  };
}

/* ---------- Entreprise ---------- */
function companyPanel() {
  const co = S.company;
  return `
    <div class="company-panel">
      <h3>🏢 ${co.name} ${co.angelShare > 0 ? `<span style="font-size:.75rem;color:var(--gold)">(investisseurs: ${Math.round(co.angelShare*100)}%)</span>` : ''}</h3>
      <div class="c-stats">
        <div class="row"><div class="lbl">Trésorerie</div><div class="val" style="color:${co.cash < 0 ? 'var(--red)' : 'var(--green)'}">${fmtMoney(co.cash)}</div></div>
        <div class="row"><div class="lbl">Valorisation</div><div class="val">${fmtMoney(co.value)}</div></div>
        <div class="row"><div class="lbl">Employés</div><div class="val">${co.employees}</div></div>
        <div class="row"><div class="lbl">Dernier CA</div><div class="val">${fmtMoney(co.monthlyRevenue || 0)}/mois</div></div>
      </div>
    </div>`;
}

function companyActions() {
  return `
    <div class="event-card" style="border-left-color:var(--gold)">
      <div class="e-tag">🏢 Gestion de ${S.company.name}</div>
      <button class="choice-btn" data-act="hire">👥 Recruter <span class="c-hint">-2 000 € tréso, + de CA</span></button>
      <button class="choice-btn" data-act="rd">🔬 R&D <span class="c-hint">-1 000 € tréso, innovation +</span></button>
      <button class="choice-btn" data-act="marketing">📣 Marketing <span class="c-hint">-1 500 € tréso, visibilité +</span></button>
      ${S.loan > 0 ? `<button class="choice-btn" data-act="repay">🏦 Rembourser la dette <span class="c-hint">Dette : ${fmtMoney(S.loan)}</span></button>` : ''}
      <button class="choice-btn" data-act="sell">💰 Vendre la boîte <span class="c-hint">+${fmtMoney(S.company.value)}</span></button>
    </div>`;
}

/* ---------- Écran de fin ---------- */
function showEnding(ending) {
  const p = S.player;
  app.innerHTML = `
    <div class="ending">
      <div class="trophy">${ending.trophy}</div>
      <h1>${ending.title}</h1>
      <p class="end-desc">${ending.desc(S)}</p>
      <div class="final-stats">
        <div class="row"><span>👤</span><span>${p.name}, ${p.age} ans — ${countryOf(S).flag} ${countryOf(S).name}</span></div>
        <div class="row"><span>💰 Patrimoine total</span><span>${fmtMoney(totalWealth(S))}</span></div>
        <div class="row"><span>🏢 Entreprise</span><span>${S.company ? S.company.name + ' (' + fmtMoney(S.company.value) + ')' : 'Aucune'}</span></div>
        <div class="row"><span>💼 Emploi</span><span>${S.job ? S.job.title + ' — ' + fmtMoney(S.job.salary) + '/mois' : 'Aucun'}</span></div>
        <div class="row"><span>💞 Vie amoureuse</span><span>${S.married ? 'Marié(e)' : S.partner ? 'En couple' : 'Célibataire'}${S.children.length ? ' · ' + S.children.length + ' enfant(s)' : ''}</span></div>
        <div class="row"><span>❤️ Santé</span><span>${Math.round(p.health)}/100</span></div>
        <div class="row"><span>😊 Bonheur</span><span>${Math.round(p.happiness)}/100</span></div>
        <div class="row"><span>📅 Durée</span><span>${S.month} mois · ${S.history.length} décisions prises</span></div>
      </div>
      <button class="btn" id="btn-again">🔄 Rejouer une nouvelle vie</button><br /><br />
      <a class="btn secondary small" href="index.html">🏠 Accueil</a>
    </div>`;
  document.getElementById('btn-again').onclick = () => { wipeSave(); S = null; showCreate(); };
}

/* ---------- Divers ---------- */
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}

function currentDateLabelOf(state) {
  const months = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
  return `${months[state.month % 12]} ${2026 + Math.floor(state.month / 12)}`;
}

function initGamePage() {
  const saved = load();
  const hasContinue = new URLSearchParams(location.search).has('continue');
  if (hasContinue && saved) { S = saved; showGame(); return; }
  if (saved) {
    app.innerHTML = `
      <div class="landing">
        <div class="logo">🎮</div>
        <h1>LIFE 2.0</h1>
        <p>Une partie de <b>${saved.player.name}</b> existe déjà (${currentDateLabelOf(saved)}, ${fmtMoney(saved.player.money)}).</p>
        <button class="btn" id="btn-resume">↻ Reprendre ma vie</button><br /><br />
        <button class="btn secondary" id="btn-new">✨ Nouvelle vie</button>
      </div>`;
    document.getElementById('btn-resume').onclick = () => { S = saved; showGame(); };
    document.getElementById('btn-new').onclick = () => { wipeSave(); S = null; showCreate(); };
  } else showCreate();

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (btn && S && S.company) {
      const msg = companyAction(btn.dataset.act);
      toast(msg); addLog('🏢 ' + msg); save(); showGame();
    }
  });
}

if (document.getElementById('app')) {
  if (location.pathname.endsWith('game.html')) initGamePage();
  else showHome();
}
