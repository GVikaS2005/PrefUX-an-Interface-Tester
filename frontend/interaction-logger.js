// interaction-logger.js: client-side interaction logging for PrefUX.
// Expects these globals from index.html: s (session state, with s.tasks), t0, ui(), START_PAGE.
// Builds one row per event and sends it to POST /log (see backend/server.js).
let Q=[],busy=false,lastIn={t:0,k:''},tev=[]; // tev: the inner-app events of the current task, used by the correctness check
// ---- sending and row format ----
const send=async()=>{if(busy)return;busy=true;try{while(Q.length){const r=await fetch('/log',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Q[0]),keepalive:true});if(!r.ok)throw 0;Q.shift()}}catch(e){console.warn('log not saved yet, will retry')}busy=false};
const dte=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const tm=()=>{const d=new Date(),z=(n,l=2)=>String(n).padStart(l,'0');return z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())+'.'+z(d.getMilliseconds(),3)}; // local time of the test computer
const log=(a,r='',src='app',tg='',dt='')=>{const run=s.ph==='run'||s.ph==='fin';Q.push({id:s.p,ag:s.ag,ui:ui(),tk:'T'+(s.t+1),tn:s.tasks[s.t].n,sp:START_PAGE[ui()]||'',a,d:dte(),ts:tm(),el:t0&&run?((Date.now()-t0)/1000).toFixed(3):'',tg,dt,r,src});send()};
window.ABTest={log:(a,r)=>{if(s.ph==='run')log(a,r||'')}}; // hook for an inner app that wants to log directly
// ---- event capture inside the inner app ----
const clean=v=>String(v||'').replace(/[\p{Extended_Pictographic}\p{So}\u2190-\u21FF\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim(); // no emoji or pictograph symbols in the logged text
const desc=el=>{const e=el.closest('a,button,input,select,textarea,[onclick],[role=button],li,tr')||el;return clean(e.id||e.getAttribute('aria-label')||clean(e.textContent).slice(0,40)||e.tagName.toLowerCase())};
function hook(fr){const d=fr.contentDocument;if(!d||s.ph!=='run'||d.__ab)return;d.__ab=1;
  d.addEventListener('click',e=>log('Click','Clicked','Inner',desc(e.target),e.target.tagName),true);
  d.addEventListener('input',e=>{const k=e.target.id||e.target.name||e.target.type,n=Date.now();if(k===lastIn.k&&n-lastIn.t<1500){lastIn.t=n;return}lastIn={t:n,k};log('Input','Typed','Inner',k,'')},true); // one row per typing burst, never the typed text
  d.addEventListener('change',e=>log('Change','Changed','Inner',e.target.id||e.target.name||e.target.tagName,''),true)}
addEventListener('message',e=>{const x=e.data,fr=document.querySelector('iframe');if(e.origin!==location.origin||!x||!['tuke-learn-inner','tuke-learn-target'].includes(x.source)||(fr&&e.source!==fr.contentWindow)||s.ph!=='run')return;tev.push({event:x.event,payload:x.payload||{}});log('App_'+x.event,'','Inner','',JSON.stringify(x.payload||{}));autoCheck()});
