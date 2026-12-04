/* ATS timetable solver + validator (shared by the page, the web worker and tests) */
(function(root){
'use strict';
/* model:
 cfg:{periods:[8,8,8,8,4], dblStarts:[1,4,7], maxSubjDay:2, maxTeachDay:7, maxRun:0}
 teachers:{name:{off:[[d,p],...], maxDay:n|null}}
 cards:[{id,c,parts:[{t,s,r}],n,dbl,fix:[[d,p,s]],maxDay:null}]
 result: lessons [{card,d,p,s}]
*/
const keyOf=c=>c.c+'|'+c.parts.map(p=>p.s).sort().join('+');
/* قواعد مخصّصة: noSlot = مادة لا تُدرَّس في حصص/أيام معيّنة · maxRun = أقصى حصص متتالية للمعلّم */
const ruleHit=(r,c)=>{const q=String(r.subj||'').trim().toUpperCase();const tq=String(r.t||'').trim();if(q&&!c.parts.some(p=>String(p.s||'').toUpperCase().startsWith(q)))return false;if(r.cls&&!String(c.c).toUpperCase().startsWith(String(r.cls).toUpperCase()))return false;if(tq&&!c.parts.some(p=>p.t===tq))return false;return true};
const noSlotRules=M=>(M.rules||[]).filter(r=>r.k==='noSlot'&&r.on!==false);
const runMax=(M,t)=>{let n=0;(M.rules||[]).forEach(r=>{if(r.k==='maxRun'&&r.on!==false&&r.n>0&&(!r.t||r.t===t))n=n?Math.min(n,r.n):r.n});return n};
const slotBanned=(rs,d,p)=>rs.some(r=>(!r.days||!r.days.length||r.days.includes(d))&&(!r.periods||!r.periods.length||r.periods.includes(p)));
function prep(M){
 const P=M.cfg.periods,MP=Math.max(...P),ND=P.length;
 const off={};Object.entries(M.teachers||{}).forEach(([n,t])=>{const s=new Set();(t.off||[]).forEach(([d,p])=>s.add(d*MP+p-1));off[n]=s});
 const items=[];
 M.cards.forEach(c=>{
  const tl=[...new Set(c.parts.map(p=>p.t).filter(Boolean))],rl=[...new Set(c.parts.map(p=>p.r).filter(Boolean))];
  const spans=[];if(c.fix&&c.fix.length)c.fix.forEach(f=>spans.push(f[2]));else{for(let i=0;i<(c.dbl||0);i++)spans.push(2);for(let i=0;i<(c.n||0)-2*(c.dbl||0);i++)spans.push(1)}
  const NS=noSlotRules(M).filter(r=>ruleHit(r,c));
  spans.forEach((s,k)=>{const dom=[];
   const fx=c.fix&&c.fix.length?c.fix[k]:null;
   for(let d=0;d<ND;d++)for(let p=1;p+s-1<=P[d];p++){
    if(fx&&(fx[0]!==d||fx[1]!==p))continue;
    if(!fx&&s>1&&M.cfg.dblStarts&&M.cfg.dblStarts.length&&!M.cfg.dblStarts.includes(p))continue;
    let ok=true;for(let q=0;q<s&&ok;q++){const sl=d*MP+p-1+q;if(!fx&&NS.length&&slotBanned(NS,d,p+q)){ok=false;break}for(const t of tl)if(off[t]&&off[t].has(sl)){ok=false;break}}
    if(ok)dom.push(d*MP+p-1)}
   items.push({i:items.length,card:c,key:keyOf(c),s,tl,rl,dom,fixed:!!fx,v:-1})})});
 return {P,MP,ND,items};
}
function solve(M,opt){
 opt=opt||{};const maxIt=opt.maxIt||400000,seed0=opt.seed||1;let rs=seed0>>>0||1;const rnd=()=>{rs^=rs<<13;rs>>>=0;rs^=rs>>>17;rs^=rs<<5;rs>>>=0;return rs/4294967296};
 const {P,MP,ND,items}=prep(M);const cfg=M.cfg;
 const tMax=n=>{const t=(M.teachers||{})[n];return t&&t.maxDay?t.maxDay:(cfg.maxTeachDay||99)};
 const kMax=it=>it.card.maxDay||cfg.maxSubjDay||99;
 const T=new Map(),C=new Map(),R=new Map(),KD=new Map(),TD=new Map();
 const g=(m,k)=>{let a=m.get(k);if(!a){a=new Int32Array(ND*MP).fill(-1);m.set(k,a)}return a};
 const gl=(m,k)=>{let a=m.get(k);if(!a){a=[];for(let d=0;d<ND;d++)a.push([]);m.set(k,a)}return a};
 const bad=[];items.forEach(it=>{if(!it.dom.length)bad.push(it)});
 if(bad.length)return {ok:false,reason:'empty-domain',bad:bad.map(it=>({card:it.card.id,c:it.card.c,s:it.s,t:it.tl})),lessons:[]};
 const assign=(it,v)=>{it.v=v;const d=Math.floor(v/MP);for(let q=0;q<it.s;q++){const sl=v+q;it.tl.forEach(t=>g(T,t)[sl]=it.i);g(C,it.card.c)[sl]=it.i;it.rl.forEach(r=>g(R,r)[sl]=it.i)}
  gl(KD,it.key)[d].push(it.i);it.tl.forEach(t=>gl(TD,t)[d].push(it.i))};
 const unassign=it=>{const v=it.v;if(v<0)return;const d=Math.floor(v/MP);for(let q=0;q<it.s;q++){const sl=v+q;it.tl.forEach(t=>{const a=g(T,t);if(a[sl]===it.i)a[sl]=-1});const a=g(C,it.card.c);if(a[sl]===it.i)a[sl]=-1;it.rl.forEach(r=>{const b=g(R,r);if(b[sl]===it.i)b[sl]=-1})}
  const k=gl(KD,it.key)[d];k.splice(k.indexOf(it.i),1);it.tl.forEach(t=>{const x=gl(TD,t)[d];x.splice(x.indexOf(it.i),1)});it.v=-1};
 const per=ids=>ids.reduce((a,j)=>a+items[j].s,0);
 const conflicts=(it,v)=>{const S=new Set();const d=Math.floor(v/MP);
  for(let q=0;q<it.s;q++){const sl=v+q;for(const t of it.tl){const x=g(T,t)[sl];if(x>=0)S.add(x)}const y=g(C,it.card.c)[sl];if(y>=0)S.add(y);for(const r of it.rl){const z=g(R,r)[sl];if(z>=0)S.add(z)}}
  const kd=gl(KD,it.key)[d].filter(j=>!S.has(j));let over=per(kd)+it.s-kMax(it);if(over>0){const L=kd.slice().sort((a,b)=>items[a].fixed-items[b].fixed||rnd()-.5);for(const j of L){if(over<=0)break;S.add(j);over-=items[j].s}}
  for(const t of it.tl){const mr=runMax(M,t);if(!mr)continue;const a=g(T,t);const occ=q=>{const x=a[d*MP+q-1];return q>=v%MP+1&&q<v%MP+1+it.s?it.i:(x>=0&&!S.has(x)?x:-1)};
   for(let guard=0;guard<20;guard++){let lo=v%MP+1,hi=lo+it.s-1;while(lo>1&&occ(lo-1)>=0)lo--;while(hi<P[d]&&occ(hi+1)>=0)hi++;if(hi-lo+1<=mr)break;
    const left=v%MP+1-lo,right=hi-(v%MP+it.s);const q=left>=right?lo:hi;const j=occ(q);if(j<0||j===it.i)break;if(items[j].fixed){S.add(j);break}S.add(j)}}
  for(const t of it.tl){const td=gl(TD,t)[d].filter(j=>!S.has(j));let o=per(td)+it.s-tMax(t);if(o>0){const L=td.slice().sort((a,b)=>items[a].fixed-items[b].fixed||rnd()-.5);for(const j of L){if(o<=0)break;S.add(j);o-=items[j].s}}}
  return S};
 const soft=(it,v)=>{const d=Math.floor(v/MP),p=v%MP+1;let c=0;const kd=gl(KD,it.key)[d];c+=kd.length*3;
  // spread: same card on adjacent days a little worse
  const prev=d>0?gl(KD,it.key)[d-1].length:0,next=d<ND-1?gl(KD,it.key)[d+1].length:0;c+=(prev+next)*0.5;
  // teachers: prefer compact days (touching an existing lesson)
  for(const t of it.tl){const a=g(T,t);const near=(p>1&&a[v-1]>=0)||(p+it.s<=P[d]&&a[v+it.s]>=0);if(!near&&gl(TD,t)[d].length)c+=0.4}
  return c};
 // fixed first
 const queue=items.filter(it=>it.fixed);const rest=items.filter(it=>!it.fixed);
 queue.forEach(it=>{const S=conflicts(it,it.dom[0]);S.forEach(j=>unassign(items[j]));assign(it,it.dom[0])});
 const unas=new Set(rest.map(it=>it.i));const hist=new Float64Array(items.length);
 const tabu=new Map();let it_=0,best=Infinity,bestSol=null;
 const pick=()=>{let bi=-1,bs=Infinity;let n=0;for(const j of unas){const x=items[j];const sc=x.dom.length/(x.s*(1+x.tl.length))-hist[j]*0.6+rnd()*0.3;if(sc<bs){bs=sc;bi=j}if(++n>200&&bi>=0&&rnd()<0.02)break}return items[bi]};
 while(unas.size&&it_<maxIt){it_++;
  const x=pick();let bv=-1,bc=Infinity,bS=null;
  for(const v of x.dom){if(tabu.get(x.i)===v&&x.dom.length>1)continue;const S=conflicts(x,v);let fixedHit=false;let w=0;S.forEach(j=>{if(items[j].fixed)fixedHit=true;w+=1+hist[j]});if(fixedHit)continue;const c=w*10+soft(x,v)+rnd()*2;if(c<bc){bc=c;bv=v;bS=S}}
  if(bv<0){hist[x.i]+=1;continue}
  bS.forEach(j=>{const y=items[j];tabu.set(y.i,y.v);unassign(y);unas.add(j);hist[j]+=1});
  assign(x,bv);unas.delete(x.i);
  if(unas.size<best){best=unas.size;if(opt.onProgress&&it_%50===0)opt.onProgress({it:it_,left:unas.size,total:items.length})}
  if(opt.onProgress&&it_%2000===0)opt.onProgress({it:it_,left:unas.size,total:items.length});
 }
 const lessons=items.filter(x=>x.v>=0).map(x=>({card:x.card.id,d:Math.floor(x.v/MP),p:x.v%MP+1,s:x.s}));
 return {ok:unas.size===0,left:[...unas].map(j=>({card:items[j].card.id,c:items[j].card.c,t:items[j].tl,s:items[j].s})),lessons,iterations:it_};
}
/* independent validator: returns list of errors (Arabic + English) */
function validate(M,lessons){
 const E=[];const P=M.cfg.periods,ND=P.length;const cards=new Map(M.cards.map(c=>[c.id,c]));
 const T=new Map(),C=new Map(),R=new Map(),cnt=new Map(),KD=new Map(),TD=new Map();
 const add=(m,k,v)=>{let a=m.get(k);if(!a){a=[];m.set(k,a)}a.push(v)};
 lessons.forEach(L=>{const c=cards.get(L.card);if(!c){E.push({k:'card',m:'حصة لبطاقة غير موجودة · unknown card '+L.card});return}
  if(L.d<0||L.d>=ND||L.p<1||L.p+L.s-1>P[L.d])E.push({k:'slot',m:`${c.c}: حصة خارج اليوم الدراسي · outside school day`,c:c.c});
  if(L.s>1&&M.cfg.dblStarts&&M.cfg.dblStarts.length&&!M.cfg.dblStarts.includes(L.p)&&!(c.fix&&c.fix.length))E.push({k:'dbl',m:`${c.c} ${c.parts.map(p=>p.s).join('+')}: حصة مزدوجة تبدأ في الحصة ${L.p} (غير مسموح) · double starts at P${L.p}`,c:c.c});
  cnt.set(c.id,(cnt.get(c.id)||0)+L.s);
  const tl=[...new Set(c.parts.map(p=>p.t).filter(Boolean))],rl=[...new Set(c.parts.map(p=>p.r).filter(Boolean))];
  for(let q=0;q<L.s;q++){const k=L.d+'|'+(L.p+q);tl.forEach(t=>{add(T,t+'|'+k,c);const o=(M.teachers[t]||{}).off||[];if(o.some(x=>x[0]===L.d&&x[1]===L.p+q))E.push({k:'off',m:`${t}: حصة في وقت غير متاح (${['الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'][L.d]||L.d} ح${L.p+q}) · unavailable slot`,t})});add(C,c.c+'|'+k,c);rl.forEach(r=>add(R,r+'|'+k,c))}
  const kk=keyOf(c)+'|'+L.d;KD.set(kk,(KD.get(kk)||0)+L.s);tl.forEach(t=>{const x=t+'|'+L.d;TD.set(x,(TD.get(x)||0)+L.s)});
  if(c.fix&&c.fix.length&&!c.fix.some(f=>f[0]===L.d&&f[1]===L.p&&f[2]===L.s))E.push({k:'fix',m:`${c.c}: حصة مثبّتة نُقلت من مكانها · fixed lesson moved`,c:c.c})});
 const dn=['الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];const sk=k=>{const [d,p]=k.split('|').slice(-2);return (dn[+d]||d)+' ح'+p};
 T.forEach((v,k)=>{if(v.length>1){const t=k.split('|')[0];E.push({k:'teacher',m:`تعارض للمعلم ${t} يوم ${sk(k)}: ${v.map(c=>c.c).join(' / ')} · teacher clash`,t})}});
 C.forEach((v,k)=>{if(v.length>1){const c=k.split('|')[0];E.push({k:'class',m:`تعارض للشعبة ${c} يوم ${sk(k)}: ${v.map(x=>x.parts.map(p=>p.s).join('+')).join(' / ')} · class clash`,c})}});
 R.forEach((v,k)=>{if(v.length>1&&new Set(v.map(c=>c.id)).size>1){const r=k.split('|')[0];E.push({k:'room',m:`القاعة ${r} محجوزة مرتين يوم ${sk(k)} · room clash`,r})}});
 M.cards.forEach(c=>{const need=c.fix&&c.fix.length?c.fix.reduce((a,f)=>a+f[2],0):c.n;const got=cnt.get(c.id)||0;if(got!==need)E.push({k:'count',m:`${c.c} ${c.parts.map(p=>p.s+' ('+p.t+')').join(' + ')}: ${got} من ${need} حصص · ${got}/${need} periods placed`,c:c.c})});
 KD.forEach((v,k)=>{const parts=k.split('|');const c=M.cards.find(x=>keyOf(x)===parts.slice(0,-1).join('|'));const mx=(c&&c.maxDay)||M.cfg.maxSubjDay||99;if(v>mx)E.push({k:'subjday',m:`${parts[0]} ${parts[1]}: ${v} حصص في يوم ${dn[+parts[2]]} (الحد ${mx}) · too many per day`,c:parts[0]})});
 TD.forEach((v,k)=>{const [t,d]=k.split('|');const mx=((M.teachers[t]||{}).maxDay)||M.cfg.maxTeachDay||99;if(v>mx)E.push({k:'tday',m:`${t}: ${v} حصص يوم ${dn[+d]} (الحد ${mx}) · too many per day`,t})});
 const NS=noSlotRules(M);if(NS.length)lessons.forEach(L=>{const c=cards.get(L.card);if(!c||(c.fix&&c.fix.length))return;NS.forEach(r=>{if(!ruleHit(r,c))return;for(let q=0;q<L.s;q++)if(slotBanned([r],L.d,L.p+q)){E.push({k:'rule',m:`${c.c} ${c.parts.map(p=>p.s).join('+')}: يخالف القاعدة «${r.label||('لا '+r.subj+' في الحصص '+(r.periods||[]).join('،'))}» (${dn[L.d]} ح${L.p+q})`,c:c.c});break}})});
 const tsl=new Map();lessons.forEach(L=>{const c=cards.get(L.card);if(!c)return;new Set(c.parts.map(p=>p.t).filter(Boolean)).forEach(t=>{for(let q=0;q<L.s;q++){const k=t+'|'+L.d;if(!tsl.has(k))tsl.set(k,new Set());tsl.get(k).add(L.p+q)}})});
 tsl.forEach((set,k)=>{const [t,d]=k.split('|');const mr=runMax(M,t);if(!mr)return;let run=0,best=0;for(let p=1;p<=P[+d];p++){run=set.has(p)?run+1:0;best=Math.max(best,run)}if(best>mr)E.push({k:'run',m:`${t}: ${best} حصص متتالية يوم ${dn[+d]} (الحد ${mr})`,t})});
 return E;
}
const api={prep,solve,validate,keyOf};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TTS=api;
if(typeof self!=='undefined'&&typeof window==='undefined'&&typeof importScripts==='function'){self.onmessage=e=>{const {M,seed,maxIt}=e.data;const r=solve(M,{seed,maxIt,onProgress:p=>self.postMessage({type:'p',p})});self.postMessage({type:'done',r})}}
})(typeof window!=='undefined'?window:this);
