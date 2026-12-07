// store.js - localStorage persistence (eb_state, eb_lastUpdate, eb_deleted).

function save(){try{localStorage.setItem('eb_state',JSON.stringify(T));lastV=String(Date.now());localStorage.setItem('eb_lastUpdate',lastV)}catch(e){}}
function getDel(){try{return JSON.parse(localStorage.getItem('eb_deleted'))||[]}catch(e){return[]}}
function dropDeleted(){const d=getDel();for(let i=T.length-1;i>=0;i--)if(d.includes(T[i].id))T.splice(i,1)}
