/* Out of Bounds tab for scouting.html
   Teams are listed in data/out-of-bounds/index.json. Each team is a folder, data/out-of-bounds/<slug>/ :
     plays.json + clips/   plays from film (both optional until the film is done)
     calls.csv             the CSV button in the gameday app, as downloaded (optional)
   Calls sent with the gameday app's Send to hub button come from the Supabase table gameday_calls.
   A team shows up as soon as calls are sent, with or without a folder.
   plays.json can list the clips that have video in "film". Every clip counts in the numbers; only those can be played.
   Logged calls are matched to clips by date, quarter and game clock at the inbound, and name the plays.
   Uses the scouting page's own classes and colour variables. */
(function(){
const CSS=`
.sp [hidden]{display:none!important}
.sp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:24px}
.sp-pick{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:10px;background:var(--card2);border:1px solid var(--border-soft);color:var(--offwhite);text-align:left;cursor:pointer;font-family:'Inter',sans-serif}
.sp-pick:hover{border-color:var(--green)}.sp-pick[aria-pressed=true]{background:var(--green-dim);border-color:var(--green)}
.sp-pick b{font:800 26px/1 'Space Grotesk',sans-serif;min-width:44px;max-width:55%;flex:none;overflow-wrap:anywhere}.sp-pick b.long{font-size:18px;line-height:1.15}.sp-pick>span{min-width:0}.sp-pick strong{display:block;font-size:14px;font-weight:600}.sp-pick small{display:block;font-size:12px;color:var(--sp-mute);margin-top:3px}.sp-pick em{margin-left:auto;font:700 10px/1 'Inter',sans-serif;letter-spacing:1px;color:#4ade80}
.sp{--sp-mute:rgba(250,249,246,.62)}.sp :focus-visible{outline:2px solid #4ade80;outline-offset:2px}
.sp-say{display:flex;gap:10px;margin-top:14px;font-size:15px;line-height:1.5;max-width:62ch}.sp-say::before{content:'';flex:none;width:3px;border-radius:2px;background:var(--green)}
.sp-stage{display:grid;grid-template-columns:minmax(0,1.72fr) minmax(0,1fr);background:#000}.sp-stage video{width:100%;height:100%;display:block;aspect-ratio:16/9;background:#000}
.sp-court{background:var(--card2);display:grid;place-items:center;border-left:1px solid var(--border-soft)}.sp-court svg{width:100%;height:100%;max-height:560px;display:block}
.sp-stage.solo{grid-template-columns:minmax(0,1fr)}.sp-stage.solo .sp-court{display:none}.sp-stage.solo video{max-height:70vh}
.sp-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:12px 16px;border-top:1px solid var(--border-soft)}.sp-bar .btn{min-height:40px}.sp-bar input{flex:1 1 180px;min-width:0;height:40px;accent-color:var(--green)}
.sp-gist{padding:0 16px 16px;font-size:15px;line-height:1.5}.sp-err{color:#ff8a8a;padding:0 16px 14px;font-size:13px}
.sp-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.sp-tile{background:var(--card2);border:1px solid var(--border-soft);border-radius:8px;padding:12px 14px}.sp-tile span{font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--sp-mute)}.sp-tile b{display:block;font:700 24px/1.1 'Space Grotesk',sans-serif;margin-top:6px}
.sp-chart{display:block;width:100%}.sp-chart [data-k]{cursor:pointer}.sp-chart [data-k]:focus{outline:none}.sp-chart [data-k]:focus-visible circle{stroke:#fff}
.sp-key{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12px;color:var(--sp-mute);padding-top:10px}.sp-key i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:2px solid var(--sp-mute)}.sp-key i.m{background:var(--green);border-color:#4ade80}
.sp-zone{padding:9px 0;font-size:14px;display:grid;grid-template-columns:1fr auto;gap:6px 12px}.sp-zone span{color:var(--sp-mute)}.sp-zone div{grid-column:1/-1;height:8px;border-radius:4px;background:var(--border-soft);overflow:hidden}.sp-zone div i{display:block;height:100%;background:rgba(250,249,246,.35)}.sp-zone div u{display:block;height:100%;background:#22a565}
.sp-read{display:grid;grid-template-columns:minmax(0,1.35fr) 64px 76px minmax(0,1.25fr);gap:8px 18px;align-items:center;padding:14px 16px;border-bottom:1px solid var(--border-soft)}.sp-read:last-child{border-bottom:0}.sp-read.on{background:rgba(0,131,72,.1)}
.sp-read h4{font-size:15px;font-weight:600}.sp-read p{font-size:13px;line-height:1.45;color:var(--sp-mute);margin-top:3px}.sp-read .n{font:700 20px/1 'Space Grotesk',sans-serif}.sp-read .n small{display:block;font:700 10px/1 'Inter',sans-serif;letter-spacing:1px;color:var(--sp-mute);margin-top:5px}
.sp-clips{display:flex;flex-wrap:wrap;gap:6px}.sp-clips button{padding:0 10px;min-width:40px;min-height:40px;border-radius:6px;border:1px solid rgba(250,249,246,.22);background:var(--card2);color:var(--offwhite);font:600 13px 'Inter',sans-serif;cursor:pointer}.sp-clips .m{background:rgba(0,131,72,.45);border-color:#22a565}.sp-clips .to{background:rgba(224,85,85,.12);border-color:rgba(224,85,85,.45);color:#ffb0b0}.sp-clips .f{background:rgba(245,158,11,.12);border-color:rgba(245,158,11,.4);color:#fbbf4a}.sp-clips [aria-pressed=true]{outline:2px solid var(--offwhite);outline-offset:1px}
.sp-watch{display:grid;gap:8px}.sp-watch button{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:2px 12px;align-items:center;text-align:left;padding:10px 14px 10px 10px;border-radius:8px;border:1px solid rgba(250,249,246,.18);background:var(--card2);color:var(--offwhite);font-family:'Inter',sans-serif;cursor:pointer}.sp-watch button:hover{border-color:var(--green)}.sp-watch i{width:30px;height:30px;border-radius:50%;background:var(--green);display:grid;place-items:center}.sp-watch i::before{content:'';border:6px solid transparent;border-left:9px solid #fff;margin-left:9px}.sp-watch b{display:block;font-size:14px;font-weight:600;line-height:1.35}.sp-watch small{display:block;font-size:12px;line-height:1.4;color:var(--sp-mute);margin-top:2px}.sp-watch em{font:600 12px/1.3 'Inter',sans-serif;color:var(--sp-mute);white-space:nowrap}.sp-watch [aria-pressed=true]{border-color:#4ade80;background:rgba(0,131,72,.22)}
.sp-man{display:grid;grid-template-columns:minmax(0,1fr) 64px 64px minmax(0,2.4fr);gap:8px 18px;padding:14px 16px;border-bottom:1px solid var(--border-soft);align-items:start}.sp-man:last-child{border-bottom:0}.sp-man h4{font-size:15px;font-weight:600;line-height:20px}.sp-man .n{font:700 20px/1 'Space Grotesk',sans-serif}.sp-man .n small{display:block;font:700 10px/1 'Inter',sans-serif;letter-spacing:1px;color:var(--sp-mute);margin-top:5px}.sp-man ul{list-style:none;margin:0;padding:0;display:grid;gap:5px}.sp-man li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;font-size:14px;line-height:1.4}.sp-man li span{color:var(--sp-mute);white-space:nowrap}.sp-man li.m span{color:#4ade80}
.sp-foot{font-size:12px;line-height:1.55;color:var(--sp-mute);margin-top:20px;max-width:95ch}
@media(max-width:900px){.sp-read{grid-template-columns:minmax(0,1fr) auto auto}.sp-read .sp-watch{grid-column:1/-1}.sp-man{grid-template-columns:minmax(0,1fr) auto auto}.sp-man ul{grid-column:1/-1}}
@media(max-width:768px){.sp-stage{grid-template-columns:minmax(0,1fr)}.sp-court{border-left:0;border-top:1px solid var(--border-soft)}.sp-court svg{max-height:360px}.sp .grid-2{grid-template-columns:minmax(0,1fr)}.sp .opp-header>div{width:100%;text-align:left!important}.sp-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const raw=(L,t)=>{if(t<=L[0][0])return[L[0][1],L[0][2]];for(let i=1;i<L.length;i++)if(t<=L[i][0]){const a=L[i-1],b=L[i],u=(t-a[0])/(b[0]-a[0]||1);return[a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]}const e=L[L.length-1];return[e[1],e[2]]};
const at=(L,t)=>{let x=0,y=0,s=0;for(let d=-4;d<=4;d++){const g=Math.exp(-(d*d)/7),p=raw(L,t+d*.09);x+=p[0]*g;y+=p[1]*g;s+=g}return[x/s,y/s]};
const court=h=>{const a=Math.asin(6.6/6.75),ey=1.575+6.75*Math.cos(a);return `<g fill="none" stroke="rgba(250,249,246,.42)" stroke-width=".07"><path d="M-7.5 ${h}V0H7.5V${h}"/><path d="M-2.45 0V5.8H2.45V0" fill="rgba(0,131,72,.16)"/><path d="M-1.8 5.8A1.8 1.8 0 0 0 1.8 5.8"/><path d="M-6.6 0V${ey}A6.75 6.75 0 0 0 6.6 ${ey}V0"/><path d="M-1.25 1.2V1.575A1.25 1.25 0 0 0 1.25 1.575V1.2M-.9 1.2H.9"/><circle cy="1.575" r=".23" stroke="#f59e0b"/></g>`};
const KIND={endline:'Endline',sideline:'Sideline'},kind=p=>p.type||'endline';
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
/* gameday app CSV: Game, Opponent, Quarter, Clock, Call, Tags, Note, Logged at */
function readCalls(text){const rows=[];let r=[],f='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c=='"'&&text[i+1]=='"'){f+='"';i++}else if(c=='"')q=false;else f+=c}else if(c=='"')q=true;else if(c==','){r.push(f);f=''}else if(c=='\n'){r.push(f);rows.push(r);r=[];f=''}else if(c!='\r')f+=c}if(f||r.length){r.push(f);rows.push(r)}
 const h=(rows.shift()||[]).map(x=>x.replace(/^\uFEFF/,'').trim());if(!h.includes('Call')||!h.includes('Clock'))return [];
 return rows.filter(x=>x.length>=h.length-1&&x[h.indexOf('Clock')]).map(x=>{const g=n=>(x[h.indexOf(n)]||'').trim(),m=g('Clock').split(':'),Q=g('Quarter'),t=g('Tags'),d=new Date(g('Logged at'));
  return tidy(/^OT/.test(Q)?4+(+Q.slice(2)||1):+Q.replace(/\D/g,''),+m[0]*60+ +m[1],g('Call'),t,g('Note'),d)})}
const tidy=(q,s,call,tags,note,d)=>({q,s,call,tags,note,type:/BLOB/.test(tags)?'endline':/SLOB/.test(tags)?'sideline':'',d:isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Europe/London'}).replace('Sept','Sep')});
/* the league's teams by city, so "Sheffield Sharks" and "B. BRAUN SHEFFIELD SHARKS" are the same team */
const CITY=['LONDON','CHESHIRE','MANCHESTER','SHEFFIELD','NEWCASTLE','SURREY','BRISTOL','LEICESTER','CALEDONIA','LIVERPOOL'],city=n=>{n=String(n||'').toUpperCase();return CITY.find(c=>n.includes(c))||n};
/* nearest call to nearest clip, same game and quarter, within 10 seconds of game clock */
function link(D,calls){const of={};D.plays.forEach(p=>p.groups.forEach(g=>g.ks.forEach(k=>of[k]=p)));const L=[];
 calls.forEach(c=>{for(const k in of){const x=D.clips[k];if(x.q==c.q&&x.s!=null&&x.d==c.d&&(!c.type||c.type==kind(of[k]))&&Math.abs(x.s-c.s)<=10)L.push([Math.abs(x.s-c.s),c,k])}});
 const used={};L.sort((a,b)=>a[0]-b[0]).forEach(([,c,k])=>{if(!c.clip&&!used[k]){used[k]=1;c.clip=k;c.play=of[k]}});
 D.plays.forEach(p=>{const n={};calls.forEach(c=>{if(c.play==p&&c.call&&c.call!='Unknown')n[c.call]=(n[c.call]||0)+1});const b=Object.entries(n).sort((x,y)=>y[1]-x[1]);if(b.length){p.logged=b[0];if(!p.call&&(b.length<2||b[0][1]>b[1][1]))p.call=b[0][0]}});
 return calls.filter(c=>c.type||c.play)}
const callsCard=(A,D)=>{if(!A.length)return '';const G={};A.forEach(c=>{const k=c.call+'|'+(c.type||kind(c.play));(G[k]=G[k]||[]).push(c)});
 return `<div class="section-header" style="margin-top:24px"><div class="section-label">Calls we logged on gameday</div></div><div class="card sp-calls"><div class="table-scroll"><table class="data-table"><thead><tr><th>Call</th><th>From</th><th>Times</th><th>When</th><th>Note</th><th>Clip</th></tr></thead><tbody>${Object.values(G).sort((a,b)=>b.length-a.length).map(a=>`<tr><td style="font-weight:600">${esc(a[0].call)}</td><td>${KIND[a[0].type||kind(a[0].play)]}</td><td>${a.length}</td><td>${a.map(c=>`${esc(c.d)} ${c.q>4?'OT'+(c.q-4):'Q'+c.q} ${mmss(c.s)}`).join('<br>')}</td><td>${a.map(c=>esc(c.note)).filter(Boolean).join('<br>')||'–'}</td><td>${a.some(c=>c.clip&&filmed(D,c.clip))?`<div class="sp-clips">${a.filter(c=>c.clip&&filmed(D,c.clip)).map(c=>`<button data-k="${c.clip}" data-of="${esc(c.play.id)}">Watch</button>`).join('')}</div>`:D?'No clip':'–'}</td></tr>`).join('')}</tbody></table></div></div>`};
const filmed=(D,k)=>!!D&&(!D.film||D.film.includes(+k));
const made=A=>A.filter(q=>q.p>0).length;
const ppp=A=>{const n=A.filter(q=>q.k!='foul').length;return n?(A.reduce((s,q)=>s+q.p,0)/n).toFixed(2):'–'};
const res=c=>c.k=='to'?'Turnover':c.k=='foul'?'Fouled':c.p?`Made ${c.t}`+(c.p>c.t?' and the free throw':''):`Missed ${c.t}`;
/* what a set of finishes came to: "2 of 5", "fouled", "2 turnovers" */
const tally=a=>{const s=a.filter(q=>q.k=='shot'),t=a.filter(q=>q.k=='to').length,f=a.filter(q=>q.k=='foul').length;return [s.length?`${made(s)} of ${s.length}`:'',t?(t>1?t+' turnovers':'turnover'):'',f?(f>1?`fouled ${f} times`:'fouled'):''].filter(Boolean).join(', ')};
const cap=x=>x?x[0].toUpperCase()+x.slice(1):x;
const zone=c=>!c.x?(c.t==3?'Three, spot unclear':'Two, spot unclear'):c.t==3?(c.x[1]<2.99?(c.x[0]<0?'Ball-side corner three':'Weak-side corner three'):'Wing or top three'):Math.abs(c.x[0])<=2.45&&c.x[1]<=5.8?'In the lane':'Two outside the lane';
const files={};let stopLoop=0;
/* draw one team's report into el. base = folder that holds plays.json and clips/ */
function render(el,D,base,calls){
 calls=calls||[];
 if(!document.getElementById('sp-css')){const s=document.createElement('style');s.id='sp-css';s.textContent=CSS;document.head.appendChild(s)}
 const run=++stopLoop,C=D?D.clips:{};const lab=k=>C[k].n||k,has=k=>filmed(D,k),some=D&&D.film;let play,cur,clip,half=false,seen=-1,tok=0;
 if(!D){const A=calls.filter(c=>c.type);el.onclick=el.onkeydown=null;el.innerHTML=`<div class="sp">${A.length?`<div class="loading-state">No film broken down for this team yet. These are the out-of-bounds calls we logged.</div>${callsCard(A)}`:'<div class="loading-state">No out-of-bounds plays for this team yet.</div>'}</div>`;return}
 const linked=link(D,calls),kinds=['endline','sideline'].filter(t=>D.plays.some(p=>kind(p)==t));
 el.innerHTML=`<div class="sp">${kinds.map(t=>`<div class="section-header"><div class="section-label">${KIND[t]}</div></div><div class="sp-cards" data-t="${t}"></div>`).join('')}<div class="sp-body"></div>${callsCard(linked,D)}<p class="sp-foot">${esc(D.note)}</p></div>`;
 const Q=s=>el.querySelector(s),title=p=>p.call||p.code;
 const clipsOf=p=>p.groups.flatMap(g=>g.ks).map(k=>C[k]);
 function show(id){play=D.plays.find(p=>p.id==id)||D.plays[0];
  const ks=play.groups.flatMap(g=>g.ks),L=ks.map(k=>C[k]),A=L.filter(q=>q.k=='shot'),S=ks.filter(k=>C[k].k=='shot'&&C[k].x),sm=S.length>22?.74:1,nx=A.length-S.length,t3=A.filter(q=>q.t==3),to=L.filter(q=>q.k=='to').length,fl=L.filter(q=>q.k=='foul').length;
  el.querySelectorAll('.sp-cards').forEach(box=>box.innerHTML=D.plays.filter(p=>kind(p)==box.dataset.t).map(p=>`<button class="sp-pick" data-p="${esc(p.id)}" aria-pressed="${p==play}"><b${title(p).length>5?' class="long"':''}>${esc(title(p))}</b><span><strong>${esc(p.name)}</strong><small>Run ${p.groups.flatMap(g=>g.ks).length==1?'once':p.groups.flatMap(g=>g.ks).length+' times'} · ${ppp(clipsOf(p))} PPP</small></span>${p==play?'<em>ACTIVE</em>':''}</button>`).join(''));
  const Z={};A.forEach(q=>(Z[zone(q)]=Z[zone(q)]||[]).push(q));const mx=Math.max(1,...Object.values(Z).map(a=>a.length));
  const W={};L.forEach(q=>(W[q.w]=W[q.w]||[]).push(q));
  const pos={};S.forEach(k=>pos[k]=[...C[k].x]);for(let i=0;i<200;i++){let hit=0;for(const a of S)for(const b of S)if(a<b){const p=pos[a],q=pos[b],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<.84*sm){hit=1;const u=p[1]<=q[1]?1:-1;p[1]-=u*.03;q[1]+=u*.03}}S.forEach(k=>pos[k][1]=Math.max(.42,pos[k][1]));if(!hit)break}
  Q('.sp-body').innerHTML=`
  <div class="opp-header"><div><div class="stat-label" style="margin:0 0 8px">${esc(D.team)} · ${KIND[kind(play)]} out of bounds</div>
   <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><div class="opp-name">${esc(title(play))}</div><div style="font:600 18px 'Space Grotesk',sans-serif;color:var(--blue)">${esc(play.name)}</div></div>
   <div class="sp-say">${esc(play.summary)}</div></div>
   <div style="text-align:right;flex:none"><div class="opp-record-num">${ppp(L)}</div><div class="opp-record-lbl">Points per possession</div><div style="margin-top:8px"><span class="pill pill-blue">Run ${ks.length==1?'once':ks.length+' times'}</span>${play.logged?` <span class="pill pill-green">Called ${play.logged[1]}× on gameday</span>`:''}</div></div></div>
  <div class="card" style="margin-bottom:24px"><div class="card-header"><div class="card-title">Example clip and animation</div><span class="pill pill-muted sp-now"></span></div>
   <div class="sp-stage"><video playsinline muted preload="auto"></video><div class="sp-court"></div></div>
   <div class="sp-bar"><button class="btn btn-green sp-play">Play</button><button class="btn sp-slow">Half speed</button><input class="sp-seek" type="range" min="0" max="1000" value="0" aria-label="Position in the clip"><button class="btn sp-back" hidden>Back to example</button></div>
   <p class="sp-err" hidden>This clip could not load. Check the connection and pick it again.</p><p class="sp-gist"></p></div>
  <div class="grid-2" style="margin-bottom:24px;align-items:start">
   <div class="card"><div class="card-header"><div class="card-title">Shot location</div><span class="pill pill-green">${made(A)}/${A.length} made</span></div><div class="card-body"><svg class="sp-chart" viewBox="-8 -.5 16 9.9">${court(9.4)}${[...S].sort((a,b)=>has(a)-has(b)).map(k=>{const q=C[k],[x,y]=pos[k],m=q.p>0;if(!has(k))return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${.24*sm}" fill="${m?'#008348':'#0f1f16'}" stroke="${m?'#4ade80':'rgba(250,249,246,.62)'}" stroke-width=".07"><title>${esc(q.w)}, ${res(q)}</title></circle>`;return `<g data-k="${k}" tabindex="0" role="button" aria-label="Watch ${esc(q.w)}, ${res(q)}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><circle r="${.37*sm}" fill="${m?'#008348':'#0f1f16'}" stroke="${m?'#4ade80':'rgba(250,249,246,.62)'}" stroke-width=".07"/><path d="M${-.11*sm} ${-.17*sm}L${.2*sm} 0L${-.11*sm} ${.17*sm}Z" fill="#FAF9F6"/></g>`}).join('')}</svg><div class="sp-key"><span><i class="m"></i>Made</span><span><i></i>Missed</span><span>${some?'Every shot is shown. The ones with a play sign have a clip.':'Tap a shot to watch it.'} The ball comes in from the left.${nx?` ${nx} not shown: spot unclear on film.`:''}</span></div></div></div>
   <div style="display:grid;gap:16px"><div class="card"><div class="card-header"><div class="card-title">What it gives them</div></div><div class="card-body sp-tiles">${[['Shots',`${made(A)}/${A.length}`],['Threes',`${made(t3)}/${t3.length}`],['Twos',`${made(A)-made(t3)}/${A.length-t3.length}`],['Turnovers',to],['Fouls drawn',fl],['Threes share',A.length?Math.round(t3.length/A.length*100)+'%':'–']].map(a=>`<div class="sp-tile"><span>${a[0]}</span><b>${a[1]}</b></div>`).join('')}</div></div>
   <div class="card"><div class="card-header"><div class="card-title">Shot types</div></div><div class="card-body" style="padding-block:8px">${Object.entries(Z).sort((a,b)=>b[1].length-a[1].length).map(([n,a])=>`<div class="sp-zone">${n}<span>${made(a)} of ${a.length}</span><div><i style="width:${a.length/mx*100}%"><u style="width:${made(a)/a.length*100}%"></u></i></div></div>`).join('')}</div></div></div></div>
  <div class="section-header"><div class="section-label">${play.groups.length>1?'The play and its reads':'The play'}</div></div>
  <div class="card sp-reads" style="margin-bottom:10px">${play.groups.map(g=>{const a=g.ks.map(k=>C[k]);return `<div class="sp-read" data-i="${esc(g.id)}"><div><h4>${esc(g.name)}</h4><p>${esc(g.gist)}</p></div><div class="n">${g.ks.length}<small>${g.ks.length==1?'TIME':'TIMES'}</small></div><div class="n">${ppp(a)}<small>PPP</small></div><div class="sp-watch">${g.ks.filter(has).sort((x,y)=>(y==g.clip)-(x==g.clip)||g.ks.filter(z=>C[z].h==C[y].h).length-g.ks.filter(z=>C[z].h==C[x].h).length).map(k=>{const q=C[k],n=g.ks.filter(z=>C[z].h==q.h).length;return `<button data-k="${k}"><i></i><span><b>${esc(q.h||res(q))}</b><small>${esc(q.w)} v ${esc(q.o)} · ${res(q)}${g.clip==k?' · with animation':''}</small></span>${q.h&&g.ks.length>1?`<em>${n} of ${g.ks.length}</em>`:''}</button>`}).join('')}</div></div>`}).join('')}</div>
  <p class="sp-key" style="margin-bottom:24px">Each clip is one example of how the read ends. The count beside it is how many times it ended that way.</p>
  <div class="section-header"><div class="section-label">Who finishes it, and how he gets it</div></div>
  <div class="card">${Object.entries(W).sort((a,b)=>b[1].length-a[1].length||b[1].reduce((s,q)=>s+q.p,0)-a[1].reduce((s,q)=>s+q.p,0)).map(([n,a])=>{const s=a.filter(q=>q.k=='shot'),H={};a.forEach(q=>{const h=q.h||zone(q);(H[h]=H[h]||[]).push(q)});return `<div class="sp-man"><h4>${esc(n)}</h4><div class="n">${made(s)}/${s.length}<small>SHOTS</small></div><div class="n">${s.reduce((t,q)=>t+q.p,0)}<small>POINTS</small></div><ul>${Object.entries(H).sort((x,y)=>y[1].length-x[1].length||made(y[1])-made(x[1])).map(([h,b])=>`<li${made(b)?' class="m"':''}>${esc(h)}<span>${cap(tally(b))}</span></li>`).join('')}</ul></div>`}).join('')}</div>`;
  const v=Q('video');Q('.sp-play').onclick=()=>v.paused?v.play().catch(()=>{}):v.pause();
  Q('.sp-slow').onclick=e=>{half=!half;v.playbackRate=half?.5:1;e.target.textContent=half?'Full speed':'Half speed'};half=false;
  Q('.sp-seek').oninput=e=>{v.currentTime=e.target.value/1000*(v.duration||1)};Q('.sp-back').onclick=()=>load(cur.clip,true);
  ['play','pause','ended'].forEach(n=>v.addEventListener(n,()=>{Q('.sp-play').textContent=v.paused?'Play':'Pause'}));
  v.addEventListener('loadedmetadata',()=>{v.playbackRate=half?.5:1;paint(true)});v.addEventListener('error',()=>{if(v.getAttribute('src'))Q('.sp-err').hidden=false});
  const g=play.groups.find(x=>x.clip);cur=g;Q('.sp-gist').textContent=g.gist;load(g.clip,false)}
 const ex=()=>clip==cur.clip;
 function live(t){const X=Math.max(8.3,...Object.values(cur.p).flat().map(q=>Math.abs(q[1])+.75)),H=Math.max(9.6,...Object.values(cur.p).flat().map(q=>Math.min(q[2],10.6)+1));let h=cur.holder,g='';for(const e of cur.ev)if(e[0]=='pass'&&t>=e[2])h=e[4];
  for(const r in cur.p){const q=[];for(let s=Math.max(t-1.1,cur.t0);s<=t;s+=.07)q.push(at(cur.p[r],s));if(q.length>1)g+=`<path d="M${q.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')}" fill="none" stroke="#4ade80" stroke-opacity=".55" stroke-width=".15" stroke-linecap="round"/>`}
  for(const s of cur.scr)if(Math.abs(t-s[2])<.55){const p=at(cur.p[s[0]],s[2]),q=at(cur.p[s[1]],s[2]-.35);let x=q[0]-p[0],y=q[1]-p[1];const m=Math.hypot(x,y)||1;x/=m;y/=m;const a=p[0]+x*.75,b=p[1]+y*.75;g+=`<path d="M${a-y*.75} ${b+x*.75}L${a+y*.75} ${b-x*.75}" stroke="#60c8fa" stroke-width=".2" stroke-linecap="round"/>`}
  for(const r in cur.p){const p=at(cur.p[r],t),on=h==r;g+=`<g transform="translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})"><circle r=".54" fill="${on?'#FAF9F6':'#008348'}" stroke="#080f0b" stroke-width=".06"/><text y=".25" text-anchor="middle" font-size=".7" font-weight="700" font-family="Space Grotesk,sans-serif" fill="${on?'#080f0b':'#fff'}">${r}</text></g>`}
  const hp=at(cur.p[h],t);let b=[hp[0]+.6,hp[1]-.34];for(const e of cur.ev){if(e[0]=='pass'&&t>=e[1]&&t<e[2]){const u=(t-e[1])/(e[2]-e[1]),p=at(cur.p[e[3]],e[1]),q=at(cur.p[e[4]],e[2]);b=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]}if(e[0]=='shot'&&t>=e[1]){const u=Math.min(1,(t-e[1])/.8),p=at(cur.p[e[2]],e[1]);b=[p[0]*(1-u),p[1]+(1.575-p[1])*u]}}
  Q('.sp-court').innerHTML=`<svg viewBox="${-X} -2 ${2*X} ${H+2}" role="img" aria-label="Animated court showing how the play moves">${court(H+1)}${g}<circle cx="${b[0].toFixed(2)}" cy="${b[1].toFixed(2)}" r=".27" fill="#f59e0b" stroke="#080f0b" stroke-width=".05"/></svg>`}
 function paint(f){const v=Q('video');if(!v||!cur)return;const t=v.currentTime||0;if(!f&&Math.abs(t-seen)<.004)return;seen=t;if(ex())live(Math.min(Math.max(t-cur.off,cur.t0),cur.end));Q('.sp-seek').value=t/(v.duration||1)*1000}
 async function load(n,go){const k=++tok,v=Q('video'),c=C[n];clip=n;v.pause();v.removeAttribute('src');v.load();Q('.sp-err').hidden=true;Q('.sp-stage').classList.toggle('solo',!ex());Q('.sp-back').hidden=ex();Q('.sp-now').textContent=`Clip ${lab(n)} · ${c.o} · ${res(c)}`;
  el.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==clip));el.querySelectorAll('.sp-read').forEach(r=>r.classList.toggle('on',r.dataset.i==cur.id&&ex()));seen=-1;if(ex())live(cur.t0);
  const url=c.url||`${base}clips/clip-${n}.mp4`;
  try{const r=files[url]?0:await fetch(url);if(r&&!r.ok)throw 0;files[url]=files[url]||URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'}));if(k!=tok)return;v.src=files[url];if(go)v.play().catch(()=>{})}catch(e){if(k==tok)Q('.sp-err').hidden=false}}
 const watch=()=>Q('.sp-stage').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 const group=g=>{cur=g;Q('.sp-gist').textContent=g.gist;load(g.clip,true);watch()};
 const pick=k=>{const g=play.groups.find(x=>x.clip==k);g?group(g):(load(+k,true),watch())};
 el.onclick=e=>{const b=e.target.closest('[data-p],[data-g],[data-k]');if(!b)return;if(b.dataset.p)show(b.dataset.p);else if(b.dataset.of){if(play.id!=b.dataset.of)show(b.dataset.of);pick(b.dataset.k)}else if(b.dataset.g)group(play.groups.find(g=>g.id==b.dataset.g));else pick(b.dataset.k)};
 el.onkeydown=e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches('g[data-k]')){e.preventDefault();pick(e.target.dataset.k)}};
 show(D.plays[0].id);(function tick(){if(run!=stopLoop||!el.isConnected)return;paint();requestAnimationFrame(tick)})()}
/* tab logic for scouting.html */
const ROOT='data/out-of-bounds/';let teams=null,sent=[];
const get=async(u,json)=>{try{const r=await fetch(u,{cache:'no-cache'});return r.ok?(json?await r.json():await r.text()):null}catch(e){return null}};
let lastOpp='';
/* runs every time the tab is opened, so it follows the fixture picked on Next Opponent */
async function sentCalls(){try{return (typeof sbFetch=='function'?await sbFetch('gameday_calls?select=opponent,calls,sent_at&order=sent_at'):[])||[]}catch(e){return []}}
async function tab(next){const sel=document.getElementById('sp-team'),box=document.getElementById('sp-content');
 if(!teams){let list;[list,sent]=await Promise.all([get(ROOT+'index.json',true),sentCalls()]);teams=list||[];
  sent.forEach(r=>{if(!teams.some(t=>city(t.name)==city(r.opponent)))teams.push({key:r.opponent,slug:r.opponent.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:r.opponent})});
  sel.innerHTML='<option value="">Select a team…</option>'+teams.map(t=>`<option value="${esc(t.slug)}">${esc(t.name)}</option>`).join('');sel.onchange=()=>open(sel.value)}
 let o='';for(let i=0;i<40&&!(o=next())&&!sel.value;i++)await new Promise(r=>setTimeout(r,250));
 if(!o||o==lastOpp){if(!o&&!sel.value)box.innerHTML='<div class="loading-state">Pick a team above.</div>';return}lastOpp=o;
 const t=teams.find(t=>city(t.name)==city(o));sel.value=t?t.slug:'';if(t)open(t.slug);else{stopLoop++;box.innerHTML='<div class="loading-state">No out-of-bounds plays for the next opponent yet.</div>'}}
async function open(slug){const box=document.getElementById('sp-content'),me=++stopLoop;if(!slug){box.innerHTML='';return}box.innerHTML='<div class="loading-state"><div class="loading-spinner"></div></div>';
 const base=`${ROOT}${slug}/`,[D,csv]=await Promise.all([get(base+'plays.json',true),get(base+'calls.csv')]);if(me!=stopLoop)return;
 const T=teams.find(t=>t.slug==slug),calls=readCalls(csv||''),same=(a,b)=>a.q==b.q&&a.s==b.s&&a.d==b.d&&a.call==b.call;
 sent.filter(r=>city(r.opponent)==city(T.name)).forEach(r=>(r.calls||[]).forEach(c=>{const x=tidy(c.per,c.rem,c.call,(c.tags||[]).join('; '),c.note||'',new Date(c.at));if(!calls.some(y=>same(x,y)))calls.push(x)}));
 render(box,D,base,calls)}
window.OutOfBounds={render,tab,readCalls};
})();
