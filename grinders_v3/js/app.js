// app.js - wiring: front page (login/register/cards), navigation, create screen, history, simulated feed.

// ---- Sample data: [teamA, teamB, scoreA, scoreB, 'live'] ; null score = not played
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const win=m=>m[2]==null?null:(m[2]>m[3]?0:1);
const allM=()=>T.flatMap(t=>t.rounds.flatMap(r=>r[1]));
const champ=t=>{const f=t.rounds.at(-1)?.[1][0];return t.status==='Completed'&&f?f[win(f)]:null};
try{T.push(...JSON.parse(localStorage.getItem('eb_tournaments')||'[]'))}catch(e){}
let cur=T[0];

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2500)}
function tick(){const d=new Date();let h=d.getHours();const ap=h>=12?'PM':'AM';h=h%12||12;const p=n=>String(n).padStart(2,'0');$('#clk').textContent=`${p(h)}:${p(d.getMinutes())}:${p(d.getSeconds())} ${ap}`}
tick();setInterval(tick,1000);
// (cursor glow and crosshair removed for a cleaner, professional look)

// stats + ticker (derived, never stored)
function stats(){const all=allM();$('#s1').textContent=T.length;
$('#s2').textContent=all.filter(m=>m[4]==='live').length;
$('#s3').textContent=all.filter(m=>m[1]!=='BYE'&&m[2]==null).length;
const res=all.filter(m=>m[1]!=='BYE'&&m[2]!=null).slice(-10).reverse().map(m=>`<span><em>FT</em> · ${m[0]} ${m[2]}\u2013${m[3]} ${m[1]}</span>`).join('');
$('#tk').innerHTML=res+res;if(window.EB&&window.checkLive)checkLive(true)}
stats();

function go(v){
  if(v==='home'){showFront();return}
  $$('#nav .pill').forEach(p=>p.classList.toggle('on',p.dataset.v===v));
  $$('.view').forEach(x=>x.classList.remove('on'));
  if(v==='list')$('#v-list').classList.add('on');
  else if(v==='bracket'){if(!cur){toast('No tournament selected');$('#v-list').classList.add('on');return}bracket();$('#v-bracket').classList.add('on')}
  else if(v==='rewards'){renderRewards();$('#v-rewards').classList.add('on')}
  else if(v==='teams'){renderTeams();$('#v-teams').classList.add('on')}
  else if(v==='live'){liveRender();$('#v-live').classList.add('on')}
  else if(v==='matches'){matchesRender();$('#v-matches').classList.add('on')}
  else if(v==='history'){if($('body').dataset.role!=='host'){toast('Host accounts only');$('#v-list').classList.add('on');return}hist();$('#v-history').classList.add('on')}
  else if(v==='create'){if($('body').dataset.role!=='host'){toast('Host accounts only');$('#v-list').classList.add('on');return}$('#v-create').classList.add('on')}
  else{$('#st').textContent=v==='live'?'Live dashboard (S5)':'Matches table (S6)';$('#sp').textContent='Planned next: '+(v==='live'?'Your next match, LIVE NOW cards, results ticker and champion banner.':'filters, team search and CSV export.');$('#v-soon').classList.add('on')}
}
$$('#nav .pill').forEach(p=>p.onclick=()=>go(p.dataset.v));
$('#back').onclick=()=>go('list');
$('#newT').onclick=()=>go('create');
cards();

// ===== S2 Create: bracket.js logic =====
const clean=s=>s.replace(/[<>&"]/g,'').trim();
let seedMode='order',draft=null;
function validate(){
  const lines=$('#c-teams').value.split('\n').map(l=>l.trim());
  while(lines.length&&!lines.at(-1))lines.pop();
  const errs=[],seen=new Set();
  if(!clean($('#c-name').value))errs.push('Enter a tournament name.');
  lines.forEach((l,i)=>{const k=l.toLowerCase(),L='Line '+(i+1)+': ';
    if(!l)errs.push(L+'blank name');
    else if(/[<>&"]/.test(l))errs.push(L+'remove < > & or quote characters');
    else if(l.length<2||l.length>24)errs.push(L+l+' must be 2-24 characters');
    else if(seen.has(k))errs.push(L+l+' is a duplicate');
    seen.add(k)});
  if(lines.length<4||lines.length>16)errs.push('Need 4-16 teams (you have '+lines.length+').');
  return{errs,names:lines};
}
function preview(){
  const g=draft.g;
  $('#pb').innerHTML=colsHTML(g.rounds,0).join('');
  $('#pn').textContent=`${g.size}-slot bracket ready \u00b7 `+(g.byes?`${g.byes} bye${g.byes>1?'s':''} for ${g.byes>1?'seeds 1\u2013'+g.byes:'seed 1'}`:'no byes');
  const opts=draft.names.map((n,i)=>`<option value='${i}'>${i+1}. ${n}</option>`).join('');
  $('#sa').innerHTML=opts;$('#sb').innerHTML=opts;$('#sb').value=1;
  $('#swap').classList.remove('hide');$('#pub').disabled=false;
}
$$('[data-seed]').forEach(b=>b.onclick=()=>{seedMode=b.dataset.seed;$$('[data-seed]').forEach(x=>x.classList.toggle('on',x===b))});
$('#gen').onclick=()=>{
  const v=validate();$('#c-err').innerHTML=v.errs.join('<br>');
  if(v.errs.length){draft=null;$('#pub').disabled=true;return}
  const n=[...v.names];
  if(seedMode==='random')for(let i=n.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[n[i],n[j]]=[n[j],n[i]]}
  draft={names:n,g:gen(n)};preview();
};
$('#swp').onclick=()=>{
  const a=+$('#sa').value,b=+$('#sb').value;
  if(a===b){toast('Pick two different teams');return}
  [draft.names[a],draft.names[b]]=[draft.names[b],draft.names[a]];
  draft.g=gen(draft.names);preview();$('#sa').value=a;$('#sb').value=b;
  toast('Swapped '+draft.names[a]+' and '+draft.names[b]);
};
$('#pub').onclick=()=>{
  if($('body').dataset.role!=='host'){toast('Host accounts only');return}
  const name=clean($('#c-name').value);if(!name||!draft){$('#c-err').textContent='Enter a name and generate the bracket first.';return}
  const t={id:'t'+Date.now(),custom:1,name,game:clean($('#c-game').value)||'Open game',date:$('#c-date').value,bestOf:$('#c-bo').value,status:'Live',teams:draft.names.length,rounds:draft.g.rounds,seeds:draft.names.slice()};
  T.push(t);try{localStorage.setItem('eb_tournaments',JSON.stringify(T.filter(x=>x.custom)))}catch(e){}
  cur=t;stats();cards();draft=null;save();
  ['#c-name','#c-game','#c-teams'].forEach(s=>$(s).value='');
  $('#pb').innerHTML="<div class='soon' style='width:100%'>Generate a bracket to see the preview.</div>";
  $('#pn').textContent='';$('#swap').classList.add('hide');$('#pub').disabled=true;$('#c-err').textContent='';
  toast('Tournament published');go('bracket');
};

// ===== S4 Match panel, S5 Live, S6 Matches =====
let lastV=null,seenAt=Date.now();
try{lastV=localStorage.getItem('eb_lastUpdate')}catch(e){}
try{const st=JSON.parse(localStorage.getItem('eb_state'));if(Array.isArray(st)){T.splice(0,T.length,...st);cur=T[0]}}catch(e){}
// single entry point: the host form and any game feed both call this
['m-t','m-r','m-s','m-b'].forEach(id=>$('#'+id).onchange=matchesRender);
$('#m-q').oninput=matchesRender;
$('#csv').onclick=()=>{
  const t=T.find(x=>x.id===$('#m-t').value);if(!t)return;
  const esc=s=>'"'+String(s).replace(/"/g,'""')+'"';
  const rows=[['Tournament','Round','Team A','Team B','Score A','Score B','Status','Time']].concat(flat(t).filter(x=>stOf(x.m)!=='Bye').map(x=>[t.name,x.rn,x.m[0],x.m[1],x.m[2]??'',x.m[3]??'',stOf(x.m),tm(x.m)==='-'?'':tm(x.m)]));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv'}));
  a.download=t.name.replace(/\W+/g,'_')+'_matches.csv';a.click();toast('CSV downloaded');
};
$('#follow').onchange=e=>{const s=session()||{};s.followedTeamId=e.target.value||null;try{localStorage.setItem('eb_session',JSON.stringify(s))}catch(x){}liveRender()};
$('#proj').onclick=()=>{const on=document.body.classList.toggle('proj');$('#proj').textContent=on?'Exit projector':'Projector mode';try{on?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){document.body.classList.remove('proj');$('#proj').textContent='Projector mode'}});
addEventListener('storage',e=>{if(e.key==='eb_lastUpdate'){lastV=e.newValue;reloadState()}});
setInterval(()=>{let v=null;try{v=localStorage.getItem('eb_lastUpdate')}catch(e){}if(v&&v!==lastV){lastV=v;reloadState()}},5000);
setInterval(()=>{const n=Math.floor((Date.now()-seenAt)/1000),f=$('#fresh');f.textContent=n>=60?'Last updated '+Math.floor(n/60)+' min ago':'\u25cf Updated '+n+'s ago';f.classList.toggle('stale',n>=60)},1000);
// simulated game feed (host demo): calls the same saveResult() a real feed would
let simT=null;
$('#sim').onclick=()=>{
  if(simT){stopSim();return}
  $('#sim').textContent='Stop simulation';
  simT=setInterval(()=>{
    const t=cur;if(!t||$('body').dataset.role!=='host'){stopSim();return}
    const x=flat(t).find(y=>known(y.m)&&y.m[2]==null);
    if(!x){stopSim();toast('Simulation finished');return}
    if(x.m[4]!=='live'){x.m[4]='live';x.m[6]=Date.now();save()}
    else{let a=fmt(t,x.ri)===3?2:13,b=fmt(t,x.ri)===3?Math.floor(Math.random()*2):Math.floor(Math.random()*13);if(Math.random()<.5)[a,b]=[b,a];saveResult(t,x.ri,x.j,a,b);if(x.ri===t.rounds.length-1)setTimeout(()=>champion(a>b?x.m[0]:x.m[1],t),400);toast(`Simulated: ${x.m[0]} ${a}\u2013${b} ${x.m[1]}`)}
    stats();refresh();
  },2500);
};

// ===== Polish: connectors, filters, states, accessibility =====
function tf(t){const q=($('#t-q')?$('#t-q').value:'').trim().toLowerCase(),s=$('#t-s')?$('#t-s').value:'';return(!q||(t.name+' '+t.game).toLowerCase().includes(q))&&(!s||t.status===s)}
$('#t-q').oninput=()=>cards();$('#t-s').onchange=()=>cards();
new MutationObserver(()=>{if(T.length&&!$('#cards').children.length)$('#cards').innerHTML="<div class='panel soon' style='grid-column:1/-1'>No tournaments match your search.</div>"}).observe($('#cards'),{childList:true});
const LBL=['Round','Match','Score','Status','Time'];
new MutationObserver(()=>$$('#mt tr').forEach((tr,i)=>{if(!i)tr.classList.add('hd');else[...tr.children].forEach((td,k)=>td.dataset.l=LBL[k]||'')})).observe($('#mt'),{childList:true,subtree:true});
[['c-teams','c-err'],['c-name','c-err']].forEach(([i,e])=>$('#'+i).setAttribute('aria-describedby',e));
$('#tk').parentElement.setAttribute('aria-live','polite');
try{localStorage.setItem('__t','1');localStorage.removeItem('__t')}catch(e){$('#sb').classList.remove('hide')}

// ===== History: delete completed tournaments =====
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').classList.add('hide')});
dropDeleted();cur=T[0];stats();cards();

// ===== Combined app: front page <-> dashboard =====
const session=()=>{try{return JSON.parse(localStorage.getItem('eb_session'))}catch(e){return null}};
function showFront(){document.body.classList.remove('in-app');$('#app').classList.add('hide');$('#front').classList.remove('hide');window.scrollTo(0,0)}
function showApp(v){
  const s=session();if(!s){toast('Login first to enter the arena.');return}
  document.body.dataset.role=s.role;
  document.body.classList.add('in-app');$('#front').classList.add('hide');$('#app').classList.remove('hide');
  go(v||'list');window.scrollTo(0,0);
}
window.EB={enter:showApp,front:showFront};
initEffects();
{const s0=session();if(s0)document.body.dataset.role=s0.role}

initFront();
checkLive(false);
