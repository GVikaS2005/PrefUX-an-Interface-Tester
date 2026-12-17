// routes.js: every HTTP route of the app. Each handler is small and calls the feature modules.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {FRONT,INNER,LOG_FILE,TLX_FILE,SUS_FILE,FEEDBACK_FILE}=require('./paths');
const {appendEvent,appendFeedback}=require('./csv');
const {normId,register,knownId}=require('./sessions');
const {pickTasks}=require('./tasks');
const {save:saveTlx}=require('./nasa-tlx');
const {save:saveSus}=require('./sus');
const {authenticate,listPublicUsers}=require('./users');
const {getUserAnalysis}=require('./analytics');
const {getAdminOverview}=require('./admin');
const {conf}=require('./config');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.woff2':'font/woff2','.pdf':'application/pdf','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.zip':'application/zip','.csv':'text/csv','.txt':'text/plain; charset=utf-8'};
const sendJson=(res,code,o)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
// Read a request body up to a size limit, then call done(text).
function readBody(req,limit,done){let b='';req.on('data',c=>{b+=c;if(b.length>limit)req.destroy()});req.on('end',()=>done(b))}
function sendFile(res,file){res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)}
function handle(req,res){
  const url=new URL(req.url,'http://x'),p=url.pathname;
  // POST /log: one interaction event from the browser
  if(req.method==='POST'&&p==='/log')return readBody(req,1e5,b=>{try{appendEvent(JSON.parse(b));res.writeHead(204).end()}catch(e){res.writeHead(400).end()}});
  // POST /session: start a session with a unique employee ID and receive its 4 tasks
  if(req.method==='POST'&&p==='/session')return readBody(req,1e4,b=>{let id='';try{id=JSON.parse(b).id}catch(e){}
    const r=register(id,pickTasks);
    if(r.status==='invalid')return sendJson(res,400,{error:'invalid'});
    if(r.status==='duplicate')return sendJson(res,409,{error:'duplicate'});
    sendJson(res,200,{id:r.id,n:r.n,tasks:r.tasks})});
  // POST /tlx: NASA-TLX answers for one interface
  if(req.method==='POST'&&p==='/tlx')return readBody(req,1e4,b=>{let o;try{o=JSON.parse(b)}catch(e){return sendJson(res,400,{error:'invalid'})}
    const r=saveTlx(o,knownId);
    if(r.status==='unknown')return sendJson(res,400,{error:'unknown session'});
    if(r.status==='invalid')return sendJson(res,400,{error:'invalid scores'});
    if(r.status==='duplicate')return sendJson(res,409,{error:'duplicate'});
    sendJson(res,200,{raw_tlx:r.raw_tlx})});
  // POST /sus: SUS answers for one interface
  if(req.method==='POST'&&p==='/sus')return readBody(req,1e4,b=>{let o;try{o=JSON.parse(b)}catch(e){return sendJson(res,400,{error:'invalid'})}
    const r=saveSus(o,knownId);
    if(r.status==='unknown')return sendJson(res,400,{error:'unknown session'});
    if(r.status==='invalid')return sendJson(res,400,{error:'invalid responses'});
    if(r.status==='duplicate')return sendJson(res,409,{error:'duplicate'});
    sendJson(res,200,{sus_score:r.sus_score})});
  // POST /login: authenticate employee with sample credentials
  if(req.method==='POST'&&p==='/login')return readBody(req,1e4,b=>{let o={};try{o=JSON.parse(b)}catch(e){}
    const r=authenticate(o.id,o.password);
    if(r.status!=='ok')return sendJson(res,401,{error:r.error});
    sendJson(res,200,{status:'ok',user:r.user})});
  // GET /users: list the 20 sample test employees
  if(req.method==='GET'&&p==='/users')return sendJson(res,200,{users:listPublicUsers()});
  // POST /feedback: submit reach-out form / feedback to company
  if(req.method==='POST'&&p==='/feedback')return readBody(req,5e4,b=>{let o={};try{o=JSON.parse(b)}catch(e){}
    const id=normId(o.id||'ANONYMOUS'),cat=o.category||'General Feedback',ui=o.ui||'Both',msg=o.message||'',fol=o.followup?'YES':'NO';
    if(!msg.trim())return sendJson(res,400,{error:'Message cannot be empty.'});
    const d=new Date(),z=(n,l=2)=>String(n).padStart(l,'0');
    const date=d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),ts=z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());
    appendFeedback([date,ts,id,cat,ui,msg,fol]);
    sendJson(res,200,{status:'ok'})});
  // GET /analysis: returns tester performance comparison and statistical modelling output
  if(req.method==='GET'&&p==='/analysis'){
    const id=url.searchParams.get('id');
    if(!id)return sendJson(res,400,{error:'Missing employee id'});
    return sendJson(res,200,getUserAnalysis(id));}
  // GET /admin: researcher-only dashboard (served as a standalone HTML page, hidden from testers)
  if(req.method==='GET'&&p==='/admin'){
    const f=path.join(require('./paths').FRONT,'admin.html');
    if(fs.existsSync(f))return sendFile(res,f);
    res.writeHead(404).end('Admin panel not found.');return;}
  // GET /api/admin/overview: JSON data for the admin dashboard, key-protected
  if(req.method==='GET'&&p==='/api/admin/overview'){
    const a=Buffer.from(url.searchParams.get('key')||''),k=Buffer.from(conf.exportKey);
    if(a.length!==k.length||!crypto.timingSafeEqual(a,k)){res.writeHead(403).end();return}
    return sendJson(res,200,getAdminOverview());}
  // POST /api/events: the inner app's own logger is ignored (events come through /log)
  if(req.method==='POST'&&p==='/api/events')return (req.resume(),res.writeHead(204).end());
  // GET /export/...: the CSV data feed, protected by the key in config.json
  const ex=/^\/export\/(interaction_log|nasa_tlx|sus|feedback)\.csv$/.exec(p);
  if(req.method==='GET'&&ex){const a=Buffer.from(url.searchParams.get('key')||''),k=Buffer.from(conf.exportKey);
    if(a.length!==k.length||!crypto.timingSafeEqual(a,k)){res.writeHead(403).end();return}
    res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Cache-Control':'no-store'});
    const file = ex[1]==='nasa_tlx'?TLX_FILE:(ex[1]==='sus'?SUS_FILE:(ex[1]==='feedback'?FEEDBACK_FILE:LOG_FILE));
    fs.createReadStream(file).pipe(res);return}
  // GET: the inner app under /inner/ (only inside its own folder), otherwise the frontend folder
  if(req.method==='GET'){
    let f=null;
    if(!p.startsWith('/inner/')){f=path.normalize(path.join(FRONT,p==='/'?'index.html':decodeURIComponent(p)));if(!f.startsWith(FRONT+path.sep)){res.writeHead(403).end();return}}
    else{f=path.normalize(path.join(INNER,decodeURIComponent(p.slice(7))||'index.html'));if(!f.startsWith(INNER+path.sep)){res.writeHead(403).end();return}}
    if(fs.existsSync(f)&&fs.statSync(f).isFile())return sendFile(res,f);
  }
  res.writeHead(404).end();
}
module.exports={handle};
