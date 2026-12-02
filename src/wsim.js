const C = require('./core.js');
for (const ch of ['cassandre','robin','karim']) {
  const s = C.newState(ch, 777); let acc = 0; const T = {};
  while (!s.end && s.t < 7200) {
    acc += (s.t < 600 ? 2.5 : s.t < 2400 ? 1 : .3) * .5; while (acc >= 1) { acc--; C.click(s, Math.random()); }
    if (s.scanCD <= 0) C.scan(s);
    for (let g = 0; g < 30; g++) { let best = null; for (let i = 0; i < 10; i++) if (C.machVisible(s, i)) { const c = C.cost(i, s.own[i]); const v = C.machRate(s, C.M(s), i) / c; if (!best || v > best.v) best = { i, c, v }; } const ups = C.upgAvail(s).filter(u => C.upgCost(s, u) <= s.R); if (ups.length) { C.buyUpg(s, ups[0].id); continue; } if (best && best.c <= s.R) C.buyMach(s, best.i, 1); else break; }
    for (const r of C.RES) C.buyRes(s, r.id);
    for (const id of ['w1','w2','w3']) { const u = C.UPG.find(x=>x.id===id); if (!T[id+'v'] && u.vis(s)) T[id+'v']=(s.t/60).toFixed(1); if (!T[id] && s.upg[id]) T[id]=(s.t/60).toFixed(1); }
    C.tick(s, .5); s.ev.length = 0;
  }
  console.log(ch, JSON.stringify(T), (s.t/60).toFixed(0));
}
