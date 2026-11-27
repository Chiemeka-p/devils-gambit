/* =========================================================
   TRAINING GROUND · adaptive solo drills + teach-back
   ========================================================= */
const SKILLS = {
  flags:{title:'Flag Memory', from:'Flags', blurb:'Hold a run of flags in your head and pick them out of a crowd.'},
  cubes:{title:'Count the Cubes', from:'Either Or', blurb:'Read a 3D stack and count the cubes you can’t see.'},
  rect:{title:'Count the Rectangles', from:'Either Or', blurb:'Find every rectangle of numbers that adds up to a target.'},
  grass:{title:'Lay the Grass', from:'Either Or', blurb:'Pack turf shapes into a park without leaving dead gaps.'},
  poker:{title:'Memory Poker', from:'Either Or', blurb:'Remember a spread of cards and build the best hand.'},
  spot:{title:'Spot the Change', from:'Spot the Difference', blurb:'Store a scene in memory and catch what changed.'},
};
const EO_SKILLS=['cubes','rect','grass','poker'];
const MAXLV=10;
function cleanSkill(s){ const o={}; for(const k in SKILLS){ const v=s?.[k]; if(v&&typeof v==='object'){ o[k]={lv:clamp(+v.lv||1,1,MAXLV), best:clamp(+v.best||1,1,MAXLV), hist:Array.isArray(v.hist)?v.hist.slice(-20).map(x=>x?1:0):[]}; } } return o; }
function skillOf(k){ ME.skill=ME.skill||{}; if(!ME.skill[k]) ME.skill[k]={lv:1,best:1,hist:[]}; return ME.skill[k]; }
function recordSkill(k, ok, partial){
  const s=skillOf(k), before=s.lv;
  s.hist=[...s.hist, ok?1:0].slice(-20);
  s.lv = ok ? Math.min(MAXLV,s.lv+1) : partial ? s.lv : Math.max(1,s.lv-1);
  s.best=Math.max(s.best,s.lv);
  const gain = ok ? 5+before*3 : partial ? 3 : 1;
  ME.xp+=gain; persist();
  return {before, after:s.lv, gain};
}
function spark(hist){
  if(!hist.length) return '<span class="mute small">No attempts yet</span>';
  return `<span class="spark" aria-label="Last ${hist.length} attempts">${hist.map(v=>`<i class="${v?'w':'l'}"></i>`).join('')}</span>`;
}
const pctTxt = (a,b) => b ? Math.round(a/b*100) : 0;

/* ---------- hub ---------- */
async function showTrainHub(focus){
  RUN++; clearSubs(); leaveMatch(); setBoard(false); crumb(focus==='eo'?'Either Or · practice':'Training'); setNav('train');
  const keys = focus==='eo' ? EO_SKILLS : Object.keys(SKILLS);
  show(`<section class="lbhead">${BACK}<div class="eyebrow">${focus==='eo'?'Either Or':'Training'}</div>
    <h1>${focus==='eo'?'Practise the mini-games':'Get sharper'}</h1>
    <p class="lead">${focus==='eo'?'Master each mini-game on your own before you face seven rivals. ':''}Every attempt ends with a breakdown of how to reach the answer, with the picture, the maths and a tip. Get it right and the next one is harder. Miss and it eases off.</p></section>
    <div class="trgrid">${keys.map(k=>{ const s=skillOf(k); return `<button class="trcard" data-k="${k}">
      <div class="tr-top"><span class="tr-from">${SKILLS[k].from}</span><span class="tr-lv">Level ${s.lv}<small>/${MAXLV}</small></span></div>
      <h3>${SKILLS[k].title}</h3><p>${SKILLS[k].blurb}</p>
      <div class="tr-prog" aria-hidden="true"><i style="width:${s.lv/MAXLV*100}%"></i></div>
      <div class="tr-hist">${spark(s.hist)}</div><span class="go">${s.hist.length?'Keep training':'Start training'}</span></button>`; }).join('')}</div>
    ${focus==='eo'?`<div class="panel fullmatch"><div><div class="eyebrow">Ready for the real thing?</div><h3>Full Either Or match</h3>
      <p class="mute small">Ten blind choices and all four mini-games against seven rivals, with allies who may lie.</p></div>
      <button class="btn primary big" id="fullEO">Play the full match</button></div>`:
      `<div class="panel fullmatch"><div><div class="eyebrow">Either Or</div><h3>Just the mini-games</h3><p class="mute small">Cubes, rectangles, grass and poker, with the full match one tap away.</p></div><button class="btn" id="eoHub">Open Either Or practice</button></div>`}`);
  tilt(stage);
  $$('.trcard').forEach(b=>b.onclick=()=>run(()=>trainSession(b.dataset.k)));
  if($('#fullEO')) $('#fullEO').onclick=()=>run(playEitherOr);
  if($('#eoHub')) $('#eoHub').onclick=()=>run(()=>showTrainHub('eo'));
}

/* ---------- session loop ---------- */
async function trainSession(k){
  const t=++RUN; clearSubs(); leaveMatch(); setBoard(false); setNav('train'); crumb('Training · '+SKILLS[k].title);
  const D=DRILLS[k], s=skillOf(k);
  show(`<section class="intro has-art"><div class="intro-main"><button class="backlink" data-back>← Home</button>
    <div class="eyebrow">Lesson · ${SKILLS[k].from}</div><h1>${SKILLS[k].title}</h1>
    <div class="lesson">${D.lesson}</div>
    <p class="mute small">You're on level ${s.lv} of ${MAXLV}. ${D.levelNote}</p>
    <div class="actions"><button class="btn primary big" id="go">Start level ${s.lv}</button><button class="btn" id="hub">All drills</button></div></div>
    <div class="intro-art">${art(String(s.lv),'your level')}</div></section>`);
  $('#hub').onclick=()=>run(()=>showTrainHub(EO_SKILLS.includes(k)?'eo':undefined));
  await clickOnce(t,'#go');
  for(;;){
    const lv=skillOf(k).lv;
    const res=await D.play(t,lv);
    const ch=recordSkill(k,res.ok,res.partial);
    logEv({g:k,m:'t',lv,ok:res.ok?1:0,p:res.partial?1:0,...(res.data||{})});
    const mood=res.ok?'great':res.partial?'ok':'sad';
    show(`<section class="fb ${mood}">
      <div class="fb-head">${avatarHTML(ME.av,mood,96)}<div class="fb-txt"><div class="eyebrow">Level ${lv} · ${SKILLS[k].title}</div>
        <h1>${res.ok?'Correct!':res.partial?'Close!':'Not quite'}</h1><p>${res.summary}</p>
        <div class="xprow"><span class="xp">+${ch.gain} XP</span><span class="lvchange ${ch.after>ch.before?'up':ch.after<ch.before?'down':''}">${ch.after>ch.before?`Level up · ${ch.before} → ${ch.after}`:ch.after<ch.before?`Easing off · level ${ch.after}`:`Staying on level ${ch.after}`}</span></div></div></div>
      <div class="teach"><div class="teach-h"><span class="eyebrow">How to get it</span></div>${res.teach}</div>
      <div class="actions"><button class="btn primary big" id="again">Next · level ${ch.after}</button><button class="btn" id="back">All drills</button><button class="btn" id="prog">Your progress</button></div></section>`);
    $('#prog').onclick=()=>run(showInsights);
    if(res.after) res.after();
    if(res.ok) confetti();
    const choice=await new Promise(r=>{ $('#again').onclick=()=>r('again'); $('#back').onclick=()=>r('back'); }); G(t);
    if(choice==='back') return showTrainHub(EO_SKILLS.includes(k)?'eo':undefined);
  }
}
function answerForm(ph,label){ return `<form id="f" class="ansf"><input id="in" type="number" inputmode="numeric" placeholder="${ph}" aria-label="${label}" autocomplete="off"><button class="btn primary">Answer</button></form>`; }
async function askNumber(t,secs){
  const tm=timer(t,secs,$('#clk')); let v=null;
  $('#f').onsubmit=e=>{ e.preventDefault(); const x=parseInt($('#in').value,10); if(!isNaN(x)){ v=x; tm.stop('ans'); } };
  setTimeout(()=>$('#in')&&$('#in').focus(),50);
  await tm.p; ASK_FR=Math.min(1,tm.elapsed()/(secs*1000)); return v;
}
let ASK_FR=null;

/* =========================================================
   TEACH: CUBES
   ========================================================= */
const LAYER_TOP=['#ff8fa3','#ffd27a','#8ff0c0','#9cc8ff','#d3a8ff','#ffb27a'];
function shade(hex,f){ const n=parseInt(hex.slice(1),16); const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*f)); return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''); }
function isoCubes(cv,h,layered){
  const g=cv.getContext('2d'), n=h.length, W=cv.width, H0=cv.height; g.clearRect(0,0,W,H0);
  const maxH=Math.max(1,...h.flat()), tw=Math.min(64,(W-60)/n), th=tw/2, ch=tw*.62;
  const oy=(H0-(n*th+maxH*ch))/2+maxH*ch, ox=W/2;
  for(let s=0;s<=2*(n-1);s++) for(let x=0;x<n;x++){ const y=s-x; if(y<0||y>=n) continue;
    for(let z=0;z<h[x][y];z++){ const cx=ox+(x-y)*tw/2, cy=oy+(x+y)*th/2-z*ch;
      const top=layered?LAYER_TOP[z%LAYER_TOP.length]:'#efcb85', l=layered?shade(top,.72):'#b7853f', r=layered?shade(top,.5):'#7b5228';
      const poly=(pts,f)=>{g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=f;g.fill();g.strokeStyle='#2a1810';g.lineWidth=1.2;g.stroke();};
      poly([[cx-tw/2,cy+th/2],[cx,cy+th],[cx,cy+th+ch],[cx-tw/2,cy+th/2+ch]],l);
      poly([[cx,cy+th],[cx+tw/2,cy+th/2],[cx+tw/2,cy+th/2+ch],[cx,cy+th+ch]],r);
      poly([[cx,cy],[cx+tw/2,cy+th/2],[cx,cy+th],[cx-tw/2,cy+th/2]],top);
      if(layered&&z===h[x][y]-1){ g.fillStyle='#1a0c14'; g.font=`800 ${Math.round(th*.8)}px 'Bricolage Grotesque',sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(h[x][y]),cx,cy+th/2); }
    }}
}
function cubeStats(h){
  const n=h.length, maxH=Math.max(0,...h.flat()), ans=h.flat().reduce((a,b)=>a+b,0);
  const layers=[...Array(maxH)].map((_,z)=>h.flat().filter(v=>v>z).length);
  const rows=[...Array(n)].map((_,y)=>[...Array(n)].map((_,x)=>h[x][y]));
  return {ans,layers,rows};
}
function teachCubes(h,id='tcv'){
  const {ans,layers,rows}=cubeStats(h), n=h.length;
  const nz=rows.filter(r=>r.some(v=>v));
  return `<div class="teach-grid">
    <div class="tcol"><div class="tlabel">1 · Colour it by layer</div><canvas id="${id}" class="tcanvas" width="560" height="420"></canvas>
      <div class="legend">${layers.map((c,i)=>`<span style="--c:${LAYER_TOP[i%LAYER_TOP.length]}">Layer ${i+1}: ${c}</span>`).join('')}</div>
      <p class="mute small">The number on each top cube is that column's height.</p></div>
    <div class="tcol"><div class="tlabel">2 · Flatten it into a map from above</div>
      <div class="topmap" style="grid-template-columns:repeat(${n},1fr)">${rows.map(r=>r.map(v=>`<i style="--a:${v?.18+v*.13:0}">${v||''}</i>`).join('')).join('')}</div>
      <p class="mute small">Each square is one column, seen from straight above.</p></div></div>
  <div class="math"><div class="tlabel">3 · The maths</div>
    <p><b>By layers:</b> count the columns at least 1 tall, then at least 2 tall, and so on.<br><span class="eq">${layers.join(' + ')} = <b>${ans}</b></span></p>
    <p><b>By the map:</b> add each row of heights, then add the rows.<br><span class="eq">${nz.map(r=>'('+r.filter(v=>v).join(' + ')+')').join(' + ')} = ${nz.map(r=>r.reduce((a,b)=>a+b,0)).join(' + ')} = <b>${ans}</b></span></p>
    <p class="mute small">Both methods must agree. If they don't, you've miscounted somewhere.</p></div>
  <div class="tips"><div class="tlabel">Get faster</div><ul>
    <li><b>Count columns, not cubes.</b> Find each top face, read how tall its column is, add the heights.</li>
    <li><b>Nothing floats.</b> Every top cube stands on a full column, so the hidden ones are already in that height.</li>
    <li><b>Layers can only shrink.</b> Here the bottom layer has ${layers[0]||0}, and no layer above can have more.</li>
    <li><b>The tallest column sets the number of layers</b> (${layers.length} here). Use it as a quick check.</li></ul></div>`;
}

/* =========================================================
   TEACH: RECTANGLES
   ========================================================= */
function rectList(g){
  const rows=g.length, cols=g[0].length, out=[];
  for(let r1=0;r1<rows;r1++)for(let c1=0;c1<cols;c1++)for(let r2=r1;r2<rows;r2++)for(let c2=c1;c2<cols;c2++){
    const vals=[]; for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++) vals.push(g[r][c]);
    out.push({r1,c1,r2,c2,vals,sum:vals.reduce((a,b)=>a+b,0)}); }
  return out;
}
function teachRect(g,T,hits){
  const cols=g[0].length, big=g.flat().filter(v=>v>T).length;
  const sizes={}; hits.forEach(R=>{ const k=`${R.r2-R.r1+1}×${R.c2-R.c1+1}`; sizes[k]=(sizes[k]||0)+1; });
  return `<div class="tlabel">1 · Every rectangle that makes ${T} (${hits.length})</div>
  <div class="rects">${hits.map(R=>`<div class="rmini"><div class="rgrid sm" style="grid-template-columns:repeat(${cols},auto)">${g.map((row,r)=>row.map((v,c)=>`<i class="${r>=R.r1&&r<=R.r2&&c>=R.c1&&c<=R.c2?'hl':v>T?'x':''}">${v}</i>`).join('')).join('')}</div>
    <p class="eq">${R.vals.join(' + ')} = <b>${T}</b></p><small class="mute">${R.r2-R.r1+1}×${R.c2-R.c1+1}</small></div>`).join('')}</div>
  <div class="math"><div class="tlabel">2 · A method that never misses one</div><ol>
    <li>Take each cell in turn as the <b>top-left corner</b>.</li>
    <li>Grow the rectangle <b>one column right</b> at a time, keeping a running total. All the numbers are positive, so once the total passes ${T} you can stop growing that way.</li>
    <li>Then add <b>one row down</b> and repeat from that corner.</li>
    <li>Tick off each hit as you go so you never count one twice.</li></ol>
    <p>Here the hits come in these shapes: ${Object.entries(sizes).map(([k,v])=>`${v} × ${k}`).join(', ')}.</p>
    ${big?`<p><b>Shortcut:</b> ${big} cell${big>1?'s are':' is'} bigger than ${T} on ${big>1?'their':'its'} own (dimmed above), so no answer can include ${big>1?'them':'it'}. Block those out first.</p>`:''}</div>
  <div class="tips"><div class="tlabel">Get faster</div><ul>
    <li><b>Singles first:</b> scan for cells equal to ${T}; each one is a 1×1 answer.</li>
    <li><b>Then pairs:</b> look for two side-by-side cells that add to ${T}, across and down.</li>
    <li><b>Then rows and columns of three or more</b>, before trying 2×2 blocks and bigger.</li>
    <li>Big targets live in big rectangles, small targets in small ones. Start with the size that fits the target.</li></ul></div>`;
}

/* =========================================================
   TEACH: GRASS
   ========================================================= */
function deadCells(board,C,Rr,minPiece){
  const seen=new Set(), dead=new Set(), pockets=[];
  for(let i=0;i<board.length;i++){ if(board[i]!==0||seen.has(i)) continue;
    const comp=[], st=[i]; seen.add(i);
    while(st.length){ const j=st.pop(); comp.push(j); const x=j%C,y=Math.floor(j/C);
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ const nx=x+dx,ny=y+dy,k=ny*C+nx; if(nx>=0&&ny>=0&&nx<C&&ny<Rr&&board[k]===0&&!seen.has(k)){ seen.add(k); st.push(k); } }); }
    pockets.push(comp.length); if(comp.length<minPiece) comp.forEach(j=>dead.add(j)); }
  return {dead,pockets};
}
function teachGrass(board,C,Rr,minPiece,targetPct){
  const open=board.filter(v=>v>=0).length, cov=board.filter(v=>v>0).length, {dead,pockets}=deadCells(board,C,Rr,minPiece);
  const empty=open-cov, pct=pctTxt(cov,open), deadN=dead.size;
  return `<div class="teach-grid"><div class="tcol"><div class="tlabel">1 · Where the space went</div>
    <div class="park sm" style="grid-template-columns:repeat(${C},minmax(0,1fr))">${board.map((v,i)=>`<div class="${v===-1?'blk':v===-2?'ftn':v>0?'g':dead.has(i)?'dead':'left'}"></div>`).join('')}</div>
    <div class="legend"><span style="--c:#4f9a3e">Grass</span><span style="--c:#e85a63">Dead gap (too small for any piece)</span><span style="--c:#e3ad4e">Still open</span></div></div>
  <div class="tcol"><div class="tlabel">2 · The maths</div>
    <p><b>Coverage</b> = covered ÷ open squares<br><span class="eq">${cov} ÷ ${open} = <b>${pct}%</b></span>${targetPct?` (target ${targetPct}%)`:''}</p>
    <p><b>Dead gaps:</b> ${deadN} square${deadN===1?'':'s'} sit in pockets smaller than ${minPiece}, the smallest piece. Nothing can ever fill them.<br><span class="eq">${deadN} ÷ ${open} = ${pctTxt(deadN,open)}% lost for good</span></p>
    <p><b>Still open:</b> ${empty-deadN} square${empty-deadN===1?'':'s'} in ${pockets.filter(p=>p>=minPiece).length} usable pocket${pockets.filter(p=>p>=minPiece).length===1?'':'s'}. You ran out of drafts before filling them.</p></div></div>
  <div class="tips"><div class="tlabel">Get better</div><ul>
    <li><b>Corners and walls first.</b> The edges are the hardest places to fit shapes later.</li>
    <li><b>Never leave a 1- or 2-square hole.</b> Before you place a piece, check what gap it leaves behind.</li>
    <li><b>Take awkward shapes early</b> (L, T, zig-zag) while there's room. Save the neat ones to finish.</li>
    <li><b>Rotate and flip before you place.</b> The same piece often fits flush one way and leaves a hole another.</li>
    <li><b>Grow one solid block</b> instead of scattering pieces around the park.</li></ul></div>`;
}

/* =========================================================
   TEACH: POKER
   ========================================================= */
function teachPoker(grid,comm,chosen,best){
  const mine=evalHand([...comm,...chosen.map(i=>grid[i])]);
  return `<div class="teach-grid"><div class="tcol"><div class="tlabel">1 · What was on the table</div>
    <div class="cards sm">${grid.map((c,i)=>cardHTML(c,i,false).replace('class="card',`class="card ${best.slice(0,2).includes(i)?'best':''} ${chosen.includes(i)?'pick':''}`)).join('')}</div>
    <div class="legend"><span style="--c:#5fd39a">Best two cards</span><span style="--c:#f2b84f">Your picks</span></div>
    <div class="tlabel" style="margin-top:10px">Community</div><div class="comm">${comm.map((c,i)=>cardHTML(c,'c'+i,false)).join('')}</div></div>
  <div class="tcol"><div class="tlabel">2 · The ladder</div>
    <ol class="ladder">${HN.map((n,i)=>({n,i})).reverse().map(({n,i})=>`<li class="${i===best[2].cat?'best':''} ${i===mine.cat?'mine':''}"><span>${n}</span>${i===best[2].cat?'<b>best possible</b>':''}${i===mine.cat?'<b class="y">yours</b>':''}</li>`).join('')}</ol>
    <p>Best possible: <b>${best[2].name}</b> with ${miniCards([grid[best[0]],grid[best[1]]])}. You made <b>${mine.name}</b>.</p></div></div>
  <div class="tips"><div class="tlabel">Remember more cards</div><ul>
    <li><b>Read the table like a poker player.</b> Scan for pairs first, then suits (four of one suit means a flush is close), then runs of numbers.</li>
    <li><b>Chunk by position.</b> Learn it row by row: "top row: two Kings, a 7, a 3". Four rows of four is much easier than sixteen loose cards.</li>
    <li><b>Hunt for high-value cards.</b> Aces, Kings and any pair matter most. You don't need to remember every 4.</li>
    <li><b>Say it in your head.</b> "King of hearts, top left" sticks better than just looking.</li>
    <li><b>When the community cards land,</b> ask which two cards would complete the strongest hand, then go and find them.</li></ul></div>`;
}

/* =========================================================
   TEACH: FLAGS (used by drills and the full trial)
   ========================================================= */
function flagZones(seq,targets,picks,ordered){
  const n=seq.length, third=Math.max(1,Math.round(n/3)), z={s:0,m:0,e:0,w:picks.filter(c=>c&&!targets.includes(c)).length};
  seq.forEach((c,i)=>{ if(!targets.includes(c)) return; const hit=ordered?picks[i]===c:picks.includes(c); if(!hit) z[i<third?'s':i>=n-third?'e':'m']++; });
  return z;
}
function teachFlags(seq,targets,picks,ordered){
  const n=seq.length, hitAt=seq.map((c,i)=>targets.includes(c)?(ordered?picks[i]===c:picks.includes(c)):null);
  const missedPos=seq.map((c,i)=>hitAt[i]===false?i:-1).filter(i=>i>=0);
  const third=Math.max(1,Math.round(n/3)), zone=i=>i<third?'start':i>=n-third?'end':'middle';
  const z={start:0,middle:0,end:0}; missedPos.forEach(i=>z[zone(i)]++);
  const worst=Object.entries(z).sort((a,b)=>b[1]-a[1])[0];
  const wrong=picks.filter(c=>c&&!targets.includes(c));
  const insight = !missedPos.length&&!wrong.length ? `<p><b>Clean run.</b> Every flag found${ordered?' in the right place':''}. Next level adds more flags.</p>`
    : worst[1]===0 ? '' : {
      start:`<p><b>Your misses came early in the sequence.</b> The first flags got pushed out by the later ones. On pass 1, say each name in your head so it gets stored as a word as well as a picture.</p>`,
      middle:`<p><b>Your misses came in the middle.</b> That's the classic <i>serial-position effect</i>: we remember beginnings and endings best. On passes 2 and 3, give the middle flags extra attention.</p>`,
      end:`<p><b>Your misses came at the end.</b> The last flags had less time to be rehearsed. On pass 3, run through the whole list in your head as it plays.</p>`}[worst[0]];
  return `<div class="tlabel">1 · The sequence, reviewed</div>
  <div class="frev">${seq.map((c,i)=>`<div class="fr ${hitAt[i]===null?'off':hitAt[i]?'ok':'no'}"><span class="n">${i+1}</span><img src="${FLAGS[c]}" alt=""><small>${fname(c)}</small>${hitAt[i]===null?'<em>not in grid</em>':hitAt[i]?'<em>✓</em>':'<em>missed</em>'}</div>`).join('')}</div>
  <div class="math"><div class="tlabel">2 · What happened</div>${insight}
    ${missedPos.length?`<p>Misses by position: start ${z.start} · middle ${z.middle} · end ${z.end}.</p>`:''}
    ${wrong.length?`<p><b>Picked by mistake:</b> ${wrong.map(fname).join(', ')}. Look-alike flags (same colours, different layout) are the classic trap. Lock onto one detail that only that flag has: an emblem, a star, which way the stripes run.</p>`:''}</div>
  <div class="tips"><div class="tlabel">How memory champions do it</div><ul>
    <li><b>Chunk it.</b> Ten flags are hard to hold. Three groups of 3-3-4 are easy. Pause your mind between groups.</li>
    <li><b>Make a story.</b> Link each flag to the next: "Japan's red sun rises over Brazil's green field, where Canada's maple leaf falls…". Strange stories stick.</li>
    <li><b>Name it, don't just see it.</b> Words go to a different memory store than pictures, so you get two chances to remember.</li>
    <li><b>One unique detail per flag.</b> Not "red and white" (dozens are) but "white cross, red background", or "a dragon".</li>
    <li><b>Use all three passes.</b> Pass 1: name them. Pass 2: build the story. Pass 3: check the story against the flags.</li></ul></div>`;
}

/* =========================================================
   TEACH: SPOT (used by drills and the full trial)
   ========================================================= */
const SPOT_WHY={
  color:'Colour swaps are the most common change. While studying, say colours as words: "red boat, yellow boat, blue boat".',
  remove:'Something vanished. Counting each kind of thing ("three ducks, two rocks") makes missing items jump out.',
  move:'It moved. Remember positions relative to neighbours ("the duck is left of the dock"), not just what is there.',
  scale:'Its size changed. Compare each object with something next to it, such as a person beside a stall.',
  flip:'It now faces the other way. Notice which way boats, animals and people point.',
};
function cropBox(z){ const w=Math.max(160,z.w+80), h=Math.max(110,z.h+70), cx=z.x+z.w/2, cy=z.y+z.h/2;
  let x=clamp(cx-w/2,0,1000-w), y=clamp(cy-h/2,0,625-h); return `${x.toFixed(0)} ${y.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`; }
function cropSVG(bg,objs,z,extra=''){ return sceneSVG(bg,objs,extra).replace('viewBox="0 0 1000 625"',`viewBox="${cropBox(z)}" preserveAspectRatio="xMidYMid slice"`); }
function teachSpot(sc,alt,muts,marks){
  const missedTypes=muts.filter(m=>!m.found).map(m=>m.type), wasted=marks.filter(m=>!m.hit).length;
  const ring=m=>`<rect x="${m.zone.x}" y="${m.zone.y}" width="${m.zone.w}" height="${m.zone.h}" rx="6" fill="none" stroke="${m.found?'#63c28f':'#e3ad4e'}" stroke-width="3" stroke-dasharray="${m.found?'0':'7 5'}"/>`;
  return `<div class="tlabel">1 · Each change, before and after</div>
  <div class="spotpairs">${muts.map(m=>`<div class="sp ${m.found?'ok':'no'}"><div class="sp-h"><b>${m.found?'Found':'Missed'}</b> · ${sc.objs[m.i].k} ${MUTNAME[m.type]}</div>
    <div class="sp-imgs"><figure>${cropSVG(sc.bg,sc.objs,m.zone,ring(m))}<figcaption>Before</figcaption></figure><figure>${cropSVG(sc.bg,alt,m.zone,ring(m))}<figcaption>After</figcaption></figure></div>
    <p class="small mute">${SPOT_WHY[m.type]}</p></div>`).join('')}</div>
  <div class="math"><div class="tlabel">2 · Your round</div>
    <p>Found <b>${muts.length-missedTypes.length} of ${muts.length}</b>. ${missedTypes.length?`You missed: ${[...new Set(missedTypes)].map(t=>MUTNAME[t]).join(', ')}.`:'Nothing slipped past you.'}</p>
    ${wasted?`<p><b>${wasted} mark${wasted>1?'s':''} hit nothing.</b> With exactly one mark per change there's no room for guesses. Only mark what you're sure about, and mark the centre of the object.</p>`:''}</div>
  <div class="tips"><div class="tlabel">How to hold a scene in your head</div><ul>
    <li><b>Split it into a 3×3 grid</b> and study one box at a time, left to right, top to bottom.</li>
    <li><b>Put it into words.</b> "Two boats on the left, red then yellow. Three ducks by the reeds." Words survive the blackout better than images.</li>
    <li><b>Count every kind of thing.</b> Counts reveal anything removed or added instantly.</li>
    <li><b>Notice direction and size.</b> Which way things face, and which is bigger than its neighbour.</li>
    <li><b>Save the last 30 seconds</b> to re-check the box you skimmed fastest.</li>
    <li><b>When marking,</b> sweep the same grid in the same order you studied it.</li></ul></div>`;
}

/* =========================================================
   DRILLS
   ========================================================= */
const DRILLS={
  cubes:{
    lesson:`<ol class="rules"><li><span>A stack of cubes appears. Type how many cubes it contains.</span></li><li><span>No cube floats. Any cube you see on top stands on a full column, so the hidden ones count too.</span></li><li><span>The trick: <b>count columns, not cubes</b>. Read each column's height and add them up.</span></li></ol>`,
    levelNote:'Higher levels use bigger grids, taller stacks and less time.',
    async play(t,lv){
      const n=Math.min(6,3+Math.floor((lv-1)/3)), H=Math.min(6,2+Math.ceil(lv/2)), secs=Math.max(15,40-lv*2);
      const h=genHeights(n,H), ans=h.flat().reduce((a,b)=>a+b,0);
      show(bar(`Level ${lv} · Count the Cubes`,'How many cubes?')+`<div class="mg"><canvas id="cv" width="640" height="460"></canvas><div class="mside">${answerForm('Total','Number of cubes')}<p class="mute small">Count columns, not cubes.</p></div></div>`);
      isoCubes($('#cv'),h,false);
      const v=await askNumber(t,secs);
      return {ok:v===ans, partial:v!==null&&Math.abs(v-ans)===1,
        summary: v===null?`Time's up. There were <b>${ans}</b> cubes.`:v===ans?`<b>${ans}</b> cubes. Spot on.`:`You said ${v}. There were <b>${ans}</b>${Math.abs(v-ans)===1?', just one off':''}.`,
        teach:teachCubes(h), after:()=>isoCubes($('#tcv'),h,true), data:{v, ans, fr:+ASK_FR.toFixed(3)}};
    }},
  rect:{
    lesson:`<ol class="rules"><li><span>A grid of numbers and a target appear.</span></li><li><span>Count every rectangle of whole cells, any size and a single cell included, whose numbers add up to the target.</span></li><li><span>Work corner by corner: pick a top-left cell, grow right, then down, and stop once the total passes the target.</span></li></ol>`,
    levelNote:'Higher levels use bigger grids, bigger numbers and more answers to find.',
    async play(t,lv){
      const rows=Math.min(5,3+Math.floor(lv/4)), cols=Math.min(6,3+Math.floor(lv/2)), hi=Math.min(9,3+lv), secs=Math.max(30,80-lv*5);
      const lo=lv<3?1:2, up=lv<3?3:lv<6?5:7; let g,T,hits;
      for(let tries=0;;tries++){ g=[...Array(rows)].map(()=>[...Array(cols)].map(()=>RI(1,hi))); const all=rectList(g), by={};
        all.forEach(R=>(by[R.sum]=by[R.sum]||[]).push(R));
        const c=Object.entries(by).filter(([s,l])=>+s>=4&&l.length>=lo&&l.length<=up); if(c.length){ const p=pick(c); T=+p[0]; hits=p[1]; break; } }
      show(bar(`Level ${lv} · Count the Rectangles`,'How many rectangles make the target?')+`<div class="mg"><div><div class="rgrid" style="grid-template-columns:repeat(${cols},auto)">${g.flat().map(v=>`<i>${v}</i>`).join('')}</div></div>
        <div class="mside"><div class="eyebrow">Target sum</div><div class="target">${T}</div>${answerForm('How many?','Number of rectangles')}<p class="mute small">Any size counts, a single cell too.</p></div></div>`);
      const v=await askNumber(t,secs), ans=hits.length;
      return {ok:v===ans, partial:v!==null&&Math.abs(v-ans)===1,
        summary: v===null?`Time's up. There ${ans===1?'is':'are'} <b>${ans}</b>.`:v===ans?`<b>${ans}</b> rectangles. Every one found.`:`You said ${v}. There ${ans===1?'is':'are'} <b>${ans}</b>.`,
        teach:teachRect(g,T,hits), data:{v, ans, fr:+ASK_FR.toFixed(3)}};
    }},
  grass:{
    lesson:`<ol class="rules"><li><span>Fill the park with turf. Each draft offers three shapes. Take one, rotate (R) or flip (F) it, and place it.</span></li><li><span>Reach the coverage target before the drafts run out.</span></li><li><span>The big danger is <b>dead gaps</b>: holes too small for any piece. Every one is lost for good.</span></li></ol>`,
    levelNote:'Higher levels use bigger parks, more obstacles, odder shapes and a higher target.',
    async play(t,lv){
      const C=Math.min(10,5+Math.floor(lv/2)), Rr=Math.min(9,5+Math.floor(lv/3)), minP=3, maxP=Math.min(7,4+Math.floor(lv/3));
      const target=Math.min(90,62+lv*3), board=Array(C*Rr).fill(0);
      let blocks=Math.min(6,1+Math.floor(lv/2)); while(blocks>0){ const i=RI(0,C*Rr-1); if(board[i]===0){ board[i]=-1; blocks--; } }
      const open=board.filter(v=>v===0).length, avg=(minP+maxP)/2, drafts=Math.ceil(open*.98/avg)+1;
      show(bar(`Level ${lv} · Lay the Grass`,`Cover ${target}% of the park`,`<div class="counter" id="cov">0%</div>`)+`<div class="mg"><div class="park" id="park" style="grid-template-columns:repeat(${C},minmax(0,1fr))">${board.map((v,i)=>`<div data-i="${i}" class="${v===-1?'blk':''}"></div>`).join('')}</div>
        <div class="mside"><div class="eyebrow" id="dn"></div><div class="offers" id="offers"></div>
        <div class="tools"><button class="btn" id="rot">Rotate (R)</button><button class="btn" id="flp">Flip (F)</button><button class="btn" id="dis">Skip</button><button class="btn" id="fin">Finish</button></div><div class="msg" id="msg"></div></div></div>`);
      const cells=$$('#park div'); let sel=null, offers=[], hover=-1, done=null, pid=0, finished=false;
      const covered=()=>board.filter(v=>v>0).length;
      const place=(shape,hi)=>{ const w=Math.max(...shape.map(p=>p[0]))+1,h=Math.max(...shape.map(p=>p[1]))+1,hx=hi%C,hy=Math.floor(hi/C); return shape.map(([x,y])=>[hx-Math.floor((w-1)/2)+x,hy-Math.floor((h-1)/2)+y]); };
      const fits=pos=>pos.every(([x,y])=>x>=0&&y>=0&&x<C&&y<Rr&&board[y*C+x]===0);
      const paint=()=>{ cells.forEach((el,i)=>{ el.classList.remove('gok','gbad'); el.classList.toggle('g',board[i]>0); });
        if(sel&&hover>=0){ const pos=place(sel.shape,hover), ok=fits(pos); pos.forEach(([x,y])=>{ if(x>=0&&y>=0&&x<C&&y<Rr) cells[y*C+x].classList.add(ok?'gok':'gbad'); }); }
        const p=pctTxt(covered(),open); $('#cov').textContent=`${p}%`; $('#cov').classList.toggle('hit',p>=target); };
      const paintOffers=()=>{ $('#offers').innerHTML=offers.map((o,k)=>`<button class="offer ${sel&&sel.k===k?'sel':''}" data-k="${k}">${pieceHTML(sel&&sel.k===k?sel.shape:o)}<span>${o.length} squares</span></button>`).join('');
        $$('#offers .offer').forEach(b=>b.onclick=()=>{ const k=+b.dataset.k; sel={k,shape:offers[k]}; paintOffers(); paint(); $('#msg').className='msg'; $('#msg').textContent='Tap the park to place it.'; }); };
      const rotate=()=>{ if(sel){ sel.shape=rotP(sel.shape); paintOffers(); paint(); } }, flip=()=>{ if(sel){ sel.shape=flipP(sel.shape); paintOffers(); paint(); } };
      $('#rot').onclick=rotate; $('#flp').onclick=flip; $('#dis').onclick=()=>done&&done(); $('#fin').onclick=()=>{ finished=true; done&&done(); };
      document.onkeydown=e=>{ if(e.key==='r'||e.key==='R') rotate(); if(e.key==='f'||e.key==='F') flip(); };
      cells.forEach((el,i)=>{ el.onmouseenter=()=>{hover=i;paint();};
        el.onclick=()=>{ hover=i; if(!sel){ $('#msg').className='msg no'; $('#msg').textContent='Pick a piece first.'; return; }
          const pos=place(sel.shape,i); if(!fits(pos)){ paint(); $('#msg').className='msg no'; $('#msg').textContent="That piece doesn't fit there."; return; }
          pid++; pos.forEach(([x,y])=>board[y*C+x]=pid); sel=null; hover=-1; paint(); done&&done(); }; });
      $('#park').onmouseleave=()=>{hover=-1;paint();};
      for(let d=0;d<drafts&&!finished;d++){
        offers=[...Array(3)].map(()=>genPoly(RI(minP,maxP))); sel=null;
        $('#dn').textContent=`Draft ${d+1} of ${drafts}`; paintOffers(); paint();
        await new Promise(r=>done=r); G(t);
        if(pctTxt(covered(),open)>=100) break;
      }
      document.onkeydown=null;
      const p=pctTxt(covered(),open);
      return {ok:p>=target, partial:p>=target-8&&p<target,
        summary:`You covered <b>${p}%</b> of the park. The target was ${target}%.`,
        teach:teachGrass(board,C,Rr,minP,target), data:{cov:+(p/100).toFixed(3), dead:+(deadCells(board,C,Rr,minP).dead.size/open).toFixed(3)}};
    }},
  poker:{
    lesson:`<ol class="rules"><li><span>Memorize the cards before they flip face down.</span></li><li><span>Community cards are revealed. Flip <b>two</b> of the hidden cards to make the best five-card hand.</span></li><li><span>Remember the important cards (pairs, high cards, suits), not every card.</span></li></ol>`,
    levelNote:'Higher levels add cards, cut the memorizing time and hide the community cards until the cards flip.',
    async play(t,lv){
      const N=lv<=2?8:lv<=5?12:16, secs=Math.max(8,22-lv*1.4), showComm=lv<=3;
      const deck=shuffle(SUITS.flatMap(s=>[...Array(13)].map((_,k)=>({r:k+2,s})))), grid=deck.slice(0,N), comm=deck.slice(N,N+3);
      const commHTML=`<div class="mside"><div class="eyebrow">Community cards</div><div class="comm">${comm.map((c,i)=>cardHTML(c,'c'+i,false)).join('')}</div><div class="msg" id="msg"></div></div>`;
      show(bar(`Level ${lv} · Memory Poker`,`Memorize ${N} cards`)+`<div class="mg"><div class="cards" id="cards">${grid.map((c,i)=>cardHTML(c,i,false)).join('')}</div>${showComm?commHTML:'<div class="mside"><p class="mute small">Community cards appear once these flip.</p></div>'}</div>`);
      $$('.card').forEach(b=>b.disabled=true);
      await timer(t,Math.round(secs),$('#clk')).p;
      const chosen=[];
      show(bar(`Level ${lv} · Memory Poker`,'Flip 2 cards to finish your hand','<div class="counter" id="pl">2 left</div>')+`<div class="mg"><div class="cards" id="cards">${grid.map((c,i)=>cardHTML(c,i,true)).join('')}</div>${commHTML}</div>`);
      $$('.comm .card').forEach(b=>b.disabled=true);
      await new Promise(res=>{ $$('#cards .card').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; if(chosen.includes(i)||chosen.length>=2) return;
        chosen.push(i); b.outerHTML=cardHTML(grid[i],i,false).replace('class="card','class="card pick'); $('#pl').textContent=`${2-chosen.length} left`; if(chosen.length===2) res(); }); });
      G(t);
      const pairs=[]; for(let a=0;a<N;a++)for(let b=a+1;b<N;b++) pairs.push([a,b,evalHand([...comm,grid[a],grid[b]])]);
      const best=pairs.reduce((m,p)=>p[2].v>m[2].v?p:m), mine=evalHand([...comm,grid[chosen[0]],grid[chosen[1]]]);
      return {ok:mine.cat===best[2].cat, partial:mine.cat===best[2].cat-1,
        summary:`You made <b>${mine.name}</b>. The best possible was <b>${best[2].name}</b>.`,
        teach:teachPoker(grid,comm,chosen,best), data:{bc:best[2].cat, mc:mine.cat}};
    }},
  flags:{
    lesson:`<ol class="rules"><li><span>A run of flags flashes past, one second each.</span></li><li><span>Then pick them out of a grid${'' }. At higher levels the order matters too.</span></li><li><span>Name each flag in your head and link them into a story.</span></li></ol>`,
    levelNote:'Higher levels show more flags, fewer passes and bigger grids, and from level 7 the order counts.',
    async play(t,lv){
      const n=Math.min(10,2+lv), passes=lv<=4?3:2, gridN=Math.min(25,n*2+6+lv), ordered=lv>=7;
      const all=shuffle(Object.keys(FLAGS)), seq=all.slice(0,n), grid=shuffle([...seq,...all.slice(n,n+gridN-n)]);
      show(`<div class="fshow"><div class="fmeta"><span id="fpass"></span><span id="fidx"></span></div><div class="fframe"><img id="fbig" alt="Flag"></div><div class="pips" id="pips">${'<i></i>'.repeat(n)}</div></div>`);
      const big=$('#fbig'), pips=$$('#pips i');
      for(let p=0;p<passes;p++) for(let i=0;i<n;i++){ big.src=FLAGS[seq[i]]; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
        $('#fpass').textContent=`Level ${lv} · pass ${p+1} of ${passes}`; $('#fidx').textContent=`Flag ${i+1} / ${n}`; pips.forEach((e,j)=>e.className=j<i?'on':j===i?'cur':''); await W(t,1000); }
      show(`<div class="center"><div class="eyebrow">Get ready</div><div class="huge" id="cd">3</div></div>`);
      for(let s=3;s>0;s--){ $('#cd').textContent=s; await W(t,1000); }
      const ans=Array(n).fill(null);
      show(bar(`Level ${lv} · Flag Memory`,ordered?'Put them back in order':`Find the ${n} flags`)+`<div class="slots" id="slots" style="grid-template-columns:repeat(${Math.min(n,10)},minmax(0,1fr))"></div><div class="fgrid" id="fgrid"></div><div class="actions"><button class="btn primary" id="sub">Lock in answer</button></div>`);
      const paint=()=>{ $('#slots').innerHTML=ans.map((c,i)=>`<button class="slot ${c?'filled':''}" data-i="${i}">${c?`<img src="${FLAGS[c]}" alt="">`:i+1}</button>`).join('');
        $('#fgrid').innerHTML=grid.map(c=>{const k=ans.indexOf(c);return `<button class="fbtn ${k>=0?'used':''}" data-c="${c}" aria-label="Flag option"><img src="${FLAGS[c]}" alt="">${k>=0?`<span class="tag">${ordered?k+1:'✓'}</span>`:''}</button>`}).join('');
        $$('#slots .slot').forEach(b=>b.onclick=()=>{ans[+b.dataset.i]=null;paint();});
        $$('#fgrid .fbtn').forEach(b=>b.onclick=()=>{const c=b.dataset.c,k=ans.indexOf(c); if(k>=0) ans[k]=null; else {const e=ans.indexOf(null); if(e>=0) ans[e]=c;} paint();}); };
      paint(); const tm=timer(t,Math.max(30,45+n*2-lv),$('#clk')); $('#sub').onclick=()=>tm.stop('sub'); await tm.p;
      const score=ordered?seq.filter((c,i)=>ans[i]===c).length:seq.filter(c=>ans.includes(c)).length;
      return {ok:score===n, partial:score>=n-1&&score<n,
        summary:`You got <b>${score} of ${n}</b>${ordered?' in the right place':''}.`,
        teach:teachFlags(seq,seq,ans,ordered), data:{zm:flagZones(seq,seq,ans,ordered)}};
    }},
  spot:{
    lesson:`<ol class="rules"><li><span>Study the scene. When you're ready, it blacks out for a moment.</span></li><li><span>The scene returns with some changes. You get exactly one mark per change.</span></li><li><span>Study in a 3×3 grid, put what you see into words, and count each kind of thing.</span></li></ol>`,
    levelNote:'Higher levels use busier scenes, more changes and less study time.',
    async play(t,lv){
      const theme=lv<=3?'fishing':lv<=6?'market':'beach', full=genScene(theme), keep=Math.min(full.objs.length,10+lv*6);
      const idx=new Set(shuffle(full.objs.map((_,i)=>i)).slice(0,keep)), sc={bg:full.bg,objs:full.objs.filter((_,i)=>idx.has(i))};
      const k=Math.min(5,1+Math.ceil(lv/2)), mt=mutate(sc.objs), muts=mt.muts.slice(0,k), alt=sc.objs.map((o,i)=>muts.some(m=>m.i===i)?mt.alt[i]:o);
      const study=Math.max(25,75-lv*5);
      show(bar(`Level ${lv} · Spot the Change`,'Study the scene',`<div style="display:flex;gap:12px;align-items:center"><button class="btn" id="ready">I'm ready</button><div class="clock" id="clk"></div></div>`)+`<div class="pic">${sceneSVG(sc.bg,sc.objs)}</div>`);
      const tm=timer(t,study,$('#clk')); $('#ready').onclick=()=>tm.stop('r'); await tm.p; const sf=Math.min(1,tm.elapsed()/(study*1000));
      show(bar(`Level ${lv} · Spot the Change`,'Hold it in your mind','<div class="clock" id="clk"></div>')+`<div class="blank"></div>`);
      await timer(t,3,$('#clk')).p;
      const marks=[];
      show(bar(`Level ${lv} · Spot the Change`,`Find ${k} change${k>1?'s':''}`,`<div style="display:flex;gap:14px;align-items:center"><div class="marksleft" id="ml">${'<i></i>'.repeat(k)}</div><div class="clock" id="clk"></div></div>`)+`<div class="pic marking" id="pic">${sceneSVG(sc.bg,alt)}</div>`);
      const svg=$('#pic svg'), mg=svg.querySelector('#marks'), tm2=timer(t,60+k*10,$('#clk'));
      svg.addEventListener('click',e=>{ if(marks.length>=k) return; const pt=svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; const p=pt.matrixTransform(svg.getScreenCTM().inverse());
        const hit=muts.find(m=>!m.found&&p.x>=m.zone.x&&p.x<=m.zone.x+m.zone.w&&p.y>=m.zone.y&&p.y<=m.zone.y+m.zone.h); if(hit) hit.found=true;
        marks.push({x:p.x,y:p.y,hit:!!hit}); mg.insertAdjacentHTML('beforeend',xMark(p.x,p.y)); $$('#ml i').forEach((el,j)=>el.classList.toggle('used',j<marks.length)); if(marks.length===k) setTimeout(()=>tm2.stop('done'),400); });
      await tm2.p;
      const got=muts.filter(m=>m.found).length;
      return {ok:got===k, partial:got===k-1&&k>1, summary:`You found <b>${got} of ${k}</b>.`, teach:teachSpot(sc,alt,muts,marks),
        data:{ty:muts.map(m=>[m.type,m.found?1:0]), wa:marks.filter(m=>!m.hit).length, sf:+sf.toFixed(3)}};
    }},
};

/* Either Or: why each choice pays what it pays */
const CHOICE_TIPS={
  'Safe or Bold':'Bold pays 3 but only to a minority. If you expect most rivals to be greedy, Safe is the smart +1.',
  'Follow the Crowd':'A pure majority game: guess what most people will pick, not what you prefer.',
  'Lone Wolf':'The mirror of Follow the Crowd: you want the side the fewest people choose.',
  'Split the Pot':'8 points shared: with 2 sharers it’s 4 each, with 8 it’s 1 each. Share only when you expect few others to.',
  'Coin Toss':'The flip averages (3 − 1) ÷ 2 = +1, the same as Pass. Only gamble when you need to catch up.',
  'The Few Who Dare':'+4 only if two or fewer dare. Most players fear the −2, so daring can work when everyone plays scared.',
  'Majority Tax':'The minority side wins. Think one step ahead of what the crowd expects.',
  'Big Pot':'12 shared is great with few sharers. Hold pays only if three or fewer hold.',
  'Narrow Window':'Exactly 2–3 players must slip through. Reading the room matters more than the payout.',
  'Final Gamble':'+6 or −3 versus a safe +2. Leading? Cash out. Behind? It may be your only shot.',
};
