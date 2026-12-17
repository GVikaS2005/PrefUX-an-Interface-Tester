// task-check.js: the automatic completion check and the Can't complete button. Uses checkTask from tasks.js.
// The app checks the task by itself: every event from the inner app is tested against the task's steps (see tasks.js).
function autoCheck(){if(s.ph!=='run')return;const ck=checkTask(s.tasks[s.t],tev);if(ck.result!=='Correct')return;
  s.ph='fin';s.how='done';log('Task_Done','Completed','Outer');log('Task_Check','Correct','Outer','',JSON.stringify({met:ck.met,missing:ck.missing}));render()}
$('give').onclick=()=>{const ck=checkTask(s.tasks[s.t],tev);s.ph='fin';s.how='gave';log('Task_GiveUp','Gave_up','Outer');log('Task_Check',ck.result,'Outer','',JSON.stringify({met:ck.met,missing:ck.missing}));render()};
