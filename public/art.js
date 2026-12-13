// Seluruh grafis dibuat sendiri (SVG vektor orisinal)
const gem=c=>`<polygon points="32,5 57,22 47,57 17,57 7,22" fill="${c}" stroke="#fff9" stroke-width="2"/><polygon points="32,5 44,22 32,57 20,22" fill="#fff3"/>`;
const tx=(t,c,s=36)=>`<text x="32" y="${32+s*.36}" font-size="${s}" text-anchor="middle" fill="${c}" font-family="serif" font-weight="700">${t}</text>`;
const orb=(n,c1,c2)=>`<circle cx="32" cy="32" r="26" fill="${c1}" stroke="${c2}" stroke-width="3"/>${tx("×"+n,"#fff",22)}`;
const OL={gem1:gem("#3b82f6"),gem2:gem("#22c55e"),gem3:gem("#a855f7"),gem4:gem("#ef4444"),
 ring:`<circle cx="32" cy="38" r="17" fill="none" stroke="#fbbf24" stroke-width="7"/><polygon points="32,5 40,15 32,24 24,15" fill="#38bdf8" stroke="#fff" stroke-width="1.5"/>`,
 crown:`<path d="M8 52L12 18 24 32 32 12 40 32 52 18 56 52Z" fill="#fbbf24" stroke="#b45309" stroke-width="3"/><circle cx="32" cy="42" r="4" fill="#ef4444"/>`,
 chalice:`<path d="M14 10h36c0 20-7 28-18 30-11-2-18-10-18-30zM28 40h8v10h10v6H18v-6h10z" fill="#fcd34d" stroke="#b45309" stroke-width="2"/>`,
 zeus:`<circle cx="32" cy="24" r="15" fill="#fde0c8"/><path d="M13 28Q32 70 51 28 32 40 13 28Z" fill="#f1f5f9"/><polygon points="26,2 40,2 33,13 41,13 24,30 29,16 22,16" fill="#facc15" stroke="#b45309"/>`,
 sc:`<polygon points="40,2 12,36 28,36 22,62 52,26 35,26" fill="#fde047" stroke="#f59e0b" stroke-width="3"/>`};
const SW={apple:`<circle cx="32" cy="36" r="22" fill="#ef4444"/><path d="M32 14q10-10 16-4-6 8-16 4z" fill="#22c55e"/>`,
 plum:`<circle cx="32" cy="36" r="22" fill="#7c3aed"/><circle cx="24" cy="28" r="6" fill="#fff3"/>`,
 grape:[[20,22],[44,22],[32,32],[20,44],[44,44],[32,54]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#a21caf" stroke="#f0abfc" stroke-width="2"/>`).join(""),
 banana:`<path d="M10 20Q20 56 54 48 40 58 16 52 4 40 10 20Z" fill="#facc15" stroke="#a16207" stroke-width="3"/>`,
 heart:`<path d="M32 56C4 36 12 8 32 24 52 8 60 36 32 56Z" fill="#ec4899" stroke="#fff" stroke-width="3"/>`,
 round:`<circle cx="32" cy="32" r="24" fill="#fb923c" stroke="#fff" stroke-width="3"/><path d="M32 32m-4 0a4 4 0 0 1 8 0 10 10 0 0 1-20 0 16 16 0 0 1 32 0" fill="none" stroke="#fff" stroke-width="4"/>`,
 square:`<rect x="8" y="8" width="48" height="48" rx="10" fill="#22c55e" stroke="#fff" stroke-width="3"/><path d="M8 32L32 8M8 56L56 8M32 56L56 32" stroke="#fff6" stroke-width="5"/>`,
 sc:`<rect x="29" y="30" width="6" height="32" fill="#fff"/><circle cx="32" cy="24" r="21" fill="#f472b6" stroke="#fff" stroke-width="3"/><path d="M32 24m-3 0a3 3 0 0 1 6 0 8 8 0 0 1-16 0 13 13 0 0 1 26 0" fill="none" stroke="#fff" stroke-width="4"/>`};
const TH={mw1:{bg:"#fff4d6",e:"#b9965b",a:"#15803d",b:"#c0392b",c:"#1d4ed8"},mw2:{bg:"#9b1c1c",e:"#fbbf24",a:"#fde68a",b:"#fbbf24",c:"#fff"},mbs:{bg:"#17171a",e:"#d4af37",a:"#d4af37",b:"#ef4444",c:"#e5e7eb"}};
function mj(t,s){const g={bam:[14,27,40].map(x=>`<rect x="${x}" y="14" width="9" height="36" rx="4" fill="${t.a}"/>`).join(""),
 cir:`<circle cx="32" cy="32" r="18" fill="none" stroke="${t.c}" stroke-width="5"/><circle cx="32" cy="32" r="8" fill="${t.b}"/>`,
 man:tx("萬",t.b),dong:tx("東",t.c),zhong:tx("中",t.b),fa:tx("發",t.a),
 bai:`<rect x="17" y="15" width="30" height="34" rx="4" fill="none" stroke="${t.c}" stroke-width="5"/>`,
 wd:`<circle cx="32" cy="32" r="22" fill="#facc15" stroke="#b45309" stroke-width="3"/>${tx("福","#7f1d1d",28)}`,
 sc:t===TH.mbs?`<polygon points="32,6 52,24 44,56 20,56 12,24" fill="#dc2626" stroke="#fca5a5" stroke-width="3"/><polygon points="32,6 42,24 32,56 22,24" fill="#fff4"/>`:`<circle cx="32" cy="32" r="22" fill="#fbbf24" stroke="#92400e" stroke-width="3"/><rect x="24" y="24" width="16" height="16" fill="#92400e"/>`}[s]||"";
 return `<rect x="6" y="2" width="52" height="60" rx="9" fill="${t.bg}" stroke="${t.e}" stroke-width="3"/>${g}`}
function SYM(game,s){let i="";
 if(/^m\d/.test(s)){const n=s.slice(1);i=game==="olympus"?orb(n,"#7c3aed","#c4b5fd"):orb(n,"#db2777","#fbcfe8")}
 else i=game==="olympus"?OL[s]:game==="sweet"?SW[s]:mj(TH[game],s);
 return `<svg viewBox="0 0 64 64" aria-hidden="true">${i||""}</svg>`}
