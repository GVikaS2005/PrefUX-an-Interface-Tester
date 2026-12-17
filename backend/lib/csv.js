// csv.js: the log format. Every value is cleaned, escaped, and blanks become NULL.
const fs=require('fs'),path=require('path');
const {LOG_DIR,LOG_FILE,TLX_FILE,SUS_FILE,FEEDBACK_FILE}=require('./paths');
const HEAD='employee_id,age,interface,task,task_name,start_page,action,date,timestamp,elapsed_s,target,detail,result,source\n';
const TLX_HEAD='employee_id,age,interface,date,timestamp,mental_demand,physical_demand,temporal_demand,performance,effort,frustration,raw_tlx\n';
const SUS_HEAD='employee_id,age,interface,date,timestamp,q1,q2,q3,q4,q5,q6,q7,sus_score\n';
const FEEDBACK_HEAD='date,timestamp,employee_id,category,interface,message,wants_followup\n';
const clean=v=>String(v??'').replace(/[\p{Extended_Pictographic}\p{So}\u2190-\u21FF\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim(); // no emoji or pictograph symbols
const esc=v=>{v=clean(v);if(v==='')return 'NULL';if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}; // blanks become NULL; a leading ' stops spreadsheets running formulas
// Create the log folder and files. An old-format file is kept aside with a timestamp, never deleted.
function ensureFiles(){
  fs.mkdirSync(LOG_DIR,{recursive:true});
  if(fs.existsSync(LOG_FILE)&&fs.readFileSync(LOG_FILE,'utf8').split('\n')[0].trim()!==HEAD.trim())fs.renameSync(LOG_FILE,path.join(LOG_DIR,'interaction_log_old_'+Date.now()+'.csv'));
  if(!fs.existsSync(LOG_FILE))fs.writeFileSync(LOG_FILE,HEAD);
  if(fs.existsSync(TLX_FILE)&&fs.readFileSync(TLX_FILE,'utf8').split('\n')[0].trim()!==TLX_HEAD.trim())fs.renameSync(TLX_FILE,path.join(LOG_DIR,'nasa_tlx_old_'+Date.now()+'.csv'));
  if(!fs.existsSync(TLX_FILE))fs.writeFileSync(TLX_FILE,TLX_HEAD);
  if(fs.existsSync(SUS_FILE)&&fs.readFileSync(SUS_FILE,'utf8').split('\n')[0].trim()!==SUS_HEAD.trim())fs.renameSync(SUS_FILE,path.join(LOG_DIR,'sus_old_'+Date.now()+'.csv'));
  if(!fs.existsSync(SUS_FILE))fs.writeFileSync(SUS_FILE,SUS_HEAD);
  if(fs.existsSync(FEEDBACK_FILE)&&fs.readFileSync(FEEDBACK_FILE,'utf8').split('\n')[0].trim()!==FEEDBACK_HEAD.trim())fs.renameSync(FEEDBACK_FILE,path.join(LOG_DIR,'feedback_old_'+Date.now()+'.csv'));
  if(!fs.existsSync(FEEDBACK_FILE))fs.writeFileSync(FEEDBACK_FILE,FEEDBACK_HEAD);
}
// One interaction event. r = the row object sent by the browser.
const rowLine=r=>[r.id,r.ag,r.ui,r.tk,r.tn,r.sp,r.a,r.d,r.ts,r.el,r.tg,r.dt,r.r,r.src].map(esc).join(',')+'\n';
const appendEvent=r=>fs.appendFileSync(LOG_FILE,rowLine(r));
const appendTlx=vals=>fs.appendFileSync(TLX_FILE,vals.map(esc).join(',')+'\n');
const appendSus=vals=>fs.appendFileSync(SUS_FILE,vals.map(esc).join(',')+'\n');
const appendFeedback=vals=>fs.appendFileSync(FEEDBACK_FILE,vals.map(esc).join(',')+'\n');
module.exports={HEAD,TLX_HEAD,SUS_HEAD,FEEDBACK_HEAD,clean,esc,ensureFiles,appendEvent,appendTlx,appendSus,appendFeedback,rowLine};
