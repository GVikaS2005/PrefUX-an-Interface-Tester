// sus.js: System Usability Scale (SUS) answers. One answer per employee and interface, stored in sus.csv.
const fs=require('fs');
const {SUS_FILE}=require('./paths');
const {normId}=require('./sessions');
const {appendSus}=require('./csv');
const SUS_KEYS=['q1','q2','q3','q4','q5','q6','q7'];

// Load the answers already saved, so a second answer for the same interface is refused even after a restart.
let done=null; // loaded on first use, after ensureFiles() has created the file
const loadDone=()=>{
  if(!done)done=new Set(fs.readFileSync(SUS_FILE,'utf8').split('\n').slice(1).map(l=>/^"([^"]*)","[^"]*","([AB])"/.exec(l)).filter(Boolean).map(m=>normId(m[1])+'|'+m[2]));
  return done;
};

// Returns {status:'ok',sus_score} | {status:'unknown'|'invalid'|'duplicate'}. known(id) tells whether the employee has a session.
function save(o,known){
  const id=normId(o.id),ui=o.ui,res=o.responses||{},v=SUS_KEYS.map(k=>res[k]);
  if(!known(id)||!['A','B'].includes(ui)||!Number.isInteger(o.ag))return {status:'unknown'};
  if(!v.every(x=>Number.isInteger(x)&&x>=1&&x<=5))return {status:'invalid'};
  if(loadDone().has(id+'|'+ui))return {status:'duplicate'};
  loadDone().add(id+'|'+ui);

  // 7-item SUS scoring: odd items (index 0,2,4,6) -> val - 1; even items (index 1,3,5) -> 5 - val (max sum = 28)
  let scoreSum=0;
  for(let i=0;i<7;i++){
    scoreSum += (i%2===0) ? (v[i]-1) : (5-v[i]);
  }
  const susScore=((scoreSum/28)*100).toFixed(1);

  const d=new Date(),z=(n,l=2)=>String(n).padStart(l,'0');
  appendSus([id,o.ag,ui,d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())+'.'+z(d.getMilliseconds(),3),...v,susScore]);
  return {status:'ok',sus_score:+susScore};
}

module.exports={SUS_KEYS,save};
