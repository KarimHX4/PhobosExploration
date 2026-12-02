/* MMX · Phobos — moteur de jeu (sans DOM) */
const Core = (() => {
  const PHOBOS = 1.06e13;
  const BAL = { cost: 1.15, scanCD: 40, scanRange: 0.6, veinLife: 90, hidden: 4, dBase: 0.03, dK: 0.15, dExp: 0.35, veinK: 0.05, veinSamples: 1.5, clickSample: 0.02, workerK: 0.12, prodScale: 0.56, resScale: 1 };

  const CHARS = {
    cassandre: { id: 'cassandre', name: 'Cassandre', role: 'Géologue', branch: 'geo',
      pitch: 'Fougueuse et intrépide, elle lit la roche comme un livre ouvert.',
      perks: ['Coups de pioche ×2', 'Filons 25 % plus riches', 'Échantillons ×2', 'Recherche Géologie −40 %'] },
    robin: { id: 'robin', name: 'Robin', role: 'Scientifique', branch: 'crew',
      pitch: 'Grand, plein de ressources et extraverti : il fait tourner l’équipe et la science à plein régime.',
      perks: ['Données ×1,25', 'Machines +5 %', 'Filons exploités 25 % plus longtemps', 'Recherche Équipage −40 %'] },
    karim: { id: 'karim', name: 'Karim', role: 'Ingénieur', branch: 'opt',
      pitch: 'Méticuleux, nœud papillon toujours droit : il a calibré MIRS lui-même.',
      perks: ['Recharge de MIRS −30 %', 'Portée du scan +40 %', 'Améliorations −20 %', 'Recherche Optique −40 %'] },
  };

  const MACH = [
    { id: 'm0', name: 'Foreuse portative', desc: 'Un trépied, une mèche, beaucoup de patience.', base: 12, prod: 0.2 },
    { id: 'm1', name: 'Rover excavateur', desc: 'Six roues, une pelle, aucune hâte.', base: 150, prod: 0.962 },
    { id: 'm2', name: 'Foreuse à percussion', desc: 'Tac. Tac. Tac. Le régolithe cède.', base: 2e+03, prod: 4.93 },
    { id: 'm3', name: 'Essaim de micro-drones', desc: 'Des centaines de petites mains volantes.', base: 2.6e+04, prod: 24.7 },
    { id: 'm4', name: 'Roue à godets', desc: 'Elle tourne, elle tourne, elle remplit.', base: 3.4e+05, prod: 124 },
    { id: 'm5', name: 'Tunnelier', desc: 'Creuse sous la surface en ronronnant.', base: 4.5e+06, prod: 631 },
    { id: 'm6', name: 'Fonderie micro-ondes', desc: 'Frite le régolithe en briques bien nettes.', base: 6e+07, prod: 3.24e+03 },
    { id: 'm7', name: 'Catapulte électromagnétique', desc: 'Envoie les conteneurs vers la Terre, un toutes les secondes.', base: 8e+08, prod: 1.66e+04 },
    { id: 'm8', name: 'Excavatrice laser', desc: 'Un faisceau rose qui vaporise la roche.', base: 1e+10, prod: 7.98e+04 },
    { id: 'm9', name: 'Désagrégateur à plasma', desc: 'Phobos se défait, grain par grain.', base: 1.4e+11, prod: 4.3e+05 },
  ];

  const MIN = [
    { id: 'oli', name: 'Olivine', band: '1,05 µm (Fe²⁺)', w: 26, col: '#a6d49a', why: 'Silicate anhydre : une bande large vers 1 µm. Abondante sur Mars, elle soutiendrait l’origine par impact géant.' },
    { id: 'pyr', name: 'Pyroxène', band: '0,95 et 1,95 µm', w: 26, col: '#e8c27f', why: 'Silicate anhydre à deux bandes, vers 1 et 2 µm. Lui aussi pointe vers de la matière martienne.' },
    { id: 'phy', name: 'Phyllosilicates', band: '2,8 µm (OH), 1,4 µm', w: 26, col: '#7c8fe0', why: 'Argiles hydratées, comme la saponite riche en fer. Une faible bande vers 2,8 µm est déjà mesurée sur Phobos.' },
    { id: 'car', name: 'Matière organique', band: '3,28 et 3,42 µm (C–H)', w: 17, col: '#c4b2da', why: 'Liaisons carbone–hydrogène, très discrètes. Attendue si Phobos est un astéroïde primitif capturé.' },
    { id: 'mar', name: 'Basalte martien', band: '1 et 2 µm, faibles', w: 5, col: '#f2a593', why: 'Roche volcanique de la croûte de Mars, mélange de pyroxène et de feldspath : la trace rare d’un impact sur Mars.' },
  ];

  const LV = ['Réglage fin', 'Pièces renforcées', 'Maintenance prédictive', 'Prototype nouvelle génération'];
  const TH = [10, 25, 50, 100];
  const UPG = [
    { id: 't1', name: 'Pioche en titane', desc: 'Coups de pioche ×2', cost: 40, eff: { click: 2 }, vis: s => true },
    { id: 't2', name: 'Gants chauffants', desc: 'Coups de pioche ×2', cost: 500, eff: { click: 2 }, vis: s => s.M > 150 },
    { id: 't3', name: 'Marteau-piqueur', desc: 'Coups de pioche ×3', cost: 8000, eff: { click: 3 }, vis: s => s.M > 3000 },
    { id: 't4', name: 'Perforateur sonique', desc: 'Coups de pioche ×3', cost: 3e5, eff: { click: 3 }, vis: s => s.M > 1e5 },
    { id: 't5', name: 'Exosquelette', desc: 'Chaque coup ajoute 1 % de la production par seconde', cost: 2e7, eff: { clickPct: 0.01 }, vis: s => s.M > 5e6 },
    { id: 'd1', name: 'Antenne grand gain', desc: 'Données ×1,5', cost: 2500, eff: { d: 1.5 }, vis: s => s.M > 800 },
    { id: 'd2', name: 'Relais orbital', desc: 'Données ×1,5', cost: 3e6, eff: { d: 1.5 }, vis: s => s.M > 8e5 },
    { id: 'd3', name: 'Supercalculateur', desc: 'Données ×2', cost: 1e10, eff: { d: 2 }, vis: s => s.M > 3e9 },
    { id: 'w1', name: 'Un équipier prend la pioche', desc: 'Un équipier creuse à votre place, 2 coups par seconde, de préférence dans les filons', cost: 400, eff: { workers: 1 }, vis: s => s.M > 100 },
    { id: 'w2', name: 'Le second équipier aussi', desc: 'Le second équipier creuse à son tour, 2 coups par seconde', cost: 6000, eff: { workers: 1 }, vis: s => !!s.upg.w1 && s.M > 2000 },
    { id: 'w3', name: 'Cadence d’équipe', desc: 'Les équipiers creusent deux fois plus vite', cost: 2e5, eff: { wrate: 2 }, vis: s => !!s.upg.w2 && s.M > 6e4 },
  ];
  MACH.forEach((mc, i) => TH.forEach((th, k) => UPG.push({
    id: 'u' + i + '_' + k, name: mc.name + ' · ' + LV[k], desc: mc.name + ' ×2', mi: i,
    cost: Math.round(mc.base * Math.pow(BAL.cost, th) * 3), eff: { machOne: [i, 2] }, vis: s => s.own[i] >= th,
  })));

  const BR = { geo: 'Géologie', crew: 'Équipage', opt: 'Optique' };
  const RES = [
    { id: 'g1', br: 'geo', name: 'Lecture des strates', desc: 'Coups de pioche ×3', cost: 15, eff: { click: 3 } },
    { id: 'g2', br: 'geo', name: 'Cartographie des failles', desc: 'Filons 50 % plus riches', cost: 60, pre: 'g1', eff: { rich: 0.5 } },
    { id: 'g3', br: 'geo', name: 'Échantillonnage fin', desc: 'Échantillons ×2', cost: 250, pre: 'g2', eff: { samples: 2 } },
    { id: 'g4', br: 'geo', name: 'Géomécanique', desc: 'Toutes les machines ×1,5', cost: 1500, pre: 'g3', req: { oli: 15 }, eff: { all: 1.5 } },
    { id: 'g5', br: 'geo', name: 'Fracturation douce', desc: 'Machines ×1,3 ; chaque coup ajoute 2 % de la production par seconde', cost: 6000, pre: 'g4', req: { pyr: 15 }, eff: { clickPct: 0.02, all: 1.3 } },
    { id: 'g6', br: 'geo', name: 'Régolithe martien', desc: 'Machines ×1,3 ; basalte martien 3 fois plus fréquent', cost: 2.5e4, pre: 'g5', req: { phy: 25 }, eff: { mars: 3, all: 1.3 } },
    { id: 'g7', br: 'geo', name: 'Plans de clivage', desc: 'Toutes les machines ×2', cost: 1.2e5, pre: 'g6', req: { pyr: 50 }, eff: { all: 2 } },
    { id: 'g8', br: 'geo', name: 'Cœur de Phobos', desc: 'Toutes les machines ×3', cost: 1.2e6, pre: 'g7', req: { mar: 15 }, eff: { all: 3 } },
    { id: 'c1', br: 'crew', name: 'Café lyophilisé', desc: 'Toutes les machines ×1,25', cost: 25, eff: { all: 1.25 } },
    { id: 'c2', br: 'crew', name: 'Protocoles partagés', desc: 'Données ×2', cost: 100, pre: 'c1', eff: { d: 2 } },
    { id: 'c3', br: 'crew', name: 'Briefing du matin', desc: 'Foreuses, rovers et percussion ×3', cost: 400, pre: 'c2', eff: { machSet: [[0, 1, 2], 3] } },
    { id: 'c4', br: 'crew', name: 'Rotation des équipes', desc: 'Filons exploités 50 % plus longtemps', cost: 2000, pre: 'c3', req: { car: 8 }, eff: { life: 1.5 } },
    { id: 'c5', br: 'crew', name: 'Vulgarisation', desc: '+3 % de production par succès obtenu', cost: 8000, pre: 'c4', req: { phy: 20 }, eff: { achPct: 0.03 } },
    { id: 'c6', br: 'crew', name: 'Labo embarqué', desc: 'Machines ×1,3 ; données ×2', cost: 3e4, pre: 'c5', req: { oli: 40 }, eff: { d: 2, all: 1.3 } },
    { id: 'c7', br: 'crew', name: 'Équipe soudée', desc: 'Toutes les machines ×2', cost: 1.5e5, pre: 'c6', req: { car: 40 }, eff: { all: 2 } },
    { id: 'c8', br: 'crew', name: 'Le monde vous regarde', desc: 'Toutes les machines ×3', cost: 1.5e6, pre: 'c7', req: { mar: 15 }, eff: { all: 3 } },
    { id: 'o1', br: 'opt', name: 'MIRS calibré', desc: 'Recharge du scan −30 %', cost: 20, eff: { cd: 0.7 } },
    { id: 'o2', br: 'opt', name: 'Réseau de diffraction', desc: 'Le scan mesure la richesse exacte ; filons +25 %', cost: 80, pre: 'o1', eff: { reveal: true, rich: 0.25 } },
    { id: 'o3', br: 'opt', name: 'Détecteur refroidi', desc: 'Portée du scan ×2', cost: 350, pre: 'o2', eff: { range: 2 } },
    { id: 'o4', br: 'opt', name: 'Balayage automatique', desc: 'MIRS scanne tout seul', cost: 1500, pre: 'o3', req: { pyr: 6 }, eff: { auto: true } },
    { id: 'o5', br: 'opt', name: 'Optique des drones', desc: 'Rovers et drones ×3', cost: 6000, pre: 'o4', req: { oli: 25 }, eff: { machSet: [[1, 3], 3] } },
    { id: 'o6', br: 'opt', name: 'Fente hyperspectrale', desc: 'Machines ×1,3 ; un filon actif de plus ; portée ×1,5', cost: 2.5e4, pre: 'o5', req: { phy: 30 }, eff: { extra: 2, range: 1.5, all: 1.3 } },
    { id: 'o7', br: 'opt', name: 'Interférométrie', desc: 'Toutes les machines ×2', cost: 1.2e5, pre: 'o6', req: { pyr: 40 }, eff: { all: 2 } },
    { id: 'o8', br: 'opt', name: 'Concentrateur de Fresnel', desc: 'Toutes les machines ×3', cost: 1.2e6, pre: 'o7', req: { mar: 15 }, eff: { all: 3 } },
  ];

  const CHAP = [
    { at: 0, name: 'Atterrissage' }, { at: 100, name: 'Premiers coups de pioche' }, { at: 1e4, name: 'Le camp de base' },
    { at: 1e6, name: 'Exploitation' }, { at: 1e8, name: 'Industrie lunaire' }, { at: 1e10, name: 'Phobos s’allège' },
    { at: 1e12, name: 'Le cœur de Phobos' }, { at: PHOBOS, name: 'Phobos ramené sur Terre' },
  ];

  const ACH = [
    ['a1', 'Premier seau', 'Extraire 10 t', s => s.M >= 10], ['a2', 'Bac à sable', 'Extraire 1 000 t', s => s.M >= 1e3],
    ['a3', 'Colline', 'Extraire 100 000 t', s => s.M >= 1e5], ['a4', 'Montagne', 'Extraire 10 Mt', s => s.M >= 1e7],
    ['a5', 'Massif', 'Extraire 1 Md t', s => s.M >= 1e9], ['a6', 'Continent', 'Extraire 100 Md t', s => s.M >= 1e11],
    ['a7', 'Ampoules', '100 coups de pioche', s => s.clicks >= 100], ['a8', 'Bras de fer', '1 000 coups de pioche', s => s.clicks >= 1000],
    ['a9', 'Œil infrarouge', '10 scans MIRS', s => s.scans >= 10], ['a10', 'Spectroscopiste', '50 scans MIRS', s => s.scans >= 50],
    ['a11', 'Filon épuisé', 'Épuiser 10 filons', s => s.veinsDone >= 10], ['a12', 'Prospecteur', 'Épuiser 50 filons', s => s.veinsDone >= 50],
    ['a13', 'Nuée', 'Premier essaim de drones', s => s.own[3] >= 1], ['a14', 'Lancement', 'Première catapulte', s => s.own[7] >= 1],
    ['a15', 'Plasma', 'Premier désagrégateur', s => s.own[9] >= 1], ['a16', 'Parc', '100 machines', s => s.own.reduce((a, b) => a + b, 0) >= 100],
    ['a17', 'Zone industrielle', '300 machines', s => s.own.reduce((a, b) => a + b, 0) >= 300],
    ['a18', 'Souvenir de Mars', 'Trouver du basalte martien', s => s.minTot.mar >= 1],
    ['a19', 'Collection', 'Trouver les 5 minéraux', s => MIN.every(m => s.minTot[m.id] >= 1)],
    ['a20', 'Curieux', '12 recherches', s => Object.keys(s.res).length >= 12], ['a21', 'Encyclopédiste', '24 recherches', s => Object.keys(s.res).length >= 24],
    ['a22', 'Ami des chats', 'Caresser Technochat 10 fois', s => (s.pets || 0) >= 10],
    ['a23', 'Œil de lynx', 'Trouver un filon caché en creusant vous-même', s => (s.manualFinds || 0) >= 1],
    ['a24', 'Flair félin', 'Ouvrir un filon repéré par Technochat', s => (s.catFinds || 0) >= 1],
    ['a25', 'Le gros lot', 'Ouvrir un filon de richesse ×7 ou plus', s => (s.bestRich || 0) >= 7],
    ['a26', 'Petit musée', 'Récolter 100 échantillons', s => sumMin(s) >= 100],
    ['a27', 'Lithothèque', 'Récolter 500 échantillons', s => sumMin(s) >= 500],
    ['a28', 'Morceaux de Mars', 'Récolter 10 basaltes martiens', s => s.minTot.mar >= 10],
    ['a29', 'Main-d’œuvre', 'Faire creuser vos deux équipiers', s => !!s.upg.w2],
    ['a30', 'Chat de compagnie', 'Caresser Technochat 50 fois', s => (s.pets || 0) >= 50],
    ['a31', 'Ronron industriel', 'Déclencher 10 fois le bonus de ronronnement', s => (s.purrs || 0) >= 10],
    ['a32', 'Pause café', 'Mettre la mission en pause', s => (s.pauses || 0) >= 1],
    ['a33', 'Spécialiste', 'Terminer la branche de recherche de votre personnage', s => RES.filter(r => r.br === CHARS[s.char].branch).every(r => s.res[r.id])],
    ['a34', 'Parc complet', 'Posséder au moins une machine de chaque type', s => s.own.every(n => n >= 1)],
    ['a35', 'Fan de foreuses', 'Posséder 100 foreuses portatives', s => s.own[0] >= 100],
    ['a36', 'À mi-chemin', 'Extraire la moitié de Phobos', s => s.M >= PHOBOS / 2],
    ['a37', 'Mission accomplie', 'Ramener tout Phobos sur Terre', s => s.end || s.M >= PHOBOS],
    ['a38', 'Mission éclair', 'Terminer la mission en moins de 1 h 30', s => (s.end || s.M >= PHOBOS) && s.t < 5400],
  ].map(([id, name, desc, f]) => ({ id, name, desc, f }));

  function sumMin(s) { return MIN.reduce((a, m) => a + (s.minTot[m.id] || 0), 0); }
  function rnd(s) { let t = (s.seed = (s.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  function newState(char, seed) {
    const z = () => Object.fromEntries(MIN.map(m => [m.id, 0]));
    return { v: 1, char, R: 0, M: 0, D: 0, t: 0, clicks: 0, scans: 0, veinsDone: 0, own: MACH.map(() => 0), upg: {}, res: {},
      min: z(), minTot: z(), veins: [], vid: 1, scanCD: 0, ach: {}, chapter: 0, end: false, seed: seed || (Date.now() % 1e9), ev: [], spawnT: 0 };
  }

  function apply(m, e) {
    if (e.click) m.click *= e.click; if (e.clickPct) m.clickPct += e.clickPct; if (e.all) m.all *= e.all; if (e.d) m.d *= e.d;
    if (e.rich) m.rich += e.rich; if (e.life) m.life *= e.life; if (e.cd) m.cd *= e.cd; if (e.range) m.range *= e.range;
    if (e.auto) m.auto = true; if (e.reveal) m.reveal = true; if (e.samples) m.samples *= e.samples; if (e.mars) m.mars *= e.mars;
    if (e.extra) m.extra += e.extra; if (e.achPct) m.achPct += e.achPct; if (e.workers) m.workers += e.workers; if (e.wrate) m.wrate *= e.wrate;
    if (e.machOne) m.mach[e.machOne[0]] *= e.machOne[1]; if (e.machSet) e.machSet[0].forEach(i => (m.mach[i] *= e.machSet[1]));
  }
  function mods(s) {
    const m = { click: 1, clickPct: 0, all: BAL.prodScale, mach: MACH.map(() => 1), d: 1, rich: 0, life: 1, cd: 1, range: 1, auto: false, reveal: false,
      samples: 1, mars: 1, extra: 0, achPct: 0, workers: 0, wrate: 1, upgDisc: 1, resDisc: { geo: 1, crew: 1, opt: 1 } };
    if (s.char === 'cassandre') { m.click *= 2; m.rich += 0.25; m.samples *= 2; m.resDisc.geo = 0.6; }
    if (s.char === 'robin') { m.d *= 1.25; m.all *= 1.05; m.life *= 1.25; m.resDisc.crew = 0.6; }
    if (s.char === 'karim') { m.cd *= 0.7; m.range *= 1.4; m.upgDisc = 0.8; m.resDisc.opt = 0.6; }
    for (const u of UPG) if (s.upg[u.id]) apply(m, u.eff);
    for (const r of RES) if (s.res[r.id]) apply(m, r.eff);
    return m;
  }
  let _m = null, _mk = '';
  function M(s) { const k = s.char + Object.keys(s.upg).length + '|' + Object.keys(s.res).length; if (k !== _mk) { _m = mods(s); _mk = k; } return _m; }

  const richOf = (v, m) => v.r * (1 + m.rich);
  function veinMult(s, m) { let b = 0; for (const v of s.veins) if (v.found) b += BAL.veinK * richOf(v, m); return 1 + b; }
  function achCount(s) { return Object.keys(s.ach).length; }
  function machRate(s, m, i) { return MACH[i].prod * m.mach[i] * m.all * (1 + m.achPct * achCount(s)); }
  function baseProd(s, m) { let p = 0; for (let i = 0; i < MACH.length; i++) p += s.own[i] * machRate(s, m, i); return p; }
  function prod(s, m) { m = m || M(s); return baseProd(s, m) * veinMult(s, m) * (s.purr > 0 ? 1.15 : 1); }
  function pet(s) { s.pets = (s.pets || 0) + 1; if ((s.purrCD || 0) > 0 || s.end) return false; s.purr = 25; s.purrCD = 60; s.purrs = (s.purrs || 0) + 1; return true; }
  function dRate(s, m) { m = m || M(s); return (BAL.dBase + BAL.dK * Math.pow(prod(s, m), BAL.dExp)) * m.d; }
  function clickBase(s, m) { m = m || M(s); return m.click + m.clickPct * prod(s, m); }

  function veinAt(s, x) { let best = null; for (const v of s.veins) if (Math.abs(v.x - x) < 0.045 && (!best || Math.abs(v.x - x) < Math.abs(best.x - x))) best = v; return best; }
  function activeVeins(s) { return s.veins.filter(v => v.found).length; }
  function veinCap(s) { return 3 + (M(s).extra ? 1 : 0); }
  function reveal(s, v, m) { v.found = true; v.life = v.max = BAL.veinLife * m.life; v.acc = 0; v.got = 0; s.bestRich = Math.max(s.bestRich || 0, richOf(v, m)); }
  function giveSample(s, v) { s.min[v.min]++; s.minTot[v.min]++; v.got = (v.got || 0) + 1; s.ev.push({ type: 'sample', v }); }

  function click(s, x, k = 1) {
    if (s.end) return { amt: 0 };
    const m = M(s); let amt = clickBase(s, m) * k, v = veinAt(s, x), found = false;
    if (v) { if (!v.found && activeVeins(s) < veinCap(s)) { reveal(s, v, m); found = true; if (k === 1) s.manualFinds = (s.manualFinds || 0) + 1; s.ev.push({ type: 'reveal', v, manual: true }); } amt *= richOf(v, m); if (v.found) v.acc = (v.acc || 0) + BAL.clickSample * m.samples * (k < 1 ? .5 : 1); }
    s.R += amt; s.M += amt; s.clicks++;
    return { amt, v, found };
  }

  function scanRange(s) { return Math.min(1, BAL.scanRange * M(s).range); }
  function scanMax(s) { return BAL.scanCD * M(s).cd; }
  function scan(s) {
    if (s.scanCD > 0 || s.end) return null;
    const m = M(s); s.scanCD = scanMax(s); s.scans++;
    const rg = scanRange(s), out = [];
    const cap = veinCap(s) - activeVeins(s);
    s.veins.filter(v => !v.found && v.x <= 0.06 + rg).sort((a, b) => a.x - b.x).slice(0, Math.max(0, cap)).forEach(v => { reveal(s, v, m); out.push(v); });
    const dg = 6 + 10 * dRate(s, m); s.D += dg;
    s.ev.push({ type: 'scan', found: out, d: dg });
    return out;
  }

  function pickMin(s, m) {
    const w = MIN.map(x => x.w * (x.id === 'mar' ? m.mars : 1)), tot = w.reduce((a, b) => a + b, 0);
    let r = rnd(s) * tot; for (let i = 0; i < MIN.length; i++) { r -= w[i]; if (r <= 0) return MIN[i].id; } return 'oli';
  }
  function spawn(s, m) {
    let x, tries = 0; do { x = 0.12 + rnd(s) * 0.84; tries++; } while (tries < 20 && s.veins.some(v => Math.abs(v.x - x) < 0.11));
    s.veins.push({ id: s.vid++, x, r: 1.5 + rnd(s) * 2.5, min: pickMin(s, m), found: false, life: 0, max: 0, hide: 50 + rnd(s) * 70, seed: (rnd(s) * 1e6) | 0 });
  }

  function cost(i, n) { return MACH[i].base * Math.pow(BAL.cost, n); }
  function costN(s, i, q) { let c = 0; for (let k = 0; k < q; k++) c += cost(i, s.own[i] + k); return c; }
  function maxBuy(s, i) { let q = 0, c = 0; while (q < 1000) { const n = cost(i, s.own[i] + q); if (c + n > s.R) break; c += n; q++; } return q; }
  function machVisible(s, i) { return i === 0 || s.own[i - 1] > 0 || s.M >= MACH[i].base * 0.4; }
  function buyMach(s, i, q = 1) { if (s.end) return false; const c = costN(s, i, q); if (q < 1 || c > s.R) return false; s.R -= c; s.own[i] += q; s.ev.push({ type: 'buy', i, q }); return true; }
  function upgCost(s, u) { return u.cost * M(s).upgDisc; }
  function upgAvail(s) { return UPG.filter(u => !s.upg[u.id] && u.vis(s)); }
  function buyUpg(s, id) { const u = UPG.find(x => x.id === id); if (s.end || !u || s.upg[id] || !u.vis(s)) return false; const c = upgCost(s, u); if (c > s.R) return false; s.R -= c; s.upg[id] = 1 + Math.round(s.t); s.ev.push({ type: 'upg', u }); return true; }
  function resCost(s, r) { return r.cost * BAL.resScale * M(s).resDisc[r.br]; }
  function resOpen(s, r) { return !s.res[r.id] && (!r.pre || s.res[r.pre]); }
  function resCan(s, r) { return resOpen(s, r) && s.D >= resCost(s, r) && Object.entries(r.req || {}).every(([k, n]) => s.min[k] >= n); }
  function buyRes(s, id) { const r = RES.find(x => x.id === id); if (s.end || !r || !resCan(s, r)) return false; s.D -= resCost(s, r); for (const [k, n] of Object.entries(r.req || {})) s.min[k] -= n; s.res[id] = 1; s.ev.push({ type: 'res', r }); return true; }

  function tick(s, dt) {
    if (s.end) return;
    const m = M(s); s.t += dt;
    const p = prod(s, m), g = p * dt; s.R += g; s.M += g; s.D += dRate(s, m) * dt;
    if (s.purr > 0) s.purr = Math.max(0, s.purr - dt); if (s.purrCD > 0) s.purrCD = Math.max(0, s.purrCD - dt);
    if (s.scanCD > 0) s.scanCD = Math.max(0, s.scanCD - dt);
    if (m.auto && s.scanCD <= 0) scan(s);
    if (m.workers) {
      s.wacc = (s.wacc || 0) + dt * 2 * m.wrate * m.workers;
      while (s.wacc >= 1) {
        s.wacc -= 1; const fv = s.veins.filter(v => v.found);
        const x = fv.length && rnd(s) < .85 ? Math.min(.97, Math.max(.1, fv[(rnd(s) * fv.length) | 0].x + (rnd(s) - .5) * .05)) : .12 + rnd(s) * .84;
        const r = click(s, x, BAL.workerK); s.ev.push({ type: 'wdig', x, amt: r.amt, rich: !!r.v, found: r.found, v: r.v });
      }
    }
    for (let k = s.veins.length - 1; k >= 0; k--) {
      const v = s.veins[k];
      if (v.found) {
        v.life -= dt; v.acc = (v.acc || 0) + dt * BAL.veinSamples * m.samples / BAL.veinLife;
        while (v.acc >= 1) { v.acc -= 1; giveSample(s, v); }
        if (v.life <= 0) {
          if (v.acc >= .5 || !v.got) giveSample(s, v); s.veinsDone++; const n = v.got;
          const dg = 10 + 15 * dRate(s, m); s.D += dg; s.veins.splice(k, 1); s.ev.push({ type: 'done', v, n, d: dg });
        }
      } else if ((v.hide -= dt) <= 0) s.veins.splice(k, 1);
    }
    const hidden = s.veins.filter(v => !v.found).length;
    if (hidden < BAL.hidden + m.extra) { s.spawnT -= dt; if (s.spawnT <= 0) { spawn(s, m); s.spawnT = 8; } }
    for (const a of ACH) if (!s.ach[a.id] && a.f(s)) { s.ach[a.id] = 1; s.ev.push({ type: 'ach', a }); }
    while (s.chapter < CHAP.length - 1 && s.M >= CHAP[s.chapter + 1].at) { s.chapter++; (s.chapT = s.chapT || {})[s.chapter] = Math.round(s.t); s.ev.push({ type: 'chapter', c: s.chapter }); }
    if (s.M >= PHOBOS) { s.M = PHOBOS; s.end = true; for (const a of ACH) if (!s.ach[a.id] && a.f(s)) { s.ach[a.id] = 1; s.ev.push({ type: 'ach', a }); } s.ev.push({ type: 'end' }); }
  }

  return { PHOBOS, BAL, CHARS, MACH, MIN, UPG, RES, BR, CHAP, ACH, newState, mods, M, prod, baseProd, dRate, clickBase, machRate, veinMult, richOf,
    click, scan, scanRange, scanMax, tick, cost, costN, maxBuy, machVisible, buyMach, upgCost, upgAvail, buyUpg, resCost, resOpen, resCan, buyRes, achCount, rnd, activeVeins, veinCap, pet, sumMin };
})();
if (typeof module !== 'undefined') module.exports = Core;
