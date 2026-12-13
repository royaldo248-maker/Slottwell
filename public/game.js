const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms)),fmt=n=>Math.round(n).toLocaleString("id-ID");
const id=location.pathname.split("/").pop(),TH={olympus:"olympus",sweet:"sweet",mw1:"mj1",mw2:"mj2",mbs:"mbs"};
let tok=localStorage.rp_tok,G,BETS,bi=2,bal=0,busy=false,auto=0,fsLeft=0,sound=localStorage.rp_snd!=="0",ac;
document.body.className="t-"+TH[id];
function toast(t){const e=$("#toast");e.textContent=t;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.opacity=0,2500)}
function beep(f,d=.12,t="sine"){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(1e-4,ac.currentTime+d);o.stop(ac.currentTime+d)}catch{}}
async function api(u,b,retry=1){
  const r=await fetch(u,{method:b?"POST":"GET",headers:{"Content-Type":"application/json","x-token":tok||""},body:b?JSON.stringify(b):undefined}),d=await r.json().catch(()=>({}));
  if(r.status===401&&retry){const s=await(await fetch("/api/session",{method:"POST"})).json();tok=localStorage.rp_tok=s.token;return api(u,b,0)}
  if(!r.ok)throw Error(d.error||"Gagal");return d}
function ui(){$("#bal").textContent=fmt(bal);$("#bet").textContent=fsLeft?"GRATIS":fmt(BETS[bi]);$("#spin").textContent=fsLeft?`FREE ${fsLeft}`:auto?`STOP (${auto})`:"SPIN";$("#snd").textContent=sound?"🔊":"🔇"}
function draw(grid,prev,pos){const el=$("#grid");el.innerHTML="";
  for(let r=0;r<G.rows;r++)for(let c=0;c<G.cols;c++){const x=grid[c][r],d=document.createElement("div");d.className="cell";
    if(!prev||prev[c][r]!==x){d.classList.add("fall");d.style.setProperty("--d",(prev?0:c*.06)+"s")}
    if(pos&&pos.has(c*G.rows+r))d.classList.add("win");d.innerHTML=SYM(id,x);el.append(d)}}
function fx(){const e=$("#fx");e.classList.remove("on");void e.offsetWidth;e.classList.add("on")}
async function animate(d){
  const st=d.steps;let run=0;$("#run").textContent="";draw(st[0].grid,null);beep(220,.15);await sleep(600+G.cols*60);
  for(let i=0;i<st.length&&st[i].pos;i++){const s=st[i];
    draw(s.grid,s.grid,new Set(s.pos));run+=s.win;$("#run").textContent="Menang: "+fmt(run)+(s.m>1?`  ×${s.m}`:"");fx();beep(480+i*90,.18,"triangle");await sleep(850);
    draw(st[i+1].grid,s.grid);await sleep(600)}
  if(d.total>0){$("#run").textContent="Total menang: "+fmt(d.total)+(d.msum?`  (pengali ×${d.msum})`:"");
    const x=d.total/d.bet,w=$("#win");w.textContent=(x>=20?"MEGA WIN\n":x>=10?"BIG WIN\n":"MENANG\n")+fmt(d.total);w.style.whiteSpace="pre";w.classList.remove("on");void w.offsetWidth;w.classList.add("on");
    fx();beep(x>=10?880:660,.5,"triangle");await sleep(x>=10?1500:700)}}
async function spin(){
  if(auto&&!busy&&!fsLeft){auto=0;ui();return}
  if(busy)return;const bet=BETS[bi];
  if(!fsLeft&&bal<bet){toast("Saldo demo tidak cukup. Buka Riwayat untuk reset saldo.");auto=0;ui();return}
  busy=true;$("#spin").disabled=true;let d;
  try{d=await api("/api/spin",{game:id,bet})}catch(e){toast(e.message);busy=false;auto=0;$("#spin").disabled=false;ui();return}
  if(!fsLeft)bal-=bet;ui();await animate(d);
  bal=d.balance;fsLeft=d.fs&&d.fs.game===id?d.fs.left:0;busy=false;$("#spin").disabled=false;
  if(d.trigger){toast(`🎁 Putaran gratis +${d.trigger}!`);beep(990,.5,"triangle");await sleep(900)}
  if(d.ended!=null)toast("Putaran gratis selesai. Total: "+fmt(d.ended));
  if(fsLeft>0)setTimeout(spin,500);else if(auto>0){auto--;ui();if(auto>0)setTimeout(spin,500);else $("#auto").value="0"}
  ui()}
$("#spin").onclick=()=>{if(auto){auto=0;ui();return}const n=+$("#auto").value;if(n&&!fsLeft){auto=n}spin()};
$("#bm").onclick=()=>{if(!busy&&!fsLeft&&bi>0){bi--;ui()}};$("#bp").onclick=()=>{if(!busy&&!fsLeft&&bi<BETS.length-1){bi++;ui()}};
$("#snd").onclick=()=>{sound=!sound;localStorage.rp_snd=sound?"1":"0";ui()};
$("#fsb").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
function panel(html){const p=$("#panel");p.hidden=false;p.innerHTML=html+`<button id="pc" style="width:100%;margin-top:8px">Tutup</button>`;$("#pc").onclick=()=>p.hidden=true}
$("#info").onclick=()=>{const rows=Object.entries(G.pay).map(([s,a])=>`<div class="pr">${SYM(id,s)}<span>${G.type==="cluster"?`8-9: ×${a[0]} · 10-11: ×${a[1]} · 12+: ×${a[2]}`:`3: ×${a[0]} · 4: ×${a[1]} · 5: ×${a[2]} (per jalur)`}</span></div>`).join("");
  panel(`<b>Tabel pembayaran (× taruhan)</b>${rows}<p style="font-size:12px;opacity:.8">${G.type==="cluster"?"Scatter 4+ = putaran gratis. Orb pengali menggandakan total tumble.":"Ubin FU = wild (gulungan 2-4). Scatter 3+ = putaran gratis"+(G.scp?" + bayaran scatter.":".")+" Pengali naik tiap tumble."} Kredit virtual saja.</p>`)};
$("#hist").onclick=async()=>{const s=await api("/api/state"),rows=s.history.map(h=>`<div class="pr"><span>${new Date(h.t).toLocaleTimeString("id-ID")}</span><span>${h.game}${h.fs?" (gratis)":""}</span><span>taruhan ${fmt(h.bet)}</span><b style="margin-left:auto">${h.win>0?"+":""}${fmt(h.win)}</b></div>`).join("")||"Belum ada putaran.";
  panel(`<b>Riwayat 30 putaran terakhir</b>${rows}<button id="rs" style="width:100%;margin-top:8px">Reset saldo demo (100.000)</button>`);
  $("#rs").onclick=async()=>{const r=await api("/api/reset",{});bal=r.balance;fsLeft=0;auto=0;ui();$("#panel").hidden=true}};
(async()=>{const d=await(await fetch("/api/games")).json();G=d.games[id];BETS=d.bets;if(!G){location="/";return}
  document.title=G.name;$("#title").textContent=G.name;$("#grid").style.gridTemplateColumns=`repeat(${G.cols},1fr)`;
  const st=await api("/api/state");bal=st.balance;fsLeft=st.fs&&st.fs.game===id?st.fs.left:0;
  const syms=Object.keys(G.pay);draw(Array.from({length:G.cols},()=>Array.from({length:G.rows},()=>syms[Math.random()*syms.length|0])),null);ui()})().catch(e=>toast(e.message));
