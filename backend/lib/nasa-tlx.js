// nasa-tlx.js: NASA-TLX answers. One answer per employee and interface, stored in nasa_tlx.csv.
const fs=require('fs');
const {TLX_FILE}=require('./paths');
const {normId}=require('./sessions');
const {appendTlx}=require('./csv');
const TLX_KEYS=['mental_demand','physical_demand','temporal_demand','performance','effort','frustration'];
// Load the answers already saved, so a second answer for the same interface is refused even after a restart.
let done=null; // loaded on first use, after ensureFiles() has created the file
const loadDone=()=>{if(!done)done=new Set(fs.readFileSync(TLX_FILE,'utf8').split('\n').slice(1).map(l=>/^"([^"]*)","[^"]*","([AB])"/.exec(l)).filter(Boolean).map(m=>normId(m[1])+'|'+m[2]));return done};
// Returns {status:'ok',raw_tlx} | {status:'unknown'|'invalid'|'duplicate'}. known(id) tells whether the employee has a session.
function save(o,known){
  const id=normId(o.id),ui=o.ui,sc=o.scores||{},v=TLX_KEYS.map(k=>sc[k]);
  if(!known(id)||!['A','B'].includes(ui)||!Number.isInteger(o.ag))return {status:'unknown'};
  if(!v.every(x=>Number.isInteger(x)&&x>=0&&x<=100))return {status:'invalid'};
  if(loadDone().has(id+'|'+ui))return {status:'duplicate'};
  loadDone().add(id+'|'+ui);
  const d=new Date(),z=(n,l=2)=>String(n).padStart(l,'0'),raw=(v.reduce((a,x)=>a+x,0)/6).toFixed(1);
  appendTlx([id,o.ag,ui,d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())+'.'+z(d.getMilliseconds(),3),...v,raw]);
  return {status:'ok',raw_tlx:+raw};
}
module.exports={TLX_KEYS,save};
