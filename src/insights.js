/* =========================================================
   PLAYER PATTERNS · event log, analysis, "How you play" screen
   ========================================================= */
const LOG_MAX = 300;
function logEv(e){
  if (!ME) return;
  ME.log = [...(ME.log||[]), {...e, at:Date.now()}].slice(-LOG_MAX);
  persist();
}
function cleanLog(l){ return Array.isArray(l) ? l.filter(e=>e&&typeof e==='object'&&typeof e.g==='string').slice(-LOG_MAX) : []; }
const mean = a => a.length ? a.reduce((x,y)=>x+y,0)/a.length : null;
const pct = v => v==null ? '–' : Math.round(v*100)+'%';
const SKILL_OF = g => g==='flags1'||g==='flags2' ? 'flags' : g;

function analyze(log){
  const L = cleanLog(log), A = {skills:{}, n:L.length};
  for (const k of Object.keys(SKILLS)){
    const ev = L.filter(e=>SKILL_OF(e.g)===k && (e.m==='t'||e.m==='g'));
    const oks = ev.map(e=>e.ok?1:0), n=oks.length, w=Math.min(5,Math.floor(n/2)||1);
    const series = oks.map((_,i)=>mean(oks.slice(Math.max(0,i-4),i+1)));
    A.skills[k] = {n, acc:mean(oks), early:n>=4?mean(oks.slice(0,w)):null, late:n>=4?mean(oks.slice(-w)):null, series};
  }
  // counting bias (cubes + rectangles)
  const cnt = L.filter(e=>(e.g==='cubes'||e.g==='rect') && e.v!=null && e.ans!=null);
  A.count = {n:cnt.length, under:cnt.filter(e=>e.v<e.ans).length, over:cnt.filter(e=>e.v>e.ans).length, exact:cnt.filter(e=>e.v===e.ans).length};
  // tempo: share of the clock used vs accuracy
  const tmp = L.filter(e=>typeof e.fr==='number' && e.m==='t');
  A.tempo = {n:tmp.length, fr:mean(tmp.map(e=>e.fr)), acc:mean(tmp.map(e=>e.ok?1:0))};
  // flag memory zones
  const fl = L.filter(e=>SKILL_OF(e.g)==='flags' && e.zm);
  A.zones = {n:fl.length, s:fl.reduce((a,e)=>a+(e.zm.s||0),0), m:fl.reduce((a,e)=>a+(e.zm.m||0),0), e:fl.reduce((a,e)=>a+(e.zm.e||0),0), wrong:fl.reduce((a,e)=>a+(e.zm.w||0),0)};
  // spot change types
  const sp = L.filter(e=>e.g==='spot' && Array.isArray(e.ty));
  const types={}; sp.forEach(e=>e.ty.forEach(([t,f])=>{ types[t]=types[t]||{seen:0,found:0}; types[t].seen++; if(f) types[t].found++; }));
  A.spot = {n:sp.length, types, wasted:mean(sp.map(e=>e.wa||0)), study:mean(sp.filter(e=>typeof e.sf==='number').map(e=>e.sf))};
  // grass
  const gr = L.filter(e=>e.g==='grass' && typeof e.cov==='number');
  A.grass = {n:gr.length, cov:mean(gr.map(e=>e.cov)), dead:mean(gr.map(e=>e.dead||0))};
  // poker
  const pk = L.filter(e=>e.g==='poker' && e.bc!=null);
  A.poker = {n:pk.length, hit:mean(pk.map(e=>e.mc===e.bc?1:0)), gap:mean(pk.map(e=>e.bc-e.mc))};
  // Either Or choices
  const ch = L.filter(e=>e.m==='c');
  const risky = ch.filter(e=>e.risky!=null), crowd = ch.filter(e=>e.crowd), allies = ch.filter(e=>typeof e.ally==='number');
  A.choice = {n:ch.length, risk:{n:risky.length, rate:mean(risky.map(e=>e.risky))}, crowd:{n:crowd.length, rate:mean(crowd.map(e=>e.win))}, trust:{n:allies.length, rate:mean(allies.map(e=>e.ally))}, win:mean(ch.map(e=>e.win))};
  // learning: change from early to late across skills with enough data
  const lr = Object.values(A.skills).filter(s=>s.early!=null);
  A.learn = lr.length ? mean(lr.map(s=>s.late-s.early)) : null;
  A.acc = mean(L.filter(e=>e.m!=='c').map(e=>e.ok?1:0));
  return A;
}
/* compact numbers shared on the public player doc, for "you vs everyone" */
function publicStats(A){
  const acc={}; for (const k in A.skills) if (A.skills[k].n>=3) acc[k]=+A.skills[k].acc.toFixed(3);
  const f = (v,n,min) => n>=min&&v!=null ? +v.toFixed(3) : null;
  return {acc, risk:f(A.choice.risk.rate,A.choice.risk.n,5), crowd:f(A.choice.crowd.rate,A.choice.crowd.n,4), trust:f(A.choice.trust.rate,A.choice.trust.n,4), tempo:f(A.tempo.fr,A.tempo.n,4), n:A.n};
}

/* ---------- traits: the "how you think" read ---------- */
function traits(A, avg){
  const T=[];
  const cmp=(mine,other,word)=>other==null||mine==null?'':
    Math.abs(mine-other)<.05?`That's about the same as the average player (${pct(other)}).`:
    `That's ${Math.round(Math.abs(mine-other)*100)} points ${mine>other?'more':'less'} ${word} than the average player (${pct(other)}).`;
  // Risk appetite
  { const r=A.choice.risk; const need=5;
    if (r.n<need) T.push({k:'risk',title:'Risk appetite',locked:`Make ${need-r.n} more Either Or choices to unlock.`});
    else { const v=r.rate, lab=v<.35?'Cautious':v>.65?'Bold':'Balanced';
      T.push({k:'risk',title:'Risk appetite',label:lab,v,left:'Plays it safe',right:'Goes for broke',avg:avg?.risk,
        desc:`You take the risky option ${pct(v)} of the time. ${lab==='Cautious'?'You protect what you have and rarely chase big payouts.':lab==='Bold'?'You chase the big payout even when it can cost you.':'You mix safe and risky picks.'}`,
        diff:cmp(v,avg?.risk,'often'),
        tip:lab==='Cautious'?'When you are behind, steady +1s rarely win. Take a calculated risk where the downside is small.':lab==='Bold'?'Bold only pays when you are in the minority. Before going all in, ask how many others are thinking the same.':'Good balance. Now tie it to the scoreboard: protect a lead, gamble when behind.'}); } }
  // Reading the room
  { const r=A.choice.crowd; const need=4;
    if (r.n<need) T.push({k:'crowd',title:'Reading the room',locked:`Play ${need-r.n} more majority/minority choices to unlock.`});
    else { const v=r.rate, lab=v>=.6?'Sharp reader':v<=.35?'Out of step':'Hit and miss';
      T.push({k:'crowd',title:'Reading the room',label:lab,v,left:'Misreads the crowd',right:'Reads it well',avg:avg?.crowd,
        desc:`In rounds that pay the majority or the minority, you landed on the paying side ${pct(v)} of the time.`,
        diff:cmp(v,avg?.crowd,'often'),
        tip:'Before you pick, predict the split ("5 will go Safe"). Then pick for the side that split pays. You are guessing other people\'s guesses.'}); } }
  // Trust
  { const r=A.choice.trust; const need=4;
    if (r.n<need) T.push({k:'trust',title:'Trust in allies',locked:`Make ${need-r.n} more choices with allies to unlock.`});
    else { const v=r.rate, lab=v>=.7?'Loyal':v<=.3?'Sceptic':'Selective';
      T.push({k:'trust',title:'Trust in allies',label:lab,v,left:'Ignores allies',right:'Follows allies',avg:avg?.trust,
        desc:`You pick the same side your allies whisper ${pct(v)} of the time. Allies tell the truth about 80% of the time.`,
        diff:cmp(v,avg?.trust,'often'),
        tip:lab==='Loyal'?'Following them is usually right, but 1 in 5 whispers is a lie. Watch who has lied before.':lab==='Sceptic'?'Allies are honest 4 times in 5. Ignoring them throws away useful information.':'Good instinct: use whispers as evidence, not orders.'}); } }
  // Tempo
  { const r=A.tempo; const need=4;
    if (r.n<need) T.push({k:'tempo',title:'Speed vs accuracy',locked:`Do ${need-r.n} more cube or rectangle drills to unlock.`});
    else { const fast=r.fr<.45, good=r.acc>=.6;
      const lab=fast&&good?'Quick and sharp':fast?'Rushes':good?'Careful and correct':'Slow and unsure';
      T.push({k:'tempo',title:'Speed vs accuracy',label:lab,v:1-r.fr,left:'Uses all the time',right:'Answers fast',avg:avg?.tempo!=null?1-avg.tempo:null,
        desc:`You answer after using ${pct(r.fr)} of the clock on average and get ${pct(r.acc)} right.`,
        diff:avg?.tempo!=null?cmp(1-r.fr,1-avg.tempo,'quickly'):'',
        tip:lab==='Rushes'?'Your speed costs points. Spend 3 extra seconds checking with a second method, like the layer count.':lab==='Slow and unsure'?'Use a fixed method every time (column heights for cubes, corner-by-corner for rectangles). A method makes you faster and surer.':lab==='Careful and correct'?'You can afford to speed up. In the full match the first correct answer wins.':'Great. Push to higher levels where the clock is tighter.'}); } }
  // Counting bias
  { const r=A.count, wrong=r.under+r.over;
    if (r.n<4) T.push({k:'count',title:'Counting bias',locked:`Answer ${4-r.n} more counting puzzles to unlock.`});
    else if (!wrong) T.push({k:'count',title:'Counting bias',label:'No bias',v:.5,left:'Undercounts',right:'Overcounts',desc:'Every counting answer was exact. No pattern of errors to fix.',tip:'Move up a level. Bigger grids are where biases show.'});
    else { const v=r.over/wrong, lab=v<.35?'Undercounter':v>.65?'Overcounter':'Mixed errors';
      T.push({k:'count',title:'Counting bias',label:lab,v,left:'Undercounts',right:'Overcounts',
        desc:`When you miss, you go ${r.under} time${r.under===1?'':'s'} too low and ${r.over} time${r.over===1?'':'s'} too high.`,
        tip:lab==='Undercounter'?'Too low usually means forgetting hidden cubes or the larger rectangles. Count by layers, and check the 2×2 and longer shapes.':lab==='Overcounter'?'Too high usually means counting something twice. Tick off each column or rectangle as you go.':'Your errors go both ways, which points to rushing. Slow down and use one fixed method.'}); } }
  return T;
}

/* ---------- charts (small, single-series) ---------- */
function lineChart(series,label){
  if (series.length<2) return `<div class="chart-empty">Play ${Math.max(0,3-series.length)||1} more to draw your curve</div>`;
  const W=260,H=78,P=6, n=series.length, x=i=>P+(W-2*P)*(n===1?0:i/(n-1)), y=v=>H-P-(H-2*P)*v;
  const pts=series.map((v,i)=>[x(i),y(v)]), d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const last=pts[pts.length-1];
  return `<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}: rolling accuracy over ${n} attempts, now ${pct(series[n-1])}">
    <line x1="${P}" x2="${W-P}" y1="${y(.5)}" y2="${y(.5)}" class="grid"/><line x1="${P}" x2="${W-P}" y1="${y(1)}" y2="${y(1)}" class="grid"/>
    <path d="${d} L ${last[0].toFixed(1)} ${H-P} L ${P} ${H-P} Z" class="area"/><path d="${d}" class="line"/>
    ${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="9" class="hit"><title>Attempt ${i+1}: ${pct(series[i])} of the last ${Math.min(5,i+1)} right</title></circle>`).join('')}
    <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.5" class="end"/></svg>`;
}
function meter(t){
  return `<div class="meter"><div class="mtrack"><i class="mfill" style="width:${(t.v*100).toFixed(0)}%"></i>
    ${t.avg!=null?`<i class="mavg" style="left:${(t.avg*100).toFixed(0)}%" title="Average player"></i>`:''}<i class="mdot" style="left:${(t.v*100).toFixed(0)}%" title="You"></i></div>
    <div class="mlabels"><span>${t.left}</span><span>${t.right}</span></div></div>`;
}
function hbars(rows){ // rows: [label, value 0..1, note]
  return `<div class="hbars">${rows.map(([l,v,n])=>`<div class="hb"><span class="hl">${l}</span><span class="ht"><i style="width:${v==null?0:Math.max(2,v*100)}%"></i></span><span class="hv">${n}</span></div>`).join('')}</div>`;
}

/* ---------- screen ---------- */
let AVG_CACHE=null;
async function loadAverages(){
  if (!DB) return null;
  try{
    const snap=await DB.collection('players').limit(300).get();
    const rows=snap.docs.filter(d=>d.id!==UID).map(d=>d.data()?.stats).filter(s=>s&&typeof s==='object');
    if (!rows.length) return null;
    const av=f=>{ const v=rows.map(f).filter(x=>typeof x==='number'); return v.length?mean(v):null; };
    const acc={}; for (const k of Object.keys(SKILLS)) acc[k]=av(s=>s.acc?.[k]);
    return {players:rows.length, risk:av(s=>s.risk), crowd:av(s=>s.crowd), trust:av(s=>s.trust), tempo:av(s=>s.tempo), acc};
  }catch(e){ return null; }
}
async function showInsights(){
  RUN++; clearSubs(); leaveMatch(); setBoard(false); crumb('Your progress'); setNav('me');
  const A=analyze(ME.log);
  const render=avg=>{
    const T=traits(A,avg), open=T.filter(t=>!t.locked);
    const sk=Object.entries(A.skills).filter(([,s])=>s.n);
    const improved=sk.filter(([,s])=>s.early!=null).sort((a,b)=>(b[1].late-b[1].early)-(a[1].late-a[1].early))[0];
    const strongest=sk.filter(([,s])=>s.n>=3).sort((a,b)=>b[1].acc-a[1].acc)[0];
    const spotRows=Object.entries(A.spot.types).map(([t,v])=>[MUTNAME[t][0].toUpperCase()+MUTNAME[t].slice(1),v.found/v.seen,`${v.found}/${v.seen} found`]);
    const zTot=A.zones.s+A.zones.m+A.zones.e;
    show(`${BACK}<section class="lbhead"><div class="eyebrow">Your progress</div><h1>How you play</h1>
      <p class="lead">A read of your last ${A.n} attempt${A.n===1?'':'s'} and choices: how you're improving, how you think, and where you lose points.${avg?` Compared with ${avg.players} other player${avg.players===1?'':'s'}.`:''}</p></section>
      ${!A.n?`<div class="panel empty-ins">${avatarHTML(ME.av,'idle',80)}<div><h3>Nothing to read yet</h3><p class="mute">Play a game or a training drill. Patterns appear after a few attempts.</p><div class="actions tight"><button class="btn primary" id="toTrain">Start training</button></div></div></div>`:`
      <div class="insum">
        <div class="tile"><b>${pct(A.acc)}</b><span>Overall accuracy</span></div>
        <div class="tile"><b>${A.n}</b><span>Attempts and choices</span></div>
        <div class="tile"><b>${strongest?SKILLS[strongest[0]].title:'–'}</b><span>Strongest skill</span></div>
        <div class="tile"><b>${improved&&improved[1].late>improved[1].early?`+${Math.round((improved[1].late-improved[1].early)*100)} pts`:'–'}</b><span>${improved&&improved[1].late>improved[1].early?`Most improved · ${SKILLS[improved[0]].title}`:'Most improved'}</span></div>
      </div>
      ${open.length?`<div class="traitchips">${open.map(t=>`<span>${t.label}</span>`).join('')}</div>`:''}

      <h2 class="sech">Getting better</h2>
      <p class="mute small">Each line is your hit rate across your last five attempts, so a rising line means you're improving.</p>
      <div class="impgrid">${Object.entries(A.skills).map(([k,s])=>`<div class="imp">
        <div class="imp-h"><b>${SKILLS[k].title}</b><span class="tr-lv">Level ${skillOf(k).lv}</span></div>
        ${lineChart(s.series,SKILLS[k].title)}
        <div class="imp-f">${s.n?`<span>${s.n} attempt${s.n===1?'':'s'} · ${pct(s.acc)} right</span>`:'<span>Not played yet</span>'}
          ${s.early!=null?`<span class="delta ${s.late>s.early?'up':s.late<s.early?'down':''}">${pct(s.early)} → ${pct(s.late)}</span>`:''}
          ${avg?.acc?.[k]!=null&&s.n>=3?`<span class="vs">avg ${pct(avg.acc[k])}</span>`:''}</div></div>`).join('')}</div>

      <h2 class="sech">How you think</h2>
      <div class="traitgrid">${T.map(t=>t.locked?`<div class="trait locked"><div class="trait-h"><b>${t.title}</b><span class="lock">Locked</span></div><p class="mute small">${t.locked}</p></div>`:
        `<div class="trait"><div class="trait-h"><b>${t.title}</b><span class="tlab">${t.label}</span></div>${meter(t)}
          <p>${t.desc}</p>${t.diff?`<p class="diff">${t.diff}</p>`:''}<p class="ttip"><b>Try this:</b> ${t.tip}</p></div>`).join('')}</div>
      ${avg?'<p class="mute small legendline"><i class="dotyou"></i> You <i class="dotavg"></i> Average player</p>':''}

      <h2 class="sech">Where points slip away</h2>
      <div class="slipgrid">
        <div class="trait"><div class="trait-h"><b>Flag memory</b><span class="tlab">${zTot?['start','middle','end'][[A.zones.s,A.zones.m,A.zones.e].indexOf(Math.max(A.zones.s,A.zones.m,A.zones.e))]+' of the run':'–'}</span></div>
          ${zTot?hbars([['Start',A.zones.s/zTot,`${A.zones.s} missed`],['Middle',A.zones.m/zTot,`${A.zones.m} missed`],['End',A.zones.e/zTot,`${A.zones.e} missed`]])+`<p class="small mute">${A.zones.wrong} look-alike flag${A.zones.wrong===1?'':'s'} picked by mistake.</p>`:'<p class="mute small">Play Flags to see which part of a sequence you lose.</p>'}</div>
        <div class="trait"><div class="trait-h"><b>Spotting changes</b><span class="tlab">${spotRows.length?'by type':'–'}</span></div>
          ${spotRows.length?hbars(spotRows)+(A.spot.wasted!=null?`<p class="small mute">Wasted marks per round: ${A.spot.wasted.toFixed(1)}.${A.spot.study!=null?` You use ${pct(A.spot.study)} of the study time.`:''}</p>`:''):'<p class="mute small">Play Spot the Difference to see your blind spots.</p>'}</div>
        <div class="trait"><div class="trait-h"><b>Packing the park</b><span class="tlab">${A.grass.n?pct(A.grass.cov)+' covered':'–'}</span></div>
          ${A.grass.n?hbars([['Covered',A.grass.cov,pct(A.grass.cov)],['Dead gaps',A.grass.dead,pct(A.grass.dead)]])+`<p class="small mute">${A.grass.dead>.05?'Dead gaps are your main leak. Check what hole each piece leaves before placing it.':'Few dead gaps. Your packing is clean.'}</p>`:'<p class="mute small">Play Lay the Grass to see how you pack.</p>'}</div>
        <div class="trait"><div class="trait-h"><b>Card memory</b><span class="tlab">${A.poker.n?pct(A.poker.hit)+' best hand':'–'}</span></div>
          ${A.poker.n?`<p>You made the best possible hand ${pct(A.poker.hit)} of the time. When you missed, you were ${A.poker.gap.toFixed(1)} steps down the hand ladder on average.</p>`:'<p class="mute small">Play Memory Poker to see how well you hold cards.</p>'}</div>
      </div>
      <p class="mute small">This read updates after every game and drill.${DB&&UID?'':' It is saved on this device.'}</p>`}`);
    if ($('#toTrain')) $('#toTrain').onclick=()=>run(()=>showTrainHub());
  };
  render(AVG_CACHE);
  const t=RUN;
  const avg=await loadAverages(); if (t!==RUN) return;
  AVG_CACHE=avg; if (avg) render(avg);
}
