// server.js: entry point of the PrefUX backend. Start with: node backend/server.js
// The work is split into backend/lib/ (routes, csv, sessions, nasa-tlx, tasks, config, paths).
const http=require('http');
const {ensureFiles}=require('./lib/csv');
const {handle}=require('./lib/routes');
const {conf}=require('./lib/config');
const {LOG_DIR}=require('./lib/paths');
const PORT=process.env.PORT||3000;
ensureFiles();
http.createServer(handle).listen(PORT,()=>console.log('Test app: http://localhost:'+PORT+'\nAdmin dashboard (incl. Visualizations tab): http://localhost:'+PORT+'/admin.html\nLog files: '+LOG_DIR+'\nCSV data exports:\n  http://localhost:'+PORT+'/export/interaction_log.csv?key='+conf.exportKey+'\n  http://localhost:'+PORT+'/export/nasa_tlx.csv?key='+conf.exportKey+'\n  http://localhost:'+PORT+'/export/sus.csv?key='+conf.exportKey));
