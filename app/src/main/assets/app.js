(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const HC=window.HC||null;
const nat=(fn,...a)=>{try{if(HC&&HC[fn])return HC[fn](...a)}catch(e){}};
const pad2=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const VERSION='1.0.0';

/* ---------- settings ---------- */
const ACC=[['#8b5cf6','#ec4899'],['#22d3ee','#6366f1'],['#34d399','#06b6d4'],['#fb923c','#f43f5e'],['#facc15','#fb7185'],['#60a5fa','#a78bfa']];
const THEMES=[['obsidian','Obsidian','#171229'],['amoled','AMOLED','#000000'],['ocean','Ocean','#0a2a40'],['plum','Plum','#36123f'],['paper','Paper','#f3f1fa']];
const inIN=(navigator.language||'').toUpperCase().endsWith('IN');
const DEF={theme:'obsidian',acc:0,mode:'basic',ang:'deg',prec:12,group:inIN?'indian':'intl',cur:inIN?'₹':'$',haptic:true,sound:false,awake:false,words:true,saveHist:true};
let S=Object.assign({},DEF,ls.get('calx_set',{}));
const saveS=()=>ls.set('calx_set',S);
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)).join(',');
function applyTheme(){
  const r=document.documentElement;r.dataset.theme=S.theme;
  const a=ACC[S.acc]||ACC[0];
  r.style.setProperty('--a1',a[0]);r.style.setProperty('--a2',a[1]);r.style.setProperty('--a1rgb',rgb(a[0]));
  const bg=getComputedStyle(r).getPropertyValue('--bg').trim()||'#0b0b14';
  nat('setBars',bg,S.theme==='paper');nat('keepAwake',!!S.awake);
}
const fmt=v=>E.fmt(v,{prec:S.prec,group:S.group});
const money=(v,d)=>{
  if(!isFinite(v))return '—';
  const s=E.group(Math.abs(v).toFixed(d==null?2:d),S.group==='none'?'none':S.group);
  return (v<0?'-':'')+S.cur+s;
};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2000)}
function copy(text){
  if(HC&&HC.copy)nat('copy',text);
  else if(navigator.clipboard)navigator.clipboard.writeText(text).catch(()=>{});
  toast('Copied');
}
let ac=null;
function feedback(){
  if(S.haptic){if(HC&&HC.haptic)nat('haptic');else if(navigator.vibrate)navigator.vibrate(8)}
  if(S.sound){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=820;g.gain.value=.05;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.025)}catch(e){}}
}

/* ---------- sheet ---------- */
const sheet=$('#sheet');
function openSheet(html,mount){$('#sbody').innerHTML=html;sheet.classList.add('open');$('#sheetBox').scrollTop=0;if(mount)mount($('#sbody'))}
function closeSheet(){sheet.classList.remove('open');if(CX.onClose)CX.onClose()}
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});

/* ---------- history ---------- */
let H=ls.get('calx_hist',[]);
function pushHist(e,r,raw){
  if(!S.saveHist)return;
  if(H[0]&&H[0].e===e&&H[0].r===r)return;
  H.unshift({e,r,raw,t:Date.now()});H=H.slice(0,300);ls.set('calx_hist',H);
}
function dayLabel(t){
  const d=new Date(t),n=new Date(),y=new Date(Date.now()-864e5);
  if(d.toDateString()===n.toDateString())return 'Today';
  if(d.toDateString()===y.toDateString())return 'Yesterday';
  return d.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
}
function renderHist(){
  const box=$('#hList');
  if(!H.length){box.innerHTML='<div class="empty">No calculations yet.<br>Press = and they will show up here.</div>';return}
  let last='',h='';
  H.forEach((x,i)=>{
    const dl=dayLabel(x.t);if(dl!==last){h+=`<div class="hd">${esc(dl)}</div>`;last=dl}
    h+=`<div class="hi" data-i="${i}"><div class="he">${esc(x.e)} =</div><div class="hr">${esc(x.r)}</div>
    <div class="ha"><button class="ghost sm" data-a="use">Use result</button><button class="ghost sm" data-a="edit">Edit</button><button class="ghost sm" data-a="copy">Copy</button><button class="ghost sm danger" data-a="del">Delete</button></div></div>`;
  });
  box.innerHTML=h;
}
$('#hList').addEventListener('click',e=>{
  const it=e.target.closest('.hi');if(!it)return;
  const i=+it.dataset.i,x=H[i],a=e.target.closest('[data-a]');
  if(!a){it.classList.toggle('open');return}
  const act=a.dataset.a;
  if(act==='use'){go('calc');if(S.mode==='prog')S.mode='basic';insertValue(x.raw)}
  if(act==='edit'){if(x.e[0]==='['){toast('Programmer entries cannot be edited');return}S.mode=S.mode==='prog'?'basic':S.mode;go('calc');C.expr=x.e.replace(/,/g,'');C.done=false;C.err='';buildPad();render()}
  if(act==='copy')copy(x.r);
  if(act==='del'){H.splice(i,1);ls.set('calx_hist',H);renderHist()}
});
$('#hClear').onclick=()=>{if(!H.length)return;H=[];ls.set('calx_hist',H);renderHist();toast('History cleared')};

/* ---------- calculator state ---------- */
let C={expr:'',done:false,res:'',raw:'0',ans:ls.get('calx_ans',0),mem:ls.get('calx_mem',0),err:'',second:false};
const OPS='+−×÷^';
const INS={sq:'^2',cube:'^3',sqrt:'√(',pow:'^',fact:'!',sin:'sin(',cos:'cos(',tan:'tan(',asin:'asin(',acos:'acos(',atan:'atan(',sinh:'sinh(',cosh:'cosh(',tanh:'tanh(',ln:'ln(',log:'log(',log2:'log2(',exp:'e^(',tenx:'10^(',pi:'π',e:'e',abs:'abs(',cbrt:'∛(',root:'root(',npr:'P',ncr:'C',mod:' mod ',rand:'rand()',floor:'floor(',ceil:'ceil(',round:'round(',ee:'E',pct:'%',ansk:'ANS'};
const KIND={sq:'p',cube:'p',fact:'p',pct:'p',pow:'o',npr:'o',ncr:'o',mod:'o',ee:'p'};
const lastNum=s=>(/(\d*\.?\d*)$/.exec(s)||[''])[0];
function closeParens(s){const o=(s.match(/\(/g)||[]).length,c=(s.match(/\)/g)||[]).length;return o>c?s+')'.repeat(o-c):s}
function stripTrail(s){return s.replace(/[+−×÷^\-*/\s]+$/,'').replace(/(?: mod )$/,'')}

function insert(s,kind){
  kind=kind||'f';
  if(C.err){C.expr='';C.err=''}
  if(C.done){
    C.expr=(kind==='o'||kind==='p')?C.raw:'';
    C.done=false;
  }
  let e=C.expr;
  if(kind==='d'){
    const ln=lastNum(e);
    if(s==='.'){if(ln.indexOf('.')>=0)return;if(ln==='')s='0.'}
    else if(s==='00'){if(ln===''||ln==='0')s='0'}
    else if(ln==='0'&&/^\d$/.test(s)){e=e.slice(0,-1)}
    if(/[)πe!%]$/.test(e)&&/^\d|^0\./.test(s)){/* implicit multiplication handled by parser */}
  }else if(kind==='o'){
    if(e===''){if(s==='−')C.expr='−';else if(s!=='+'){C.expr='0'+s}render();return}
    const lc=e.slice(-1);
    if(OPS.indexOf(lc)>=0||e.endsWith(' mod ')){
      if(s==='−'&&'×÷^'.indexOf(lc)>=0){/* negative number after operator */}
      else{e=e.replace(/(?: mod |[+−×÷^])$/,'')}
    }else if(lc==='('){if(s!=='−'){render();return}}
    else if(lc==='E'){e=e.slice(0,-1)}
  }else if(kind==='p'){
    if(e===''||OPS.indexOf(e.slice(-1))>=0||e.slice(-1)==='('){render();return}
    if(s==='E'&&!/\d$/.test(e)){render();return}
  }
  C.expr=e+s;
  render();
}
function smartParen(){
  if(C.done){C.expr='';C.done=false}
  const e=C.expr,open=(e.match(/\(/g)||[]).length,close=(e.match(/\)/g)||[]).length;
  if(open>close&&/[\d)πe!%]$/.test(e))insert(')','p0');else insert('(','f');
}
function del(){
  if(C.err){C.err='';C.expr='';render();return}
  if(C.done){C.done=false;C.expr=C.raw}
  const m=/(?:[a-z]+[0-9]?\(|ANS| mod |rand\(\)|e\^\(|10\^\(|∛\(|√\()$/.exec(C.expr);
  C.expr=m?C.expr.slice(0,-m[0].length):C.expr.slice(0,-1);
  render();
}
function allClear(){C.expr='';C.done=false;C.err='';C.res='';render()}
function negate(){
  if(C.done){C.expr=C.raw[0]==='-'?C.raw.slice(1):'−'+C.raw;C.done=false;render();return}
  let e=C.expr;
  const un=/\(−(\d+\.?\d*|\.\d+)\)$/.exec(e);
  if(un){C.expr=e.slice(0,-un[0].length)+un[1]}
  else{
    const n=/(\d+\.?\d*|\.\d+)$/.exec(e);
    if(n)C.expr=e.slice(0,-n[0].length)+'(−'+n[0]+')';
    else if(e==='')C.expr='−';
    else if(/[+−×÷^(]$/.test(e))C.expr=e+'−';
  }
  render();
}
function evalNow(src){return E.calc(stripTrail(src),{ang:S.ang,ans:C.ans})}
function equals(){
  if(C.err)return;
  if(!C.expr)return;
  try{
    const v=evalNow(C.expr);
    if(typeof v!=='number'||isNaN(v))throw Object.assign(new Error('Invalid input'),{calx:true});
    C.ans=v;C.raw=E.raw(v,S.prec);C.res=fmt(v);
    const shown=showExpr(closeParens(stripTrail(C.expr)));
    pushHist(shown,C.res,C.raw);ls.set('calx_ans',v);
    C.done=true;
    const m=$('#dMain');m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop');
  }catch(e){
    C.err=e.calx?e.message:'Format error';
    $('#disp').classList.remove('shake');void $('#disp').offsetWidth;$('#disp').classList.add('shake');
  }
  render();
}
function curValue(){
  if(C.done)return C.ans;
  if(!C.expr)return null;
  try{const v=evalNow(C.expr);return typeof v==='number'&&isFinite(v)?v:null}catch(e){return null}
}
function mem(k){
  const v=curValue();
  if(k==='mc')C.mem=0;
  else if(k==='mr'){insertValue(E.raw(C.mem,S.prec));return}
  else if(v===null){toast('Nothing to store');return}
  else if(k==='mp')C.mem+=v;
  else if(k==='mm')C.mem-=v;
  ls.set('calx_mem',C.mem);
  $('#memTag').classList.toggle('on',C.mem!==0);
  toast(k==='mc'?'Memory cleared':'Memory: '+fmt(C.mem));
}
function insertValue(str){
  if(S.mode==='prog')S.mode='basic';
  if(C.err){C.expr='';C.err=''}
  if(C.done||!C.expr){C.expr=str;C.done=false}
  else if(/[+−×÷^(]$|mod $/.test(C.expr))C.expr+=str;
  else C.expr+='×'+str;
  go('calc');buildPad();render();
}
function showExpr(s){
  if(S.group==='none')return s;
  return s.replace(/\d+(?:\.\d*)?/g,m=>{
    const i=m.indexOf('.');
    return i<0?E.group(m,S.group):E.group(m.slice(0,i),S.group)+m.slice(i);
  });
}

/* ---------- calculator render ---------- */
function fit(el,max,min){
  let s=max;el.style.fontSize=s+'px';
  while(el.scrollWidth>el.clientWidth+1&&s>min){s-=2;el.style.fontSize=s+'px'}
  el.scrollLeft=el.scrollWidth;
}
function render(){
  $('#memTag').classList.toggle('on',C.mem!==0);
  if(S.mode==='prog'){progRender();return}
  const top=$('#dTop'),main=$('#dMain'),sub=$('#dSub'),words=$('#dWords');
  const avail=$('#disp').clientHeight;
  const max=Math.max(34,Math.min(64,avail-92));
  main.classList.remove('err');
  let preview='',wv=null;
  if(C.err){
    top.textContent=showExpr(C.expr);main.textContent=C.err;main.classList.add('err');main.style.fontSize='';sub.textContent='';words.textContent='';return;
  }
  if(C.done){
    top.textContent=showExpr(closeParens(stripTrail(C.expr)))+' =';
    main.textContent=C.res;wv=C.ans;
  }else{
    top.textContent='';
    main.textContent=C.expr?showExpr(C.expr):'0';
    const body=stripTrail(C.expr);
    if(body&&/[^0-9.\s]/.test(body.replace(/^−/,''))){
      try{const v=evalNow(C.expr);if(typeof v==='number'&&!isNaN(v)){preview=fmt(v);wv=v}}catch(e){}
    }else if(body&&/^\d/.test(body)){wv=parseFloat(body)}
  }
  sub.textContent=preview;
  words.textContent=(S.words&&wv!==null&&Math.abs(wv)>=1000||(S.words&&C.done&&wv!==null))?E.words(wv,S.group):'';
  fit(main,max,24);
}

/* ---------- keypad ---------- */
const K=(l,k,c,sp)=>({l,k,c:c||'',sp:sp||1});
const sciA=()=>[K(S.ang.toUpperCase(),'ang','fn tog'),K('2nd','second','fn tog'+(C.second?' on':'')),K('x<sup>2</sup>','sq','fn'),K('√','sqrt','fn'),K('x<sup>y</sup>','pow','fn')];
function sciRows(){
  const r=[{c:'s',cols:5,keys:sciA()}];
  if(!C.second){
    r.push({c:'s',cols:5,keys:[K('sin','sin','fn'),K('cos','cos','fn'),K('tan','tan','fn'),K('ln','ln','fn'),K('log','log','fn')]});
    r.push({c:'s',cols:5,keys:[K('sin<sup>-1</sup>','asin','fn'),K('cos<sup>-1</sup>','acos','fn'),K('tan<sup>-1</sup>','atan','fn'),K('e<sup>x</sup>','exp','fn'),K('10<sup>x</sup>','tenx','fn')]});
    r.push({c:'s',cols:5,keys:[K('π','pi','fn'),K('e','e','fn'),K('x!','fact','fn'),K('1/x','inv','fn'),K('EE','ee','fn')]});
  }else{
    r.push({c:'s',cols:5,keys:[K('sinh','sinh','fn'),K('cosh','cosh','fn'),K('tanh','tanh','fn'),K('log<sub>2</sub>','log2','fn'),K('|x|','abs','fn')]});
    r.push({c:'s',cols:5,keys:[K('nPr','npr','fn'),K('nCr','ncr','fn'),K('mod','mod','fn'),K('∛','cbrt','fn'),K('<sup>y</sup>√x','root','fn')]});
    r.push({c:'s',cols:5,keys:[K('rand','rand','fn'),K('⌊x⌋','floor','fn'),K('⌈x⌉','ceil','fn'),K('round','round','fn'),K('x<sup>3</sup>','cube','fn')]});
  }
  return r;
}
function basicRows(){
  return [
    {c:'m',cols:6,keys:[K('MC','mc','mem'),K('MR','mr','mem'),K('M+','mp','mem'),K('M−','mm','mem'),K('Ans','ansk','mem'),K('⌫','del','mem')]},
    {cols:4,keys:[K('AC','ac','clr'),K('( )','par'),K('%','pct'),K('÷','div','op')]},
    {cols:4,keys:[K('7','d7'),K('8','d8'),K('9','d9'),K('×','mul','op')]},
    {cols:4,keys:[K('4','d4'),K('5','d5'),K('6','d6'),K('−','sub','op')]},
    {cols:4,keys:[K('1','d1'),K('2','d2'),K('3','d3'),K('+','add','op')]},
    {cols:4,keys:[K('±','neg'),K('0','d0'),K('.','dot'),K('=','eq','eq')]}
  ];
}
function progRows(){
  const d=P.base;
  const dk=(n)=>K(n,'p'+n,(parseInt(n,16)>=d?'dis':'')+(/[A-F]/.test(n)?' hex':''));
  return [
    {c:'s',cols:5,keys:[K('AND','pAND','fn'),K('OR','pOR','fn'),K('XOR','pXOR','fn'),K('NOT','pNOT','fn'),K('⌫','pdel','fn')]},
    {c:'s',cols:5,keys:[K('&lt;&lt;','pSHL','fn'),K('&gt;&gt;','pSHR','fn'),K('MOD','pMOD','fn'),K('(','plp','fn'),K(')','prp','fn')]},
    {c:'s',cols:6,keys:['A','B','C','D','E','F'].map(dk)},
    {cols:4,keys:[dk('7'),dk('8'),dk('9'),K('÷','pdiv','op')]},
    {cols:4,keys:[dk('4'),dk('5'),dk('6'),K('×','pmul','op')]},
    {cols:4,keys:[dk('1'),dk('2'),dk('3'),K('−','psub','op')]},
    {cols:4,keys:[K('AC','pac','clr'),dk('0'),K('=','peq','eq'),K('+','padd','op')]}
  ];
}
function buildPad(){
  $('#tab-calc').classList.toggle('prog',S.mode==='prog');
  $$('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));
  const rows=S.mode==='prog'?progRows():(S.mode==='sci'?sciRows().concat(basicRows()):basicRows());
  $('#pad').innerHTML=rows.map(r=>`<div class="prow ${r.c||''}" style="grid-template-columns:repeat(${r.cols},1fr)">${r.keys.map(k=>`<button class="k ${k.c}" data-k="${k.k}"><span>${k.l}</span></button>`).join('')}</div>`).join('');
}
function press(k){
  if(/^d\d$/.test(k))return insert(k[1],'d');
  if(INS[k]!==undefined)return insert(INS[k],KIND[k]||'f');
  switch(k){
    case'dot':return insert('.','d');
    case'add':return insert('+','o');
    case'sub':return insert('−','o');
    case'mul':return insert('×','o');
    case'div':return insert('÷','o');
    case'par':return smartParen();
    case'neg':return negate();
    case'ac':return allClear();
    case'del':return del();
    case'eq':return equals();
    case'mc':case'mr':case'mp':case'mm':return mem(k);
    case'ang':S.ang=S.ang==='deg'?'rad':S.ang==='rad'?'grad':'deg';saveS();buildPad();render();return;
    case'second':C.second=!C.second;buildPad();return;
    case'inv':{
      if(C.done){C.expr=C.raw;C.done=false}
      C.expr=C.expr?'1÷('+C.expr+')':'1÷(';render();return;
    }
  }
}

/* ---------- programmer mode ---------- */
let P={expr:'',base:10,bits:64,done:false,val:0n,top:'',err:''};
const PW={pAND:' AND ',pOR:' OR ',pXOR:' XOR ',pNOT:'NOT ',pSHL:' << ',pSHR:' >> ',pMOD:' MOD ',pdiv:' / ',pmul:' * ',psub:' - ',padd:' + ',plp:'(',prp:')'};
const POPS=new Set(['pAND','pOR','pXOR','pSHL','pSHR','pMOD','pdiv','pmul','psub','padd']);
function pLive(){
  if(!P.expr.trim())return null;
  try{return E.progEval(P.expr.replace(/[\s+\-*\/]+$/,'').replace(/\s*(AND|OR|XOR|MOD|<<|>>)\s*$/,''),P.base,P.bits)}catch(e){return null}
}
function pPress(k){
  if(P.err){P.err='';P.expr=''}
  if(k==='pac'){P.expr='';P.done=false;P.top='';return progRender()}
  if(k==='pdel'){
    if(P.done)P.done=false;
    P.expr=P.expr.replace(/\s*(?:AND|OR|XOR|MOD|NOT|<<|>>|[+\-*\/])\s*$/,'')===P.expr?P.expr.slice(0,-1):P.expr.replace(/\s*(?:AND|OR|XOR|MOD|NOT|<<|>>|[+\-*\/])\s*$/,'');
    return progRender();
  }
  if(k==='peq'){
    if(!P.expr.trim())return;
    try{
      const v=E.progEval(P.expr.replace(/[\s+\-*\/]+$/,''),P.base,P.bits);
      P.top=P.expr.trim();P.val=v;P.expr=E.toBase(v,P.base,P.bits);P.done=true;
      pushHist('['+({16:'HEX',10:'DEC',8:'OCT',2:'BIN'}[P.base])+'] '+P.top,P.expr,E.toBase(v,10,P.bits));
    }catch(e){P.err=e.calx?e.message:'Error'}
    return progRender();
  }
  let s;
  if(PW[k]!==undefined)s=PW[k];else s=k.slice(1);
  if(P.done){P.expr=POPS.has(k)?P.expr:'';P.done=false;P.top=''}
  if(POPS.has(k)&&!P.expr.trim())P.expr='0';
  if(POPS.has(k)&&/(?:AND|OR|XOR|MOD|<<|>>|[+\-*\/])\s*$/.test(P.expr))P.expr=P.expr.replace(/\s*(?:AND|OR|XOR|MOD|<<|>>|[+\-*\/])\s*$/,'');
  P.expr+=s;progRender();
}
function pSetBase(b){
  const v=pLive();
  const val=v!==null?v:(P.done?P.val:null);
  P.base=b;P.expr=(val!==null&&P.expr.trim())?E.toBase(val,b,P.bits):'';
  P.done=false;P.top='';buildPad();progRender();
}
function progRender(){
  const main=$('#dMain'),top=$('#dTop'),sub=$('#dSub');
  $('#dWords').textContent='';
  main.classList.remove('err');
  const live=pLive();
  const shown=P.expr.replace(/<</g,'‹‹').replace(/>>/g,'››').replace(/ \* /g,' × ').replace(/ \/ /g,' ÷ ').replace(/ - /g,' − ');
  top.textContent=P.done?P.top+' =':'';
  if(P.err){main.textContent=P.err;main.classList.add('err');sub.textContent=''}
  else{
    main.textContent=shown.trim()?shown:'0';
    const hasOp=/AND|OR|XOR|NOT|MOD|<<|>>|[+\-*\/(]/.test(P.expr);
    sub.textContent=(!P.done&&hasOp&&live!==null)?E.toBase(live,P.base,P.bits):'';
  }
  fit(main,42,18);
  const v=live!==null?live:(P.done?P.val:0n);
  const g=(s,n)=>s.replace(new RegExp('\\B(?=(.{'+n+'})+$)','g'),' ');
  const rows=[[16,'HEX',g(E.toBase(v,16,P.bits),4)],[10,'DEC',E.toBase(v,10,P.bits)],[8,'OCT',g(E.toBase(v,8,P.bits),3)],[2,'BIN',g(E.toBase(v,2,P.bits),4)]];
  $('#dBases').innerHTML=rows.map(r=>`<div class="brow${r[0]===P.base?' on':''}" data-b="${r[0]}"><b>${r[1]}</b><span>${r[2]}</span></div>`).join('')+
    `<div class="brow" data-w="1"><b>BITS</b><span>${P.bits===64?'QWORD':P.bits===32?'DWORD':P.bits===16?'WORD':'BYTE'} · ${P.bits}-bit (tap to change)</span></div>`;
}
$('#dBases').addEventListener('click',e=>{
  const b=e.target.closest('[data-b]');if(b)return pSetBase(+b.dataset.b);
  if(e.target.closest('[data-w]')){P.bits=P.bits===64?32:P.bits===32?16:P.bits===16?8:64;P.val=BigInt.asIntN(P.bits,P.val);progRender()}
});

/* ---------- pad events ---------- */
let holdT=null;
$('#pad').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.k');if(!b||b.classList.contains('dis'))return;
  b.classList.add('p');feedback();
  const k=b.dataset.k;
  if(S.mode==='prog'){
    if(k==='pdel'){holdT=setTimeout(()=>{holdT=null;pPress('pac')},550)}
    pPress(k);
  }else{
    if(k==='del'){holdT=setTimeout(()=>{holdT=null;allClear()},550)}
    press(k);
  }
});
const rel=e=>{$$('#pad .k.p').forEach(b=>b.classList.remove('p'));clearTimeout(holdT)};
$('#pad').addEventListener('pointerup',rel);$('#pad').addEventListener('pointercancel',rel);$('#pad').addEventListener('pointerleave',rel);
$('#modes').addEventListener('click',e=>{
  const b=e.target.closest('[data-m]');if(!b)return;
  S.mode=b.dataset.m;saveS();buildPad();render();
});

/* display gestures: swipe to delete, long-press to copy */
(()=>{
  const d=$('#disp');let sx=0,sy=0,t=null,moved=false;
  d.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;moved=false;t=setTimeout(()=>{if(!moved)copyResult()},600)});
  d.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-sx)>12)moved=true;});
  d.addEventListener('pointerup',e=>{
    clearTimeout(t);
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2){feedback();S.mode==='prog'?pPress('pdel'):del()}
  });
  d.addEventListener('pointercancel',()=>clearTimeout(t));
})();
function resultText(){
  if(S.mode==='prog')return P.done?P.expr:(pLive()!==null?E.toBase(pLive(),P.base,P.bits):P.expr);
  if(C.err)return '';
  if(C.done)return C.res;
  const v=curValue();return v!==null?fmt(v):C.expr;
}
function copyResult(){const t=resultText();if(t){feedback();copy(t)}else toast('Nothing to copy')}
$('#btnCopy').onclick=copyResult;

/* ---------- navigation ---------- */
let tab='calc';
function go(t){
  tab=t;
  $$('.tab').forEach(e=>e.classList.toggle('active',e.id==='tab-'+t));
  $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  if(t==='calc'){render()}
  if(t==='hist')renderHist();
  if(CX.onTab)CX.onTab(t);
}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){feedback();go(b.dataset.tab)}});

/* ---------- settings ---------- */
const optRow=(k,items,cur)=>`<div class="chips">${items.map(([v,l])=>`<button class="chip${cur===v?' on':''}" data-k="${k}" data-v='${JSON.stringify(v)}'>${l}</button>`).join('')}</div>`;
function openSettings(){
  const y=$('#sheetBox').scrollTop;
  openSheet(`<h2>Settings</h2>
  <h3>Theme</h3><div class="sw-row">${THEMES.map(t=>`<button class="swatch${S.theme===t[0]?' on':''}" data-k="theme" data-v='"${t[0]}"' style="background:${t[2]};box-shadow:inset 0 0 0 1px rgba(128,128,160,.4)" aria-label="${t[1]}"></button>`).join('')}</div>
  <h3>Accent colour</h3><div class="sw-row">${ACC.map((a,i)=>`<button class="swatch${S.acc===i?' on':''}" data-k="acc" data-v="${i}" style="background:linear-gradient(135deg,${a[0]},${a[1]})"></button>`).join('')}</div>
  <h3>Angle unit</h3>${optRow('ang',[['deg','Degrees'],['rad','Radians'],['grad','Gradians']],S.ang)}
  <h3>Digit grouping</h3>${optRow('group',[['none','1234567'],['intl','1,234,567'],['indian','12,34,567']],S.group)}
  <h3>Precision (significant digits)</h3>${optRow('prec',[[6,'6'],[8,'8'],[10,'10'],[12,'12'],[15,'15']],S.prec)}
  <h3>Currency symbol (tools)</h3>${optRow('cur',[['₹','₹'],['$','$'],['€','€'],['£','£'],['¥','¥'],['','None']],S.cur)}
  <h3>Show result in words</h3>${optRow('words',[[true,'On'],[false,'Off']],S.words)}
  <h3>Vibration on keys</h3>${optRow('haptic',[[true,'On'],[false,'Off']],S.haptic)}
  <h3>Key click sound</h3>${optRow('sound',[[true,'On'],[false,'Off']],S.sound)}
  <h3>Keep screen on</h3>${optRow('awake',[[true,'On'],[false,'Off']],S.awake)}
  <h3>Save history</h3>${optRow('saveHist',[[true,'On'],[false,'Off']],S.saveHist)}
  <p class="about">Calx v${VERSION}<br>Basic · Scientific · Programmer · Converters · Finance tools · Graphs</p>`,root=>{
    root.onclick=e=>{
      const b=e.target.closest('[data-k]');if(!b)return;
      S[b.dataset.k]=JSON.parse(b.dataset.v);saveS();
      applyTheme();buildPad();render();if(CX.onSettings)CX.onSettings();
      openSettings();
    };
  });
  $('#sheetBox').scrollTop=y;
}
$('#btnSet').onclick=openSettings;

window.cxBack=()=>{
  if(sheet.classList.contains('open')){closeSheet();return true}
  if(tab!=='calc'){go('calc');return true}
  return false;
};

/* ---------- shared API for tools.js ---------- */
const CX=window.CX={S,get cfg(){return S},E,ls,nat,esc,fmt,money,toast,copy,openSheet,closeSheet,insertValue,go,feedback,pad2};

applyTheme();buildPad();render();
window.addEventListener('resize',()=>render());
})();
