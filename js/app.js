/* ============================================================
   LIFE 2.0 — Interface
   ============================================================ */

const app = document.getElementById('app');
let currentEventObj = null;
let pendingEnd = null;

/* ---------- Écran : accueil ---------- */
function showHome() {
  const save = load();
  app.innerHTML = `
    <div class="landing">
      <div class="logo">🎮</div>
      <h1>LIFE 2.0</h1>
      <p>Simule une vie entière.<br />Crée ton perso, pop n'importe où dans le monde,<br />prends des décisions, monte ta boîte, deviens riche...<br />ou finis ruiné. Plusieurs fins, un seul trophée.</p>
      <a class="btn" href="game.html">▶ Jouer</a>
      ${save ? `<br /><br /><a class="btn secondary small" href="game.html?continue=1">↻ Reprendre ma partie (${save.player.name})</a>` : ''}
      <p style="margin-top:24px;font-size:.8rem;color:#7a7a9a">💡 Installe ce site sur ton écran d'accueil pour y jouer comme une appli.</p>
    </div>`;
}

/* ---------- Écran : création de perso ---------- */
let cfg = { name: '', age: 25, country: 'fr', money: 8000, health: 80, happiness: 60, skills: 20, companyName: '' };

function showCreate() {
  const saved = new URLSearchParams(location.search).has('continue') ? load() : null;
  if (saved) { S = saved; showGame(); return; }

  app.innerHTML = `
    <h2 class="screen-title">🧬 Crée ton personnage</h2>
    <div class="form-group">
      <label>Prénom / Surnom</label>
      <input type="text" id="f-name" maxlength="20" placeholder="Ex: Alex" value="${cfg.name}" />
    </div>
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

  const cg = document.getElementById('country-grid');
  COUNTRIES.forEach(c => {
    const el = document.createElement('div');
    el.className = 'country-card' + (cfg.country === c.id ? ' selected' : '');
    el.innerHTML = `<div class="flag">${c.flag}</div><div class="cname">${c.name}</div>
      <div class="cmods">💸 coût ×${c.costOfLiving} · 🚀 opp ×${c.opportunity} · 🏥 soins ${Math.round(c.healthcare*100)}% · 🛡️ ${Math.round(c.stability*100)}%</div>
      <div class="cmods" style="font-style:italic">${c.desc}</div>`;
    el.onclick = () => { cfg.country = c.id; [...cg.children].forEach(x => x.classList.remove('selected')); el.classList.add('selected'); };
    cg.appendChild(el);
  });

  const sr = document.getElementById('sit-row');
  SITUATIONS.forEach(s => {
    const el = document.createElement('div');
    el.className = 'sit-card' + (cfg.money === s.startMoney ? ' selected' : '');
    el.innerHTML = `<div class="emoji">${s.emoji}</div><div class="sname">${s.name}</div><div class="sdesc">${fmtMoney(s.startMoney)} · ${s.desc}</div>`;
    el.onclick = () => { cfg.money = s.startMoney; [...sr.children].forEach(x => x.classList.remove('selected')); el.classList.add('selected'); };
    sr.appendChild(el);
  });

  document.getElementById('btn-start').onclick = () => {
    if (!cfg.name.trim()) { toast('Donne un nom à ton perso !'); return; }
    // stats initiales influencées par l'âge et la situation
    cfg.health = clamp(90 - (cfg.age - 18) * 1.2 + randInt(-5, 5), 30, 100);
    cfg.happiness = cfg.money < 0 ? 35 : cfg.money > 50000 ? 75 : 60;
    cfg.skills = clamp(10 + (cfg.age - 18) * 1.5 + randInt(0, 10), 5, 60);
    newGame(cfg);
    showGame();
  };
}

/* ---------- Écran : jeu ---------- */
function statChip(emoji, val, color) {
  return `<div class="stat-chip"><div class="s-emoji">${emoji}</div><div class="s-val" style="color:${color}">${val}</div><div class="stat-bar"><div style="width:${clamp(val,0,100)}%;background:${color}"></div></div></div>`;
}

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
        ${statChip('❤️', Math.round(p.health), p.health > 50 ? 'var(--green)' : 'var(--red)')}
        ${statChip('😊', Math.round(p.happiness), 'var(--gold)')}
        ${statChip('🧠', Math.round(p.skills), 'var(--accent2)')}
        ${statChip('⭐', Math.round(p.reputation), 'var(--green)')}
        ${statChip('🌍', c.flag, 'var(--text)')}
      </div>
    </div>

    ${S.company ? companyPanel() : ''}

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
    ${!S.company && p.money > 1500 ? `<button class="btn secondary small" id="btn-quit-job" style="width:100%;margin-bottom:10px">${S.job ? '🚪 Démissionner' : '—'}</button>` : ''}

    <div class="log">
      <details><summary>📜 Journal de vie (${S.log.length})</summary><ul>${S.log.slice(0, 40).map(l => `<li>${l}</li>`).join('')}</ul></details>
    </div>
    <button class="btn danger small" id="btn-abandon" style="margin-top:14px">🏳️ Abandonner la partie</button>
  `;

  app.querySelectorAll('.choice-btn').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.i;
      const realChoices = currentEventObj.choices.filter(ch => !ch.condition || ch.condition(S));
      const choice = realChoices[i];
      const idx = currentEventObj.choices.indexOf(choice);
      const res = applyChoice(currentEventObj, idx);
      if (res && res.id) { showEnding(res); } else { showGame(); }
    };
  });

  const qj = document.getElementById('btn-quit-job');
  if (qj && S.job) qj.onclick = () => { S.job = null; addLog('🚪 Tu démissionnes.'); save(); showGame(); };
  else if (qj) qj.style.display = 'none';

  const ab = document.getElementById('btn-abandon');
  ab.onclick = () => { if (confirm('Abandonner cette vie et recommencer ?')) { wipeSave(); S = null; showCreate(); } };
}

function companyPanel() {
  const co = S.company;
  return `
    <div class="company-panel">
      <h3>🏢 ${co.name}</h3>
      <div class="c-stats">
        <div class="row"><div class="lbl">Trésorerie</div><div class="val" style="color:${co.cash < 0 ? 'var(--red)' : 'var(--green)'}">${fmtMoney(co.cash)}</div></div>
        <div class="row"><div class="lbl">Valorisation</div><div class="val">${fmtMoney(co.value)}</div></div>
        <div class="row"><div class="lbl">Employés</div><div class="val">${co.employees}</div></div>
        <div class="row"><div class="lbl">CA mensuel estimé</div><div class="val">${fmtMoney(co.monthlyRevenue || 0)}</div></div>
      </div>
    </div>`;
}

function companyActions() {
  return `
    <div class="event-card" style="border-left-color:var(--gold)">
      <div class="e-tag">🏢 Gestion de ${S.company.name}</div>
      <button class="choice-btn" data-act="hire">👥 Recruter un employé <span class="c-hint">-2 000 € trésorerie, + de CA</span></button>
      <button class="choice-btn" data-act="rd">🔬 Investir en R&D <span class="c-hint">-1 000 € trésorerie, + innovation</span></button>
      <button class="choice-btn" data-act="marketing">📣 Campagne marketing <span class="c-hint">-1 500 € trésorerie, + de visibilité</span></button>
      ${S.loan > 0 ? `<button class="choice-btn" data-act="repay">🏦 Rembourser le prêt <span class="c-hint">Dette restante : ${fmtMoney(S.loan)}</span></button>` : ''}
      <button class="choice-btn" data-act="sell">💰 Vendre la boîte <span class="c-hint">Encaisser la valorisation : ${fmtMoney(S.company.value)}</span></button>
    </div>`;
}

/* ---------- Écran : fin ---------- */
function showEnding(ending) {
  const p = S.player;
  app.innerHTML = `
    <div class="ending">
      <div class="trophy">${ending.trophy}</div>
      <h1>${ending.title}</h1>
      <p class="end-desc">${ending.desc(S)}</p>
      <div class="final-stats">
        <div class="row"><span>👤</span><span>${p.name}, ${p.age} ans, ${countryOf(S).flag} ${countryOf(S).name.split('—')[0].trim()}</span></div>
        <div class="row"><span>💰 Patrimoine total</span><span>${fmtMoney(totalWealth(S))}</span></div>
        <div class="row"><span>🏢 Entreprise</span><span>${S.company ? S.company.name + ' (' + fmtMoney(S.company.value) + ')' : 'Aucune'}</span></div>
        <div class="row"><span>💼 Emploi</span><span>${S.job ? fmtMoney(S.job.salary) + '/mois' : 'Aucun'}</span></div>
        <div class="row"><span>❤️ Santé finale</span><span>${Math.round(p.health)}/100</span></div>
        <div class="row"><span>😊 Bonheur final</span><span>${Math.round(p.happiness)}/100</span></div>
        <div class="row"><span>📅 Durée de vie simulée</span><span>${S.month} mois (${Math.floor(S.month / 12)} ans)</span></div>
      </div>
      <button class="btn" id="btn-again">🔄 Rejouer une nouvelle vie</button>
      <br /><br />
      <a class="btn secondary small" href="index.html">🏠 Accueil</a>
    </div>`;
  document.getElementById('btn-again').onclick = () => { wipeSave(); S = null; showCreate(); };
}

/* ---------- Toast ---------- */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

/* ---------- Routage game.html ---------- */
function initGamePage() {
  const hasContinue = new URLSearchParams(location.search).has('continue');
  const saved = load();
  if (hasContinue && saved) { S = saved; showGame(); }
  else if (saved && !hasContinue) {
    // demander reprendre ou nouvelle partie
    app.innerHTML = `
      <div class="landing">
        <div class="logo">🎮</div>
        <h1>LIFE 2.0</h1>
        <p>Une partie de <b>${saved.player.name}</b> existe déjà (${currentDateLabelOf(saved)}).</p>
        <button class="btn" id="btn-resume">↻ Reprendre</button><br /><br />
        <button class="btn secondary" id="btn-new">✨ Nouvelle vie</button>
      </div>`;
    document.getElementById('btn-resume').onclick = () => { S = saved; showGame(); };
    document.getElementById('btn-new').onclick = () => { wipeSave(); S = null; showCreate(); };
  } else {
    showCreate();
  }

  // Délégation pour les actions entreprise (boutons data-act)
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (btn && S && S.company) {
      const msg = companyAction(btn.dataset.act);
      toast(msg);
      addLog('🏢 ' + msg);
      save();
      showGame();
    }
  });
}

function currentDateLabelOf(state) {
  const months = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
  const year = 2026 - state.player.age + Math.floor(state.month / 12);
  return `${months[state.month % 12]} ${year}`;
}

/* ---------- Lancement ---------- */
if (document.getElementById('app')) {
  if (location.pathname.endsWith('game.html')) initGamePage();
  else showHome();
}
