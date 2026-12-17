// sus.js: 7-question System Usability Scale (SUS) presented as an interactive card deck with score-linked diagrams.
const SUS_ITEMS=[
  {k:'q1',tag:'Frequency',pos:true,txt:'I think that I would like to use this system frequently.'},
  {k:'q2',tag:'Complexity',pos:false,txt:'I found the system unnecessarily complex.'},
  {k:'q3',tag:'Ease of Use',pos:true,txt:'I thought the system was easy to use.'},
  {k:'q4',tag:'Support Needed',pos:false,txt:'I think that I would need technical support to use this system.'},
  {k:'q5',tag:'Integration',pos:true,txt:'I found the various functions in this system were well integrated.'},
  {k:'q6',tag:'Friction',pos:false,txt:'I found the system very cumbersome to use.'},
  {k:'q7',tag:'Confidence',pos:true,txt:'I felt very confident using the system.'}
];

const SUS_LABELS={
  1:'1 — Strongly disagree',
  2:'2 — Disagree',
  3:'3 — Neutral',
  4:'4 — Agree',
  5:'5 — Strongly agree'
};

// Returns an inline SVG diagram tailored to each SUS question and reactive to the selected score (1..5).
function susDiagram(idx,val){
  const v=val||0;
  const item=SUS_ITEMS[idx];
  // Usability favorability (0..4) for subtle color feedback: green when favorable, amber neutral, red unfavorable
  const fav=v?(item.pos?v-1:5-v):null;
  const col=fav===null?'#58a6ff':(fav>=3?'#3fb950':(fav===2?'#d29922':'#f85149'));
  const dim='#30363d';

  if(idx===0){
    // Q1 Frequency: 5 activity bars showing usage cadence
    const bars=[1,2,3,4,5].map(i=>{
      const h=10+i*7,x=12+i*18-12,y=48-h,fill=v>=i?col:dim;
      return `<rect x="${x}" y="${y}" width="12" height="${h}" rx="2" fill="${fill}"/>`;
    }).join('');
    return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true">${bars}</svg>`;
  }
  if(idx===1){
    // Q2 Complexity: clean path vs tangled detours
    const knots=v||1;
    const path=knots<=2
      ? `<path d="M10 28 L106 28" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : knots===3
      ? `<path d="M10 28 Q35 10 58 28 T106 28" stroke="${col}" stroke-width="2.5" fill="none"/>`
      : `<path d="M10 28 C25 6 35 50 52 28 C68 6 78 50 94 28 L106 28" stroke="${col}" stroke-width="2.5" fill="none"/>`;
    return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true"><circle cx="10" cy="28" r="4" fill="${col}"/><circle cx="106" cy="28" r="4" fill="${col}"/>${path}</svg>`;
  }
  if(idx===2){
    // Q3 Ease of Use: 4 ascending smooth steps lighting up with score
    const steps=[0,1,2,3,4].map(i=>{
      const on=v>=i+1;
      return `<rect x="${8+i*21}" y="${38-i*7}" width="17" height="10" rx="2" fill="${on?col:dim}"/>`;
    }).join('');
    return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true">${steps}</svg>`;
  }
  if(idx===3){
    // Q4 Support Needed: solo user vs support nodes
    const helpNodes=v<=2?0:(v===3?1:2);
    const links=(helpNodes>=1?`<line x1="58" y1="28" x2="22" y2="16" stroke="${col}" stroke-width="2" stroke-dasharray="3 2"/><circle cx="20" cy="15" r="6" fill="${col}"/>`:'')
      +(helpNodes>=2?`<line x1="58" y1="28" x2="94" y2="16" stroke="${col}" stroke-width="2" stroke-dasharray="3 2"/><circle cx="96" cy="15" r="6" fill="${col}"/>`:'');
    return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true">${links}<circle cx="58" cy="24" r="9" fill="${v?col:dim}"/><path d="M40 48 C40 38 76 38 76 48" stroke="${v?col:dim}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  }
  if(idx===4){
    // Q5 Integration: 4 modular blocks snapping together
    const gap=v?Math.max(1,(5-v)*4):8;
    const c=v?col:dim;
    const links=v>=3?`<line x1="40" y1="28" x2="76" y2="28" stroke="${c}" stroke-width="2"/><line x1="58" y1="14" x2="58" y2="42" stroke="${c}" stroke-width="2"/>`:'';
    return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true">${links}<rect x="${38-gap}" y="${10-gap/2}" width="18" height="16" rx="3" fill="${c}"/><rect x="${60+gap}" y="${10-gap/2}" width="18" height="16" rx="3" fill="${c}"/><rect x="${38-gap}" y="${30+gap/2}" width="18" height="16" rx="3" fill="${c}"/><rect x="${60+gap}" y="${30+gap/2}" width="18" height="16" rx="3" fill="${c}"/></svg>`;
  }
  if(idx===5){
    // Q6 Cumbersome / Friction: blocks adding weight on a beam
    const tilt=v?(v-1)*3:0;
    const blocks=[1,2,3,4,5].map(i=>v>=i?`<rect x="${66+((i-1)%3)*12}" y="${22-Math.floor((i-1)/3)*10}" width="10" height="8" rx="1" fill="${col}"/>`:'').join('');
    return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true"><polygon points="58,34 50,48 66,48" fill="${dim}"/><g transform="rotate(${tilt} 58 34)"><line x1="16" y1="34" x2="100" y2="34" stroke="${v?col:dim}" stroke-width="3" stroke-linecap="round"/>${blocks}</g></svg>`;
  }
  // Q7 Confidence: semicircular gauge filling with rating
  const pct=v?v/5:0;
  const dash=Math.round(pct*110);
  return `<svg width="116" height="56" viewBox="0 0 116 56" aria-hidden="true"><path d="M22 46 A36 36 0 0 1 94 46" stroke="${dim}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M22 46 A36 36 0 0 1 94 46" stroke="${col}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${dash} 120"/><text x="58" y="45" text-anchor="middle" fill="#e6edf3" font-size="13" font-weight="bold">${v?v+'/5':'—'}</text></svg>`;
}

function showSus(next){
  const u=ui(),done={};
  let cur=0;

  ov('<h2>System Usability Scale (SUS)</h2><p class="mu">Rate Interface '+u+' across 7 quick cards. Pick 1 to 5 on each card.</p><div class="sus-deck-wrap"><div id="sus-tabs" class="sus-tabs"></div><div class="sus-deck"><div id="sus-card" class="sus-card"></div></div><p id="sus-err" hidden style="color:#f85149;margin:0"></p><div class="sus-nav"><button id="sprev">← Previous</button><span id="sprog" class="mu" style="font-size:11px"></span><button id="snext" class="pr"></button></div></div>');

  function renderDeck(){
    const item=SUS_ITEMS[cur];
    const val=done[item.k]||0;
    const answered=Object.keys(done).length;

    // Render 7 card tabs
    $('sus-tabs').innerHTML=SUS_ITEMS.map((it,i)=>{
      const v=done[it.k];
      const cls='sus-tab'+(i===cur?' cur':'')+(v?' done':'');
      return `<button type="button" class="${cls}" data-i="${i}"><span>Q${i+1}</span><span class="sus-tab-val">${v?v+'/5':'•'}</span></button>`;
    }).join('');

    // Render active card
    const radios=[1,2,3,4,5].map(n=>
      `<label class="sus-opt${val===n?' sel':''}"><input type="radio" name="${item.k}" value="${n}"${val===n?' checked':''}><span class="sus-opt-num">${n}</span></label>`
    ).join('');

    $('sus-card').innerHTML=`
      <div class="sus-card-top">
        <span class="sus-chip">Card ${cur+1} of ${SUS_ITEMS.length}</span>
        <span class="mu">${item.tag}</span>
      </div>
      <p class="sus-txt">${item.txt}</p>
      <div class="sus-viz">
        ${susDiagram(cur,val)}
        <div class="sus-viz-meta">
          <span class="sus-viz-lbl">Selected rating</span>
          <span class="sus-viz-score">${val?SUS_LABELS[val]:'Choose 1 to 5 below'}</span>
        </div>
      </div>
      <div class="sus-scale">
        <div class="sus-radios">${radios}</div>
        <div class="sus-anchors"><span>Strongly disagree</span><span>Neutral</span><span>Strongly agree</span></div>
      </div>`;

    // Update nav buttons & progress
    $('sprev').disabled=cur===0;
    $('sprog').textContent=answered+' of '+SUS_ITEMS.length+' answered';
    const isLast=cur===SUS_ITEMS.length-1;
    $('snext').textContent=isLast?'Submit SUS':'Next Card →';
    $('snext').disabled=isLast?(answered<SUS_ITEMS.length):!val;

    // Bind tab clicks
    document.querySelectorAll('#sus-tabs .sus-tab').forEach(b=>{
      b.onclick=()=>{cur=+b.dataset.i;renderDeck()};
    });

    // Bind rating selections
    document.querySelectorAll('#sus-card input[type="radio"]').forEach(r=>{
      r.addEventListener('change',()=>{
        done[item.k]=+r.value;
        $('sus-err').hidden=true;
        renderDeck();
      });
    });
  }

  $('sprev').onclick=()=>{if(cur>0){cur--;renderDeck()}};

  $('snext').onclick=async()=>{
    if(cur<SUS_ITEMS.length-1){
      cur++;
      renderDeck();
      return;
    }
    $('snext').disabled=true;
    let r=null;
    try{
      r=await fetch('/sus',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:s.p,ag:s.ag,ui:u,responses:done})});
    }catch(e){}
    if(!r||(!r.ok&&r.status!==409)){
      $('sus-err').textContent='The answers could not be saved. Try again.';
      $('sus-err').hidden=false;
      $('snext').disabled=false;
      return;
    }
    next();
  };

  renderDeck();
}
