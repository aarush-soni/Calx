/* Calx maths engine: expression parser, formatting, number words, programmer maths. */
(function(root){
'use strict';
const PI=Math.PI;
function fail(m){const e=new Error(m);e.calx=true;throw e}

/* ---------- tokenizer ---------- */
const NUM=/^(?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?/;
function tokenize(src){
  const s=String(src).replace(/\s+/g,'');const t=[];let i=0;
  while(i<s.length){
    const r=s.slice(i),c=s[i];let m;
    if((m=NUM.exec(r))){t.push({t:'num',v:parseFloat(m[0])});i+=m[0].length;continue}
    if(c==='('){t.push({t:'lp'});i++;continue}
    if(c===')'){t.push({t:'rp'});i++;continue}
    if(c===','){t.push({t:'comma'});i++;continue}
    if('+-−–'.indexOf(c)>=0){t.push({t:'op',v:c==='+'?'+':'-'});i++;continue}
    if('×*·'.indexOf(c)>=0){t.push({t:'op',v:'*'});i++;continue}
    if('÷/'.indexOf(c)>=0){t.push({t:'op',v:'/'});i++;continue}
    if(c==='^'||c==='!'||c==='%'){t.push({t:'op',v:c});i++;continue}
    if(c==='π'){t.push({t:'id',v:'pi'});i++;continue}
    if(c==='√'){t.push({t:'pre',v:'sqrt'});i++;continue}
    if(c==='∛'){t.push({t:'pre',v:'cbrt'});i++;continue}
    if((m=/^[A-Za-z_]+/.exec(r))){
      const w=m[0];
      if(w==='P'||w==='C')t.push({t:'op',v:w});else t.push({t:'id',v:w});
      i+=w.length;continue;
    }
    fail('Syntax error');
  }
  return t;
}

/* ---------- parser ---------- */
const CONST={pi:PI,e:Math.E,tau:2*PI,phi:(1+Math.sqrt(5))/2};
const FN1=new Set(['sin','cos','tan','asin','acos','atan','sinh','cosh','tanh','asinh','acosh','atanh','ln','log','log2','exp','sqrt','cbrt','abs','floor','ceil','sgn','fact']);
function parse(src,vars){
  const tk=tokenize(src);let p=0;
  const peek=()=>tk[p];
  const isOp=(t,v)=>t&&t.t==='op'&&t.v===v;
  function expr(){
    let l=term();
    for(;;){const t=peek();if(t&&t.t==='op'&&(t.v==='+'||t.v==='-')){p++;l={k:'bin',o:t.v,l,r:term()}}else break}
    return l;
  }
  function startsPrimary(t){return t&&(t.t==='num'||t.t==='lp'||t.t==='pre'||(t.t==='id'&&t.v!=='mod'))}
  function term(){
    let l=uni();
    for(;;){
      const t=peek();if(!t)break;
      if(t.t==='op'&&(t.v==='*'||t.v==='/')){p++;l={k:'bin',o:t.v,l,r:uni()}}
      else if(t.t==='id'&&t.v==='mod'){p++;l={k:'bin',o:'mod',l,r:uni()}}
      else if(startsPrimary(t)){l={k:'bin',o:'*',l,r:uni()}}
      else break;
    }
    return l;
  }
  function uni(){
    const t=peek();
    if(t&&t.t==='op'&&(t.v==='-'||t.v==='+')){p++;const e=uni();return t.v==='-'?{k:'neg',e}:e}
    return comb();
  }
  function comb(){
    let l=power();
    for(;;){const t=peek();if(t&&t.t==='op'&&(t.v==='P'||t.v==='C')){p++;l={k:'bin',o:t.v,l,r:power()}}else break}
    return l;
  }
  function power(){
    const b=postfix();
    if(isOp(peek(),'^')){p++;return{k:'bin',o:'^',l:b,r:uni()}}
    return b;
  }
  function postfix(){
    let e=primary();
    for(;;){
      const t=peek();
      if(isOp(t,'!')){p++;e={k:'fact',e}}
      else if(isOp(t,'%')){p++;e={k:'pct',e}}
      else break;
    }
    return e;
  }
  function primary(){
    const t=peek();
    if(!t)fail('Incomplete expression');
    if(t.t==='num'){p++;return{k:'num',v:t.v}}
    if(t.t==='lp'){p++;const e=expr();if(peek()&&peek().t==='rp')p++;return e}
    if(t.t==='pre'){p++;return{k:'fn',n:t.v,a:[postfix()]}}
    if(t.t==='id'){
      p++;const n=t.v;
      if(peek()&&peek().t==='lp'){
        p++;const a=[];
        if(peek()&&peek().t==='rp'){p++}
        else{
          for(;;){a.push(expr());const q=peek();if(q&&q.t==='comma'){p++;continue}if(q&&q.t==='rp')p++;break}
        }
        return{k:'fn',n,a};
      }
      if(n in CONST)return{k:'num',v:CONST[n]};
      if(n==='ANS')return{k:'ans'};
      if(vars&&vars[n])return{k:'var',n};
      if(FN1.has(n)){return{k:'fn',n,a:[postfix()]}}
      fail('Unknown "'+n+'"');
    }
    fail('Syntax error');
  }
  const ast=expr();
  if(p<tk.length)fail('Syntax error');
  return ast;
}

/* ---------- maths helpers ---------- */
function gamma(z){
  if(z<0.5)return PI/(Math.sin(PI*z)*gamma(1-z));
  z-=1;
  const g=7,c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  let x=c[0];for(let i=1;i<g+2;i++)x+=c[i]/(z+i);
  const t=z+g+0.5;
  return Math.sqrt(2*PI)*Math.pow(t,z+0.5)*Math.exp(-t)*x;
}
function fact(n,c){
  if(Number.isInteger(n)){
    if(n<0){if(c&&c.graph)return NaN;fail('Invalid input')}
    if(n>170){if(c&&c.graph)return Infinity;fail('Too large')}
    let r=1;for(let i=2;i<=n;i++)r*=i;return r;
  }
  if(n<-170||n>170)fail('Too large');
  return gamma(n+1);
}
const cl=v=>Math.abs(v)<1e-14?0:v;
const toRad=(x,c)=>c.ang==='deg'?x*PI/180:c.ang==='grad'?x*PI/200:x;
const fromRad=(x,c)=>c.ang==='deg'?x*180/PI:c.ang==='grad'?x*200/PI:x;
function bad(c,m){if(c.graph)return NaN;fail(m)}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a}
const FN={
  sin:(c,x)=>cl(Math.sin(toRad(x,c))),
  cos:(c,x)=>cl(Math.cos(toRad(x,c))),
  tan:(c,x)=>{const r=toRad(x,c);if(Math.abs(Math.cos(r))<1e-15)return bad(c,'Undefined');return cl(Math.tan(r))},
  asin:(c,x)=>(x<-1||x>1)?bad(c,'Domain error'):fromRad(Math.asin(x),c),
  acos:(c,x)=>(x<-1||x>1)?bad(c,'Domain error'):fromRad(Math.acos(x),c),
  atan:(c,x)=>fromRad(Math.atan(x),c),
  sinh:(c,x)=>Math.sinh(x),cosh:(c,x)=>Math.cosh(x),tanh:(c,x)=>Math.tanh(x),
  asinh:(c,x)=>Math.asinh(x),acosh:(c,x)=>x<1?bad(c,'Domain error'):Math.acosh(x),
  atanh:(c,x)=>(x<=-1||x>=1)?bad(c,'Domain error'):Math.atanh(x),
  ln:(c,x)=>x<=0?bad(c,'Domain error'):Math.log(x),
  log:(c,x)=>x<=0?bad(c,'Domain error'):cl(Math.log10(x)),
  log2:(c,x)=>x<=0?bad(c,'Domain error'):Math.log2(x),
  logb:(c,x,b)=>(x<=0||b<=0||b===1)?bad(c,'Domain error'):Math.log(x)/Math.log(b),
  exp:(c,x)=>Math.exp(x),
  sqrt:(c,x)=>x<0?bad(c,'Invalid input'):Math.sqrt(x),
  cbrt:(c,x)=>Math.cbrt(x),
  root:(c,n,x)=>(x<0&&n%2===0)?bad(c,'Invalid input'):(x<0?-Math.pow(-x,1/n):Math.pow(x,1/n)),
  abs:(c,x)=>Math.abs(x),floor:(c,x)=>Math.floor(x),ceil:(c,x)=>Math.ceil(x),
  round:(c,x,n)=>{const m=Math.pow(10,n||0);return Math.round(x*m)/m},
  sgn:(c,x)=>Math.sign(x),fact:(c,x)=>fact(x,c),
  rand:()=>Math.random(),
  min:(c,...a)=>Math.min(...a),max:(c,...a)=>Math.max(...a),
  pow:(c,a,b)=>Math.pow(a,b),
  gcd:(c,...a)=>a.reduce(gcd),
  lcm:(c,...a)=>a.reduce((x,y)=>x&&y?Math.abs(x*y)/gcd(x,y):0)
};
function ev(n,c){
  switch(n.k){
    case'num':return n.v;
    case'var':return c.vars[n.n];
    case'ans':return c.ans||0;
    case'neg':return -ev(n.e,c);
    case'fact':return fact(ev(n.e,c),c);
    case'pct':return ev(n.e,c)/100;
    case'fn':{
      const f=FN[n.n];if(!f)fail('Unknown "'+n.n+'"');
      return f(c,...n.a.map(a=>ev(a,c)));
    }
    case'bin':{
      const a=ev(n.l,c);
      if(n.o==='+'||n.o==='-'){
        const b=(n.r.k==='pct')?a*ev(n.r.e,c)/100:ev(n.r,c);
        return n.o==='+'?a+b:a-b;
      }
      const b=ev(n.r,c);
      switch(n.o){
        case'*':return a*b;
        case'/':if(b===0){return c.graph?NaN:fail("Can't divide by 0")}return a/b;
        case'^':{const r=Math.pow(a,b);if(isNaN(r)&&!c.graph)fail('Invalid input');return r}
        case'mod':if(b===0)return bad(c,"Can't divide by 0");return((a%b)+b)%b;
        case'P':case'C':{
          if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||b>a)return bad(c,'Invalid input');
          let r=1;
          if(n.o==='P'){for(let i=0;i<b;i++)r*=(a-i)}
          else{const k=Math.min(b,a-b);for(let i=1;i<=k;i++)r=r*(a-k+i)/i;r=Math.round(r)}
          return r;
        }
      }
    }
  }
  fail('Syntax error');
}
function calc(src,o){
  o=o||{};
  const ast=parse(src,o.vars);
  return ev(ast,{ang:o.ang||'deg',ans:o.ans||0,vars:o.vars||{},graph:!!o.graph});
}
function compile(src,ang){
  const ast=parse(src,{x:1});
  return x=>ev(ast,{ang:ang||'rad',ans:0,vars:{x},graph:true});
}

/* ---------- formatting ---------- */
function group(s,mode){
  if(mode==='none')return s;
  const neg=s[0]==='-'?'-':'';if(neg)s=s.slice(1);
  const dot=s.indexOf('.');const ip=dot<0?s:s.slice(0,dot),fp=dot<0?'':s.slice(dot);
  let o;
  if(mode==='indian'&&ip.length>3){o=ip.slice(0,-3).replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+ip.slice(-3)}
  else o=ip.replace(/\B(?=(\d{3})+(?!\d))/g,',');
  return neg+o+fp;
}
function fmt(v,o){
  o=o||{};const prec=o.prec||12;
  if(typeof v!=='number'||isNaN(v))return 'Error';
  if(!isFinite(v))return v>0?'∞':'-∞';
  if(v===0)return '0';
  const a=Math.abs(v);
  if(a>=1e15||a<1e-6){
    let[m,e]=v.toExponential(Math.min(prec-1,14)).split('e');
    if(m.indexOf('.')>=0)m=m.replace(/0+$/,'').replace(/\.$/,'');
    return m+'E'+(+e);
  }
  let s;
  if(Number.isInteger(v))s=String(v);
  else{
    s=String(Number(v.toPrecision(prec)));
    if(/e/i.test(s))s=Number(v.toPrecision(prec)).toFixed(14).replace(/0+$/,'').replace(/\.$/,'');
  }
  return group(s,o.group||'intl');
}
/* raw (ungrouped) string that the parser can read back */
function raw(v,prec){return fmt(v,{prec:prec||12,group:'none'})}

/* ---------- number to words ---------- */
const ON=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function b1000(n){
  let s='';
  if(n>=100){s=ON[Math.floor(n/100)]+' hundred';n%=100;if(n)s+=' and '}
  if(n>=20){s+=TN[Math.floor(n/10)];if(n%10)s+='-'+ON[n%10]}
  else if(n>0||!s)s+=ON[n];
  return s;
}
function intl(n){
  if(n<1000)return b1000(n);
  const sc=[[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']];
  let out=[];
  for(const[v,w]of sc){if(n>=v){out.push(b1000(Math.floor(n/v))+' '+w);n%=v}}
  if(n>0)out.push(b1000(n));
  return out.join(' ');
}
function indian(n){
  if(n<1000)return b1000(n);
  if(n<1e5)return b1000(Math.floor(n/1000))+' thousand'+(n%1000?' '+b1000(n%1000):'');
  if(n<1e7)return b1000(Math.floor(n/1e5))+' lakh'+(n%1e5?' '+indian(n%1e5):'');
  const c=Math.floor(n/1e7);
  return (c>=1e7?indian(c):b1000(c))+' crore'+(n%1e7?' '+indian(n%1e7):'');
}
function words(v,mode){
  if(typeof v!=='number'||!isFinite(v)||Math.abs(v)>=1e15)return '';
  const neg=v<0;v=Math.abs(v);
  let s=Number(v.toPrecision(15)).toString();
  if(/e/i.test(s))return '';
  const[ip,fp]=s.split('.');
  let w=(mode==='indian'?indian:intl)(parseInt(ip,10));
  if(fp)w+=' point '+fp.slice(0,10).split('').map(d=>ON[+d]).join(' ');
  return (neg?'minus ':'')+w;
}

/* ---------- programmer (BigInt) maths ---------- */
function progEval(src,base,bits){
  const re=/\s*(AND|OR|XOR|NOT|MOD|<<|>>|[-+*\/()]|[0-9A-F]+)/y;
  const tk=[];re.lastIndex=0;let m;
  const s=String(src).trim();
  while(re.lastIndex<s.length&&(m=re.exec(s)))tk.push(m[1]);
  if(re.lastIndex<s.length&&!/^\s*$/.test(s.slice(re.lastIndex)))fail('Syntax error');
  let p=0;const B=BigInt(base);
  const peek=()=>tk[p];
  function num(t){
    let v=0n;
    for(const ch of t){const d=parseInt(ch,16);if(d>=base)fail('Invalid digit');v=v*B+BigInt(d)}
    return v;
  }
  function or(){let l=xor();while(peek()==='OR'){p++;l|=xor()}return l}
  function xor(){let l=and();while(peek()==='XOR'){p++;l^=and()}return l}
  function and(){let l=shift();while(peek()==='AND'){p++;l&=shift()}return l}
  function shift(){
    let l=add();
    for(;;){const t=peek();if(t==='<<'){p++;l<<=add()}else if(t==='>>'){p++;l>>=add()}else break}
    return l;
  }
  function add(){
    let l=mul();
    for(;;){const t=peek();if(t==='+'){p++;l+=mul()}else if(t==='-'){p++;l-=mul()}else break}
    return l;
  }
  function mul(){
    let l=un();
    for(;;){
      const t=peek();
      if(t==='*'){p++;l*=un()}
      else if(t==='/'||t==='MOD'){p++;const r=un();if(r===0n)fail("Can't divide by 0");l=t==='/'?l/r:l%r}
      else break;
    }
    return l;
  }
  function un(){
    const t=peek();
    if(t==='NOT'){p++;return ~un()}
    if(t==='-'){p++;return -un()}
    if(t==='+'){p++;return un()}
    return prim();
  }
  function prim(){
    const t=peek();
    if(t===undefined)fail('Incomplete expression');
    if(t==='('){p++;const v=or();if(peek()===')')p++;return v}
    if(/^[0-9A-F]+$/.test(t)){p++;return num(t)}
    fail('Syntax error');
  }
  const v=or();
  if(p<tk.length)fail('Syntax error');
  return BigInt.asIntN(bits,v);
}
function toBase(v,base,bits){
  if(base===10)return BigInt.asIntN(bits,v).toString(10);
  return BigInt.asUintN(bits,v).toString(base).toUpperCase();
}

root.E={calc,compile,fmt,raw,group,words,progEval,toBase,tokenize};
if(typeof module!=='undefined')module.exports=root.E;
})(typeof window!=='undefined'?window:globalThis);
