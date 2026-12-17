// tasks.js (server): picks the 4 tasks of each session. Least-used tasks first, random among equals, random order.
const fs=require('fs');
const {COUNTS_FILE}=require('./paths');
const NTASKS=8,PER_SESSION=4;
let counts={};try{counts=JSON.parse(fs.readFileSync(COUNTS_FILE,'utf8'))}catch(e){}
for(let i=1;i<=NTASKS;i++)counts[i]=counts[i]||0;
function pickTasks(){
  const all=[...Array(NTASKS).keys()].map(i=>i+1).sort(()=>Math.random()-.5).sort((x,y)=>counts[x]-counts[y]),pick=all.slice(0,PER_SESSION);
  for(let i=pick.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pick[i],pick[j]]=[pick[j],pick[i]]}
  pick.forEach(i=>counts[i]++);try{fs.writeFileSync(COUNTS_FILE,JSON.stringify(counts))}catch(e){}
  return pick;
}
module.exports={pickTasks,NTASKS,PER_SESSION};
