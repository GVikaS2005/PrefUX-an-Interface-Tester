// inner-frame.js: loads the application under test (the inner app) into the frame.
// Loaded after core.js.
// Inner UI slot: set window.renderInner(ui, element) to render Interface A or B (the application under test).
function inner(){const f=$('frame'),fr=document.createElement('iframe');f.dataset.ui=ui();fr.title='Application under test';fr.style.cssText='width:100%;height:100%;border:0';fr.onload=()=>hook(fr);fr.src='/inner/index.html?ui='+ui()+'&participant='+encodeURIComponent(s.p)+'&task='+(s.t+1);f.replaceChildren(fr)}
