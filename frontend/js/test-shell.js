// test-shell.js: the Start / Done / Can't complete / Next task controls and the page display.
function render(){
  const run=s.ph==='run',fin=s.ph==='fin',last=s.t===N()-1;
  const currTask=(s.tasks&&s.tasks[s.t])?s.tasks[s.t]:null;
  $('pid').textContent=s.p||'–';
  $('prog').textContent=(s.tasks&&s.tasks.length)?`Task ${s.t+1} of ${N()}`:'';
  $('tt').textContent=currTask?('Task '+(s.t+1)):'';
  $('ins').textContent=currTask?currTask.x:(s.ph==='setup'?'Complete session setup to begin testing.':'');
  $('st').textContent=run?'In progress':fin?(s.how==='gave'?"Marked as can't complete":'Task completed'):'';
  $('start').disabled=s.ph!=='idle'||!currTask;
  $('give').disabled=!run;
  $('next').disabled=!(fin&&!(last&&s.b===1));
  $('next').textContent=last?'Finish interface':'Next task';
  $('end').disabled=!(fin&&last&&s.b===1);
  $('s1').className=s.ph==='idle'?'on':'';
  $('s2').className=run?'on':'';
  $('s3').className=fin?'on':'';
  $('frame').classList.toggle('off',!run);
  document.querySelectorAll('#side button').forEach(b=>b.disabled=run);
}
$('start').onclick=()=>{showPage('test');s.ph='run';t0=Date.now();tev=[];s.how='';log('Task_Start','Started','Outer');inner();render()};
$('side').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)showPage(b.dataset.p)};
