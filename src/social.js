/* =========================================================
   PROFILES · AVATARS · LEADERBOARDS · LIVE · SHARING
   ========================================================= */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS_KEY = 'dg.profile.v1';
const AV_OPTS = {
  skin:['#ff5a6a','#ff8a3d','#b56cff','#4fc3a1','#5aa9ff','#f2b84f'],
  horn:['none','nubs','curly','tall','ram'],
  hornc:['#2a1420','#f7ede0','#f2b84f'],
  eyes:['round','sly','big','sleepy'],
  mouth:['smile','fang','smirk','o'],
  acc:['none','tophat','crown','shades','bow'],
  bg:['#3a1626','#1f3a5a','#3a1f5a','#1f4a3a','#5a3a1f'],
};
const AV_LABEL = {skin:'Skin',horn:'Horns',hornc:'Horn colour',eyes:'Eyes',mouth:'Mouth',acc:'Extra',bg:'Backdrop'};
const OPT_LABEL = {none:'None',nubs:'Nubs',curly:'Curly',tall:'Tall',ram:'Ram',round:'Round',sly:'Sly',big:'Big',sleepy:'Sleepy',
  smile:'Smile',fang:'Fang',smirk:'Smirk',o:'Oh!',tophat:'Top hat',crown:'Crown',shades:'Shades',bow:'Bow tie'};
const MOOD_LABEL = {idle:'Idle',great:'All points',ok:'Some points',sad:'No points'};
const LINES = {
  great:['Flawless. The house is sweating.','Perfect score. Devilishly good.','Every single one. Show-off.','Untouchable. Who taught you that?'],
  ok:['Points on the board. Go again?','Not bad. The devil is mildly impressed.','Solid. Now make it perfect.','Close. You can smell the top spot.'],
  sad:['Ouch. Zero. The house thanks you.','Nothing this time. Shake it off.','Even devils have off days.','The only way from here is up.'],
};
const randAvatar = () => { const a={}; for (const k in AV_OPTS) a[k]=pick(AV_OPTS[k]); return a; };
const cleanAv = a => { const o={}; for (const k in AV_OPTS) o[k]=AV_OPTS[k].includes(a?.[k])?a[k]:AV_OPTS[k][0]; return o; };
const cleanNick = s => String(s||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,18);
const levelOf = xp => 1 + Math.floor((xp||0)/100);
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

function avatarSVG(a, mood='idle'){
  a = cleanAv(a);
  const D='#1a0c14', s=a.skin, hc=a.hornc;
  const horns = {none:'',
    nubs:`<path d="M38 36q-3-13 8-15q3 9-2 17zM82 36q3-13-8-15q-3 9 2 17z" fill="${hc}"/>`,
    curly:`<path d="M36 38C18 32 20 9 37 11C28 16 30 27 43 31zM84 38C102 32 100 9 83 11C92 16 90 27 77 31z" fill="${hc}"/>`,
    tall:`<path d="M38 38L29 2L49 31zM82 38L91 2L71 31z" fill="${hc}"/>`,
    ram:`<path d="M34 46C13 46 11 20 30 20C41 20 43 31 37 35C33 31 26 31 28 37C30 41 36 41 40 39zM86 46C107 46 109 20 90 20C79 20 77 31 83 35C87 31 94 31 92 37C90 41 84 41 80 39z" fill="${hc}"/>`};
  const ln = (d,w=4) => `<path d="${d}" stroke="${D}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  let eyes;
  if (mood==='great') eyes = ln('M39 64q7-9 14 0M67 64q7-9 14 0');
  else if (mood==='sad') eyes = ln('M37 57q7-1 12-6M83 57q-7-1-12-6',3)+`<circle cx="46" cy="64" r="4.5" fill="${D}"/><circle cx="74" cy="64" r="4.5" fill="${D}"/><path d="M78 70q-5 9 0 11q5-2 0-11z" fill="#8fd0f0"/>`;
  else eyes = {
    round:`<circle cx="46" cy="62" r="8" fill="#fff"/><circle cx="74" cy="62" r="8" fill="#fff"/><circle cx="47" cy="63" r="4" fill="${D}"/><circle cx="75" cy="63" r="4" fill="${D}"/>`,
    sly:`<ellipse cx="46" cy="63" rx="8" ry="5" fill="#fff"/><ellipse cx="74" cy="63" rx="8" ry="5" fill="#fff"/><circle cx="49" cy="64" r="3.5" fill="${D}"/><circle cx="77" cy="64" r="3.5" fill="${D}"/>`+ln('M37 57l17 3M83 57l-17 3',3),
    big:`<circle cx="46" cy="61" r="10" fill="#fff"/><circle cx="74" cy="61" r="10" fill="#fff"/><circle cx="47" cy="62" r="6" fill="${D}"/><circle cx="75" cy="62" r="6" fill="${D}"/><circle cx="49" cy="59" r="2" fill="#fff"/><circle cx="77" cy="59" r="2" fill="#fff"/>`,
    sleepy:ln('M39 63q7 5 14 0M67 63q7 5 14 0'),
  }[a.eyes];
  let mouth;
  if (mood==='great') mouth = `<path d="M45 76Q60 99 75 76Z" fill="${D}"/><path d="M52 86Q60 94 68 86Q60 81 52 86" fill="#ff5a79"/>`;
  else if (mood==='sad') mouth = ln('M48 87Q60 77 72 87');
  else if (mood==='ok') mouth = ln('M46 78Q60 92 74 78');
  else mouth = {
    smile:ln('M48 79Q60 89 72 79'),
    fang:ln('M48 79Q60 89 72 79')+`<path d="M52 82l3 6l3-5zM62 83l3 5l3-6z" fill="#fff"/>`,
    smirk:ln('M50 82Q63 86 73 77'),
    o:`<ellipse cx="60" cy="82" rx="5" ry="6.5" fill="${D}"/>`,
  }[a.mouth];
  const acc = {none:'',
    tophat:`<rect x="41" y="8" width="38" height="24" rx="3" fill="${D}"/><rect x="32" y="29" width="56" height="7" rx="3.5" fill="${D}"/><rect x="41" y="23" width="38" height="5" fill="#ff2d55"/>`,
    crown:`<path d="M40 35L43 15L52 27L60 10L68 27L77 15L80 35Z" fill="#f2b84f" stroke="#b07a1f" stroke-width="2" stroke-linejoin="round"/>`,
    shades:`<rect x="35" y="55" width="22" height="13" rx="5" fill="#111"/><rect x="63" y="55" width="22" height="13" rx="5" fill="#111"/><rect x="56" y="59" width="8" height="3" fill="#111"/><rect x="39" y="57" width="7" height="3" rx="1.5" fill="#fff" opacity=".5"/>`,
    bow:`<path d="M60 99L45 91V107ZM60 99L75 91V107Z" fill="#ff2d55"/><circle cx="60" cy="99" r="4.5" fill="#c4183f"/>`}[a.acc];
  const spark = mood==='great' ? `<g class="spk" fill="#ffd88a"><path d="M14 30l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z"/><path d="M100 18l2 5l5 2l-5 2l-2 5l-2-5l-5-2l5-2z"/><path d="M104 74l2 4l4 2l-4 2l-2 4l-2-4l-4-2l4-2z"/></g>` : '';
  return `<svg class="avsvg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><clipPath id="avclip"><circle cx="60" cy="60" r="60"/></clipPath></defs>
    <circle cx="60" cy="60" r="60" fill="${a.bg}"/>
    <g clip-path="url(#avclip)"><path d="M24 124Q28 96 60 96Q92 96 96 124Z" fill="${s}"/><path d="M24 124Q28 96 60 96Q92 96 96 124Z" fill="#000" opacity=".15"/></g>
    ${horns[a.horn]}
    <ellipse cx="60" cy="66" rx="35" ry="32" fill="${s}"/>
    <ellipse cx="47" cy="49" rx="11" ry="6" fill="#fff" opacity=".2"/>
    <circle cx="38" cy="76" r="5.5" fill="#ff2d55" opacity=".28"/><circle cx="82" cy="76" r="5.5" fill="#ff2d55" opacity=".28"/>
    <g class="eyes">${eyes}</g>${mouth}${acc}${spark}</svg>`;
}
const avatarHTML = (a, mood='idle', size=48) => `<span class="av ${mood}" style="--s:${size}px">${avatarSVG(a,mood)}</span>`;
const FLAME = `<svg class="flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6c0 2 1 3 2 3c0-4-1-6 1-9z" fill="#ff7a3d"/><path d="M12 12c.5 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3c0 1 .5 1.5 1 1.5c0-1.5 0-2.5.5-3.5z" fill="#ffd88a"/></svg>`;

/* ---------- profile state ---------- */
let ME = null, DB = null, USER = null, ROOM = null, UID = null, CAN_SAVE = false, ONBOARDING = false;
let SUBS = [];
const addSub = u => { if (typeof u === 'function') SUBS.push(u); };
const clearSubs = () => { SUBS.forEach(u=>{ try{u();}catch(e){} }); SUBS = []; };
const BEST = {flags1:'Flags · Level 1', flags2:'Flags · Level 2', eo:'Either Or', spot:'Spot the Difference'};
function normProfile(p){
  if (!p) return null;
  return {nick:cleanNick(p.nick)||'Contestant', av:cleanAv(p.av), xp:Math.max(0,+p.xp||0), games:Math.max(0,+p.games||0),
    streak:Math.max(0,+p.streak||0), last:typeof p.last==='string'?p.last:'',
    best:{flags1:+(p.best?.flags1??p.best_flags1)||0, flags2:+(p.best?.flags2??p.best_flags2)||0, eo:+(p.best?.eo??p.best_eo)||0, spot:+(p.best?.spot??p.best_spot)||0},
    skill:cleanSkill(p.skill), log:cleanLog(p.log)};
}
function loadLocal(){ try{ return normProfile(JSON.parse(localStorage.getItem(LS_KEY)||'null')); }catch(e){ return null; } }
function saveLocal(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(ME)); }catch(e){} }
function playerDoc(){
  return {nick:ME.nick, av:cleanAv(ME.av), xp:ME.xp, level:levelOf(ME.xp), games:ME.games, streak:ME.streak, last:ME.last,
    best_flags1:ME.best.flags1, best_flags2:ME.best.flags2, best_eo:ME.best.eo, best_spot:ME.best.spot, skill:cleanSkill(ME.skill), stats:publicStats(analyze(ME.log)), updated:Date.now()};
}
let saveChain = Promise.resolve(), logChain = Promise.resolve(), LOG_SAVED = 0;
function saveRemote(){
  if (!DB || !UID || !CAN_SAVE || !ME) return;
  const d = playerDoc();
  saveChain = saveChain.then(()=>DB.doc('players/'+UID).set(d)).catch(e=>{ if (e && e.code==='invalid_argument') CAN_SAVE=false; });
  /* the full attempt log is private to this player (data/users/<id>/ is readable only by them) */
  const log = cleanLog(ME.log);
  if (log.length && log.length!==LOG_SAVED){ LOG_SAVED=log.length;
    logChain = logChain.then(()=>DB.doc('data/users/'+UID+'/log').set({events:log})).catch(()=>{}); }
}
function persist(){ saveLocal(); saveRemote(); paintHeader(); lobbyPresence(); }
function lobbyPresence(){ if (ROOM && ME) ROOM.presence({nick:ME.nick, av:cleanAv(ME.av), lv:levelOf(ME.xp)}).catch(()=>{}); }

function recordResult(game, score, max, opts={}){
  const today=new Date().toDateString(), yest=new Date(Date.now()-864e5).toDateString();
  if (ME.last!==today){ ME.streak = ME.last===yest ? ME.streak+1 : 1; ME.last=today; }
  const before=levelOf(ME.xp), perfect=max>0 && score>=max;
  const gain = opts.xp ?? (10 + Math.max(0,score)*10 + (perfect?50:0) + (opts.bonus||0));
  ME.xp += gain; ME.games += 1;
  const newBest = score > (ME.best[game]||0); if (newBest) ME.best[game]=score;
  if (opts.log!==false) ME.log=[...(ME.log||[]),{g:game,m:'g',ok:perfect?1:0,s:score,mx:max,...(opts.data||{}),at:Date.now()}].slice(-LOG_MAX);
  persist();
  const mood = opts.mood || (perfect?'great':score>0?'ok':'sad');
  return {game, score, max, gain, mood, newBest, levelUp:levelOf(ME.xp)>before, text:opts.text||`${score}/${max}`, line:pick(LINES[mood])};
}
const xpBar = () => `<div class="xpwrap"><div class="xpbar"><i style="width:${ME.xp%100}%"></i></div><small>Level ${levelOf(ME.xp)} · ${ME.xp%100}/100 XP to level ${levelOf(ME.xp)+1}</small></div>`;
/* compact strip on the detailed results page (the big moment is celebrate()) */
function reactionHTML(r){
  return `<div class="resbar ${r.mood}">${avatarHTML(ME.av,'idle',52)}
    <div class="rb-txt"><b>${esc(r.text)}</b><small>+${r.gain} XP · ${ME.streak}-day streak · Level ${levelOf(ME.xp)}</small></div>
    <div class="rb-act"><button class="btn primary" id="share">Share</button><button class="btn" id="rinvite">Invite friends</button><button class="btn" id="seelb">Leaderboard</button></div></div>`;
}
function wireReaction(r){
  const sh=$('#share'), lb=$('#seelb'), iv=$('#rinvite');
  if (iv) iv.onclick=()=>inviteSheet();
  if (sh) sh.onclick=()=>shareSheet(r);
  if (lb) lb.onclick=()=>run(()=>showLeaderboard(r.game));
}
/* Duolingo-style "round complete" moment, shown once a game ends */
const DONE_HEAD = {great:'Perfect round!', ok:'Nice work!', sad:'Tough round'};
const DONE_LABEL = {great:'Flawless', ok:'Score', sad:'Score'};
function celebrate(t, r, contLabel='Continue'){
  show(`<section class="done ${r.mood}">
    <div class="done-av"><div class="halo"></div>${avatarHTML(ME.av,r.mood,210)}</div>
    <h1 class="done-h">${DONE_HEAD[r.mood]}</h1>
    <p class="done-sub">${esc(r.line)}</p>
    <div class="dstats">
      <div class="dstat xp"><span>Total XP</span><b><i id="cxp">0</i></b></div>
      <div class="dstat sc"><span>${DONE_LABEL[r.mood]}</span><b>${esc(r.text)}</b></div>
      <div class="dstat st"><span>Streak</span><b>${FLAME}${ME.streak}</b></div>
    </div>
    ${r.newBest||r.levelUp?`<div class="done-badges">${r.newBest?'<span class="badge">New personal best</span>':''}${r.levelUp?`<span class="badge lv">Level up · ${levelOf(ME.xp)}</span>`:''}</div>`:''}
    <div class="done-xp">${xpBar()}</div>
    <div class="done-actions"><button class="btn" id="cshare">Share</button><button class="btn" id="cinvite">Invite</button><button class="btn primary big" id="cont">${contLabel}</button></div>
    <button class="linkish" id="chal">Challenge a friend to beat ${esc(r.text)}</button></section>`);
  $('#cinvite').onclick=()=>inviteSheet();
  $('#chal').onclick=()=>inviteSheet(`I just scored ${r.text} on ${BEST[r.game]}. Beat that.`);
  const el=$('#cxp'), t0=performance.now();
  const step=now=>{ if(!el.isConnected) return; const k=Math.min(1,(now-t0)/900); el.textContent=Math.round(r.gain*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  if (r.mood==='great') setTimeout(confetti,250);
  $('#cshare').onclick=()=>shareSheet(r);
  return clickOnce(t,'#cont');
}
function confetti(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box=document.createElement('div'); box.className='confetti';
  const cols=['#ff2d55','#f2b84f','#5fd39a','#5aa9ff','#b56cff','#ffd88a'];
  for (let i=0;i<70;i++){ const p=document.createElement('i');
    p.style.cssText=`left:${R(0,100)}%;background:${pick(cols)};animation-delay:${R(0,.5)}s;animation-duration:${R(1.6,2.8)}s;--dx:${R(-80,80)}px;--r:${R(-540,540)}deg`;
    box.appendChild(p); }
  document.body.appendChild(box); setTimeout(()=>box.remove(),3600);
}

/* ---------- header ---------- */
function paintHeader(){
  const n=$('#hnav'), b=$('#bnav'); if (!n) return;
  n.hidden=!ME; if (b) b.hidden=!ME; document.body.classList.toggle('has-bnav',!!ME);
  if (!ME) return;
  $('#hme').innerHTML=`${avatarHTML(ME.av,'idle',30)}<span class="hlv">Lv ${levelOf(ME.xp)}</span><span class="hstreak">${FLAME}${ME.streak}</span>`;
  const bm=$('#bnav .bme-av'); if (bm) bm.innerHTML=avatarHTML(ME.av,'idle',26);
}
let NAV_ON='';
function setNav(k){ NAV_ON=k; $$('[data-nav]').forEach(b=>{ b.classList.toggle('on',b.dataset.nav===k); if(b.dataset.nav===k) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); }); }
function goNav(k){
  if (!ME) return;
  if (k==='invite') return inviteSheet();
  if (k==='home') return menu();
  if (k==='train') return run(()=>showTrainHub());
  if (k==='live') return run(showLive);
  if (k==='lb') return run(()=>showLeaderboard('xp'));
  if (k==='me') return run(showProfile);
}
const BACK='<button class="backlink" data-back>← Home</button>';
function wireHeader(){
  $$('[data-nav]').forEach(b=>b.onclick=()=>goNav(b.dataset.nav));
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-back]'); if(b&&ME) menu(); });
}

/* ---------- invite friends ---------- */
/* One place to change the links. When the apps ship, fill in the store links (or swap `web` for a smart link that sends phones to the right store). */
const STANDALONE = !!window.DG_STANDALONE;
const INVITE = { web: window.DG_SITE_URL || 'https://claude.ai/artifact/1yrfLtvABxgGbPrn5ZDMAb', ios:'', android:'' };
function inviteText(extra){
  return `Join me on Devil's Gambit: three games for your memory, strategy and eye. I'm ${ME?ME.nick:'playing'}${ME?`, level ${levelOf(ME.xp)}`:''}.${extra?' '+extra:''} Play here: ${INVITE.web}`;
}
function inviteSheet(extra){
  const old=$('.sheet'); if (old) old.remove();
  const el=document.createElement('div'); el.className='sheet';
  const txt=inviteText(extra), enc=encodeURIComponent(txt), url=encodeURIComponent(INVITE.web);
  const store=(href,label,sub)=> href?`<a class="store" target="_blank" rel="noopener" href="${esc(href)}"><b>${label}</b><small>${sub}</small></a>`:`<span class="store soon" aria-disabled="true"><b>${label}</b><small>Coming soon</small></span>`;
  el.innerHTML=`<div class="sheet-card" role="dialog" aria-modal="true" aria-label="Invite friends">
    <button class="x" aria-label="Close">×</button>
    <div class="inv-head">${ME?avatarHTML(ME.av,'great',72):''}<div><div class="eyebrow">Invite friends</div><h2>More rivals, more fun</h2></div></div>
    <div class="linkbox"><input id="invlink" readonly aria-label="Invite link"><button class="btn primary" id="invcopy">Copy link</button></div>
    <div class="socials">
      <a class="soc" target="_blank" rel="noopener" href="https://wa.me/?text=${enc}">WhatsApp</a>
      <a class="soc" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc}">X</a>
      <a class="soc" target="_blank" rel="noopener" href="https://t.me/share/url?url=${url}&text=${encodeURIComponent(txt.replace(' Play here: '+INVITE.web,''))}">Telegram</a>
      <a class="soc" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${url}">Facebook</a>
    </div>
    <div class="eyebrow" style="margin-top:4px">Get the game</div>
    <div class="stores">
      <a class="store web" target="_blank" rel="noopener" href="${esc(INVITE.web)}"><b>Play in browser</b><small>Works on any device</small></a>
      ${store(INVITE.ios,'App Store','iPhone and iPad')}${store(INVITE.android,'Google Play','Android')}
    </div>
    <textarea id="invtext" readonly rows="3" aria-label="Invite message"></textarea>
    <div class="actions tight"><button class="btn" id="invcopytxt">Copy message</button></div>
    <p class="mute small" id="invmsg"></p></div>`;
  document.body.appendChild(el);
  $('#invlink').value=INVITE.web; $('#invtext').value=txt;
  const close=()=>{ el.remove(); document.removeEventListener('keydown',onKey); };
  const onKey=e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown',onKey);
  el.addEventListener('click',e=>{ if(e.target===el) close(); });
  el.querySelector('.x').onclick=close;
  const copy=(s,field)=>{ const done=()=>$('#invmsg').textContent='Copied. Paste it to your friends.';
    const fail=()=>{ $(field).select(); $('#invmsg').textContent='Press Ctrl+C or ⌘C to copy.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(done,fail); else fail(); };
  $('#invcopy').onclick=()=>copy(INVITE.web,'#invlink');
  $('#invcopytxt').onclick=()=>copy(txt,'#invtext');
  setTimeout(()=>{ const x=el.querySelector('.x'); x&&x.focus(); },50);
}

/* ---------- avatar builder ---------- */
/* Memoji-style maker: big live preview, category tabs, and option tiles that each show YOUR avatar with that option */
const MAKER_TABS=[['skin','Skin'],['horn','Horns'],['eyes','Eyes'],['mouth','Mouth'],['acc','Extras'],['bg','Backdrop']];
function showBuilder(first){
  RUN++; clearSubs(); leaveMatch(); setBoard(false); crumb(first?'Welcome':'Your avatar'); ONBOARDING=!!first; setNav(first?'':'me');
  const draft={nick:ME?.nick||'', av:cleanAv(ME?.av||randAvatar())}; let tab='skin';
  show(`<section class="maker">
    <div class="maker-stage"><div class="stagelight"></div>
      <div class="eyebrow">${first?'Welcome, contestant':'Edit your look'}</div>
      <h1>${first?'Make your devil':'Your devil'}</h1>
      <div id="bav" class="bav"></div>
      <button class="btn" id="rand">Surprise me</button></div>
    <div class="maker-panel">
      <div class="mtabs" role="tablist">${MAKER_TABS.map(([k,l])=>`<button class="mtab" role="tab" data-t="${k}">${l}</button>`).join('')}</div>
      <div id="swrow" class="swrow"></div>
      <div id="tiles" class="mtiles"></div>
      <div class="maker-foot">
        <label class="field" for="nick"><span>Nickname</span><input id="nick" maxlength="18" autocomplete="off" placeholder="e.g. Lucky Lucifer"></label>
        <div class="actions tight"><button class="btn primary big" id="save">${first?'Done · enter the game':'Save changes'}</button>${first?'':'<button class="btn" id="cancel">Cancel</button>'}</div>
      </div></div></section>`);
  $('#nick').value=draft.nick;
  const paintTab=()=>{
    $$('.mtab').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    const sw = tab==='horn' ? 'hornc' : null;
    $('#swrow').innerHTML = sw ? `<span>Horn colour</span>${AV_OPTS[sw].map(v=>`<button class="sw ${draft.av[sw]===v?'on':''}" data-sw="${v}" style="--c:${v}" aria-label="Horn colour"></button>`).join('')}` : '';
    $('#tiles').innerHTML = AV_OPTS[tab].map(v=>`<button class="mtile ${draft.av[tab]===v?'on':''}" data-v="${v}" aria-label="${AV_LABEL[tab]} option">${avatarHTML({...draft.av,[tab]:v},'idle',86)}${/^#/.test(v)?'':`<small>${OPT_LABEL[v]}</small>`}</button>`).join('');
    $$('#tiles .mtile').forEach(b=>b.onclick=()=>{ draft.av[tab]=b.dataset.v; paintAll(); });
    $$('#swrow [data-sw]').forEach(b=>b.onclick=()=>{ draft.av.hornc=b.dataset.sw; paintAll(); });
  };
  const paintAll=()=>{ $('#bav').innerHTML=avatarHTML(draft.av,'idle',230); paintTab(); };
  $$('.mtab').forEach(b=>b.onclick=()=>{ tab=b.dataset.t; paintTab(); });
  $('#rand').onclick=()=>{ draft.av=randAvatar(); paintAll(); };
  const paint=paintAll;
  if ($('#cancel')) $('#cancel').onclick=()=>run(showProfile);
  $('#save').onclick=()=>{
    const nick=cleanNick($('#nick').value)||('Contestant '+RI(100,999));
    ME = ME ? {...ME,nick,av:draft.av} : normProfile({nick,av:draft.av});
    ONBOARDING=false; persist(); first?menu():run(showProfile);
  };
  paint();
}

/* ---------- profile ---------- */
async function showProfile(){
  RUN++; clearSubs(); leaveMatch(); setBoard(false); crumb('Profile'); setNav('me');
  show(`${BACK}<section class="profile">
    <div class="pcard"><div class="stagelight"></div>${avatarHTML(ME.av,'idle',170)}
      <h1 id="pnick"></h1><div class="plv"><span class="lvbadge">Level ${levelOf(ME.xp)}</span><span class="streak">${FLAME}${ME.streak}-day streak</span></div>
      ${xpBar()}
      <div class="actions"><button class="btn primary" id="ins">How you play</button><button class="btn" id="edit">Edit avatar</button><button class="btn" id="lb">Leaderboards</button></div></div>
    <div class="pside"><div class="tiles">
      <div class="tile"><b>${ME.xp}</b><span>Total XP</span></div><div class="tile"><b>${ME.games}</b><span>Games played</span></div>
      <div class="tile"><b>${ME.streak}</b><span>Day streak</span></div><div class="tile"><b>${levelOf(ME.xp)}</b><span>Level</span></div></div>
      <div class="eyebrow" style="margin-top:8px">Personal bests</div>
      <div class="bests">${Object.entries(BEST).map(([k,l])=>`<div class="brow"><span>${l}</span><b>${ME.best[k]||0}<small>${{flags1:' / 5',flags2:' / 10',eo:' pts',spot:' / 15'}[k]}</small></b></div>`).join('')}</div>
      <p class="mute small" id="savenote"></p></div></section>`);
  $('#pnick').textContent=ME.nick;
  $('#ins').onclick=()=>run(showInsights);
  $('#savenote').textContent = DB&&UID&&CAN_SAVE ? 'Your profile is saved to the shared leaderboard.' : 'Your profile is saved on this device. '+(STANDALONE?'Shared leaderboards are coming to the web version soon.':'Open the game on claude.ai while signed in to appear on shared leaderboards.')+'';
  $('#edit').onclick=()=>showBuilder(false);
  $('#lb').onclick=()=>run(()=>showLeaderboard('xp'));
}

/* ---------- leaderboards ---------- */
const LB_TABS = {xp:'Overall XP', flags1:'Flags · L1', flags2:'Flags · L2', eo:'Either Or', spot:'Spot'};
const LB_FIELD = k => k==='xp' ? 'xp' : 'best_'+k;
async function showLeaderboard(tab='xp'){
  RUN++; clearSubs(); leaveMatch(); setBoard(false); crumb('Leaderboards'); setNav('lb');
  if (!LB_TABS[tab]) tab='xp';
  show(`<section class="lbhead">${BACK}<div class="eyebrow">Rankings</div><h1>Leaderboards</h1>
    <div class="tabs" role="tablist">${Object.entries(LB_TABS).map(([k,l])=>`<button class="tab" role="tab" data-t="${k}">${l}</button>`).join('')}</div></section>
    <div id="podium" class="podium"></div><ol id="lb" class="lb"></ol><p id="lbnote" class="mute small"></p>`);
  const render = rows => {
    const f=LB_FIELD(tab);
    rows=rows.filter(r=>(+r[f]||0)>0||r.id===UID).sort((a,b)=>(+b[f]||0)-(+a[f]||0));
    const top=rows.slice(0,3), rest=rows.slice(3);
    const order=[top[1],top[0],top[2]];
    $('#podium').innerHTML = top.length ? order.map((r,i)=>r?`<div class="pod p${[2,1,3][i]} ${r.id===UID?'me':''}">${avatarHTML(r.av,[2,1,3][i]===1?'great':'idle',[2,1,3][i]===1?96:72)}<b class="pname"></b><span class="pval">${+r[f]||0}</span><div class="step">${[2,1,3][i]}</div></div>`:'<div class="pod empty"></div>').join('') : '';
    order.forEach((r,i)=>{ if(r){ const el=$$('#podium .pod')[i].querySelector('.pname'); el.textContent=r.nick||'Contestant'; }});
    $('#lb').innerHTML = rest.map((r,i)=>`<li class="${r.id===UID?'me':''}"><span class="rk">${i+4}</span>${avatarHTML(r.av,'idle',38)}<span class="nm"></span><span class="lvl">Lv ${levelOf(r.xp)}</span><b>${+r[f]||0}</b></li>`).join('');
    $$('#lb li .nm').forEach((el,i)=>el.textContent=rest[i].nick||'Contestant');
    if (!rows.length) $('#podium').innerHTML='<div class="empty-lb">No scores yet. Play a game and claim the top spot.</div>';
  };
  const meRow = () => ({id:UID||'me', ...playerDoc()});
  let unsub=null;
  const open = k => {
    tab=k; $$('.tab').forEach(b=>b.classList.toggle('on',b.dataset.t===k));
    if (unsub){ unsub(); unsub=null; }
    if (!DB){ render([meRow()]); $('#lbnote').textContent=(STANDALONE?'Showing your scores only. Shared leaderboards are coming to the web version soon.':'Showing your scores only. Shared leaderboards appear when the game is opened on claude.ai while signed in.'); return; }
    $('#lbnote').textContent='Loading…';
    const timer=setTimeout(()=>{ $('#lbnote') && ($('#lbnote').textContent="The leaderboard can't be reached yet. Showing your own score."); render([meRow()]); },10000);
    unsub = DB.collection('players').orderBy(LB_FIELD(k),'desc').limit(50).onSnapshot(snap=>{
      if (!snap.metadata.fromCache) clearTimeout(timer);
      const rows=snap.docs.map(d=>({id:d.id,...d.data()}));
      if (UID && ME && !rows.some(r=>r.id===UID)) rows.push(meRow());
      render(rows);
      const n=$('#lbnote'); if (n) n.textContent = CAN_SAVE ? `${rows.length} contestant${rows.length===1?'':'s'} · updates live` : `${rows.length} contestants · your scores are kept on this device because this view can't write to the shared board`;
    }, ()=>{ clearTimeout(timer); render([meRow()]); const n=$('#lbnote'); if(n) n.textContent="The leaderboard isn't available right now."; });
    addSub(()=>{ clearTimeout(timer); unsub&&unsub(); });
  };
  $$('.tab').forEach(b=>b.onclick=()=>open(b.dataset.t));
  open(tab);
}

/* ---------- sharing ---------- */
function shareText(r){
  return `I scored ${r.text} on ${BEST[r.game]} in Devil's Gambit. Level ${levelOf(ME.xp)}, ${ME.streak}-day streak. Think you can beat me?`;
}
async function renderCard(r){
  const W=1080,H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  try{ await document.fonts.ready; }catch(e){}
  let gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#2a0f1c'); gr.addColorStop(1,'#0b060a'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  let rg=g.createRadialGradient(W/2,380,40,W/2,380,640); rg.addColorStop(0,r.mood==='sad'?'rgba(90,169,255,.28)':'rgba(255,45,85,.38)'); rg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=rg; g.fillRect(0,0,W,H);
  g.fillStyle='#ffd88a'; for(let i=0;i<22;i++){ g.globalAlpha=i%2?.9:.45; g.beginPath(); g.arc(90+i*42.8,86,7,0,7); g.fill(); } g.globalAlpha=1;
  g.textAlign='center';
  g.fillStyle='#f2b84f'; g.font="800 92px 'Bricolage Grotesque', sans-serif"; g.fillText("DEVIL'S",W/2,200);
  g.fillStyle='#ff2d55'; g.shadowColor='rgba(255,45,85,.7)'; g.shadowBlur=30; g.font="italic 400 110px 'Instrument Serif', serif"; g.fillText('Gambit',W/2,290); g.shadowBlur=0;
  const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG(ME.av,r.mood));
  await new Promise(res=>{ img.onload=res; img.onerror=res; });
  try{ g.drawImage(img,W/2-170,340,340,340); }catch(e){}
  g.fillStyle='#f7ede0'; g.font="800 54px 'Bricolage Grotesque', sans-serif"; g.fillText(ME.nick,W/2,750);
  g.fillStyle='#b9a3a2'; g.font="600 30px 'Manrope', sans-serif"; g.fillText(BEST[r.game].toUpperCase(),W/2,800);
  g.fillStyle='#f2b84f'; g.shadowColor='rgba(242,184,79,.5)'; g.shadowBlur=40; g.font="800 190px 'Bricolage Grotesque', sans-serif"; g.fillText(r.text.length>8?String(r.score):r.text,W/2,980); g.shadowBlur=0;
  g.fillStyle='#f7ede0'; g.font="italic 400 46px 'Instrument Serif', serif"; g.fillText(r.line,W/2,1050);
  const stats=[['XP',`+${r.gain}`],['LEVEL',String(levelOf(ME.xp))],['STREAK',`${ME.streak}d`]];
  stats.forEach(([k,v],i)=>{ const x=120+i*300, y=1110; g.fillStyle='rgba(255,255,255,.06)'; g.strokeStyle='rgba(242,184,79,.35)'; g.lineWidth=2;
    g.beginPath(); g.roundRect?g.roundRect(x,y,240,120,24):g.rect(x,y,240,120); g.fill(); g.stroke();
    g.fillStyle='#f7ede0'; g.font="800 52px 'Bricolage Grotesque', sans-serif"; g.fillText(v,x+120,y+66);
    g.fillStyle='#b9a3a2'; g.font="700 22px 'Manrope', sans-serif"; g.fillText(k,x+120,y+100); });
  g.fillStyle='#6f5a5e'; g.font="600 24px 'Manrope', sans-serif"; g.fillText(new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})+' · Can you beat it?',W/2,1300);
  return await new Promise(res=>c.toBlob(res,'image/png'));
}
async function shareSheet(r){
  const old=$('.sheet'); if (old) old.remove();
  const el=document.createElement('div'); el.className='sheet';
  const txt=shareText(r), enc=encodeURIComponent(txt);
  el.innerHTML=`<div class="sheet-card" role="dialog" aria-modal="true" aria-label="Share your score">
    <button class="x" id="sclose" aria-label="Close">×</button>
    <div class="eyebrow">Share your score</div>
    <div class="cardprev"><div class="ph">Drawing your card…</div></div>
    <div class="shbtns"><button class="btn primary" id="ssave">Save image</button><button class="btn" id="scopy">Copy text</button></div>
    <div class="socials">
      <a class="soc" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc}">X</a>
      <a class="soc" target="_blank" rel="noopener" href="https://wa.me/?text=${enc}">WhatsApp</a>
      <a class="soc" target="_blank" rel="noopener" href="https://www.threads.net/intent/post?text=${enc}">Threads</a>
      <a class="soc" target="_blank" rel="noopener" href="https://www.reddit.com/submit?title=${enc}">Reddit</a>
    </div>
    <p class="mute small">For Instagram, Strava or TikTok, save the image and post it from your phone.</p>
    <textarea id="stext" readonly rows="3"></textarea><p class="mute small" id="smsg"></p></div>`;
  document.body.appendChild(el);
  $('#stext').value=txt;
  const close=()=>{ el.remove(); document.removeEventListener('keydown',onKey); };
  const onKey=e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown',onKey);
  el.addEventListener('click',e=>{ if(e.target===el) close(); });
  $('#sclose').onclick=close;
  $('#scopy').onclick=()=>{ navigator.clipboard?.writeText(txt).then(()=>{$('#smsg').textContent='Copied. Paste it anywhere.';},()=>{ $('#stext').select(); $('#smsg').textContent='Press Ctrl+C or ⌘C to copy the selected text.'; }) ?? ($('#stext').select()); };
  let blob=null;
  try{ blob=await renderCard(r); }catch(e){}
  if (blob && el.isConnected){ const u=URL.createObjectURL(blob); el.querySelector('.cardprev').innerHTML=`<img src="${u}" alt="Your score card">`; }
  $('#ssave').onclick=async()=>{
    if (!blob){ $('#smsg').textContent="The card couldn't be drawn."; return; }
    const dl = window.claude?.use ? await claude.use('downloads') : null;
    if (!dl){ $('#smsg').textContent='Right-click or long-press the card to save it.'; return; }
    try{ await dl.save({filename:`devils-gambit-${r.game}.png`, data:blob}); $('#smsg').textContent='Saved.'; }
    catch(e){ $('#smsg').textContent = e?.code==='declined' ? 'Not saved.' : 'Right-click or long-press the card to save it.'; }
  };
}

/* ---------- live: lobby + flag races ---------- */
let MATCH=null;
function leaveMatch(){ if (MATCH){ const r=MATCH.room; MATCH=null; try{ r.leave(); }catch(e){} } }
const peerNick = p => cleanNick(p?.presence?.nick)||'Contestant';
const peerAv = p => cleanAv(p?.presence?.av);
function onlineHTML(peers){
  const ps=peers.filter(p=>p.kind==='viewer');
  if (!ps.length) return '<p class="mute small">Nobody else is here right now.</p>';
  return `<div class="faces">${ps.slice(0,24).map(p=>`<span class="face ${p.isMe?'me':''}" title="">${avatarHTML(peerAv(p),'idle',44)}<small></small></span>`).join('')}</div>`;
}
function fillFaceNames(box, peers){ const ps=peers.filter(p=>p.kind==='viewer'); box.querySelectorAll('.face small').forEach((s,i)=>{ s.textContent=ps[i]?.isMe?'You':peerNick(ps[i]); }); }
async function showLive(){
  RUN++; clearSubs(); leaveMatch(); setBoard(false); crumb('Live'); setNav('live');
  show(`<section class="lbhead">${BACK}<div class="eyebrow">Play together, right now</div><h1>Live races</h1>
    <p class="lead">Race other players through the same flag sequence. Everyone sees the same flags at the same moment, and the rankings update as each player finishes.</p></section>
    <div class="livegrid">
      <div class="panel"><div class="eyebrow">Online now <span id="ocount" class="count"></span></div><div id="online"></div></div>
      <div class="panel"><div class="eyebrow">Host a race</div><h3>Flags Around the World</h3><p class="mute small">You get a 4-letter code to send to friends.</p>
        <div class="actions tight"><button class="btn primary" data-host="1">Level 1 race</button><button class="btn" data-host="2">Level 2 race</button></div></div>
      <div class="panel"><div class="eyebrow">Join a race</div><form id="jf" class="joinf"><input id="code" maxlength="4" autocomplete="off" placeholder="CODE" aria-label="Match code"><button class="btn primary">Join</button></form><p id="jmsg" class="msg"></p></div>
    </div>`);
  if (!ROOM){
    $('#online').innerHTML='<p class="mute small">'+(STANDALONE?'Live races are coming to the web version soon.':'Live play needs the game open on claude.ai while signed in.')+' You can still play every game solo.</p>';
    $$('[data-host]').forEach(b=>b.disabled=true); $('#jf button').disabled=true; return;
  }
  const paint=()=>{ const box=$('#online'); if(!box) return; const ps=ROOM.peers(); box.innerHTML=onlineHTML(ps); fillFaceNames(box,ps); $('#ocount').textContent=ps.filter(p=>p.kind==='viewer').length; };
  paint(); addSub(ROOM.onPeers(paint));
  $$('[data-host]').forEach(b=>b.onclick=()=>{ const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code=''; for(let i=0;i<4;i++) code+=A[RI(0,A.length-1)]; joinMatch(code,true,+b.dataset.host); });
  $('#jf').onsubmit=e=>{ e.preventDefault(); const code=$('#code').value.toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length!==4){ $('#jmsg').className='msg no'; $('#jmsg').textContent='Codes are 4 letters or numbers.'; return; } joinMatch(code,false,1); };
}
async function joinMatch(code, host, level){
  const t=++RUN; clearSubs(); leaveMatch();
  let r; try{ r=await ROOM.join('flags-'+code.toLowerCase()); }catch(e){ if(t!==RUN) return; const m=$('#jmsg'); if(m){ m.className='msg no'; m.textContent="Couldn't open that match. Try again in a moment."; } return; }
  if (t!==RUN){ try{r.leave();}catch(e){} return; }
  MATCH={room:r, code, host, level, started:false};
  r.on('start', msg=>{
    if (!MATCH || MATCH.room!==r || MATCH.started) return;
    const d=(msg.data&&typeof msg.data==='object')?msg.data:{};
    MATCH.started=true; MATCH.level=d.level===2?2:1;
    run(()=>playFlags(MATCH.level,{seed:(+d.seed>>>0)||1, match:r}));
  });
  matchLobby();
}
function matchLobby(){
  RUN++; clearSubs(); if (!MATCH) return menu();
  const {room:r, code, host}=MATCH; MATCH.started=false; crumb('Live · Race '+code);
  r.presence({nick:ME.nick, av:cleanAv(ME.av), lv:levelOf(ME.xp), host:!!host, state:'lobby', score:null, max:null, ms:null, picks:0}).catch(()=>{});
  show(bar('Live race',`Room <span class="code">${esc(code)}</span>`,'')+`<div class="livegrid two">
    <div class="panel"><div class="eyebrow">Players in the room <span id="mcount" class="count"></span></div><ol id="mplayers" class="plist"></ol></div>
    <div class="panel center-panel"><div class="eyebrow">Invite friends</div><div class="bigcode">${esc(code)}</div>
      <p class="mute small">They open Devil's Gambit, choose Live, and type this code.</p><button class="btn" id="copyc">Copy invite</button><p class="msg" id="cmsg"></p>
      ${host?`<div class="eyebrow" style="margin-top:14px">Race level</div><div class="chips" id="lvpick"><button class="chip" data-l="1">Level 1 · spot 5</button><button class="chip" data-l="2">Level 2 · all 10 in order</button></div>
        <button class="btn primary big" id="startm">Start the race</button>`:'<p class="waiting">Waiting for the host to start<span>.</span><span>.</span><span>.</span></p>'}
      <button class="btn" id="leavem" style="margin-top:10px">Leave room</button></div></div>`);
  const paint=()=>{ const ol=$('#mplayers'); if(!ol) return; const ps=r.peers().filter(p=>p.kind==='viewer');
    ol.innerHTML=ps.map(p=>`<li class="${p.isMe?'me':''}">${avatarHTML(peerAv(p),'idle',40)}<span class="nm"></span>${p.presence?.host?'<span class="badge">Host</span>':''}<span class="lvl">Lv ${Math.max(1,+p.presence?.lv||1)}</span></li>`).join('');
    ol.querySelectorAll('.nm').forEach((s,i)=>s.textContent=ps[i].isMe?`${peerNick(ps[i])} (you)`:peerNick(ps[i]));
    $('#mcount').textContent=ps.length; };
  paint(); addSub(r.onPeers(paint));
  $('#copyc').onclick=()=>inviteSheet(`Race me live: open the game, tap Live and enter room code ${code}.`);
  $('#leavem').onclick=()=>{ leaveMatch(); run(showLive); };
  if (host){
    let lv=MATCH.level||1; const pl=()=>$$('#lvpick .chip').forEach(c=>c.classList.toggle('on',+c.dataset.l===lv));
    $$('#lvpick .chip').forEach(c=>c.onclick=()=>{lv=+c.dataset.l; MATCH.level=lv; pl();}); pl();
    $('#startm').onclick=()=>{ $('#startm').disabled=true; r.emit('start',{seed:RI(1,2**31-2), level:lv}).catch(()=>{ $('#startm').disabled=false; $('#cmsg').className='msg no'; $('#cmsg').textContent="Couldn't start the race. Try again."; }); };
  }
}
function raceStandings(r){
  const ps=r.peers().filter(p=>p.kind==='viewer');
  const rank=ps.slice().sort((a,b)=>{ const A=a.presence||{},B=b.presence||{}; const da=A.state==='done',dbb=B.state==='done';
    if(da!==dbb) return da?-1:1; if(da) return (B.score-A.score)||(A.ms-B.ms); return (B.picks||0)-(A.picks||0); });
  return rank;
}
function standingsHTML(rank){
  return rank.map((p,i)=>{ const P=p.presence||{}; const st=P.state==='done'?`<b>${+P.score||0}/${+P.max||0}</b><small>${((+P.ms||0)/1000).toFixed(1)}s</small>`:`<span class="mute small">${P.state==='searching'?`searching · ${+P.picks||0} picked`:P.state==='watching'?'watching':'in lobby'}</span>`;
    return `<li class="${p.isMe?'me':''} ${P.state==='done'?'done':''}"><span class="rk">${i+1}</span>${avatarHTML(peerAv(p),P.state==='done'?(+P.score>=+P.max&&+P.max>0?'great':+P.score>0?'ok':'sad'):'idle',36)}<span class="nm"></span><span class="st">${st}</span></li>`; }).join('');
}
function paintStandings(el, r){ if(!el) return; const rank=raceStandings(r); el.innerHTML=standingsHTML(rank); el.querySelectorAll('.nm').forEach((s,i)=>s.textContent=rank[i].isMe?'You':peerNick(rank[i])); }

/* ---------- boot ---------- */
function menuSocialHTML(){
  return `<div class="hubrow">
    <button class="hub train" id="goTrain"><span class="hub-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 5l-10 5L2 8zm-6 8.2l6 3l6-3V16c0 2-2.7 4-6 4s-6-2-6-4zM21 9v6h-1.5V9.8z" fill="#9cc8ff"/></svg></span><span><b>Training ground</b><small>Solo drills that teach you how</small></span></button>
    <button class="hub live" id="goLive"><span class="hub-ic">${['#ff2d55','#f2b84f','#5aa9ff'].map((c,i)=>`<i style="background:${c};animation-delay:${i*.2}s"></i>`).join('')}</span><span><b>Live races</b><small id="hubOnline">Race friends through the same flags</small></span></button>
    <button class="hub" id="goLB"><span class="hub-ic trophy"><svg viewBox="0 0 24 24"><path d="M7 3h10v3h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 13H8a4 4 0 0 1-4-4V6h3zm-1 5v1a2 2 0 0 0 1 1.7V8zm12 0v2.7A2 2 0 0 0 19 9V8z" fill="#f2b84f"/></svg></span><span><b>Leaderboards</b><small>See who rules each game</small></span></button>
    <button class="hub me" id="goMe">${ME?avatarHTML(ME.av,'idle',46):''}<span><b id="hubNick"></b><small>Level ${ME?levelOf(ME.xp):1} · ${ME?ME.xp:0} XP · ${ME?ME.streak:0}-day streak</small></span></button>
    <button class="hub invite" id="goInvite"><span class="hub-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4a4 4 0 1 1 0 8a4 4 0 0 1 0-8zm-7 16c0-3.3 3.1-6 7-6s7 2.7 7 6v1H2zm17-12h2v3h3v2h-3v3h-2v-3h-3v-2h3z" fill="#5fd39a"/></svg></span><span><b>Invite friends</b><small>Send a link to play</small></span></button>
    <button class="hub prog" id="goIns"><span class="hub-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18v2H3zM5 16l4-5l4 3l6-8l1.6 1.2L13.4 17l-4-3L6.6 17.2z" fill="#ff8a3d"/></svg></span><span><b>How you play</b><small>Your progress and thinking patterns</small></span></button></div>`;
}
function wireMenuSocial(){
  $('#goLive').onclick=()=>run(showLive); $('#goLB').onclick=()=>run(()=>showLeaderboard('xp')); $('#goMe').onclick=()=>run(showProfile); $('#goInvite').onclick=()=>inviteSheet(); $('#goTrain').onclick=()=>run(()=>showTrainHub()); $('#goIns').onclick=()=>run(showInsights);
  const n=$('#hubNick'); if(n) n.textContent=ME?ME.nick:'Your profile';
  paintHubOnline();
}
function paintHubOnline(){ const s=$('#hubOnline'); if(!s||!ROOM) return; const n=ROOM.peers().filter(p=>p.kind==='viewer'&&!p.isMe).length; s.textContent = n ? `${n} other player${n===1?'':'s'} online now` : 'Race friends through the same flags'; }

async function boot(){
  ME=loadLocal();
  wireHeader(); paintHeader();
  if (ME) menu(); else showBuilder(true);
  if (!window.claude?.use) return;
  try{
    const [u,d,rm]=await Promise.all([claude.use('user'),claude.use('db'),claude.use('room')]);
    USER=u; DB=d; ROOM=rm;
    UID = USER ? await USER.id() : null;
    if (DB && UID){
      CAN_SAVE=true;
      try{
        const s=await DB.doc('players/'+UID).get();
        if (s.exists){ const remote=normProfile(s.data());
          if (!ME || remote.xp>ME.xp){ ME=remote; saveLocal(); paintHeader(); if (ONBOARDING){ ONBOARDING=false; menu(); } } else saveRemote(); }
        else if (ME) saveRemote();
        const lg=await DB.doc('data/users/'+UID+'/log').get();
        if (lg.exists && ME){ const remote=cleanLog(lg.data()?.events); if (remote.length>(ME.log||[]).length){ ME.log=remote; LOG_SAVED=remote.length; saveLocal(); } }
      }catch(e){}
    }
    if (ROOM){ lobbyPresence(); ROOM.onPeers(()=>paintHubOnline()); }
  }catch(e){}
}
