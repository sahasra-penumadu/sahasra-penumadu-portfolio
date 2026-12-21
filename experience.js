/* Passport to Possibility — interactive portfolio experience.
   No external libraries. CSS handles the 3D book; this script handles the
   interactions, projected 3D globe, page changes and journey progress. */
(() => {
  const $ = (selector) => document.querySelector(selector);
  const book = $('#book'), cover = $('#cover'), position = $('#bookPosition');
  const stage = $('#stage'), viewport = $('#stageViewport');
  const button = $('#openPassport'), reset = $('#resetPassport');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stamp = $('#verifiedStamp'), screen = $('#screenText'), screenSub = $('#screenSub');
  const progress = $('#checkinProgress'), status = $('#checkinStatus'), instruction = $('#checkinInstruction');
  const sceneHint = $('#sceneHint'), pageControls = $('#pageControls');
  const content = $('#passportContent'), sheet = $('#turnSheet'), hitLink = $('#passportHitLink');
  const originalProfile = content.innerHTML;
  const pages = [
    {name:'Profile', html: originalProfile},
    {name:'Education', html:'<h3>Two degrees.<br>One direction.</h3><p><b>University of Waterloo</b><br>Honours Computer Science</p><p><b>Wilfrid Laurier University</b><br>Honours Business Administration</p><p>2026–2031 (expected)</p><a class="passport-link" href="#journey">Explore my education</a>'},
    {name:'Projects', html:'<h3>Ideas in motion.</h3><ul><li>CourseSync — academic organizer in development</li><li>Automated High School Schedule Generator</li><li>Coca-Cola Laro Nights — BU111 live case</li></ul><a class="passport-link" href="#projects">Explore my projects</a>'},
    {name:'Experience', html:'<h3>People &amp; impact.</h3><p><b>Kumon</b> · Math &amp; English Tutor</p><p><b>Leaders of Corpus</b> · Senior Executive</p><p><b>DECA</b> · Business case competitions</p><p><b>Community</b> · Tutor &amp; camp leader</p><a class="passport-link" href="#experience-section">Explore my experience</a>'},
    {name:'Skills', html:'<h3>My toolkit.</h3><p><b>Technical</b><br>Java, Python, JavaScript, HTML/CSS, C++ &amp; Racket</p><p><b>Business</b><br>Market research, strategy &amp; budgeting</p><p><b>People</b><br>Communication, leadership &amp; collaboration</p><a class="passport-link" href="#skills-section">Explore my skills</a>'},
    {name:'Awards', html:'<h3>Collecting milestones.</h3><ul><li>President’s Gold Scholarship</li><li>Schulich Leader Scholarship Nominee</li><li>CSMC: top 25%</li><li>CLMC: top 25%, 2nd in school</li><li>Academic subject awards &amp; Honour Roll</li><li>Gold volunteer certificate</li></ul><a class="passport-link" href="#stamps">View all awards</a>'},
    {name:'Travel stamps', html:'<h3>Travel stamps.</h3><p>Explore each destination to collect its stamp.</p><div class="passport-stamp-collection"><span data-passport-stamp="journey">EDU<small>Journey</small></span><span data-passport-stamp="projects">PRJ<small>Projects</small></span><span data-passport-stamp="experience-section">EXP<small>Experience</small></span><span data-passport-stamp="skills-section">SKL<small>Skills</small></span><span data-passport-stamp="stamps">HON<small>Awards</small></span><span data-passport-stamp="contact">NXT<small>Next stop</small></span></div><a class="passport-link" href="#departures">Departure board</a>'}
  ];
  let phase = 'closed', page = 0, transitionTimer = null, pageTimer = null, turning = false;
  let scale = 1, drag = null, suppressClick = false;
  let hitAnimation = 0;
  // The visible text is rendered on the 3D page, but the real interactive
  // anchor is a sibling of the transformed stage. Browser-specific 3D
  // hit testing therefore cannot obscure it.
  function syncHitLink() {
    const visual=content.querySelector('a.passport-link');
    if(phase!=='verified'||!visual){hitLink.hidden=true;return;}
    const rect=visual.getBoundingClientRect(), scene=viewport.getBoundingClientRect();
    const padding=5;
    hitLink.style.left=(rect.left-scene.left-padding)+'px';
    hitLink.style.top=(rect.top-scene.top-padding)+'px';
    hitLink.style.width=(rect.width+padding*2)+'px';
    hitLink.style.height=(rect.height+padding*2)+'px';
    hitLink.hidden=false;
  }
  function trackHitLink() {
    cancelAnimationFrame(hitAnimation);
    const until=performance.now()+900;
    const frame=()=>{syncHitLink();if(performance.now()<until)hitAnimation=requestAnimationFrame(frame);};
    frame();
  }
  function resizeStage() {
    scale = Math.min(viewport.clientWidth / 760, viewport.clientHeight / 503);
    stage.style.setProperty('--stage-scale', scale);
    trackHitLink();
  }
  new ResizeObserver(resizeStage).observe(viewport); resizeStage();
  function announce(message) { $('#announcer').textContent = message; }
  function neutralTilt() {
    book.style.removeProperty('--tilt-x');
    book.style.removeProperty('--tilt-y');
  }
  function dragOffset(x = 0,y = 0) {
    position.style.setProperty('--drag-x', x + 'px');
    position.style.setProperty('--drag-y', y + 'px');
  }
  function updatePage() {
    content.innerHTML = pages[page].html;
    const visual=content.querySelector('a.passport-link');
    if(visual&&phase==='verified'){
      visual.setAttribute('aria-hidden','true');
      visual.tabIndex=-1;
      hitLink.textContent=visual.textContent;
      hitLink.setAttribute('href',visual.getAttribute('href'));
    }else{hitLink.removeAttribute('href');hitLink.textContent='';}
    trackHitLink();
    $('#pageLabel').textContent = pages[page].name;
    $('#pageNumber').textContent = String(page+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
    $('#prevPage').disabled = page === 0;
    $('#nextPage').disabled = page === pages.length - 1;
    stamp.classList.toggle('show', phase === 'verified' && page === 0);
    renderPassportStamps();
  }
  function setPhase(next) {
    phase = next;
    if(next==='verified')neutralTilt();
    cover.tabIndex=next==='closed'?0:-1;
    book.classList.toggle('open', next !== 'closed');
    position.classList.toggle('open', next !== 'closed');
    position.classList.toggle('scanning', next === 'scanning');
    stage.classList.toggle('scanning', next === 'scanning');
    stage.classList.toggle('scanned', next === 'verified');
    cover.setAttribute('aria-expanded', String(next !== 'closed'));
    cover.setAttribute('aria-label', next === 'closed' ? 'Open passport' : 'Close passport');
    pageControls.hidden = next !== 'verified';
    button.disabled = next === 'scanning';
    $('#scanner').setAttribute('aria-disabled',String(next!=='open'));
    $('#scanner').tabIndex=next==='open'?0:-1;
    const states = {
      closed:['Open my passport','READY','0%','Open the passport to begin your journey.','Move your mouse to explore · Tap the cover to open','READY','PLACE PASSPORT HERE','STANDBY'],
      open:['Scan my passport','AWAITING SCAN','33%','Your passport is ready. Scan it using the reader.','Drag the passport to the reader, or press Scan passport','READY','PLACE PASSPORT HERE','WAITING'],
      scanning:['Scanning…','PROCESSING','68%','Scanning the passport and checking in.','Hold tight — checking your passport','SCANNING','VERIFYING PORTFOLIO','PROCESSING'],
      verified:['Explore destinations','CLEARED','100%','Check-in complete. Flip through the pages or choose a destination.','Welcome aboard! Flip through the passport','VERIFIED','WELCOME ABOARD','CLEARED']
    };
    const st = states[next];
    button.textContent=st[0]; status.textContent=st[1]; progress.style.width=st[2]; instruction.textContent=st[3]; sceneHint.textContent=st[4]; screen.textContent=st[5]; screenSub.textContent=st[6]; $('#scannerDisplay').textContent=st[7];
    updatePage();
  }
  function openPassport() {
    if (phase !== 'closed') return;
    neutralTilt(); setPhase('open'); announce('Passport opened. Scan your passport to continue.');
  }
  function scanPassport() {
    if(phase !== 'open') return;
    position.classList.remove('dragging'); dragOffset(); neutralTilt();
    setPhase('scanning');
    transitionTimer = setTimeout(() => { setPhase('verified'); announce('Passport verified. You are cleared to explore the portfolio.'); }, reduced ? 400 : 2400);
  }
  function resetPassport() {
    clearTimeout(transitionTimer);clearTimeout(pageTimer);
    turning=false;drag=null;suppressClick=false;position.classList.remove('dragging');sheet.classList.remove('flip');dragOffset();neutralTilt();page=0;setPhase('closed');
    announce('Passport reset.');
  }
  button.addEventListener('click', () => {
    if(phase==='closed') openPassport();
    else if(phase==='open') scanPassport();
    else if(phase==='verified') $('#departures').scrollIntoView({behavior:reduced?'auto':'smooth'});
  });
  cover.addEventListener('click', e => {
    if(suppressClick){e.preventDefault();suppressClick=false;return;}
    if(phase==='closed') openPassport(); else if(phase !== 'scanning') resetPassport();
  });
  cover.addEventListener('keydown', e => {
    if(e.key==='Enter'||e.key===' '){e.preventDefault();cover.click();}
  });
  reset.addEventListener('click',resetPassport);
  $('#scanner').addEventListener('click',scanPassport);
  $('#scanner').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();scanPassport();}});
  $('#scanner').style.cursor='pointer';
  // Move the book and page on a real 3D plane based on cursor position.
  viewport.addEventListener('pointermove', e => {
    if(reduced||drag||phase==='scanning'||phase==='verified'||e.pointerType==='touch') return;
    const r=viewport.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    book.style.setProperty('--tilt-x',(-y*(phase==='closed'?21:10))+'deg');
    book.style.setProperty('--tilt-y',(x*(phase==='closed'?36:17)+(phase==='closed'?-12:0))+'deg');
  });
  viewport.addEventListener('pointerleave', () => { if(!drag) neutralTilt(); });
  // Dragging works for mouse and touch. The regular scan button is a
  // keyboard accessible fallback for visitors who do not want to drag.
  position.addEventListener('pointerdown', e => {
    if(phase!=='open'||e.target.closest('a,button')||e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false,origin:e.target};
  });
  position.addEventListener('pointermove', e => {
    if(!drag||e.pointerId!==drag.id) return;
    drag.dx=(e.clientX-drag.x)/scale;drag.dy=(e.clientY-drag.y)/scale;
    if(!drag.moved&&Math.hypot(drag.dx,drag.dy)>12){
      drag.moved=true;position.classList.add('dragging');position.setPointerCapture(e.pointerId);neutralTilt();
    }
    if(drag.moved){dragOffset(drag.dx,drag.dy);e.preventDefault();}
  });
  function finishDrag(e){
    if(!drag||e.pointerId!==drag.id)return;
    const moved=drag.moved, dx=drag.dx;
    if(position.hasPointerCapture(e.pointerId))position.releasePointerCapture(e.pointerId);
    drag=null;position.classList.remove('dragging');
    if(moved){suppressClick=true;setTimeout(()=>suppressClick=false,100);}
    if(moved&&dx>85&&e.type!=='pointercancel')scanPassport();
    else dragOffset();
  }
  position.addEventListener('pointerup',finishDrag);position.addEventListener('pointercancel',finishDrag);
  function flipPage(next) {
    if(phase!=='verified'||turning||next<0||next>=pages.length)return;
    turning=true;sheet.classList.remove('flip');void sheet.offsetWidth;sheet.classList.add('flip');
    pageTimer=setTimeout(()=>{page=next;updatePage();announce('Passport page '+(page+1)+': '+pages[page].name);},reduced?0:260);
    setTimeout(()=>{turning=false;sheet.classList.remove('flip');},reduced?30:560);
  }
  $('#prevPage').addEventListener('click',()=>flipPage(page-1));
  $('#nextPage').addEventListener('click',()=>flipPage(page+1));
  pageControls.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();flipPage(page+1)}if(e.key==='ArrowLeft'){e.preventDefault();flipPage(page-1)}});
  // Destination progress is stored only in the visitor's own browser.
  const ids=['journey','projects','experience-section','skills-section','stamps','contact'];
  let visits=new Set();
  try{visits=new Set(JSON.parse(localStorage.getItem('sahasra-portfolio-stamps')||'[]').filter(id=>ids.includes(id)));}catch{}
  function renderPassportStamps() {
    document.querySelectorAll('[data-passport-stamp]').forEach(el=>el.classList.toggle('collected',visits.has(el.dataset.passportStamp)));
  }
  function renderVisits() {
    document.querySelectorAll('[data-dest]').forEach(link=>{
      const visited=visits.has(link.dataset.dest);
      link.classList.toggle('visited',visited);
      link.querySelector('.departure-status').textContent=visited?'✓ VISITED':'BOARDING';
    });
    $('#stampCount').textContent=visits.size;
    renderPassportStamps();
    try{localStorage.setItem('sahasra-portfolio-stamps',JSON.stringify([...visits]));}catch{}
  }
  function visit(id){if(ids.includes(id)&&!visits.has(id)){visits.add(id);renderVisits();}}
  // Native link with a deterministic jump (no competing smooth scroll or
  // focus-induced movement). Keep history and the collected stamp in sync.
  function navigatePassport(id) {
    const destination=document.getElementById(id);
    if(!destination)return;
    visit(id);
    try{history.pushState(null,'','#'+id);}catch{location.hash=id;}
    destination.setAttribute('tabindex','-1');
    destination.focus({preventScroll:true});
    destination.scrollIntoView({behavior:'instant',block:'start'});
    announce('Navigated to '+(destination.querySelector('h2')?.textContent||id));
  }
  hitLink.addEventListener('click',e=>{
    e.preventDefault();e.stopPropagation();
    navigatePassport(hitLink.getAttribute('href').slice(1));
  });
  // Geometry-based fallback even if a browser delivers the click to a
  // decorative 3D layer rather than to the overlaid native anchor.
  viewport.addEventListener('click',e=>{
    if(phase!=='verified'||hitLink.hidden||e.target===hitLink)return;
    const visual=content.querySelector('a.passport-link');
    if(!visual)return;
    const r=visual.getBoundingClientRect();
    if(e.target.closest('a.passport-link')||
       (e.clientX>=r.left-5&&e.clientX<=r.right+5&&e.clientY>=r.top-5&&e.clientY<=r.bottom+5)){
      e.preventDefault();e.stopPropagation();navigatePassport(visual.hash.slice(1));
    }
  },true);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a)visit(a.getAttribute('href').slice(1));
  });
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting)visit(entry.target.id);});
  },{threshold:.35});
  ids.forEach(id=>observer.observe(document.getElementById(id)));
  $('#clearVisits').addEventListener('click',()=>{visits.clear();renderVisits();announce('Destination stamps cleared.');});
  renderVisits();
  // Pointer-responsive project illustrations.
  document.querySelectorAll('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{
      if(reduced||e.pointerType==='touch')return;
      const r=el.getBoundingClientRect();
      el.style.setProperty('--card-x',((.5-(e.clientY-r.top)/r.height)*22)+'deg');
      el.style.setProperty('--card-y',(((e.clientX-r.left)/r.width-.5)*28)+'deg');
      el.style.setProperty('--card-z','0deg');
    });
    el.addEventListener('pointerleave',()=>['--card-x','--card-y','--card-z'].forEach(p=>el.style.removeProperty(p)));
  });
  setPhase('closed');
  // Wire globe: spherical coordinates become three-dimensional points and
  // are rotated about two axes, then projected to a two-dimensional canvas.
  // Back-facing segments are drawn faintly so the globe has visible depth.
  const canvas=$('#flightGlobe'), ctx=canvas.getContext('2d');
  if(!ctx)return;
  const W=760,H=503,R=150,cx=438,cy=206;
  const stars=Array.from({length:58},(_,i)=>({x:((i*197+31)%743)+8,y:((i*83+19)%323)+7,r:i%13===0?1.7:.65,a:.25+(i%7)/10}));
  const sphere=(lat,lon)=>[Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
  const line=(a,b,segments,latFixed)=>Array.from({length:segments+1},(_,i)=>latFixed?sphere(a,b+i*Math.PI*2/segments):sphere(-Math.PI/2+i*Math.PI/segments,b));
  const lines=[];
  for(let a=-60;a<=60;a+=20)lines.push(line(a*Math.PI/180,0,70,true));
  for(let b=0;b<360;b+=22.5)lines.push(line(0,b*Math.PI/180,45,false));
  function project(point,angle){
    let [x,y,z]=point;
    let xx=x*Math.cos(angle)-z*Math.sin(angle),zz=x*Math.sin(angle)+z*Math.cos(angle);
    const yy=y*Math.cos(.31)-zz*Math.sin(.31);zz=y*Math.sin(.31)+zz*Math.cos(.31);
    const size=R*(3.8/(3.8-zz));return{x:cx+xx*size,y:cy-yy*size,z:zz};
  }
  let angle=.6,last=0,anim;
  function render(t){
    if(!reduced&&last)angle+=Math.min(t-last,45)*.00011;
    last=t;ctx.clearRect(0,0,W,H);
    for(const st of stars){ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,Math.PI*2);ctx.fillStyle='rgba(227,212,255,'+st.a*.65+')';ctx.fill();}
    const grad=ctx.createRadialGradient(cx-36,cy-50,0,cx,cy,R*1.12);grad.addColorStop(0,'rgba(164,124,249,.17)');grad.addColorStop(1,'rgba(102,71,178,.025)');
    ctx.beginPath();ctx.arc(cx,cy,R*1.105,0,2*Math.PI);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle='rgba(177,145,238,.25)';ctx.stroke();
    for(const line of lines){
      for(let i=1;i<line.length;i++){const a=project(line[i-1],angle),b=project(line[i],angle);
        ctx.strokeStyle=a.z+b.z>0?'rgba(177,155,235,.24)':'rgba(177,155,235,.075)';
        ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
    }
    // Conceptual route marker, not geographic navigation.
    const pts=[sphere(.75,.2),sphere(.29,1.25),sphere(.6,2.2)];
    const projected=pts.map(p=>project(p,angle));
    projected.forEach(p=>{if(p.z>-.15){ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle='#fae79c';ctx.fill();ctx.beginPath();ctx.arc(p.x,p.y,7,0,Math.PI*2);ctx.strokeStyle='#f9d38766';ctx.stroke();}});
    if(!reduced)anim=requestAnimationFrame(render);
  }
  render(0);
  document.addEventListener('visibilitychange',()=>{if(reduced)return;if(document.hidden){cancelAnimationFrame(anim);last=0;}else{anim=requestAnimationFrame(render);}});
})();
