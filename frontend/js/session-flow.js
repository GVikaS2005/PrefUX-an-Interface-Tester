// session-flow.js: moving to the next task, the second interface, and the end of the session.
$('next').onclick=()=>{t0=0;
  if(s.t<N()-1){s.t++;s.ph='idle';render();return}
  log('Interface_End','Complete','Outer');
  showTlx(()=>showSus(()=>{
    ov('<h2>Interface complete</h2><p>Thank you. You have completed testing this interface.</p><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button id="cont" class="pr">Continue to next interface</button><button id="mid-rep">View progress</button></div>');
    $('cont').onclick=()=>{resetInnerData();s.b=1;s.t=0;s.ph='idle';closeOv();log('Interface_Start','Begin','Outer');render()};
    const mr=$('mid-rep');if(mr)mr.onclick=()=>{closeOv();showPage('report')};
  }));
};
$('end').onclick=()=>{t0=0;log('Interface_End','Complete','Outer');
  showTlx(()=>showSus(()=>{
    log('Session_End','Complete','Outer');
    ov('<h2>Test Session Complete!</h2><p>Thank you for evaluating both interfaces. Your interaction logs, cognitive workload, and usability responses have been recorded.</p><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button id="fin-rep" class="pr">View Results & Analysis</button><button id="fin-req">Submit Feedback</button><button id="again">New session</button></div>');
    $('again').onclick=setup;
    const fr=$('fin-rep');if(fr)fr.onclick=()=>{closeOv();showPage('report')};
    const fq=$('fin-req');if(fq)fq.onclick=()=>{closeOv();showPage('requests')};
  }))};
