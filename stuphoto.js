/* Student photos — owner imports a ZIP (folders/ID.jpg); photos are stored in Firestore (collection "stuphoto", 64 shards keyed by student ID)
   and are shown to signed-in staff only: in the owner's "Student data" panel and next to any student search box.
   Nothing is written to this public repository. */
(function(){
'use strict';
var SH=64,cache={},pend={};
var T=function(a,e){return a+' · '+e};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var isOwner=function(){try{return !!(window.__ownMe07&&window.__ownMe07())}catch(e){return false}};
var signed=function(){try{return !!(window.__fbWho&&window.__fbWho())}catch(e){return false}};
var shard=function(id){id=String(id||'').replace(/\D/g,'');var n=0;for(var i=0;i<id.length;i++)n=(n*10+(+id[i]))%SH;return 's'+n};
var dbP=null;var DB=function(){if(!dbP)dbP=(window.claude&&window.claude.use?window.claude.use('db'):Promise.resolve(null)).catch(function(){return null});return dbP};
var roster=function(){try{var o=JSON.parse(localStorage.getItem('tt_roster')||'null');if(o&&Array.isArray(o.rows)&&o.rows.length)return o.rows}catch(e){}return window.__EXR||[]};
var nz=function(s){return String(s||'').toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()};
var ck=function(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')};
/* ---- read ---- */
function loadShard(k){if(cache[k])return Promise.resolve(cache[k]);if(pend[k])return pend[k];
 pend[k]=DB().then(function(db){if(!db){delete pend[k];return {__err:'not-signed-in'}}return db.doc('stuphoto/'+k).get().then(function(d){var o=(d&&d.exists&&d.data())||{};cache[k]=o;return o})}).catch(function(e){delete pend[k];return {__err:(e&&e.code)||'err'}});return pend[k]}
function photo(id){id=String(id||'').trim();if(!id)return Promise.resolve(null);return loadShard(shard(id)).then(function(o){return (o&&o[id])||null})}
function why(id){return loadShard(shard(id)).then(function(o){var e=o&&o.__err;if(e==='not-signed-in')return T('سجّل الدخول بحسابك لرؤية الصور','Sign in to see photos');if(e&&/permission/.test(e))return T('لا صلاحية لقراءة الصور (راجع قاعدة Firebase)','No permission to read photos (check the Firebase rule)');if(e)return T('تعذّر تحميل الصورة','Could not load the photo')+' ('+e+')';return T('لا توجد صورة لهذا الطالب','No photo for this student')})}
window.__stuPhoto=photo;
/* ---- search ---- */
function find(q,max){q=String(q||'').trim();if(q.length<2)return [];var R=roster(),out=[],nq=nz(q),cq=ck(q),dq=q.replace(/\D/g,'');
 for(var i=0;i<R.length&&out.length<(max||40);i++){var r=R[i];if(!r||!r[2])continue;var id=String(r[8]||''),hit=false;
  if(dq.length>=3&&id.indexOf(dq)>-1)hit=true;
  else if(nq.length>=3&&/[^\d]/.test(q)&&nz(r[2]).indexOf(nq)>-1)hit=true;
  else if(cq.length>=3&&/[A-Z]/i.test(q)&&(ck(r[1])===cq||ck(r[11])===cq||ck(r[1]).indexOf(cq)===0))hit=true;
  if(hit)out.push({id:id,n:r[2],c:r[1],g:r[0]})}return out}
function card(s,big){var w=big?360:112,h=Math.round(w*1.25);
 var d=document.createElement('div');d.className='spC'+(big?' big':'');
 d.innerHTML='<div class="spI" style="width:'+w+'px;height:'+h+'px"><span>🧑‍🎓</span></div><b>'+esc(s.n)+'</b><small>'+esc(s.c)+'</small><code>'+esc(s.id)+'</code>';
 photo(s.id).then(function(u){var b=d.querySelector('.spI');if(u&&/^data:image\//.test(u)){b.innerHTML='';var im=new Image();im.alt=s.n;im.src=u;b.appendChild(im)}else{b.querySelector('span').textContent='🙂';why(s.id).then(function(t){b.title=t;var m=document.createElement('small');m.textContent=t;m.style.cssText='display:block;color:#b45309;font-size:11.5px;max-width:200px';d.insertBefore(m,d.children[1])})}});
 return d}
/* ---- styles ---- */
var css=document.createElement('style');css.textContent=
'.spC{display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px;border-radius:18px;background:#fff;border:1px solid #dbe6f5;box-shadow:0 6px 16px rgba(19,48,110,.08);text-align:center;font-family:Cairo,Inter,system-ui,sans-serif;color:#13306e}'+
'.spC b{font-size:13.5px;line-height:1.35;max-width:360px}.spC.big b{font-size:18px}.spC.big small{font-size:16px}.spC.big code{font-size:15px}.spC small{color:#1f5aa8;font-weight:700;direction:ltr}.spC code{font-size:12px;color:#64748b;direction:ltr}'+
'.spI{max-width:100%;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,#eef5ff,#f3faf4);display:flex;align-items:center;justify-content:center;font-size:40px;border:3px solid #fff;box-shadow:0 4px 14px rgba(19,48,110,.15)}.spI img{width:100%;height:100%;object-fit:cover;display:block}'+
'#spPop{position:absolute;z-index:2147482000;max-width:min(92vw,640px);background:#f7faff;border:1px solid #cddcf2;border-radius:18px;padding:10px;box-shadow:0 16px 40px rgba(19,48,110,.25);display:flex;flex-wrap:wrap;gap:8px;justify-content:center}'+
'#spPop .x{position:absolute;top:4px;inset-inline-end:8px;border:0;background:none;font-size:16px;cursor:pointer;color:#64748b}'+
'#spM{position:fixed;inset:0;z-index:2147481000;background:rgba(10,25,60,.45);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}'+
'#spM .bx{background:#f7faff;border-radius:24px;max-width:1100px;width:100%;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.3);font-family:Cairo,Inter,system-ui,sans-serif;color:#13306e}'+
'#spM h3{margin:0 0 4px;font-size:22px}#spM .rw{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}'+
'#spM input[type=search]{flex:1 1 260px;font:inherit;font-size:16px;padding:10px 14px;border-radius:14px;border:1.5px solid #b6c8e6;background:#fff}'+
'#spM button{font:inherit;font-weight:800;border-radius:14px;padding:9px 14px;border:1.5px solid #1f5aa8;background:#fff;color:#1f5aa8;cursor:pointer}#spM button.pr{background:#1f5aa8;color:#fff}'+
'#spM .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));justify-items:center;gap:12px;margin-top:10px}#spM .ms{font-size:13.5px;color:#334155;white-space:pre-wrap}#spM .ms.bad{color:#b91c1c}'+
'#spM pre{direction:ltr;text-align:left;background:#0f172a;color:#e2e8f0;padding:10px;border-radius:12px;font-size:12px;overflow:auto}'+
'.spHome{margin-top:10px;font-weight:800;border-radius:999px;padding:10px 18px;border:1.5px solid #7c3aed;background:#7c3aed;color:#fff;cursor:pointer;font-size:15px}';
document.head.appendChild(css);
/* ---- floating photos next to any student search box (staff only) ---- */
var pop=null,tmo=null;
function hidePop(){if(pop){pop.remove();pop=null}}
function showPop(inp,list){hidePop();if(!list.length)return;pop=document.createElement('div');pop.id='spPop';var x=document.createElement('button');x.className='x';x.type='button';x.textContent='✕';x.onclick=hidePop;pop.appendChild(x);
 list.slice(0,12).forEach(function(s){pop.appendChild(card(s,list.length<=2))});
 if(list.length>12){var m=document.createElement('small');m.textContent=T('و'+(list.length-12)+' آخرون — اكتب أكثر لتضييق البحث','+'+(list.length-12)+' more — type more to narrow');m.style.cssText='width:100%;text-align:center;color:#64748b';pop.appendChild(m)}
 document.body.appendChild(pop);var r=inp.getBoundingClientRect();var top=window.scrollY+r.bottom+6,left=window.scrollX+r.left;pop.style.top=top+'px';var pw=pop.offsetWidth;left=Math.max(window.scrollX+8,Math.min(left,window.scrollX+document.documentElement.clientWidth-pw-8));pop.style.left=left+'px'}
var STU_RX=/طالب|الطالب|student/i;
document.addEventListener('input',function(e){var t=e.target;if(!t||t.tagName!=='INPUT')return;if(t.closest&&t.closest('#spM'))return;
 var ph=t.getAttribute('placeholder')||'';if(!(t.id==='gs'||STU_RX.test(ph)))return;if(!signed())return;
 clearTimeout(tmo);tmo=setTimeout(function(){var v=t.value;var L=find(v,41);if(L.length>40)L=[];showPop(t,L)},260)},true);
document.addEventListener('click',function(e){if(pop&&!pop.contains(e.target)&&!(e.target.tagName==='INPUT'))hidePop()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')hidePop()},true);
/* ---- owner panel ---- */
function loadZip(){return window.JSZip?Promise.resolve(window.JSZip):new Promise(function(res,rej){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=function(){res(window.JSZip)};s.onerror=function(){rej(new Error('JSZip'))};document.head.appendChild(s)})}
function shrink(blob){return createImageBitmap(blob).then(function(bm){var W=360,H=450,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d');
 var sr=bm.width/bm.height,tr=W/H,sw,sh,sx,sy;if(sr>tr){sh=bm.height;sw=sh*tr;sx=(bm.width-sw)/2;sy=0}else{sw=bm.width;sh=sw/tr;sx=0;sy=Math.max(0,(bm.height-sh)*0.25)}
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(bm,sx,sy,sw,sh,0,0,W,H);try{bm.close()}catch(e){}return cv.toDataURL('image/jpeg',0.82)})}
var E1=['mohammad.salamin','actvet.gov.ae'].join(String.fromCharCode(64)),E2=['masalameen','gmail.com'].join(String.fromCharCode(64));var RULES="    match /stuphoto/{d} {\n      allow read: if ok() && (mail().matches('.*@actvet[.]gov[.]ae') || mail() == '"+E2+"');\n      allow write: if ok() && mail() in ['"+E1+"', '"+E2+"'];\n    }";
var cfgAll=false,cfgAt=0,cfgN=0,cfgWhen=0;function refreshCfg(){if(!signed())return;if(Date.now()-cfgAt<60000)return;cfgAt=Date.now();delete cache.cfg;delete pend.cfg;loadShard('cfg').then(function(o){cfgAll=!!(o&&o.all===true);cfgN=+(o&&o.n)||0;cfgWhen=+(o&&o.at)||0})}
var canSee=function(){return isOwner()||(cfgAll&&signed())};
function openPanel(){if(!canSee())return;var OWN=isOwner();var o=document.getElementById('spM');if(o)o.remove();
 var M=document.createElement('div');M.id='spM';M.onclick=function(e){if(e.target===M)M.remove()};
 var bx=document.createElement('div');bx.className='bx';M.appendChild(bx);
 var R=roster();
 bx.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>🧑‍🎓 '+T('بيانات الطلاب','Student data')+' <small style="font-size:13px;color:#7c3aed">('+(OWN?(cfgAll?T('ظاهر لكل المعلمين','visible to all teachers'):T('لك وحدك','owner only')):T('للمعلمين','staff'))+')</small></h3><button type="button" class="cl">✕</button></div>'+
  '<div class="ms">'+T('ابحث بالرقم أو الاسم أو الصف. الصور محفوظة في قاعدة بيانات المدرسة، ولا تظهر إلا للمعلمين الداخلين بحساباتهم.','Search by ID, name or class. Photos are stored in the school database and shown to signed-in staff only.')+' · '+R.length+' '+T('طالبًا في الكشف','students in the roster')+'</div>'+
  '<div class="rw"><input type="search" placeholder="🔎 '+T('رقم الطالب أو اسمه أو صفه','Student ID, name or class')+'">'+(OWN?'<button type="button" class="pr im">📥 '+T('استيراد صور الطلاب (ZIP)','Import student photos (ZIP)')+'</button><input type="file" accept=".zip,application/zip" hidden><label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;cursor:pointer"><input type="checkbox" class="all"'+(cfgAll?' checked':'')+'> '+T('إظهار هذا الحقل لكل المعلمين','Show this panel to all teachers')+'</label>':'')+'</div><div class="ms st"></div><div class="gr"></div>';
 document.body.appendChild(M);
 bx.querySelector('.cl').onclick=function(){M.remove()};
 var q=bx.querySelector('input[type=search]'),gr=bx.querySelector('.gr'),st=bx.querySelector('.st'),fi=bx.querySelector('input[type=file]');
 var draw=function(){gr.innerHTML='';var L=find(q.value,60);if(!q.value.trim()){st.textContent='';return}if(!L.length){st.textContent=T('لا نتائج','No results');return}st.textContent=L.length+(L.length>=60?'+':'')+' '+T('نتيجة','results');L.forEach(function(s){gr.appendChild(card(s,true))})};
 var tm=null;q.oninput=function(){clearTimeout(tm);tm=setTimeout(draw,200)};
 var ac=bx.querySelector('.all');if(ac)ac.onchange=function(){var v=ac.checked;DB().then(function(db){if(!db)throw {code:'not-signed-in'};return db.doc('stuphoto/cfg').set({all:v,n:cfgN,at:cfgWhen})}).then(function(){cfgAll=v;cache.cfg={all:v};st.className='ms st';st.textContent='✔ '+(v?T('صار الحقل ظاهرًا لكل المعلمين','The panel is now visible to all teachers'):T('صار الحقل لك وحدك','The panel is now owner only'))}).catch(function(e){ac.checked=!v;st.className='ms st bad';st.textContent='⚠ '+((e&&e.code)||e)})};
 if(OWN){st.className='ms st';st.textContent='…';cfgAt=0;delete cache.cfg;DB().then(function(db){if(!db){st.className='ms st bad';st.textContent='⚠ '+T('لست داخلًا بحسابك في قاعدة البيانات — سجّل الخروج ثم ادخل بحسابك وكلمة مرورك','You are not signed in to the database — sign out and sign in again');return}return loadShard('cfg').then(function(o){var w=(window.__fbWho&&window.__fbWho())||null;var who=' — '+T('الحساب: ','account: ')+(w?w.e+' '+(w.v?'✔':'('+T('غير موثّق','not verified')+')'):T('لا أحد','none'));if(o&&o.__err){st.className='ms st bad';st.textContent='⚠ '+T('تعذّر الوصول إلى الصور: ','Cannot reach photos: ')+o.__err+who;return}cfgN=+(o&&o.n)||0;cfgWhen=+(o&&o.at)||0;if(cfgN){st.textContent='📷 '+T('الصور المحفوظة: ','Saved photos: ')+cfgN+(cfgWhen?' — '+new Date(cfgWhen).toLocaleString('ar-AE'):'')+who}else{st.className='ms st bad';st.textContent='⚠ '+T('لم تُستورد الصور بعد — اضغط «استيراد صور الطلاب (ZIP)» واختر ملف الصور.','No photos imported yet — press “Import student photos (ZIP)” and choose the file.')}})})}
 if(!OWN){setTimeout(function(){q.focus()},50);return}
 bx.querySelector('.im').onclick=function(){fi.click()};
 fi.onchange=function(){var f=fi.files&&fi.files[0];fi.value='';if(!f)return;st.className='ms st';st.textContent=T('جارٍ قراءة الملف…','Reading the file…');
  loadZip().then(function(JZ){return JZ.loadAsync(f)}).then(function(z){var ents=[];z.forEach(function(p,e){if(e.dir)return;var m=p.match(/(?:^|\/)(\d{5,12})\.(jpe?g|png|webp)$/i);if(m)ents.push([m[1],e])});
   if(!ents.length)throw new Error(T('لم أجد صورًا أسماؤها أرقام الطلاب','no files named by student ID'));
   var S={},i=0;var step=function(){if(i>=ents.length)return Promise.resolve();var e=ents[i++];return e[1].async('blob').then(shrink).then(function(u){var k=shard(e[0]);(S[k]=S[k]||{})[e[0]]=u;if(i%20===0)st.textContent=T('تجهيز الصور ','Preparing photos ')+i+' / '+ents.length}).catch(function(){}).then(step)};
   return step().then(function(){return DB()}).then(function(db){if(!db)throw {code:'not-signed-in'};var ks=Object.keys(S),j=0,n=0;
    var put=function(){if(j>=ks.length)return Promise.resolve();var k=ks[j++];return loadShard(k).then(function(old){var o={};Object.keys(old||{}).forEach(function(x){if(x!=='__err')o[x]=old[x]});Object.keys(S[k]).forEach(function(x){o[x]=S[k][x];n++});return db.doc('stuphoto/'+k).set(o).then(function(){cache[k]=o;st.textContent=T('حفظ ','Saving ')+j+' / '+ks.length})}).then(put)};
    return put().then(function(){cfgN=cfgN>n?cfgN:n;cfgWhen=Date.now();return db.doc('stuphoto/cfg').set({all:cfgAll,n:cfgN,at:cfgWhen}).catch(function(){})}).then(function(){var ids={};R.forEach(function(r){ids[String(r[8])]=1});var hit=ents.filter(function(e){return ids[e[0]]}).length;
     st.textContent='✔ '+T('حُفظت ','Saved ')+n+' '+T('صورة','photos')+' — '+hit+' '+T('منها تطابق طلاب الكشف الحالي','match students in the current roster')+' ('+R.length+')';draw()})})})
  .catch(function(e){var c=(e&&e.code)||'';st.className='ms st bad';
   if(/permission/.test(c)){var w=(window.__fbWho&&window.__fbWho())||null;st.innerHTML='⚠ '+esc(T('أنت داخل الآن بحساب: ','Signed in as: ')+(w?w.e+(w.v?'':' — '+T('غير موثّق','not verified')):T('لا أحد','nobody')))+'<br>'+esc(T('قاعدة البيانات رفضت الحفظ: يلزم إضافة قاعدة صلاحيات لمجموعة stuphoto في Firebase (Firestore → Rules) ثم إعادة الاستيراد:','The database refused the save: add this rule for the stuphoto collection in Firebase (Firestore → Rules), then import again:'))+'<pre>'+esc(RULES)+'</pre>'}
   else st.textContent='⚠ '+(e&&e.message||c||e)})};
 setTimeout(function(){q.focus()},50)}
window.__stuPanel=openPanel;window.__stuCanSee=function(){return canSee()};
/* home button (owner only) */
function addHome(){refreshCfg();var ex=document.getElementById('spHomeB');if(ex)ex.remove();return;/* the panel now opens from the home orbit */var lab='🧑‍🎓 '+(isOwner()?(cfgAll?T('بيانات الطلاب (ظاهر لكل المعلمين)','Student data (all teachers)'):T('بيانات الطلاب (لك وحدك)','Student data (owner only)')):T('بيانات الطلاب','Student data'));if(ex){if(ex.textContent!==lab)ex.textContent=lab;return}var g=document.getElementById('homeGo');if(!g||!g.parentNode)return;
 var b=document.createElement('button');b.id='spHomeB';b.type='button';b.className='spHome';b.textContent=lab;b.onclick=openPanel;g.parentNode.insertBefore(b,g.nextSibling)}
setInterval(addHome,1500);
})();
