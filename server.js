import express from "express";
import { randomUUID } from "node:crypto";
import { GAMES, play } from "./engine.js";
const app = express(); app.disable("x-powered-by"); app.use(express.json({ limit: "2kb" })); app.use(express.static("public"));
const S = new Map(), BETS = [100, 200, 500, 1000, 2000, 5000], START = 100000;
const r3 = n => Math.round(n * 1000) / 1000;
const pub = Object.fromEntries(Object.entries(GAMES).map(([id, g]) => [id, { name: g.name, desc: g.desc, type: g.type, cols: g.cols, rows: g.rows,
  pay: Object.fromEntries(Object.entries(g.pay).map(([s, a]) => [s, a.map(v => r3(v * g.k))])), scp: g.scp ? g.scp.map(v => r3(v * g.k)) : null, fsn: g.fsn }]));
app.get("/api/games", (_q, res) => res.json({ games: pub, bets: BETS }));
app.post("/api/session", (_q, res) => { if (S.size > 5000) S.delete(S.keys().next().value); const t = randomUUID(); S.set(t, { bal: START, fs: null, h: [], last: 0 }); res.json({ token: t, balance: START }); });
const need = (req, res, next) => { const s = S.get(req.get("x-token")); if (!s) return res.status(401).json({ error: "Sesi tidak valid" }); req.s = s; next(); };
app.get("/api/state", need, (req, res) => res.json({ balance: req.s.bal, fs: req.s.fs, history: req.s.h }));
app.post("/api/reset", need, (req, res) => { Object.assign(req.s, { bal: START, fs: null, h: [] }); res.json({ balance: START }); });
app.post("/api/spin", need, (req, res) => {
  const s = req.s, { game, bet } = req.body || {};
  if (typeof game !== "string" || !Object.hasOwn(GAMES, game)) return res.status(400).json({ error: "Game tidak ada" });
  const now = Date.now(); if (now - s.last < 250) return res.status(429).json({ error: "Terlalu cepat" }); s.last = now;
  const fs = s.fs && s.fs.left > 0 && s.fs.game === game ? s.fs : null, b = fs ? fs.bet : bet;
  if (!fs) { if (!BETS.includes(b)) return res.status(400).json({ error: "Taruhan tidak valid" }); if (s.bal < b) return res.status(400).json({ error: "Saldo demo tidak cukup" }); s.bal -= b; }
  const r = play(game, b, !!fs); s.bal += r.total; let ended = null;
  if (fs) { fs.left--; fs.win += r.total; }
  if (r.fs) { if (fs) fs.left += r.fs; else s.fs = { game, bet: b, left: r.fs, win: 0 }; }
  if (fs && s.fs.left <= 0) { ended = s.fs.win; s.fs = null; }
  s.h.unshift({ t: now, game, bet: b, win: Math.round(r.total * 100) / 100, fs: !!fs }); s.h.length = Math.min(s.h.length, 30);
  res.json({ steps: r.steps, total: r.total, msum: r.msum, scat: r.scat, trigger: r.fs, ended, bet: b, balance: s.bal, fs: s.fs ? { left: s.fs.left, game: s.fs.game } : null });
});
app.get("/game/:id", (req, res) => Object.hasOwn(GAMES, req.params.id) ? res.sendFile("game.html", { root: "public" }) : res.redirect("/"));
app.listen(process.env.PORT || 3000, () => console.log("ROYAL PLAY DEMO CASINO aktif"));
