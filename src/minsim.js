const C = require('./core.js');
const styles = {
  actif: { cps: t => (t < 900 ? 4 : t < 2400 ? 2 : 1), veinClick: 0.7 },
  chill: { cps: t => (t < 600 ? 2.5 : t < 2400 ? 1 : 0.3), veinClick: 0.4 },
  lazy: { cps: t => (t < 300 ? 2 : 0.1), veinClick: 0 },
};
for (const st in styles) for (const ch of ['cassandre', 'robin', 'karim']) {
  const S = styles[st], s = C.newState(ch, 777); let acc = 0; const marks = {};
  const snap = () => Object.values(s.minTot).join('/');
  while (!s.end && s.t < 3 * 3600) {
    acc += S.cps(s.t) * .5; while (acc >= 1) { acc--; const fv = s.veins.find(v => v.found); C.click(s, fv && Math.random() < S.veinClick ? fv.x : Math.random()); }
    if (st !== 'lazy' && s.scanCD <= 0) C.scan(s);
    // achats simples : machine la moins chère en payback
    for (let g = 0; g < 30; g++) { let best = null; for (let i = 0; i < 10; i++) if (C.machVisible(s, i)) { const c = C.cost(i, s.own[i]); const v = C.machRate(s, C.M(s), i) / c; if (!best || v > best.v) best = { i, c, v }; } const ups = C.upgAvail(s).filter(u => C.upgCost(s, u) <= s.R); if (ups.length) { C.buyUpg(s, ups[0].id); continue; } if (best && best.c <= s.R) C.buyMach(s, best.i, 1); else break; }
    for (const r of C.RES) if (C.resOpen(s, r) && !s.res[r.id] && s.D >= C.resCost(s, r)) { if (!marks[r.id + 'D']) marks[r.id + 'D'] = (s.t / 60).toFixed(0) + 'm:' + snap(); if (C.buyRes(s, r.id)) marks[r.id] = (s.t / 60).toFixed(0); }
    C.tick(s, .5); s.ev.length = 0;
  }
  const rq = C.RES.filter(r => r.req).map(r => `${r.id}@${marks[r.id + 'D'] || '-'}→${marks[r.id] || 'X'}`).join(' ');
  console.log(st, ch, (s.t / 60).toFixed(0) + 'min', 'tot', snap(), '\n   ', rq);
}
