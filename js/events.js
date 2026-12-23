/* ============================================================
   LIFE 2.0 — V3 — Événements (~55) + Actions libres
   ============================================================ */

/* ---------- ACTIONS LIBRES (boutons toujours disponibles, sans passer de mois) ---------- */
const ACTIONS = [
  { id: 'breakup', label: '💔 Quitter mon/ma partenaire', icon: '💔', condition: s => !!s.partner,
    apply: s => {
      const name = s.partner.name;
      if (s.married) { const c = Math.round(4000 * countryOf(s).costOfLiving); s.player.money -= c; s.married = false; s.flags.divorced = true; s.player.happiness -= 10; s.partner = null; return `💔 Vous vous séparez (frais : -${fmtMoney(c)}). ${name} est dévasté(e). Bonheur -10.`; }
      s.partner = null; s.player.happiness -= 8; s.flags.brokeUp = true;
      return `💔 Tu quittes ${name}. C'est fini. Bonheur -8, mais tu te sens libre.`;
    } },
  { id: 'quit_job', label: '🚪 Démissionner', icon: '🚪', condition: s => !!s.job,
    apply: s => { const t = s.job.title; s.job = null; s.player.happiness += 3; s.player.reputation -= 2; return `🚪 Tu démissionnes de ton poste de ${t}. Bonheur +3, Réputation -2.`; } },
  { id: 'move', label: '✈️ Déménager dans un autre pays', icon: '✈️', condition: s => s.player.money > 1200,
    apply: s => {
      const dest = pick(COUNTRIES.filter(c => c.id !== s.player.country));
      const cost = Math.round(1200 * countryOf(s).costOfLiving);
      s.player.money -= cost; s.player.country = dest.id;
      if (s.job && rand() < 0.6) s.job = null;
      s.player.happiness += 5; s.flags.moved = true;
      return `🌍 Nouveau départ : ${dest.flag} ${dest.name} ! (-${fmtMoney(cost)})${s.job ? '' : ' Tu as perdu ton emploi en partant.'} Bonheur +5.`;
    } },
  { id: 'buy_car', label: '🚗 Acheter une voiture', icon: '🚗', condition: s => !s.car && s.player.money > carPrice(s) + 500,
    apply: s => { const p = carPrice(s); s.player.money -= p; s.car = { value: p, wear: 0 }; s.player.happiness += 6; return `🚗 Voiture achetée pour ${fmtMoney(p)} ! Bonheur +6. (Entretien ~${fmtMoney(Math.round(80 * countryOf(s).costOfLiving / 4))}/semaine)`; } },
  { id: 'sell_car', label: '🚗 Vendre ma voiture', icon: '🚗', condition: s => !!s.car,
    apply: s => { const v = Math.round(s.car.value * (1 - s.car.wear / 100)); s.player.money += v; s.car = null; return `🚗 Voiture revendue ${fmtMoney(v)}.`; } },
  { id: 'buy_stock', label: '📈 Acheter des actions', icon: '📈', condition: s => s.player.money > 50, custom: { kind: 'stock' } },
  { id: 'sell_stock', label: '💹 Vendre mes actions', icon: '💹', condition: s => (s.stocks || []).length > 0,
    apply: s => {
      const st = pick(s.stocks);
      const gain = Math.round(st.shares * st.price);
      s.player.money += gain;
      const pl = Math.round(st.shares * (st.price - st.avg));
      s.stocks = s.stocks.filter(x => x.id !== st.id);
      return `💹 Tu revends ${st.shares.toFixed(2)} ${stockById(st.id).name} pour ${fmtMoney(gain)} (${pl >= 0 ? 'plus-value +' : 'moins-value '}${fmtMoney(Math.abs(pl))}).`;
    } },
  { id: 'buy_crypto', label: '🪙 Acheter de la crypto', icon: '🪙', condition: s => s.player.money > 50, custom: { kind: 'crypto' } },
  { id: 'sell_crypto', label: '🪙 Vendre ma crypto', icon: '🪙', condition: s => (s.cryptos || []).length > 0,
    apply: s => {
      const c = pick(s.cryptos);
      const val = Math.round(c.amount * c.price);
      s.player.money += val;
      const pl = Math.round(c.amount * (c.price - c.avg));
      s.cryptos = s.cryptos.filter(x => x.id !== c.id);
      return `🪙 Tu revends ta ${cryptoById(c.id).name} pour ${fmtMoney(val)} (${pl >= 0 ? 'gain +' : 'perte '}${fmtMoney(Math.abs(pl))}).`;
    } },
  { id: 'pension_deposit', label: '🏦 Verser sur ma retraite', icon: '🏦', condition: s => s.player.money > 100, custom: { kind: 'amount', min: 50, label: 'Montant à verser (€)' } },
  { id: 'insure', label: '🛡️ Souscrire une assurance', icon: '🛡️', condition: s => !s.insurance && s.player.money > 100, custom: { kind: 'insurance' } },
  { id: 'buy_property', label: '🏡 Acheter un bien immobilier', icon: '🏡', condition: s => s.player.money > propertyPrice(s) * 0.6, custom: { kind: 'property' } },
  { id: 'propose', label: '💍 Demander en mariage', icon: '💍', condition: s => s.partner && !s.married && s.partner.love > 50 && s.player.money > 2000,
    apply: s => {
      if (rand() < 0.65) { const c = Math.round(3000 * countryOf(s).costOfLiving); s.player.money -= c; s.married = true; s.partner.love = 100; s.player.happiness += 15; s.flags.married = true; return `💒 ${s.partner.name} dit OUI ! Mariage à ${fmtMoney(c)}. Amour = 100, Bonheur +15 !`; }
      s.partner.love = clamp(s.partner.love - 15, 0, 100); s.player.happiness -= 8;
      return `💔 ${s.partner.name} refuse... Amour -15, Bonheur -8.`;
    } },
  { id: 'have_baby', label: '👶 Avoir un enfant', icon: '👶', condition: s => (s.married || (s.partner && s.partner.love > 60)) && s.player.age < 45 && !s.pregnant,
    apply: s => { s.pregnant = 36; s.player.happiness += 8; return `🤰 Une grossesse commence ! Naissance dans 9 mois. Bonheur +8.`; } },
  { id: 'gift_partner', label: '🎁 Cadeau à mon/ma partenaire', icon: '🎁', condition: s => !!s.partner && s.player.money > 100,
    apply: s => { const c = 100; s.player.money -= c; s.partner.love = clamp(s.partner.love + 8, 0, 100); s.player.happiness += 5; return `🎁 ${s.partner.name} adore ! -${fmtMoney(c)}. Amour +8, Bonheur +5.`; } },
  { id: 'sport', label: '🏃 Faire du sport', icon: '🏃', condition: () => true,
    apply: s => { s.player.health = Math.min(100, s.player.health + 6); s.player.happiness += 3; return `🏃 Séance de sport : Santé +6, Bonheur +3.`; } },
  { id: 'study', label: '🎓 Reprendre des études (Master)', icon: '🎓', condition: s => !s.player.degree && s.player.age < 35 && s.player.money > 2000,
    apply: s => { const c = Math.round(2000 * countryOf(s).costOfLiving); s.player.money -= c; s.player.degree = 'Master'; s.player.skills = clamp(s.player.skills + 15, 0, 100); s.player.happiness += 4; return `🎓 Master obtenu (-${fmtMoney(c)}) ! Skills +15, futurs salaires boostés. Bonheur +4.`; } },
];

/* ============================================================
   ÉVÉNEMENTS MENSUELS
   ============================================================ */
const EVENTS = [
  /* ---------- EMPLOI ---------- */
  { id: 'job_offer', tag: '💼 Emploi', weight: s => s.job ? 6 : 16,
    text: s => s.job
      ? `Une entreprise ${pick(['tech','de conseil','industrielle','de logistique','éditoriale'])} te débauche. Poste proposé : ${pick(['Développeur senior','Consultant','Chef de projet','Manager','Commercial'])} à environ ${fmtMoney(proposedSalary(s))}/mois. Actuellement : ${s.job.title} à ${fmtMoney(s.job.salary)}/mois.`
      : `Une entreprise ${pick(['tech','de conseil','industrielle','de logistique','éditoriale'])} te contacte pour un premier poste.`,
    choices: [
      { label: '✅ Accepter le poste', hint: s => `~${fmtMoney(proposedSalary(s))}/mois${s.job ? ` (actuel : ${fmtMoney(s.job.salary)})` : ''}`, apply: s => { const sal = proposedSalary(s); const old = s.job ? s.job.salary : 0; s.job = { salary: sal, title: pick(['Développeur','Consultant','Chef de projet','Commercial','Designer']) }; s.player.reputation += 3; s.player.happiness += 2; return `Tu signes comme ${s.job.title} : ${fmtMoney(sal)}/mois${old ? ` (avant : ${fmtMoney(old)}/mois, soit ${sal >= old ? '+' : ''}${fmtMoney(sal - old)}/mois)` : ''}.`; } },
      { label: '🤝 Refuser mais négocier', hint: s => s.job ? `Viser +10-15% sur ${fmtMoney(s.job.salary)}` : 'Viser +15%', apply: s => { const base = Math.max(salaryFor(s), (s.job ? s.job.salary : 0)); if (rand() < 0.5) { const sal = Math.round(base * 1.12); s.job = { salary: sal, title: s.job ? s.job.title : 'Négociateur' }; s.player.skills += 3; return `Négociation réussie : ${fmtMoney(sal)}/mois !`; } s.player.happiness -= 2; return `L'employeur refuse de monter. Tu gardes ton poste actuel${s.job ? ` (${fmtMoney(s.job.salary)}/mois)` : ' et tu restes sans emploi'}. Bonheur -2.`; } },
      { label: '❌ Refuser purement et simplement', hint: 'Tu gardes ton poste actuel', apply: s => { if (s.job) { s.player.skills += 1; return `Tu refuses poliment. Tu restes ${s.job.title} à ${fmtMoney(s.job.salary)}/mois. Skills +1.`; } if (rand() < 0.35) { const sal = Math.round(salaryFor(s) * 1.3); s.job = { salary: sal, title: pick(['Manager','Architecte','Directeur']) }; s.player.reputation += 5; return `Contre toute attente, ça paie : poste senior à ${fmtMoney(sal)}/mois !`; } s.player.skills += 2; return `Tu refuses. Rien de mieux pour l'instant. Skills +2.`; } },
    ] },
  { id: 'job_review', tag: '💼 Travail', weight: s => s.job ? 10 : 0, condition: s => !!s.job,
    text: () => `Entretien annuel. On évalue ton travail.`,
    choices: [
      { label: '📈 Demander une augmentation', hint: s => `${fmtMoney(s.job.salary)}/mois actuellement`, apply: s => { if (rand() + s.player.skills / 200 > 0.45) { const old = s.job.salary; s.job.salary = Math.round(old * (1.08 + s.player.skills / 500)); s.player.happiness += 6; return `🎉 Accordée : ${fmtMoney(old)} → ${fmtMoney(s.job.salary)}/mois ! Bonheur +6.`; } s.player.happiness -= 4; return `Refusé. Bonheur -4.`; } },
      { label: '🚀 Demander une promotion', hint: 'Nouveau poste', apply: s => { if (s.player.skills > 55 && rand() < 0.5) { s.job.title = 'Senior ' + s.job.title; s.job.salary = Math.round(s.job.salary * 1.25); s.player.skills += 5; s.player.reputation += 6; return `🚀 Promotion ! ${fmtMoney(s.job.salary)}/mois.`; } s.player.happiness -= 2; return `Pas de poste dispo. Bonheur -2.`; } },
      { label: '😌 Rester discret', hint: 'Sûr', apply: s => { s.player.happiness += 1; return `Rien ne change.`; } },
    ] },
  { id: 'layoff', tag: '⚠️ Plan social', weight: s => s.job ? 3 : 0, condition: s => !!s.job,
    text: () => `Des rumeurs de licenciements courent dans ta boîte.`,
    choices: [
      { label: '💪 Te rendre indispensable', hint: 'Skills +4, Santé -4', apply: s => { s.player.skills += 4; s.player.health -= 4; if (rand() < 0.7) { s.player.reputation += 3; return `Tu es sauvé. Réputation +3.`; } const sev = Math.round(s.job.salary * 2); s.job = null; s.player.money += sev; return `💼 Licencié malgré tout, mais indemnité : +${fmtMoney(sev)}.`; } },
      { label: '🔍 Préparer un plan B', hint: 'Chercher ailleurs', apply: s => { s.player.skills += 3; s.player.happiness -= 3; if (rand() < 0.5) { s.job.salary = Math.round(s.job.salary * 1.1); return `Tu trouves mieux ailleurs : ${fmtMoney(s.job.salary)}/mois.`; } s.job = null; return `Tu prépares ton CV... trop tard, licenciement. Skills +3.`; } },
    ] },
  { id: 'bonus', tag: '💰 Prime', weight: s => s.job ? 8 : 3, condition: s => !!s.job,
    text: () => `Prime exceptionnelle annoncée !`,
    choices: [
      { label: '🎉 L\'encaisser', hint: s => `+${fmtMoney(Math.round(s.job.salary * 0.5))}`, apply: s => { const b = Math.round(s.job.salary * 0.5); s.player.money += b; s.player.happiness += 5; return `Prime : +${fmtMoney(b)}. Bonheur +5.`; } },
    ] },

  /* ---------- SANTÉ ---------- */
  { id: 'health_check', tag: '❤️ Santé', weight: s => s.player.health < 50 ? 28 : 7,
    text: s => s.player.health < 50 ? `Tu te sens mal. Vertiges, fatigue chronique...` : `Bilan de santé de routine.`,
    choices: [
      { label: '🩺 Médecin', hint: s => `~${fmtMoney(doctorCost(s))}`, apply: s => { const c = doctorCost(s); s.player.money -= c; s.player.health = Math.min(100, s.player.health + 18); return `Consultation -${fmtMoney(c)}. Santé +18.`; } },
      { label: '💊 Ignorer', hint: 'Risqué', apply: s => { if (rand() < 0.5) { s.player.health = Math.max(5, s.player.health - 14); return `Mauvaise idée. Santé -14.`; } s.player.health = Math.min(100, s.player.health + 5); return `Ça passe. Santé +5.`; } },
      { label: '🏃 Sport', hint: 'Gratuit', apply: s => { s.player.health = Math.min(100, s.player.health + 8); s.player.happiness += 3; s.flags.sporty = true; return `Sport : Santé +8, Bonheur +3.`; } },
    ] },
  { id: 'illness', tag: '🤒 Maladie', weight: s => s.player.health < 60 ? 15 : 5,
    text: () => pick(['Grippe carabinée.','Migraine atroce.','Intoxication alimentaire.','Fatigue chronique.','Allergie violente.','Blessure au sport.']),
    choices: [
      { label: '💊 Se soigner', hint: s => `-${fmtMoney(doctorCost(s) * 0.6)}`, apply: s => { const c = Math.round(doctorCost(s) * 0.6); s.player.money -= c; s.player.health = Math.min(100, s.player.health + 12); return `Soins -${fmtMoney(c)}. Santé +12.`; } },
      { label: '😷 Travailler quand même', hint: 'Gratuit, risqué', apply: s => { if (rand() < 0.5) { s.player.health = Math.max(5, s.player.health - 12); return `Tu forces. Santé -12.`; } s.player.health = Math.min(100, s.player.health + 3); return `Tu tiens. Santé +3.`; } },
    ] },
  { id: 'burnout', tag: '🔥 Burnout', weight: s => (s.job && s.player.health < 40) ? 18 : 0, condition: s => !!s.job,
    text: () => `Tu ne dors plus, tu rêves de deadlines.`,
    choices: [
      { label: '🛑 Arrêt maladie', hint: 'Santé +20, Réputation -3', apply: s => { s.player.health = Math.min(100, s.player.health + 20); s.player.reputation -= 3; s.player.happiness += 5; return `Tu t'arrêtes. Santé +20, Bonheur +5, Réputation -3.`; } },
      { label: '💪 Continuer', hint: 'Santé -15, Skills +3', apply: s => { s.player.health = Math.max(5, s.player.health - 15); s.player.skills += 3; return `Tu encaisses. Santé -15, Skills +3. Jusqu'à quand ?`; } },
    ] },
  { id: 'diet', tag: '🥗 Alimentation', weight: () => 7,
    text: () => `Tu réfléchis à ton alimentation.`,
    choices: [
      { label: '🥦 Manger sain', hint: s => `-${fmtMoney(Math.round(80 * countryOf(s).costOfLiving))}/mois`, apply: s => { const c = Math.round(80 * countryOf(s).costOfLiving); s.player.money -= c; s.player.health = Math.min(100, s.player.health + 6); s.flags.healthy = true; return `Régime équilibré (-${fmtMoney(c)}). Santé +6.`; } },
      { label: '🍔 Fast-food', hint: 'Moins cher, moins bon', apply: s => { s.player.health = Math.max(5, s.player.health - 3); s.player.happiness += 2; return `Bon mais mauvais. Santé -3, Bonheur +2.`; } },
    ] },

  /* ---------- AMOUR / FAMILLE ---------- */
  { id: 'meet', tag: '💕 Rencontre', weight: s => !s.partner ? 13 : 2, condition: s => !s.partner,
    text: () => pick(['Tu flashes sur quelqu\'un au café.','Un ami te présente quelqu\'un.','Match sur une appli de rencontre.','Ton voisin / ta voisine te plaît.']),
    choices: [
      { label: '💘 Y aller', hint: 'Risque émotionnel', apply: s => { if (rand() < 0.6) { s.partner = { name: pick(['Léa','Marc','Sofia','Karim','Emma','Lucas','Inès','Thomas','Awa','Hugo']), love: 40, income: 0 }; s.player.happiness += 12; s.flags.inLove = true; return `💕 Belle histoire avec ${s.partner.name} ! Bonheur +12.`; } s.player.happiness -= 6; return `💔 Pas de match. Bonheur -6.`; } },
      { label: '🚶 Rester célibataire', hint: 'Focus perso', apply: s => { s.player.skills += 2; return `Tu te concentres sur toi. Skills +2.`; } },
    ] },
  { id: 'couple', tag: '💞 En couple', weight: s => s.partner ? 12 : 0, condition: s => !!s.partner,
    text: s => pick([`${s.partner.name} te propose un week-end surprise.`, `Petite dispute avec ${s.partner.name} sur ${pick(['les tâches','l\'argent','le temps ensemble','la belle-famille'])}.`, `${s.partner.name} a eu une dure journée.`]),
    choices: [
      { label: '💖 Être présent(e)', hint: 'Amour +10', apply: s => { s.partner.love = clamp(s.partner.love + 10, 0, 100); s.player.happiness += 8; return `Tu l'écoutes vraiment. Amour +10, Bonheur +8.`; } },
      { label: '😤 Être sec(he)', hint: 'Amour -12', apply: s => { s.partner.love = clamp(s.partner.love - 12, 0, 100); s.player.happiness -= 5; return `Tension. Amour -12, Bonheur -5.`; } },
      { label: '🎁 Cadeau', hint: s => `-${fmtMoney(Math.round(60 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(60 * countryOf(s).costOfLiving); s.player.money -= c; s.partner.love = clamp(s.partner.love + 8, 0, 100); s.player.happiness += 5; return `Cadeau apprécié (-${fmtMoney(c)}). Amour +8, Bonheur +5.`; } },
    ] },
  { id: 'marriage_event', tag: '💍 Mariage', weight: s => (s.partner && s.partner.love > 65 && s.player.age > 21 && !s.married) ? 9 : 0, condition: s => !!s.partner && !s.married,
    text: s => `${s.partner.name} te regarde bizarrement depuis ce matin...`,
    choices: [
      { label: '💍 Dire OUI', hint: s => `~${fmtMoney(Math.round(5000 * countryOf(s).costOfLiving))}`, condition: s => s.player.money > 5000 * countryOf(s).costOfLiving, apply: s => { const c = Math.round(5000 * countryOf(s).costOfLiving); s.player.money -= c; s.married = true; s.partner.love = 100; s.player.happiness += 20; s.flags.married = true; return `💒 MARIAGE ! (-${fmtMoney(c)}). Amour = 100, Bonheur +20 !`; } },
      { label: '🤔 Demander du temps', hint: 'Amour -5', apply: s => { s.partner.love = clamp(s.partner.love - 5, 0, 100); s.player.happiness -= 3; return `Tu hésites. Amour -5.`; } },
      { label: '❌ Refuser', hint: 'Rupture probable', apply: s => { if (rand() < 0.5) { s.partner = null; s.player.happiness -= 15; s.flags.brokenHeart = true; return `💔 Rupture. Bonheur -15.`; } s.partner.love = clamp(s.partner.love - 10, 0, 100); return `Refus doux. Amour -10.`; } },
    ] },
  { id: 'baby_project', tag: '👶 Projet bébé', weight: s => ((s.married || (s.partner && s.partner.love > 70)) && s.player.age < 45 && s.children.length < 4 && !s.pregnant) ? 8 : 0,
    condition: s => s.married || (s.partner && s.partner.love > 70),
    text: s => `${s.partner ? s.partner.name + ' te' : 'Tu te'} parles d'agrandir la famille...`,
    choices: [
      { label: '👶 On essaie !', hint: 'Grossesse dans 9 mois', apply: s => { s.pregnant = 9; if (s.partner) s.partner.love = clamp(s.partner.love + 5, 0, 100); s.player.happiness += 10; return `🤰 Grossesse commencée ! Bonheur +10.`; } },
      { label: '⏳ Pas maintenant', hint: 'Rien', apply: s => { s.player.happiness += 1; return `Vous attendez. Bonheur +1.`; } },
    ] },
  { id: 'child_event', tag: '🧒 Enfants', weight: s => s.children.length > 0 ? 13 : 0, condition: s => s.children.length > 0,
    text: s => pick(s.children.map(c => `${c.name} (${c.age} ans)`)) + ` ${pick(['a eu une bonne note','est malade','veut un jeu vidéo','a cassé la fenêtre du voisin','a un spectacle à l\'école','te demande pourquoi le ciel est bleu'])}.`,
    choices: [
      { label: '❤️ T\'occuper de tout', hint: 'Temps +, Santé -2', apply: s => { s.player.happiness += 6; s.children.forEach(c => c.love = clamp((c.love || 50) + 4, 0, 100)); s.player.health -= 2; return `Temps avec tes enfants. Bonheur +6, Santé -2.`; } },
      { label: '💸 Gâter / payer', hint: s => `-${fmtMoney(Math.round(100 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(100 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness += 4; return `Tu payes (-${fmtMoney(c)}). Bonheur +4.`; } },
      { label: '📵 Laisser se débrouiller', hint: 'Risqué', apply: s => { if (rand() < 0.5) { s.player.happiness += 2; return `Ça se passe bien. Bonheur +2.`; } s.children.forEach(c => c.love = clamp((c.love || 50) - 8, 0, 100)); s.player.happiness -= 6; return `Mauvaise ambiance. Enfants mécontents (-8 amour), Bonheur -6.`; } },
    ] },
  { id: 'teen_drama', tag: '😱 Ado', weight: s => s.children.some(c => c.age >= 12 && c.age < 18) ? 10 : 0, condition: s => s.children.some(c => c.age >= 12 && c.age < 18),
    text: s => { const t = pick(s.children.filter(c => c.age >= 12 && c.age < 18)); return `${t.name} (${t.age} ans) ${pick(['a disparu une nuit','a eu des problèmes à l\'école','sort avec quelqu\'un de plus âgé','demande une grosse somme d\'argent'])}.`; },
    choices: [
      { label: '🫂 Dialoguer calmement', hint: 'Amour ado +', apply: s => { s.children.forEach(c => { if (c.age >= 12 && c.age < 18) c.love = clamp((c.love || 50) + 6, 0, 100); }); s.player.happiness += 4; s.player.health -= 2; return `Tu parles avec ton ado. Amour +6, Bonheur +4.`; } },
      { label: '😠 Punir sévère', hint: 'Amour ado -', apply: s => { s.children.forEach(c => { if (c.age >= 12 && c.age < 18) c.love = clamp((c.love || 50) - 10, 0, 100); }); s.player.happiness -= 4; return `Le conflit s'envenime. Amour ado -10, Bonheur -4.`; } },
      { label: '💸 Céder', hint: s => `-${fmtMoney(300)}`, apply: s => { s.player.money -= 300; s.player.happiness += 3; return `Tu cédes (-300 €). Paix retrouvée... temporairement. Bonheur +3.`; } },
    ] },
  { id: 'divorce', tag: '💔 Séparation', weight: s => (s.married && s.partner && s.partner.love < 25) ? 14 : 0, condition: s => !!s.married,
    text: s => `Des mois de silence entre ${s.partner.name} et toi.`,
    choices: [
      { label: '💔 Accepter le divorce', hint: 'Coûteux', apply: s => { const c = Math.round(8000 * countryOf(s).costOfLiving); s.player.money -= c; s.married = false; if (s.children.length > 0 && rand() < 0.5) s.flags.custody = true; s.partner = null; s.player.happiness -= 12; s.flags.divorced = true; return `💔 Divorce prononcé (-${fmtMoney(c)})${s.flags.custody ? ', garde alternée des enfants' : ''}. Bonheur -12.`; } },
      { label: '🕊️ Thérapie de couple', hint: s => `-${fmtMoney(Math.round(800 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(800 * countryOf(s).costOfLiving); s.player.money -= c; if (rand() < 0.55) { s.partner.love = clamp(s.partner.love + 30, 0, 100); s.player.happiness += 8; return `💞 La thérapie sauve votre couple ! Amour +30, Bonheur +8.`; } s.partner.love = clamp(s.partner.love - 10, 0, 100); s.player.happiness -= 8; return `Trop tard (-${fmtMoney(c)}). Amour -10, Bonheur -8.`; } },
    ] },

  /* ---------- ARGENT / MARCHÉS ---------- */
  { id: 'invest_offer', tag: '📈 Investissement', weight: s => s.player.money > 500 ? 9 : 0,
    text: () => pick([`Un ami te propose d'investir dans ${pick(['une appli','un food truck','une crypto','un bar'])}.`, `Ton banquier propose un fonds à ${randInt(3, 9)}%/an.`, `Un ${pick(['terrain','appartement','local'])} à saisir "vite".`]),
    choices: [
      { label: '💵 Investir 1 000 €', hint: '-1 000 €', apply: s => { s.player.money -= 1000; const r = rand(); if (r < 0.35) { const g = Math.round(1000 * (1 + randInt(10, 60) / 100)); s.player.money += g; s.player.skills += 3; return `🎉 Gain ! Tu récupères ${fmtMoney(g)} (net +${fmtMoney(g - 1000)}). Skills +3.`; } if (r < 0.7) { s.player.money += 1000; return `😐 Neutre : tu récupères 1 000 €.`; } s.player.money += 200; s.player.happiness -= 4; return `💸 Mauvais plan : 200 € récupérés. Bonheur -4.`; } },
      { label: '🚀 Investir 10 000 €', hint: 'Jackpot ou crash', condition: s => s.player.money > 12000, apply: s => { s.player.money -= 10000; const r = rand(); if (r < 0.3) { const g = Math.round(10000 * (1 + randInt(50, 200) / 100)); s.player.money += g; s.player.reputation += 8; return `🚀 JACKPOT ! Revente à ${fmtMoney(g)} ! Réputation +8.`; } if (r < 0.6) { const g = Math.round(10000 * (1 - randInt(10, 40) / 100)); s.player.money += g; return `😬 Perte partielle : ${fmtMoney(g)}.`; } return `🔥 Crash. Les 10 000 € partis.`; } },
      { label: '🚫 Refuser', hint: 'Prudence', apply: s => { s.player.happiness += 2; return `Tu refuses. Bonheur +2.`; } },
    ] },
  { id: 'stock_surge', tag: '📈 Bourse', weight: s => (s.stocks || []).length > 0 ? 8 : 0, condition: s => (s.stocks || []).length > 0,
    trigger: s => { const st = pick(s.stocks); const old = st.price; const pct = randInt(8, 25); st.price = Math.max(1, Math.round(old * (1 + pct / 100))); s._surge = { id: st.id, old, new: st.price, pct }; },
    text: s => s._surge ? `📈 ${stockById(s._surge.id).name} flambe aujourd'hui : ${fmtMoney(s._surge.old)} € → ${fmtMoney(s._surge.new)} € (+${s._surge.pct}%).` : `📈 Les marchés sont euphoriques aujourd'hui.`,
    choices: [
      { label: '💹 Tout vendre maintenant', hint: 'Sécuriser le gain', apply: s => { let total = 0, pl = 0; s.stocks.forEach(st => { total += Math.round(st.shares * st.price); pl += Math.round(st.shares * (st.price - st.avg)); }); s.player.money += total; s.stocks = []; s.player.happiness += 5; return `💹 Tu vends tout au cours du jour : +${fmtMoney(total)} (${pl >= 0 ? 'gain' : 'perte'} net ${fmtMoney(Math.abs(pl))}). Bonheur +5.`; } },
      { label: '🦁 Tenir, ça va monter encore', hint: 'Risqué', apply: s => { if (rand() < 0.5) { s.stocks.forEach(st => st.price = Math.max(1, Math.round(st.price * 1.08))); s.player.happiness += 6; return `🦁 Bonne pioche ! Le cours continue de grimper (+8%). Bonheur +6.`; } s.stocks.forEach(st => st.price = Math.max(1, Math.round(st.price * 0.85))); s.player.happiness -= 4; return `📉 Rechute brutale après l'annonce : -15% sur tes actions. Bonheur -4.`; } },
    ] },
  { id: 'scam', tag: '⚠️ Arnaque', weight: s => 4 + (100 - s.player.skills) / 15,
    text: () => pick(['"Prince étranger" et fortune contre virement...','Email : "Vous avez gagné un iPhone !"','"Votre banque" demande vos codes par téléphone.','Faux support technique à distance.']),
    choices: [
      { label: '🛡️ Résister', hint: 'Skills +2', apply: s => { s.player.skills += 2; return `Tu flaires le piège. Skills +2.`; } },
      { label: '😬 Se laisser tenter', hint: 'Dangereux', apply: s => { const loss = Math.round(Math.min(s.player.money * 0.3 + 100, Math.max(0, s.player.money))); s.player.money -= loss; s.player.happiness -= 8; return `💸 ARNAQUÉ ! -${fmtMoney(loss)}. Bonheur -8.`; } },
    ] },
  { id: 'lottery', tag: '🎰 Loterie', weight: 5, condition: s => s.player.money > 10,
    text: () => `"Allez, aujourd'hui c'est peut-être votre jour."`,
    choices: [
      { label: '🎟️ Ticket à 10 €', hint: 'Rêve', apply: s => { s.player.money -= 10; if (rand() < 0.03) { const g = randInt(5000, 50000); s.player.money += g; s.player.happiness += 15; return `🎰 GAGNANT !! +${fmtMoney(g)} ! Bonheur +15 !`; } s.player.happiness += 1; return `Rien. -10 €... l'espoir fait vivre.`; } },
      { label: '🚭 Ne pas jouer', hint: 'Rationnel', apply: s => { s.player.happiness += 1; return `Tu gardes tes 10 €.`; } },
    ] },
  { id: 'inheritance', tag: '💌 Héritage', weight: 3,
    text: () => `Un notaire t'appelle : un membre de ta famille éloignée est décédé.`,
    choices: [
      { label: '📜 Accepter', hint: 'Gros +', apply: s => { const g = randInt(2000, 40000); s.player.money += g; s.player.happiness += 6; s.flags.inherited = true; return `💌 Héritage : +${fmtMoney(g)}. Bonheur +6.`; } },
      { label: '🙏 Refuser par principe', hint: 'Karma', apply: s => { s.player.happiness += 3; s.player.reputation += 2; return `Tu refuses. Bonheur +3, Réputation +2.`; } },
    ] },
  { id: 'tax_audit', tag: '🧾 Contrôle fiscal', weight: s => totalWealth(s) > 80000 ? 6 : 1,
    text: () => `Courrier officiel : vérification de tes déclarations.`,
    choices: [
      { label: '🤝 Coopérer', hint: 'Légal, stressant', apply: s => { const fine = rand() < 0.3 ? Math.round(totalWealth(s) * 0.02) : 0; s.player.money -= fine; s.player.happiness -= 5; return fine > 0 ? `🧾 Redressement : -${fmtMoney(fine)}. Bonheur -5.` : `✅ Contrôle clean.`; } },
      { label: '🙈 Tenter de cacher', hint: 'Très risqué', apply: s => { if (rand() < 0.6) { const fine = Math.round(totalWealth(s) * 0.08); s.player.money -= fine; s.player.happiness -= 12; s.flags.fraud = true; return `🚨 Fraude détectée ! -${fmtMoney(fine)}. Bonheur -12.`; } s.player.happiness += 2; return `Tu t'en sors cette fois.`; } },
    ] },
  { id: 'market_crash', tag: '📉 Krach', weight: () => 4,
    text: () => pick(['Les marchés s\'effondrent.','Crise mondiale, panique des investisseurs.','Une bulle éclate.']),
    choices: [
      { label: '📉 Vendre en panique', hint: 'Verrouiller les pertes', apply: s => { if (s.company) s.company.value = Math.round(s.company.value * 0.7); (s.stocks || []).forEach(st => st.price = Math.max(1, st.price * 0.75)); s.player.money = Math.round(s.player.money * 0.97); s.player.happiness -= 3; return `📉 Panique. Boîte -30%, actions -25%, cash -3%. Bonheur -3.`; } },
      { label: '🦁 Acheter au plus bas', hint: s => s.player.money > 2000 ? 'Risqué, potentiellement génial' : 'Pas les moyens', condition: s => s.player.money > 2000, apply: s => { s.player.money -= 2000; (s.stocks || []).forEach(st => { const q = Math.max(1, Math.floor(2000 / s.stocks.length / st.price)); st.shares += q; }); if (rand() < 0.6) { s.player.happiness += 6; return `🚀 Rebond ! Tes achats au plus bas explosent. Bonheur +6.`; } return `Le marché continue de chuter. Tes 2 000 € fondent.`; } },
      { label: '🧘 Attendre', hint: 'Rien', apply: s => { if (s.company) s.company.value = Math.round(s.company.value * 0.92); s.player.happiness -= 2; return `Tu attends${s.company ? ' (boîte -8%)' : ''}. Bonheur -2.`; } },
    ] },

  /* ---------- CARRIÈRE ---------- */
  { id: 'training', tag: '📚 Formation', weight: () => 9,
    text: () => `Formation certifiante dispo : ${pick(['management','data science','marketing','finance','négociation','UX design'])}.`,
    choices: [
      { label: '🎓 La suivre (150 €)', hint: '-150 €, Skills +8', apply: s => { s.player.money -= 150; s.player.skills = clamp(s.player.skills + 8, 0, 100); return `Certifié ! Skills +8.`; } },
      { label: '📺 Auto-formation gratuite', hint: 'Skills +3', apply: s => { s.player.skills = clamp(s.player.skills + 3, 0, 100); return `YouTube power. Skills +3.`; } },
      { label: '❌ Pas le temps', hint: 'Rien', apply: s => `Tu zappes.` },
    ] },
  { id: 'freelance', tag: '💻 Freelance', weight: s => s.player.skills > 30 ? 11 : 4,
    text: () => `Un client propose une mission de ${pick(['développement','design','rédaction','consulting'])}.`,
    choices: [
      { label: '✅ Accepter', hint: s => `+~${fmtMoney(freelanceGain(s))}`, apply: s => { const g = freelanceGain(s); s.player.money += g; s.player.skills = clamp(s.player.skills + 2, 0, 100); s.player.happiness += 2; return `Mission livrée : +${fmtMoney(g)}. Skills +2.`; } },
      { label: '❌ Refuser', hint: 'Focus', apply: s => { s.player.happiness -= 1; return `Tu refuses.`; } },
    ] },
  { id: 'networking', tag: '🤝 Réseau', weight: () => 8,
    text: () => `Un afterwork pro dans ta ville.`,
    choices: [
      { label: '🍷 Y aller', hint: s => `-${fmtMoney(Math.round(30 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(30 * countryOf(s).costOfLiving); s.player.money -= c; s.player.reputation = clamp(s.player.reputation + 6, 0, 100); s.player.skills += 2; s.player.happiness += 3; return `Bons contacts ! -${fmtMoney(c)}. Réputation +6, Skills +2.`; } },
      { label: '🏠 Rester chez toi', hint: 'Gratuit', apply: s => { s.player.happiness += 2; return `Soirée tranquille. Bonheur +2.`; } },
    ] },
  { id: 'mentor', tag: '🧠 Mentor', weight: s => s.player.skills > 60 ? 6 : 0,
    text: () => `Un jeune te demande de le mentorer.`,
    choices: [
      { label: '🤝 Accepter', hint: 'Réputation +, temps -', apply: s => { s.player.reputation = clamp(s.player.reputation + 5, 0, 100); s.player.happiness += 5; s.player.health -= 2; s.flags.mentor = true; return `Tu transmets ton savoir. Réputation +5, Bonheur +5, Santé -2.`; } },
      { label: '❌ Refuser', hint: 'Rien', apply: s => `Pas le temps.` },
    ] },
  { id: 'side_hustle', tag: '🛠️ Side project', weight: () => 9,
    text: () => `Le week-end, tu pourrais bricoler ${pick(['des meubles','des sites','des gâteaux','des cours'])}.`,
    choices: [
      { label: '🔨 Y aller', hint: s => `+~${fmtMoney(50 + s.player.skills)}`, apply: s => { const g = Math.round(50 + s.player.skills); s.player.money += g; s.player.skills += 1; s.player.health -= 2; return `+${fmtMoney(g)}. Skills +1, Santé -2.`; } },
      { label: '😴 Repos', hint: 'Santé +5', apply: s => { s.player.health = Math.min(100, s.player.health + 5); s.player.happiness += 4; return `Repos. Santé +5, Bonheur +4.`; } },
    ] },

  /* ---------- VOYAGES / LIFESTYLE ---------- */
  { id: 'travel', tag: '✈️ Voyage', weight: s => s.player.money > 400 ? 9 : 0,
    text: () => `Offre last minute : ${pick(['3 jours à Lisbonne','une semaine en Thaïlande','un city-trip à New York','un road-trip en Patagonie','un safari au Kenya','un trek au Népal'])}.`,
    choices: [
      { label: '✈️ Partir !', hint: s => `-${fmtMoney(Math.round(500 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(500 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness += 14; s.player.health += 3; s.player.skills += 1; s.flags.travelCount = (s.flags.travelCount || 0) + 1; s.flags.traveled = true; return `✨ Voyage incroyable (-${fmtMoney(c)}). Bonheur +14, Santé +3. (${s.flags.travelCount}e voyage !)`; } },
      { label: '💼 Rester', hint: 'Capitaliser', apply: s => { s.player.skills += 2; return `Tu restes. Skills +2.`; } },
    ] },
  { id: 'hobby', tag: '🎨 Loisir', weight: () => 7,
    text: () => `Envie de te remettre à ${pick(['la photo','la musique','la cuisine','le jardinage','les échecs','l\'écriture'])} ?`,
    choices: [
      { label: '🎨 Pratiquer', hint: '-30 €', apply: s => { s.player.money -= 30; s.player.happiness += 7; s.player.health += 2; s.flags.creative = true; return `Tu crées (-30 €). Bonheur +7, Santé +2.`; } },
      { label: '😴 Plus tard', hint: 'Rien', apply: s => `Tu remets.` },
    ] },
  { id: 'pet', tag: '🐶 Animal', weight: () => 4,
    text: () => `Au refuge, un chien te regarde avec ces yeux-là...`,
    choices: [
      { label: '🐾 Adopter', hint: 'Compagnie +', apply: s => { s.pet = pick(['🐶 Rex','🐱 Minette','🐶 Bella','🐱 Félix']); s.player.happiness += 10; s.player.health += 2; s.flags.pet = true; return `🐾 ${s.pet} rejoint la famille ! Bonheur +10, Santé +2. (~30 €/mois)`; } },
      { label: '💙 Résister', hint: 'Rien', apply: s => { s.player.happiness -= 2; return `Tu résistes... à peine. Bonheur -2.`; } },
    ] },
  { id: 'friends', tag: '🎉 Amis', weight: () => 9,
    text: () => `Des amis t'invitent : ${pick(['barbecue','soirée','week-end','concert','escape game'])}.`,
    choices: [
      { label: '🎉 Y aller', hint: s => `-${fmtMoney(Math.round(40 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(40 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness += 10; s.player.reputation += 2; return `Bonne soirée (-${fmtMoney(c)}). Bonheur +10.`; } },
      { label: '🏠 Refuser', hint: 'Éco', apply: s => { s.player.happiness -= 4; return `Seul chez toi. Bonheur -4.`; } },
    ] },

  /* ---------- ENTREPRISE ---------- */
  { id: 'startup', tag: '💡 Créer ma boîte', weight: s => (!s.company && s.player.skills > 40 && s.player.money > 1500) ? 20 : (s.company ? 0 : 3), condition: s => !s.company,
    text: () => `Une idée te trotte dans la tête : ${pick(['une appli de livraison locale','un SaaS pour PME','une marque éco-responsable','une agence marketing','un café-coworking','une plateforme de freelances'])}.`,
    choices: [
      { label: '🚀 Lancer (apport perso)', hint: s => `${fmtMoney(startupCost(s))}`, condition: s => s.player.money >= startupCost(s), apply: s => { const c = startupCost(s); s.player.money -= c; s.company = newCompany(s); s.company.cash = Math.round(c * 0.5); s.flags.fundedSelf = true; return `🎉 "${s.company.name}" créée avec ${fmtMoney(c)} d'apport !`; } },
      { label: '🏦 Lancer (prêt bancaire)', hint: s => `~${fmtMoney(loanAmount(s))}`, condition: s => s.player.reputation > 25 && s.player.money > 500, apply: s => { const L = loanAmount(s); s.player.money += L; s.loan = (s.loan || 0) + L; s.company = newCompany(s); s.company.cash = L; s.flags.fundedLoan = true; return `🏦 Prêt ${fmtMoney(L)}. "${s.company.name}" démarre endettée mais capitalisée.`; } },
      { label: '👼 Lancer (business angel)', hint: s => `+${fmtMoney(loanAmount(s) * 2)}, -20% parts`, condition: s => s.player.reputation > 35, apply: s => { const L = loanAmount(s) * 2; s.player.money += Math.round(L * 0.3); s.company = newCompany(s); s.company.cash = L; s.company.angelShare = 0.2; s.flags.fundedAngel = true; return `👼 Un angel investit ${fmtMoney(L)} contre 20%. "${s.company.name}" décolle !`; } },
      { label: '🌍 Lancer (crowdfunding)', hint: 'Réputation +8', condition: s => s.player.reputation > 15, apply: s => { const L = Math.round(loanAmount(s) * 0.5); s.player.money += L; s.company = newCompany(s); s.company.cash = L; s.player.reputation = clamp(s.player.reputation + 8, 0, 100); s.flags.fundedCrowd = true; return `🌍 Crowdfunding réussi : +${fmtMoney(L)}. Réputation +8 !`; } },
      { label: '🤔 Pas maintenant', hint: 'Réfléchir', apply: s => { s.player.happiness += 1; return `Tu remets.`; } },
    ] },
  { id: 'ceo_decision', tag: '🏢 Décision CEO', weight: s => s.company ? 13 : 0, condition: s => !!s.company,
    text: s => pick([`Réunion de direction chez ${s.company.name} : pivot ?`, `Un gros contrat se présente, exigeant.`, `Le marché évolue : ${pick(['les clients veulent du remote','une régulation arrive','la concurrence s\'intensifie'])}.`, `Tes employés réclament ${pick(['une augmentation','le télétravail','des stock-options'])}.`]),
    choices: [
      { label: '✅ Investir', hint: 'Tréso -, potentiel +', apply: s => { const c = Math.min(s.company.cash, Math.round(1500 * countryOf(s).costOfLiving)); s.company.cash -= c; if (rand() < 0.6) { s.company.value += c * 2; s.company.marketing += 1; s.player.happiness += 4; return `Décision payante : -${fmtMoney(c)}, boîte +${fmtMoney(c * 2)} ! Bonheur +4.`; } s.player.happiness -= 3; return `Résultat moyen (-${fmtMoney(c)}). Bonheur -3.`; } },
      { label: '❌ Temporiser', hint: 'Éco', apply: s => { s.company.value = Math.round(s.company.value * 0.98); s.player.happiness += 1; return `Prudence. Boîte -2% de valeur.`; } },
    ] },
  { id: 'competitor', tag: '⚔️ Concurrent', weight: s => s.company ? 8 : 0, condition: s => !!s.company,
    text: s => `Un concurrent lance une guerre des prix contre ${s.company.name}.`,
    choices: [
      { label: '⚔️ Riposter (marketing)', hint: 'Tréso -2 000 €', apply: s => { const c = Math.min(s.company.cash, 2000); s.company.cash -= c; s.company.marketing += 2; if (rand() < 0.55) { s.company.value = Math.round(s.company.value * 1.1); return `⚔️ Riposte payante ! -${fmtMoney(c)}, boîte +10%.`; } s.company.value = Math.round(s.company.value * 0.95); return `Guerre des prix meurtrière (-${fmtMoney(c)}), boîte -5%.`; } },
      { label: '🎯 Se différencier (R&D)', hint: 'Tréso -1 500 €', apply: s => { const c = Math.min(s.company.cash, 1500); s.company.cash -= c; s.company.rd += 2; s.company.value += 800; return `🎯 Bonne stratégie : -${fmtMoney(c)}, boîte +${fmtMoney(800)}.`; } },
      { label: '🕊️ Laisser passer', hint: 'Moins de clients', apply: s => { s.company.value = Math.round(s.company.value * 0.9); s.player.happiness += 2; return `Tu laisses filer. Boîte -10% mais tu dors tranquille.`; } },
    ] },
  { id: 'funding', tag: '💰 Levée de fonds', weight: s => (s.company && s.company.value > 50000) ? 8 : 0, condition: s => !!s.company && s.company.value > 50000,
    text: s => `Un fonds s'intéresse à ${s.company.name}.`,
    choices: [
      { label: '🤝 Accepter', hint: 'Gros cash, dilution 15%', apply: s => { const L = Math.round(s.company.value * (0.3 + rand() * 0.3)); s.company.cash += L; s.company.angelShare = (s.company.angelShare || 0) + 0.15; s.company.value = Math.round(s.company.value * 1.4); s.player.reputation = clamp(s.player.reputation + 10, 0, 100); s.flags.raised = true; return `💰 Levée de ${fmtMoney(L)} ! ${s.company.name} vaut ${fmtMoney(s.company.value)}. Réputation +10.`; } },
      { label: '🚫 Garder le contrôle', hint: '100% des parts', apply: s => { s.player.happiness += 2; return `Tu gardes 100%. Bonheur +2.`; } },
    ] },
  { id: 'ipo_event', tag: '📈 IPO', weight: s => (s.company && s.company.value > 500000 && !s.flags.ipo) ? 6 : 0, condition: s => !!s.company && s.company.value > 500000 && !s.flags.ipo,
    text: s => `Tes banquiers d'affaires te parlent d'une introduction en bourse de ${s.company.name}...`,
    choices: [
      { label: '🚀 Lancer l\'IPO !', hint: 'Cotation en bourse', apply: s => { s.flags.ipo = true; s.company.value = Math.round(s.company.value * 1.5); s.player.money += Math.round(s.company.value * 0.1); s.player.reputation = 100; s.player.happiness += 15; return `📈 IPO RÉUSSIE ! ${s.company.name} est cotée, valeur ×1.5, tu encaisses 10% (${fmtMoney(Math.round(s.company.value * 0.1 / 1.5))}). Réputation 100 !`; } },
      { label: '🐢 Attendre', hint: 'Rien', apply: s => { s.player.happiness += 1; return `Tu préfères attendre que la boîte murisse.`; } },
    ] },
  { id: 'cyberattack', tag: '🔐 Cyberattaque', weight: s => s.company ? 5 : 0, condition: s => !!s.company,
    text: s => `🚨 ALERTE : ${s.company.name} subit une cyberattaque ! Des données clients fuitent.`,
    choices: [
      { label: '🔒 Payer la rançon', hint: 'Tréso -', apply: s => { const c = Math.min(s.company.cash, 3000); s.company.cash -= c; s.player.reputation -= 5; s.player.happiness -= 5; return `🔓 Tu paies -${fmtMoney(c)}. Données récupérées mais réputation -5, Bonheur -5.`; } },
      { label: '🛡️ Refuser et sécuriser', hint: 'Tréso -, réputation +', apply: s => { const c = Math.min(s.company.cash, 2000); s.company.cash -= c; s.company.rd += 1; if (rand() < 0.6) { s.player.reputation += 5; s.player.happiness += 3; return `🛡️ Tu refuses et investis dans la sécurité (-${fmtMoney(c)}). Les clients applaudissent. Réputation +5.`; } s.player.reputation -= 8; s.player.happiness -= 8; return `💥 Fuite massive. Réputation -8, Bonheur -8${s.company.cash > 0 ? `, -${fmtMoney(c)} de sécurité` : ''}.`; s.company.cash -= c; } },
    ] },
  { id: 'company_crisis', tag: '🚨 Crise boîte', weight: s => (s.company && s.company.cash < 0) ? 22 : 0, condition: s => !!s.company && s.company.cash < 0,
    text: s => `🚨 ${s.company.name} est à ${fmtMoney(s.company.cash)}. Les fournisseurs réclament.`,
    choices: [
      { label: '💉 Apport perso', hint: 'Ton argent', condition: s => s.player.money > 1000, apply: s => { const need = Math.abs(s.company.cash) + 500; const pay = Math.min(need, s.player.money); s.player.money -= pay; s.company.cash += pay; s.player.happiness -= 5; return `Tu injectes ${fmtMoney(pay)} de ta poche. La boîte survit. Bonheur -5.`; } },
      { label: '🏦 Prêt d\'urgence', hint: 'Dette +20%', apply: s => { const L = Math.abs(s.company.cash) + 2000; s.company.cash += L; s.loan = (s.loan || 0) + Math.round(L * 1.2); s.player.happiness -= 4; return `Prêt d'urgence ${fmtMoney(L)} (+20% pénalités). Dette totale : ${fmtMoney(s.loan)}.`; } },
      { label: '🔥 Déposer le bilan', hint: 'Fin de la boîte', apply: s => { s.flags.bankruptCompany = true; s.company = null; s.player.happiness -= 15; return `🔥 Faillite. Tu repars de zéro côté entreprise. Bonheur -15.`; } },
    ] },
  { id: 'gov_contract', tag: '🏛️ Contrat public', weight: s => s.company && s.company.reputation > 0 ? 4 : (s.company ? 6 : 0), condition: s => !!s.company,
    text: s => `Un appel d'offres public correspond à ${s.company.name}.`,
    choices: [
      { label: '📝 Répondre', hint: 'Gros contrat', apply: s => { if (rand() < 0.45) { const g = Math.round(s.company.value * 0.2 + 5000); s.company.cash += g; s.company.value += g; s.player.reputation += 8; return `🏛️ Contrat public gagné ! +${fmtMoney(g)} de tréso, boîte valorisée. Réputation +8.`; } s.company.cash = Math.max(s.company.cash - 500, -100000); s.player.happiness -= 3; return `Appel d'offres perdu (coût de la candidature -500 €). Bonheur -3.`; } },
      { label: '❌ Passer', hint: 'Rien', apply: s => `Tu ne réponds pas.` },
    ] },

  /* ---------- DIVERS ---------- */
  { id: 'move_event', tag: '✈️ Expatriation', weight: () => 5,
    text: () => `Une opportunité pro t'est offerte à l'étranger...`,
    choices: [
      { label: '📦 Partir', hint: s => `-${fmtMoney(Math.round(1200 * countryOf(s).costOfLiving))}`, apply: s => { const dest = pick(COUNTRIES.filter(c => c.id !== s.player.country)); const cost = Math.round(1200 * countryOf(s).costOfLiving); s.player.money -= cost; s.player.country = dest.id; if (s.job && rand() < 0.6) s.job = null; s.player.happiness += 6; s.flags.moved = true; return `🌍 Nouvelle vie : ${dest.flag} ${dest.name} ! (-${fmtMoney(cost)})${s.job ? '' : ' Emploi perdu en partant.'} Bonheur +6.`; } },
      { label: '🏠 Rester', hint: 'Stabilité', apply: s => { s.player.happiness += 2; return `Tu restes. Bonheur +2.`; } },
    ] },
  { id: 'accident', tag: '🚗 Accident', weight: s => s.player.money > 200 ? 6 : 0,
    text: () => pick(['Ta voiture rend l\'âme.','Téléphone tombé dans l\'eau.','Machine à laver inondée.','Vélo volé.','Amende surprise.','Dégât des eaux chez toi.']),
    choices: [
      { label: '🔧 Payer', hint: s => `-${fmtMoney(Math.round(300 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(300 * countryOf(s).costOfLiving); s.player.money -= c; s.player.happiness -= 3; return `Réparation -${fmtMoney(c)}. Bonheur -3.`; } },
      { label: '🙅 S\'en passer', hint: 'Inconfort', apply: s => { s.player.happiness -= 6; return `Tu fais sans. Bonheur -6.`; } },
    ] },
  { id: 'charity', tag: '🎁 Solidarité', weight: s => s.player.money > 1000 ? 4 : 0,
    text: () => `Une asso cherche des dons : ${pick(['une école','une banque alimentaire','un refuge','la recherche médicale'])}.`,
    choices: [
      { label: '💝 Donner 200 €', hint: 'Karma +', apply: s => { s.player.money -= 200; s.player.happiness += 8; s.player.reputation += 4; return `Geste solidaire. Bonheur +8, Réputation +4.`; } },
      { label: '🚫 Rien', hint: 'Rien', apply: s => `Tu gardes ton argent.` },
    ] },
  { id: 'loan_offer', tag: '🏦 Prêt', weight: s => s.player.reputation > 40 ? 6 : 3,
    text: () => `Ta banque te propose un prêt à taux préférentiel.`,
    choices: [
      { label: '💰 Emprunter', hint: s => `+${fmtMoney(loanAmount(s))}`, apply: s => { const L = loanAmount(s); s.player.money += L; s.loan = (s.loan || 0) + L; s.flags.borrowed = true; return `Prêt ${fmtMoney(L)} crédité. Dette : ${fmtMoney(s.loan)}.`; } },
      { label: '🚫 Refuser', hint: 'Pas de dette', apply: s => `Tu avances sans crédit.` },
    ] },
  { id: 'media', tag: '📰 Médias', weight: s => s.player.reputation > 70 ? 6 : 2,
    text: () => `Un média veut t'interviewer sur ton parcours.`,
    choices: [
      { label: '🎤 Accepter', hint: 'Réputation +', apply: s => { s.player.reputation = clamp(s.player.reputation + 8, 0, 100); s.player.happiness += 6; s.flags.media = true; return `📰 Interview publiée ! Réputation +8, Bonheur +6.`; } },
      { label: '🙈 Refuser', hint: 'Discrétion', apply: s => { s.player.happiness += 1; return `Tu restes discret.`; } },
    ] },
  { id: 'natural_disaster', tag: '🌪️ Catastrophe', weight: s => (1 - countryOf(s).stability) * 12,
    text: () => pick(['Inondations dans ta région.','Tempête destructrice.','Sécheresse historique.','Émeutes dans la capitale.']),
    choices: [
      { label: '🆘 Aider les victimes', hint: s => `-${fmtMoney(500)}`, apply: s => { s.player.money -= 500; s.player.reputation += 6; s.player.happiness += 6; return `Tu aides (-500 €). Réputation +6, Bonheur +6.`; } },
      { label: '🏠 Te protéger', hint: s => `-${fmtMoney(Math.round(200 * countryOf(s).costOfLiving))}`, apply: s => { const c = Math.round(200 * countryOf(s).costOfLiving); s.player.money -= c; s.player.health -= 5; return `Tu répares les dégâts (-${fmtMoney(c)}). Santé -5.`; } },
    ] },
];

/* ---------- Événements liés au niveau de vie ---------- */
const LIFESTYLE_EVENTS = [
  { id: 'aide_sociale', tag: '🤝 Aide publique', weight: s => lifestyleTier(s) === 0 ? 12 : 0,
    text: () => `La CAF / les services sociaux étudient ton dossier.`,
    choices: [
      { label: 'Faire la demande', hint: 'Gratuit', apply: s => { if (rand() < 0.7) { const g = Math.round(150 * countryOf(s).costOfLiving); s.player.money += g; return `Aide accordée : +${fmtMoney(g)}.`; } return `Dossier refusé.`; } },
      { label: 'Ne pas demander', hint: 'Rien', apply: s => `Tu préfères te débrouiller seul.` },
    ] },
  { id: 'coloc', tag: '🛋️ Colocation', weight: s => (lifestyleTier(s) <= 1 && !S.ownsHome) ? 8 : 0,
    text: () => `Quelqu'un cherche un colocataire.`,
    choices: [
      { label: 'Accepter la colocation', hint: 'Loyer divisé par 2', apply: s => { s.flags.coloc = true; return `Colocation trouvée : ton loyer est désormais divisé par deux.`; } },
      { label: 'Refuser', hint: 'Tu gardes ton logement seul', apply: s => { s.flags.coloc = false; return `Tu restes seul dans ton logement.`; } },
    ] },
  { id: 'credit_conso', tag: '💳 Crédit conso', weight: s => lifestyleTier(s) === 0 ? 6 : 1,
    text: () => `Une banque te propose un crédit conso "à taux imbattable".`,
    choices: [
      { label: 'Emprunter 3 000 €', hint: 'Taux 8%, dette +', apply: s => { s.player.money += 3000; s.loan = (s.loan || 0) + Math.round(3000 * 1.08); return `Crédit de 3 000 € encaissé, dette totale avec intérêts : ${fmtMoney(s.loan)}.`; } },
      { label: 'Refuser', hint: 'Pas de dette', apply: s => `Tu refuses. Bonne décision.` },
    ] },
  { id: 'upgrade_logement', tag: '🔑 Logement', weight: s => (lifestyleTier(s) === 1 && !S.ownsHome) ? 8 : 0,
    text: s => `Ton propriétaire te propose un logement plus grand pour un loyer supérieur.`,
    choices: [
      { label: 'Déménager dans le plus grand', hint: 'Loyer +40%', apply: s => { s.flags.biggerFlat = true; return `Tu prends le logement plus grand. Ton loyer augmente.`; } },
      { label: 'Rester', hint: 'Loyer actuel', apply: s => `Tu restes dans ton logement actuel.` },
    ] },
  { id: 'art_invest', tag: '🎨 Art', weight: s => lifestyleTier(s) >= 2 ? 7 : 0,
    text: () => `Un galeriste te propose une œuvre d'un artiste émergent.`,
    choices: [
      { label: 'Acheter l\'œuvre (10 000 €)', hint: 'Spéculatif', condition: s => s.player.money > 12000, apply: s => { s.player.money -= 10000; if (rand() < 0.45) { const g = 10000 * (1 + randInt(30, 150) / 100); s.player.money += g; s.player.reputation += 4; return `L'artiste décolle : œuvre revendue ${fmtMoney(g)}. Réputation +4.`; } return `L'œuvre ne vaut plus rien.`; } },
      { label: 'Refuser', hint: 'Rien', apply: s => `Tu n'es pas amateur d'art.` },
    ] },
  { id: 'montre_luxe', tag: '⌚ Luxe', weight: s => lifestyleTier(s) === 2 ? 6 : 0,
    text: () => `Une montre de collection te fait de l'œil.`,
    choices: [
      { label: 'L\'acheter (8 000 €)', hint: 'Objet de statut', condition: s => s.player.money > 9000, apply: s => { s.player.money -= 8000; s.player.reputation += 5; s.player.happiness += 6; return `Montre achetée (-8 000 €). Réputation +5, Bonheur +6.`; } },
      { label: 'Refuser', hint: 'Rien', apply: s => `Tu préfères investir ailleurs.` },
    ] },
  { id: 'yacht', tag: '🛥️ Luxe', weight: s => lifestyleTier(s) === 3 ? 5 : 0,
    text: () => `Un broker te propose une part dans un yacht en Méditerranée.`,
    choices: [
      { label: 'Investir 100 000 €', hint: 'Très spéculatif', condition: s => s.player.money > 120000, apply: s => { s.player.money -= 100000; if (rand() < 0.4) { const g = 160000; s.player.money += g; s.player.happiness += 10; return `La part prend 60% : +${fmtMoney(g)}. Bonheur +10.`; } return `Le yacht perd de la valeur. -100 000 €.`; } },
      { label: 'Refuser', hint: 'Rien', apply: s => `Trop risqué pour toi.` },
    ] },
  { id: 'jet_prive', tag: '✈️ Jet privé', weight: s => lifestyleTier(s) === 3 ? 4 : 0,
    text: () => `On te propose de louer un jet privé pour un week-end à Dubaï.`,
    choices: [
      { label: 'Partir (30 000 €)', hint: 'Expérience unique', condition: s => s.player.money > 35000, apply: s => { s.player.money -= 30000; s.player.happiness += 12; s.player.reputation += 3; s.flags.travelCount = (s.flags.travelCount || 0) + 1; return `Week-end à Dubaï en jet (-30 000 €). Bonheur +12, Réputation +3.`; } },
      { label: 'Prendre un vol normal', hint: 'Beaucoup moins cher', apply: s => { const c = 800; s.player.money -= c; s.player.happiness += 8; s.flags.travelCount = (s.flags.travelCount || 0) + 1; return `Vol régulier (-${fmtMoney(c)}). Bonheur +8.`; } },
    ] },
  { id: 'mecenat', tag: '🏛️ Mécénat', weight: s => lifestyleTier(s) === 3 ? 5 : 0,
    text: () => `Un musée te sollicite pour financer une exposition.`,
    choices: [
      { label: 'Faire un don de 50 000 €', hint: 'Nom sur le mur', condition: s => s.player.money > 60000, apply: s => { s.player.money -= 50000; s.player.reputation = clamp(s.player.reputation + 15, 0, 100); s.player.happiness += 8; return `Don de 50 000 €. Réputation +15, Bonheur +8.`; } },
      { label: 'Refuser', hint: 'Rien', apply: s => `Tu gardes ton argent.` },
    ] },
];
EVENTS.push(...LIFESTYLE_EVENTS);

/* ---------- helpers locaux ---------- */
function doctorCost(s) {
  const base = 90 * (1.6 - countryOf(s).healthcare); // reste à charge selon le pays
  return Math.round(s.insurance ? base * (1 - s.insurance.cover) : base);
}
