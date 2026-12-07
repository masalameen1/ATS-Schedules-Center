/* ===== منشئ جدول الحصص · Timetable builder (owner only) + نشر الجدول للجميع ===== */
(function(){
'use strict';
const PUB='coord/ttpub',DRAFT='coord/ttbuild',LK='tt_builder_draft',CK='tt_pubtt';
const DN=['الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],DE=['Mon','Tue','Wed','Thu','Fri'];
const E=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);

/* ---------- 1) كل الزوار: متابعة الجدول المنشور وتطبيقه ---------- */
function watchPub(){
 if(!window.__pubDoc){setTimeout(watchPub,1500);return}
 try{window.__pubDoc(PUB).onSnapshot(o=>{let cur=null;try{cur=JSON.parse(localStorage.getItem(CK)||'null')}catch(e){}
  if(cur&&cur.preview)return; /* وضع المعاينة عند المالك: لا مزامنة حتى ينهيها */
  const curV=cur&&cur.v||0;
  if(o&&o.v&&Array.isArray(o.t)&&!o.off){if(o.v!==curV){try{localStorage.setItem(CK,JSON.stringify({v:o.v,t:o.t,c:o.c||{},cn:o.cn||{}}))}catch(e){return}reloadOnce('p'+o.v)}}
  else if(curV&&(!o||o.off)){try{localStorage.removeItem(CK)}catch(e){}reloadOnce('off'+(o&&o.v||0))}
 },()=>{})}catch(e){}
}
function reloadOnce(tag){try{if(sessionStorage.getItem('tt_pubrl')===tag)return;sessionStorage.setItem('tt_pubrl',tag)}catch(e){}if(document.querySelector('#ttb.on'))return;setTimeout(()=>location.reload(),300)}
setTimeout(watchPub,800);
/* أعداد الطلاب للشعب من الجدول المنشور/المعاينة */
(function(){try{const o=JSON.parse(localStorage.getItem(CK)||'null');if(o&&o.cn&&window.__CLSN)Object.entries(o.cn).forEach(([k,n])=>{if(+n>0)window.__CLSN[k]=+n})}catch(e){}})();
/* تنسيق أخفّ لمرشّحات جدول المعلّمين: مساحة أقلّ وأزرار متجاورة */
(function(){const st=document.createElement('style');st.id='ttCompact';st.textContent=`
#v_teachers section.card:has(#fT){display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 14px!important;margin-bottom:10px!important}
#v_teachers section.card:has(#fT)>h2.sec{display:none}
#v_teachers section.card:has(#fT)>.row{margin:0!important;gap:6px 8px!important;align-items:flex-end}
#v_teachers section.card:has(#fT)>.row:first-of-type{flex:1 1 100%}
#v_teachers section.card:has(#fT) label.f{font-size:11.5px!important;gap:2px!important;min-width:110px!important;flex:1 1 120px!important;line-height:1.3}
#v_teachers section.card:has(#fT) label.f:first-child{flex:2 1 260px!important}
#v_teachers section.card:has(#fT) #tcnt{display:none}
#v_teachers section.card:has(#fT) select,#v_teachers section.card:has(#fT) input{padding:5px 9px!important;font-size:13.5px!important;border-radius:10px!important;min-height:0!important}
#v_teachers section.card:has(#fT) label.f{display:flex!important;flex-direction:column!important;justify-content:flex-end!important;align-self:stretch}
#v_teachers section.card:has(#fT) .tnav{display:flex!important;gap:4px!important;align-items:stretch!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;outline:0!important}
#v_teachers section.card:has(#fT) .tnav select{flex:1;box-shadow:none!important;outline:0!important}
#v_teachers section.card:has(#fT) select,#v_teachers section.card:has(#fT) input,#v_teachers section.card:has(#fT) .tnav .btn{height:34px!important;min-height:34px!important;max-height:34px!important;box-sizing:border-box!important;margin:0!important;vertical-align:bottom}
#v_teachers section.card:has(#fT) .tnav{height:34px!important;align-items:center!important}
#v_teachers section.card:has(#fT) .tnav .btn{padding:0 10px!important;border-radius:10px!important}
#v_teachers section.card:has(#fT) .chip,#v_teachers section.card:has(#fT) #rs,#v_teachers section.card:has(#fT) .stdBtn{height:30px!important;display:inline-flex!important;align-items:center!important;box-sizing:border-box!important}
#v_teachers section.card:has(#fT)>.row:last-of-type>div>.chips{display:flex!important;align-items:center}
#v_teachers section.card:has(#fT) .stdBtn{margin:0!important;padding:5px 12px!important;font-size:13px!important}
#v_teachers section.card:has(#fT)>.row:last-of-type{flex:1 1 auto;align-items:center}
#v_teachers section.card:has(#fT)>.row:last-of-type>div{display:flex;align-items:center;gap:6px}
#v_teachers section.card:has(#fT) p.lbl{display:none}
#v_teachers section.card:has(#fT) .chips{gap:4px!important;padding:3px!important;border-radius:999px!important}
#v_teachers section.card:has(#fT) .chip{padding:4px 10px!important;font-size:12.5px!important;box-shadow:none!important}
#v_teachers section.card #rs.ttRs{all:unset;box-sizing:border-box;height:34px;padding:0 12px;border-radius:10px;border:1.5px solid #d5deef;background:#fff;color:#4b5a78;font:700 12.5px Cairo,Inter,sans-serif;cursor:pointer;white-space:nowrap;align-self:flex-end;flex:0 0 auto!important}#v_teachers section.card #rs.ttRs:hover{background:#f3f6ff}
#seqList .sqh{align-items:center!important;gap:8px!important}
#seqList .sqh :is(.sqd,.sqs,.sqi,button){height:32px!important;min-height:0!important;display:inline-flex!important;align-items:center!important;gap:5px!important;padding:0 12px!important;margin:0!important;border-radius:999px!important;border:1.5px solid #d5deef!important;background:#fff!important;color:#14213d!important;font:700 13.5px Cairo,Inter,sans-serif!important;box-shadow:none!important;line-height:1!important;vertical-align:middle}
#seqList .sqh .sqs :is(b,em,i){font:inherit!important;font-style:normal!important;color:inherit!important;margin:0!important}
#seqList .sqh .sqs b{font-weight:800!important}
/* ترويسة «مراقبة الاختبارات»: بطاقات وأزرار موحّدة الشكل واللون والحجم وعلى مستوى واحد */
#v_exam .vban.exU .exSt{display:flex!important;flex-wrap:wrap!important;gap:8px!important;align-items:stretch!important}
#v_exam .vban.exU .exSt>div{all:unset;box-sizing:border-box;display:flex!important;flex-direction:column;justify-content:center;gap:2px;min-width:124px;height:60px;padding:6px 14px;border-radius:14px;border:1.5px solid #d5deef;background:#fff;color:#14213d;box-shadow:0 1px 3px rgba(20,30,90,.1);font-family:Cairo,Inter,sans-serif}
#v_exam .vban.exU .exSt>div[hidden],#v_exam .vban.exU .exSt>div:empty{display:none!important}
#v_exam .vban.exU .exSt>div small{all:unset;font:700 13px Cairo,Inter,sans-serif;color:#4b5a78;white-space:nowrap}
#v_exam .vban.exU .exSt>div b{all:unset;font:800 18px Cairo,Inter,sans-serif;color:#14213d;white-space:nowrap}
html body #v_exam .vban.exU .exSt>div,html body #v_exam .vban.exU .exSt>div.nx{background:#fff!important;border:1.5px solid #d5deef!important;color:#14213d!important;box-shadow:0 1px 3px rgba(20,30,90,.1)!important}
html body #v_exam .vban.exU .exSt>div.nx{border-color:#9fb4ea!important;background:#f5f8ff!important}
html body #v_exam .vban.exU .exSt>div small{color:#4b5a78!important}html body #v_exam .vban.exU .exSt>div b{color:#14213d!important}
#v_exam #finBn{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px 10px!important;padding:10px 14px!important;border-radius:16px!important}
#v_exam #finBn>b{font:800 15px Cairo,Inter,sans-serif!important;margin:0!important;white-space:nowrap}
#v_exam #finBn .fnBnC{display:flex;flex-wrap:wrap;gap:6px;margin:0!important;flex:1 1 auto}
#v_exam #finBn :is(.fnBnS,.fnBtn){all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:5px;height:36px;padding:0 14px;border-radius:999px;border:1.5px solid #d5deef;background:#fff;color:#14213d;font:700 14px Cairo,Inter,sans-serif;white-space:nowrap;box-shadow:0 1px 3px rgba(20,30,90,.1)}
#v_exam #finBn .fnBtn{cursor:pointer;margin-inline-start:auto}#v_exam #finBn .fnBtn:hover{background:#f3f6ff;border-color:#9fb4ea}
body.rs #v_teachers>.vban{padding:8px 16px!important;min-height:0!important}
body.rs #v_teachers>.vban :is(img,svg){max-height:56px!important;width:auto!important}
body.rs #v_teachers>.vban h1,body.rs #v_teachers>.vban h2{font-size:22px!important;margin:0!important}
body.rs #stuPick{padding:10px 14px!important;margin-bottom:10px!important;display:grid;gap:6px}
body.rs #stuPick>h2.sec{display:none!important}
body.rs #stuPick .stuSrch{height:36px!important;min-height:0!important;padding:0 12px!important;font-size:14px!important;margin:0!important}
body.rs #stuPick .sprow{display:flex!important;flex-wrap:wrap;align-items:center;gap:5px!important;margin:0!important}
body.rs #stuPick .splb{min-width:44px;font-size:12px!important;font-weight:800;opacity:.75}
body.rs #stuPick .chip,#v_teachers section.card:has(#fT) .chip{height:30px!important;min-height:0!important;padding:0 12px!important;font-size:13px!important;border-radius:999px!important;display:inline-flex!important;align-items:center!important;box-shadow:none!important;margin:0!important}
body.rs #v_teachers>.toolbar{padding:6px 12px!important;margin-bottom:8px!important;min-height:0!important;gap:6px!important}
body.rs #v_teachers>.toolbar button{height:30px!important;min-height:0!important;padding:0 12px!important;font-size:13px!important}
body.rs #finStuBar{padding:6px 12px!important;margin-bottom:8px!important;min-height:0!important}
html body #ovBack{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(15,23,42,.42)!important}
html body.ov #v_teachers.view.ovp{animation:none!important}
#ttEd{padding:8px 14px!important;margin-bottom:10px!important}#ttEd .eh h3{font-size:16px!important}#ttEd .b{padding:5px 11px!important;font-size:13px!important}`;document.head.append(st)})();
/* شريط وضع المعاينة */
(function(){let o=null;try{o=JSON.parse(localStorage.getItem(CK)||'null')}catch(e){}if(!o||!o.preview)return;
 const go=()=>{if(!document.body){setTimeout(go,200);return}const b=document.createElement('div');b.id='ttPrev';b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99995;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px 12px;background:linear-gradient(90deg,#7c3aed,#2563eb);color:#fff;font:800 14px Cairo,sans-serif;direction:rtl;box-shadow:0 4px 16px rgba(0,0,0,.35)';
  b.innerHTML='👁 وضع المعاينة: هذا الجدول لم يُنشر بعد ولا يراه غيرك على هذا الجهاز. <button data-p="pub" style="font:inherit;border:0;border-radius:10px;padding:5px 12px;background:#16a34a;color:#fff;cursor:pointer">📤 انشره للجميع</button><button data-p="end" style="font:inherit;border:0;border-radius:10px;padding:5px 12px;background:#fff;color:#1e3a8a;cursor:pointer">✕ إنهاء المعاينة</button>';
  b.onclick=async e=>{const k=e.target.dataset&&e.target.dataset.p;if(!k)return;
   if(k==='end'){try{localStorage.removeItem(CK)}catch(x){}try{sessionStorage.removeItem('tt_pubrl')}catch(x){}location.reload();return}
   if(!confirm('نشر هذا الجدول لجميع المعلّمين والطلاب الآن؟'))return;
   try{const db=await window.claude.use('db');if(!db)throw new Error('سجّل الدخول أولًا');const v=Date.now();
    try{const s=await db.doc(PUB).get();if(s&&s.exists&&s.data().t)await db.doc('coord/ttpubprev').set(s.data())}catch(x){}
    await db.doc(PUB).set({v,t:o.t,c:o.c||{},cn:o.cn||{},by:'preview'});localStorage.setItem(CK,JSON.stringify({v,t:o.t,c:o.c||{},cn:o.cn||{}}));sessionStorage.setItem('tt_pubrl','p'+v);alert('✓ نُشر الجدول');location.reload()}
   catch(x){alert('تعذّر النشر: '+(x&&(x.code||x.message)||x))}};
  document.body.append(b)};go()})();

/* ---------- 2) المالك فقط: المنشئ ---------- */
/* لمصمّم الموقع فقط (محمد): بريد المالك أو بريده المدرسيّ */
const AT=String.fromCharCode(64),ME=[['mohammad.salamin','actvet.gov.ae'].join(AT)];
const myEm=()=>{let e='';try{e=(typeof TMAIL!=='undefined'&&TMAIL)||''}catch(x){}return String(e||window.__myEm||sessionStorage.getItem('tt_mail')||'').toLowerCase()};
const isOwner=()=>{try{if(sessionStorage.getItem('tt_role')==='student')return false}catch(e){}try{if(window.__isOwner&&window.__isOwner())return true}catch(e){}return ME.includes(myEm())};
let S=null;           // draft state
let RES=null;         // last result {lessons, errors}
let TAB='run',VIEW={k:'c',v:''},MSG='',BUSY=false;

function baseD(){try{return (typeof D!=='undefined')?D:null}catch(e){return null}}
function fromCurrent(){
 const d=baseD();if(!d)return null;
 const occ=new Map();
 d.t.forEach(t=>t.l.forEach(l=>{const k=l[3]+'|'+l[0]+'|'+l[1];let o=occ.get(k);if(!o){o={c:l[3],d:l[0],p:l[1],s:l[2],parts:[]};occ.set(k,o)}o.s=Math.max(o.s,l[2]);o.parts.push({t:t.n,s:l[4]||'',r:l[5]||''})}));
 const cards=new Map();
 for(const o of occ.values()){o.parts.sort((a,b)=>(a.t+a.s).localeCompare(b.t+b.s));const sig=o.c+'#'+o.parts.map(p=>p.t+'|'+p.s+'|'+p.r).join(';');
  let c=cards.get(sig);if(!c){c={id:'k'+(cards.size+1),c:o.c,parts:o.parts,n:0,dbl:0,cur:[]};cards.set(sig,c)}c.n+=o.s;if(o.s===2)c.dbl++;c.cur.push([o.d,o.p,o.s])}
 const list=[...cards.values()];
 // اجتماعات الأقسام (بلا مادة) تُثبَّت في مكانها
 list.forEach(c=>{if(c.parts.every(p=>!p.s))c.fix=c.cur.slice()});
 const per=[0,0,0,0,0];d.t.forEach(t=>t.l.forEach(l=>{per[l[0]]=Math.max(per[l[0]],l[1]+l[2]-1)}));
 const teachers={};d.t.forEach(t=>teachers[t.n]={off:[],maxDay:null});
 const cls={};list.forEach(c=>{if(!cls[c.c])cls[c.c]={n:clsCount(c.c)}});
 return {v:1,classes:cls,rules:[],notes:'',cfg:{periods:per.map(x=>x||8),dblStarts:[1,4,7],maxSubjDay:2,maxTeachDay:7},teachers,cards:list,colors:Object.assign({},d.c||{}),at:Date.now()};
}
/* عدد طلاب الشعبة من بيانات الموقع (مطابقة مرنة لأسماء الشعب) */
function clsCount(c){const M=window.__CLSN||{};if(M[c]>0)return M[c];
 const pr=x=>{x=String(x).replace(/\s+/g,'').toUpperCase();let m=/^A?(\d\d)((?:\[[A-Z]+\])+)\/(\d+)$/.exec(x);if(m)return{g:m[1],t:m[2].slice(1,-1).split(']['),n:m[3]};m=/^(\d\d)([A-Z]+)(\d+)$/.exec(x);if(m)return{g:m[1],t:[m[2]],n:m[3]};return null};
 const a=pr(c);if(!a)return 0;for(const [k,v] of Object.entries(M)){const b=pr(k);if(b&&b.g===a.g&&b.n===a.n&&b.t.length===a.t.length&&b.t.every(x=>a.t.some(y=>y.startsWith(x)||x.startsWith(y))))return v}return 0}
const ensureCls=()=>{S.classes=S.classes||{};classes().forEach(c=>{if(!S.classes[c])S.classes[c]={n:clsCount(c)}});S.rules=S.rules||[]};
const saveLocal=()=>{try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){}};
async function saveCloud(){saveLocal();try{const db=await window.claude.use('db');if(!db)return 'محفوظ على هذا الجهاز فقط';await db.doc(DRAFT).set(S);return 'حُفظت المسودّة ✓'}catch(e){return 'تعذّر الحفظ السحابي ('+(e&&(e.code||e.message)||'?')+')، حُفظت على هذا الجهاز'}}
async function loadDraft(){
 try{const db=await window.claude.use('db');if(db){const s=await db.doc(DRAFT).get();if(s&&s.exists){const o=s.data();if(o&&o.cards)return o}}}catch(e){}
 try{const o=JSON.parse(localStorage.getItem(LK)||'null');if(o&&o.cards)return o}catch(e){}
 return fromCurrent();
}
const uid=()=>'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const classes=()=>[...new Set(S.cards.map(c=>c.c))].sort();
const tnames=()=>Object.keys(S.teachers).sort((a,b)=>a.localeCompare(b));
const rooms=()=>[...new Set(S.cards.flatMap(c=>c.parts.map(p=>p.r)).filter(Boolean))].sort();
const slots=()=>S.cfg.periods.reduce((a,b)=>a+b,0);

/* ---------- فحص قبل الإنشاء ---------- */
function precheck(){
 const W=[],X=[];const tot=slots();
 const cl={};S.cards.forEach(c=>{cl[c.c]=(cl[c.c]||0)+(+c.n||0)});
 Object.entries(cl).forEach(([c,n])=>{if(n>tot)X.push(`الشعبة ${c}: ${n} حصة أسبوعيًا وأيام الأسبوع تتّسع لـ ${tot} فقط`);else if(n<tot&&c!=='DM')W.push(`الشعبة ${c}: ${n} من ${tot} حصة (ستبقى ${tot-n} حصص فارغة في جدولها)`)});
 const tl={};S.cards.forEach(c=>[...new Set(c.parts.map(p=>p.t))].forEach(t=>{tl[t]=(tl[t]||0)+(+c.n||0)}));
 Object.entries(tl).forEach(([t,n])=>{if(!S.teachers[t]){X.push(`المعلم «${t}» غير موجود في قائمة المعلمين`);return}const av=tot-(S.teachers[t].off||[]).length;if(n>av)X.push(`${t}: نصابه ${n} حصة والأوقات المتاحة له ${av} فقط`);const md=S.teachers[t].maxDay||S.cfg.maxTeachDay;if(md&&n>md*S.cfg.periods.length)X.push(`${t}: نصابه ${n} أكبر من الحد اليومي × عدد الأيام`)});
 S.cards.forEach(c=>{const nm=c.c+' '+c.parts.map(p=>p.s).join('+');if(!c.c)X.push('بطاقة بلا شعبة');if(!c.parts.length||c.parts.some(p=>!p.t))X.push(`${nm}: بلا معلم`);if(!(+c.n>0))X.push(`${nm}: عدد الحصص صفر`);if(2*(+c.dbl||0)>(+c.n||0))X.push(`${nm}: عدد الحصص المزدوجة أكبر من المسموح`);
  if(c.fix&&c.fix.length){const f=c.fix.reduce((a,x)=>a+x[2],0);if(f!==+c.n)X.push(`${nm}: الحصص المثبّتة (${f}) لا تساوي عدد الحصص (${c.n})`)}});
 try{const M=model();const mr=t=>{let n=0;(M.rules||[]).forEach(r=>{if(r.k==='maxRun'&&r.on!==false&&r.n>0&&(!r.t||r.t===t))n=n?Math.min(n,r.n):r.n});return n};
  Object.entries(tl).forEach(([t,n])=>{const T=S.teachers[t];if(!T)return;const md=T.maxDay||S.cfg.maxTeachDay||99,r=mr(t);let cap=0;
   S.cfg.periods.forEach((np,d)=>{let run=0,c=0;for(let p=1;p<=np;p++){const off=(T.off||[]).some(o=>o[0]===d&&o[1]===p);if(off||(r&&run>=r)){run=0;continue}run++;c++}cap+=Math.min(c,md)});
   if(n>cap)X.push(`${t}: نصابه ${n} حصة، ووفق القيود (الأوقات غير المتاحة والحدّ اليوميّ${r?' وأقصى '+r+' متتالية':''}) لا يتّسع أسبوعه إلا لـ ${cap}`)})}catch(e){}
 try{const P=TTS.prep(model());P.items.forEach(it=>{if(!it.dom.length)X.push(`${it.card.c} ${it.card.parts.map(p=>p.s).join('+')} (${it.tl.join('، ')}): لا يوجد وقت ممكن لحصة ${it.s===2?'مزدوجة':'مفردة'} — راجع أوقات عدم التوفّر أو بدايات المزدوجة`)})}catch(e){}
 return {W,X:[...new Set(X)]};
}
function model(){return {cfg:S.cfg,teachers:S.teachers,rules:(S.rules||[]),cards:S.cards.map(c=>({id:c.id,c:c.c,parts:c.parts,n:+c.n,dbl:+c.dbl||0,fix:c.fix&&c.fix.length?c.fix:null,maxDay:c.maxDay?+c.maxDay:null}))}}

async function build(){
 if(BUSY)return;const pc=precheck();if(pc.X.length){MSG='✖ صحّح الأخطاء في «الفحص» قبل الإنشاء';TAB='run';paint();return}
 BUSY=true;RES=null;MSG='⏳ جارٍ إنشاء الجدول…';paint();
 const M=model();let best=null;
 for(let k=0;k<12;k++){await new Promise(r=>setTimeout(r,20));const r=TTS.solve(M,{seed:(Date.now()+k*7919)>>>0,maxIt:250000});
  if(!best||r.left.length<best.left.length)best=r;MSG=`⏳ محاولة ${k+1}…`;const m=$('ttbMsg');if(m)m.textContent=MSG;if(r.ok)break}
 const errs=TTS.validate(M,best.lessons);RES={lessons:best.lessons,errors:errs,left:best.left,ok:best.ok&&!errs.length,at:Date.now()};
 RES.stale=false;S.result=RES;saveLocal();BUSY=false;
 MSG=RES.ok?'✓ تمّ إنشاء الجدول دون أيّ خطأ. راجعه ثمّ انشره.':`✖ تعذّر وضع ${best.left.length} حصة دون كسر القيود. خفّف قيدًا أو أعد المحاولة.`;TAB='run';paint();
}

/* ---------- تحويل إلى صيغة ATS ---------- */
function toATS(lessons){
 const by=new Map();const cards=new Map(S.cards.map(c=>[c.id,c]));
 const order=[];const d=baseD();if(d)d.t.forEach(t=>order.push(t.n));tnames().forEach(n=>{if(!order.includes(n))order.push(n)});
 order.forEach(n=>{if(S.teachers[n])by.set(n,[])});
 lessons.forEach(L=>{const c=cards.get(L.card);if(!c)return;c.parts.forEach(p=>{if(!by.has(p.t))by.set(p.t,[]);by.get(p.t).push([L.d,L.p,L.s,c.c,p.s||'',p.r||''])})});
 const t=[];by.forEach((l,n)=>{l.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);t.push({n,l})});
 const col=Object.assign({},S.colors||{});const pal=['#00803d','#cc0000','#3333cc','#ff8000','#0099cc','#990099','#669900','#cc6699','#336666','#996633'];let i=0;classes().forEach(c=>{if(!col[c])col[c]=pal[i++%pal.length]});
 return {t,c:col};
}
async function publish(){
 if(!RES||!RES.ok)return;const errs=TTS.validate(model(),RES.lessons);if(errs.length){MSG='✖ ظهرت أخطاء بعد التعديل، أعد الإنشاء';paint();return}
 if(!confirm('سيظهر الجدول الجديد لجميع المعلمين والطلاب فورًا. هل تريد النشر؟'))return;
 const o=toATS(RES.lessons);const v=Date.now();
 try{const db=await window.claude.use('db');if(!db)throw new Error('سجّل الدخول أولًا');
  let prev=null;try{const s=await db.doc(PUB).get();if(s&&s.exists)prev=s.data()}catch(e){}
  if(prev&&prev.t)try{await db.doc('coord/ttpubprev').set(prev)}catch(e){}
  const cn=clsMap();await db.doc(PUB).set({v,t:o.t,c:o.c,cn,by:'owner',n:RES.lessons.length});
  try{localStorage.setItem(CK,JSON.stringify({v,t:o.t,c:o.c,cn}))}catch(e){}
  S.published=v;saveLocal();MSG='✓ نُشر الجدول. ستُحدَّث صفحات المعلمين والطلاب تلقائيًا.';paint();
 }catch(e){MSG='✖ تعذّر النشر: '+(e&&(e.code||e.message)||e);paint()}
}
const clsMap=()=>{const o={};Object.entries(S.classes||{}).forEach(([k,v])=>{if(v&&+v.n>0)o[k]=+v.n});return o};
function preview(){if(!RES)return;const o=toATS(RES.lessons);try{localStorage.setItem(CK,JSON.stringify({v:'preview',preview:1,t:o.t,c:o.c,cn:clsMap()}));sessionStorage.removeItem('tt_pubrl')}catch(e){MSG='✖ تعذّرت المعاينة';paint();return}location.reload()}
async function unpublish(kind){
 const msg=kind==='prev'?'استرجاع الجدول المنشور السابق؟':'إلغاء الجدول المنشور والعودة إلى الجدول الأصلي في الموقع؟';if(!confirm(msg))return;
 try{const db=await window.claude.use('db');if(!db)throw new Error('سجّل الدخول أولًا');
  if(kind==='prev'){const s=await db.doc('coord/ttpubprev').get();if(!s||!s.exists){MSG='لا يوجد جدول سابق محفوظ';paint();return}const p=s.data();p.v=Date.now();await db.doc(PUB).set(p)}
  else await db.doc(PUB).set({v:Date.now(),off:true});
  MSG='✓ تمّ. ستُحدَّث الصفحات تلقائيًا.';paint()}catch(e){MSG='✖ '+(e&&(e.code||e.message)||e);paint()}
}

/* ---------- Excel ---------- */
const xlsx=()=>window.XLSX?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=res;s.onerror=()=>rej(new Error('تعذّر تحميل مكتبة Excel'));document.head.append(s)});
const dl=async(name,blob)=>{if(window.__dl)return window.__dl(name,blob);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()};
const slotTxt=(d,p,s)=>DE[d]+p+(s>1?'x'+s:'');
function parseSlots(t){const out=[];String(t||'').split(/[\s,،;]+/).filter(Boolean).forEach(x=>{const m=/^(mon|tue|wed|thu|fri|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة)\s*(\d)(?:x(\d))?$/i.exec(x.trim());if(!m)throw new Error('صيغة وقت غير مفهومة: '+x);
 let d=DE.findIndex(z=>z.toLowerCase()===m[1].toLowerCase().slice(0,3));if(d<0)d=DN.indexOf(m[1]);out.push([d,+m[2],+(m[3]||1)])});return out}
async function exportTemplate(){
 await xlsx();const wb=XLSX.utils.book_new();
 const L=[['Class','Teacher','Subject','Room','PeriodsPerWeek','Doubles','Block','MaxPerDay','Fixed']];
 S.cards.forEach(c=>{const blk=c.parts.length>1?c.id:'';c.parts.forEach((p,i)=>L.push([c.c,p.t,p.s,p.r,i?'':c.n,i?'':c.dbl,blk,i?'':(c.maxDay||''),i?'':(c.fix||[]).map(f=>slotTxt(...f)).join(' ')]))});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(L),'Lessons');
 const T=[['Name','MaxPerDay','Unavailable']];tnames().forEach(n=>{const t=S.teachers[n];T.push([n,t.maxDay||'',(t.off||[]).map(x=>slotTxt(x[0],x[1],1)).join(' ')])});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(T),'Teachers');
 const G=[['Key','Value','Help'],['PeriodsPerDay',S.cfg.periods.join(','),'Mon,Tue,Wed,Thu,Fri'],['DoubleStarts',S.cfg.dblStarts.join(','),'periods where a double lesson may start'],['MaxSubjectPerDay',S.cfg.maxSubjDay,'max periods of one subject for one class per day'],['MaxTeacherPerDay',S.cfg.maxTeachDay,'default max periods per teacher per day']];
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(G),'Settings');
 const H=[['تعليمات · How to fill'],['Lessons: سطر لكل (شعبة + معلم + مادة). PeriodsPerWeek = عدد الحصص الأسبوعية، Doubles = كم منها مزدوجة.'],['Block: حصص تُدرَّس معًا في الوقت نفسه للشعبة نفسها (مثل مواد الاختيار أو المجموعات). اكتب الرمز نفسه في كل سطورها، واكتب عدد الحصص في السطر الأول فقط.'],['Fixed: أوقات مثبّتة مثل Fri4 أو Mon1x2 (مزدوجة تبدأ الحصة الأولى). يجب أن يساوي مجموعها عدد الحصص.'],['Teachers: Unavailable = أوقات لا يدرّس فيها المعلم مثل Mon1 Mon2 Thu8. MaxPerDay = حدّه اليومي.']];
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(H),'Help');
 await dl('ATS_Timetable_Data.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}
async function importXlsx(file){
 await xlsx();const wb=XLSX.read(await file.arrayBuffer());const rows=n=>wb.Sheets[n]?XLSX.utils.sheet_to_json(wb.Sheets[n],{defval:''}):null;
 const L=rows('Lessons');if(!L)throw new Error('لا توجد ورقة باسم Lessons');const errs=[];
 const T=rows('Teachers')||[];const G=rows('Settings')||[];
 const ns={v:1,cfg:JSON.parse(JSON.stringify(S.cfg)),teachers:{},cards:[],colors:S.colors||{},at:Date.now()};
 G.forEach(r=>{const k=String(r.Key).trim(),v=String(r.Value).trim();if(k==='PeriodsPerDay')ns.cfg.periods=v.split(/[,\s]+/).map(Number);if(k==='DoubleStarts')ns.cfg.dblStarts=v.split(/[,\s]+/).filter(Boolean).map(Number);if(k==='MaxSubjectPerDay')ns.cfg.maxSubjDay=+v||2;if(k==='MaxTeacherPerDay')ns.cfg.maxTeachDay=+v||7});
 T.forEach((r,i)=>{const n=String(r.Name).trim();if(!n)return;try{ns.teachers[n]={maxDay:+r.MaxPerDay||null,off:parseSlots(r.Unavailable).map(x=>[x[0],x[1]])}}catch(e){errs.push('Teachers سطر '+(i+2)+': '+e.message)}});
 const blocks=new Map();
 L.forEach((r,i)=>{const row=i+2;const c=String(r.Class).trim(),t=String(r.Teacher).trim();if(!c&&!t)return;if(!c||!t){errs.push('Lessons سطر '+row+': الشعبة والمعلم مطلوبان');return}
  if(!ns.teachers[t])ns.teachers[t]={off:[],maxDay:null};
  const part={t,s:String(r.Subject).trim(),r:String(r.Room).trim()};const blk=String(r.Block).trim();
  let card=blk?blocks.get(c+'|'+blk):null;
  if(!card){card={id:uid(),c,parts:[],n:+r.PeriodsPerWeek||0,dbl:+r.Doubles||0,maxDay:+r.MaxPerDay||null};try{const f=parseSlots(r.Fixed);if(f.length)card.fix=f}catch(e){errs.push('Lessons سطر '+row+': '+e.message)}
   if(!(card.n>0))errs.push('Lessons سطر '+row+': PeriodsPerWeek مطلوب');ns.cards.push(card);if(blk)blocks.set(c+'|'+blk,card)}
  card.parts.push(part)});
 if(errs.length)throw new Error(errs.slice(0,12).join('\n'));
 return ns;
}
async function exportResult(){
 if(!RES)return;await xlsx();const o=toATS(RES.lessons);const wb=XLSX.utils.book_new();const P=S.cfg.periods,MP=Math.max(...P);
 const grid=(fill)=>{const A=[['']];for(let p=1;p<=MP;p++)A[0].push('P'+p);DN.slice(0,P.length).forEach((d,i)=>{const r=[d];for(let p=1;p<=MP;p++)r.push(p<=P[i]?fill(i,p):'—');A.push(r)});return A};
 const sn=n=>String(n).replace(/[\\\/\?\*\[\]:]/g,'').slice(0,28);const used=new Set();const nm=n=>{let x=sn(n),k=1;while(used.has(x))x=sn(n).slice(0,25)+'~'+(k++);used.add(x);return x};
 o.t.forEach(t=>{XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(grid((d,p)=>t.l.filter(l=>l[0]===d&&p>=l[1]&&p<l[1]+l[2]).map(l=>l[3]+' '+l[4]+(l[5]?' @'+l[5]:'')).join(' | '))),nm(t.n))});
 classes().forEach(c=>{XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(grid((d,p)=>{const r=[];o.t.forEach(t=>t.l.forEach(l=>{if(l[3]===c&&l[0]===d&&p>=l[1]&&p<l[1]+l[2])r.push(l[4]+' ('+t.n+')'+(l[5]?' @'+l[5]:''))}));return r.join(' | ')})),nm(c))});
 await dl('ATS_New_Timetable.xlsx',new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}

/* ---------- الواجهة ---------- */
const css=`#ttb{position:fixed;inset:0;z-index:99990;display:none;background:rgba(8,12,24,.55);direction:rtl;font-family:Cairo,Tahoma,sans-serif}
#ttb.on{display:flex;align-items:stretch;justify-content:center;padding:12px}
#ttb .tb{background:var(--panel,#fff);color:var(--text,#14213d);border-radius:22px;width:min(1400px,100%);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)}
#ttb .th{display:flex;align-items:center;gap:10px;padding:12px 18px;background:linear-gradient(115deg,var(--k2,#3b7be8),var(--ke,#2358b3));color:#fff}
#ttb .th h3{margin:0;font-size:20px;flex:1}#ttb .th button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:12px;padding:7px 12px;cursor:pointer;font:inherit;font-weight:700}
#ttb .tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--line,#d5deef)}
#ttb .tabs button{font:inherit;font-weight:800;font-size:14px;padding:8px 14px;border-radius:12px;border:1.5px solid var(--line,#d5deef);background:var(--bg,#eef4ff);color:inherit;cursor:pointer}
#ttb .tabs button.on{background:linear-gradient(180deg,var(--k1,#7db0ff),var(--k2,#3b7be8));color:#fff;border-color:transparent}
#ttb .bd{flex:1;overflow:auto;padding:14px 18px 30px}
#ttb .msg{margin:0 18px;padding:8px 12px;border-radius:12px;font-weight:800;background:var(--bg,#eef4ff)}
#ttb .msg:empty{display:none}
#ttb .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0}
#ttb input,#ttb select{font:inherit;font-size:14px;padding:7px 9px;border-radius:10px;border:1.5px solid var(--line,#d5deef);background:var(--bg,#fff);color:inherit}
#ttb input,#ttb select{width:auto;max-width:100%}
#ttb input[type=number]{width:70px}
#ttb .b{font:inherit;font-weight:800;font-size:14px;padding:8px 14px;border-radius:12px;border:1.5px solid var(--line,#d5deef);background:var(--bg,#eef4ff);color:inherit;cursor:pointer}
#ttb .b.go{background:linear-gradient(180deg,#34d399,#16a34a);color:#fff;border-color:transparent;box-shadow:0 3px 0 #0f7a38}
#ttb .b.pr{background:linear-gradient(180deg,var(--k1,#7db0ff),var(--k2,#3b7be8));color:#fff;border-color:transparent}
#ttb .b.dn{background:#fee2e2;color:#b91c1c;border-color:#fca5a5}
#ttb .b[disabled]{opacity:.45;cursor:not-allowed}
#ttb table{border-collapse:collapse;width:100%;font-size:13.5px}
#ttb th{background:var(--bg,#eef4ff);text-align:start;padding:7px;position:sticky;top:0}
#ttb td{padding:5px 7px;border-bottom:1px solid var(--line,#e2e8f0);vertical-align:middle}
#ttb .ltr{direction:ltr;unicode-bidi:isolate}
#ttb .box{border:1.5px solid var(--line,#d5deef);border-radius:16px;padding:12px 14px;margin:10px 0}
#ttb .ok{border-color:#16a34a;background:rgba(22,163,74,.08)}#ttb .bad{border-color:#ef4444;background:rgba(239,68,68,.08)}#ttb .warn{border-color:#f59e0b;background:rgba(245,158,11,.08)}
#ttb ul{margin:6px 0;padding-inline-start:20px;line-height:1.9}
#ttb .grid{display:grid;gap:3px;direction:ltr}
#ttb .gc{border-radius:8px;padding:4px;font-size:12px;min-height:54px;background:var(--bg,#eef4ff);text-align:center;display:flex;flex-direction:column;justify-content:center;line-height:1.3;cursor:pointer}
#ttb .gc.h{background:transparent;font-weight:800;min-height:auto;cursor:default}
#ttb .gc.x{background:repeating-linear-gradient(135deg,transparent 0 6px,rgba(0,0,0,.08) 6px 8px);cursor:default}
#ttb .gc.l{color:#fff;font-weight:700}
#ttb .gc.fx{outline:2.5px solid #f59e0b}
#ttb .off{display:grid;gap:3px;direction:ltr;max-width:520px}
#ttb .off button{font:inherit;font-size:12px;padding:6px 0;border-radius:8px;border:1px solid var(--line,#d5deef);background:#dcfce7;cursor:pointer}
#ttb .off button.x{background:#fecaca;text-decoration:line-through}
#ttb .chip{display:inline-block;padding:1px 8px;border-radius:999px;background:var(--bg,#eef4ff);border:1px solid var(--line,#d5deef);margin:2px;font-size:12.5px}
#ttbBtn{position:fixed;bottom:84px;left:16px;z-index:9000;border:0;border-radius:99px;padding:10px 16px;font:900 14px Cairo,sans-serif;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;box-shadow:0 10px 26px -10px rgba(0,0,0,.6);cursor:pointer}
body[data-pr] #ttbBtn{display:none!important}
@media(max-width:700px){#ttb.on{padding:0}#ttb .tb{border-radius:0}}`;

function ensureBtn(){
 /* لا زرّ عائم: تُفتح الأداة من «⚙ القواعد» داخل جدول المعلمين */
 if(!isOwner()||$('ttbCss'))return;const st=document.createElement('style');st.id='ttbCss';st.textContent=css;document.head.append(st);
}
setInterval(()=>{try{ensureBtn()}catch(e){}},1500);
/* فتح مباشر: أضف #builder إلى رابط الموقع */
const viaHash=()=>{if(!/^#(builder|tt-builder)$/i.test(location.hash))return;const go=()=>{const g=$('gate');if(g&&!g.classList.contains('off')){setTimeout(go,800);return}if(!isOwner())return;ensureBtn();openB()};setTimeout(go,600)};
addEventListener('hashchange',viaHash);viaHash();

let root=null;
async function openB(){
 if(!root){root=document.createElement('div');root.id='ttb';root.innerHTML='<div class="tb"><div class="th"><h3>🧩 إعداد جدول الحصص · Timetable builder</h3><button data-a="save">💾 حفظ المسودّة</button><button data-a="close">✕</button></div><div class="tabs"></div><p class="msg" id="ttbMsg"></p><div class="bd"></div></div>';document.body.append(root);
  root.addEventListener('click',onClick);root.addEventListener('change',onChange)}
 root.classList.add('on');
 if(!S){root.querySelector('.bd').textContent='⏳ تحميل…';S=await loadDraft();if(!S){root.querySelector('.bd').textContent='تعذّر تحميل البيانات';return}RES=S.result||null}
 paint();
}
const TABS=[['run','▶ الإنشاء والفحص'],['teachers','👩‍🏫 المعلّمون وحصصهم'],['classes','🏫 الشعب والطلاب'],['cards','📚 كلّ البطاقات'],['cfg','⚙ القواعد'],['data','📥 استيراد وتصدير'],['pub','📤 النشر']];
function paint(){
 if(!root)return;root.querySelector('.tabs').innerHTML=TABS.map(([k,t])=>`<button data-tab="${k}" class="${TAB===k?'on':''}">${t}</button>`).join('');
 $('ttbMsg').textContent=MSG;const bd=root.querySelector('.bd');
 ensureCls();bd.innerHTML=({run:pRun,cards:pCards,teachers:pTeachers,classes:pClasses,cfg:pCfg,data:pData,pub:pPub}[TAB])();
}
function cellsFor(kind,val){
 const P=S.cfg.periods,MP=Math.max(...P);const cards=new Map(S.cards.map(c=>[c.id,c]));const L=(RES&&RES.lessons)||[];
 const hit=(d,p)=>L.filter(x=>x.d===d&&p>=x.p&&p<x.p+x.s).map(x=>({x,c:cards.get(x.card)})).filter(o=>o.c&&(kind==='c'?o.c.c===val:kind==='t'?o.c.parts.some(p=>p.t===val):o.c.parts.some(p=>p.r===val)));
 let h=`<div class="grid" style="grid-template-columns:90px repeat(${MP},minmax(70px,1fr))"><div class="gc h"></div>`;for(let p=1;p<=MP;p++)h+=`<div class="gc h">${p}</div>`;
 P.forEach((n,d)=>{h+=`<div class="gc h">${DN[d]}</div>`;for(let p=1;p<=MP;p++){if(p>n){h+='<div class="gc x"></div>';continue}const o=hit(d,p);
  if(!o.length){h+='<div class="gc"></div>';continue}
  const col=(S.colors||{})[o[0].c.c]||'#3b7be8';
  h+=`<div class="gc l${o[0].c.fix&&o[0].c.fix.length?' fx':''}" style="background:${col}" data-card="${o[0].c.id}" title="${E(o.map(z=>z.c.c+' · '+z.c.parts.map(q=>q.s+' '+q.t+' '+q.r).join(' + ')).join('\n'))}">${o.map(z=>kind==='c'?z.c.parts.map(q=>E(q.s)+'<br><small>'+E(q.t.split(' ')[0])+'</small>').join('<hr style="margin:2px 0;border:0;border-top:1px solid rgba(255,255,255,.5)">'):E(z.c.c)+'<br><small>'+E(z.c.parts.filter(q=>kind!=='t'||q.t===val).map(q=>q.s+(q.r&&kind!=='r'?' @'+q.r:'')).join(' '))+'</small>').join('<br>')}${o.length>1?' ⚠':''}</div>`}});
 return h+'</div>';
}
function pRun(){
 const pc=precheck();let h='';
 h+=`<div class="box ${pc.X.length?'bad':pc.W.length?'warn':'ok'}"><b>١) فحص البيانات قبل الإنشاء:</b> ${pc.X.length?`<b style="color:#b91c1c">${pc.X.length} خطأ يمنع الإنشاء</b><ul>${pc.X.slice(0,40).map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:'✓ لا توجد أخطاء.'}${pc.W.length?`<details><summary>${pc.W.length} ملاحظة</summary><ul>${pc.W.map(x=>`<li>${E(x)}</li>`).join('')}</ul></details>`:''}
 <div class="row"><span class="chip">${S.cards.length} بطاقة حصص</span><span class="chip">${classes().length} شعبة</span><span class="chip">${tnames().length} معلّم</span><span class="chip">${slots()} حصة في الأسبوع لكل شعبة</span></div></div>`;
 h+=`<div class="row"><button class="b go" data-a="build" ${pc.X.length||BUSY?'disabled':''}>▶ أنشئ الجدول</button>${RES?'<button class="b" data-a="build">🔄 أنشئ نسخة أخرى</button>':''}${RES&&RES.ok&&!RES.stale?'<button class="b pr" data-a="preview">👁 معاينة بتنسيق الموقع</button><button class="b go" data-a="publish">📤 انشر للجميع</button>':''}</div>`;
 if(RES){const e=RES.errors||[];
  if(RES.stale)h+=`<div class="box warn">⚠ عدّلتَ البيانات بعد آخر إنشاء؛ أعد الإنشاء قبل النشر.</div>`;
  h+=`<div class="box ${RES.ok?'ok':'bad'}"><b>٢) نتيجة الفحص النهائي المستقلّ:</b> ${RES.ok?'✓ صفر أخطاء: لا تعارض لأيّ معلّم أو شعبة أو قاعة، وكلّ الأنصبة مكتملة، وكلّ القيود محترمة.':`✖ ${e.length} خطأ`}
  ${e.length?`<ul>${e.slice(0,60).map(x=>`<li>${E(x.m)}</li>`).join('')}</ul>`:''}${RES.left&&RES.left.length?`<p>حصص لم تُوضع: ${RES.left.slice(0,20).map(x=>E(x.c+' ('+x.t.join('، ')+')')).join(' · ')}</p>`:''}</div>`;
  const opts=k=>(k==='c'?classes():k==='t'?tnames():rooms()).map(x=>`<option ${VIEW.v===x?'selected':''}>${E(x)}</option>`).join('');
  if(!VIEW.v)VIEW.v=classes()[0]||'';
  h+=`<div class="box"><b>٣) معاينة:</b><div class="row"><select data-f="vk"><option value="c" ${VIEW.k==='c'?'selected':''}>شعبة</option><option value="t" ${VIEW.k==='t'?'selected':''}>معلّم</option><option value="r" ${VIEW.k==='r'?'selected':''}>قاعة</option></select><select data-f="vv">${opts(VIEW.k)}</select><span style="font-size:12.5px;opacity:.8">اضغط على حصة لتثبيتها في مكانها أو فكّ تثبيتها (الإطار البرتقالي = مثبّتة).</span></div>${cellsFor(VIEW.k,VIEW.v)}</div>`;
 }
 return h;
}
function pCards(){
 const f=(S._f||'').toLowerCase();const list=S.cards.filter(c=>!f||(c.c+' '+c.parts.map(p=>p.t+' '+p.s+' '+p.r).join(' ')).toLowerCase().includes(f));
 const tl=tnames().map(n=>`<option>${E(n)}</option>`).join('');
 let h=`<div class="row"><input data-f="filter" placeholder="🔎 بحث بالشعبة أو المعلّم أو المادة" value="${E(S._f||'')}" style="flex:1;min-width:220px"><button class="b pr" data-a="addcard">＋ بطاقة حصص جديدة</button></div>
 <p style="font-size:13px;opacity:.85">كلّ بطاقة = مادة لشعبة بعدد حصص أسبوعيّ. البطاقة التي فيها أكثر من معلّم تُدرَّس كلّ أجزائها <b>في الوقت نفسه</b> (مجموعات/مواد اختيار). «الحدّ اليوميّ» يغيّر القاعدة العامّة لهذه البطاقة فقط.</p>
 <datalist id="ttbCl">${classes().map(c=>`<option>${E(c)}</option>`).join('')}</datalist><datalist id="ttbT">${tl}</datalist><datalist id="ttbR">${rooms().map(c=>`<option>${E(c)}</option>`).join('')}</datalist>
 <table><tr><th>الشعبة</th><th>المعلّم · المادة · القاعة</th><th>حصص/أسبوع</th><th>منها مزدوجة</th><th>الحدّ اليوميّ</th><th>مثبّتة</th><th></th></tr>`;
 list.slice(0,400).forEach(c=>{h+=`<tr data-card="${c.id}"><td><input class="ltr" list="ttbCl" data-f="c" value="${E(c.c)}" style="width:150px"></td><td>${c.parts.map((p,i)=>`<div class="row" style="margin:2px 0"><input class="ltr" list="ttbT" data-f="pt" data-i="${i}" value="${E(p.t)}" style="width:170px"><input class="ltr" data-f="ps" data-i="${i}" value="${E(p.s)}" placeholder="المادة" style="width:90px"><input class="ltr" list="ttbR" data-f="pr" data-i="${i}" value="${E(p.r)}" placeholder="القاعة" style="width:70px">${c.parts.length>1?`<button class="b" data-a="delpart" data-i="${i}" title="حذف">−</button>`:''}</div>`).join('')}<button class="b" data-a="addpart" style="font-size:12px;padding:3px 8px">＋ معلّم في الوقت نفسه</button></td>
  <td><input type="number" min="0" data-f="n" value="${c.n}"></td><td><input type="number" min="0" data-f="dbl" value="${c.dbl||0}"></td><td><input type="number" min="0" data-f="md" value="${c.maxDay||''}" placeholder="عام"></td>
  <td>${c.fix&&c.fix.length?`<span class="chip ltr">${c.fix.map(x=>slotTxt(...x)).join(' ')}</span><button class="b" data-a="unfix" style="font-size:12px;padding:3px 8px">فكّ</button>`:'—'}</td><td><button class="b dn" data-a="delcard">🗑</button></td></tr>`});
 h+='</table>';if(list.length>400)h+=`<p>يُعرض أوّل ٤٠٠ من ${list.length}؛ استخدم البحث.</p>`;return h;
}
function pTeachers(){
 const P=S.cfg.periods,MP=Math.max(...P);const sel=S._t&&S.teachers[S._t]?S._t:tnames()[0];S._t=sel;
 const load={};S.cards.forEach(c=>[...new Set(c.parts.map(p=>p.t))].forEach(t=>load[t]=(load[t]||0)+(+c.n||0)));
 let h=`<div class="row"><input data-f="newt" placeholder="اسم معلّم جديد" class="ltr"><button class="b pr" data-a="addt">＋ إضافة معلّم</button></div><div style="display:grid;grid-template-columns:minmax(220px,320px) 1fr;gap:16px;align-items:start"><div style="max-height:65vh;overflow:auto"><table><tr><th>المعلّم</th><th>النصاب</th><th>غير متاح</th></tr>`;
 tnames().forEach(n=>{const t=S.teachers[n];h+=`<tr data-tn="${E(n)}" style="cursor:pointer;${n===sel?'background:rgba(59,123,232,.14)':''}"><td class="ltr">${E(n)}</td><td>${load[n]||0}</td><td>${(t.off||[]).length||''}</td></tr>`});
 h+='</table></div>';
 if(sel){const t=S.teachers[sel];h+=`<div><h4 class="ltr" style="margin:0 0 8px">${E(sel)}</h4><div class="row">الحدّ الأقصى للحصص في اليوم: <input type="number" min="1" data-f="tmd" value="${t.maxDay||''}" placeholder="${S.cfg.maxTeachDay}"> <button class="b dn" data-a="delt">حذف المعلّم</button></div>
  <p style="margin:6px 0">اضغط على الحصص التي <b>لا يستطيع</b> التدريس فيها (الأحمر = غير متاح):</p><div class="off" style="grid-template-columns:80px repeat(${MP},1fr)"><span></span>${Array.from({length:MP},(_,i)=>`<b style="text-align:center">${i+1}</b>`).join('')}`;
  P.forEach((n,d)=>{h+=`<b>${DN[d]}</b>`;for(let p=1;p<=MP;p++){if(p>n){h+='<span></span>';continue}const x=(t.off||[]).some(o=>o[0]===d&&o[1]===p);h+=`<button data-a="off" data-d="${d}" data-p="${p}" class="${x?'x':''}">${p}</button>`}});
  h+=`</div><div class="row"><button class="b" data-a="offday" data-v="1">كلّ اليوم غير متاح…</button><button class="b" data-a="offclear">مسح كلّ القيود</button></div>`;
  const my=S.cards.filter(c=>c.parts.some(p=>p.t===sel));const tot=my.reduce((a,c)=>a+(+c.n||0),0);
  h+=`<h4 style="margin:14px 0 6px">📚 حصص المعلّم وشعبه — النصاب: ${tot} حصة أسبوعيًا</h4><datalist id="ttbCl">${classes().map(c=>`<option>${E(c)}</option>`).join('')}</datalist><datalist id="ttbR">${rooms().map(c=>`<option>${E(c)}</option>`).join('')}</datalist>
  <table><tr><th>الشعبة</th><th>عدد الطلاب</th><th>المادة</th><th>القاعة</th><th>حصص/أسبوع</th><th>منها مزدوجة</th><th></th></tr>`;
  my.forEach(c=>{const i=c.parts.findIndex(p=>p.t===sel);const p=c.parts[i];const oth=c.parts.filter(q=>q.t!==sel).map(q=>q.t);
   h+=`<tr data-card="${c.id}"><td><input class="ltr" list="ttbCl" data-f="c" value="${E(c.c)}" style="width:140px">${oth.length?`<br><small>⇄ في الوقت نفسه مع: ${E(oth.join('، '))}</small>`:''}</td><td>${(S.classes[c.c]||{}).n||'—'}</td><td><input class="ltr" data-f="ps" data-i="${i}" value="${E(p.s)}" style="width:90px"></td><td><input class="ltr" list="ttbR" data-f="pr" data-i="${i}" value="${E(p.r)}" style="width:80px"></td><td><input type="number" min="0" data-f="n" value="${c.n}"></td><td><input type="number" min="0" data-f="dbl" value="${c.dbl||0}"></td><td><button class="b dn" data-a="delcard">🗑</button></td></tr>`});
  h+=`<tr class="ntl"><td><input class="ltr" list="ttbCl" data-f="ntc" placeholder="الشعبة" style="width:140px"></td><td></td><td><input class="ltr" data-f="nts" placeholder="المادة" style="width:90px"></td><td><input class="ltr" list="ttbR" data-f="ntr" placeholder="القاعة" style="width:80px"></td><td><input type="number" min="1" data-f="ntn" value="2"></td><td><input type="number" min="0" data-f="ntd" value="0"></td><td><button class="b pr" data-a="addtl">＋ إضافة</button></td></tr></table></div>`}
 return h+'</div>';
}
function pClasses(){
 const per={},tch={};S.cards.forEach(c=>{per[c.c]=(per[c.c]||0)+(+c.n||0);(tch[c.c]=tch[c.c]||new Set());c.parts.forEach(p=>tch[c.c].add(p.t))});
 const L=[...new Set(Object.keys(S.classes).concat(classes()))].sort();
 let h=`<p style="font-size:13px;opacity:.85">عدد الطلاب يظهر في جدول المعلّمين (👥) بعد النشر. الحصص الأسبوعيّة تُحسب من حصص المعلّمين.</p><table><tr><th>الشعبة</th><th>عدد الطلاب</th><th>حصص/أسبوع</th><th>المعلّمون</th></tr>`;
 L.forEach(c=>{const n=per[c]||0;h+=`<tr><td class="ltr">${E(c)}</td><td><input type="number" min="0" data-f="cn" data-cl="${E(c)}" value="${(S.classes[c]||{}).n||''}"></td><td>${n}${n!==slots()&&c!=='DM'?` <small style="color:#b45309">(من ${slots()})</small>`:''}</td><td>${tch[c]?tch[c].size:0}</td></tr>`});
 return h+`<tr><td><input class="ltr" data-f="ncl" placeholder="شعبة جديدة مثل A10[AIM]/3" style="width:180px"></td><td><input type="number" min="0" data-f="ncn" placeholder="الطلاب"></td><td colspan="2"><button class="b pr" data-a="addcls">＋ إضافة شعبة</button></td></tr></table>`;
}
const ruleTxt=r=>r.k==='noSlot'?`لا تُدرَّس ${r.subj||'(أيّ مادة)'}${r.cls?' للشعب '+r.cls+'…':''} في ${r.periods&&r.periods.length?'الحصص '+r.periods.join('، '):'أيّ حصة'}${r.days&&r.days.length?' يوم '+r.days.map(d=>DN[d]).join('، '):''}`:r.k==='maxRun'?`لا يدرّس ${r.t||'أيّ معلّم'} أكثر من ${r.n} حصص متتالية`:'';
function pRules(){
 const MP=Math.max(...S.cfg.periods);const R=S.rules||[];
 let h=`<div class="box"><b>📏 قواعدك الخاصّة</b> (يلتزم بها الإنشاء والتبديل والفحص النهائيّ)`;
 h+=R.length?`<ul style="list-style:none;padding:0">${R.map((r,i)=>`<li class="row" style="margin:4px 0"><label><input type="checkbox" data-f="ron" data-i="${i}" ${r.on!==false?'checked':''}> ${E(r.label||ruleTxt(r))}</label><button class="b dn" data-a="rdel" data-i="${i}" style="padding:2px 8px">🗑</button></li>`).join('')}</ul>`:'<p>لا توجد قواعد خاصّة بعد.</p>';
 h+=`<details open><summary><b>＋ مادة لا تُدرَّس في حصص أو أيام معيّنة</b></summary><div class="row">رمز المادة يبدأ بـ <input class="ltr" data-f="rs" placeholder="مثل MAT أو ISL" style="width:110px"> للشعب التي تبدأ بـ <input class="ltr" data-f="rc" placeholder="اختياري: A12" style="width:90px"></div>
  <div class="row">في الحصص: ${Array.from({length:MP},(_,i)=>`<label><input type="checkbox" data-f="rp" value="${i+1}"> ${i+1}</label>`).join(' ')}</div>
  <div class="row">في الأيام (اتركها فارغة = كلّ الأيام): ${DN.slice(0,S.cfg.periods.length).map((d,i)=>`<label><input type="checkbox" data-f="rd" value="${i}"> ${d}</label>`).join(' ')}</div><button class="b pr" data-a="radd1">＋ أضف القاعدة</button></details>
 <details><summary><b>＋ أقصى عدد حصص متتالية للمعلّم</b></summary><div class="row">لا يدرّس <select data-f="rt"><option value="">أيّ معلّم</option>${tnames().map(n=>`<option>${E(n)}</option>`).join('')}</select> أكثر من <input type="number" min="1" max="8" data-f="rn" value="4"> حصص متتالية <button class="b pr" data-a="radd2">＋ أضف القاعدة</button></div></details>
 <div style="margin-top:10px"><b>قواعد أخرى</b> تريد إضافتها (اكتبها هنا وأرسلها لي لأبرمجها في الفحص):<textarea data-f="notes" rows="3" style="width:100%;font:inherit;border-radius:10px;border:1.5px solid var(--line,#d5deef);padding:8px">${E(S.notes||'')}</textarea></div></div>`;
 return h;
}
function pCfg(){return pRules()+pCfg0()}
function pCfg0(){
 const c=S.cfg;return `<div class="box"><b>عدد الحصص في كلّ يوم</b><div class="row">${DN.map((d,i)=>`${d} <input type="number" min="0" max="12" data-f="per" data-i="${i}" value="${c.periods[i]||0}">`).join(' ')}</div></div>
 <div class="box"><b>الحصص التي يجوز أن تبدأ بها الحصّة المزدوجة</b> (حتى لا تُقسم المزدوجة بالفسحة)<div class="row">${Array.from({length:Math.max(...c.periods)},(_,i)=>`<label><input type="checkbox" data-f="dbs" data-i="${i+1}" ${c.dblStarts.includes(i+1)?'checked':''}> ${i+1}</label>`).join(' ')}</div></div>
 <div class="box"><b>قيود عامّة</b><div class="row">أقصى عدد حصص للمادّة نفسها للشعبة في اليوم: <input type="number" min="1" data-f="msd" value="${c.maxSubjDay}"></div><div class="row">أقصى عدد حصص للمعلّم في اليوم (ما لم يُحدَّد له حدّ خاصّ): <input type="number" min="1" data-f="mtd" value="${c.maxTeachDay}"></div></div>
 <div class="box ok"><b>قيود ثابتة لا يمكن إيقافها:</b><ul><li>لا يدرّس معلّم حصّتين في الوقت نفسه.</li><li>لا تأخذ شعبة حصّتين في الوقت نفسه (إلّا أجزاء البطاقة الواحدة).</li><li>لا تُحجز قاعة مرّتين في الوقت نفسه.</li><li>تكتمل حصص كلّ بطاقة بالعدد المطلوب، وتبقى الحصص المثبّتة في مكانها.</li><li>لا يدرّس معلّم في وقت جعلتَه غير متاح.</li></ul></div>`;
}
function pData(){
 return `<div class="box"><b>البدء من الجدول الحالي</b><p>يقرأ المعلّمين والشعب والأنصبة والمجموعات من الجدول المعروض الآن في الموقع (يمحو المسودّة الحاليّة).</p><button class="b" data-a="fromcur">↺ ابدأ من الجدول الحالي</button></div>
 <div class="box"><b>Excel</b><p>نزّل البيانات في ملفّ Excel، عدّلها (الحصص، المعلّمون، الأوقات غير المتاحة، القواعد)، ثمّ ارفعها هنا. في الملفّ ورقة «Help» تشرح الأعمدة.</p><div class="row"><button class="b pr" data-a="xexp">⬇ تنزيل ملفّ البيانات</button><label class="b">⬆ رفع ملفّ البيانات<input type="file" accept=".xlsx,.xls" data-f="ximp" hidden></label></div></div>
 <div class="box"><b>نسخة احتياطيّة</b><div class="row"><button class="b" data-a="jexp">⬇ حفظ نسخة (JSON)</button><label class="b">⬆ استرجاع نسخة<input type="file" accept=".json" data-f="jimp" hidden></label></div></div>`;
}
function pPub(){
 const ok=RES&&RES.ok&&!RES.stale;return `<div class="box ${ok?'ok':'warn'}"><b>نشر الجدول للمعلّمين والطلاب</b><p>${ok?'الجدول الأخير اجتاز الفحص النهائيّ بصفر أخطاء.':'أنشئ جدولًا يجتاز الفحص النهائي بصفر أخطاء أوّلًا (تبويب «الإنشاء والفحص»).'}</p>
 <p>عند النشر يحلّ الجدول الجديد محلّ الجدول الحاليّ في كلّ صفحات الموقع (جداول المعلّمين والشعب والطلاب والإشغال)، وتُحدَّث صفحات الجميع تلقائيًا. يُحفظ الجدول المنشور السابق لتسترجعه عند الحاجة.</p>
 <div class="row"><button class="b go" data-a="publish" ${ok?'':'disabled'}>📤 انشر الجدول للجميع</button><button class="b" data-a="xres" ${RES?'':'disabled'}>⬇ Excel: جدول كلّ معلّم وكلّ شعبة</button></div></div>
 <div class="box"><b>التراجع</b><div class="row"><button class="b" data-a="prev">↩ استرجع الجدول المنشور السابق</button><button class="b dn" data-a="unpub">✕ ألغِ النشر وأعد الجدول الأصليّ</button></div>${S.published?`<p>آخر نشر من هذا الجهاز: ${new Date(S.published).toLocaleString('ar-AE')}</p>`:''}</div>`;
}
function card(el){const tr=el.closest('[data-card]');return tr&&S.cards.find(c=>c.id===tr.dataset.card)}
function dirty(){if(RES){RES.stale=true;S.result=RES}}
async function onClick(e){
 const t=e.target.closest('[data-tab],[data-a],[data-tn],.gc[data-card]');if(!t)return;
 if(t.dataset.tab){TAB=t.dataset.tab;MSG='';paint();return}
 if(t.dataset.tn){S._t=t.dataset.tn;paint();return}
 if(t.classList.contains('gc')&&t.dataset.card){const c=S.cards.find(x=>x.id===t.dataset.card);if(!c||!RES)return;
  if(c.fix&&c.fix.length){if(confirm('فكّ تثبيت هذه الحصص؟')){delete c.fix;saveLocal();paint()}}
  else if(confirm(`تثبيت حصص «${c.c} ${c.parts.map(p=>p.s).join('+')}» في أماكنها الحالية؟ عند إعادة الإنشاء لن تتحرّك.`)){c.fix=RES.lessons.filter(x=>x.card===c.id).map(x=>[x.d,x.p,x.s]);saveLocal();paint()}return}
 const a=t.dataset.a;
 if(a==='close'){root.classList.remove('on');return}
 if(a==='save'){MSG=await saveCloud();paint();return}
 if(a==='build'){build();return}
 if(a==='addcard'){const c={id:uid(),c:'',parts:[{t:'',s:'',r:''}],n:1,dbl:0};S.cards.unshift(c);S._f='';dirty();paint();return}
 if(a==='delcard'){const c=card(t);if(c&&confirm('حذف هذه البطاقة؟')){S.cards=S.cards.filter(x=>x!==c);dirty();saveLocal();paint()}return}
 if(a==='addpart'){const c=card(t);c.parts.push({t:'',s:c.parts[0].s,r:''});dirty();paint();return}
 if(a==='delpart'){const c=card(t);c.parts.splice(+t.dataset.i,1);dirty();saveLocal();paint();return}
 if(a==='unfix'){const c=card(t);delete c.fix;saveLocal();paint();return}
 if(a==='addt'){const i=root.querySelector('[data-f=newt]');const n=i.value.trim();if(n&&!S.teachers[n]){S.teachers[n]={off:[],maxDay:null};S._t=n;saveLocal()}paint();return}
 if(a==='delt'){const n=S._t;const used=S.cards.some(c=>c.parts.some(p=>p.t===n));if(used){alert('للمعلّم حصص في البطاقات؛ انقلها أو احذفها أوّلًا');return}if(confirm('حذف '+n+'؟')){delete S.teachers[n];S._t='';saveLocal();paint()}return}
 if(a==='off'){const T=S.teachers[S._t];const d=+t.dataset.d,p=+t.dataset.p;T.off=T.off||[];const i=T.off.findIndex(o=>o[0]===d&&o[1]===p);if(i>=0)T.off.splice(i,1);else T.off.push([d,p]);dirty();saveLocal();paint();return}
 if(a==='offday'){const d=prompt('اكتب رقم اليوم: 1=الاثنين 2=الثلاثاء 3=الأربعاء 4=الخميس 5=الجمعة');const k=+d-1;if(k>=0&&k<S.cfg.periods.length){const T=S.teachers[S._t];T.off=(T.off||[]).filter(o=>o[0]!==k);for(let p=1;p<=S.cfg.periods[k];p++)T.off.push([k,p]);dirty();saveLocal();paint()}return}
 if(a==='offclear'){S.teachers[S._t].off=[];dirty();saveLocal();paint();return}
 if(a==='fromcur'){if(!confirm('سيُستبدل كلّ ما في المسودّة بالجدول الحالي. متابعة؟'))return;S=fromCurrent();RES=null;MSG='✓ بُدئ من الجدول الحالي';saveLocal();paint();return}
 if(a==='xexp'){try{await exportTemplate()}catch(x){MSG='✖ '+x.message;paint()}return}
 if(a==='jexp'){await dl('ATS_Timetable_Backup.json',new Blob([JSON.stringify(S)],{type:'application/json'}));return}
 if(a==='xres'){try{await exportResult()}catch(x){MSG='✖ '+x.message;paint()}return}
 if(a==='publish'){publish();return}
 if(a==='preview'){preview();return}
 if(a==='addtl'){const q=k=>root.querySelector(`[data-f=${k}]`).value.trim();const c=q('ntc'),sj=q('nts');if(!c||!sj){MSG='✖ اكتب الشعبة والمادة';paint();return}S.cards.push({id:uid(),c,parts:[{t:S._t,s:sj,r:q('ntr')}],n:Math.max(1,+q('ntn')||1),dbl:Math.max(0,+q('ntd')||0)});ensureCls();dirty();saveLocal();MSG='✓ أُضيفت الحصص';paint();return}
 if(a==='addcls'){const n=root.querySelector('[data-f=ncl]').value.trim();if(!n)return;S.classes[n]={n:+root.querySelector('[data-f=ncn]').value||0};saveLocal();paint();return}
 if(a==='rdel'){S.rules.splice(+t.dataset.i,1);dirty();saveLocal();paint();return}
 if(a==='radd1'){const sj=root.querySelector('[data-f=rs]').value.trim().toUpperCase();const ps=[...root.querySelectorAll('[data-f=rp]:checked')].map(x=>+x.value);const ds=[...root.querySelectorAll('[data-f=rd]:checked')].map(x=>+x.value);if(!sj||(!ps.length&&!ds.length)){MSG='✖ اكتب رمز المادة واختر حصة أو يومًا';paint();return}S.rules.push({k:'noSlot',subj:sj,cls:root.querySelector('[data-f=rc]').value.trim(),periods:ps,days:ds,on:true});dirty();saveLocal();MSG='✓ أُضيفت القاعدة';paint();return}
 if(a==='radd2'){const n=+root.querySelector('[data-f=rn]').value;if(!(n>0))return;S.rules.push({k:'maxRun',t:root.querySelector('[data-f=rt]').value,n,on:true});dirty();saveLocal();MSG='✓ أُضيفت القاعدة';paint();return}
 if(a==='prev'){unpublish('prev');return}
 if(a==='unpub'){unpublish('off');return}
}
async function onChange(e){
 const t=e.target;const f=t.dataset.f;if(!f)return;
 if(f==='filter'){S._f=t.value;paint();const i=root.querySelector('[data-f=filter]');i.focus();i.setSelectionRange(i.value.length,i.value.length);return}
 if(f==='vk'){VIEW={k:t.value,v:''};VIEW.v=(VIEW.k==='c'?classes():VIEW.k==='t'?tnames():rooms())[0]||'';paint();return}
 if(f==='vv'){VIEW.v=t.value;paint();return}
 const c=card(t);
 if(c){if(f==='c')c.c=t.value.trim();if(f==='pt'){const v=t.value.trim();c.parts[+t.dataset.i].t=v;if(v&&!S.teachers[v])S.teachers[v]={off:[],maxDay:null}}if(f==='ps')c.parts[+t.dataset.i].s=t.value.trim();if(f==='pr')c.parts[+t.dataset.i].r=t.value.trim();
  if(f==='n')c.n=Math.max(0,+t.value||0);if(f==='dbl')c.dbl=Math.max(0,+t.value||0);if(f==='md')c.maxDay=+t.value||null;dirty();saveLocal();return}
 if(f==='cn'){S.classes[t.dataset.cl]={n:+t.value||0};saveLocal();return}
 if(f==='ron'){S.rules[+t.dataset.i].on=t.checked;dirty();saveLocal();return}
 if(f==='notes'){S.notes=t.value;saveLocal();return}
 if(f==='tmd'){S.teachers[S._t].maxDay=+t.value||null;dirty();saveLocal();return}
 if(f==='per'){S.cfg.periods[+t.dataset.i]=Math.max(0,+t.value||0);dirty();saveLocal();return}
 if(f==='dbs'){const i=+t.dataset.i;S.cfg.dblStarts=S.cfg.dblStarts.filter(x=>x!==i);if(t.checked)S.cfg.dblStarts.push(i);S.cfg.dblStarts.sort((a,b)=>a-b);dirty();saveLocal();return}
 if(f==='msd'){S.cfg.maxSubjDay=Math.max(1,+t.value||2);dirty();saveLocal();return}
 if(f==='mtd'){S.cfg.maxTeachDay=Math.max(1,+t.value||7);dirty();saveLocal();return}
 if(f==='ximp'&&t.files[0]){try{const ns=await importXlsx(t.files[0]);if(!confirm(`سيُستبدل ما في المسودّة بـ ${ns.cards.length} بطاقة و${Object.keys(ns.teachers).length} معلّمًا من الملفّ. متابعة؟`))return;S=ns;RES=null;MSG='✓ استُورد ملفّ Excel. افتح «الإنشاء والفحص».';saveLocal()}catch(x){MSG='✖ '+x.message}paint();return}
 if(f==='jimp'&&t.files[0]){try{const o=JSON.parse(await t.files[0].text());if(!o.cards||!o.teachers||!o.cfg)throw new Error('ملفّ غير صالح');S=o;RES=o.result||null;MSG='✓ استُرجعت النسخة';saveLocal()}catch(x){MSG='✖ '+x.message}paint();return}
}
window.__ttbOpen=openB;

/* ---------- 3) داخل «جدول المعلمين»: تعديل وتبديل الحصص يدويًّا مع الالتزام بالقواعد ---------- */
const ED={on:false,cards:null,lessons:null,base:null,sel:null,hist:[],cfg:null,teachers:null,msg:''};
const edCss=`#ttEd{direction:rtl;font-family:Cairo,Tahoma,sans-serif;border:2.5px solid #7c3aed!important;box-shadow:0 0 0 4px rgba(124,58,237,.15)!important}
#ttEd .eh{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#ttEd .eh h3{margin:0;font-size:18px;flex:1;min-width:200px}
#ttEd .b{font:inherit;font-weight:800;font-size:14px;padding:8px 14px;border-radius:12px;border:1.5px solid var(--line,#d5deef);background:var(--bg,#eef4ff);color:inherit;cursor:pointer}
#ttEd .b.go{background:linear-gradient(180deg,#34d399,#16a34a);color:#fff;border-color:transparent}
#ttEd .b.pr{background:linear-gradient(180deg,#a78bfa,#7c3aed);color:#fff;border-color:transparent}
#ttEd .b[disabled]{opacity:.45;cursor:not-allowed}
#ttEd .em{margin:8px 0;padding:8px 12px;border-radius:12px;font-weight:700;background:var(--bg,#eef4ff)}#ttEd .em:empty{display:none}
#ttEd .em.bad{background:#fee2e2;color:#991b1b}#ttEd .em.ok{background:#dcfce7;color:#166534}
#ttEd .eg{display:grid;gap:4px;direction:ltr;margin-top:8px}
#ttEd .c{min-height:62px;border-radius:10px;padding:4px;font-size:12.5px;line-height:1.3;text-align:center;display:flex;flex-direction:column;justify-content:center;background:var(--bg,#eef4ff);border:2px solid transparent;cursor:pointer;position:relative}
#ttEd .c.h{background:transparent;font-weight:800;min-height:auto;cursor:default}
#ttEd .c.x{background:repeating-linear-gradient(135deg,transparent 0 6px,rgba(0,0,0,.08) 6px 8px);cursor:default}
#ttEd .c.l{color:#fff;font-weight:700}
#ttEd .c.sel{outline:4px solid #f59e0b;outline-offset:1px}
#ttEd .c.okT{border-color:#16a34a;box-shadow:inset 0 0 0 3px rgba(22,163,74,.55)}
#ttEd .c.okT::after{content:attr(data-tag);position:absolute;top:2px;inset-inline-end:4px;font-size:10px;background:#16a34a;color:#fff;border-radius:6px;padding:0 4px}
#ttEd .c.noT{opacity:.5}
#ttEd .lg{display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;margin-top:6px}
#ttEd ul{margin:4px 0;padding-inline-start:20px;font-size:13px}`;
function edCurTeacher(){const s=$('fT');return s&&s.value&&s.value!=='all'?s.value:''}
async function edLoad(){
 const base=fromCurrent();if(!base)return false;
 if(!S){try{S=await loadDraft()}catch(e){}}
 ED.cfg=(S&&S.cfg)||base.cfg;ED.teachers=Object.assign({},base.teachers,(S&&S.teachers)||{});
 ED.cards=base.cards;ED.lessons=[];base.cards.forEach(c=>c.cur.forEach(x=>ED.lessons.push({card:c.id,d:x[0],p:x[1],s:x[2]})));
 ED.base=new Set(edErr(ED.lessons).map(e=>e.m));ED.hist=[];ED.sel=null;return true}
const edModel=()=>({cfg:ED.cfg,teachers:ED.teachers,rules:(S&&S.rules)||[],cards:ED.cards.map(c=>({id:c.id,c:c.c,parts:c.parts,n:c.n,dbl:c.dbl,fix:c.fix&&c.fix.length?c.fix:null}))});
const edErr=L=>TTS.validate(edModel(),L);
const edCard=id=>ED.cards.find(c=>c.id===id);
const ov=(a,b)=>a.d===b.d&&a.p<b.p+b.s&&b.p<a.p+a.s;
const share=(c1,c2)=>c1.c===c2.c||c1.parts.some(p=>c2.parts.some(q=>q.t&&q.t===p.t||q.r&&q.r===p.r));
/* محاولة نقل حصة A إلى (d,p): نقل مباشر، أو تبديل مع حصة واحدة تعارضها */
function edTry(A,d,p){
 const P=ED.cfg.periods;if(p+A.s-1>P[d])return {ok:false,why:'تتجاوز نهاية اليوم'};
 if(A.s>1&&ED.cfg.dblStarts&&ED.cfg.dblStarts.length&&!ED.cfg.dblStarts.includes(p))return {ok:false,why:'لا تبدأ الحصة المزدوجة في الحصة '+p};
 const ca=edCard(A.card);const T={card:A.card,d,p,s:A.s};
 const others=ED.lessons.filter(x=>x!==A);const hit=others.filter(x=>ov(x,T)&&share(edCard(x.card),ca));
 let L=null,kind='';
 if(!hit.length){L=others.concat([T]);kind='نقل'}
 else if(hit.length===1&&hit[0].s===A.s){const B=hit[0];L=others.filter(x=>x!==B).concat([T,{card:B.card,d:A.d,p:A.p,s:B.s}]);kind='تبديل'}
 else return {ok:false,why:'تتعارض مع '+hit.length+' حصص'};
 const E=edErr(L).filter(e=>!ED.base.has(e.m));
 if(E.length)return {ok:false,why:E[0].m,L};
 return {ok:true,L,kind,with:hit[0]||null}}
function edPaint(){
 window.__ttEdBusy=!!(ED.on&&ED.hist.length);const box=$('ttEd');if(!box)return;
 box.style.display=(!ED.on&&document.body.classList.contains('ttBarOn'))?'none':'';
 if(!ED.on){box.innerHTML=`<div class="eh"><h3>✏️ تعديل وتبديل الحصص</h3><button class="b pr" data-e="open">✏️ ابدأ التعديل</button><button class="b" data-e="rules">⚙ القواعد</button></div>`;return}
 if(!ED.cards||!ED.cfg){box.innerHTML=`<div class="eh"><h3>✏️ تعديل وتبديل الحصص</h3></div><p class="em">${E(ED.msg||'⏳ تحميل…')}</p>`;return}
 const tn=edCurTeacher();const P=ED.cfg.periods,MP=Math.max(...P);
 let h=`<div class="eh"><h3>✏️ تعديل وتبديل الحصص ${tn?'— <span style="direction:ltr;unicode-bidi:isolate">'+E(tn)+'</span>':''}</h3><button class="b" data-e="undo" ${ED.hist.length?'':'disabled'}>↶ تراجع</button><button class="b" data-e="reset" ${ED.hist.length?'':'disabled'}>إلغاء كلّ التعديلات</button><button class="b" data-e="rules">⚙ القواعد</button><button class="b go" data-e="pub" ${ED.hist.length?'':'disabled'}>📤 احفظ وانشر (${ED.hist.length})</button><button class="b" data-e="close">✕</button></div>
 <p class="em ${/^✖/.test(ED.msg)?'bad':/^✓/.test(ED.msg)?'ok':''}">${E(ED.msg)}</p>`;
 if(!tn){box.innerHTML=h+'<p>اختر معلّمًا من قائمة «Teacher» أعلاه لعرض حصصه وتعديلها.</p>';return}
 const cards=new Map(ED.cards.map(c=>[c.id,c]));const mine=ED.lessons.filter(x=>{const c=cards.get(x.card);return c&&c.parts.some(p=>p.t===tn)});
 let targets=null;if(ED.sel){targets=new Map();P.forEach((n,d)=>{for(let p=1;p<=n;p++){if(ED.sel.d===d&&ED.sel.p===p)continue;targets.set(d+'|'+p,edTry(ED.sel,d,p))}})}
 h+=`<div class="lg"><span>١) اضغط على حصة لاختيارها (إطار برتقالي).</span><span>٢) الأماكن الخضراء مسموحة (نقل أو تبديل) وفق القواعد.</span><span>٣) اضغط على المكان الأخضر لتنفيذه.</span></div>`;
 h+=`<div class="eg" style="grid-template-columns:90px repeat(${MP},minmax(64px,1fr))"><div class="c h"></div>${Array.from({length:MP},(_,i)=>`<div class="c h">${i+1}</div>`).join('')}`;
 P.forEach((n,d)=>{h+=`<div class="c h">${DN[d]}</div>`;let skip=0;for(let p=1;p<=MP;p++){if(skip){skip--;continue}if(p>n){h+='<div class="c x"></div>';continue}
  const L=mine.find(x=>x.d===d&&x.p===p);const t=targets&&targets.get(d+'|'+p);
  const tg=t?(t.ok?` okT" data-tag="${t.kind}${t.with?' ⇄':''}`:' noT'):'';const tip=t&&!t.ok?` title="${E('غير مسموح: '+t.why)}"`:t&&t.ok?` title="${E(t.kind+(t.with?' مع '+cards.get(t.with.card).c+' '+cards.get(t.with.card).parts.map(q=>q.s+' ('+q.t+')').join('+'):''))}"`:'';
  if(L){const c=cards.get(L.card);const col=(baseD()&&baseD().c[c.c])||'#3b7be8';const sp=L.s>1?` style="grid-column:span ${L.s};background:${col}"`:` style="background:${col}"`;skip=L.s-1;
   h+=`<div class="c l${ED.sel===L?' sel':''}${tg}" data-d="${d}" data-p="${p}"${sp}${tip}>${E(c.c)}<br><small>${E(c.parts.filter(q=>q.t===tn).map(q=>q.s+(q.r?' @'+q.r:'')).join(' '))}</small>${c.fix&&c.fix.length?'<small>📌</small>':''}</div>`}
  else h+=`<div class="c${tg}" data-d="${d}" data-p="${p}"${tip}></div>`}});
 h+='</div>';
 if(ED.hist.length)h+=`<details style="margin-top:8px"><summary>التعديلات (${ED.hist.length})</summary><ul>${ED.hist.map(x=>`<li>${E(x.txt)}</li>`).join('')}</ul></details>`;
 box.innerHTML=h;
}
async function edClick(e){
 const t=e.target.closest('[data-e],.c[data-d]');if(!t)return;const a=t.dataset.e;
 if(a==='open'){ED.msg='⏳ تحميل…';ED.on=true;edPaint();if(!(await edLoad())){ED.msg='✖ تعذّر تحميل الجدول';ED.on=false}else ED.msg='';edPaint();return}
 if(a==='close'){if(ED.hist.length&&!confirm('إغلاق دون نشر التعديلات؟'))return;ED.on=false;ED.hist=[];ED.sel=null;edPaint();return}
 if(a==='rules'){await openB();TAB='cfg';paint();return}
 if(a==='undo'){const h=ED.hist.pop();ED.lessons=h.prev;ED.sel=null;ED.msg='↶ تمّ التراجع';edPaint();return}
 if(a==='reset'){if(!confirm('إلغاء كلّ التعديلات غير المنشورة؟'))return;await edLoad();ED.msg='';edPaint();return}
 if(a==='pub'){edPublish();return}
 if(t.dataset.d!=null){const d=+t.dataset.d,p=+t.dataset.p;const tn=edCurTeacher();
  const L=ED.lessons.find(x=>x.d===d&&x.p===p&&edCard(x.card).parts.some(q=>q.t===tn));
  if(ED.sel){if(L===ED.sel){ED.sel=null;ED.msg='';edPaint();return}
   const r=edTry(ED.sel,d,p);if(!r.ok){if(L){ED.sel=L;ED.msg='';edPaint();return}ED.msg='✖ غير مسموح: '+r.why;edPaint();return}
   const A=ED.sel,ca=edCard(A.card);const txt=`${r.kind}: ${ca.c} ${ca.parts.map(q=>q.s).join('+')} من ${DN[A.d]} ح${A.p} إلى ${DN[d]} ح${p}`+(r.with?` ⇄ ${edCard(r.with.card).c} ${edCard(r.with.card).parts.map(q=>q.s+' ('+q.t+')').join('+')}`:'');
   ED.hist.push({prev:ED.lessons,txt});ED.lessons=r.L;ED.sel=null;ED.msg='✓ '+txt;edPaint();return}
  if(L){const c=edCard(L.card);if(c.fix&&c.fix.length){ED.msg='✖ هذه الحصة مثبّتة 📌 (اجتماع أو حصة مثبّتة)';edPaint();return}ED.sel=L;ED.msg='اختر مكانًا أخضر لنقل الحصة أو تبديلها.';edPaint()}}
}
async function edPublish(){
 const errs=edErr(ED.lessons).filter(e=>!ED.base.has(e.m));if(errs.length){ED.msg='✖ '+errs[0].m;edPaint();return}
 if(!confirm(`نشر ${ED.hist.length} تعديل؟ يظهر الجدول المعدَّل لجميع المعلّمين والطلاب فورًا.`))return;
 const cards=new Map(ED.cards.map(c=>[c.id,c]));const d=baseD();const by=new Map();d.t.forEach(t=>by.set(t.n,[]));
 ED.lessons.forEach(L=>{const c=cards.get(L.card);c.parts.forEach(p=>{if(!by.has(p.t))by.set(p.t,[]);by.get(p.t).push([L.d,L.p,L.s,c.c,p.s||'',p.r||''])})});
 const t=[];by.forEach((l,n)=>{l.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);t.push({n,l})});const v=Date.now();
 try{const db=await window.claude.use('db');if(!db)throw new Error('سجّل الدخول أولًا');
  try{const s=await db.doc(PUB).get();if(s&&s.exists&&s.data().t)await db.doc('coord/ttpubprev').set(s.data())}catch(e){}
  await db.doc(PUB).set({v,t,c:Object.assign({},d.c),by:'edit',n:ED.hist.length});
  try{localStorage.setItem(CK,JSON.stringify({v,t,c:d.c}))}catch(e){}
  try{sessionStorage.setItem('tt_pubrl','p'+v)}catch(e){}
  ED.msg='✓ نُشرت التعديلات. تُحدَّث الصفحة الآن…';ED.hist=[];edPaint();setTimeout(()=>location.reload(),900)
 }catch(e){ED.msg='✖ تعذّر النشر: '+(e&&(e.code||e.message)||e);edPaint()}
}
function edMount(){
 if(!isOwner())return;const v=$('v_teachers');if(!v)return;
 if(!$('ttEdCss')){const st=document.createElement('style');st.id='ttEdCss';st.textContent=edCss;document.head.append(st)}
 let box=$('ttEd');if(!box){box=document.createElement('section');box.id='ttEd';box.className='card';box.addEventListener('click',edClick);edPaint.lastT=null}
 /* فوق شريط «عرض معلم واحد» والجدول مباشرة، ليكون ظاهرًا دون تمرير */
 const anchor=[$('seqBack'),$('bcard')].find(x=>x&&x.parentNode===v&&getComputedStyle(x).display!=='none')||$('bcard');
 if(anchor&&anchor.parentNode===v){if(box.nextElementSibling!==anchor)v.insertBefore(box,anchor)}else if(!box.parentNode)v.prepend(box);
 const tn=edCurTeacher();if(!box.innerHTML||edPaint.lastT!==tn){if(ED.sel&&edPaint.lastT!==tn)ED.sel=null;edPaint.lastT=tn;edPaint()}
}

/* ---------- 4) شريط أزرار واحد موحَّد الشكل فوق جدول المعلّم ---------- */
const barCss=`.ttBar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 8px;direction:rtl}
.ttBar>button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:5px;height:34px;padding:0 14px;border-radius:999px;border:1.5px solid var(--pLine,#d5deef);background:#fff;color:var(--pInk,#14213d);font:700 13px Cairo,Inter,sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 1px 3px rgba(20,30,90,.12);transition:background .15s,border-color .15s}
.ttBar>button:hover{background:#f3f6ff;border-color:#9fb4ea}
.ttBar>button.on{background:#eef2ff;border-color:#7c8fe0}
.ttBar>button.dim{opacity:.7}
body.ttBarOn #v_teachers section.card:has(#fT) .stdBtn,body.ttBarOn #seqList .sqc>.pwRow,body.ttBarOn #seqList .sqh .bdTg{display:none!important}
body.ttBarOn #bkStrip:not(.ttBkShow){display:none!important}
body.ttBarOn #bkStrip button{display:none!important}
#bkStrip.ttBkShow{margin:4px 0 8px!important}
.bdStrip.bdOpen{position:fixed!important;top:96px;right:5vw;left:auto;width:min(440px,92vw);max-height:78vh;overflow:auto;z-index:95;display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:50px 14px 14px!important;margin:0!important;border-radius:18px!important;background:#fffdf6!important;border:1.5px solid #ecd9a0!important;box-shadow:0 24px 60px -12px rgba(0,0,0,.5)!important;direction:rtl}
.bdStrip.bdOpen>*:not(.bdX):not(.bdT){width:100%!important;max-width:100%!important;margin:0!important}
.bdStrip.bdOpen :is(.bsCtl,.bdRow,.bsTop){display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important}
.bdStrip.bdOpen :is(.bsCtl,.bdRow)>*{width:100%!important;max-width:100%!important;flex-wrap:wrap!important;justify-content:flex-start}
.bdStrip.bdOpen select{width:100%!important}
.bdStrip:not(.bdOpen)>.bdX{display:none}
.bdX{all:unset;position:absolute;top:10px;left:12px;z-index:5;border-radius:999px;padding:6px 14px;font:800 13px Cairo,Inter,sans-serif;background:#fee2e2;color:#b91c1c;cursor:pointer}
.bdX:hover{background:#fecaca}
.bdStrip.bdOpen :is(button,select,label,span,b,small,div,p){font-size:15px!important;line-height:1.6}
.bdStrip.bdOpen :is(button,select){min-height:38px!important;padding:6px 12px!important}
.bdStrip.bdOpen select{font-size:15px!important}
#bkStrip.ttBkShow :is(b,div,p,span){font-size:16px!important;line-height:1.7}
/* نوافذ «خطة هذا الأسبوع» و«تقرير أولياء الأمور»: خطّ أكبر وأوضح */
.pwOv .pwBx{font-size:18px!important;line-height:1.7}
.pwOv .pwH b{font-size:23px!important}.pwOv .pwH small{font-size:16px!important;line-height:1.6}
.pwOv .pwX{font-size:18px!important;min-width:40px;min-height:40px}
.pwOv select{font-size:17px!important;min-height:46px!important;padding:6px 12px!important}
.pwOv .pwK{font-size:20px!important;line-height:1.6}.pwOv .pwK b{font-size:21px!important}
.pwOv .pwC{font-size:16px!important}.pwOv .pwW{font-size:15px!important;padding:3px 12px!important}
.pwOv .pwN{font-size:17px!important;line-height:1.9!important;padding:10px 14px!important}
.pwOv .pwG{font-size:15.5px!important;padding:7px 16px!important}
.pwOv .bkF :is(label,span){font-size:16px!important;line-height:1.7}
.pwOv .bkF select,.pwOv .bkF input{font-size:16px!important;min-height:44px!important}
.pwOv .bkF .nt{font-size:15.5px!important;line-height:1.8}
.pwOv .bkBt{font-size:17px!important;padding:10px 18px!important}
.bdT{position:absolute;top:13px;right:16px;font:800 15px Cairo,Inter,sans-serif;color:#7a5a12}`;
let BKS=false;
/* شريط ثابت: كلّ الأزرار تُرسم مرّة واحدة بترتيب وعناوين ثابتة (لا تظهر تباعًا ولا تتحرّك)، ويُبحث عن الزرّ الأصليّ لحظة الضغط فقط */
const SLOTS=[['bell','🔔 الجرس والتوقيت',v=>v.querySelector('#seqList .sqh .bdTg')],['bk','📅 الحجوزات القادمة',v=>v.querySelector('#bkStrip')],['plan','📚 خطة هذا الأسبوع',v=>v.querySelector('#seqList .pwRow button')],
 ['book','➕ حجز اختبار / مراجعة',v=>[...v.querySelectorAll('#seqList button')].find(b=>!b.closest('.ttBar')&&/حجز اختبار|Book quiz/i.test(b.textContent))],['rep','📄 تقرير أولياء الأمور',v=>[...v.querySelectorAll('#seqList button')].find(b=>!b.closest('.ttBar')&&/تقرير أولياء|Parents/i.test(b.textContent))],
 ['std','🎓 جدول الطالب',v=>v.querySelector('section.card .stdBtn')]];
function barTick(){
 const v=$('v_teachers');let sqc=v&&v.querySelector('#seqList .sqc');if(sqc&&!sqc.getClientRects().length)sqc=null;
 if(!sqc){if(document.body.classList.contains('ttBarOn')){document.body.classList.remove('ttBarOn');const eb=$('ttEd');if(eb)eb.style.display=''}return}
 if(!$('ttBarCss')){const st=document.createElement('style');st.id='ttBarCss';st.textContent=barCss;document.head.append(st)}
 const own=isOwner();
 let B=sqc.querySelector(':scope > .ttBar');
 if(!B||B.dataset.own!==String(own)){if(B)B.remove();B=document.createElement('div');B.className='ttBar';B.dataset.own=String(own);B.addEventListener('click',barClick);
  B.innerHTML=SLOTS.map(([k,t])=>`<button type="button" data-tb="${k}">${t}</button>`).join('')+(own?'<button type="button" data-tb="edit">✏️ تعديل وتبديل الحصص</button><button type="button" data-tb="rules">⚙ القواعد</button>':'');
  const ref=sqc.querySelector(':scope > .pwRow')||sqc.querySelector(':scope > .sqb');sqc.insertBefore(B,ref)}
 /* حالات فقط (لا إعادة رسم) */
 const bk=v.querySelector('#bkStrip');if(bk){bk.classList.toggle('ttBkShow',BKS);B.querySelector('[data-tb=bk]').classList.toggle('dim',/لا توجد|No bookings/i.test(bk.textContent))}
 B.querySelector('[data-tb=bk]').classList.toggle('on',BKS);
 const bell=SLOTS[0][2](v);B.querySelector('[data-tb=bell]').classList.toggle('on',!!(bell&&bell.classList.contains('on')));
 const ed=B.querySelector('[data-tb=edit]');if(ed)ed.classList.toggle('on',ED.on);
 document.body.classList.add('ttBarOn');const eb=$('ttEd');if(eb)eb.style.display=ED.on?'':'none';
}
async function barClick(e){const b=e.target.closest('button');if(!b)return;const k=b.dataset.tb;const v=$('v_teachers');
 const sl=SLOTS.find(x=>x[0]===k);
 if(k==='bk'){BKS=!BKS;barTick();return}
 if(sl){const o=sl[2](v);if(o)o.click();barTick();return}
 if(k==='rules'){await openB();TAB='cfg';paint();return}
 if(k==='edit'){if(ED.on){const box=$('ttEd');if(box)box.scrollIntoView({behavior:'smooth',block:'start'});return}ED.msg='⏳ تحميل…';ED.on=true;edPaint();barTick();const box=$('ttEd');if(box)box.scrollIntoView({behavior:'smooth',block:'start'});if(!(await edLoad())){ED.msg='✖ تعذّر تحميل الجدول';ED.on=false}else ED.msg='';edPaint();barTick()}}
/* لوحة «الجرس والتوقيت»: منسدلة طوليّة مع زرّ إغلاق يعيدها إلى الزرّ */
function bellX(){document.querySelectorAll('.bdStrip.bdOpen').forEach(st=>{if(st.querySelector(':scope > .bdX'))return;
 if(!$('ttBarCss')){const c=document.createElement('style');c.id='ttBarCss';c.textContent=barCss;document.head.append(c)}
 const t=document.createElement('div');t.className='bdT';t.textContent='🔔 الجرس والتوقيت';
 const b=document.createElement('button');b.type='button';b.className='bdX';b.textContent='✕ إغلاق';b.onclick=e=>{e.stopPropagation();const tg=document.querySelector('.bdTg.on');if(tg)tg.click();else st.classList.remove('bdOpen');const B=document.querySelector('.ttBar');if(B){B.dataset.sig='';barTick()}};st.prepend(t);st.prepend(b)})}
/* التركيب في الإطار نفسه الذي يُرسم فيه جدول المعلّمين (بلا تأخير) حتى لا تحدث «رمشة» أو قفزة */
/* زرّ «إعادة الضبط»: صغير في نهاية سطر البحث */
function rsFix(){const rs=$('rs');if(!rs)return;const row=rs.closest('section.card')&&rs.closest('section.card').querySelector(':scope > .row');if(!row)return;
 if(rs.parentElement!==row||row.lastElementChild!==rs)row.appendChild(rs);const t='↺ إعادة الضبط';if(rs.textContent!==t)rs.textContent=t;rs.classList.add('ttRs')}
/* ---------- 5) جدول المراقبة: أيام في سطر واحد، إلغاء «بطاقات/جدول إلكتروني»، البحث في منسدلة، أدوات الإدارة للمالك فقط، الاحتياط تحت زرّ ---------- */
const exCss=`#v_exam .tdTabs{display:flex!important;flex-wrap:wrap!important;overflow:visible!important;gap:6px!important;padding:2px 2px 6px!important;scrollbar-width:thin;align-items:center}
#v_exam .tdTabs>button,#v_exam .tdBtns>button,#v_exam .tdSeg>button{flex:0 0 auto;height:38px!important;min-height:0!important;padding:0 14px!important;border-radius:999px!important;font-size:14px!important;white-space:nowrap!important;display:inline-flex!important;align-items:center;margin:0!important}
#v_exam .tdBtns{display:flex!important;flex-wrap:wrap;gap:6px!important}
#v_exam .tdSeg2,#v_exam .tdCb{display:none!important}
html body #v_exam#v_exam .tdHall.mineH{border:1.5px solid #4a9b63!important;background:#f6fdf8!important}
html body #v_exam#v_exam .tdHall.mineH>.thd{background:#eefbf2!important;color:#1b5e2a!important;border-bottom:1.5px solid #4a9b63!important}
html body #v_exam#v_exam .tdHall.mineH>.thd b{color:#14532d!important}
html body #v_exam#v_exam .tdHall.mineH>.thd .tchip{background:#fff!important;color:#1b5e2a!important;border:1px solid #4a9b63!important}
html body #v_exam#v_exam .tdHall.mineH .tdTile{background:#fff!important;border-color:#cfe9d7!important}
#v_exam #finBn,#v_exam .fnBn,#v_exam .fnHd,#v_exam .exSt>.ttFin{display:none!important}
#ttNmBar{display:flex;justify-content:flex-start;margin:8px 0 4px}
#ttNmBtn{height:40px;padding:0 16px;border-radius:12px;border:1.5px solid #4a9b63;background:#eefbf2;color:#14532d;font:800 14.5px Cairo,Inter,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
#ttNmBtn:hover{background:#e0f5e7}
#ttNm{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px;direction:rtl;font-family:Cairo,Inter,sans-serif}
#ttNm .nmBx{background:#fff;border-radius:18px;max-width:640px;width:100%;padding:16px 18px;box-shadow:0 20px 50px rgba(0,0,0,.25);color:#14213d}
#ttNm .nmHd{display:flex;align-items:center;gap:8px;margin-bottom:4px}#ttNm .nmHd b{font-size:18px;flex:1}
#ttNm .nmSub{font-size:13.5px;color:#4b5a78;margin:0 0 10px}
#ttNm section{border:1.5px solid #e2e8f3;border-radius:14px;padding:10px 12px;margin:0 0 10px}
#ttNm h4{margin:0 0 8px;font-size:15px}
#ttNm .nmRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#ttNm input[type=text],#ttNm textarea{flex:1 1 220px;border:1.5px solid #d5deef;border-radius:10px;padding:8px 10px;font:600 14.5px Cairo,Inter,sans-serif;color:#14213d;box-sizing:border-box}
#ttNm textarea{width:100%;min-height:110px;resize:vertical}
#ttNm button{height:38px;padding:0 14px;border-radius:10px;border:1.5px solid #d5deef;background:#fff;color:#14213d;font:700 14px Cairo,Inter,sans-serif;cursor:pointer;white-space:nowrap}
#ttNm button.pr{background:#15803d;border-color:#15803d;color:#fff}#ttNm button.pr:disabled{opacity:.45;cursor:default}
#ttNm .nmChips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;max-height:220px;overflow:auto}
#ttNm .nmC{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;font-size:13.5px;font-weight:700;border:1.5px solid #4a9b63;background:#eefbf2;color:#14532d}
#ttNm .nmC.old{border-color:#d5deef;background:#f1f5f9;color:#64748b;text-decoration:line-through}
#ttNm .nmC i{font-style:normal;cursor:pointer;opacity:.7}
#ttNm .nmMsg{font-weight:800;font-size:14px;min-height:20px;margin:4px 2px}#ttNm .nmMsg.ok{color:#15803d}#ttNm .nmMsg.bad{color:#b91c1c}
#ttNm small.nmH{color:#64748b;font-size:12.5px}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab{height:40px!important;padding:0 16px!important;border-radius:12px!important;border:1.5px solid #d5deef!important;background:#fff!important;color:#14213d!important;font:700 14px Cairo,Inter,sans-serif!important;box-shadow:0 1px 3px rgba(20,30,90,.08)!important;gap:6px}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab:hover{border-color:#9fb4ea!important;background:#f5f8ff!important}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.on{background:#fff!important;color:#14213d!important;border:2.5px solid #14213d!important;font-weight:800!important}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.ttPast{opacity:.42}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.ttPast.on{opacity:1}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.ttPast:hover{opacity:.8}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.nav{background:#f1f5f9!important;color:#4b5a78!important}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.today:not(.on){border-color:#3b5bdb!important}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.ttMine{background:rgba(34,197,94,.16)!important;border:1.5px solid rgba(22,163,74,.55)!important;color:#166534!important}
html body #v_exam#v_exam #tcard#tcard .tdTabs>details.tdPast{flex:1 0 100%;margin-top:4px}
html body #v_exam#v_exam #tcard#tcard .tdTabs>details.tdPast>summary{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 16px;border-radius:12px;border:1.5px dashed #b8c4de;background:#f8fafc;color:#4b5a78;font:700 14px Cairo,Inter,sans-serif;cursor:pointer;list-style:none;user-select:none}
html body #v_exam#v_exam #tcard#tcard .tdTabs>details.tdPast>summary::-webkit-details-marker{display:none}
html body #v_exam#v_exam #tcard#tcard .tdTabs>details.tdPast>summary::after{content:'▾';font-size:12px}
html body #v_exam#v_exam #tcard#tcard .tdTabs>details.tdPast[open]>summary::after{content:'▴'}
html body #v_exam#v_exam #tcard#tcard .tdPastL{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
html body #v_exam#v_exam #tcard#tcard .tdPastL>button.tdTab.tdTab{height:40px!important;padding:0 16px!important;border-radius:12px!important;border:1.5px solid #d5deef!important;background:#fff!important;color:#5d6b86!important;font:700 14px Cairo,Inter,sans-serif!important;box-shadow:none!important;opacity:1!important}
html body #v_exam#v_exam #tcard#tcard .tdPastL>button.tdTab.tdTab.on{border:2.5px solid #14213d!important;color:#14213d!important}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.ttMine::before{content:'👤';font-size:13px}
html body #v_exam#v_exam #tcard#tcard .tdTabs>button.tdTab.tdTab.ttMine.on{background:#e3f6e9!important;border:2.5px solid #2f7d46!important;color:#14532d!important}
body:not(.ttAdm) #v_exam #exRoot>:is(.exTop,#exPubCard,.exTools,section.exc:has(>h3.exh)){display:none!important}
#v_exam details.ttExF{border:1.5px solid #d5deef;border-radius:14px;background:#fff;margin:6px 0 8px;padding:0 12px}
#v_exam details.ttExF>summary{cursor:pointer;list-style:none;font:800 15px Cairo,Inter,sans-serif;color:#14213d;padding:10px 2px;display:flex;align-items:center;gap:8px}
#v_exam details.ttExF>summary::-webkit-details-marker{display:none}
#v_exam details.ttExF>summary::after{content:'▾';margin-inline-start:auto;opacity:.6}#v_exam details.ttExF[open]>summary::after{content:'▴'}
#v_exam details.ttExF>summary small{font:600 12.5px Cairo,Inter,sans-serif;color:#4b5a78}
#v_exam details.ttExF .tdFil{display:flex!important;flex-wrap:wrap;gap:6px!important;margin:6px 0 10px!important}
#v_exam details.ttExF .tdFil{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(170px,1fr))!important}
#v_exam details.ttExF .tdFil>*{width:auto!important;max-width:none!important;grid-column:auto!important;justify-content:center;height:38px!important;min-height:0!important;border-radius:10px!important;font-size:14px!important;margin:0!important}
#v_exam details.ttExF .tdCb{margin:0 0 6px!important}
body:not(.ttOwn) #v_exam .exTools{display:none!important}
#v_exam .exTools{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px!important;padding:10px 12px!important}
#v_exam .exTools :is(button,select,input:not([type=checkbox]),label){height:38px!important;min-height:0!important;margin:0!important;padding:0 14px!important;border-radius:10px!important;font-size:14px!important;display:inline-flex!important;align-items:center;gap:6px;white-space:nowrap;box-shadow:none!important}
#v_exam .exTools input:not([type=checkbox]){flex:1 1 220px;padding:0 12px!important}
#v_exam .exTools :is(button,label):not(.rd):not(.primary){background:#fff!important;border:1.5px solid #d5deef!important;color:#14213d!important}
#v_exam .exTop{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px!important}
#v_exam .exTop :is(button,.bdBtn){height:40px!important;min-height:0!important;margin:0!important;padding:0 14px!important;border-radius:12px!important;font-size:14px!important;display:inline-flex!important;align-items:center;gap:6px;white-space:nowrap}
#v_exam .exTop .bdBtn :is(b,small,span){font-size:inherit!important;margin:0!important}
#v_exam .exTop .bdGrp{display:inline-flex!important;gap:6px!important;margin:0!important}
#v_exam .rsvBx>.rsvH{cursor:pointer;user-select:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#v_exam .rsvBx>.rsvH>b::after{content:' ▾';opacity:.6}#v_exam .rsvBx.ttOpen>.rsvH>b::after{content:' ▴'}
#v_exam .rsvBx:not(.ttOpen)>*:not(.rsvH){display:none!important}`;
let EXF=false;
/* بطاقة القاعة: مربعة ومختصرة بدل الشكل الطولي */
const cardCss=`html body #v_exam #tcard .tdHall .tdGrid.tdGrid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin-top:10px!important}
html body #v_exam #tcard .tdHall .tdTile.tdTile{padding:7px 9px!important;border-radius:12px!important;gap:1px!important;min-width:0}
html body #v_exam #tcard .tdHall .tdTile small{font-size:11.5px!important;line-height:1.3}
html body #v_exam #tcard .tdHall .tdTile b{font-size:14px!important;line-height:1.35;overflow-wrap:anywhere}
html body #v_exam #tcard .tdHall .tdTile.ttTDate{display:none!important}
html body #v_exam #tcard .tdHall .tdTile.ttTCls{grid-column:span 2}
html body #v_exam #tcard .tdHall .tdTile.ttTCls b{font-size:13px!important;direction:ltr;text-align:left;unicode-bidi:plaintext}
html body #v_exam #tcard .tdHall .tdTile.ttTCls i{font-style:normal;color:#64748b;font-weight:700}
html body #v_exam #tcard .tdHall>small.ttStuL{display:none!important}
html body #v_exam #tcard .tdHall .tdNames{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}
html body #v_exam #tcard .tdHall .tdNm.tdNm{display:flex!important;align-items:center;gap:4px;width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box;height:40px!important;margin:0!important;overflow:hidden!important;white-space:normal!important;line-height:1.15;padding:0 6px 0 10px!important;font-size:12.5px!important;justify-content:space-between!important;border-radius:12px!important;text-align:start!important}
html body #v_exam #tcard .tdHall .tdNm.tdNm .tdNmB{flex:0 0 auto;margin:0!important;padding:0 2px!important;font-size:12px!important;min-width:0!important;height:auto!important}
html body #v_exam #tcard .tdHall .tdNames>.tdNmB.add{width:100%!important;box-sizing:border-box;height:40px!important;min-height:0!important;padding:0 12px!important;font-size:13.5px!important;border-radius:12px!important;margin:0!important;display:flex!important;align-items:center;justify-content:center;border:1.5px dashed #a5b4fc!important;grid-column:auto!important}
html body #v_exam #tcard .tdHall .ttSupR{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px!important}
html body #v_exam #tcard .tdHall .ttSupR>.tdSup{margin:0!important;background:#f8fafc;border-radius:12px;padding:6px 9px;min-width:0}
html body #v_exam #tcard .tdHall .ttSupR>.tdSup small{font-size:11.5px!important;margin:0!important}
html body #v_exam #tcard .tdHall .ttSupR>.tdSup b{font-size:13px!important;display:block}
html body #v_exam #tcard .tdList.tdList{align-items:stretch!important}
html body #v_exam #tcard .tdHall.tdHall{height:100%!important}
html body #v_exam #tcard .tdHall.tdHall>.tdBtns.tdBtns{margin-top:auto!important;padding-top:10px;padding-bottom:2px}
html body #v_exam #tcard .tdHall.tdHall>.thd{flex-wrap:nowrap!important;min-height:52px;box-sizing:border-box}
html body #v_exam #tcard .tdHall.tdHall>.thd>b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html body #v_exam #tcard .tdHall.tdHall>.thd>.tchip{flex:0 0 auto;white-space:nowrap;font-size:12px!important}
html body #v_exam #tcard .tdHall .tdTile.ttTTime b{white-space:nowrap;font-size:13.5px!important}
html body #v_exam #tcard .tdHall .tdTile.ttTSub b{overflow-wrap:normal!important;word-break:normal!important;hyphens:none}
html body #v_exam #tcard .tdHall .tdNm.tdNm{white-space:nowrap!important}
html body #v_exam #tcard .tdHall .tdNm.tdNm>span.ttNmT{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html body #v_exam #tcard .tdHall .ttSupR>.tdSup b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body #v_exam #tcard .tdHall>.tdBtns{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin-top:10px!important}
html body #v_exam #tcard .tdHall>.tdBtns>button{width:100%!important;box-sizing:border-box;display:flex!important;align-items:center;justify-content:center;height:40px!important;min-height:0!important;padding:0 8px!important;font-size:13.5px!important;border-radius:12px!important;margin:0!important;white-space:nowrap}
html body #v_exam #tcard .tdHall .tdNmH{font-size:13px!important}`;
/* بطاقة «مراقبتي»: بحجم بطاقات القاعات وبلون أخضر فاتح */
const mineCss=`html body #v_exam #tcard .tdMine.tdMine{background:#f3fbf5!important;border:1.5px solid #4a9b63!important;border-radius:22px!important;box-shadow:0 12px 30px -18px rgba(21,128,61,.45)!important;padding:0 0 12px!important;overflow:hidden;display:flex;flex-direction:column;height:auto!important;align-self:start}
html body #v_exam #tcard .tdMine.tdMine::before{display:none!important}
html body #v_exam #tcard .tdList.tdList:has(>.tdMine){display:flex!important;flex-direction:column;align-items:center!important;gap:16px!important}
html body #v_exam #tcard .tdList>.tdMine.tdMine{width:min(600px,100%)!important;max-width:100%!important;margin:4px auto!important}
html body #v_exam #tcard .tdList>.tdMine .tdTm{font-size:30px!important}
html body #v_exam #tcard .tdList>.tdMine .tdTile b{font-size:15px!important}
html body #v_exam #tcard .tdList>.tdMine .tdTile small{font-size:12.5px!important}
html body #v_exam #tcard .tdList>.tdMine .tdTile.tdTile{padding:9px 11px!important}
html body #v_exam #tcard .tdList>.tdMine>.thd>b{font-size:17px!important}
html body #v_exam#v_exam #tcard#tcard .tdMine.tdMine>.tdBtns>button.btn.btn.btn{height:46px!important;font-size:15px!important}
html body #v_exam#v_exam #tcard#tcard .tdMine.tdMine>.tdBtns>button.ttHide.ttHide.ttHide{display:none!important}
html body #v_exam #tcard .tdMine>*:not(.thd){margin-inline:14px!important;box-sizing:border-box}
html body #v_exam #tcard .tdMine>.thd{background:#dcf5e3!important;color:#14532d!important;border-bottom:1.5px solid #4a9b63;padding:12px 16px!important;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap!important;min-height:52px;box-sizing:border-box}
html body #v_exam #tcard .tdMine>.thd>b{color:#14532d!important;text-shadow:none!important;font-size:15.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
html body #v_exam #tcard .tdMine>.thd>.tchip{flex:0 0 auto;white-space:nowrap;background:#fff!important;color:#166534!important;border:1px solid #4a9b63!important;font-size:12px!important}
html body #v_exam #tcard .tdMine>.tdHero{display:flex!important;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px!important;padding:0!important;background:none!important}
html body #v_exam #tcard .tdMine .tdTm{font-size:22px!important;line-height:1.1;font-weight:900;color:#14532d!important;display:flex;align-items:baseline;gap:6px;white-space:nowrap}
html body #v_exam #tcard .tdMine .tdTm small{font-size:12px!important;color:#4b5a78!important;font-weight:700}
html body #v_exam #tcard .tdMine .tdLoc{margin:0!important;padding:5px 12px!important;border-radius:999px!important;background:#fff!important;border:1.5px solid #4a9b63!important;color:#14532d!important;font-size:14.5px!important;font-weight:800;white-space:nowrap;box-shadow:none!important}
html body #v_exam #tcard .tdMine .tdLoc small{font-size:12px!important;color:#4b5a78!important;margin-inline-start:4px}
html body #v_exam #tcard .tdMine>.tdGrid{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important;gap:6px!important;margin-top:10px!important;padding:0!important}
html body #v_exam #tcard .tdMine .tdTile.tdTile{background:#fff!important;border:1px solid #cfe9d7!important;border-radius:12px!important;padding:7px 9px!important;gap:1px!important;min-width:0;min-height:0!important}
html body #v_exam #tcard .tdMine .tdTile em{display:none!important}
html body #v_exam #tcard .tdMine .tdTile small{font-size:11.5px!important;color:#4b5a78!important;line-height:1.3}
html body #v_exam #tcard .tdMine .tdTile b{font-size:13.5px!important;line-height:1.35;color:#0f172a!important;overflow-wrap:normal;word-break:normal}
html body #v_exam #tcard .tdMine .tdTile.ttTRole{display:none!important}
html body #v_exam #tcard .tdMine .tdTile.ttTCls{grid-column:1/-1;order:9}
html body #v_exam #tcard .tdMine .tdTile.ttTCls b{direction:ltr;text-align:left;unicode-bidi:plaintext;font-size:13px!important}
html body #v_exam #tcard .tdMine .tdTile.ttTCls i{font-style:normal;color:#4b5a78;font-weight:700}
html body #v_exam #tcard .tdMine>.ttExT{margin-top:8px!important;background:#fff;border:1px solid #cfe9d7;border-radius:12px;padding:8px 10px;overflow-x:auto}
html body #v_exam #tcard .tdMine>.ttExT>small{display:block;font-size:12.5px;font-weight:800;color:#14532d;margin-bottom:4px}
html body #v_exam #tcard .tdMine>.ttExT table{width:100%;border-collapse:collapse;font-size:13.5px}
html body #v_exam #tcard .tdMine>.ttExT th{font-size:11.5px;color:#4b5a78;font-weight:700;text-align:start;padding:4px 6px;border-bottom:1.5px solid #cfe9d7;white-space:nowrap}
html body #v_exam #tcard .tdMine>.ttExT td{padding:6px;border-bottom:1px solid #eef5f0;vertical-align:top}
html body #v_exam #tcard .tdMine>.ttExT tr:last-child td{border-bottom:0}
html body #v_exam #tcard .tdMine>.ttExT td:first-child,html body #v_exam #tcard .tdMine>.ttExT td:nth-child(3){direction:ltr;unicode-bidi:plaintext;font-weight:800;white-space:nowrap}
html body #v_exam #tcard .tdMine>.ttExT td:nth-child(4){white-space:nowrap}
html body #v_exam #tcard .tdMine>.ttExT td:last-child{text-align:center;font-weight:800}
html body #v_exam #tcard .tdMine>.ttExT td b{display:block;color:#0f172a}
html body #v_exam #tcard .tdMine>.ttExT td small{display:block;color:#4b5a78;font-size:12px}
html body #v_exam #tcard .tdMine>.tdWith{margin-top:8px!important;padding:7px 10px!important;background:#fff!important;border:1px solid #cfe9d7!important;border-radius:12px!important}
html body #v_exam #tcard .tdMine>.tdWith small{font-size:12px!important}
html body #v_exam #tcard .tdMine .tdWp{font-size:12.5px!important;padding:3px 9px!important}
html body #v_exam #tcard .tdMine>.tdStu{margin-top:8px!important;padding:8px 12px!important;border-radius:12px!important;background:#fff!important;border:1.5px dashed #4a9b63!important;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px}
html body #v_exam #tcard .tdMine>.tdStu>b{font-size:13.5px!important;color:#14532d!important}
html body #v_exam #tcard .tdMine>.tdStu>.tdCl{display:none!important}
html body #v_exam #tcard .tdMine>.tdStu>small{font-size:12px!important;margin:0!important;white-space:nowrap}
html body #v_exam #tcard .tdMine>.tdBtns{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin-top:10px!important;padding:0!important}
html body #v_exam#v_exam #tcard#tcard .tdMine.tdMine>.tdBtns>button.btn{width:100%!important;box-sizing:border-box;display:flex!important;align-items:center;justify-content:center;height:40px!important;min-height:0!important;padding:0 8px!important;font-size:13.5px!important;border-radius:12px!important;margin:0!important;white-space:nowrap;background:#fff!important;color:#14532d!important;border:1.5px solid #9fd3ae!important;box-shadow:none!important}
html body #v_exam#v_exam #tcard#tcard .tdMine.tdMine>.tdBtns>button.ttPri.ttPri{background:#16a34a!important;color:#fff!important;border-color:#15803d!important}
html body #v_exam #tcard .tdMine>.tdBtns>button.ttWide{grid-column:1/-1}
html body #v_exam #tcard .tdMine>.tdThanks{margin-top:10px!important;padding:8px 12px!important;border-radius:12px!important;text-align:center}
html body #v_exam #tcard .tdMine>.tdThanks b{font-size:13px!important}
html body #v_exam #tcard .tdMine>.tdThanks small{display:none!important}
html body #v_exam #tcard .tdMine>.tdNav{display:grid!important;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px!important}
html body #v_exam #tcard .tdMine>.tdNav>button{width:100%!important;height:36px!important;min-height:0!important;border-radius:12px!important;font-size:13px!important;margin:0!important;padding:0 8px!important;justify-content:center}`;
function mineFix(v){v.querySelectorAll('#tcard .tdMine').forEach(h=>{if(h.dataset.tt7)return;h.dataset.tt7='1';
 const stu=h.querySelector(':scope>.tdStu');const cn=stu?[...stu.querySelectorAll('.tdC')].map(x=>{const m=/^(.*?)\s*·\s*(\d+)$/.exec(x.textContent.trim());return m?[m[1],m[2]]:[x.textContent.trim(),'']}):[];
 h.querySelectorAll('.tdGrid>.tdTile').forEach(t=>{const k=((t.querySelector('small')||{}).textContent||'').trim(),b=t.querySelector('b');
  if(/^Role|الدور/.test(k))t.classList.add('ttTRole');
  else if(/^Exam|الاختبار/.test(k)){const sm=t.querySelector('small');if(sm)sm.textContent='Exam type | النوع';if(b){const p=b.textContent.split(' · ');b.textContent=p[p.length-1]}}
  else if(/^Supervisor|المشرف/.test(k)){const sm=t.querySelector('small');if(sm)sm.textContent='مشرف المبنى · Building supervisor'}
  else if(/^Class|الصف/.test(k)){t.classList.add('ttTCls');if(b&&cn.length){b.textContent='';cn.forEach(([c,n],i)=>{if(i)b.append(' · ');b.append(c+(n?' ':''));if(n){const e=document.createElement('i');e.textContent='('+n+')';b.append(e)}})}}});
 if(stu){const s=stu.querySelector('small');if(s)s.textContent='👆 الأسماء · Names'}
 h.querySelectorAll(':scope>.tdBtns>button').forEach(b=>{const t=b.textContent;if(/Timer|المؤقت|attendance|الحضور|أخذ الغياب/i.test(t))b.classList.add('ttPri');if(/Edit invigilators|تعديل أسماء|Absentees|كشف الغياب/.test(t))b.classList.add('ttHide');if(/Seating|مخطط الجلوس/.test(t))b.classList.add('ttWide')})})}
function cardFix(v){mineFix(v);v.querySelectorAll('#tcard .tdHall').forEach(h=>{if(h.dataset.tt7)return;h.dataset.tt7='1';
 h.querySelectorAll('.tdGrid>.tdTile').forEach(t=>{const k=((t.querySelector('small')||{}).textContent||'').trim(),b=t.querySelector('b');
  if(/^(Date|التاريخ)/.test(k))t.classList.add('ttTDate');
  else if(/^(Time|الوقت)/.test(k)){t.classList.add('ttTTime');const m=b&&/^\s*(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)\s*\((\d+)\s*min\)/.exec(b.textContent);if(m){b.textContent=m[1]+'–'+m[2];const sm=t.querySelector('small');if(sm)sm.textContent=k.replace(/\s*·.*$/,'')+' · '+m[3]+' min'}}
  else if(/^(Subject|المادة)/.test(k))t.classList.add('ttTSub');
  else if(/^(Exam type|نوع)/.test(k)){t.classList.add('ttTType');if(b){const x=b.textContent.split(' · ')[0].trim();if(x)b.textContent=x}}
  else if(/^(Class|الصف|الشعب)/.test(k))t.classList.add('ttTCls')});
 const sl=[...h.querySelectorAll(':scope>small.tdNmH')].find(s=>/—/.test(s.textContent)&&/\(\d+\)/.test(s.textContent));
 const ct=h.querySelector('.tdTile.ttTCls b');
 if(sl&&ct){const m=[...sl.textContent.split('—').slice(1).join('—').matchAll(/(\S+?)\s*\((\d+)\)/g)];if(m.length){ct.textContent='';m.forEach(([,c,n],i)=>{if(i)ct.append(' · ');ct.append(c+' ');const e=document.createElement('i');e.textContent='('+n+')';ct.append(e)});sl.classList.add('ttStuL')}}
 const sp=[...h.querySelectorAll(':scope>.tdSup')];if(sp.length>1){const r=document.createElement('div');r.className='ttSupR';sp[0].before(r);sp.forEach(s=>r.append(s))}
 h.querySelectorAll('.tdNm').forEach(n=>{const tn=[...n.childNodes].filter(x=>x.nodeType===3&&x.textContent.trim());const t=tn.map(x=>x.textContent).join('').trim();if(!t)return;n.title=t;const sp=document.createElement('span');sp.className='ttNmT';sp.textContent=t;tn[0].replaceWith(sp);tn.slice(1).forEach(x=>x.remove())});
 const nb=h.querySelector(':scope>.tdSb'),bt=h.querySelector(':scope>.tdBtns');if(nb&&bt)bt.prepend(nb)})}
/* لون يوم مراقبتي متناسق مع بطاقة «مراقبتك» (أنماط مضمّنة لتغلب أنماط الموقع) */
const mineStyle=(b,m)=>{const on=b.classList.contains('on');const k=m?(on?'mo':'m'):'';if(b.dataset.ttm===k&&(!m||b.style.getPropertyValue('background')))return;b.dataset.ttm=k;
 ['background','color','border-color'].forEach(p=>b.style.removeProperty(p));
 if(m){b.style.setProperty('background',on?'linear-gradient(180deg,#22c55e,#15803d)':'#ecfdf3','important');b.style.setProperty('color',on?'#fff':'#166534','important');b.style.setProperty('border-color',on?'#15803d':'#16a34a','important')}};
let ADM2=null;const chkAdm2=async()=>{if(ADM2!==null)return;ADM2=false;try{if(sessionStorage.getItem('tt_role')==='student')return;const u=window.claude&&await window.claude.use('user');ADM2=!!(u&&await u.canEdit())}catch(e){}if(!ADM2)setTimeout(()=>{ADM2=null},15000)};
const myDutyDays=()=>{const S=new Set();try{const I=window.__exInfo?window.__exInfo(false):null;((I&&I.list)||[]).forEach(r=>{if(r&&r.date)S.add(r.date)})}catch(e){}return S};
const tabDate=t=>{const x=String(t).replace(/[🔒🙈📋·]|اليوم/g,'').trim();const d=new Date(x+' 12:00');if(isNaN(d))return '';return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* أسماء المراقبين: استيراد كشف (Excel/CSV/نص) أو إضافة أسماء خارج القائمة — للمالك ولمن يعدّ المراقبة */
const nmCan=()=>{try{return isOwner()||!!(window.__exCanEd&&window.__exCanEd())}catch(e){return false}};
const nmClean=s=>String(s==null?'':s).replace(/[‎‏‪-‮]/g,'').replace(/^\s*[\d٠-٩]+\s*[-.)\/:]\s*/,'').replace(/\s+/g,' ').trim();
const nmOk=s=>s.length>=3&&s.length<=60&&/[A-Za-z؀-ۿ]/.test(s)&&!/^(name|names|الاسم|اسم المعلم|الأسماء|اسم المراقب|teacher|teachers|المعلم|م|no\.?|#)$/i.test(s)&&!/@|https?:/i.test(s);
const nmHave=()=>{const S=new Set();try{(typeof NAMES_EX!=='undefined'?NAMES_EX:[]).forEach(n=>S.add(String(n).toLowerCase().trim()))}catch(e){}return S};
const nmXlsx=()=>window.XLSX?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=res;s.onerror=()=>rej(new Error('x'));document.head.append(s)});
function nmFromRows(R){R=(R||[]).filter(r=>r&&r.some(c=>String(c==null?'':c).trim()));if(!R.length)return [];
 const W=Math.max(...R.map(r=>r.length));let col=-1,hr=-1;
 for(let i=0;i<Math.min(5,R.length)&&col<0;i++)R[i].forEach((c,j)=>{if(col<0&&/^(الاسم|اسم|اسم المعلم|اسم المراقب|الأسماء|المعلم|المراقب|المعلمون|المراقبون|الاسم الكامل|name|names|teacher|teachers|teacher name|full name|invigilator)$/i.test(String(c||'').trim())){col=j;hr=i}});
 if(hr>=0)R=R.slice(hr+1);
 if(col<0){let best=-1;for(let j=0;j<W;j++){const k=R.filter(r=>nmOk(nmClean(r[j]))&&!/^\d+$/.test(String(r[j]).trim())).length;if(k>best){best=k;col=j}}}
 return R.map(r=>nmClean(r[col])).filter(nmOk)}
const nmFromText=t=>nmFromRows(String(t||'').split(/\r?\n/).map(l=>l.split(/\t|,|;|،/)));
async function nmSave(L){const ex=document.getElementById('exTea');let b=ex;
 if(!b){try{window.__exStudio&&window.__exStudio()}catch(e){}b=document.getElementById('exTea')}
 if(b&&b.style.display!=='none')b.click();
 if(!ex){window.__exAdv=false;try{window.__exDraw&&window.__exDraw()}catch(e){}}
 const ov=document.getElementById('dtOv');if(!ov)return {ok:0,bad:L,err:1};ov.style.display='none';
 const inp=ov.querySelector('.dtCard input'),add=[...ov.querySelectorAll('.dtCard button')].find(x=>/إضافة المعلم|Add teacher/.test(x.textContent));
 if(!inp||!add){ov.remove();return {ok:0,bad:L,err:1}}
 let ok=0;const bad=[];for(const n of L){inp.value=n;try{add.click()}catch(e){}const m=ov.querySelector('.dtMsg');if(m&&m.classList.contains('ok'))ok++;else bad.push(n)}
 ov.remove();return {ok,bad}}
function nmOpenApp(){const ex=document.getElementById('exTea');if(ex){ex.click();return}try{window.__exStudio&&window.__exStudio()}catch(e){}const b=document.getElementById('exTea');if(b)b.click();window.__exAdv=false;try{window.__exDraw&&window.__exDraw()}catch(e){}}
function nmDlg(){const o=$('ttNm');if(o)o.remove();
 const ov=document.createElement('div');ov.id='ttNm';ov.innerHTML=`<div class="nmBx"><div class="nmHd"><b>👥 أسماء المراقبين</b><button type="button" data-k="x">✕ إغلاق</button></div>
<p class="nmSub">أضف أسماء غير موجودة في الكشف الأصلي لتظهر في قوائم «اختر الأسماء» والتوزيع. الأسماء الموجودة مسبقًا تُتجاهل تلقائيًا.</p>
<section><h4>✍️ إضافة اسم</h4><div class="nmRow"><input type="text" data-k="one" placeholder="الاسم الكامل"><button type="button" class="pr" data-k="add1">＋ إضافة</button></div></section>
<section><h4>📥 استيراد كشف أسماء</h4><div class="nmRow"><button type="button" data-k="file">📂 اختيار ملف (Excel · CSV · TXT)</button><small class="nmH">أو الصق الأسماء أدناه — اسم في كل سطر، أو انسخ عمود الأسماء من Excel</small></div>
<input type="file" data-k="fi" accept=".xlsx,.xls,.csv,.txt" hidden><textarea data-k="ta" placeholder="محمد أحمد علي&#10;Sara Ali Hassan&#10;..."></textarea>
<div class="nmChips" data-k="pv"></div><div class="nmRow" style="margin-top:8px"><button type="button" class="pr" data-k="save" disabled>✔ حفظ الأسماء الجديدة</button><button type="button" data-k="clr">مسح</button></div></section>
<div class="nmMsg" data-k="msg"></div>
<section><div class="nmRow"><button type="button" data-k="app">📋 الأسماء المضافة سابقًا (تعديل · حذف)</button></div></section></div>`;
 const q=k=>ov.querySelector('[data-k="'+k+'"]');const msg=(t,c)=>{const m=q('msg');m.textContent=t;m.className='nmMsg '+(c||'')};
 let L=[];const paint=()=>{const H=nmHave(),pv=q('pv');pv.innerHTML='';const seen=new Set();let nw=0;
  L=L.filter(n=>{const k=n.toLowerCase();if(seen.has(k))return false;seen.add(k);return true});
  L.forEach((n,i)=>{const old=H.has(n.toLowerCase());if(!old)nw++;const c=document.createElement('span');c.className='nmC'+(old?' old':'');c.title=old?'موجود مسبقًا':'جديد';c.textContent=n+' ';const x=document.createElement('i');x.textContent='✕';x.onclick=()=>{L.splice(i,1);paint()};c.append(x);pv.append(c)});
  const s=q('save');s.disabled=!nw;s.textContent=nw?'✔ حفظ '+nw+' اسمًا جديدًا':'✔ حفظ الأسماء الجديدة';
  if(L.length)msg(L.length+' اسمًا في الكشف · الجديد منها '+nw+(L.length>nw?' · المشطوب موجود مسبقًا':''),'');return nw};
 const close=()=>ov.remove();q('x').onclick=close;ov.onclick=e=>{if(e.target===ov)close()};
 const doSave=async list=>{const H=nmHave();const nw=list.filter(n=>!H.has(n.toLowerCase()));if(!nw.length){msg('⚠ كل الأسماء موجودة مسبقًا','bad');return false}
  msg('⏳ جارٍ الحفظ…','');await new Promise(r=>setTimeout(r,30));const r=await nmSave(nw);
  if(r.err){msg('⚠ تعذّر الحفظ — تأكد أن لديك صلاحية إعداد المراقبة','bad');return false}
  msg('✔ أُضيف '+r.ok+' اسمًا'+(r.bad.length?' · لم يُضف: '+r.bad.join('، '):'')+' — يظهرون الآن في «اختر الأسماء»',r.bad.length?'bad':'ok');return true};
 q('add1').onclick=async()=>{const n=nmClean(q('one').value);if(!nmOk(n)){msg('⚠ اكتب الاسم كاملًا','bad');return}if(await doSave([n]))q('one').value='';q('one').focus()};
 q('one').onkeydown=e=>{if(e.key==='Enter')q('add1').click()};
 let tT=0;q('ta').oninput=()=>{clearTimeout(tT);tT=setTimeout(()=>{L=nmFromText(q('ta').value);paint();if(!L.length)msg('','')},250)};
 q('file').onclick=()=>q('fi').click();
 q('fi').onchange=async()=>{const f=q('fi').files[0];if(!f)return;msg('⏳ قراءة الملف…','');
  try{if(/\.(xlsx|xls)$/i.test(f.name)){await nmXlsx();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});let R=[];wb.SheetNames.forEach(sn=>{const r=nmFromRows(XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:''}));R=R.concat(r)});L=R}
   else L=nmFromText(await f.text());
   q('ta').value=L.join('\n');if(!paint())msg(L.length?'⚠ كل الأسماء في الملف موجودة مسبقًا':'⚠ لم أجد أسماء في الملف','bad')}catch(e){msg('⚠ تعذّرت قراءة الملف','bad')}q('fi').value=''};
 q('save').onclick=async()=>{if(await doSave(L)){L=[];q('ta').value='';q('pv').innerHTML='';const s=q('save');s.disabled=true;s.textContent='✔ حفظ الأسماء الجديدة'}};
 q('clr').onclick=()=>{L=[];q('ta').value='';paint();msg('','')};
 q('app').onclick=()=>{close();nmOpenApp()};
 document.body.append(ov);q('one').focus()}
function nmBtn(v){const can=nmCan();let bar=$('ttNmBar');
 if(!can){if(bar)bar.remove();return}
 const vb=v.querySelector('.vban');if(!vb)return;
 if(bar&&bar.previousElementSibling===vb)return;if(!bar){bar=document.createElement('div');bar.id='ttNmBar';const b=document.createElement('button');b.type='button';b.id='ttNmBtn';b.textContent='👥 أسماء المراقبين · استيراد كشف / إضافة اسم';b.onclick=nmDlg;bar.append(b)}
 vb.after(bar)}
function exFix(){const v=$('v_exam');if(!v)return;const own=isOwner();if(!own&&ADM2===null)chkAdm2();let abs=false;try{abs=!!(window.__absCan&&window.__absCan())}catch(e){}
 document.body.classList.toggle('ttOwn',own);document.body.classList.toggle('ttAdm',own||ADM2===true||abs);if(!v.getClientRects().length)return;
 const MD=myDutyDays();const now=new Date();const TD=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');v.querySelectorAll('.tdTabs .tdTab:not(.nav)').forEach(b=>{const d=b.dataset.d||tabDate(b.textContent);const p=!!d&&d<TD;const m=!!d&&MD.has(d)&&!p;b.classList.toggle('ttMine',m);b.classList.toggle('ttPast',p)});
 nmBtn(v);
 if(!$('ttExCss')){const c=document.createElement('style');c.id='ttExCss';c.textContent=exCss+'\n'+cardCss+'\n'+mineCss;document.head.append(c)}
 cardFix(v);
 v.querySelectorAll('.tdFil').forEach(fil=>{if(fil.closest('details.ttExF'))return;const cb=fil.parentElement.querySelector(':scope > .tdCb');
  const d=document.createElement('details');d.className='ttExF';d.open=EXF;d.innerHTML='<summary>🔎 البحث والتصفية <small>المراقب · القاعة · المادة · الصف · المنطقة · الوقت · الطلاب</small></summary>';d.addEventListener('toggle',()=>{EXF=d.open});
  (cb||fil).before(d);if(cb)d.append(cb);d.append(fil)});
 const s2=v.querySelector('.tdSeg2');if(s2){const cards=[...s2.querySelectorAll('button')].find(b=>/بطاقات|Cards/i.test(b.textContent));if(cards&&!cards.classList.contains('on')&&!s2.dataset.tt){s2.dataset.tt='1';cards.click()}}
}
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('#v_exam .rsvBx>.rsvH');if(!h)return;h.parentElement.classList.toggle('ttOpen')},true);
let raf=0;const tick=()=>{raf=0;try{edMount()}catch(e){}try{barTick()}catch(e){}try{bellX()}catch(e){}try{rsFix()}catch(e){}try{exFix()}catch(e){}};
const sched=()=>{if(!raf)raf=requestAnimationFrame(tick)};
let busyT=false;new MutationObserver(()=>{if(busyT)return;busyT=true;try{tick()}finally{busyT=false}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
setInterval(sched,1500);sched();
})();
