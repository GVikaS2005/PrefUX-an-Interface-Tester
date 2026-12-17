// core.js: shared state, the overlay helper, and the inner-app reset.
// Loaded first. Every other file uses the globals defined here.
const $=id=>document.getElementById(id);
let s={p:'',first:'A',b:0,t:0,ph:'setup',sec:'Home'};
let t0=0;const N=()=>s.tasks.length||4;
const resetInnerData=()=>{$('frame').replaceChildren();indexedDB.deleteDatabase('tuke-learn-submissions')}; // clean slate: the inner app keeps submissions in this browser database, so both interfaces start with nothing submitted
const START_PAGE={A:'Dashboard',B:'Dashboard'}; // page each interface starts on; edit if the apps start elsewhere
const ui=()=>(s.first==='A'?['A','B']:['B','A'])[s.b];
const ov=h=>{$('ov').innerHTML='<div class="card">'+h+'</div>';$('ov').hidden=false};
const closeOv=()=>{$('ov').hidden=true};
