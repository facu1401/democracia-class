
// ══════════════════════════════════════
//  STATE
// ══════════════════════════════════════
const S = {
  stars: 0,
  done: { l1:false, l2:false, l3:false, l4:false, l5:false },
  qIdx: 0,
  qScore: 0,
  qSel: null,
  wsFound: [],
  wsStart: null,
  matchDone: 0,
  dragTerm: null,
  mobileSel: null,
};
 
// ══════════════════════════════════════
//  NAV
// ══════════════════════════════════════
function go(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  document.getElementById('tab-' + id)?.classList.add('active');
  window.scrollTo(0, 0);
}
 
function togAcc(head) {
  const wrap = head.parentElement;
  const open = wrap.classList.contains('open');
  document.querySelectorAll('.acc-wrap.open').forEach(w => w.classList.remove('open'));
  if (!open) wrap.classList.add('open');
}
 
// ══════════════════════════════════════
//  STARS & PROGRESS
// ══════════════════════════════════════
function addStars(n) {
  S.stars += n;
  document.getElementById('g-stars').textContent = S.stars;
  document.getElementById('g-bar').style.width = Math.min(100, Math.round(S.stars / 80 * 100)) + '%';
}
 
function doneLesson(n) {
  const key = 'l' + n;
  const next = { 1:'l2', 2:'l3', 3:'l4', 4:'l5', 5:'quiz' };
  if (!S.done[key]) {
    S.done[key] = true;
    addStars(10);
    document.getElementById('db-l' + n).style.display = 'block';
    const ms = document.getElementById('ms-l' + n);
    if (ms) { ms.textContent = '✅ Fet!'; ms.classList.add('done'); }
    document.getElementById('tab-l' + n).innerHTML += ' <span class="t-done">✓</span>';
  }
  setTimeout(() => go(next[n]), 500);
}
 
// ══════════════════════════════════════
//  QUIZ QUESTIONS
// ══════════════════════════════════════
const Qs = [
  { type:'mc', text:'Quants poders independents hi ha en una democràcia?', opts:['Dos poders','Tres poders','Quatre poders','Un sol poder'], ok:1, fb:'✅ Correcte! Poder legislatiu + executiu + judicial = tres poders independents.', fko:'❌ Incorrecte. Són TRES poders: legislatiu, executiu i judicial.' },
  { type:'tf', text:'El rei d\'Espanya governa el país i pren totes les decisions polítiques.', ok:false, fb:'✅ Correcte! El rei REPRESENTA l\'Estat però no governa. Espanya és una Monarquia Parlamentària.', fko:'❌ Incorrecte. El rei representa però no governa. El poder l\'exerceix el Govern elegit.' },
  { type:'mc', text:'Quantes comunitats autònomes té Espanya?', opts:['15','19','17','20'], ok:2, fb:'✅ Exacte! 17 comunitats autònomes + Ceuta + Melilla (2 ciutats autònomes).', fko:'❌ Incorrecte. Espanya té 17 CC.AA. i 2 ciutats autònomes: Ceuta i Melilla.' },
  { type:'fill', text:'La llei fonamental de Catalunya, per sota de la Constitució, s\'anomena...', oks:['estatut','estatut d\'autonomia',"estatut d'autonomia","estatut d'autonomia de catalunya"], disp:"Estatut d'Autonomia", fb:"✅ Molt bé! L'Estatut d'Autonomia és la norma bàsica de Catalunya (LO 6/2006).", fko:"❌ Incorrecte. S'anomena ESTATUT D'AUTONOMIA (vigent des del 2006)." },
  { type:'mc', text:'Quin organisme s\'encarrega de fer complir les lleis i de governar Espanya?', opts:['El Tribunal Suprem','El Senat','El Govern (poder executiu)','Les Corts Generals'], ok:2, fb:'✅ Correcte! El Govern exerceix el poder executiu des del Palau de la Moncloa.', fko:'❌ Incorrecte. El GOVERN (poder executiu) fa complir les lleis. El Parlament les fa.' },
  { type:'tf', text:'La Constitució espanyola es va aprovar l\'any 1978 per referèndum popular.', ok:true, fb:'✅ Perfecte! El 6 de desembre de 1978, els espanyols van votar "Sí" a la Constitució.', fko:'❌ Incorrecte. La Constitució SÍ es va aprovar el 6 de desembre de 1978 per referèndum.' },
  { type:'mc', text:'Com s\'anomena el parlament propi de Catalunya?', opts:['Les Corts Catalanes','El Parlament de Catalunya','La Generalitat de Catalunya','El Consell Executiu'], ok:1, fb:'✅ Correcte! El Parlament de Catalunya té 135 diputats i seu al Parc de la Ciutadella.', fko:'❌ Incorrecte. S\'anomena PARLAMENT DE CATALUNYA. La Generalitat és el conjunt d\'institucions.' },
  { type:'mc', text:'Quantes províncies té Catalunya?', opts:['3','5','4','6'], ok:2, fb:'✅ Encertat! Les quatre províncies catalanes: Barcelona, Girona, Lleida i Tarragona.', fko:'❌ Incorrecte. Catalunya té 4 províncies: Barcelona, Girona, Lleida i Tarragona.' },
  { type:'tf', text:'La divisió territorial més petita d\'Espanya és la província.', ok:false, fb:'✅ Correcte! La més petita és el MUNICIPI (hi ha +8.000). Les províncies agrupen municipis.', fko:'❌ Incorrecte. La divisió més petita és el MUNICIPI, no la província.' },
  { type:'mc', text:'Quan va entrar Espanya a la Unió Europea?', opts:['1 de gener de 1978','1 de gener de 1986','1 de gener de 2002','1 de gener de 1992'], ok:1, fb:'✅ Exacte! Espanya va ingressar a la Comunitat Europea (avui UE) l\'1 de gener de 1986.', fko:'❌ Incorrecte. Espanya va entrar a la UE l\'1 de GENER de 1986.' },
];
 
function startMode(mode) {
  document.getElementById('quiz-intro').style.display = 'none';
  ['test-game','sopa-game','match-game','test-results'].forEach(id => document.getElementById(id).style.display = 'none');
  if (mode === 'test') { S.qIdx=0; S.qScore=0; S.qSel=null; document.getElementById('test-game').style.display='block'; buildDots(); renderQ(); }
  else if (mode === 'sopa') { document.getElementById('sopa-game').style.display='block'; initSopa(); }
  else if (mode === 'match') { document.getElementById('match-game').style.display='block'; initMatch(); }
}
 
function backToIntro() {
  ['test-game','sopa-game','match-game','test-results'].forEach(id => document.getElementById(id).style.display = 'none');
  document.getElementById('quiz-intro').style.display = 'block';
}
 
function buildDots() {
  const c = document.getElementById('q-dots');
  c.innerHTML = '';
  Qs.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'q-dot' + (i===0?' active':'');
    d.id = 'qd-' + i;
    d.textContent = i+1;
    c.appendChild(d);
    if (i < Qs.length-1) {
      const l = document.createElement('div');
      l.className = 'q-line';
      l.id = 'ql-' + i;
      c.appendChild(l);
    }
  });
}
 
function renderQ() {
  const q = Qs[S.qIdx];
  const fb = document.getElementById('q-feedback');
  fb.style.display = 'none'; fb.className = 'feedback';
  document.getElementById('btn-check').style.display = 'inline-block';
  document.getElementById('btn-nxt').style.display = 'none';
  S.qSel = null;
 
  let h = `<div class="q-type">${q.type==='mc'?'🔘 Opció múltiple':q.type==='tf'?'✅ Veritat / Fals':'✏️ Completa'}</div>`;
  h += `<div class="q-text">${q.text}</div>`;
 
  if (q.type==='mc') {
    h += '<div class="opts-grid">';
    ['A','B','C','D'].forEach((l,i) => h += `<button class="opt-btn" id="opt-${i}" onclick="selOpt(${i})"><span class="opt-letter">${l}</span>${q.opts[i]}</button>`);
    h += '</div>';
  } else if (q.type==='tf') {
    h += `<div class="tf-pair"><button class="tf-btn t-btn" id="tf-t" onclick="selTF(true)">✅ Veritat</button><button class="tf-btn f-btn" id="tf-f" onclick="selTF(false)">❌ Fals</button></div>`;
  } else {
    h += `<div class="fill-wrap"><div class="fill-sentence">Escriu la resposta:</div><input class="fill-input" id="fill-i" type="text" placeholder="La teva resposta..." onkeydown="if(event.key==='Enter')checkQ()"></div>`;
  }
 
  document.getElementById('q-area').innerHTML = h;
}
 
function selOpt(i) { document.querySelectorAll('.opt-btn').forEach(b=>b.classList.remove('selected')); document.getElementById('opt-'+i).style.borderColor='var(--blau-clar)'; S.qSel=i; }
function selTF(v) { S.qSel=v; }
 
function checkQ() {
  const q = Qs[S.qIdx];
  let ok = false;
  const fb = document.getElementById('q-feedback');
 
  if (q.type==='mc') {
    if (S.qSel===null) { toast('Selecciona una opció!'); return; }
    ok = S.qSel === q.ok;
    document.querySelectorAll('.opt-btn').forEach((b,i) => {
      b.disabled=true;
      if (i===q.ok) b.classList.add('correct-opt');
      else if (i===S.qSel && !ok) b.classList.add('wrong-opt');
    });
  } else if (q.type==='tf') {
    if (S.qSel===null) { toast('Selecciona Veritat o Fals!'); return; }
    ok = S.qSel === q.ok;
    document.getElementById('tf-t').disabled = document.getElementById('tf-f').disabled = true;
    if (q.ok===true) document.getElementById('tf-t').classList.add('ok-tf');
    else document.getElementById('tf-f').classList.add('ok-tf');
    if (!ok) { if (S.qSel===true) document.getElementById('tf-t').classList.add('ko-tf'); else document.getElementById('tf-f').classList.add('ko-tf'); }
  } else {
    const v = document.getElementById('fill-i').value.trim().toLowerCase();
    if (!v) { toast('Escriu la teva resposta!'); return; }
    ok = q.oks.includes(v);
    document.getElementById('fill-i').disabled=true;
    document.getElementById('fill-i').classList.add(ok?'ok-fill':'ko-fill');
  }
 
  if (ok) S.qScore++;
  document.getElementById('qd-'+S.qIdx).classList.remove('active');
  document.getElementById('qd-'+S.qIdx).classList.add(ok?'done':'wrong-dot');
  document.getElementById('qd-'+S.qIdx).textContent = ok?'✓':'✗';
  if (S.qIdx < Qs.length-1) document.getElementById('ql-'+S.qIdx).classList.add('done');
  if (S.qIdx < Qs.length-1) document.getElementById('qd-'+(S.qIdx+1)).classList.add('active');
 
  fb.className = 'feedback ' + (ok?'fb-ok':'fb-ko');
  fb.innerHTML = `<span>${ok?'🎉':'😔'}</span><span>${ok?q.fb:q.fko}</span>`;
  fb.style.display = 'flex';
  document.getElementById('btn-check').style.display = 'none';
  document.getElementById('btn-nxt').style.display = 'inline-block';
  document.getElementById('btn-nxt').textContent = S.qIdx < Qs.length-1 ? 'Següent ➡️' : '🏆 Resultats';
}
 
function nextQ() {
  S.qIdx++;
  if (S.qIdx >= Qs.length) showResults();
  else renderQ();
}
 
function showResults() {
  document.getElementById('test-game').style.display='none';
  document.getElementById('test-results').style.display='block';
  const pct = Math.round(S.qScore/Qs.length*100);
  addStars(Math.round(S.qScore*2));
  document.getElementById('r-num').textContent=S.qScore;
  document.getElementById('r-tot').textContent=Qs.length;
  setTimeout(()=>document.getElementById('r-bar').style.width=pct+'%',100);
  let trophy,title,stars;
  if(pct>=90){trophy='🏆';title='Increïble! Ets un Geni Cívic!';stars='⭐⭐⭐';confetti();}
  else if(pct>=70){trophy='🥇';title='Molt Bé! Excel·lent!';stars='⭐⭐';}
  else if(pct>=50){trophy='🥈';title='Bé! Segueix Practicant!';stars='⭐';}
  else{trophy='📚';title='Repassa les Lliçons!';stars='💪';}
  document.getElementById('r-trophy').textContent=trophy;
  document.getElementById('r-title').textContent=title;
  document.getElementById('r-stars').textContent=stars;
}
 
// ══════════════════════════════════════
//  WORD SEARCH
// ══════════════════════════════════════
const WS_WORDS = ['DEMOCRACIA','PARLAMENT','ESTATUT','GENERALITAT','SENAT','ALCALDE','LLEI','EUROPA','PROVINCIA','MUNICIPI'];
const WS_SIZE = 13;
 
function initSopa() {
  S.wsFound=[]; S.wsStart=null;
  document.getElementById('ws-done').style.display='none';
  const grid = Array.from({length:WS_SIZE},()=>Array(WS_SIZE).fill(''));
  window._wsPlacements=[];
  WS_WORDS.forEach(w=>{
    let placed=false,tries=0;
    while(!placed&&tries<300){
      tries++;
      const dirs=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
      const d=dirs[Math.floor(Math.random()*dirs.length)];
      const r=Math.floor(Math.random()*WS_SIZE);
      const c=Math.floor(Math.random()*WS_SIZE);
      if(canPl(grid,w,r,c,d)){placeW(grid,w,r,c,d);window._wsPlacements.push({w,cells:getCells(w,r,c,d)});placed=true;}
    }
  });
  const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let r=0;r<WS_SIZE;r++) for(let c=0;c<WS_SIZE;c++) if(!grid[r][c]) grid[r][c]=ALPHA[Math.floor(Math.random()*ALPHA.length)];
  window._wsGrid=grid;
 
  const gEl=document.getElementById('ws-grid');
  gEl.innerHTML='';
  for(let r=0;r<WS_SIZE;r++){
    const row=document.createElement('div'); row.className='ws-row';
    for(let c=0;c<WS_SIZE;c++){
      const cell=document.createElement('div'); cell.className='ws-cell';
      cell.textContent=grid[r][c]; cell.dataset.r=r; cell.dataset.c=c;
      cell.onclick=()=>wsClick(r,c,cell);
      row.appendChild(cell);
    }
    gEl.appendChild(row);
  }
 
  const chips=document.getElementById('ws-chips');
  chips.innerHTML='';
  WS_WORDS.forEach(w=>{
    const ch=document.createElement('div'); ch.className='wchip'; ch.id='wch-'+w; ch.textContent=w; chips.appendChild(ch);
  });
}
 
function canPl(grid,word,r,c,d){
  for(let i=0;i<word.length;i++){
    const nr=r+d[0]*i,nc=c+d[1]*i;
    if(nr<0||nr>=WS_SIZE||nc<0||nc>=WS_SIZE) return false;
    if(grid[nr][nc]&&grid[nr][nc]!==word[i]) return false;
  }
  return true;
}
 
function placeW(grid,word,r,c,d){ for(let i=0;i<word.length;i++) grid[r+d[0]*i][c+d[1]*i]=word[i]; }
function getCells(word,r,c,d){ return Array.from({length:word.length},(_,i)=>[r+d[0]*i,c+d[1]*i]); }
 
function wsClick(r,c,cell){
  if(cell.classList.contains('found')) return;
  if(!S.wsStart){
    S.wsStart={r,c};
    document.querySelectorAll('.ws-cell.sel').forEach(el=>el.classList.remove('sel'));
    cell.classList.add('sel');
  } else {
    document.querySelectorAll('.ws-cell.sel').forEach(el=>el.classList.remove('sel'));
    const sr=S.wsStart.r,sc=S.wsStart.c;
    const dr=Math.sign(r-sr),dc=Math.sign(c-sc);
    const cells=[];
    let cr=sr,cc=sc;
    while(true){
      cells.push([cr,cc]);
      const el=document.querySelector(`.ws-cell[data-r="${cr}"][data-c="${cc}"]`);
      if(el&&!el.classList.contains('found')) el.classList.add('sel');
      if(cr===r&&cc===c) break;
      cr+=dr; cc+=dc;
      if(cr<0||cr>=WS_SIZE||cc<0||cc>=WS_SIZE) break;
    }
    const str=cells.map(([rr,cc2])=>window._wsGrid[rr][cc2]).join('');
    const rev=[...str].reverse().join('');
    let found=null;
    window._wsPlacements.forEach(p=>{
      const ps=p.cells.map(([rr,cc2])=>window._wsGrid[rr][cc2]).join('');
      if((str===ps||rev===ps)&&!S.wsFound.includes(p.w)) found=p;
    });
    if(found){
      found.cells.forEach(([rr,cc2])=>{
        const el=document.querySelector(`.ws-cell[data-r="${rr}"][data-c="${cc2}"]`);
        if(el){el.classList.remove('sel');el.classList.add('found');}
      });
      S.wsFound.push(found.w);
      const ch=document.getElementById('wch-'+found.w);
      if(ch) ch.classList.add('found-chip');
      if(S.wsFound.length===WS_WORDS.length){ setTimeout(()=>{document.getElementById('ws-done').style.display='block';addStars(15);confetti();},300); }
    } else {
      setTimeout(()=>document.querySelectorAll('.ws-cell.sel').forEach(el=>el.classList.remove('sel')),500);
    }
    S.wsStart=null;
  }
}
 
// ══════════════════════════════════════
//  MATCHING
// ══════════════════════════════════════
const PAIRS=[
  {term:'🗳️ Democràcia',def:'Govern del poble on els ciutadans elegeixen representants en eleccions lliures'},
  {term:'📜 Constitució',def:'La llei fonamental d\'Espanya, aprovada per referèndum el 6 de desembre de 1978'},
  {term:'🏘️ Municipi',def:'La divisió territorial més petita, governada per l\'ajuntament (alcalde + regidors)'},
  {term:'🌟 Generalitat',def:'Sistema institucional que organitza l\'autogovern de Catalunya'},
  {term:'🇪🇺 Unió Europea',def:'Comunitat de 27 països europeus que cooperen en àmbits polítics i econòmics'},
  {term:'⚖️ Poder Judicial',def:'Poder encarregat d\'administrar justícia a través dels tribunals de forma independent'},
];
 
let _matchDone=0,_dragTerm=null,_mobilePick=null;
 
function initMatch(){
  _matchDone=0; _dragTerm=null; _mobilePick=null;
  document.getElementById('match-done').style.display='none';
  const shuffled=[...PAIRS].sort(()=>Math.random()-0.5);
  const terms=[...PAIRS].sort(()=>Math.random()-0.5);
  const area=document.getElementById('match-area');
  area.innerHTML=`
    <div class="match-col">
      <h4>📌 Conceptes</h4>
      ${terms.map((p,i)=>`<div class="match-item" id="mt-${i}" draggable="true"
        style="background:linear-gradient(135deg,#DBEAFE,#BFDBFE);color:#1E40AF;border-color:#93C5FD"
        ondragstart="dragSt(event,'${p.term.replace(/'/g,"&#39;")}',${i})"
        onclick="mPick(this,'${p.term.replace(/'/g,"&#39;")}',${i})">${p.term}</div>`).join('')}
    </div>
    <div class="match-col">
      <h4>📖 Definicions</h4>
      ${shuffled.map((p,i)=>`<div class="match-drop" id="md-${i}" data-ans="${p.term.replace(/"/g,'&quot;').replace(/'/g,"&#39;")}"
        ondragover="event.preventDefault();this.classList.add('over')"
        ondragleave="this.classList.remove('over')"
        ondrop="dropOn(event,this)"
        onclick="mDrop(this)">${p.def}</div>`).join('')}
    </div>`;
}
 
function dragSt(e,term,idx){ _dragTerm={term,idx}; e.dataTransfer.effectAllowed='move'; }
 
function mPick(el,term,idx){
  if(_mobilePick){
    _mobilePick.style.outline='';
    if(_mobilePick===el){_mobilePick=null;return;}
    _mobilePick=null;
  }
  _mobilePick=el; el.style.outline='3px solid var(--taronja)';
  _dragTerm={term,idx};
}
 
function dropOn(e,drop){ e.preventDefault(); drop.classList.remove('over'); doMatch(drop,_dragTerm?.term); _dragTerm=null; }
function mDrop(drop){ if(_dragTerm) doMatch(drop,_dragTerm.term); if(_mobilePick){_mobilePick.style.outline='';_mobilePick=null;_dragTerm=null;} }
 
function doMatch(drop,term){
  if(!term||drop.classList.contains('ok-drop')) return;
  const ans=drop.getAttribute('data-ans').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  const ok=ans===term;
  drop.classList.remove('over','ko-drop');
  if(ok){
    drop.classList.add('ok-drop');
    drop.innerHTML=`<strong>${term}</strong><br><small>${drop.textContent}</small>`;
    _matchDone++;
    if(_matchDone===PAIRS.length){setTimeout(()=>{document.getElementById('match-done').style.display='block';addStars(15);confetti();},200);}
  } else {
    drop.classList.add('ko-drop');
    setTimeout(()=>drop.classList.remove('ko-drop'),600);
  }
}
 
// ══════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════
function toast(msg){
  const t=document.createElement('div'); t.className='toast'; t.textContent=msg;
  document.body.appendChild(t); setTimeout(()=>t.remove(),2200);
}
 
function confetti(){
  const cols=['#FCDD09','#DA121A','#27AE60','#0B2545','#E67E22','#9B59B6'];
  for(let i=0;i<70;i++){
    setTimeout(()=>{
      const p=document.createElement('div'); p.className='conf-piece';
      p.style.cssText=`left:${Math.random()*100}vw;background:${cols[Math.floor(Math.random()*cols.length)]};animation-duration:${1.5+Math.random()*2}s;animation-delay:${Math.random()*0.4}s;width:${8+Math.random()*10}px;height:${8+Math.random()*10}px;border-radius:${Math.random()>.5?'50%':'3px'}`;
      document.body.appendChild(p); setTimeout(()=>p.remove(),3500);
    },i*25);
  }
}