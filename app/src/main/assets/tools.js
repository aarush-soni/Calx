(()=>{
'use strict';
const {S,E,ls,esc,fmt,money,toast,copy,openSheet,closeSheet,insertValue,nat}=CX;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const num=v=>{const x=parseFloat(String(v).replace(/,/g,''));return isNaN(x)?0:x};
const nf=v=>E.fmt(v,{prec:S.prec,group:S.group});
const gp=(v,d)=>E.group(v.toFixed(d==null?2:d),S.group);

/* =====================================================================
   CONVERT: units + currency
   ===================================================================== */
const U={
Length:[['Meter','m',1],['Kilometer','km',1e3],['Centimeter','cm',.01],['Millimeter','mm',1e-3],['Micrometer','µm',1e-6],['Nanometer','nm',1e-9],['Mile','mi',1609.344],['Yard','yd',.9144],['Foot','ft',.3048],['Inch','in',.0254],['Nautical mile','nmi',1852],['Light year','ly',9.4607304725808e15]],
Mass:[['Kilogram','kg',1],['Gram','g',1e-3],['Milligram','mg',1e-6],['Tonne','t',1e3],['Quintal','q',100],['Pound','lb',.45359237],['Ounce','oz',.028349523125],['Stone','st',6.35029318],['Carat','ct',2e-4]],
Temperature:[['Celsius','°C',c=>c,c=>c],['Fahrenheit','°F',f=>(f-32)*5/9,c=>c*9/5+32],['Kelvin','K',k=>k-273.15,c=>c+273.15],['Rankine','°R',r=>(r-491.67)*5/9,c=>c*9/5+491.67]],
Area:[['Square meter','m²',1],['Square kilometer','km²',1e6],['Hectare','ha',1e4],['Acre','ac',4046.8564224],['Square foot','ft²',.09290304],['Square yard','yd²',.83612736],['Square inch','in²',6.4516e-4],['Square centimeter','cm²',1e-4],['Square mile','mi²',2589988.110336]],
Volume:[['Liter','L',1],['Milliliter','mL',1e-3],['Cubic meter','m³',1e3],['Gallon (US)','gal',3.785411784],['Gallon (UK)','gal UK',4.54609],['Quart (US)','qt',.946352946],['Pint (US)','pt',.473176473],['Cup (US)','cup',.2365882365],['Fluid ounce (US)','fl oz',.0295735295625],['Tablespoon (US)','tbsp',.01478676478125],['Teaspoon (US)','tsp',.00492892159375],['Cubic foot','ft³',28.316846592],['Cubic inch','in³',.016387064]],
Speed:[['Meter / second','m/s',1],['Kilometer / hour','km/h',1/3.6],['Mile / hour','mph',.44704],['Knot','kn',.5144444444],['Foot / second','ft/s',.3048],['Mach','Ma',340.29],['Speed of light','c',299792458]],
Time:[['Second','s',1],['Millisecond','ms',1e-3],['Microsecond','µs',1e-6],['Minute','min',60],['Hour','h',3600],['Day','d',86400],['Week','wk',604800],['Month (avg)','mo',2629746],['Year','yr',31556952],['Decade','dec',315569520]],
Data:[['Bit','bit',.125],['Byte','B',1],['Kilobyte','KB',1e3],['Megabyte','MB',1e6],['Gigabyte','GB',1e9],['Terabyte','TB',1e12],['Petabyte','PB',1e15],['Kibibyte','KiB',1024],['Mebibyte','MiB',1048576],['Gibibyte','GiB',1073741824],['Tebibyte','TiB',1099511627776]],
Energy:[['Joule','J',1],['Kilojoule','kJ',1e3],['Calorie','cal',4.184],['Kilocalorie','kcal',4184],['Watt-hour','Wh',3600],['Kilowatt-hour','kWh',3.6e6],['BTU','BTU',1055.05585262],['Electronvolt','eV',1.602176634e-19],['Foot-pound','ft·lbf',1.3558179483314004]],
Pressure:[['Pascal','Pa',1],['Kilopascal','kPa',1e3],['Bar','bar',1e5],['Millibar','mbar',100],['Atmosphere','atm',101325],['PSI','psi',6894.757293168],['mmHg','mmHg',133.322387415],['Torr','Torr',133.32236842]],
Power:[['Watt','W',1],['Kilowatt','kW',1e3],['Megawatt','MW',1e6],['Horsepower (mech.)','hp',745.69987158227],['Horsepower (metric)','PS',735.49875],['BTU / hour','BTU/h',.29307107]],
Angle:[['Degree','°',1],['Radian','rad',57.29577951308232],['Gradian','grad',.9],['Turn','turn',360],['Arcminute','′',1/60],['Arcsecond','″',1/3600]],
'Fuel economy':[['Kilometer / litre','km/L',x=>x,x=>x],['Litre / 100 km','L/100km',x=>100/x,x=>100/x],['Miles / gallon (US)','mpg',x=>x*.425143707,x=>x/.425143707],['Miles / gallon (UK)','mpg UK',x=>x*.354006189,x=>x/.354006189]]
};
const ICON={Length:'📏',Mass:'⚖️',Temperature:'🌡️',Area:'⬜',Volume:'🧪',Speed:'🚀',Time:'⏱️',Data:'💾',Energy:'⚡',Pressure:'🎈',Power:'🔌',Angle:'📐','Fuel economy':'⛽'};
function convert(cat,fi,ti,v){
  const f=U[cat][fi],t=U[cat][ti];
  const base=typeof f[2]==='function'?f[2](v):v*f[2];
  return typeof t[2]==='function'?t[3](base):base/t[2];
}

/* currency */
const FALLBACK={USD:1,EUR:.92,GBP:.79,INR:85,JPY:150,CNY:7.2,AUD:1.5,CAD:1.37,CHF:.88,SGD:1.33,AED:3.6725,SAR:3.75,KRW:1370,RUB:90,BRL:5.5,MXN:18,ZAR:18,NZD:1.65,HKD:7.8,THB:35,IDR:16000,MYR:4.5,PKR:280,BDT:120,LKR:300,NPR:136,TRY:35,EGP:50,NGN:1500,KES:130,SEK:10.5,NOK:10.7,DKK:6.9,PLN:4,QAR:3.64,KWD:.307,ILS:3.7,VND:25000,PHP:57};
const POP=['USD','EUR','GBP','INR','JPY','AUD','CAD','CHF','CNY','AED','SGD','SAR'];
let RC=ls.get('calx_rates',null);
let R=RC&&RC.r?RC.r:FALLBACK;
let dn=null;try{dn=new Intl.DisplayNames(['en'],{type:'currency'})}catch(e){}
const cname=c=>{try{return(dn&&dn.of(c))||c}catch(e){return c}};
const inIN=(navigator.language||'').toUpperCase().endsWith('IN');
let CV=Object.assign({mode:'unit',cat:'Length',from:0,to:1,val:'1',cf:'USD',ct:inIN?'INR':'EUR',cv:'100'},ls.get('calx_cv',{}));
const saveCV=()=>ls.set('calx_cv',CV);
function fetchRates(){
  if(HCok())nat('fetchRates');
  else if(window.fetch)fetch('https://open.er-api.com/v6/latest/USD').then(r=>r.json()).then(window.calxRates).catch(()=>window.calxRates(null));
}
const HCok=()=>!!(window.HC&&window.HC.fetchRates);
window.calxRates=o=>{
  if(o&&o.rates){R=o.rates;RC={t:Date.now(),r:R};ls.set('calx_rates',RC);if($('#tab-conv').classList.contains('active')&&CV.mode==='cur')renderConv()}
  else{toast('Offline: using saved rates');}
};
const swapIcon='<svg viewBox="0 0 24 24"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/></svg>';
function renderConv(){
  $$('#cvSeg button').forEach(b=>b.classList.toggle('on',b.dataset.cv===CV.mode));
  CV.mode==='unit'?renderUnits():renderCur();
}
function renderUnits(){
  const cats=Object.keys(U),L=U[CV.cat];
  if(CV.from>=L.length)CV.from=0;if(CV.to>=L.length)CV.to=Math.min(1,L.length-1);
  const opts=sel=>L.map((u,i)=>`<option value="${i}"${i===sel?' selected':''}>${esc(u[0])} (${esc(u[1])})</option>`).join('');
  $('#cvBody').innerHTML=`<div class="chips scroll" id="ucats">${cats.map(c=>`<button class="chip${c===CV.cat?' on':''}" data-c="${esc(c)}">${ICON[c]} ${c}</button>`).join('')}</div>
  <div class="card cvcard">
   <div class="cvrow"><input class="field" id="uv" inputmode="decimal" value="${esc(CV.val)}"><select class="field" id="uf">${opts(CV.from)}</select></div>
   <button class="swap" id="uswap" aria-label="Swap">${swapIcon}</button>
   <div class="cvrow"><div class="cvres" id="ur"></div><select class="field" id="ut">${opts(CV.to)}</select></div>
  </div>
  <h3 class="lbl" style="margin-top:6px">All ${esc(CV.cat.toLowerCase())} units</h3><div class="ulist" id="uall"></div>`;
  unitCalc();
}
function unitCalc(){
  const L=U[CV.cat],v=num(CV.val);
  const r=convert(CV.cat,CV.from,CV.to,v);
  $('#ur').textContent=nf(r);
  $('#uall').innerHTML=L.map((u,i)=>`<div class="ur" data-i="${i}"><span>${esc(u[0])}<small>${esc(u[1])}</small></span><span>${nf(convert(CV.cat,CV.from,i,v))}</span></div>`).join('');
}
function renderCur(){
  const codes=Object.keys(R).sort((a,b)=>{const pa=POP.indexOf(a),pb=POP.indexOf(b);if(pa>=0||pb>=0)return(pa<0?99:pa)-(pb<0?99:pb);return a<b?-1:1});
  const opts=sel=>codes.map(c=>`<option value="${c}"${c===sel?' selected':''}>${c} · ${esc(cname(c))}</option>`).join('');
  if(!R[CV.cf])CV.cf='USD';if(!R[CV.ct])CV.ct='EUR';
  const upd=RC&&RC.t?'Rates updated '+new Date(RC.t).toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Offline estimate — tap Refresh for live rates';
  $('#cvBody').innerHTML=`<div class="card cvcard">
   <div class="cvrow"><input class="field" id="cvv" inputmode="decimal" value="${esc(CV.cv)}"><select class="field" id="cf">${opts(CV.cf)}</select></div>
   <button class="swap" id="cswap" aria-label="Swap">${swapIcon}</button>
   <div class="cvrow"><div class="cvres" id="cr"></div><select class="field" id="ct">${opts(CV.ct)}</select></div>
  </div>
  <div class="upd"><span>${upd}</span><button class="ghost sm" id="cref">Refresh</button></div>
  <div class="ulist" id="call"></div>`;
  curCalc();
}
function curCalc(){
  const v=num(CV.cv),usd=v/R[CV.cf];
  const f=x=>x>=1000?gp(x,2):x>=1?gp(x,4).replace(/\.?0+$/,''):nf(x);
  $('#cr').textContent=f(usd*R[CV.ct]);
  $('#call').innerHTML=POP.filter(c=>R[c]&&c!==CV.cf).map(c=>`<div class="ur" data-c="${c}"><span>${c}<small>${esc(cname(c))}</small></span><span>${f(usd*R[c])}</span></div>`).join('');
}
$('#cvSeg').addEventListener('click',e=>{
  const b=e.target.closest('[data-cv]');if(!b)return;
  CV.mode=b.dataset.cv;saveCV();renderConv();
  if(CV.mode==='cur'&&(!RC||Date.now()-RC.t>36e5))fetchRates();
});
$('#cvBody').addEventListener('input',e=>{
  if(e.target.id==='uv'){CV.val=e.target.value;saveCV();unitCalc()}
  if(e.target.id==='cvv'){CV.cv=e.target.value;saveCV();curCalc()}
});
$('#cvBody').addEventListener('change',e=>{
  const id=e.target.id;
  if(id==='uf'){CV.from=+e.target.value;saveCV();unitCalc()}
  if(id==='ut'){CV.to=+e.target.value;saveCV();unitCalc()}
  if(id==='cf'){CV.cf=e.target.value;saveCV();curCalc()}
  if(id==='ct'){CV.ct=e.target.value;saveCV();curCalc()}
});
$('#cvBody').addEventListener('click',e=>{
  const c=e.target.closest('#ucats [data-c]');
  if(c){CV.cat=c.dataset.c;CV.from=0;CV.to=1;saveCV();renderUnits();return}
  if(e.target.closest('#uswap')){const t=CV.from;CV.from=CV.to;CV.to=t;saveCV();renderUnits();return}
  if(e.target.closest('#cswap')){const t=CV.cf;CV.cf=CV.ct;CV.ct=t;saveCV();renderCur();return}
  if(e.target.closest('#cref')){toast('Updating rates…');fetchRates();return}
  const r=e.target.closest('#uall .ur');if(r){CV.to=+r.dataset.i;saveCV();renderUnits();return}
  const q=e.target.closest('#call .ur');if(q){CV.ct=q.dataset.c;saveCV();renderCur();return}
  if(e.target.id==='ur'||e.target.id==='cr')copy(e.target.textContent);
});

/* =====================================================================
   TOOLS (form based)
   ===================================================================== */
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const parseD=s=>{const p=String(s).split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const fmtD=d=>d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function ymd(a,b){
  let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
  if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}
  if(m<0){y--;m+=12}
  return[y,m,d];
}
const ymdText=a=>[a[0]?a[0]+' yr':'',a[1]?a[1]+' mo':'',a[2]?a[2]+' d':''].filter(Boolean).join(' ')||'0 d';
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const sup=n=>String(n).split('').map(d=>SUP[d]).join('');
function isPrime(n){if(n<2)return false;if(n%2===0)return n===2;for(let i=3;i*i<=n;i+=2)if(n%i===0)return false;return true}
function factorize(n){
  const f=[];for(let p=2;p*p<=n;p+=(p===2?1:2)){let c=0;while(n%p===0){n/=p;c++}if(c)f.push([p,c])}
  if(n>1)f.push([n,1]);return f;
}
const gcd2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function toRoman(n){
  const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  let r='';for(const[v,s]of m){while(n>=v){r+=s;n-=v}}return r;
}
function fromRoman(s){
  const m={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};s=s.toUpperCase().replace(/\s/g,'');
  if(!/^[IVXLCDM]+$/.test(s))return 0;
  let t=0;for(let i=0;i<s.length;i++){const a=m[s[i]],b=m[s[i+1]]||0;t+=a<b?-a:a}
  return t;
}
const cplx=(re,im)=>{
  const r=nf(re),i=nf(Math.abs(im));
  return (Math.abs(re)<1e-12?'':r+' ')+(im<0?'− ':(Math.abs(re)<1e-12?'':'+ '))+i+'i';
};

const TOOLS=[
{id:'emi',n:'Loan EMI',i:'🏦',d:'Monthly instalment, total interest & payment',f:[
  {k:'p',l:'Loan amount',t:'num',v:'1000000'},
  {k:'r',l:'Interest rate (% per year)',t:'num',v:'9'},
  {k:'t',l:'Tenure',t:'num',v:'5'},
  {k:'tu',l:'Tenure unit',t:'sel',v:'y',o:[['y','Years'],['m','Months']]}],
 calc:v=>{
  const P=v.p,yrs=v.tu==='m'?v.t/12:v.t,n=Math.round(yrs*12),i=v.r/1200;
  if(P<=0||n<=0)return{note:'Enter a loan amount and tenure.'};
  const emi=i===0?P/n:P*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1),tot=emi*n,int=tot-P;
  return{rows:[{l:'Monthly EMI',v:money(emi),big:1},{l:'Principal',v:money(P)},{l:'Total interest',v:money(int)},{l:'Total payment',v:money(tot)},{l:'Interest share',v:(int/tot*100).toFixed(1)+'%'}],
   bar:[['Principal',P,'var(--a1)'],['Interest',int,'var(--a2)']]};
 }},
{id:'sip',n:'Investment',i:'📈',d:'SIP, lump sum & compound growth',f:[
  {k:'m',l:'Type',t:'sel',v:'sip',o:[['sip','Monthly SIP'],['lump','Lump sum']]},
  {k:'a',l:'Amount (monthly / one-time)',t:'num',v:'5000'},
  {k:'r',l:'Expected return (% per year)',t:'num',v:'12'},
  {k:'y',l:'Period (years)',t:'num',v:'10'}],
 calc:v=>{
  if(v.a<=0||v.y<=0)return{note:'Enter amount and period.'};
  let inv,fv;
  if(v.m==='sip'){const i=v.r/1200,n=Math.round(v.y*12);inv=v.a*n;fv=i===0?inv:v.a*((Math.pow(1+i,n)-1)/i)*(1+i)}
  else{inv=v.a;fv=v.a*Math.pow(1+v.r/100,v.y)}
  return{rows:[{l:'Future value',v:money(fv),big:1},{l:'Amount invested',v:money(inv)},{l:'Estimated returns',v:money(fv-inv)},{l:'Growth',v:((fv/inv-1)*100).toFixed(1)+'%'}],
   bar:[['Invested',inv,'var(--a1)'],['Returns',Math.max(0,fv-inv),'var(--a2)']],note:'Returns are an estimate and not guaranteed.'};
 }},
{id:'gst',n:'GST / VAT',i:'🧾',d:'Add or remove tax from an amount',f:[
  {k:'m',l:'Mode',t:'sel',v:'add',o:[['add','Add tax'],['rem','Remove tax']]},
  {k:'a',l:'Amount',t:'num',v:'1000'},
  {k:'r',l:'Tax rate (%)',t:'num',v:'18',q:[3,5,12,18,28]}],
 calc:v=>{
  if(v.a<=0)return{note:'Enter an amount.'};
  const base=v.m==='add'?v.a:v.a/(1+v.r/100),tax=base*v.r/100,tot=base+tax;
  return{rows:[{l:v.m==='add'?'Total with tax':'Price without tax',v:money(v.m==='add'?tot:base),big:1},{l:'Base amount',v:money(base)},{l:'Tax ('+v.r+'%)',v:money(tax)},{l:'CGST / SGST (each)',v:money(tax/2)},{l:'Total',v:money(tot)}],
   bar:[['Base',base,'var(--a1)'],['Tax',tax,'var(--a2)']]};
 }},
{id:'disc',n:'Discount',i:'🏷️',d:'Final price after one or two discounts',f:[
  {k:'p',l:'Original price',t:'num',v:'2000'},
  {k:'a',l:'Discount (%)',t:'num',v:'20',q:[5,10,20,30,50]},
  {k:'b',l:'Extra discount (%) — optional',t:'num',v:'0'}],
 calc:v=>{
  if(v.p<=0)return{note:'Enter the price.'};
  const fin=v.p*(1-v.a/100)*(1-v.b/100);
  return{rows:[{l:'You pay',v:money(fin),big:1},{l:'You save',v:money(v.p-fin)},{l:'Effective discount',v:((1-fin/v.p)*100).toFixed(2)+'%'}]};
 }},
{id:'tip',n:'Tip & split',i:'🍽️',d:'Split the bill with friends',f:[
  {k:'b',l:'Bill amount',t:'num',v:'1500'},
  {k:'t',l:'Tip (%)',t:'num',v:'10',q:[0,5,10,15,20]},
  {k:'n',l:'People',t:'num',v:'4'},
  {k:'u',l:'Rounding',t:'sel',v:'no',o:[['no','Exact'],['up','Round up per person']]}],
 calc:v=>{
  const n=Math.max(1,Math.round(v.n));if(v.b<=0)return{note:'Enter the bill amount.'};
  const tip=v.b*v.t/100;let each=(v.b+tip)/n;if(v.u==='up')each=Math.ceil(each);
  return{rows:[{l:'Each person pays',v:money(each),big:1},{l:'Tip',v:money(tip)},{l:'Total bill',v:money(v.b+tip)},{l:'Collected',v:money(each*n)}]};
 }},
{id:'pct',n:'Percentage',i:'％',d:'Percent of, change, increase & decrease',f:[
  {k:'m',l:'What do you want?',t:'sel',v:'of',o:[['of','X% of Y'],['is','X is ?% of Y'],['chg','% change X→Y'],['inc','Increase X by Y%'],['dec','Decrease X by Y%']]},
  {k:'x',l:'X',t:'num',v:'20'},{k:'y',l:'Y',t:'num',v:'500'}],
 calc:v=>{
  let r,l,s='';
  if(v.m==='of'){r=v.x*v.y/100;l=v.x+'% of '+v.y}
  else if(v.m==='is'){if(!v.y)return{note:'Y cannot be 0.'};r=v.x/v.y*100;l=v.x+' is what % of '+v.y;s='%'}
  else if(v.m==='chg'){if(!v.x)return{note:'X cannot be 0.'};r=(v.y-v.x)/v.x*100;l='Change from '+v.x+' to '+v.y;s='%'}
  else if(v.m==='inc'){r=v.x*(1+v.y/100);l=v.x+' + '+v.y+'%'}
  else{r=v.x*(1-v.y/100);l=v.x+' − '+v.y+'%'}
  return{rows:[{l,v:nf(r)+s,big:1}].concat(v.m==='inc'||v.m==='dec'?[{l:'Difference',v:nf(Math.abs(r-v.x))}]:[]),raw:r};
 }},
{id:'date',n:'Date calculator',i:'📅',d:'Days between dates, or add / subtract time',f:[
  {k:'m',l:'Mode',t:'sel',v:'diff',o:[['diff','Difference'],['add','Add / subtract']]},
  {k:'a',l:'Date',t:'date',v:todayStr()},
  {k:'b',l:'To date',t:'date',v:todayStr(),show:v=>v.m==='diff'},
  {k:'n',l:'Amount',t:'num',v:'30',show:v=>v.m==='add'},
  {k:'u',l:'Unit',t:'sel',v:'d',o:[['d','Days'],['w','Weeks'],['mo','Months'],['y','Years']],show:v=>v.m==='add'},
  {k:'s',l:'Direction',t:'sel',v:'+',o:[['+','Add'],['-','Subtract']],show:v=>v.m==='add'}],
 calc:v=>{
  if(!v.a)return{note:'Pick a date.'};
  const A=parseD(v.a);
  if(v.m==='diff'){
    if(!v.b)return{note:'Pick both dates.'};
    let B=parseD(v.b),a=A,neg=false;if(B<a){[a,B]=[B,a];neg=true}
    const days=Math.round((B-a)/864e5);let wd=0;const c=new Date(a);
    for(let i=0;i<=days&&i<40000;i++){const g=c.getDay();if(g>0&&g<6)wd++;c.setDate(c.getDate()+1)}
    return{rows:[{l:'Difference',v:ymdText(ymd(a,B)),big:1},{l:'Total days',v:gp(days,0)},{l:'Weeks',v:Math.floor(days/7)+' wk '+days%7+' d'},{l:'Hours',v:gp(days*24,0)},{l:'Working days (Mon–Fri)',v:gp(wd,0)}],note:neg?'The "to" date is before the first date.':''};
  }
  const d=new Date(A),k=v.s==='-'?-1:1,n=Math.round(v.n)*k;
  if(v.u==='d')d.setDate(d.getDate()+n);else if(v.u==='w')d.setDate(d.getDate()+n*7);else if(v.u==='mo')d.setMonth(d.getMonth()+n);else d.setFullYear(d.getFullYear()+n);
  return{rows:[{l:'Result',v:fmtD(d),big:1,small:1}]};
 }},
{id:'age',n:'Age',i:'🎂',d:'Exact age and next birthday',f:[{k:'a',l:'Date of birth',t:'date',v:'2000-01-01'}],
 calc:v=>{
  if(!v.a)return{note:'Pick your date of birth.'};
  const b=parseD(v.a),t=new Date();t.setHours(0,0,0,0);
  if(b>t)return{note:'Date of birth is in the future.'};
  const a=ymd(b,t),days=Math.round((t-b)/864e5);
  let nb=new Date(t.getFullYear(),b.getMonth(),b.getDate());if(nb<t)nb=new Date(t.getFullYear()+1,b.getMonth(),b.getDate());
  const left=Math.round((nb-t)/864e5);
  return{rows:[{l:'Your age',v:ymdText(a),big:1},{l:'Next birthday',v:left===0?'Today! 🎉':'in '+left+' days'},{l:'Birthday falls on',v:nb.toLocaleDateString(undefined,{weekday:'long'})},{l:'Total days lived',v:gp(days,0)},{l:'Total months',v:gp(a[0]*12+a[1],0)},{l:'Born on a',v:b.toLocaleDateString(undefined,{weekday:'long'})}]};
 }},
{id:'bmi',n:'BMI',i:'💪',d:'Body mass index & healthy weight range',f:[
  {k:'u',l:'Units',t:'sel',v:'m',o:[['m','Metric'],['i','Imperial']]},
  {k:'h',l:'Height (cm)',t:'num',v:'170',show:v=>v.u==='m'},
  {k:'w',l:'Weight (kg)',t:'num',v:'65',show:v=>v.u==='m'},
  {k:'ft',l:'Height (feet)',t:'num',v:'5',show:v=>v.u==='i'},
  {k:'in',l:'Height (inches)',t:'num',v:'7',show:v=>v.u==='i'},
  {k:'lb',l:'Weight (pounds)',t:'num',v:'150',show:v=>v.u==='i'}],
 calc:v=>{
  const h=v.u==='m'?v.h/100:(v.ft*12+v.in)*.0254,w=v.u==='m'?v.w:v.lb*.45359237;
  if(h<=0||w<=0)return{note:'Enter height and weight.'};
  const b=w/(h*h),cat=b<18.5?'Underweight':b<25?'Normal':b<30?'Overweight':'Obese';
  const lo=18.5*h*h,hi=24.9*h*h,u=v.u==='m'?1:1/.45359237;
  return{rows:[{l:'Your BMI',v:b.toFixed(1),big:1},{l:'Category',v:cat},{l:'Healthy weight range',v:(lo*u).toFixed(1)+' – '+(hi*u).toFixed(1)+(v.u==='m'?' kg':' lb')}],note:'BMI is a rough guide and does not replace medical advice.'};
 }},
{id:'stats',n:'Statistics',i:'📊',d:'Mean, median, mode, deviation & more',f:[{k:'l',l:'Numbers (separate with commas, spaces or new lines)',t:'text',v:'4, 8, 15, 16, 23, 42'}],
 calc:v=>{
  const a=String(v.l).split(/[\s,;]+/).map(Number).filter(x=>!isNaN(x)&&x!==Infinity&&String(x)!=='');
  const raw=String(v.l).split(/[\s,;]+/).filter(Boolean).map(Number).filter(x=>!isNaN(x));
  const d=raw;if(!d.length)return{note:'Enter some numbers.'};
  const n=d.length,s=d.reduce((x,y)=>x+y,0),mean=s/n,so=[...d].sort((x,y)=>x-y);
  const med=n%2?so[(n-1)/2]:(so[n/2-1]+so[n/2])/2;
  const cnt={};d.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mx=Math.max(...Object.values(cnt));
  const modes=Object.keys(cnt).filter(k=>cnt[k]===mx);
  const ss=d.reduce((x,y)=>x+(y-mean)*(y-mean),0),vp=ss/n,vs=n>1?ss/(n-1):NaN;
  return{rows:[{l:'Mean',v:nf(mean),big:1},{l:'Count',v:n},{l:'Sum',v:nf(s)},{l:'Median',v:nf(med)},{l:'Mode',v:mx===1&&n>1?'None':modes.map(Number).map(nf).join(', ')},{l:'Minimum',v:nf(so[0])},{l:'Maximum',v:nf(so[n-1])},{l:'Range',v:nf(so[n-1]-so[0])},{l:'Variance (population)',v:nf(vp)},{l:'Variance (sample)',v:isNaN(vs)?'—':nf(vs)},{l:'Std. deviation (population)',v:nf(Math.sqrt(vp))},{l:'Std. deviation (sample)',v:isNaN(vs)?'—':nf(Math.sqrt(vs))}]};
 }},
{id:'solve',n:'Equation solver',i:'🧮',d:'Quadratic equations & two-variable systems',f:[
  {k:'m',l:'Type',t:'sel',v:'q',o:[['q','ax² + bx + c = 0'],['l','2 linear equations']]},
  {k:'a',l:'a',t:'num',v:'1',show:v=>v.m==='q'},{k:'b',l:'b',t:'num',v:'-3',show:v=>v.m==='q'},{k:'c',l:'c',t:'num',v:'2',show:v=>v.m==='q'},
  {k:'a1',l:'a₁x + b₁y = c₁   (a₁)',t:'num',v:'2',show:v=>v.m==='l'},{k:'b1',l:'b₁',t:'num',v:'1',show:v=>v.m==='l'},{k:'c1',l:'c₁',t:'num',v:'5',show:v=>v.m==='l'},
  {k:'a2',l:'a₂x + b₂y = c₂   (a₂)',t:'num',v:'1',show:v=>v.m==='l'},{k:'b2',l:'b₂',t:'num',v:'-1',show:v=>v.m==='l'},{k:'c2',l:'c₂',t:'num',v:'1',show:v=>v.m==='l'}],
 calc:v=>{
  if(v.m==='q'){
    const{a,b,c}=v;
    if(a===0){if(b===0)return{note:c===0?'Infinite solutions.':'No solution.'};return{rows:[{l:'x',v:nf(-c/b),big:1}],note:'a = 0, so this is a linear equation.'}}
    const D=b*b-4*a*c,vx=-b/(2*a),vy=a*vx*vx+b*vx+c;
    let rows;
    if(D>0){const s=Math.sqrt(D);rows=[{l:'x₁',v:nf((-b+s)/(2*a)),big:1},{l:'x₂',v:nf((-b-s)/(2*a)),big:1}]}
    else if(D===0)rows=[{l:'x (double root)',v:nf(vx),big:1}];
    else{const s=Math.sqrt(-D)/(2*a);rows=[{l:'x₁',v:cplx(vx,s),big:1,small:1},{l:'x₂',v:cplx(vx,-s),big:1,small:1}]}
    return{rows:rows.concat([{l:'Discriminant',v:nf(D)},{l:'Vertex',v:'('+nf(vx)+', '+nf(vy)+')'}])};
  }
  const det=v.a1*v.b2-v.a2*v.b1;
  if(Math.abs(det)<1e-12)return{note:'No single solution (the lines are parallel or identical).'};
  return{rows:[{l:'x',v:nf((v.c1*v.b2-v.c2*v.b1)/det),big:1},{l:'y',v:nf((v.a1*v.c2-v.a2*v.c1)/det),big:1}]};
 }},
{id:'num',n:'Number tools',i:'🔢',d:'Prime check, factors, GCD & LCM',f:[{k:'l',l:'Whole number(s) — separate with spaces or commas',t:'text',v:'84, 120'}],
 calc:v=>{
  const a=String(v.l).split(/[\s,;]+/).filter(Boolean).map(Number);
  if(!a.length||a.some(x=>!Number.isInteger(x)||x<1||x>9e12))return{note:'Enter positive whole numbers up to 9,000,000,000,000.'};
  const rows=[];
  if(a.length>1){const g=a.reduce(gcd2);const l=a.reduce((x,y)=>x/gcd2(x,y)*y);rows.push({l:'GCD (HCF)',v:gp(g,0),big:1},{l:'LCM',v:l>9e15?'too large':gp(l,0)})}
  const n=a[0],f=factorize(n);
  rows.push({l:n+' is',v:isPrime(n)?'Prime ✓':'Not prime'});
  if(n>1)rows.push({l:'Prime factors',v:f.map(([p,c])=>p+(c>1?sup(c):'')).join(' × ')});
  const dc=f.reduce((x,[,c])=>x*(c+1),1),ds=f.reduce((x,[p,c])=>x*((Math.pow(p,c+1)-1)/(p-1)),1);
  rows.push({l:'Number of divisors',v:gp(dc,0)},{l:'Sum of divisors',v:gp(ds,0)});
  let nx=n+1;while(nx-n<2000&&!isPrime(nx))nx++;rows.push({l:'Next prime',v:isPrime(nx)?gp(nx,0):'—'});
  return{rows};
 }},
{id:'roman',n:'Roman numerals',i:'🏛️',d:'Convert numbers to Roman numerals and back',f:[
  {k:'n',l:'Number (1 – 3999)',t:'num',v:'2026'},{k:'r',l:'…or Roman numeral',t:'str',v:''}],
 calc:v=>{
  if(v.r&&String(v.r).trim()){const n=fromRoman(String(v.r));return n?{rows:[{l:String(v.r).toUpperCase()+' =',v:String(n),big:1}]}:{note:'That is not a valid Roman numeral.'}}
  const n=Math.round(v.n);if(n<1||n>3999)return{note:'Enter a number from 1 to 3999.'};
  return{rows:[{l:n+' =',v:toRoman(n),big:1}]};
 }}
];
const CONSTS=[['Speed of light','c','299792458','m/s'],['Gravitational constant','G','6.6743E-11','m³/kg·s²'],['Planck constant','h','6.62607015E-34','J·s'],['Boltzmann constant','k','1.380649E-23','J/K'],['Avogadro number','Nₐ','6.02214076E23','1/mol'],['Gas constant','R','8.314462618','J/mol·K'],['Elementary charge','e','1.602176634E-19','C'],['Electron mass','mₑ','9.1093837015E-31','kg'],['Proton mass','mₚ','1.67262192369E-27','kg'],['Standard gravity','g','9.80665','m/s²'],['Vacuum permittivity','ε₀','8.8541878128E-12','F/m'],['Stefan–Boltzmann','σ','5.670374419E-8','W/m²K⁴'],['Golden ratio','φ','1.6180339887498949',''],['Euler–Mascheroni','γ','0.5772156649015329',''],['Earth radius','R⊕','6371000','m'],['Earth mass','M⊕','5.9722E24','kg'],['Astronomical unit','AU','149597870700','m'],['Light year','ly','9.4607304725808E15','m']];

/* ---------- tool sheet engine ---------- */
function renderTools(){
  $('#tGrid').innerHTML=TOOLS.map(t=>`<button class="tile" data-t="${t.id}"><span class="ti">${t.i}</span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></button>`).concat([
    `<button class="tile" data-t="graph"><span class="ti">📉</span><b>Graph plotter</b><small>Plot up to 3 functions, pan & pinch-zoom</small></button>`,
    `<button class="tile" data-t="consts"><span class="ti">⚛️</span><b>Constants</b><small>Physics &amp; maths constants, tap to use</small></button>`]).join('');
}
$('#tGrid').addEventListener('click',e=>{
  const b=e.target.closest('[data-t]');if(!b)return;
  const id=b.dataset.t;
  if(id==='graph')return openGraph();
  if(id==='consts')return openConsts();
  openTool(TOOLS.find(t=>t.id===id));
});
function openTool(t){
  const saved=ls.get('calx_tool_'+t.id,{}),vals={};
  t.f.forEach(f=>vals[f.k]=saved[f.k]!==undefined?saved[f.k]:f.v);
  const parsed=()=>{const o={};t.f.forEach(f=>o[f.k]=f.t==='num'?num(vals[f.k]):vals[f.k]);return o};
  const form=()=>t.f.filter(f=>!f.show||f.show(vals)).map(f=>{
    const v=vals[f.k];
    if(f.t==='sel')return`<label class="lbl">${esc(f.l)}</label><div class="chips">${f.o.map(o=>`<button class="chip${v===o[0]?' on':''}" data-s="${f.k}" data-v="${esc(o[0])}">${esc(o[1])}</button>`).join('')}</div>`;
    if(f.t==='text')return`<label class="lbl">${esc(f.l)}</label><textarea class="field" data-k="${f.k}">${esc(v)}</textarea>`;
    if(f.t==='date')return`<label class="lbl">${esc(f.l)}</label><input type="date" class="field" data-k="${f.k}" value="${esc(v)}">`;
    if(f.t==='str')return`<label class="lbl">${esc(f.l)}</label><input class="field" data-k="${f.k}" value="${esc(v)}" autocapitalize="characters">`;
    return`<label class="lbl">${esc(f.l)}</label><input class="field" inputmode="decimal" data-k="${f.k}" value="${esc(v)}">`+
      (f.q?`<div class="chips">${f.q.map(q=>`<button class="chip" data-q="${f.k}" data-v="${q}">${q}%</button>`).join('')}</div>`:'');
  }).join('');
  const run=()=>{
    ls.set('calx_tool_'+t.id,vals);
    let out;try{out=t.calc(parsed())}catch(e){out={note:'Check your input.'}}
    let h='';
    if(out.rows)h+=out.rows.map(r=>`<div class="rr${r.big?' big':''}" data-copy="${esc(r.v)}"><span>${esc(r.l)}</span><b${r.small?' style="font-size:24px"':''}>${esc(r.v)}</b></div>`).join('');
    if(out.bar){
      const tot=out.bar.reduce((s,x)=>s+x[1],0)||1;
      h+=`<div class="sbar">${out.bar.map(x=>`<i style="width:${x[1]/tot*100}%;background:${x[2]}"></i>`).join('')}</div><div class="legend">${out.bar.map(x=>`<span><i style="background:${x[2]}"></i>${esc(x[0])}</span>`).join('')}</div>`;
    }
    if(out.note)h+=`<p class="note">${esc(out.note)}</p>`;
    if(out.raw!==undefined&&isFinite(out.raw))h+=`<button class="ghost sm" style="margin-top:12px" data-use="${out.raw}">Use result in calculator</button>`;
    $('#tr').innerHTML=h;
  };
  openSheet(`<h2>${t.i} ${esc(t.n)}</h2><p class="mut" style="font-size:13px;margin-bottom:2px">${esc(t.d)}</p><div id="tf">${form()}</div><div class="res" id="tr"></div>`,root=>{
    const tf=$('#tf',root);
    tf.oninput=e=>{const k=e.target.dataset.k;if(k){vals[k]=e.target.value;run()}};
    tf.onchange=e=>{const k=e.target.dataset.k;if(k&&e.target.type==='date'){vals[k]=e.target.value;run()}};
    tf.onclick=e=>{
      const s=e.target.closest('[data-s]'),q=e.target.closest('[data-q]');
      if(s){vals[s.dataset.s]=s.dataset.v;tf.innerHTML=form();run()}
      if(q){vals[q.dataset.q]=q.dataset.v;tf.innerHTML=form();run()}
    };
    $('#tr',root).onclick=e=>{
      const u=e.target.closest('[data-use]');if(u){closeSheet();insertValue(E.raw(parseFloat(u.dataset.use),12));return}
      const r=e.target.closest('[data-copy]');if(r)copy(r.dataset.copy);
    };
    run();
  });
}

/* ---------- constants ---------- */
function openConsts(){
  openSheet(`<h2>⚛️ Constants</h2><p class="mut" style="font-size:13px">Tap one to put its value in the calculator.</p>
  ${CONSTS.map((c,i)=>`<button class="crow" data-i="${i}"><span><b>${esc(c[0])}</b><small>${esc(c[1])} ${esc(c[3])}</small></span><code>${esc(c[2])}</code></button>`).join('')}`,root=>{
    root.onclick=e=>{const b=e.target.closest('.crow');if(!b)return;closeSheet();insertValue(CONSTS[+b.dataset.i][2])};
  });
}

/* ---------- graph ---------- */
const GCOL=['#22d3ee','#ec4899','#facc15'];
function openGraph(){
  const exprs=ls.get('calx_graph',['sin(x)','x^2/4','']);
  const view={x:0,y:0,s:42},fns=[null,null,null];let trace=null;
  const comp=()=>exprs.forEach((s,i)=>{fns[i]=null;if(s.trim()){try{fns[i]=E.compile(s,'rad')}catch(e){}}});
  comp();
  openSheet(`<h2>📉 Graph plotter</h2><p class="mut" style="font-size:13px;margin-bottom:8px">Use x as the variable. Angles are in radians.</p>
  <canvas id="gcv"></canvas><div id="gread">Drag to pan · pinch to zoom · tap to trace</div>
  <div class="gbtns"><button class="ghost" id="gzp">Zoom +</button><button class="ghost" id="gzm">Zoom −</button><button class="ghost" id="grs">Reset</button></div>
  ${exprs.map((s,i)=>`<div class="gin"><i style="background:${GCOL[i]}"></i><input class="field" data-g="${i}" value="${esc(s)}" placeholder="y${i+1} = f(x)" autocapitalize="off" autocomplete="off"></div>`).join('')}`,root=>{
    const cv=$('#gcv',root);
    const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    function draw(){
      const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
      if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
      const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
      const s=view.s,X=x=>(x-view.x)*s+w/2,Y=y=>h/2-(y-view.y)*s;
      const raw=70/s,mag=Math.pow(10,Math.floor(Math.log10(raw)));
      const step=[1,2,5,10].map(m=>m*mag).find(m=>m*s>=60);
      const mut=cssv('--mut'),bd=cssv('--bd'),tx=cssv('--tx');
      g.lineWidth=1;g.font='11px sans-serif';g.fillStyle=mut;
      const x0=Math.floor((view.x-w/2/s)/step)*step,x1=view.x+w/2/s;
      for(let x=x0;x<=x1;x+=step){const sx=Math.round(X(x))+.5;g.strokeStyle=Math.abs(x)<step/1e6?mut:bd;g.beginPath();g.moveTo(sx,0);g.lineTo(sx,h);g.stroke();
        if(Math.abs(x)>step/1e6){g.textAlign='center';g.fillText(+x.toPrecision(6),sx,Math.min(h-4,Math.max(12,Y(0)+13)))}}
      const y0=Math.floor((view.y-h/2/s)/step)*step,y1=view.y+h/2/s;
      for(let y=y0;y<=y1;y+=step){const sy=Math.round(Y(y))+.5;g.strokeStyle=Math.abs(y)<step/1e6?mut:bd;g.beginPath();g.moveTo(0,sy);g.lineTo(w,sy);g.stroke();
        if(Math.abs(y)>step/1e6){g.textAlign='left';g.fillText(+y.toPrecision(6),Math.min(w-30,Math.max(4,X(0)+4)),sy-3)}}
      fns.forEach((f,i)=>{
        if(!f)return;g.strokeStyle=GCOL[i];g.lineWidth=2.4;g.lineJoin='round';g.beginPath();
        let pen=false,py=0;
        for(let sx=0;sx<=w;sx+=1.5){
          const y=f(view.x+(sx-w/2)/s);
          if(!isFinite(y)||Math.abs(y)>1e7){pen=false;continue}
          const sy=Y(y);
          if(!pen||Math.abs(sy-py)>h*1.5){g.moveTo(sx,sy);pen=true}else g.lineTo(sx,sy);
          py=sy;
        }
        g.stroke();
      });
      if(trace){
        const f=fns.find(Boolean);
        if(f){const y=f(trace.x);if(isFinite(y)){const sx=X(trace.x),sy=Y(y);
          g.strokeStyle=tx;g.lineWidth=1;g.setLineDash([4,4]);g.beginPath();g.moveTo(sx,0);g.lineTo(sx,h);g.stroke();g.setLineDash([]);
          g.fillStyle=tx;g.beginPath();g.arc(sx,sy,5,0,7);g.fill();
          $('#gread',root).textContent='x = '+nf(trace.x)+'   y = '+nf(y)}}
      }
    }
    CX.onClose=()=>{CX.onClose=null};
    const pts=new Map();let startD=0,startS=0,moved=0,t0=0;
    cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;t0=Date.now();
      if(pts.size===2){const[a,b]=[...pts.values()];startD=Math.hypot(a.x-b.x,a.y-b.y);startS=view.s}});
    cv.addEventListener('pointermove',e=>{
      const p=pts.get(e.pointerId);if(!p)return;
      if(pts.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);view.x-=dx/view.s;view.y+=dy/view.s}
      p.x=e.clientX;p.y=e.clientY;
      if(pts.size===2){const[a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(startD){view.s=Math.min(5000,Math.max(2,startS*d/startD));moved+=5}}
      draw();
    });
    const up=e=>{
      const had=pts.delete(e.pointerId);
      if(had&&pts.size===0&&moved<8&&Date.now()-t0<400){
        const r=cv.getBoundingClientRect();trace={x:view.x+(e.clientX-r.left-r.width/2)/view.s};draw();
      }
    };
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    $('#gzp',root).onclick=()=>{view.s=Math.min(5000,view.s*1.4);draw()};
    $('#gzm',root).onclick=()=>{view.s=Math.max(2,view.s/1.4);draw()};
    $('#grs',root).onclick=()=>{view.x=0;view.y=0;view.s=42;trace=null;$('#gread',root).textContent='Drag to pan · pinch to zoom · tap to trace';draw()};
    root.oninput=e=>{const i=e.target.dataset.g;if(i===undefined)return;exprs[+i]=e.target.value;ls.set('calx_graph',exprs);comp();draw()};
    setTimeout(draw,60);setTimeout(draw,300);
  });
}

CX.onTab=t=>{if(t==='conv')renderConv()};
CX.onSettings=()=>{if($('#tab-conv').classList.contains('active'))renderConv()};
renderTools();
})();
