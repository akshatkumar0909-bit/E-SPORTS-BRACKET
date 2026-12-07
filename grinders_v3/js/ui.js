// ui.js - components that turn data into DOM: match boxes, bracket columns, tournament cards, match panel,
// live dashboard and matches table.

const tm=m=>m[5]?new Date(m[5]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):m[4]==='live'&&m[6]?'since '+new Date(m[6]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'-';
const sbc=m=>`<div class='sbc${m[4]==='live'?' live':''}'><span>${m[0]}</span><b class='sc mono'>${m[2]??'-'} : ${m[3]??'-'}</b><span style='text-align:right'>${m[1]}</span>${m[4]==='live'?"<i class='lv'>LIVE</i>":''}</div>`;
function badgeFor(m,w){
  const a=m[2+w],b=m[3-w],sd=cur&&cur.seeds;
  if(sd){const iw=sd.indexOf(m[w]),il=sd.indexOf(m[1-w]);if(iw>=0&&il>=0&&iw>il)return 'UPSET'}
  if(b===0)return 'FLAWLESS';
  if(a-b===1)return 'CLUTCH';
  return '';
}
function box(m){
  const bye=m[1]==='BYE',live=m[4]==='live',w=win(m),bd=w!==null&&!bye?badgeFor(m,w):'';
  const row=i=>{const n=m[i],c=['tm'];if(w===i)c.push('win');else if(w!==null)c.push('lose');if(n==='BYE'||n==='TBD')c.push('mut');
    const tag=w===i?(bd?`<em class='bdg bdg-${bd}'>${bd}</em>`:''):(w!==null&&!bye?`<em class='out'>OUT</em>`:'');
    return `<div class=\"${c.join(' ')}\" data-team=\"${n}\" title=\"${teamTip(n)}\"><span>${w===i?'<i class=\"crown\">\u265B</i>':''}${logoImg(n)}${n}${tag}</span><b>${m[2+i]??''}</b></div>`};
  return `<button class=\"mb${bye?' bye':''}${live?' live':''}\" aria-label=\"${m[0]} versus ${m[1]}${w!==null?', finished, '+m[w]+' won':live?', live':', upcoming'}\">${live?'<i class=\"lv\">LIVE</i>':''}${row(0)}${row(1)}</button>`;
}
function colsHTML(rounds,click){
  return rounds.map((r,ri)=>{
    const last=ri===rounds.length-1;
    const slot=(m,j)=>`<div class='slot'>${click?box(m).replace('class="mb','data-r="'+ri+'" data-j="'+j+'" class="mb'):box(m)}</div>`;
    let body='';
    if(last)body=r[1].map(slot).join('');
    else for(let j=0;j<r[1].length;j+=2)body+=`<div class='pair'>${slot(r[1][j],j)}${r[1][j+1]?slot(r[1][j+1],j+1):''}</div>`;
    return `<div class='col'><h4>${r[0]}</h4><div class='cb'>${body}</div></div>`;
  });
}
function cards(){
  $('#cards').innerHTML=!T.length?"<div class='panel soon' style='grid-column:1/-1'>No tournaments yet. Hosts can create one from the Create tab.</div>":T.filter(tf).map((t,i)=>`<article class="card" style="animation-delay:${i*90}ms">
    <div class="top"><h3>${t.name}</h3><span class="badge b-${t.status}">${t.status==='Live'?'LIVE':t.status.toUpperCase()}</span></div>
    <p>${t.game} \u00b7 ${t.teams} teams</p>
    ${champ(t)?`<p style="color:var(--lime)">Champion: ${champ(t)}</p>`:''}
    <div class="cacts"><button class="btn" data-id="${t.id}">Open bracket</button><button class="pill danger host-only" data-delcard="${t.id}" aria-label="Delete ${t.name}">Delete</button></div></article>`).join('');
  $$('.card .btn').forEach(b=>b.onclick=()=>{cur=T.find(t=>t.id===b.dataset.id);go('bracket')});
  $$('[data-delcard]').forEach(b=>b.onclick=e=>{e.stopPropagation();askDelete(b.dataset.delcard)});
  $$('.card').forEach(el=>{el.onmousemove=e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(600px) rotateX(${-y*6}deg) rotateY(${x*6}deg)`};el.onmouseleave=()=>el.style.transform=''});
}
function bracket(){
  $('#bt').textContent=cur.name;
  $('#bs').textContent=`${cur.game} \u00b7 ${cur.teams} teams \u00b7 ${cur.status} \u00b7 Prize pool ${money(prizePool())}`;
  $('#br').innerHTML=cur.rounds.length?colsHTML(cur.rounds,1).join(''):'<div class="soon" style="width:100%">Bracket will appear when the host publishes.</div>';
  $('#ch').innerHTML=champ(cur)?`<div class="champ"><span>${champ(cur)} are ${cur.name} champions!</span></div>`:'';
  $$('#br .mb').forEach(b=>b.onclick=()=>openPanel(+b.dataset.r,+b.dataset.j));
  if(cur.rounds.length){
    $('#rt').innerHTML=cur.rounds.map((r,i)=>`<button class='pill' data-rt='${i}' type='button'>${r[0]}</button>`).join('');
    const cols=$$('#br .col'),show=i=>{cols.forEach((c,k)=>c.classList.toggle('on',k===i));$$('#rt .pill').forEach((b,k)=>b.classList.toggle('on',k===i))};
    show(Math.max(0,cur.rounds.findIndex(r=>r[1].some(m=>m[2]==null&&stOf(m)!=='Bye'))));
    $$('#rt .pill').forEach((b,k)=>b.onclick=()=>show(k));
  }else $('#rt').innerHTML='';
  bindPath();
}
function hist(){
  const done=T.filter(t=>t.status==='Completed');
  $('#hlist').innerHTML=done.length?done.map(t=>`<div class='hrow'><div><h3>${t.name}</h3><p>${t.game} \u00b7 ${t.teams} teams \u00b7 Champion: ${champ(t)||'-'}</p></div><div class='acts'><button class='pill' data-open='${t.id}'>View bracket</button><button class='pill danger' data-del='${t.id}'>Delete</button></div></div>`).join(''):"<div class='panel soon'>No completed tournaments yet. Finished tournaments appear here.</div>";
  $$('[data-open]').forEach(b=>b.onclick=()=>{cur=T.find(t=>t.id===b.dataset.open);go('bracket')});
  $$('[data-del]').forEach(b=>b.onclick=()=>askDelete(b.dataset.del));
}
function askDelete(id){
  if($('body').dataset.role!=='host'){toast('Host accounts only');return}
  const t=T.find(x=>x.id===id);
  if(!t)return;
  $('#m-title').textContent='Delete '+t.name+'?';
  $('#m-text').textContent=t.status==='Live'?'This tournament is LIVE. Deleting it removes the bracket for every viewer. It cannot be undone.':'This removes the bracket and all its results. It cannot be undone.';
  $('#modal').classList.remove('hide');$('#m-no').focus();
  $('#m-no').onclick=()=>$('#modal').classList.add('hide');
  $('#m-yes').onclick=()=>{
    if($('body').dataset.role!=='host')return;
    const d=getDel();d.push(id);
    try{localStorage.setItem('eb_deleted',JSON.stringify(d));localStorage.setItem('eb_tournaments',JSON.stringify(T.filter(x=>x.custom&&x.id!==id)))}catch(e){}
    T.splice(T.indexOf(t),1);if(cur===t)cur=T[0];
    $('#modal').classList.add('hide');stats();cards();hist();save();toast('Deleted '+t.name);
  };
}
function openPanel(r,j){
  if($('body').dataset.role!=='host'){toast('Viewers cannot edit matches');return}
  const t=cur,m=t.rounds[r][1][j],bo=fmt(t,r),p=$('#mp'),st=stOf(m);
  const f=(n,v,id)=>`<label for='${id}'>${n}</label><div class='stp'><button type='button' data-s='${id}' data-d='-1' aria-label='Decrease'>-</button><input id='${id}' type='number' min='0' max='99' value='${v??''}' aria-describedby='mp-err'><button type='button' data-s='${id}' data-d='1' aria-label='Increase'>+</button></div>`;
  let h=`<h3>${t.rounds[r][0]} \u00b7 Match ${j+1}</h3><p class='mono note'>Best of ${bo} \u00b7 ${st.toUpperCase()}</p><div class='sbc'><span>${m[0]}</span><b class='sc mono'>${m[2]??'-'} : ${m[3]??'-'}</b><span>${m[1]}</span></div>`;
  if(st==='Bye')h+='<p>This is a bye. No match is played.</p>';
  else if(!known(m))h+="<p>Both teams must be known before this match can start.</p><button class='btn' disabled title='Both teams must be known first'>Start match</button>";
  else if(st==='Upcoming')h+="<button class='btn' id='mp-start'>Start match</button>";
  else{
    const u=bo===3?' (games won)':' score';
    h+=f(m[0]+u,m[2],'mp-a')+f(m[1]+u,m[3],'mp-b')+`<p class='note' style='margin-top:10px'>${bo===3?'Best of 3: 2-0 or 2-1 only.':'Best of 1: no draws.'}</p><p class='err' id='mp-err'></p><p class='err' id='mp-warn'></p><button class='btn' id='mp-save'>${st==='Done'?'Edit result':'Save result'}</button>`;
  }
  p.innerHTML=h+"<button class='btn ghost' id='mp-x'>Close</button>";p.classList.remove('hide');
  $('#mp-x').onclick=()=>p.classList.add('hide');
  $$('#mp [data-s]').forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.s);i.value=Math.max(0,(parseInt(i.value,10)||0)+ +b.dataset.d)});
  if($('#mp-start'))$('#mp-start').onclick=()=>{m[4]='live';m[6]=Date.now();save();p.classList.add('hide');stats();bracket();toast('Match started: '+m[0]+' vs '+m[1])};
  let ok=false;
  if($('#mp-save'))$('#mp-save').onclick=()=>{
    const a=parseInt($('#mp-a').value,10),b=parseInt($('#mp-b').value,10);
    if(st==='Done'&&!ok&&Number.isInteger(a)&&Number.isInteger(b)&&a!==b&&(a>b?0:1)!==(m[2]>m[3]?0:1)){
      const n=reset(JSON.parse(JSON.stringify(t)),r,j);
      $('#mp-warn').textContent=`Changing this result will reset ${n} later match${n===1?'':'es'}. Continue?`;ok=true;$('#mp-save').textContent='Continue and save';return}
    const e=saveResult(t,r,j,a,b);
    if(e){$('#mp-err').textContent=e;return}
    const w=m[2]>m[3]?m[0]:m[1];p.classList.add('hide');stats();bracket();celebrate(r,j,m[2]>m[3]?0:1);
    toast(r===t.rounds.length-1?`${w} are ${t.name} champions!`:`${w} advance to the ${t.rounds[r+1][0]}!`);
  };
}
function liveRender(){
  if(!liveRender.d){liveRender.d=1;$('#lt').textContent='Connecting\u2026';setTimeout(liveRender,700);return}
  const t=liveT(),ses=session()||{},fl=t?flat(t):[],me=ses.followedTeamId;
  seenAt=Date.now();
  $('#lt').textContent=t?`${t.name} \u00b7 ${t.status}`:'No tournament yet';
  const teams=[...new Set(fl.flatMap(x=>[x.m[0],x.m[1]]).filter(n=>!RX.test(n)))];
  $('#follow').innerHTML="<option value=''>Choose your team</option>"+teams.map(n=>`<option${n===me?' selected':''}>${n}</option>`).join('');
  let h='';
  if(me&&t){
    const mine=fl.filter(x=>x.m[0]===me||x.m[1]===me),lost=mine.find(x=>x.m[2]!=null&&(x.m[2]>x.m[3]?x.m[1]:x.m[0])===me),nx=mine.find(x=>x.m[2]==null&&stOf(x.m)!=='Bye');
    h=lost?`<b>${me} are out \u2014 GG, thanks for playing!</b>`:t.status==='Completed'&&champ(t)===me?`<b class='text-lime'>${me} are champions!</b>`:nx?`<b>Your next match:</b> ${nx.rn} vs ${nx.m[0]===me?nx.m[1]:nx.m[0]} \u2014 ${nx.m[4]==='live'?'LIVE now':known(nx.m)?'Up next':'waiting for opponent'}`:'';
  }
  $('#mynext').innerHTML=h;
  $('#champ2').innerHTML=t&&champ(t)?`<div class='champ'><span>${champ(t)} are ${t.name} champions!</span></div>`:'';
  const live=fl.filter(x=>x.m[4]==='live'),up=fl.filter(x=>known(x.m)&&x.m[2]==null&&x.m[4]!=='live').slice(0,5);
  $('#lnow').innerHTML=live.length?live.map(x=>sbc(x.m)).join(''):`<p class='note'>No match live right now${up[0]?' \u2014 next: '+up[0].m[0]+' vs '+up[0].m[1]:''}</p>`;
  $('#lup').innerHTML=up.length?up.map(x=>`<div class='sbc'><span>${x.m[0]}</span><span class='mono' style='color:var(--mut)'>${x.rn}</span><span>${x.m[1]}</span></div>`).join(''):"<p class='note'>Nothing queued.</p>";
  const rs=fl.filter(x=>x.m[2]!=null&&stOf(x.m)!=='Bye').sort((a,b)=>(b.m[5]||0)-(a.m[5]||0)).slice(0,10);
  $('#lres').innerHTML=rs.length?rs.map(x=>`<div class='sbc'><span>FT</span><span class='mono'>${x.m[0]} ${x.m[2]}\u2013${x.m[3]} ${x.m[1]}</span></div>`).join(''):"<p class='note'>No results yet.</p>";
}
function matchesRender(){
  const ts=T.filter(t=>t.status!=='Draft'),sel=$('#m-t'),want=sel.value||(cur&&cur.id)||'';
  sel.innerHTML=ts.map(t=>`<option value='${t.id}'${t.id===want?' selected':''}>${t.name}</option>`).join('');
  const t=ts.find(x=>x.id===sel.value)||ts[0];
  if(!t){$('#mt').innerHTML='<tr><td>No tournaments yet.</td></tr>';return}
  const rsel=$('#m-r');
  if(rsel.dataset.t!==t.id){rsel.innerHTML="<option value=''>All rounds</option>"+t.rounds.map(r=>`<option>${r[0]}</option>`).join('');rsel.dataset.t=t.id}
  const q=$('#m-q').value.trim().toLowerCase(),me=(session()||{}).followedTeamId;
  const rows=flat(t).filter(x=>($('#m-b').checked||stOf(x.m)!=='Bye')&&(!rsel.value||x.rn===rsel.value)&&(!$('#m-s').value||stOf(x.m)===$('#m-s').value)&&(!q||(x.m[0]+' '+x.m[1]).toLowerCase().includes(q)));
  $('#mt').innerHTML='<tr><th>Round</th><th>Match</th><th>Score</th><th>Status</th><th>Time</th></tr>'+(rows.length?rows.map(x=>{const s=stOf(x.m);return `<tr class='${me&&(x.m[0]===me||x.m[1]===me)?'me':''}'><td>${x.rn}</td><td>${x.m[0]} vs ${x.m[1]}</td><td class='mono'>${x.m[2]??'-'} : ${x.m[3]??'-'}</td><td><span class='badge b-${s==='Live'?'Live':s==='Done'?'Completed':'Draft'}'>${s.toUpperCase()}</span></td><td class='mono'>${tm(x.m)}</td></tr>`}).join(''):`<tr><td colspan='5'>No matches ${rsel.value?'in '+rsel.value+' ':''}yet.</td></tr>`);
}
