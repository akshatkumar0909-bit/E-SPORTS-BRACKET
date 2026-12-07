// bracket.js - pure bracket logic: seeding, byes, advancing winners, score rules, reset of later matches.
// No DOM access except the host role check inside saveResult().

const RX=/^(TBD|BYE)$/;
const known=m=>!RX.test(m[0])&&!RX.test(m[1]);
const stOf=m=>m[0]==='BYE'||m[1]==='BYE'?'Bye':m[2]!=null?'Done':m[4]==='live'?'Live':'Upcoming';
const fmt=(t,r)=>{const b=t.bestOf||'1/3';return b==='3'||(b==='1/3'&&r===t.rounds.length-1)?3:1};
const flat=t=>t.rounds.flatMap((r,ri)=>r[1].map((m,j)=>({m,ri,j,rn:r[0]})));
function seedOrder(size){let o=[1];while(o.length<size){const L=o.length*2+1;o=o.flatMap(s=>[s,L-s])}return o}
function rname(i,total){const left=total-i;return left===1?'Final':left===2?'Semi-finals':left===3?'Quarter-finals':'Round '+(i+1)}
function gen(names){
  const n=names.length;let size=2;while(size<n)size*=2;
  const total=Math.log2(size),o=seedOrder(size),nm=s=>s<=n?names[s-1]:'BYE';
  const first=[];for(let i=0;i<size;i+=2)first.push([nm(o[i]),nm(o[i+1]),null,null]);
  const rounds=[[rname(0,total),first]];
  for(let r=1;r<total;r++){const prev=rounds[r-1][1],next=[];
    for(let j=0;j<prev.length;j+=2){const w=m=>m[1]==='BYE'?m[0]:'TBD';next.push([w(prev[j]),w(prev[j+1]),null,null])}
    rounds.push([rname(r,total),next])}
  return{rounds,size,byes:size-n};
}
function reset(t,r,j){
  if(r+1>=t.rounds.length)return 0;
  const nm=t.rounds[r+1][1][j>>1],had=nm[2]!=null||nm[4]==='live';
  nm[j%2]='TBD';let n=0;
  if(had){if(r+1===t.rounds.length-1&&nm[2]!=null)t.status='Live';nm[2]=nm[3]=null;nm[4]=null;nm[5]=nm[6]=null;n=1+reset(t,r+1,j>>1)}
  return n;
}
function saveResult(t,r,j,a,b){
  if($('body').dataset.role!=='host')return 'Host accounts only.';
  const m=t.rounds[r][1][j],bo=fmt(t,r);
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0)return 'Enter both scores (0 or more).';
  if(a===b)return 'No draws: one team must win.';
  if(bo===3&&!(Math.max(a,b)===2&&Math.min(a,b)<2))return 'Best of 3 must end 2-0 or 2-1.';
  const old=m[2]!=null?(m[2]>m[3]?0:1):null,nw=a>b?0:1;
  if(old!==null&&old!==nw)reset(t,r,j);
  m[2]=a;m[3]=b;m[4]=null;m[5]=Date.now();m[6]=m[6]||m[5];
  if(r===t.rounds.length-1)t.status='Completed';else t.rounds[r+1][1][j>>1][j%2]=m[nw];
  save();return null;
}
