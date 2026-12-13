import { randomInt } from "node:crypto";
// RNG: crypto.randomInt (CSPRNG). Tidak ada kemenangan terjamin; hasil murni acak berbobot.
const pick = t => { let s = 0; for (const [, w] of t) s += w; let r = randomInt(s); for (const [x, w] of t) { if (r < w) return x; r -= w; } };
const ORB = [["2",40],["3",25],["4",15],["5",10],["6",6],["8",4],["10",3],["15",2],["25",1]];
const isOrb = x => /^m\d/.test(x);
const mjw = (a) => a;
export const GAMES = {
  olympus: { name: "GATES OF OLYMPUS – DEMO", desc: "Cluster 6x5, tumble, orb pengali petir.", type: "cluster", cols: 6, rows: 5, k: 1.1775, orb: [.012, .04], fsn: 10,
    w: [["gem1",30],["gem2",27],["gem3",24],["gem4",21],["ring",16],["crown",12],["chalice",9],["zeus",6],["sc",3]],
    pay: { gem1:[.1,.25,1], gem2:[.15,.4,1.5], gem3:[.2,.5,2], gem4:[.3,.7,3], ring:[.5,1.2,5], crown:[.8,2,8], chalice:[1,3,12], zeus:[2.5,8,40] } },
  sweet: { name: "SWEET BONANZA – DEMO", desc: "Cluster 6x5, tumble, bom pengali di putaran gratis.", type: "cluster", cols: 6, rows: 5, k: 1.937, orb: [0, .05], fsn: 10,
    w: [["apple",30],["plum",28],["grape",26],["banana",24],["heart",18],["round",14],["square",10],["sc",3]],
    pay: { apple:[.1,.25,1], plum:[.15,.35,1.5], grape:[.2,.5,2], banana:[.25,.7,2.5], heart:[.4,1.2,5], round:[.6,2,8], square:[1,3,15] } },
  mw1: { name: "MAHJONG WAYS 1 – DEMO", desc: "Ways 5x4, tumble, pengali naik tiap kombinasi.", type: "ways", cols: 5, rows: 4, k: 0.4613, bm: [1,2,3,5], fm: [2,4,6,10], fsn: 8,
    w: [["bam",30],["cir",28],["man",26],["dong",22],["zhong",14],["fa",10],["bai",7],["wd",4],["sc",3]],
    pay: { bam:[.02,.05,.15], cir:[.03,.06,.2], man:[.04,.08,.25], dong:[.05,.1,.3], zhong:[.08,.2,.6], fa:[.12,.35,1], bai:[.2,.6,2] } },
  mw2: { name: "MAHJONG WAYS 2 – DEMO", desc: "Ubin merah-emas, pengali besar & putaran gratis.", type: "ways", cols: 5, rows: 4, k: 0.473, bm: [1,2,3,5], fm: [2,4,8,16], fsn: 8,
    w: [["bam",28],["cir",27],["man",25],["dong",21],["zhong",15],["fa",11],["bai",8],["wd",4],["sc",3]],
    pay: { bam:[.02,.05,.15], cir:[.03,.07,.2], man:[.04,.09,.25], dong:[.05,.11,.3], zhong:[.09,.22,.7], fa:[.14,.4,1.2], bai:[.25,.7,2.5] } },
  mbs: { name: "MAHJONG BLACK SCATTER – DEMO", desc: "Ubin hitam-emas, scatter membayar + putaran gratis.", type: "ways", cols: 5, rows: 4, k: 0.3819, bm: [1,2,3,5], fm: [2,4,8,16], fsn: 10, scp: [1,4,15],
    w: [["bam",28],["cir",27],["man",25],["dong",21],["zhong",15],["fa",11],["bai",8],["wd",4],["sc",4]],
    pay: { bam:[.02,.05,.15], cir:[.03,.07,.2], man:[.04,.09,.25], dong:[.05,.11,.3], zhong:[.09,.22,.7], fa:[.14,.4,1.2], bai:[.25,.7,2.5] } }
};
const gen1 = (g, fs, c) => { const p = g.orb ? g.orb[fs ? 1 : 0] : 0; if (p && randomInt(10000) < p * 1e4) return "m" + pick(ORB);
  return pick(g.type === "ways" && (c === 0 || c === g.cols - 1) ? g.w.filter(x => x[0] !== "wd") : g.w); };
function cl(g, cols) {
  const n = {}; cols.forEach(c => c.forEach(x => n[x] = (n[x] || 0) + 1)); let pay = 0; const win = [], pos = new Set();
  for (const s in g.pay) { const k = n[s] || 0; if (k >= 8) { pay += g.pay[s][k >= 12 ? 2 : k >= 10 ? 1 : 0]; win.push(s); } }
  if (win.length) cols.forEach((c, ci) => c.forEach((x, ri) => { if (win.includes(x)) pos.add(ci * g.rows + ri); }));
  return { pay, pos };
}
function wy(g, cols) {
  let pay = 0; const pos = new Set();
  for (const s in g.pay) {
    let ways = 1, len = 0;
    for (const c of cols) { const k = c.filter(x => x === s || x === "wd").length; if (!k) break; ways *= k; len++; }
    if (len >= 3) { pay += g.pay[s][len - 3] * ways; cols.forEach((c, ci) => { if (ci < len) c.forEach((x, ri) => { if (x === s || x === "wd") pos.add(ci * g.rows + ri); }); }); }
  }
  return { pay, pos };
}
export function play(id, bet, fs) {
  const g = GAMES[id], cap = 5000 * bet; let cols = Array.from({ length: g.cols }, (_, c) => Array.from({ length: g.rows }, () => gen1(g, fs, c)));
  const scat = cols.flat().filter(x => x === "sc").length, steps = []; let total = 0, msum = 0, mi = 0;
  if (g.scp && scat >= 3) total += g.scp[Math.min(scat, 5) - 3] * bet * g.k;
  for (let n = 0; n < 30; n++) {
    const ev = g.type === "cluster" ? cl(g, cols) : wy(g, cols), step = { grid: cols.map(c => [...c]) };
    if (!ev.pay) { steps.push(step); break; }
    if (g.type === "cluster") {
      cols.forEach((c, ci) => c.forEach((x, ri) => { if (isOrb(x)) { msum += +x.slice(1); ev.pos.add(ci * g.rows + ri); } }));
      step.win = ev.pay * bet * g.k;
    } else { step.m = (fs ? g.fm : g.bm)[Math.min(mi++, 3)]; step.win = ev.pay * bet * g.k * step.m; }
    total += step.win; step.pos = [...ev.pos]; steps.push(step);
    cols = cols.map((c, ci) => { const keep = c.filter((_, ri) => !ev.pos.has(ci * g.rows + ri)), add = []; for (let i = keep.length; i < g.rows; i++) add.push(gen1(g, fs, ci)); return [...add, ...keep]; });
  }
  if (g.type === "cluster" && msum > 0 && steps.length > 1) total = Math.round((total) * msum * 100) / 100;
  total = Math.min(total, cap);
  const need = g.type === "cluster" ? 4 : 3;
  const award = scat >= need ? (fs && g.type === "cluster" ? 5 : g.fsn) + (g.type === "ways" ? 2 * (scat - 3) : 0) : 0;
  return { steps, total, msum, scat, fs: award };
}
