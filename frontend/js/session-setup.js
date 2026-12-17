// session-setup.js: the New session form (employee ID, age, first interface) and the start of a session.
function setup(){
  if(!currentUser){showLoginModal(()=>setup());return}
  s={p:currentUser.id,ag:currentUser.age,user:currentUser,tasks:[],first:'A',b:0,t:0,ph:'setup',sec:'Home'};render();updateAuthUI();
  const num=parseInt((currentUser.id.match(/\d+/)||['1'])[0],10);
  const defIf=num%2?'A':'B';
  ov(`<h2>New Test Session</h2>
  <div style="background:var(--bg);padding:10px 12px;border:1px solid var(--bd);border-radius:6px;display:flex;flex-direction:column;gap:4px">
    <div>Tester: <b>${currentUser.name}</b> <span class="mu">(${currentUser.id})</span></div>
    <div class="mu" style="font-size:12px">Department: ${currentUser.dept||'Engineering'} &bull; Age: ${currentUser.age}</div>
  </div>
  <label>First interface
    <select id="if"><option value="A"${defIf==='A'?' selected':''}>Interface A (Sidebar)</option><option value="B"${defIf==='B'?' selected':''}>Interface B (Top Nav)</option></select>
  </label>
  <p class="mu">Default counterbalancing: odd ID number starts with A, even with B. Both interfaces will test the same 4 tasks.</p>
  <p id="err" hidden style="color:#f85149;margin:0"></p>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
    <button id="sw_acc" style="font-size:12px">Switch Tester</button>
    <button id="go" class="pr">Begin session</button>
  </div>`);
  $('sw_acc').onclick=logoutUser;
  $('go').onclick=async()=>{
    const p=currentUser.id,ag=currentUser.age,er=m=>{$('err').textContent=m;$('err').hidden=false;$('go').disabled=false};
    $('err').hidden=true;$('go').disabled=true;
    let r;try{r=await fetch('/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p})})}catch(e){return er('Cannot reach the server. Check that it is running.')}
    if(r.status===409)return er('This employee ID already has a recorded session. You can view your results in the Report tab or switch to another tester.');
    if(!r.ok)return er('The employee ID was not accepted.');
    const j=await r.json();
    resetInnerData();
    s={p,ag,user:currentUser,tasks:(j.tasks||[1,2,3,4]).map(i=>TASKPOOL[i-1]),first:$('if').value,b:0,t:0,ph:'idle',sec:'Home'};closeOv();log('Interface_Start','Begin','Outer');render()};
}
