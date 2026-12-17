// paths.js: folders and files used by the server. Everything else imports these.
const path=require('path');
const ROOT=path.join(__dirname,'..','..');            // the PrefUX_app folder
const BACKEND=path.join(__dirname,'..');              // the backend folder
module.exports={
  ROOT,
  BACKEND,
  FRONT:path.join(ROOT,'frontend'),
  INNER:path.join(ROOT,'inner-app'),
  LOG_DIR:path.join(BACKEND,'logs'),
  LOG_FILE:path.join(BACKEND,'logs','interaction_log.csv'),
  TLX_FILE:path.join(BACKEND,'logs','nasa_tlx.csv'),
  SUS_FILE:path.join(BACKEND,'logs','sus.csv'),
  FEEDBACK_FILE:path.join(BACKEND,'logs','feedback.csv'),
  COUNTS_FILE:path.join(BACKEND,'logs','task_counts.json'),
  CONF_FILE:path.join(ROOT,'config.json'),
};
