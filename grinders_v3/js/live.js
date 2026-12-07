// live.js - live updates: reload from storage, refresh the visible screen.

function liveT(){return (cur&&cur.status!=='Draft'?cur:null)||T.find(t=>t.status==='Live')||T.find(t=>t.status==='Completed')}
function refresh(){
  if($('#v-live').classList.contains('on'))liveRender();
  if($('#v-bracket').classList.contains('on')&&cur)bracket();
  if($('#v-matches').classList.contains('on'))matchesRender();
  if($('#v-list').classList.contains('on'))cards();
}
function reloadState(){
  try{const st=JSON.parse(localStorage.getItem('eb_state'));if(Array.isArray(st)){const id=cur&&cur.id;T.splice(0,T.length,...st);cur=T.find(t=>t.id===id)||T[0]}}catch(e){}
  stats();refresh();
}
function stopSim(){clearInterval(simT);simT=null;$('#sim').textContent='Simulate game feed'}
