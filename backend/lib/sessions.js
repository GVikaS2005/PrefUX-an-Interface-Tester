// sessions.js: employee IDs. Each ID may start a session only once. IDs already in the log are loaded at start.
const fs=require('fs');
const {LOG_FILE}=require('./paths');
const normId=v=>String(v||'').trim().toUpperCase(),validId=v=>/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(v);
let ids=null; // loaded on first use, after ensureFiles() has created the log
const load=()=>{if(!ids)ids=new Set(fs.readFileSync(LOG_FILE,'utf8').split('\n').slice(1).map(l=>/^"((?:[^"]|"")*)"/.exec(l)).filter(Boolean).map(m=>normId(m[1].replace(/""/g,'"'))));return ids};
// Returns {status, id, n, tasks} for a new ID, or {status:'duplicate'|'invalid'}.
function register(raw,pickTasks){const id=normId(raw);
  if(!validId(id))return {status:'invalid'};
  if(load().has(id))return {status:'duplicate'};
  load().add(id);return {status:'ok',id,n:ids.size-1,tasks:pickTasks()};
}
const knownId=id=>load().has(normId(id));
module.exports={normId,validId,register,knownId};
