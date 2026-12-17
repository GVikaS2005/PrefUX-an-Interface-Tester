// tasks.js: the pool of 8 tasks and the automatic completion check.
// Every task is a chain of events that the inner app must report, in this order. PrefUX watches the events while a task runs
// and marks the task as done by itself as soon as the whole chain has happened. Each session gets 4 of these tasks (chosen by the backend).
const ev=(name,f)=>e=>e.event===name&&(!f||f(e.payload||{}));
const TASKPOOL=[
 {id:1,level:'Simple',n:'Open reading material',x:'Open the Reading material in Module 2 of Human–Computer Interaction.',
  steps:[['Reading material opened',ev('resource_opened',p=>p.courseId==='HCI502'&&p.moduleIndex===1&&p.resourceIndex===2)]]},
 {id:2,level:'Simple',n:'Open announcement',x:'Open the announcement "Consultation hours posted" from Computer Networks.',
  steps:[['Announcements page opened',ev('navigation',p=>p.page==='news')],['Course opened',ev('course_opened',p=>p.courseId==='NET504')]]},
 {id:3,level:'Medium',n:'Find due date',x:'Find the Computer Networks coursework on the Coursework page and open it to see its due date.',
  steps:[['Coursework page opened',ev('navigation',p=>p.page==='assignments')],['Coursework opened',ev('assignment_opened',p=>p.courseId==='NET504')]]},
 {id:4,level:'Medium',n:'Find grade',x:'Find your grade for Database Systems on the Grades page and open that course from there.',
  steps:[['Grades page opened',ev('navigation',p=>p.page==='grades')],['Course opened',ev('course_opened',p=>p.courseId==='DB503')]]},
 {id:5,level:'Medium',n:'Find session room',x:'Find the Human–Computer Interaction session in the Calendar and open it from there.',
  steps:[['Calendar page opened',ev('navigation',p=>p.page==='calendar')],['Course opened',ev('course_opened',p=>p.courseId==='HCI502')]]},
 {id:6,level:'Medium',n:'Open course via staff',x:'Find who teaches Information Security on the Staff page and open that course from there.',
  steps:[['Staff page opened',ev('navigation',p=>p.page==='staff')],['Course opened',ev('course_opened',p=>p.courseId==='SEC505')]]},
 {id:7,level:'Complex',n:'Do practice quiz',x:'Open the Practice quiz in Module 3 of Software Engineering, choose an answer and press Check answer.',
  steps:[['Quiz opened',ev('resource_opened',p=>p.courseId==='SWE507'&&p.moduleIndex===2&&p.resourceIndex===3)],['Answer chosen',ev('quiz_option_selected')],['Answer checked',ev('quiz_submitted',p=>p.courseId==='SWE507')]]},
 {id:8,level:'Complex',n:'Submit coursework',x:'In the Database Systems coursework, download the report template and submit a file (you can use the template itself).',
  steps:[['Template downloaded',ev('course_file_downloaded',p=>p.courseId==='DB503'&&p.fileName==='Report-Template.docx')],['File selected',ev('submission_file_selected',p=>p.courseId==='DB503')],['Homework submitted',ev('assignment_submitted',p=>p.courseId==='DB503')]]}
];
// Returns {result:'Correct'|'Partial'|'Incorrect', met:[...], missing:[...]}; the steps must happen in order.
function checkTask(t,events){
  let i=0;const met=[];
  for(const [label,test] of t.steps){const j=events.findIndex((e,k)=>k>=i&&test(e));if(j<0)break;met.push(label);i=j+1}
  const missing=t.steps.map(s=>s[0]).slice(met.length);
  return {result:missing.length===0?'Correct':met.length?'Partial':'Incorrect',met,missing}
}
