{
const C = Core, W = 256, H = 144, $ = id => document.getElementById(id);
const P = { l0: '#f3e6ea', l1: '#e9dcef', l2: '#d7c4df', l3: '#c4b2da', l4: '#a993c2', l5: '#9480b4', l6: '#7d6aa0', ink: '#4a3f6b', deep: '#2e2950', tun: '#3b3466',
  m1: '#f6b8a6', m2: '#f2a593', m3: '#e98d7c', m4: '#d9776a', bl: '#7c8fe0', bl2: '#a9b6f0', wh: '#fff8f6', gold: '#f6d79c', gold2: '#e8c27f', pink: '#f6c6c9' };
const SM = { o: '#4a3f6b', k: '#f3c9a8', b: '#7a4a33', d: '#3b2a24', w: '#fff8f6', l: '#c4b2da', g: '#2e2950', r: '#e98d7c' };
const SPR = {
  cassandre: ["..ooooo..", ".obbbbbo.", "obbbbbbbo", "obkbkbkbo", "obkokokbo", "obkkkkkbo", "obbkkkbbo", "obbwwwbbo", ".bwwlwwb.", ".wwlllww.", "..ww.ww..", "..ll.ll.."],
  robin: ["..ooooo..", ".okkkkko.", "okkkkkkko", "okokkkoko", "okkkkkkko", "okkrrrkko", ".okkdkko.", "..okdko..", ".wwwwwww.", "wwwlllwww", "wwwwlwwww", "wwwwwwwww", ".www.www.", ".ww...ww.", ".ll...ll."],
  karim: ["..ddddd..", ".ddddddd.", "dkkkkkkkd", "dgggkgggd", "dgogkgogd", "dkggkggkd", "odkkkkkdo", ".oddddddo", ".wwrrrww.", "wwwwwwwww", ".wwlllww.", ".ww...ww.", ".ll...ll."],
};
const HELM = { cassandre: 3, robin: 4, karim: 4 };
const MINC = Object.fromEntries(C.MIN.map(m => [m.id, m]));
const MRAMP = { oli: ['#2f4a33', '#5f9a5a', '#8cc47c', '#b9e3a8', '#effbe6'], pyr: ['#4a3a24', '#8a6a3a', '#c79a55', '#e8c27f', '#fff1cf'], phy: ['#2e3470', '#5563b8', '#7c8fe0', '#a9b6f0', '#e6ebff'],
  car: ['#c4b2da', '#352f5c', '#4f4580', '#7a6fae', '#f3ecff'], mar: ['#5a2418', '#a94a33', '#d9776a', '#f2a593', '#ffe0d6'] };
const inPoly = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
const MSHAPE = {
  oli: (x, y) => { const G = [[3.6, 7.6, 2.7], [8, 7.2, 2.6], [5.8, 3.8, 2.5]]; let s = -1; for (const [a, b, r] of G) { const dx = (x - a) / r, dy = (y - b) / r; if (dx * dx + dy * dy < 1) { const l = -(dx + dy) * .7 + .15; s = l > .75 ? 4 : l > .3 ? 3 : l > -.3 ? 2 : 1; } } return s; },
  pyr: (x, y) => { const T = [[2, 3.5], [5.5, 1.5], [10, 3.5], [6.5, 5.2]], F = [[2, 3.5], [6.5, 5.2], [6.5, 11], [2, 9.4]], Sd = [[6.5, 5.2], [10, 3.5], [10, 9.4], [6.5, 11]]; if (inPoly(x, y, T)) return x < 5 ? 4 : 3; if (inPoly(x, y, F)) return x < 3 ? 3 : 2; if (inPoly(x, y, Sd)) return 1; return -1; },
  phy: (x, y) => { const T = [[1, 4], [7.5, 2], [11, 3.5], [4.5, 5.6]], F = [[1, 4], [4.5, 5.6], [4.5, 11], [1, 9.4]], Sd = [[4.5, 5.6], [11, 3.5], [11, 9], [4.5, 11]]; if (inPoly(x, y, T)) return 4; const lay = Math.floor(y - (inPoly(x, y, Sd) ? (x - 4.5) * -.32 : 0)) % 2; if (inPoly(x, y, F)) return lay ? 3 : 2; if (inPoly(x, y, Sd)) return lay ? 2 : 1; return -1; },
  car: (x, y) => { const Pp = [[1.5, 6.5], [3.5, 2.5], [7.5, 1.5], [10.5, 4], [11, 8], [7.5, 11], [3.5, 10.5]]; if (!inPoly(x, y, Pp)) return -1; const fx = Math.floor(x), fy = Math.floor(y); if ((fx === 4 && fy === 4) || (fx === 8 && fy === 7) || (fx === 7 && fy === 3)) return 4; const l = 11 - (x + y) * .6; return l > 3 ? 3 : l > .8 ? 2 : 1; },
  mar: (x, y) => { const Pp = [[1, 8.5], [3, 3], [7.5, 1.5], [11, 5.5], [9, 11], [4, 11]]; if (!inPoly(x, y, Pp)) return -1; if ((x === 5 && y === 5) || (x === 8 && y === 7) || (x === 4 && y === 8) || (x === 7 && y === 4)) return 0; const l = 10 - (x + y) * .55; return l > 4 ? 4 : l > 2.2 ? 3 : l > .4 ? 2 : 1; },
};
const MIMG = {};
function minImg(id) {
  if (MIMG[id]) return MIMG[id];
  const N = 12, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), f = MSHAPE[id], R = MRAMP[id];
  const sh = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? -1 : f(x + .5, y + .5) >= 0 ? f(x + .5, y + .5) : -1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = sh(x, y); if (v < 0) continue; const e = sh(x + 1, y) < 0 || sh(x - 1, y) < 0 || sh(x, y + 1) < 0 || sh(x, y - 1) < 0; g.fillStyle = R[e ? 0 : v]; g.fillRect(x, y, 1, 1); }
  return (MIMG[id] = c.toDataURL());
}
const mimg = (id, cls = '') => `<img src="${minImg(id)}" alt="" class="${cls}">`;
let ACHIMG = null;
function achImg() {
  if (ACHIMG) return ACHIMG; const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d');
  const p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  for (let y = 0; y < 5; y++) { p(3 + (y > 2 ? 1 : 0), y, '#7c8fe0'); p(8 - (y > 2 ? 1 : 0), y, '#e98d7c'); }
  for (let y = 4; y < 12; y++) for (let x = 2; x < 10; x++) { const d = Math.hypot(x - 5.5, y - 7.6); if (d < 3.9) p(x, y, d > 3 ? '#a8823f' : (x + y < 11 ? '#fff1cf' : x + y < 14 ? '#f6d79c' : '#e8c27f')); }
  p(5, 7, '#a8823f'); p(6, 7, '#a8823f'); p(5, 8, '#fff8f6');
  return (ACHIMG = c.toDataURL());
}
const SHORT = { oli: 'Olivine', pyr: 'Pyroxène', phy: 'Phyllo.', car: 'Organique', mar: 'Basalte' };
const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const th = (x, y) => (BY[y & 3][x & 3] + .5) / 16;
const pick = (ramp, v, x, y) => { let i = Math.floor(v) + ((v - Math.floor(v)) > th(x, y) ? 1 : 0); return ramp[Math.max(0, Math.min(ramp.length - 1, i))]; };
const RGB = {}; const rgb = h => RGB[h] || (RGB[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));

/* ---------- formats ---------- */
const nf = (x, d) => x.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
function fmtU(x, units) {
  if (!isFinite(x)) return '∞';
  if (x < 1000) return nf(x, x < 10 ? 1 : 0) + (units[0] ? ' ' + units[0] : '');
  let k = 0; while (x >= 1000 && k < units.length - 1) { x /= 1000; k++; }
  return nf(x, x < 10 ? 2 : x < 100 ? 1 : 0) + ' ' + units[k];
}
const fT = x => fmtU(x, ['t', 'kt', 'Mt', 'Gt', 'Tt', 'Pt']);
const fN = x => x > 0 && x < 1 ? nf(x, 2) : fmtU(x, ['', 'k', 'M', 'G', 'T', 'P']).trim();
const fShort = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' h ' + String(m).padStart(2, '0') : m + ' min'; };
const fTime = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' h ' + String(m).padStart(2, '0') : m + ' min ' + String(s % 60).padStart(2, '0'); };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- audio ---------- */
const AU = { ctx: null, on: true, mus: false, g: null, pad: null };
function au() { if (!AU.ctx) { try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.g = AU.ctx.createGain(); AU.g.gain.value = .5; AU.g.connect(AU.ctx.destination); } catch (e) { AU.ctx = null; } } if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {}); return AU.ctx; }
function tone(f, dur, type = 'sine', vol = .1, delay = 0, slide = 0) {
  const c = au(); if (!c || !AU.on) return; const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(AU.g); o.start(t0); o.stop(t0 + dur + .05);
}
let NB = null;
function noise(dur, vol, f) {
  const c = au(); if (!c || !AU.on) return;
  if (!NB) { NB = c.createBuffer(1, c.sampleRate * .5, c.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime;
  s.buffer = NB; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  s.connect(b); b.connect(g); g.connect(AU.g); s.start(t0); s.stop(t0 + dur);
}
const PEN = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7];
const sfx = {
  dig(rich) { noise(.14, .16, 500 + Math.random() * 500); tone(80 + Math.random() * 40, .16, 'sine', .14); if (rich) tone(PEN[(Math.random() * 7) | 0] * 2, .25, 'triangle', .035, .02); },
  buy() { const k = (Math.random() * 4) | 0; tone(PEN[k], .14, 'triangle', .07); tone(PEN[k + 2], .22, 'triangle', .05, .07); },
  scan() { tone(260, 1.3, 'sine', .06, 0, 1300); tone(390, 1.3, 'sine', .03, .12, 1900); },
  bell() { tone(1318.5, .9, 'sine', .06); tone(1975.5, .7, 'sine', .03, .03); },
  res() { [0, 2, 4, 6].forEach((k, i) => tone(PEN[k], .4, 'triangle', .06, i * .08)); },
  ach() { [4, 5, 6].forEach((k, i) => tone(PEN[k], .5, 'sine', .05, i * .1)); },
  meow() { tone(700, .16, 'triangle', .05, 0, 980); tone(980, .3, 'triangle', .04, .14, 600); },
  purr() { for (let i = 0; i < 12; i++) setTimeout(() => noise(.08, .06, 130), i * 110); },
  chap() { [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, 2.6, 'sine', .045, i * .05)); },
};
const CH = [[110, 164.8, 220, 277.2], [98, 146.8, 196, 246.9], [87.3, 130.8, 174.6, 220], [103.8, 155.6, 207.7, 261.6]];
function music(on) {
  const c = au(); if (!c) return;
  if (on && !AU.pad) {
    const g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.11, c.currentTime + 2.5);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = .5;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .08; lg.gain.value = 500; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    const os = CH[0].map((f, i) => { const o = c.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f * 2; o.detune.value = (i - 1.5) * 5; o.connect(lp); o.start(); return o; });
    lp.connect(g); g.connect(AU.g);
    // petite mélodie de carillons, douce et espacée
    const dl = c.createDelay(); dl.delayTime.value = .42; const fb = c.createGain(); fb.gain.value = .35; dl.connect(fb); fb.connect(dl);
    const mg = c.createGain(); mg.gain.value = 1; mg.connect(AU.g); mg.connect(dl); dl.connect(AU.g);
    let k = 0, step = 0;
    const bell = (f, t0, v) => { const o = c.createOscillator(), e = c.createGain(); o.type = 'triangle'; o.frequency.value = f; e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(v, t0 + .02); e.gain.exponentialRampToValueAtTime(.0001, t0 + 2.2); o.connect(e); e.connect(mg); o.start(t0); o.stop(t0 + 2.3); };
    const iv = setInterval(() => {
      step++;
      if (step % 12 === 0) { k = (k + 1) % CH.length; os.forEach((o, i) => o.frequency.setTargetAtTime(CH[k][i] * 2, c.currentTime, 2)); }
      if (Math.random() < .55) { const ch = CH[k], f = ch[(Math.random() * ch.length) | 0] * (Math.random() < .5 ? 4 : 8); bell(f, c.currentTime + Math.random() * .3, .045); }
    }, 950);
    AU.pad = { g, os, lfo, iv, mg };
  } else if (!on && AU.pad) {
    const p = AU.pad; AU.pad = null; clearInterval(p.iv); p.g.gain.setTargetAtTime(0, c.currentTime, .4); p.mg.gain.setTargetAtTime(0, c.currentTime, .4);
    setTimeout(() => { p.os.forEach(o => o.stop()); p.lfo.stop(); }, 2500);
  }
}

/* ---------- état ---------- */
const KEY = 'mmx2-phobos-v1';
let S = null, sel = null, tab = 'mach', qty = 1, lastHint = 0, endT = -1, outBaseY = 100;
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function fetchS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function save() { if (!S) return; const o = Object.assign({}, S, { ev: [], savedAt: Date.now() }); store(KEY, JSON.stringify(o)); }
function loadSave() { try { const o = JSON.parse(fetchS(KEY)); if (o && o.v === 1 && C.CHARS[o.char]) return o; } catch (e) {} return null; }
try { const p = JSON.parse(fetchS('mmx2-prefs') || '{}'); if (p.snd === false) AU.on = false; if (p.mus) AU.mus = true; } catch (e) {}
const savePrefs = () => store('mmx2-prefs', JSON.stringify({ snd: AU.on, mus: AU.mus }));

/* ---------- textes ---------- */
const JOUR = {
  cassandre: ['Contact ! Le sol crisse sous mes bottes. Allez, au boulot.', '100 tonnes. Le régolithe est fin comme de la farine, il flotte partout dans cette gravité de rien du tout.',
    'Le camp prend forme. J’ai planté mon drapeau près du cratère, personne n’a protesté.', 'Les strates sont magnifiques. Phobos a une histoire, et je compte la lire jusqu’à la dernière page.',
    'Robin dit qu’on fait plus de bruit qu’une carrière. Tant mieux : c’est une carrière.', 'L’horizon se courbe à vue d’œil. On sent Phobos qui maigrit.',
    'On touche le cœur. Roche dense, sombre, très ancienne. Je n’ai jamais rien vu d’aussi beau.', 'Il ne reste rien. Juste Mars, immense, et nous trois. Mission accomplie.'],
  robin: ['Bonjour Phobos ! Un petit pas pour moi, un grand pas pour mon fil d’actualité… euh, pour la science.', 'Nos 100 premières tonnes ! J’ai envoyé une photo à la Terre, ils adorent.',
    'Le camp de base est cosy. J’ai baptisé la première foreuse « Germaine ».', 'Briefing du matin : café, données, fous rires. L’équipe tourne comme une horloge.',
    'Cent millions de tonnes. Il va me falloir un plus grand tableau pour les graphiques.', 'Phobos perd du poids plus vite que moi après les fêtes.',
    'Le cœur de Phobos ! J’ai les larmes aux yeux. Ou alors c’est la poussière.', 'Phobos est sur Terre. On rentre ? J’ai préparé un petit discours de trois heures.'],
  karim: ['Atterrissage nominal. MIRS a survécu au voyage, mon nœud papillon aussi.', '100 tonnes. Les spectres sont propres, la bande à 2,7 µm promet.',
    'Camp de base installé. J’ai aligné les panneaux solaires au dixième de degré près.', 'Exploitation lancée. Chaque scan affine ma carte infrarouge de la surface.',
    'Cent millions de tonnes. Le détecteur refroidi ronronne, le rapport signal sur bruit est superbe.', 'La courbure de l’horizon augmente. Je recalcule la mise au point à chaque lever de Mars.',
    'Le cœur de Phobos renvoie l’infrarouge comme aucun échantillon connu. Fascinant.', 'Mission terminée. Plus rien dans le champ de MIRS, à part Mars.'],
};
function log(txt, kind = 'e') { S.log = S.log || []; S.log.unshift({ t: S.t, txt, kind }); if (S.log.length > 120) S.log.length = 120; if (kind === 'j' || kind === 's') markTab('log'); }
function toast(txt, col) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = txt; if (col) el.style.setProperty('--c', col);
  const box = $('toasts'); box.prepend(el); while (box.children.length > (innerWidth < 600 ? 2 : 3)) box.lastChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 600); }, 3600);
}
const seen = { upg: new Set(), res: new Set(), mach: 0 };
function notifyCheck() {
  for (const u of C.upgAvail(S)) if (!seen.upg.has(u.id) && C.upgCost(S, u) <= S.R) { seen.upg.add(u.id); markTab('upg'); }
  for (const r of C.RES) if (!seen.res.has(r.id) && !S.res[r.id] && C.resCan(S, r)) { seen.res.add(r.id); markTab('res'); }
  const nv = C.MACH.filter((_, i) => C.machVisible(S, i)).length; if (nv > seen.mach) { if (seen.mach) markTab('mach'); seen.mach = nv; }
}
function markTab(t) { if (t !== tab) { const b = document.querySelector(`[data-tab="${t}"]`); if (b) b.classList.add('new'); } }

/* ---------- rendu ---------- */
const cv = $('cv'), cx = cv.getContext('2d'); let X = cx;
const bg = document.createElement('canvas'); bg.width = W; bg.height = H; const bgx = bg.getContext('2d');
const hyA = new Float32Array(W); let bgKey = '';
const hy = x => hyA[Math.max(0, Math.min(W - 1, Math.round(x)))];
const px = (x, y, c) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), 1, 1); };
const rc = (x, y, w, h, c) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), w, h); };
function ln(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, e = dx + dy; for (let n = 0; n < 600; n++) { px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
const prog = () => Math.max(0, Math.min(1, Math.log10(Math.max(1, S ? S.M : 1)) / Math.log10(C.PHOBOS)));
const LX = 8; // atterrisseur
const EX = 46, EY = 28; // la Terre (la Lune 2 px plus loin)

function renderBG(p, drop, core) {
  const img = bgx.createImageData(W, H), d = img.data;
  const put = (x, y, h) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const c = rgb(h), i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
  const sky = ['#2e2950', '#352f5c', '#40386a', '#57497c', '#7a5f8c'];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, pick(sky, y / 118 * 4, x, y));
  let sd = 7; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 110; i++) { const x = (r() * W) | 0, y = (r() * 96) | 0, c = [P.wh, P.pink, P.bl2, '#8f86c9'][i % 4]; put(x, y, c); if (i % 13 === 0) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); } }
  for (let y = EY - 9; y <= EY + 8; y++) for (let x = EX - 14; x <= EX + 12; x++) put(x, y, pick(sky, y / 118 * 4, x, y));
  for (let y = EY - 3; y <= EY + 3; y++) for (let x = EX - 3; x <= EX + 3; x++) { const q = (x - EX) ** 2 + (y - EY) ** 2; if (q <= 9) put(x, y, q < 3 && x < EX ? P.wh : (x + y) % 3 ? P.bl : '#a6d49a'); }
  put(EX + 6, EY - 5, '#e6e1ee'); put(EX + 7, EY - 5, '#cfc8de'); put(EX + 6, EY - 4, '#cfc8de'); put(EX + 7, EY - 4, '#a99fc4');
  const mR = 70, mx = 202, my = 106;
  for (let y = my - mR; y <= my + mR; y++) for (let x = mx - mR; x <= mx + mR; x++) {
    const nx = (x - mx) / mR, ny = (y - my) / mR, q = nx * nx + ny * ny; if (q >= 1) continue; const z = Math.sqrt(1 - q);
    let v = (nx * -.5 + ny * -.45 + z * .75 + .35) / 1.35 * 3; if (Math.sin(ny * 11 + Math.sin(nx * 5) * 1.4) > .55) v -= .9;
    if (Math.abs(ny + .15 - nx * .2) < .04 && nx < .3) v -= 1.2;
    const cap = (nx / .32) ** 2 + ((ny + 1.02) / .17) ** 2; put(x, y, cap < 1 && (cap < .7 || th(x, y) < .5) ? (cap < .4 ? P.wh : P.l0) : pick([P.m4, P.m3, P.m2, P.m1], v, x, y));
  }
  const base = 100 + p * 12 + drop, curv = 3 + p * p * 46;
  const GR = core ? [P.deep, P.deep, P.tun, P.l6, P.l5, P.l4] : [P.deep, P.tun, P.l6, P.l5, P.l4, P.l3];
  for (let x = 0; x < W; x++) {
    const h = base + curv * ((x - 128) / 128) ** 2 + Math.sin(x * .13) * 1.2 + Math.sin(x * .041 + 2) * 2; hyA[x] = h; const hh = Math.round(h);
    for (let y = Math.max(0, hh); y < H; y++) { const k = y - hh; if (k === 0) { put(x, y, x > 120 ? P.m1 : P.l3); continue; } put(x, y, pick(GR, 2.2 - k * .045 + (x / W) * 1.6 + Math.sin(x * .7 + y * .9) * .3, x, y)); }
  }
  const cyC = Math.round(hy(48) + 26);
  for (let y = cyC - 5; y <= cyC + 5; y++) for (let x = 24; x <= 72; x++) { const nx = (x - 48) / 24, ny = (y - cyC) / 5, q = nx * nx + ny * ny; if (q < 1 && y > hy(x) + 2) put(x, y, q > .7 ? (nx > 0 && ny < 0 ? P.m2 : P.l5) : P.tun); }
  [[.33, 3, 2], [.55, 5, 2], [.74, 4, 2], [.93, 6, 3], [.2, 3, 1], [.62, 2, 1]].forEach(([fx, rx, ry]) => {
    const cxx = Math.round(fx * W), cyy = Math.round(hy(cxx)) - 1;
    for (let y = cyy - ry; y <= cyy + ry; y++) for (let x = cxx - rx; x <= cxx + rx; x++) { const q = ((x - cxx) / rx) ** 2 + ((y - cyy) / ry) ** 2; if (q < 1) put(x, y, x > cxx ? (y < cyy ? P.m1 : P.m2) : P.l6); }
  });
  if (core) { let s2 = 3; const r2 = () => (s2 = (s2 * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 70; i++) { const x = (r2() * W) | 0, y = Math.round(hy(x)) + 4 + ((r2() * 30) | 0); put(x, y, [P.bl2, P.pink, P.wh, P.bl][i % 4]); if (i % 3 === 0) put(x + 1, y, P.bl); } }
  const gx = LX + 10, gy = Math.round(hy(gx));
  for (let y = gy - 4; y < H; y++) for (let x = 0; x < 50; x++) { const dd = Math.hypot(x - gx, (y - gy) * 1.4); if (y >= hy(x) + 1 && dd < 22 && th(x, y) < (1 - dd / 22) * .55) put(x, y, P.l2); }
  bgx.putImageData(img, 0, 0);
}

function spr(x, y, rows, flip, helm) {
  const w = rows[0].length;
  rows.forEach((row, j) => { for (let i = 0; i < w; i++) { const c = SM[row[i]]; if (c) px(x + (flip ? w - 1 - i : i), y + j, c); } });
  if (helm) { const cxh = x + 4, cyh = y + helm; for (let yy = cyh - 7; yy <= cyh + 3; yy++) for (let xx = cxh - 7; xx <= cxh + 7; xx++) { const dd = Math.hypot(xx - cxh, yy - cyh); if (dd > 5.6 && dd < 6.5) px(xx, yy, '#e6ecff'); } px(cxh + (flip ? 4 : -4), cyh - 3, P.wh); }
}
/* pioche tenue en main : manche en bois + fer courbé à deux pointes */
function pickaxe(hx, hy0, dir, up) {
  const a = up ? -1.15 : .4, ux = Math.cos(a) * dir, uy = Math.sin(a), L = 7, ex = hx + ux * L, ey = hy0 + uy * L;
  ln(hx, hy0, Math.round(ex), Math.round(ey), '#9a6b45'); px(hx, hy0, SM.k);
  const qx = -uy, qy = ux;
  const pts = []; for (let k = -3; k <= 3; k++) { const m = Math.abs(k), back = m === 3 ? -1.2 : m === 2 ? -.5 : 0; pts.push([ex + qx * k + ux * back, ey + qy * k + uy * back, m]); }
  for (const [x, y] of pts) px(x, y + 1, P.ink);
  for (const [x, y, m] of pts) px(x, y, m === 3 ? P.wh : m === 0 ? '#6f6890' : '#dcd8ea');
}
function lander(x, y, t, scanning) {
  ln(x + 6, y + 14, x + 2, y + 18, P.ink); ln(x + 15, y + 14, x + 19, y + 18, P.ink); rc(x + 1, y + 19, 3, 1, P.ink); rc(x + 18, y + 19, 3, 1, P.ink);
  for (const qx of [x - 7, x + 18]) { rc(qx, y + 7, 10, 5, P.ink); rc(qx + 1, y + 8, 8, 3, P.bl); rc(qx + 3, y + 8, 1, 3, P.bl2); rc(qx + 6, y + 8, 1, 3, P.bl2); }
  rc(x + 3, y + 5, 15, 10, P.ink); rc(x + 4, y + 6, 13, 8, P.gold); rc(x + 4, y + 6, 13, 2, P.wh); rc(x + 4, y + 12, 13, 2, P.gold2); rc(x + 6, y + 9, 3, 2, P.bl); rc(x + 12, y + 9, 3, 1, P.m3);
  rc(x + 6, y + 1, 9, 1, P.ink); rc(x + 7, y + 2, 7, 2, P.wh); px(x + 10, y, P.ink); px(x + 10, y + 4, P.ink);
  rc(x + 15, y + 2, 4, 3, P.ink); px(x + 18, y + 3, scanning ? (Math.floor(t * 8) % 2 ? P.wh : P.bl2) : P.bl);
  px(x + 3, y + 14, Math.floor(t * 1.2) % 2 ? P.gold : P.m3);
}
/* machines : x, y = sol */
const MD = [
  (x, g, t, k) => { ln(x - 3, g, x, g - 7, P.ink); ln(x + 3, g, x, g - 7, P.ink); rc(x - 1, g - 10, 3, 3, P.gold); px(x, g - 11, P.ink); rc(x, g - 7, 1, 6, P.wh); if (Math.floor(t * 6 + k) % 2) px(x + 1, g - 1, P.wh); },
  (x, g, t, k, dir) => { rc(x - 5, g - 6, 10, 4, P.ink); rc(x - 4, g - 6, 8, 3, P.l1); rc(x - 4, g - 7, 7, 1, P.wh); for (const wx of [-4, 0, 3]) rc(x + wx, g - 2, 2, 2, P.deep); px(x - 3 * dir, g - 9, P.ink); px(x - 3 * dir, g - 10, Math.floor(t * 2 + k) % 2 ? P.m2 : P.bl2); ln(x + 5 * dir, g - 4, x + 8 * dir, g - 1, P.m3); px(x + 8 * dir, g - 1, P.gold); },
  (x, g, t, k) => { ln(x - 4, g, x - 1, g - 15, P.ink); ln(x + 4, g, x + 1, g - 15, P.ink); rc(x - 2, g - 9, 5, 1, P.ink); rc(x - 2, g - 16, 5, 1, P.l3); const pp = (t * 3 + k * .3) % 1 < .5 ? 0 : 4; rc(x - 1, g - 14 + pp, 3, 3, P.m3); rc(x, g - 11 + pp, 1, 11 - pp, P.wh); px(x, g - 17, Math.floor(t * 2 + k) % 2 ? P.gold : P.ink); if (pp) { px(x - 2, g - 1, P.l2); px(x + 2, g - 2, P.wh); } },
  (x, g, t, k) => { const dx = Math.sin(t * .5 + k * 1.9) * 26, dy = Math.cos(t * .7 + k * 2.3) * 6; const xx = x + dx, yy = 46 + (k % 4) * 6 + dy; rc(xx - 1, yy, 3, 1, P.l0); px(xx, yy - 1, P.ink); px(xx - 2, yy - 1, P.l3); px(xx + 2, yy - 1, P.l3); px(xx, yy + 1, Math.floor(t * 4 + k) % 2 ? P.m2 : P.bl2); if (k % 2) px(xx, yy + 2, P.l5); },
  (x, g, t, k) => { const cy = g - 11; ln(x - 7, g, x, cy, P.ink); ln(x + 7, g, x, cy, P.ink); for (let a = 0; a < 6.28; a += .2) px(x + Math.cos(a) * 9, cy + Math.sin(a) * 9, P.l4); for (let i = 0; i < 6; i++) { const a = t * .6 + k + i * 1.047; rc(x + Math.cos(a) * 9 - 1, cy + Math.sin(a) * 9 - 1, 3, 3, P.gold); px(x + Math.cos(a) * 9, cy + Math.sin(a) * 9 - 1, P.wh); } rc(x - 2, cy - 1, 4, 3, P.m3); rc(x - 24, g - 3, 22, 1, P.l4); for (let i = 0; i < 4; i++) px(x - 24 + ((t * 8 + i * 6) % 22), g - 4, P.l2); },
  (x, g, t, k) => { rc(x - 10, g - 3, 6, 3, P.l5); rc(x - 8, g - 4, 3, 1, P.l4); rc(x - 6, g - 6, 13, 7, P.ink); rc(x - 5, g - 5, 11, 5, P.l2); rc(x - 2, g - 5, 2, 5, P.m3); rc(x + 3, g - 5, 1, 5, P.m3); for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.57; px(x + 8 + Math.cos(a) * 2, g - 3 + Math.sin(a) * 3, i % 2 ? P.wh : P.gold); } },
  (x, g, t, k) => { for (let y = g - 8; y <= g; y++) for (let xx = x - 8; xx <= x + 8; xx++) { const q = ((xx - x) / 8) ** 2 + ((y - g) / 8) ** 2; if (q < 1) px(xx, y, q > .82 ? P.ink : (xx < x - 2 && y < g - 4 ? P.l0 : P.l2)); } const gl = .5 + .5 * Math.sin(t * 2 + k); rc(x - 2, g - 4, 4, 3, gl > .5 ? P.m2 : P.m3); rc(x + 4, g - 12, 2, 5, P.ink); for (let i = 0; i < 3; i++) { const sY = (t * 5 + i * 4 + k * 2) % 12; px(x + 5 + Math.sin(sY) * 1, g - 13 - sY, i % 2 ? P.l1 : P.l3); } },
  null,
  (x, g, t, k) => { rc(x - 2, g - 12, 4, 12, P.ink); rc(x - 1, g - 11, 2, 10, P.l3); rc(x - 3, g - 15, 6, 3, P.bl); px(x - 2, g - 15, P.bl2); const on = Math.sin(t * 3 + k * 2) > -.4; if (on) { const tx = x + 12 + Math.sin(t * .8 + k) * 3, ty = hy(tx) + 1; ln(x + 2, g - 13, tx, ty, Math.floor(t * 10) % 2 ? P.m1 : P.wh); px(tx, ty - 1, P.wh); px(tx + 1, ty - 2, P.m1); px(tx - 1, ty - 1, P.gold); } },
  (x, g, t, k) => { rc(x - 1, g - 30, 3, 30, P.ink); for (let y = g - 29; y < g; y += 3) px(x, y, P.l2); rc(x - 3, g - 32, 7, 2, P.l3); for (let i = 0; i < 10; i++) { const a = t * 1.6 + i * .628; px(x + Math.cos(a) * 9, g - 26 + Math.sin(a) * 3, [P.m1, P.bl2, P.wh, P.pink][i % 4]); } for (let i = 0; i < 6; i++) { const a = -t * 2 + i; px(x + Math.cos(a) * (3 + i), g - 1 + Math.sin(a) * 1.5, P.m1); } },
];
const SLOTS = [[50, 64, 78, 92, 106, 116], [[42, 120], [60, 168], [96, 210]], [136, 154, 172], [70, 110, 150, 190, 230, 90, 130, 170, 210, 120], [190, 216], [160, 240], [124, 247], [], [180, 230], [146]];
const CAPS = [6, 3, 3, 10, 2, 2, 2, 1, 2, 1];
const RAIL = { x: 96, len: 30 };
function railGeo() { const g = hy(RAIL.x), dx = EX - RAIL.x, dy = EY - g, L = Math.hypot(dx, dy); return { x0: RAIL.x, y0: g, ux: dx / L, uy: dy / L }; }
function drawRail(t) { const r = railGeo(); const x1 = r.x0 + r.ux * RAIL.len, y1 = r.y0 + r.uy * RAIL.len; ln(r.x0, r.y0, x1, y1, P.ink); ln(r.x0 + 2, r.y0, x1 + 2, y1, P.l3); for (let i = 3; i < RAIL.len; i += 4) { px(r.x0 + r.ux * i + 1, r.y0 + r.uy * i, Math.floor(t * 6 - i / 4) % 3 === 0 ? P.wh : P.gold); } ln(r.x0 + 1, r.y0, r.x0 + 6, r.y0, P.ink); ln(r.x0 + r.ux * 14 + 1, r.y0 + r.uy * 14, r.x0 + r.ux * 14 + 6, r.y0, P.ink); }

/* entités animées */
const crew = {}, parts = [], caps = [], dents = [], clickFx = [];
let hover = null;
let scanFx = null, capT = 6, catT = 0;
function initCrew() {
  ['cassandre', 'robin', 'karim'].forEach((id, i) => { crew[id] = { id, x: 34 + i * 16, tx: 34 + i * 16, dig: 0, flip: false, wait: 2 + i * 2, walk: 0, out: true }; });
}
function launchCap(x, y, rail) { caps.push({ x0: x, y0: y, t: 0, dur: rail ? 2.2 : 4.5, rail }); }
function puff(x, y, n, rich, col) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 28, vy: -8 - Math.random() * 22, life: 1.8 + Math.random() * 1.4, c: rich && i % 2 ? col : [P.l2, P.l3, P.l4, P.wh][i % 4] }); }

/* ---------- histoire : intro, chapitres, outro ---------- */
const STORY = [
  '',
  'Les premières tonnes de régolithe s’envolent vers la Terre. Technochat, lui, a trouvé son coin : le panneau solaire tiède de l’atterrisseur.',
  'Un module d’habitation se déploie, un drapeau flotte à côté. Technochat inspecte chaque recoin… puis s’endort sur une caisse de matériel.',
  'Les machines ronronnent jour et nuit. Technochat aussi. Il a appris à poursuivre les drones, en bonds de plus en plus longs.',
  'Une guirlande de lampes, une serre, une piste d’atterrissage : Phobos devient un petit village minier. Technochat a même son badge d’accès.',
  'Phobos maigrit, et sa gravité avec lui. L’horizon se courbe, Deimos passe dans le ciel, et chaque saut de Technochat dure un peu plus longtemps.',
  'Les foreuses atteignent une roche sombre et très ancienne. Technochat s’arrête devant un galet noir, parfaitement lisse, et refuse de le lâcher.',
];
const OUTRO = [
  [0, 'Les derniers conteneurs filent vers la Terre. Sous les bottes de l’équipage, il ne reste presque plus rien de Phobos.'],
  [4.3, 'Tout le monde embarque. Technochat se fait attendre… puis bondit à bord, son galet noir entre les dents.'],
  [8.3, 'L’atterrisseur décolle. Phobos a été ramené sur Terre, et Mars a retrouvé un ciel calme.'],
];
function introLines() {
  const me = C.CHARS[S.char], others = Object.values(C.CHARS).filter(c => c.id !== S.char).map(c => c.name);
  return [[0, 'Orbite de Mars. La mission MMX descend vers Phobos, une petite lune de 27 km de long.'],
    [3.6, 'Objectif : ramener toute la lune sur Terre, tonne après tonne.'],
    [5.4, `À bord : ${me.name}, ${me.role.toLowerCase()}, avec ${others[0]} et ${others[1]}…`],
    [7.3, '… et un passager clandestin : Technochat, sacré de Birmanie.']];
}
let introT = -1, capTimer = 0, capKey = '';
function caption(k, txt, dur) {
  if (capKey !== k + txt) { $('capK').textContent = k; $('capT').textContent = txt; capKey = k + txt; }
  $('cap').classList.add('show'); capTimer = dur || 0;
}
function hideCap() { $('cap').classList.remove('show'); capKey = ''; capTimer = 0; }
$('cap').addEventListener('pointerdown', e => { e.stopPropagation(); if (introT < 0 && endT < 0) hideCap(); });
$('skip').addEventListener('pointerdown', e => e.stopPropagation());
$('skip').addEventListener('click', () => endIntro());
function startIntro() {
  introT = 0; $('view').classList.add('cine'); $('skip').hidden = false;
  for (const id in crew) { crew[id].out = false; crew[id].x = crew[id].tx = LX + 10; }
  cat.vis = false; landed = false;
}
function endIntro() {
  if (introT < 0) return; introT = -1; $('view').classList.remove('cine'); $('skip').hidden = true; hideCap();
  ['cassandre', 'robin', 'karim'].forEach((id, i) => { const c = crew[id]; c.out = true; if (c.tx === LX + 10) c.tx = 34 + i * 16; });
  if (!cat.vis) { cat.vis = true; cat.x = cat.tx = LX + 34; cat.y = 0; }
  S.introDone = true; save(); caption('Chapitre 0 · Atterrissage', 'Touchez le sol pour creuser. MIRS repère les filons les plus riches.', 6);
}
let landed = false;
function updIntro(dt) {
  introT += dt; const t = introT;
  const L = introLines(); let cur = L[0]; for (const l of L) if (t >= l[0]) cur = l; caption('MMX · Mission Phobos', cur[1]);
  if (t >= 3.2 && !landed) { landed = true; puff(LX + 6, hy(LX + 6) - 1, 10); puff(LX + 16, hy(LX + 16) - 1, 10); tone(55, .5, 'sine', .18); noise(.4, .12, 200); }
  ['cassandre', 'robin', 'karim'].forEach((id, i) => { const c = crew[id]; if (!c.out && t >= 4 + i * .9) { c.out = true; c.x = LX + 10; c.tx = 34 + i * 16; } });
  if (!cat.vis && t >= 7) { cat.vis = true; cat.x = LX + 12; cat.y = 14; cat.vy = -10; cat.tx = LX + 34; cat.mode = 'walk'; sfx.meow(); }
  if (t > 10.6) endIntro();
}
function landerOff() {
  if (introT >= 0 && introT < 3.2) return -((1 - introT / 3.2) ** 2) * 140;
  if (endT > 6.5) return -Math.min(170, ((endT - 6.5) ** 2) * 6);
  return 0;
}
function updOutro(dt) {
  const t = endT; let cur = OUTRO[0]; for (const l of OUTRO) if (t >= l[0]) cur = l;
  if (t < 12.5) caption('Fin de mission', cur[1]); else hideCap();
  $('view').classList.toggle('cine', t < 12.5);
  for (const id in crew) { const c = crew[id]; if (t > .8 + (id === S.char ? 1.2 : 0)) c.tx = LX + 10; if (c.out && Math.abs(c.x - (LX + 10)) < 1.5 && c.tx === LX + 10) c.out = false; }
  if (cat.vis) { cat.hold = true; if (t > 3.6 && t < 5.4) { cat.tx = LX + 22; cat.mode = 'walk'; } if (t >= 5.4 && cat.mode !== 'board') { cat.mode = 'board'; cat.vy = -16; cat.tx = LX + 12; sfx.meow(); } if (cat.mode === 'board' && t > 6.2) cat.vis = false; }
}

/* ---------- Technochat, sacré de Birmanie ---------- */
const CATC = { c: '#f3e6da', s: '#5a4033', w: '#fff8f6', b: '#7c8fe0', p: '#e98d7c', d: '#c9b6a0' };
const CAT_SIT = ['s.....s', 'sscccss', 'csssssc', 'sbsssbs', '.sspss.', '.ccccc.', 'ccccccd', '.ww.ww.'];
const CAT_HAPPY = ['s.....s', 'sscccss', 'csssssc', 'psssssp', '.sspss.', '.ccccc.', 'ccccccd', '.ww.ww.'];
const CAT_WALK = [['........s.s', '........sss', 's..cccccsbs', '.s.ccccccsp', '..ccccccc..', '..w.w..w.w.'], ['........s.s', '........sss', '.s.cccccsbs', 's..ccccccsp', '..ccccccc..', '...w.w.w.w.']];
const CAT_SLEEP = ['..ccccc..', '.ccccccss', 'scccccsss', '.sssscc..'];
const cat = { x: 60, y: 0, vy: 0, tx: 60, mode: 'sit', t: 3, flip: false, vis: true, idle: 0, sniff: null, sniffCD: 50, hold: false, pet: 0, said: false, perch: 0 };
function catSpr(rows, x, y, flip) { const w = rows[0].length; rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const c = CATC[r[i]]; if (c) px(x + (flip ? w - 1 - i : i), y + j, c); } }); }
function catBox() { const sleeping = cat.mode === 'sleep', h = sleeping ? 4 : cat.mode === 'walk' || cat.mode === 'board' ? 6 : 8, w = sleeping ? 9 : cat.mode === 'walk' || cat.mode === 'board' ? 11 : 7; const gy = catGround(); return { x: Math.round(cat.x - w / 2), y: Math.round(gy - h - cat.y), w, h }; }
function catGround() { if (cat.perch > 0) return Math.round(hy(LX + 10)) - 19 + 7; return Math.round(hy(cat.x)); }
function catThink() {
  const me = crew[S.char], ch = S.chapter;
  if (cat.sniffCD <= 0 && !cat.sniff) {
    const hid = S.veins.filter(v => !v.found && v.x > .12 && v.x < .95);
    if (hid.length && C.activeVeins(S) < C.veinCap(S)) { const v = hid[(Math.random() * hid.length) | 0]; cat.sniff = { id: v.id, t: 28 }; cat.tx = v.x * W; cat.mode = 'walk'; cat.sniffCD = 70 + Math.random() * 50; cat.said = false; return; }
    cat.sniffCD = 20;
  }
  const r = Math.random();
  if (ch >= 1 && r < .08) { cat.tx = LX + 26; cat.mode = 'walk'; cat.goPerch = true; cat.t = 4; return; }
  if (S.own[3] && r < .22) { cat.vy = -(16 + ch * 3); cat.tx = cat.x + (Math.random() - .5) * 40; cat.mode = 'walk'; cat.t = 3; return; }
  if (r < .55 && me) { cat.tx = Math.max(16, Math.min(W - 10, me.x + (me.flip ? 12 : -12))); cat.mode = 'walk'; cat.t = 4 + Math.random() * 3; return; }
  if (r < .75) { cat.tx = 20 + Math.random() * 180; cat.mode = 'walk'; cat.t = 5; return; }
  if (r < .87) { cat.vy = -(12 + ch * 3); cat.t = 3; return; }
  cat.mode = 'sit'; cat.t = 6 + Math.random() * 6;
}
function updCat(dt, t) {
  if (!cat.vis) return;
  const g = Math.max(14, 40 - S.chapter * 4);
  cat.vy += g * dt; cat.y -= cat.vy * dt; if (cat.y <= 0) { cat.y = 0; cat.vy = 0; }
  if (cat.pet > 0) { cat.pet -= dt; if (Math.random() < dt * 5) parts.push({ x: cat.x + (Math.random() - .5) * 8, y: catBox().y - 3, vx: (Math.random() - .5) * 6, vy: -9, life: 1.4, c: Math.random() < .5 ? P.pink : P.m2, g: 0, heart: true }); }
  const sp = cat.sniff ? 26 : cat.mode === 'board' ? 24 : 15, d = cat.tx - cat.x;
  if (cat.perch > 0) { cat.perch -= dt; if (cat.perch <= 0) { cat.vy = -8; } }
  else if (Math.abs(d) > .8 && cat.pet <= 0) { cat.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt); cat.flip = d < 0; if (cat.mode !== 'board') cat.mode = 'walk'; cat.idle = 0; }
  else if (cat.mode === 'walk') {
    cat.mode = 'sit';
    if (cat.goPerch) { cat.goPerch = false; cat.perch = 12 + Math.random() * 10; cat.vy = -14; }
    if (cat.after === 'sleep') { cat.after = null; cat.mode = 'sleep'; cat.idle = 20; }
  }
  if (cat.mode === 'sit' && cat.y === 0 && cat.perch <= 0) { cat.idle += dt; if (cat.idle > 16) cat.mode = 'sleep'; }
  if (introT >= 0 || endT >= 0) return;
  if (cat.sniff) {
    const v = S.veins.find(q => q.id === cat.sniff.id); cat.sniff.t -= dt;
    if (!v || v.found || cat.sniff.t <= 0) { cat.sniff = null; }
    else if (Math.abs(cat.x - cat.tx) < 1 && !cat.said) { cat.said = true; toast('Technochat renifle quelque chose ici… creusez à côté de lui !', CATC.c); sfx.meow(); }
    return;
  }
  cat.sniffCD -= dt; cat.t -= dt;
  if (cat.t <= 0 && cat.pet <= 0 && cat.perch <= 0 && (cat.mode !== 'sleep' || Math.random() < .3)) catThink();
}
function drawCat(t) {
  if (!cat.vis) return;
  const b = catBox();
  if (cat.mode === 'sleep') { catSpr(CAT_SLEEP, b.x, b.y, cat.flip); if (Math.floor(t * 1.5) % 3) { px(b.x + 8, b.y - 3 - (Math.floor(t * 1.5) % 3), P.l1); px(b.x + 9, b.y - 3 - (Math.floor(t * 1.5) % 3), P.l1); } }
  else if (cat.mode === 'walk' || cat.mode === 'board') catSpr(CAT_WALK[Math.floor(t * 6) % 2], b.x, b.y, cat.flip);
  else if (cat.pet > 0) { // il se dandine, yeux fermés, queue qui fouette
    const dx = Math.round(Math.sin(t * 15) * 1.3), dy = Math.floor(t * 9) % 2, x0 = b.x + dx, y0 = b.y + dy;
    catSpr(dy ? CAT_HAPPY.slice(0, 5).concat(['cccccc.', 'ccccccd', '.ww.ww.']) : CAT_HAPPY, x0, y0, false);
    const w = Math.floor(t * 10) % 3; px(x0 + 7, y0 + 6 - w, CATC.s); px(x0 + 8, y0 + 5 - w, CATC.s); px(x0 + 8 + (w === 2 ? 1 : 0), y0 + 4 - w, CATC.s);
  }
  else { catSpr(CAT_SIT, b.x, b.y, false); const wag = Math.floor(t * 2) % 2; px(b.x + 7, b.y + 6 - wag, CATC.s); px(b.x + 8, b.y + 5 - wag, CATC.s); }
  if (cat.mode !== 'sleep') { // bulle de casque
    const hx = cat.mode === 'sit' ? b.x + 3 : (cat.flip ? b.x + 1 : b.x + 9), hy0 = b.y + 2;
    for (let a = 3.3; a < 6.2; a += .32) px(hx + Math.cos(a) * 4.4, hy0 + Math.sin(a) * 4.4, '#e6ecff');
  }
  if (cat.hold) { const mx = cat.mode === 'sit' ? b.x + 3 : (cat.flip ? b.x : b.x + 10); px(mx, b.y + (cat.mode === 'sit' ? 5 : 4), '#2e2950'); px(mx + 1, b.y + (cat.mode === 'sit' ? 5 : 4), '#3b3466'); }
  if (cat.sniff && cat.said) { const q = Math.floor(t * 2) % 2; px(b.x + 3, b.y - 6 - q, P.gold); px(b.x + 4, b.y - 7 - q, P.gold); px(b.x + 5, b.y - 6 - q, P.gold); px(b.x + 5, b.y - 5 - q, P.gold); px(b.x + 4, b.y - 4 - q, P.gold); px(b.x + 4, b.y - 2 - q, P.gold); }
}
function catReact(c) {
  cat.sniff = null; cat.pet = 0; cat.t = 8;
  if (c === 1) { cat.tx = LX + 26; cat.mode = 'walk'; cat.goPerch = true; }
  else if (c === 2) { cat.tx = 44; cat.mode = 'walk'; cat.after = 'sleep'; }
  else if (c === 3) { cat.vy = -(26 + c * 3); }
  else if (c === 4) { cat.tx = 94; cat.mode = 'walk'; }
  else if (c === 5) { cat.vy = -40; sfx.meow(); }
  else if (c === 6) { cat.hold = true; cat.tx = Math.min(200, crew[S.char].x + 14); cat.mode = 'walk'; sfx.meow(); }
}
let wturn = 0;
function workerDig(e) {
  const m = C.M(S), ids = mates().slice(0, Math.min(2, m.workers)); if (!ids.length) return;
  const c = crew[ids[wturn++ % ids.length]]; if (!c || !c.out) return;
  const gx = e.x * W; c.tx = gx + (c.x < gx ? -6 : 6); c.dig = .45; c.work = 4;
  if (Math.abs(c.x - c.tx) < 8) { puff(gx, hy(gx) - 1, e.rich ? 4 : 2, e.rich, e.v ? MINC[e.v.min].col : null); if (Math.random() < .3) { dents.push({ x: Math.round(gx), a: 1 }); if (dents.length > 50) dents.shift(); } }
  if (e.found) { toast(C.CHARS[ids[(wturn - 1) % ids.length]].name + ' est tombé sur un filon de ' + MINC[e.v.min].name.toLowerCase() + ' !', MINC[e.v.min].col); sel = e.v.id; }
}
function sampleFx(v) {
  const near = [...$('ov').querySelectorAll('.smp')].filter(e => Math.abs(parseFloat(e.style.left) - v.x * 100) < 6).length;
  const el = document.createElement('div'); el.className = 'ft smp'; el.textContent = '+1 ' + MINC[v.min].name.toLowerCase();
  el.style.left = (v.x * 100) + '%'; el.style.top = ((hy(v.x * W) - 26 - near * 9) / H * 100) + '%'; el.style.color = MINC[v.min].col; $('ov').appendChild(el); setTimeout(() => el.remove(), 1400);
  tone(PEN[4] * 2, .35, 'sine', .05); tone(PEN[6] * 2, .5, 'sine', .035, .09);
  const chip = document.getElementById('mn-' + v.min); if (chip) { chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop'); }
}
function petCat() {
  cat.pet = 2.2; cat.mode = 'sit'; cat.idle = 0; cat.tx = cat.x; sfx.purr();
  if (C.pet(S)) toast('Technochat ronronne : machines +15 % pendant 25 s', CATC.c);
  handleEvents(false);
}
function hitCat(e) {
  if (!cat.vis || !S) return false; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, b = catBox();
  return x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 5 && y <= b.y + b.h + 2;
}

/* ---------- décor qui évolue avec les chapitres ---------- */
function decor(t) {
  const c = S.chapter;
  if (c >= 5) { const dx = ((t * 1.6) % 330) - 40, dy = 34 + Math.sin(t * .05) * 4; px(dx, dy, P.l2); px(dx + 1, dy, P.l3); px(dx, dy + 1, P.l4); }
  if (c >= 1) { for (const [x, w, h] of [[40, 5, 4], [46, 4, 3], [42, 4, 3]]) { const g = Math.round(hy(x)); const y0 = x === 42 ? g - 7 : g - h; rc(x - 1, y0 - 1, w + 2, h + 1, P.ink); rc(x, y0, w, h, P.gold2); rc(x, y0, w, 1, P.gold); px(x + 1, y0 + 1, P.m3); } }
  if (c >= 2) {
    const hx = 60, g = Math.round(hy(hx));
    for (let y = g - 9; y <= g; y++) for (let x = hx - 10; x <= hx + 10; x++) { const q = ((x - hx) / 10) ** 2 + ((y - g) / 9) ** 2; if (q < 1) px(x, y, q > .84 ? P.ink : (y < g - 6 ? P.l0 : (x - hx) % 5 === 0 ? P.l3 : P.l1)); }
    rc(hx - 6, g - 5, 3, 2, Math.sin(t * .7) > -.6 ? P.gold : P.gold2); rc(hx + 3, g - 5, 3, 2, P.gold); rc(hx - 1, g - 4, 3, 4, P.ink);
    const fx = 32, fg = Math.round(hy(fx)); ln(fx, fg, fx, fg - 13, P.ink); const wv = Math.floor(t * 2) % 2; rc(fx + 1, fg - 13, 6, 4, P.l1); px(fx + 3, fg - 12, P.m2); px(fx + 4, fg - 12, P.m2); px(fx + 3, fg - 11, P.m3); px(fx + 4, fg - 11, P.m3); if (wv) px(fx + 7, fg - 12, P.l1); else px(fx + 6, fg - 10, P.l3);
    const ax = 76, ag = Math.round(hy(ax)); ln(ax, ag, ax, ag - 22, P.ink); ln(ax - 3, ag, ax, ag - 8, P.ink); ln(ax + 3, ag, ax, ag - 8, P.ink); rc(ax - 3, ag - 25, 7, 2, P.l1); px(ax, ag - 26, P.ink); px(ax, ag - 23, Math.floor(t * 1.5) % 2 ? P.m2 : P.ink);
  }
  if (c >= 3) {
    const posts = [24, 70, 112, 152]; for (const x of posts) { const g = Math.round(hy(x)); ln(x, g, x, g - 10, P.ink); }
    for (let k = 0; k < posts.length - 1; k++) { const a = posts[k], b = posts[k + 1], ga = hy(a) - 10, gb = hy(b) - 10; for (let x = a; x <= b; x += 3) { const u = (x - a) / (b - a), y = ga + (gb - ga) * u + Math.sin(u * Math.PI) * 4; px(x, y, (x / 3 + Math.floor(t * 2)) % 3 === 0 ? P.wh : [P.gold, P.pink, P.bl2][Math.round(x / 3) % 3]); } }
  }
  if (c >= 4) {
    const gx = 94, g = Math.round(hy(gx));
    for (let y = g - 8; y <= g; y++) for (let x = gx - 8; x <= gx + 8; x++) { const q = ((x - gx) / 8) ** 2 + ((y - g) / 8) ** 2; if (q < 1) px(x, y, q > .8 ? P.bl2 : (x + y) % 3 === 0 && y > g - 5 ? '#a6d49a' : (x + y) % 4 === 0 ? '#5f9a5a' : '#3b4a5c'); }
    const pd = 200, pg = Math.round(hy(pd)); rc(pd - 12, pg - 1, 24, 2, P.l4); rc(pd - 12, pg - 1, 24, 1, P.l2); for (const k of [-12, -4, 4, 11]) px(pd + k, pg - 2, Math.floor(t * 2 + k) % 2 ? P.m2 : P.ink);
  }
}

function draw(t, dt) {
  const p = prog(); let drop = 0;
  if (endT >= 0) drop = Math.min(60, Math.max(0, endT - 7.5) ** 2 * 2.2);
  const core = S.chapter >= 6, key = Math.round(p * 160) + ':' + Math.round(drop) + ':' + core;
  if (key !== bgKey) { renderBG(p, drop, core); bgKey = key; }
  X = cx; cx.drawImage(bg, 0, 0);
  for (let i = 0; i < 7; i++) { const sx = (i * 37 + 11) % W, sy = (i * 23 + 7) % 70; if (Math.sin(t * 1.3 + i * 2.1) > .6) { px(sx, sy, P.wh); px(sx - 1, sy, P.l3); px(sx + 1, sy, P.l3); } }
  // filons
  for (const v of S.veins) if (v.found) {
    const gx = v.x * W, gy = hy(gx) + 6, f = Math.max(0, v.life / v.max), rx = 4 + 5 * f, ry = 2 + 1.6 * f, col = MINC[v.min].col, pu = .3 + .55 * f;
    for (let y = Math.floor(gy - ry); y <= gy + ry; y++) for (let x = Math.floor(gx - rx); x <= gx + rx; x++) { const q = ((x - gx) / rx) ** 2 + ((y - gy) / ry) ** 2; if (q < 1 && y > hy(x) && th(x & 255, y & 255) < (1 - q) * pu * 1.5) px(x, y, q < .15 ? P.wh : col); }
  }
  decor(t);
  for (let i = dents.length - 1; i >= 0; i--) { const d = dents[i]; d.a -= dt / 40; if (d.a <= 0) { dents.splice(i, 1); continue; } const g = Math.round(hy(d.x)); px(d.x, g, P.tun); if (d.a > .4) { px(d.x - 1, g, P.l5); px(d.x + 1, g, P.l5); } }
  if (endT < 9.5) {
    const own = S.own;
    const show = i => Math.min(own[i], CAPS[i]);
    if (own[9]) for (let k = 0; k < show(9); k++) MD[9](SLOTS[9][k], Math.round(hy(SLOTS[9][k])), t, k);
    for (const i of [4, 6, 5, 8, 2]) for (let k = 0; k < show(i); k++) { const x = SLOTS[i][k]; MD[i](x, Math.round(hy(x)), t, k); }
    if (own[7]) drawRail(t);
    for (let k = 0; k < show(0); k++) { const x = SLOTS[0][k]; MD[0](x, Math.round(hy(x)), t, k); }
    for (let k = 0; k < show(1); k++) { const [a, b] = SLOTS[1][k], ph = t * .12 + k * 2.1, u = .5 + .5 * Math.sin(ph), x = a + (b - a) * u, dir = Math.cos(ph) >= 0 ? 1 : -1; MD[1](x, Math.round(hy(x)), t, k, dir); }
  }
  const lOff = landerOff(), lY = (endT >= 0 ? outBaseY : Math.round(hy(LX + 10))) - 19 + Math.round(lOff);
  lander(LX, lY, t, scanFx && scanFx.t < 1.6);
  if (lOff < 0) for (let i = 0; i < 4; i++) px(LX + 9 + (i % 3), lY + 21 + Math.random() * 4, i % 2 ? P.m2 : P.gold);
  // scan
  if (scanFx) {
    scanFx.t += dt; const T = scanFx.t, x0 = LX + 18, y0 = hy(LX + 10) - 16, x1 = x0 + scanFx.rg * W * Math.min(1, T / 1.3), fade = T < 1.3 ? 1 : Math.max(0, 1 - (T - 1.3) / 1.2);
    const SP = [P.bl, P.bl2, P.l3, P.pink, P.m2, P.gold];
    for (let x = x0; x < x1; x++) { const gg = Math.round(hy(x)); for (let y = gg - 1; y < gg + 12; y++) if (th(x & 255, y & 255) < .38 * fade * (1 - (y - gg) / 13)) px(x, y, SP[Math.min(5, Math.floor((x - x0) / (scanFx.rg * W + 1) * 6))]); }
    if (T < 1.3) { ln(x0, y0, x1, hy(x1), P.bl2); px(x1, hy(x1) - 1, P.wh); }
    if (T > 2.6) scanFx = null;
  }
  // équipage
  for (const id of ['cassandre', 'robin', 'karim']) {
    const c = crew[id], me = id === S.char, sp = me ? 32 : introT >= 0 || endT >= 0 || c.work > 0 ? 24 : 7;
    if (!c.out) continue;
    if (c.work > 0) c.work -= dt;
    if (!me && introT < 0 && endT < 0 && !(c.work > 0)) { c.wait -= dt; if (c.wait <= 0) { c.tx = 22 + Math.random() * 120; c.wait = 5 + Math.random() * 7; } }
    const d = c.tx - c.x; if (Math.abs(d) > .6) { c.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt); c.flip = d < 0; c.walk += dt; } else c.walk = 0;
    c.dig = Math.max(0, c.dig - dt);
    const rows = SPR[id], bob = c.walk && Math.floor(c.walk * 8) % 2 ? 1 : 0, sx = Math.round(c.x - 4), sy = Math.round(hy(c.x)) - rows.length - bob;
    spr(sx, sy, rows, c.flip, HELM[id]);
    if (c.dig > 0) { const up = Math.floor(c.dig * 7) % 2, dir = c.flip ? -1 : 1, hx = c.flip ? sx - 1 : sx + rows[0].length; pickaxe(hx, sy + rows.length - 5, dir, up); }
    if (me && introT < 0 && endT < 0) px(c.x, sy - 9 + (Math.floor(t * 2) % 2), P.gold);
  }
  updCat(dt, t); drawCat(t);
  // particules (gravité de Phobos : on flotte)
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; q.vy += (q.g ?? 9) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > hy(q.x)) { q.y = hy(q.x); q.vx *= .5; q.vy *= -.2; } if (q.life <= 0) parts.splice(i, 1); else if (q.heart) { px(q.x - 1, q.y, q.c); px(q.x + 1, q.y, q.c); px(q.x - 1, q.y + 1, q.c); px(q.x, q.y + 1, q.c); px(q.x + 1, q.y + 1, q.c); px(q.x, q.y + 2, q.c); } else px(q.x, q.y, q.c); }
  // capsules vers la Terre
  capT -= dt; if (S.M > 50 && capT <= 0 && endT < 0 && introT < 0) { launchCap(LX + 10, hy(LX + 10) - 21, false); capT = 22; }
  if (S.own[7] && endT < 0) { catT -= dt; if (catT <= 0) { const r = railGeo(); launchCap(r.x0, r.y0, true); catT = Math.max(.7, 4 / Math.log2(S.own[7] + 1)); } }
  for (let i = caps.length - 1; i >= 0; i--) {
    const c = caps[i]; c.t += dt; const u = c.t / c.dur; if (u >= 1) { caps.splice(i, 1); if (Math.random() < .5) px(EX, EY, P.wh); continue; }
    let x, y; if (c.rail) { const r = railGeo(), L = Math.hypot(EX - r.x0, EY - r.y0) * u * u; x = r.x0 + r.ux * L; y = r.y0 + r.uy * L; }
    else { const cxp = c.x0 + 6, cyp = c.y0 - 60, a = 1 - u; x = a * a * c.x0 + 2 * a * u * cxp + u * u * EX; y = a * a * c.y0 + 2 * a * u * cyp + u * u * EY; }
    const s = u > .85 ? 0 : 1; rc(x, y, 1 + s, 2 + s, P.wh); px(x, y + 2 + s, Math.floor(t * 20) % 2 ? P.m2 : P.gold); if (u < .9) px(x - (c.rail ? -1 : 0), y + 4, P.l3);
  }
  // marqueurs de visée et d'impact
  if (endT < 0 && introT < 0 && hover !== null) {
    const x = Math.round(hover), gg = Math.round(hy(x)), v = S.veins.find(q => Math.abs(q.x * W - x) < 0.045 * W), col = v && v.found ? MINC[v.min].col : P.wh, b = Math.floor(t * 3) % 2;
    px(x, gg - 4 - b, col); px(x - 1, gg - 5 - b, col); px(x + 1, gg - 5 - b, col); px(x - 2, gg - 6 - b, col); px(x + 2, gg - 6 - b, col);
    for (const dx of [-4, -3, 3, 4]) px(x + dx, Math.round(hy(x + dx)) + 1, col);
    if (v && v.found) for (let xx = Math.round(v.x * W - 0.045 * W); xx <= v.x * W + 0.045 * W; xx += 2) px(xx, Math.round(hy(xx)) + 2, col);
  }
  for (let i = clickFx.length - 1; i >= 0; i--) {
    const f = clickFx[i]; f.t += dt; if (f.t > .5) { clickFx.splice(i, 1); continue; }
    const r = 2 + f.t * 16, gg = hy(f.x), k = 1 - f.t / .5;
    for (let a = 0; a < 6.28; a += .18) { const xx = Math.round(f.x + Math.cos(a) * r), yy = Math.round(gg + Math.sin(a) * r * .4); if (th(xx & 255, yy & 255) < k) px(xx, yy, f.c); }
    if (f.t < .15) { px(f.x, gg, P.wh); px(f.x - 1, gg, f.c); px(f.x + 1, gg, f.c); px(f.x, gg - 1, f.c); }
  }
  if (endT < 0) for (let k = 0; k < Math.min(S.own[3], CAPS[3]); k++) MD[3](SLOTS[3][k], 0, t, k);
}

/* vitesse de récolte à la pioche : moyenne glissante sur 3 s */
const digs = [];
function digLog(amt, who) { digs.push([T0, amt, who]); if (digs.length > 600) digs.splice(0, digs.length - 600); }
function digRate() { const r = { me: 0, team: 0 }; while (digs.length && digs[0][0] < T0 - 3) digs.shift(); for (const [, a, w] of digs) r[w] += a / 3; return r; }
/* ---------- interactions sur la scène ---------- */
const view = $('view'); let holdIv = null, lastPX = .5;
function evX(e) { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
function dig(fx) {
  if (!S || S.end || S.paused) return;
  au(); const r = C.click(S, fx), gx = fx * W, g = hy(gx); digLog(r.amt, 'me');
  const me = crew[S.char]; me.tx = gx + (me.x < gx ? -7 : 7); me.dig = .45;
  dents.push({ x: Math.round(gx + (Math.random() - .5) * 4), a: 1 }); if (dents.length > 50) dents.shift();
  const rich = !!r.v, col = r.v ? MINC[r.v.min].col : null;
  puff(gx, g - 1, rich ? 10 : 6, rich, col); sfx.dig(rich);
  clickFx.push({ x: Math.round(gx), t: 0, c: col || P.gold }); if (clickFx.length > 8) clickFx.shift();
  const el = document.createElement('div'); el.className = 'ft' + (rich ? ' rich' : ''); el.textContent = '+' + fT(r.amt);
  el.style.left = (fx * 100) + '%'; el.style.top = ((g - 22) / H * 100) + '%'; $('ov').appendChild(el); setTimeout(() => el.remove(), 1300);
  if (r.found && cat.sniff && cat.sniff.id === r.v.id) { S.catFinds = (S.catFinds || 0) + 1; cat.sniff = null; }
  if (r.found) { sfx.bell(); toast('Coup de chance : vous avez frappé un filon de ' + MINC[r.v.min].name.toLowerCase() + ' !', col); sel = r.v.id; }
  if (++lastHint === 6) $('hint').style.opacity = 0;
}
view.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); if (introT >= 0 || !S) return; if (hitCat(e)) { petCat(); return; } lastPX = evX(e); dig(lastPX); clearInterval(holdIv); holdIv = setInterval(() => dig(lastPX), 240); try { view.setPointerCapture(e.pointerId); } catch (_) {} });
view.addEventListener('pointermove', e => { if (holdIv) lastPX = evX(e); hover = e.pointerType === 'mouse' ? evX(e) * W : null; });
view.addEventListener('pointerleave', () => { hover = null; });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => view.addEventListener(n, () => { clearInterval(holdIv); holdIv = null; }));

function doScan() { if (!S || S.end || S.paused) return; au(); C.scan(S); }
$('bScan').addEventListener('click', doScan);
document.addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea')) return; if (e.key === 's' || e.key === 'S') doScan(); if ((e.key === 'p' || e.key === 'P') && S) setPause(!S.paused); });

/* ---------- événements du moteur ---------- */
function handleEvents(quiet) {
  for (const e of S.ev) {
    if (e.type === 'scan') {
      if (!quiet) { scanFx = { t: 0, rg: C.scanRange(S) }; sfx.scan(); }
      if (e.found.length) { sel = e.found[0].id; if (!quiet) { const rv = C.M(S).reveal; toast('MIRS : ' + e.found.length + ' signature' + (e.found.length > 1 ? 's' : '') + ' détectée' + (e.found.length > 1 ? 's' : '') + ' (' + e.found.map(v => MINC[v.min].name.toLowerCase()).join(', ') + ')', P.bl2); setTimeout(sfx.bell, 900); } }
      else if (!quiet && !C.M(S).auto) toast(C.activeVeins(S) >= C.veinCap(S) ? 'MIRS : tous les filons exploitables sont déjà ouverts' : 'MIRS : rien de neuf dans le champ, réessayez plus tard', P.l4);
    } else if (e.type === 'wdig') { digLog(e.amt || 0, 'team'); if (!quiet) workerDig(e); }
    else if (e.type === 'sample') { if (!quiet) sampleFx(e.v); }
    else if (e.type === 'done') { log('Filon de ' + MINC[e.v.min].name.toLowerCase() + ' épuisé : ' + e.n + ' échantillon' + (e.n > 1 ? 's' : '') + ' récolté' + (e.n > 1 ? 's' : '') + ', +' + fN(e.d) + ' données.'); if (sel === e.v.id) sel = null; }
    else if (e.type === 'buy') { if (!quiet) sfx.buy(); if (S.own[e.i] === e.q) { log('Nouvelle machine sur le terrain : ' + C.MACH[e.i].name + '.'); if (!quiet) toast('Nouvelle machine : ' + C.MACH[e.i].name, P.gold); } }
    else if (e.type === 'upg') { if (!quiet) sfx.buy(); }
    else if (e.type === 'res') { if (!quiet) { sfx.res(); toast('Recherche terminée : ' + e.r.name, P.bl2); } log('Recherche terminée : ' + e.r.name + ' — ' + e.r.desc + '.'); }
    else if (e.type === 'ach') { if (!quiet) { sfx.ach(); achShow(e.a); } log('Succès débloqué : ' + e.a.name + ' (' + e.a.desc + ').', 'a'); markTab('ach'); }
    else if (e.type === 'chapter') { const ch = C.CHAP[e.c]; if (STORY[e.c]) log(STORY[e.c], 's'); log('<b>' + esc(C.CHARS[S.char].name) + ' :</b> ' + esc(JOUR[S.char][e.c]), 'j'); if (e.c >= 6) S.pebble = true; if (!quiet && e.c < 7) { sfx.chap(); caption('Chapitre ' + e.c + ' · ' + ch.name, STORY[e.c], 10); catReact(e.c); } }
    else if (e.type === 'end') { archive(); endT = 0; outBaseY = Math.round(hy(LX + 10)); log(OUTRO.map(o => o[1]).join(' '), 's'); save(); if (!quiet) sfx.chap(); }
  }
  S.ev.length = 0;
}

/* ---------- interface ---------- */
const icons = {};
function iconFor(i) {
  if (icons[i]) return icons[i];
  const c = document.createElement('canvas'); c.width = 40; c.height = 30; const g = c.getContext('2d'); X = g;
  const keep = hyA.slice(); hyA.fill(25);
  g.fillStyle = '#352f5c'; g.fillRect(0, 0, 40, 30); g.fillStyle = P.l5; g.fillRect(0, 25, 40, 5); g.fillStyle = P.l3; g.fillRect(0, 25, 40, 1);
  if (i === 7) { ln(8, 25, 30, 6, P.ink); ln(10, 25, 32, 6, P.l3); for (let k = 0; k < 6; k++) px(11 + k * 3.6, 22 - k * 3.2, P.gold); rc(30, 2, 2, 3, P.wh); px(30, 5, P.m2); }
  else if (i === 3) { for (let k = 0; k < 3; k++) { const xx = 10 + k * 10, yy = 10 + (k % 2) * 6; rc(xx - 1, yy, 3, 1, P.l0); px(xx, yy - 1, P.ink); px(xx - 2, yy - 1, P.l3); px(xx + 2, yy - 1, P.l3); px(xx, yy + 1, P.m2); } }
  else if (i === 't') { ln(12, 24, 26, 8, P.gold2); ln(13, 24, 27, 8, P.gold); ln(20, 5, 31, 12, P.l3); ln(20, 6, 31, 13, P.wh); px(19, 5, P.ink); px(32, 13, P.ink); }
  else if (i === 'w') { MD[0](12, 25, .3, 0); ln(20, 24, 30, 12, P.gold2); ln(21, 24, 31, 12, P.gold); ln(26, 9, 35, 15, P.l3); }
  else if (i === 'd') { ln(20, 24, 20, 14, P.ink); for (let a = 0; a < 3.2; a += .12) px(20 + Math.cos(a + 3.3) * 9, 13 + Math.sin(a + 3.3) * 5, P.l1); px(20, 8, P.m2); ln(20, 13, 20, 9, P.l3); px(27, 4, P.bl2); px(30, 2, P.bl2); px(24, 6, P.bl2); }
  else if (i === 9) MD[9](20, 31, .3, 0);
  else if (i === 1) MD[1](20, 25, 0, 0, 1); else if (i === 4) MD[4](26, 25, 1, 0); else MD[i](20, 25, .3, 0);
  hyA.set(keep); X = cx; const u = c.toDataURL(); icons[i] = u; return u;
}
const mates = () => ['cassandre', 'robin', 'karim'].filter(id => id !== S.char);
function upgName(u) { const n = mates().map(id => C.CHARS[id].name); if (u.id === 'w1') return n[0] + ' prend la pioche'; if (u.id === 'w2') return n[1] + ' prend la pioche aussi'; return u.name; }
function upgDesc(u) { const n = mates().map(id => C.CHARS[id].name); if (u.id === 'w1') return n[0] + ' creuse à votre place, 2 coups par seconde, de préférence dans les filons'; if (u.id === 'w2') return n[1] + ' creuse aussi, 2 coups par seconde'; if (u.id === 'w3') return n[0] + ' et ' + n[1] + ' creusent deux fois plus vite'; return u.desc; }
function machCost(i) { if (qty === 'max') { const q = Math.max(1, C.maxBuy(S, i)); return { q, c: C.costN(S, i, q) }; } return { q: qty, c: C.costN(S, i, qty) }; }
const TABS = {
  mach: {
    key: () => C.MACH.filter((_, i) => C.machVisible(S, i)).length + ':' + qty,
    build() {
      let h = `<div class="qty">Acheter par <button data-q="1" aria-pressed="${qty === 1}">×1</button><button data-q="10" aria-pressed="${qty === 10}">×10</button><button data-q="max" aria-pressed="${qty === 'max'}">max</button></div>`;
      C.MACH.forEach((m, i) => { if (!C.machVisible(S, i)) return;
        h += `<div class="row"><img src="${iconFor(i)}" alt="" width="40" height="30" style="image-rendering:pixelated;border-radius:6px"><div><div class="nm">${esc(m.name)} <em data-u="own${i}"></em></div><div class="ds">${esc(m.desc)}<br><span data-u="rate${i}"></span></div></div><button class="buy" data-buy="${i}"><span data-u="cost${i}"></span><small data-u="q${i}"></small></button></div>`; });
      const nx = C.MACH.findIndex((_, i) => !C.machVisible(S, i));
      if (nx > 0) h += `<div class="row lock"><div></div><div><div class="nm">Machine inconnue</div><div class="ds">Apparaît vers ${fT(C.MACH[nx].base * .4)} extraites.</div></div><div></div></div>`;
      return h;
    },
    update(el) {
      const m = C.M(S), vm = C.veinMult(S, m);
      C.MACH.forEach((mc, i) => { if (!C.machVisible(S, i)) return; const { q, c } = machCost(i), r = C.machRate(S, m, i) * vm;
        set(el, 'own' + i, S.own[i] ? '×' + S.own[i] : ''); set(el, 'rate' + i, fT(r) + '/s chacune' + (S.own[i] ? ' · total ' + fT(r * S.own[i]) + '/s' : ''));
        set(el, 'cost' + i, fT(c)); set(el, 'q' + i, 'acheter ×' + q); const b = el.querySelector(`[data-buy="${i}"]`); if (b) { b.classList.toggle('ok', c <= S.R); b.closest('.row').classList.toggle('poor', c > S.R); } });
    },
  },
  upg: {
    key: () => C.upgAvail(S).map(u => u.id).join(',') + '|' + Object.keys(S.upg).length,
    build() {
      const av = C.upgAvail(S).sort((a, b) => C.upgCost(S, a) - C.upgCost(S, b));
      const ico = u => `<img src="${iconFor(u.mi !== undefined ? u.mi : u.id[0])}" alt="" width="40" height="30" style="image-rendering:pixelated;border-radius:6px">`;
      const done = C.UPG.filter(u => S.upg[u.id]).sort((a, b) => S.upg[b.id] - S.upg[a.id]);
      let h = av.length ? `<p class="small" style="margin:0 4px 10px">Achetées avec le régolithe.</p>` + av.map(u =>
        `<div class="row">${ico(u)}<div><div class="nm">${esc(upgName(u))}</div><div class="ds">${esc(upgDesc(u))}</div></div><button class="buy" data-upg="${u.id}">${fT(C.upgCost(S, u))}</button></div>`).join('')
        : `<p class="empty">Aucune amélioration disponible pour l’instant. Les suivantes arrivent avec plus de machines et plus de tonnes extraites.</p>`;
      if (done.length) h += `<div class="sec">Installées · ${done.length}</div>` + done.map(u =>
        `<div class="row inst">${ico(u)}<div><div class="nm">${esc(upgName(u))}</div><div class="ds">${esc(upgDesc(u))}</div></div><small>${S.upg[u.id] > 1 ? fShort(S.upg[u.id] - 1) : ''}</small></div>`).join('');
      return h;
    },
    update(el) { el.querySelectorAll('[data-upg]').forEach(b => { const u = C.UPG.find(x => x.id === b.dataset.upg); const can = C.upgCost(S, u) <= S.R; b.classList.toggle('ok', can); b.closest('.row').classList.toggle('poor', !can); }); },
  },
  res: {
    key: () => C.RES.map(r => S.res[r.id] ? 2 : C.resOpen(S, r) ? 1 : 0).join(''),
    build() {
      const me = C.CHARS[S.char];
      return `<p class="small" style="margin:0 4px 10px">Payée en données. Certaines recherches demandent aussi des échantillons récoltés dans les filons.</p><div class="rg">` + Object.entries(C.BR).map(([br, nm]) =>
        `<div class="rc"><h3>${nm}</h3><div class="sp">${me.branch === br ? 'Spécialité de ' + esc(me.name) + ' : −40 %' : ''}</div>` + C.RES.filter(r => r.br === br).map(r => {
          const st = S.res[r.id] ? 'done' : C.resOpen(S, r) ? '' : 'lock';
          const rq = Object.entries(r.req || {}).map(([k, n]) => `<span class="rq" data-rq="${r.id}:${k}:${n}">${mimg(k)}${n} ${esc(MINC[k].name.toLowerCase())}</span>`).join('');
          return `<button class="node ${st}" data-res="${r.id}" ${st ? 'tabindex="-1"' : ''}><b>${esc(r.name)}</b><span>${esc(r.desc)}</span>${st === 'done' ? '' : `<div class="cs"><u data-dc="${r.id}">${fN(C.resCost(S, r))} données</u>${rq}</div>`}</button>`;
        }).join('') + `</div>`).join('') + `</div>`;
    },
    update(el) {
      el.querySelectorAll('[data-res]').forEach(b => { const r = C.RES.find(x => x.id === b.dataset.res); if (!S.res[r.id] && C.resOpen(S, r)) { const can = C.resCan(S, r); b.classList.toggle('ok', can); b.classList.toggle('poor', !can); } });
      el.querySelectorAll('[data-dc]').forEach(u => { const r = C.RES.find(x => x.id === u.dataset.dc); u.classList.toggle('no', S.D < C.resCost(S, r)); });
      el.querySelectorAll('[data-rq]').forEach(s => { const [, k, n] = s.dataset.rq.split(':'); s.classList.toggle('no', S.min[k] < +n); });
    },
  },
  mirs: {
    key: () => S.veins.filter(v => v.found).map(v => v.id).join(',') + '|' + sel + '|' + Object.keys(S.res).length,
    build() {
      const m = C.M(S), act = S.veins.filter(v => v.found);
      const s = act.find(v => v.id === sel) || act[0];
      let h = `<div class="mi"><div class="chip">Recharge<b>${nf(C.scanMax(S), 0)} s</b></div><div class="chip">Portée<b>${nf(C.scanRange(S) * 100, 0)} %</b></div><div class="chip">Filons ouverts<b data-u="vc"></b></div><div class="chip">Richesse exacte<b>${m.reveal ? 'oui' : 'non'}</b></div><div class="chip">Balayage auto<b>${m.auto ? 'oui' : 'non'}</b></div></div>`;
      h += `<div class="spec">${specSVG(s, m)}<p>${s ? specText(s, m) : 'Lancez un scan : MIRS compare la lumière infrarouge renvoyée par le sol au spectre moyen de Phobos (en pointillés). Chaque minéral creuse ses propres bandes d’absorption.'}</p></div>`;
      h += `<div class="sec">Filons en exploitation</div>`;
      h += act.length ? act.map(v => `<button class="vl ${s && v.id === s.id ? 'sel' : ''}" data-vein="${v.id}">${mimg(v.min)}<div><b class="px">${esc(MINC[v.min].name)}</b> <small>${m.reveal ? 'richesse ×' + nf(C.richOf(v, m), 1) : richWord(C.richOf(v, m))}</small><div class="lb"><u data-u="vl${v.id}" style="background:${MINC[v.min].col}"></u></div></div><small data-u="vt${v.id}"></small></button>`).join('')
        : `<p class="empty">Aucun filon ouvert. Scannez le sol, ou creusez au hasard : on tombe parfois dessus.</p>`;
      h += `<p class="small" style="margin:8px 4px 0">Chaque filon ouvert accélère toutes les machines et livre des échantillons au fil de son exploitation. Creuser dedans en récolte encore plus vite. À la fin, il rapporte aussi des données.</p><div class="sec">Échantillons</div><div class="mg">` +
        C.MIN.map(x => `<div class="mc" style="border-color:${x.col}55"><div class="mh">${mimg(x.id)}<b data-u="mn${x.id}" style="color:${x.col}"></b></div><div>${esc(x.name)}</div><small>bande ${esc(x.band)}</small><p>${esc(x.why)}</p></div>`).join('') + `</div><p class="small" style="margin:12px 4px 0">Dans la réalité, le spectre de Phobos est sombre, rougi et presque sans bandes : seules de faibles absorptions vers 0,65 µm et 2,8 µm ont été mesurées. MIRS, sur la vraie mission MMX, cherchera ces minéraux entre 0,9 et 3,6 µm pour trancher entre deux origines : astéroïde capturé ou débris d’un impact géant sur Mars.</p>`;
      return h;
    },
    update(el) {
      set(el, 'vc', C.activeVeins(S) + ' / ' + C.veinCap(S));
      for (const v of S.veins) if (v.found) { const u = el.querySelector(`[data-u="vl${v.id}"]`); if (u) u.style.width = (100 * v.life / v.max) + '%'; set(el, 'vt' + v.id, nf(Math.max(0, v.life), 0) + ' s · ' + (v.got || 0) + ' éch.'); }
      C.MIN.forEach(x => set(el, 'mn' + x.id, nf(S.min[x.id], 0)));
    },
  },
  ach: {
    key: () => C.achCount(S) + ':' + C.ACH.length,
    build() {
      const n = C.achCount(S), N = C.ACH.length, done = C.ACH.filter(a => S.ach[a.id]), todo = C.ACH.filter(a => !S.ach[a.id]);
      const card = a => { const on = !!S.ach[a.id], pr = ACHP[a.id]; return `<div class="ac ${on ? 'on' : ''}"><img src="${achImg()}" alt=""><div><b>${esc(a.name)}</b><span>${esc(a.desc)}</span>${!on && pr ? `<div class="ab"><i data-ap="${a.id}"></i></div><small data-at="${a.id}"></small>` : ''}</div></div>`; };
      return `<div class="ahd"><b>${n} / ${N}</b><div class="ab"><i style="width:${n / N * 100}%"></i></div></div>` +
        (todo.length ? `<div class="sec" style="margin-top:0">À débloquer</div><div class="ag">${todo.map(card).join('')}</div>` : '') +
        (done.length ? `<div class="sec">Débloqués</div><div class="ag">${done.map(card).join('')}</div>` : '');
    },
    update(el) {
      for (const [id, f] of Object.entries(ACHP)) { const i = el.querySelector(`[data-ap="${id}"]`); if (!i) continue; const [v, goal, fmt] = f(); i.style.width = Math.min(100, v / goal * 100) + '%'; const tx = (fmt || (x => nf(x, 0)))(Math.min(v, goal)) + ' / ' + (fmt || (x => nf(x, 0)))(goal); const sm = el.querySelector(`[data-at="${id}"]`); if (sm.textContent !== tx) sm.textContent = tx; }
    },
  },
  log: {
    key: () => (S.log ? S.log.length + ':' + (S.log[0] && S.log[0].t) : 0),
    build() {
      return `<div class="sec" style="margin-top:0">Journal de bord</div><ul class="log">${(S.log || []).map(l => `<li class="${l.kind}"><time>${fShort(l.t)}</time><span>${l.kind === 'j' ? l.txt : esc(l.txt)}</span></li>`).join('')}</ul>`;
    },
    update() {},
  },
};
const totOwn = () => S.own.reduce((a, b) => a + b, 0);
const ACHP = {
  a1: () => [S.M, 10, fT], a2: () => [S.M, 1e3, fT], a3: () => [S.M, 1e5, fT], a4: () => [S.M, 1e7, fT], a5: () => [S.M, 1e9, fT], a6: () => [S.M, 1e11, fT],
  a7: () => [S.clicks, 100], a8: () => [S.clicks, 1000], a9: () => [S.scans, 10], a10: () => [S.scans, 50], a11: () => [S.veinsDone, 10], a12: () => [S.veinsDone, 50],
  a16: () => [totOwn(), 100], a17: () => [totOwn(), 300], a19: () => [C.MIN.filter(m => S.minTot[m.id] >= 1).length, 5],
  a20: () => [Object.keys(S.res).length, 12], a21: () => [Object.keys(S.res).length, 24], a22: () => [S.pets || 0, 10],
  a26: () => [C.sumMin(S), 100], a27: () => [C.sumMin(S), 500], a28: () => [S.minTot.mar, 10], a30: () => [S.pets || 0, 50], a31: () => [S.purrs || 0, 10],
  a33: () => { const b = C.RES.filter(r => r.br === C.CHARS[S.char].branch); return [b.filter(r => S.res[r.id]).length, b.length]; }, a34: () => [S.own.filter(n => n >= 1).length, 10], a35: () => [S.own[0], 100], a36: () => [S.M, C.PHOBOS / 2, fT],
};
const richWord = r => r > 5 ? 'signal très fort' : r > 3.5 ? 'signal fort' : 'signal moyen';
function set(el, k, v) { const n = el.querySelector(`[data-u="${k}"]`); if (n && n.textContent !== v) n.textContent = v; }

/* spectre infrarouge */
const BANDS = { oli: [[1.05, .3, .2]], pyr: [[.95, .24, .09], [1.95, .22, .2]], phy: [[2.8, .4, .06], [1.41, .07, .03]], car: [[3.28, .12, .025], [3.42, .2, .035]], mar: [[.98, .1, .12], [2.0, .08, .25]] };
const BLBL = { oli: [[1.05, '1,05 µm Fe²⁺']], pyr: [[.95, '0,95'], [1.95, '1,95 µm']], phy: [[2.8, '2,8 µm OH'], [1.41, '1,4']], car: [[3.35, '3,3–3,4 µm C–H']], mar: [[.98, '1 µm'], [2.0, '2 µm']] };
function specSVG(v, m) {
  const w = 520, h = 204, l0 = .9, l1 = 3.6, X0 = 40, X1 = w - 12, Y0 = 16, Y1 = h - 30;
  const fx = l => X0 + (l - l0) / (l1 - l0) * (X1 - X0), fy = r => Y1 - (r - .02) / .13 * (Y1 - Y0);
  const base = l => (.065 + .045 * (l - l0) / (l1 - l0)) * (1 - .02 * Math.exp(-(((l - 2.8) / .06) ** 2) / 2));
  let pa = '', pb = '';
  for (let l = l0; l <= l1 + 1e-9; l += .02) {
    pa += (pa ? 'L' : 'M') + fx(l).toFixed(1) + ' ' + fy(base(l)).toFixed(1);
    if (v) { const k = Math.min(1, C.richOf(v, m) / 5); let r = base(l); for (const [c, dpt, wd] of BANDS[v.min]) r *= 1 - dpt * (.5 + .5 * k) * Math.exp(-(((l - c) / wd) ** 2) / 2); if (!m.reveal) r += Math.sin(l * 37 + v.seed) * .0015; pb += (pb ? 'L' : 'M') + fx(l).toFixed(1) + ' ' + fy(r).toFixed(1); }
  }
  let ax = ''; for (const l of [1, 1.5, 2, 2.5, 3, 3.5]) ax += `<line x1="${fx(l)}" x2="${fx(l)}" y1="${Y1}" y2="${Y1 + 4}" stroke="#8a7fb0"/><text x="${fx(l)}" y="${Y1 + 17}" fill="#b7abd6" font-size="12" text-anchor="middle">${String(l).replace('.', ',')}</text>`;
  let bl = ''; if (v) for (const [c, t] of BLBL[v.min]) bl += `<line x1="${fx(c)}" x2="${fx(c)}" y1="${Y0}" y2="${Y1}" stroke="${MINC[v.min].col}" stroke-dasharray="2 3" opacity=".7"/><text x="${Math.min(fx(c) + 4, X1 - 70)}" y="${Y0 + 10}" fill="${MINC[v.min].col}" font-size="12">${t}</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Spectre infrarouge mesuré par MIRS"><line x1="${X0}" x2="${X1}" y1="${Y1}" y2="${Y1}" stroke="#463d70"/><line x1="${X0}" x2="${X0}" y1="${Y0}" y2="${Y1}" stroke="#463d70"/>${ax}<text x="${X1}" y="${h - 1}" fill="#8a7fb0" font-size="12" text-anchor="end">longueur d’onde (µm)</text><text x="6" y="${Y0 + 4}" fill="#8a7fb0" font-size="12">réfl.</text>${bl}<path d="${pa}" fill="none" stroke="#8a7fb0" stroke-width="1.5" stroke-dasharray="4 4"/>${v ? `<path d="${pb}" fill="none" stroke="${MINC[v.min].col}" stroke-width="2.5" stroke-linejoin="round"/>` : ''}</svg>`;
}
function specText(v, m) {
  const x = MINC[v.min];
  if (!m.reveal) return `<b style="color:${x.col}">${esc(x.name)}</b> : absorption à ${esc(x.band)}. Richesse estimée : ${richWord(C.richOf(v, m)).replace('signal ', '')}. Le réseau de diffraction (recherche Optique) donnera la valeur exacte.`;
  return `<b style="color:${x.col}">${esc(x.name)}</b> : absorption à ${esc(x.band)}. Richesse ×${nf(C.richOf(v, m), 1)}, ce qui donne +${nf(C.BAL.veinK * C.richOf(v, m) * 100, 0)} % à toute la production pendant l’exploitation.`;
}

let built = '';
function renderTab(force) {
  const T = TABS[tab], el = $('tabBody'), ended = !!(S && S.end) && ['mach', 'upg', 'res'].includes(tab), k = tab + '#' + T.key() + ended;
  if (force || k !== built) { el.innerHTML = (ended ? '<p class="endnote">Mission terminée : Phobos est sur Terre, il n’y a plus rien à acheter.</p>' : '') + T.build(); built = k; }
  el.classList.toggle('ended', ended);
  T.update(el);
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b)); b.classList.remove('new'); renderTab(true); });
$('tabBody').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || !S) return; au();
  if (t.dataset.q) { qty = t.dataset.q === 'max' ? 'max' : +t.dataset.q; renderTab(true); }
  else if (t.dataset.buy) { const i = +t.dataset.buy, { q } = machCost(i); if (!C.buyMach(S, i, q)) nope(t); }
  else if (t.dataset.upg) { if (!C.buyUpg(S, t.dataset.upg)) nope(t); }
  else if (t.dataset.res) { if (!C.buyRes(S, t.dataset.res)) nope(t); }
  else if (t.dataset.vein) { sel = +t.dataset.vein; renderTab(true); }
  handleEvents(false); renderTab(); updateHUD();
});
function nope(b) { b.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 160 }); }

function updateHUD() {
  const m = C.M(S), p = C.prod(S, m);
  const dr = digRate(), tot = p + dr.me + dr.team;
  $('sR').textContent = fT(S.R); $('sP').textContent = '+' + fT(tot) + '/s';
  const pk = $('sPk'), share = tot > 0 ? (dr.me + dr.team) / tot * 100 : 0;
  $('sP').classList.toggle('dig', share >= 1);
  if (dr.me + dr.team > 0) { pk.hidden = false; pk.textContent = 'dont pioche : ' + (dr.me > 0 ? 'vous +' + fT(dr.me) + '/s' : '') + (dr.me > 0 && dr.team > 0 ? ' · ' : '') + (dr.team > 0 ? 'équipe +' + fT(dr.team) + '/s' : '') + ' (' + (share < 1 ? '< 1' : nf(share, 0)) + ' %)'; } else pk.hidden = true;
  $('sD').textContent = fN(S.D); $('sDr').textContent = '+' + fN(C.dRate(S, m)) + ' /s';
  if (!$('mn-oli')) $('sMin').innerHTML = C.MIN.map(x => `<span class="mn" id="mn-${x.id}" title="${esc(x.name)}">${mimg(x.id)}<b></b></span>`).join('');
  C.MIN.forEach(x => { const b = $('mn-' + x.id).lastChild, v = String(S.min[x.id]); if (b.textContent !== v) b.textContent = v; });
  $('chapName').textContent = 'Chapitre ' + S.chapter + ' · ' + C.CHAP[S.chapter].name;
  const pc = S.M / C.PHOBOS * 100;
  $('pct').textContent = 'Phobos extrait : ' + (pc >= 100 ? '100 %' : pc < 1e-6 ? 'moins de 0,000001 %' : pc.toLocaleString('fr-FR', { maximumSignificantDigits: 3, minimumSignificantDigits: 3 }) + ' %');
  $('progFill').style.width = Math.min(100, S.M / C.PHOBOS * 100) + '%'; $('progM').textContent = fT(S.M);
  $('progP').textContent = '(' + (pc >= 100 ? '100' : pc < 1e-6 ? '< 0,000001' : pc.toLocaleString('fr-FR', { maximumSignificantDigits: 2, minimumSignificantDigits: 2 })) + ' %)';
  const ch = S.chapter, nx = C.CHAP[ch + 1];
  if (nx) { const a0 = C.CHAP[ch].at; $('chapFill').style.width = Math.min(100, (S.M - a0) / (nx.at - a0) * 100) + '%'; $('chapL').textContent = 'Chapitre ' + (ch + 1) + ' « ' + nx.name + ' » à ' + fT(nx.at); }
  else { $('chapFill').style.width = '100%'; $('chapL').textContent = 'Mission accomplie'; }
  $('achC').textContent = 'Succès ' + C.achCount(S) + ' / ' + C.ACH.length;
  notifyCheck();
  const b = $('bScan'), mx = C.scanMax(S), cd = S.scanCD;
  b.classList.toggle('wait', cd > 0); b.classList.toggle('auto', m.auto);
  $('scanFill').style.transform = `scaleX(${cd > 0 ? 1 - cd / mx : 1})`;
  $('scanLbl').textContent = cd > 0 ? 'MIRS en recharge · ' + Math.ceil(cd) + ' s' : 'Scanner avec MIRS';
  $('scanSub').textContent = m.auto ? 'Balayage automatique activé' : 'Filons ouverts : ' + C.activeVeins(S) + ' / ' + C.veinCap(S) + ' · touche S';
  // marqueurs de filons
  const ov = $('ov'), live = new Set();
  if (S.end || endT >= 0 || S.t > 45) $('hint').style.opacity = 0;
  if (!S.end && endT < 0) for (const v of S.veins) if (v.found) {
    live.add('vm' + v.id); let el = document.getElementById('vm' + v.id);
    if (!el) { el = document.createElement('div'); el.className = 'vm'; el.id = 'vm' + v.id; el.innerHTML = mimg(v.min) + '<span class="tag"><span class="tx"></span><span class="lb"><i></i></span></span>'; ov.appendChild(el); }
    el.style.color = MINC[v.min].col; el.style.setProperty('--vc', MINC[v.min].col); el.style.left = (v.x * 100) + '%'; el.style.top = ((hy(v.x * W) + 9) / H * 100) + '%';
    el.classList.toggle('sel', v.id === sel);
    const tg = m.reveal ? '×' + nf(C.richOf(v, m), 1) : '×?';
    const tgEl = el.querySelector('.tx'); if (tgEl.textContent !== tg) tgEl.textContent = tg;
    el.querySelector('.lb i').style.width = (100 * v.life / v.max) + '%';
  }
  ov.querySelectorAll('.vm').forEach(el => { if (!live.has(el.id)) el.remove(); });
  layoutTags(ov);
  if (endT < 0) document.title = fT(S.M) + ' · MMX';
}

/* étiquettes de filons : on les étage pour qu'elles ne se chevauchent jamais */
function layoutTags(ov) {
  const VW = ov.clientWidth, VH = ov.clientHeight; if (!VW) return;
  const items = [...ov.querySelectorAll('.vm')].map(el => { const tg = el.querySelector('.tag'); return { el, cx: parseFloat(el.style.left) / 100 * VW, top: parseFloat(el.style.top) / 100 * VH, w: tg.offsetWidth, h: tg.offsetHeight }; }).sort((a, b) => a.cx - b.cx);
  const placed = [], hit = (r) => placed.some(p => r.l < p.r + 4 && r.r > p.l - 4 && r.t < p.b + 3 && r.b > p.t - 3);
  for (const it of items) {
    const rh = it.h + 4, dys = [24, 24 + rh, 24 + 2 * rh, 24 + 3 * rh], dxs = [0, 10, -10, 22, -22, 36, -36];
    let best = null;
    for (const dx of dxs) {
      for (const dy of dys) {
        const l = it.cx + dx - it.w / 2, t = it.top + dy, r = { l, r: l + it.w, t, b: t + it.h };
        if (r.l < 2 || r.r > VW - 2 || r.t < 2 || r.b > VH - 2 || hit(r)) continue;
        best = { dx, dy, r }; break;
      }
      if (best) break;
    }
    if (!best) { const dy = Math.min(24, VH - 2 - it.h - it.top), l = Math.min(Math.max(it.cx - it.w / 2, 2), VW - 2 - it.w); best = { dx: l + it.w / 2 - it.cx, dy, r: { l, r: l + it.w, t: it.top + dy, b: it.top + dy + it.h } }; }
    placed.push(best.r);
    it.el.style.setProperty('--dx', best.dx + 'px'); it.el.style.setProperty('--dy', best.dy + 'px'); it.el.style.zIndex = best.dy < 0 ? 11 : 10;
  }
}

/* ---------- pause ---------- */
function setPause(on) {
  if (!S || (S.end && on)) return;
  if (on && !S.paused) S.pauses = (S.pauses || 0) + 1;
  S.paused = on; clearInterval(holdIv); holdIv = null;
  $('pauseOv').hidden = !on; $('bPause').setAttribute('aria-pressed', on); $('bPause').textContent = on ? 'Reprendre' : 'Pause';
  if (on) save();
}
$('bPause').onclick = () => setPause(!(S && S.paused));
$('bPlay').onclick = () => setPause(false);
$('pauseOv').addEventListener('pointerdown', e => e.stopPropagation());

/* ---------- boucle ---------- */
let last = performance.now(), acc = 0, uiAcc = 0, saveAcc = 0, T0 = 0;
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now; if (!(S && S.paused)) T0 += dt;
  if (S) {
    if (S.paused) { uiAcc += dt; if (uiAcc > .25) { uiAcc = 0; updateHUD(); renderTab(); } draw(T0, 0); requestAnimationFrame(loop); return; }
    if (capTimer > 0) { capTimer -= dt; if (capTimer <= 0) hideCap(); }
    if (introT >= 0) updIntro(dt);
    else { acc += dt; while (acc >= .1) { acc -= .1; C.tick(S, .1); } }
    if (S.ev.length) handleEvents(false);
    uiAcc += dt; if (uiAcc > .25) { uiAcc = 0; updateHUD(); renderTab(); }
    saveAcc += dt; if (saveAcc > 10) { saveAcc = 0; save(); }
    if (endT >= 0) { endT += dt; if (endT < 20) updOutro(dt); if (endT > 13 && !$('dlg').classList.contains('show') && !S.endShown) { S.endShown = true; save(); showEnd(); } }
    draw(T0, dt);
  } else { cx.drawImage(bg, 0, 0); }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

/* ---------- écrans ---------- */
function drawPortrait(c, id) {
  const g = c.getContext('2d'); X = g; const w = c.width, h = c.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(x, y, pick(['#2e2950', '#40386a', '#7a5f8c'], y / h * 2.2, x, y));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - 33, dy = y - 26, q = dx * dx + dy * dy; if (q < 15 * 15) px(x, y, pick([P.m4, P.m3, P.m2, P.m1], 2 - dy / 10 - dx / 14, x, y)); }
  for (let x = 0; x < w; x++) { const gy = 21 + Math.round(Math.sin(x * .4) * .6); for (let y = gy; y < h; y++) px(x, y, y === gy ? (x > 16 ? P.m1 : P.l3) : pick([P.tun, P.l6, P.l5], 2 - (y - gy) * .3 + x / 40, x, y)); }
  [[3, 4], [12, 2], [26, 6], [36, 3], [8, 9]].forEach(([x, y]) => px(x, y, P.wh));
  const rows = SPR[id]; spr(Math.round(w / 2 - 4.5) - 6, 21 - rows.length, rows, false, HELM[id]);
  X = cx;
}
function showStart() {
  const sv = loadSave();
  $('resume').innerHTML = sv && !sv.end ? `<div class="row2" style="margin:-4px 0 18px"><button class="btn pri" id="bResume">Reprendre la mission de ${esc(C.CHARS[sv.char].name)} · ${fT(sv.M)} extraites</button></div><p class="small" style="margin:-8px 0 12px">Ou recommencez avec un nouvel équipier :</p>` : '';
  $('chars').innerHTML = Object.values(C.CHARS).map(ch => `<div class="ch"><canvas width="40" height="26" data-por="${ch.id}"></canvas><div class="in"><h3>${esc(ch.name)}</h3><div class="rl">${esc(ch.role)}</div><p>${esc(ch.pitch)}</p><ul>${ch.perks.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div><button class="go" data-pick="${ch.id}">Débarquer avec ${esc(ch.name)}</button></div>`).join('');
  document.querySelectorAll('[data-por]').forEach(c => drawPortrait(c, c.dataset.por));
  const hd = loadHist().filter(x => x.done); $('hist').innerHTML = hd.length ? `<div class="sec">Missions accomplies · ${hd.length}</div><p class="small" style="margin:0">${hd.slice(0, 5).map(x => `${esc(C.CHARS[x.char] ? C.CHARS[x.char].name : '?')} en ${fTime(x.t)}`).join(' · ')}${hd.length > 1 ? ' — meilleur temps : ' + fTime(Math.min(...hd.map(x => x.t))) : ''}</p>` : '';
  $('start').classList.add('show');
  if (sv && !sv.end) $('bResume').onclick = () => { begin(sv); };
}
$('chars').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (!b) return; const s = C.newState(b.dataset.pick); s.log = []; begin(s, true); });
function begin(s, fresh) {
  au(); if (AU.mus) music(true);
  seen.upg.clear(); seen.res.clear(); seen.mach = 0; document.querySelectorAll('[data-tab].new').forEach(b => b.classList.remove('new'));
  S = s; S.log = S.log || []; endT = S.end ? 99 : -1; sel = null; caps.length = parts.length = dents.length = 0; scanFx = null; initCrew(); bgKey = '';
  Object.assign(cat, { x: 70, tx: 70, y: 0, vy: 0, mode: 'sit', t: 3, vis: !S.end, sniff: null, sniffCD: 45, hold: !!S.pebble, pet: 0, perch: 0, after: null, goPerch: false }); introT = -1; hideCap(); $('view').classList.remove('cine'); $('skip').hidden = true;
  if (S.end) for (const id in crew) crew[id].out = false;
  $('start').classList.remove('show'); $('hint').style.opacity = 1; lastHint = 0;
  if (!S.gid) S.gid = Date.now();
  if (fresh) { log('Orbite de Mars. La mission MMX descend vers Phobos avec un passager clandestin : Technochat, sacré de Birmanie.', 's'); log('<b>' + esc(C.CHARS[S.char].name) + ' :</b> ' + esc(JOUR[S.char][0]), 'j'); startIntro(); }
  else if (s.savedAt) {
    const gap = Math.min(7200, (Date.now() - s.savedAt) / 1000);
    if (gap > 30 && !S.paused) { const m0 = S.M, n = Math.min(720, Math.ceil(gap / 10)); for (let i = 0; i < n && !S.end; i++) C.tick(S, gap / n); handleEvents(true); toast('Pendant votre absence (' + fShort(gap) + ') : +' + fT(S.M - m0) + ' extraites', P.gold); }
  }
  setPause(!!S.paused);
  tab = 'mach'; document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x.dataset.tab === 'mach'));
  renderTab(true); updateHUD(); save();
}
function dialog(html) { $('dlgBody').innerHTML = html; $('dlg').classList.add('show'); }
$('dlg').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (e.target === $('dlg')) { $('dlg').classList.remove('show'); return; } if (!b) return;
  const a = b.dataset.d; $('dlg').classList.remove('show');
  if (a === 'new') { try { localStorage.removeItem(KEY); } catch (_) {} S = null; showStart(); }
  else if (a === 'confirmNew') dialog(`<h2>Recommencer la mission ?</h2><p class="small">La partie en cours sera effacée de ce navigateur.</p><div class="row2"><button class="btn pri" data-d="new">Oui, recommencer</button><button class="btn" data-d="close">Annuler</button></div>`);
  else if (a === 'quit') {
    save(); clearInterval(holdIv); holdIv = null; S = null; introT = -1; endT = -1; hideCap();
    $('view').classList.remove('cine'); $('skip').hidden = true; $('pauseOv').hidden = true; $('bPause').setAttribute('aria-pressed', false); $('bPause').textContent = 'Pause';
    $('ov').innerHTML = ''; $('toasts').innerHTML = ''; document.title = 'MMX · Phobos'; music(false); showStart();
  }
  else if (a === 'stats') showStats();
  else if (a === 'arch') { archive(true); showStats(); toast('Statistiques enregistrées dans le carnet', P.gold); }
  else if (a === 'copy') { const t = statsText(curStats); const done = () => { showStats(); toast('Résumé copié', P.gold); }; try { navigator.clipboard.writeText(t).then(done, () => showCopy(t)); } catch (_) { showCopy(t); } }
  else if (a === 'dl') { try { const u = URL.createObjectURL(new Blob([statsText(curStats)], { type: 'text/plain;charset=utf-8' })); const l = document.createElement('a'); l.href = u; l.download = 'mission-mmx-phobos-' + new Date(curStats.date).toISOString().slice(0, 10) + '.txt'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); } catch (_) { showCopy(statsText(curStats)); } showStats(); }
  else if (a === 'clearHist') { store(HKEY, '[]'); showStats(); }
  else if (a === 'save') { save(); toast('Partie sauvegardée', P.good || P.gold); }
});
$('bMenu').onclick = () => dialog(`<h2>Menu</h2><p class="small">La partie se sauvegarde toute seule dans ce navigateur, toutes les 10 secondes. Hors ligne, les machines continuent de creuser (jusqu’à 2 h).</p>
<p class="small">Astuce : maintenez le doigt ou la souris sur le sol pour creuser en continu. La touche S lance un scan MIRS, la touche P met le jeu en pause.</p>
<p class="small">MMX (Martian Moons eXploration) est une vraie mission de la JAXA vers Phobos, avec l’instrument MIRS fourni par la France. Miner toute la lune, en revanche, est pure fiction.</p>
<p class="small">Version du ${esc((document.querySelector('meta[name=mmx-build]') || {}).content || '?')}</p>
<div class="row2"><button class="btn" data-d="stats">Statistiques</button><button class="btn" data-d="save">Sauvegarder</button><button class="btn" data-d="confirmNew">Nouvelle partie</button><button class="btn" data-d="quit">Quitter le jeu</button><button class="btn pri" data-d="close">Fermer</button></div>`);
$('bSnd').onclick = e => { AU.on = !AU.on; e.currentTarget.setAttribute('aria-pressed', AU.on); savePrefs(); if (AU.on) { au(); sfx.buy(); } };
$('bMus').onclick = e => { AU.mus = !AU.mus; e.currentTarget.setAttribute('aria-pressed', AU.mus); savePrefs(); music(AU.mus); if (S) toast(AU.mus ? 'Musique d’ambiance activée' : 'Musique d’ambiance coupée', P.lilac || P.l3); };
$('bSnd').setAttribute('aria-pressed', AU.on); $('bMus').setAttribute('aria-pressed', AU.mus);
/* ---------- statistiques et carnet de missions ---------- */
const HKEY = 'mmx2-history';
function loadHist() { try { const h = JSON.parse(fetchS(HKEY) || '[]'); return Array.isArray(h) ? h : []; } catch (e) { return []; } }
function statsOf(s) { return { gid: s.gid || 0, date: Date.now(), char: s.char, done: !!s.end, t: s.t, M: s.M, clicks: s.clicks, scans: s.scans, veins: s.veinsDone, min: Object.assign({}, s.minTot), res: Object.keys(s.res).length, ach: Object.keys(s.ach).length, pets: s.pets || 0, mach: s.own.reduce((a, b) => a + b, 0), chapT: Object.assign({}, s.chapT || {}) }; }
function archive() { if (!S) return; const st = statsOf(S), h = loadHist().filter(x => !(st.gid && x.gid === st.gid)); h.unshift(st); store(HKEY, JSON.stringify(h.slice(0, 30))); }
let curStats = null;
const fDate = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function statsText(st) {
  const ch = C.CHARS[st.char], L = [`MMX · Mission Phobos — ${ch.name} (${ch.role})`, `${fDate(st.date)} · ${st.done ? 'mission accomplie' : 'mission en cours'}`, '',
    `Durée : ${fTime(st.t)}`, `Extrait : ${fT(st.M)} (${(st.M / C.PHOBOS * 100).toLocaleString('fr-FR', { maximumSignificantDigits: 3, minimumSignificantDigits: 3 })} % de Phobos)`,
    `Coups de pioche : ${nf(st.clicks, 0)}`, `Scans MIRS : ${nf(st.scans, 0)}`, `Filons épuisés : ${nf(st.veins, 0)}`, `Machines : ${nf(st.mach, 0)}`,
    `Recherches : ${st.res} / ${C.RES.length}`, `Succès : ${st.ach} / ${C.ACH.length}`, `Caresses à Technochat : ${nf(st.pets, 0)}`, '', 'Échantillons :'];
  C.MIN.forEach(m => L.push(`  ${m.name} : ${nf(st.min[m.id] || 0, 0)}`));
  const cs = Object.entries(st.chapT || {}); if (cs.length) { L.push('', 'Chapitres atteints :'); cs.forEach(([k, v]) => L.push(`  ${k}. ${C.CHAP[k].name} : ${fShort(v)}`)); }
  return L.join('\n');
}
function showCopy(t) { dialog(`<h2>Copier le résumé</h2><p class="small">Sélectionnez le texte puis copiez-le.</p><textarea readonly style="width:100%;height:260px;background:var(--bg2);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px;font:13px/1.5 Nunito,sans-serif">${esc(t)}</textarea><div class="row2"><button class="btn pri" data-d="stats">Retour</button></div>`); const ta = $('dlgBody').querySelector('textarea'); ta.focus(); ta.select(); }
function showStats() {
  curStats = S ? statsOf(S) : null; const h = loadHist(), st = curStats, inApp = /; wv\)/.test(navigator.userAgent) || (() => { try { return window.self !== window.top; } catch (_) { return true; } })();
  let html = '<h2>Statistiques</h2>';
  if (st) {
    const tot = Object.values(st.min).reduce((a, b) => a + b, 0);
    html += `<p class="small">${esc(C.CHARS[st.char].name)} · ${st.done ? 'mission accomplie' : 'mission en cours'}</p><div class="sg"><div><b>${fTime(st.t)}</b>durée</div><div><b>${fT(st.M)}</b>extraites</div><div><b>${nf(st.clicks, 0)}</b>coups de pioche</div><div><b>${nf(st.scans, 0)}</b>scans MIRS</div><div><b>${nf(st.veins, 0)}</b>filons épuisés</div><div><b>${nf(tot, 0)}</b>échantillons</div><div><b>${st.res} / ${C.RES.length}</b>recherches</div><div><b>${st.ach} / ${C.ACH.length}</b>succès</div><div><b>${nf(st.pets, 0)}</b>caresses</div></div>`;
    const cs = Object.entries(st.chapT || {}); if (cs.length) html += `<p class="small">Chapitres : ${cs.map(([k, v]) => `${k} à ${fShort(v)}`).join(' · ')}</p>`;
    html += `<div class="row2" style="margin-top:8px"><button class="btn pri" data-d="arch">Enregistrer dans le carnet</button><button class="btn" data-d="copy">Copier le résumé</button>${inApp ? '' : '<button class="btn" data-d="dl">Télécharger (.txt)</button>'}</div>`;
  }
  html += `<div class="sec">Carnet de missions · ${h.length}</div>` + (h.length ? `<ul class="log">${h.map(x => `<li><time>${esc(new Date(x.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))}</time><span><b>${esc(C.CHARS[x.char] ? C.CHARS[x.char].name : '?')}</b> · ${x.done ? 'accomplie en ' + fTime(x.t) : 'en cours, ' + fT(x.M) + ' après ' + fShort(x.t)} · ${x.ach} succès · ${nf(Object.values(x.min || {}).reduce((a, b) => a + b, 0), 0)} échantillons</span></li>`).join('')}</ul>` : '<p class="small">Aucune mission enregistrée pour l’instant. Les missions terminées s’y ajoutent toutes seules.</p>');
  html += `<div class="row2">${h.length ? '<button class="btn" data-d="clearHist">Vider le carnet</button>' : ''}<button class="btn pri" data-d="close">Fermer</button></div>`;
  dialog(html);
}
function showEnd() {
  const tot = Object.values(S.minTot).reduce((a, b) => a + b, 0);
  dialog(`<h2>Phobos a été entièrement ramené sur Terre</h2><p class="small">${esc(JOUR[S.char][7])} — ${esc(C.CHARS[S.char].name)}</p><p class="small">Technochat, lui, a gardé un souvenir : le dernier galet de Phobos.</p>
  <div class="sg"><div><b>${fTime(S.t)}</b>durée de la mission</div><div><b>10,6 Tt</b>extraites et expédiées</div><div><b>${nf(S.clicks, 0)}</b>coups de pioche</div><div><b>${nf(S.scans, 0)}</b>scans MIRS</div><div><b>${nf(S.veinsDone, 0)}</b>filons épuisés</div><div><b>${nf(tot, 0)}</b>échantillons</div><div><b>${Object.keys(S.res).length} / ${C.RES.length}</b>recherches</div><div><b>${C.achCount(S)} / ${C.ACH.length}</b>succès</div><div><b>${nf(S.pets || 0, 0)}</b>caresses à Technochat</div></div>
  <p class="small">Les statistiques de cette mission sont enregistrées dans votre carnet de missions.</p>
  <div class="row2"><button class="btn pri" data-d="new">Nouvelle mission</button><button class="btn" data-d="stats">Statistiques détaillées</button><button class="btn" data-d="close">Contempler Mars</button></div>`);
}
// repères de chapitres sur la barre
$('achC').onclick = () => { const b = document.querySelector('[data-tab="ach"]'); if (b) b.click(); };
$('achImg').src = achImg();
const achQ = []; let achBusy = false;
function achShow(a) { achQ.push(a); if (!achBusy) achNext(); }
function achNext() { const a = achQ.shift(); if (!a) { achBusy = false; return; } achBusy = true; $('achN').textContent = a.name; $('achD').textContent = a.desc; $('achPop').classList.add('show'); setTimeout(() => { $('achPop').classList.remove('show'); setTimeout(achNext, 500); }, 3200); }
// logo
{ const g = $('logo').getContext('2d'); X = g; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = ((x - 8) / 7) ** 2 + ((y - 8) / 5.5) ** 2; if (q < 1) px(x, y, q > .8 ? P.ink : pick([P.l6, P.l5, P.l4, P.l3, P.l2], 4 - (x + y) / 6, x, y)); } px(5, 8, P.l6); px(6, 8, P.l6); px(5, 9, P.l5); X = cx; }

initCrew();
renderBG(0, 0);
showStart();
window.MMX = { state: () => S, handle: () => handleEvents(true), cat: () => ({ ...cat, box: catBox() }), moveCat: x => { cat.x = cat.tx = x; cat.mode = "sit"; cat.t = 30; }, crew: () => crew };
requestAnimationFrame(loop);
}
