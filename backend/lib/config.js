// config.js: config.json in the project root (just the key for the data export feed).
const fs=require('fs'),crypto=require('crypto');
const {CONF_FILE}=require('./paths');
let conf={exportKey:''};
try{const c=JSON.parse(fs.readFileSync(CONF_FILE,'utf8'));conf={...conf,...c}}catch(e){}
if(!conf.exportKey){conf.exportKey=crypto.randomBytes(16).toString('hex');try{fs.writeFileSync(CONF_FILE,JSON.stringify(conf,null,2))}catch(e){}}
module.exports={conf};
