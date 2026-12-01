const C = require('./core.js');
function fmt(t) { return (t / 60).toFixed(1) + ' min'; }
function eff(s, cps) { const m = C.mods(s); return C.prod(s, m) + (cps + 2 * m.wrate * m.workers * C.BAL.workerK) * C.clickBase(s, m) * 1.6; }
function play(char, seed, style) {
  const s = C.newState(char, seed); const dt = 0.5; const marks = [];
  let clickAcc = 0;
  while (!s.end && s.t < 4 * 3600) {
    const cps = style.cps(s.t);
    clickAcc += cps * dt;
    while (clickAcc >= 1) { clickAcc--; const fv = s.veins.find(v => v.found); const x = fv && Math.random() < style.veinClick ? fv.x : Math.random(); C.click(s, x); }
    if (style.scan && s.scanCD <= 0 && Math.random() < 0.5) C.scan(s);
    // recherche
    let did = true; while (did) { did = false; const av = C.RES.filter(r => C.resCan(s, r)).sort((a, b) => C.resCost(s, a) - C.resCost(s, b)); if (av.length) { C.buyRes(s, av[0].id); did = true; } }
    // achats R
    for (let guard = 0; guard < 50; guard++) {
      const base = eff(s, cps); const opts = [];
      for (let i = 0; i < C.MACH.length; i++) if (C.machVisible(s, i)) { const c = C.cost(i, s.own[i]); s.own[i]++; const g = eff(s, cps) - base; s.own[i]--; opts.push({ c, v: g / c, buy: () => C.buyMach(s, i, 1) }); }
      for (const u of C.upgAvail(s)) { const c = C.upgCost(s, u); let g; if (u.eff.d) { g = (c < 30 * base) ? 1e99 : 0; } else { s.upg[u.id] = 1; g = eff(s, cps) - base; delete s.upg[u.id]; } opts.push({ c, v: g / c, buy: () => C.buyUpg(s, u.id) }); }
      if (!opts.length) break;
      opts.sort((a, b) => b.v - a.v); const best = opts[0];
      if (best.c <= s.R) { best.buy(); continue; }
      const wait = (best.c - s.R) / Math.max(base, 1e-9);
      const alt = opts.find(o => o.c <= s.R && o.v >= best.v * 0.4);
      if (wait > style.patience && alt) { alt.buy(); continue; }
      break;
    }
    C.tick(s, dt); s.ev.length = 0;
    if (marks.length < s.chapter) marks.push(fmt(s.t));
    if (process.env.DBG && Math.round(s.t*2)%20==0) console.log(s.t, s.R.toExponential(2), s.M.toExponential(2), C.prod(s).toExponential(2), C.clickBase(s).toExponential(2), s.own.join(","), Object.keys(s.upg).length, Object.keys(s.res).join(""));
  }
  return { t: s.t, marks, res: Object.keys(s.res).length, own: s.own.join(','), min: JSON.stringify(s.minTot) };
}
const styles = {
  actif: { cps: t => (t < 900 ? 4 : t < 2400 ? 2 : 1), veinClick: 0.7, scan: true, patience: 40 },
  chill: { cps: t => (t < 600 ? 2.5 : t < 2400 ? 1 : 0.3), veinClick: 0.4, scan: true, patience: 90 },
};
for (const st of Object.keys(styles)) for (const ch of ['cassandre', 'robin', 'karim']) {
  const r = play(ch, +(process.env.SEED||12345), styles[st]);
  console.log(st.padEnd(6), ch.padEnd(10), fmt(r.t).padEnd(10), 'chap:', r.marks.join(' | '), ' res', r.res, ' own', r.own);
}
if (process.env.LAZY) { for (const ch of ['cassandre','robin','karim']) { const r = play(ch, 5, { cps: t => (t < 300 ? 2 : 0.1), veinClick: 0, scan: false, patience: 200 }); console.log('lazy', ch, fmt(r.t), r.marks.join(' | ')); } }
