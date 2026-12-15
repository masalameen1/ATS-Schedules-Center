/* Student grades & absence — the owner imports report files exported from Al Manhal / Blackboard (xlsx, xls, csv, txt).
   Rows are matched to students by ID, stored in Firestore "stugrade" (64 shards, owner-only rule), and shown in the
   student card of the "Student data" panel. Nothing is written to this public repository. */
(function(){
'use strict';
var SH=64,cache={};
var T=function(a,e){return a+' · '+e};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var isOwner=function(){try{return !!(window.__ownMe07&&window.__ownMe07())}catch(e){return false}};
var shard=function(id){id=String(id||'').replace(/\D/g,'');var n=0;for(var i=0;i<id.length;i++)n=(n*10+(+id[i]))%SH;return 's'+n};
var dbP=null;var DB=function(){if(!dbP)dbP=(window.claude&&window.claude.use?window.claude.use('db'):Promise.resolve(null)).catch(function(){return null});return dbP};
var roster=function(){try{var o=JSON.parse(localStorage.getItem('tt_roster')||'null');if(o&&Array.isArray(o.rows)&&o.rows.length)return o.rows}catch(e){}return window.__EXR||[]};
var E1=['mohammad.salamin','actvet.gov.ae'].join(String.fromCharCode(64)),E2=['masalameen','gmail.com'].join(String.fromCharCode(64));
var RULE="    match /stugrade/{d} {\n      allow read, write: if request.auth != null && mail() in ['"+E1+"', '"+E2+"'];\n    }";
var SRC={mn:'📘 '+T('المنهل','Al Manhal'),bb:'🎓 '+T('بلاك بورد','Blackboard')};
var ABS=/غياب|غائب|حضور|absen|attend|late|تأخر/i;
function load(k){if(cache[k])return Promise.resolve(cache[k]);return DB().then(function(db){if(!db)return {__err:'not-signed-in'};return db.doc('stugrade/'+k).get().then(function(d){var o=(d&&d.exists&&d.data())||{};cache[k]=o;return o})}).catch(function(e){return {__err:(e&&e.code)||'err'}})}
/* ---- file parsing ---- */
function loadX(){return window.XLSX?Promise.resolve(window.XLSX):new Promise(function(res,rej){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=function(){res(window.XLSX)};s.onerror=function(){rej(new Error('XLSX library'))};document.head.appendChild(s)})}
function textRows(t){var sep=t.indexOf('\t')>-1?'\t':',';return t.split(/\r?\n/).map(function(l){if(sep==='\t')return l.split('\t').map(function(x){return x.replace(/^"|"$/g,'')});var o=[],c='',q=false;for(var i=0;i<l.length;i++){var ch=l[i];if(q){if(ch==='"'&&l[i+1]==='"'){c+='"';i++}else if(ch==='"')q=false;else c+=ch}else if(ch==='"')q=true;else if(ch===','){o.push(c);c=''}else c+=ch}o.push(c);return o})}
function readFile(f){return f.arrayBuffer().then(function(buf){var u=new Uint8Array(buf);
 /* Blackboard "xls" downloads are UTF-16 tab-separated text */
 if(u[0]===0xFF&&u[1]===0xFE)return [textRows(new TextDecoder('utf-16le').decode(buf))];
 if(u[0]===0xFE&&u[1]===0xFF)return [textRows(new TextDecoder('utf-16be').decode(buf))];
 var isZip=u[0]===0x50&&u[1]===0x4B,isOle=u[0]===0xD0&&u[1]===0xCF;
 if(!isZip&&!isOle){var t=new TextDecoder('utf-8').decode(buf);if(!/<table|<html/i.test(t))return [textRows(t.replace(/^﻿/,''))]}
 return loadX().then(function(X){var wb=X.read(buf,{type:'array',cellDates:true});return wb.SheetNames.map(function(n){return X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:''})})})})}
var digits=function(v){var m=String(v==null?'':v).match(/\d{5,12}/);return m?m[0]:''};
var SKIP=/^(last name|first name|name|student name|الاسم|اسم الطالب|username|student id|availability|last access|child course id|الرقم|رقم الطالب|م|#|no\.?|s\.?no)$/i;
function cleanHead(h){h=String(h||'').replace(/\s+/g,' ').trim();var m=h.match(/^(.*?)\s*\[Total Pts:\s*([\d.]+)[^\]]*\](?:\s*\|\s*\d+)?$/i);if(m)return m[1].trim()+' (/'+(+m[2])+')';return h.replace(/\s*\|\s*\d+$/,'')}
function parseSheet(rows,ids){var best=-1,bc=0;var W=0;rows.forEach(function(r){if(r.length>W)W=r.length});
 for(var c=0;c<W;c++){var n=0;for(var i=0;i<rows.length;i++)if(ids[digits(rows[i][c])])n++;if(n>bc){bc=n;best=c}}
 if(best<0||!bc)return null;
 var first=-1;for(var i=0;i<rows.length;i++)if(ids[digits(rows[i][best])]){first=i;break}
 var hr=-1;for(var j=first-1;j>=0&&j>=first-6;j--){var ne=rows[j].filter(function(x){return String(x).trim()}).length;if(ne>=2){hr=j;break}}
 var head=(hr>=0?rows[hr]:[]).map(cleanHead);
 var bb=head.some(function(h){return /^(username|last access|availability)$/i.test(h)});
 var out={};for(var i2=first;i2<rows.length;i2++){var r=rows[i2],id=digits(r[best]);if(!ids[id])continue;var d={};
  for(var c2=0;c2<r.length;c2++){if(c2===best)continue;var h=head[c2]||('#'+(c2+1));if(SKIP.test(h))continue;var v=String(r[c2]==null?'':r[c2]).trim();if(!v)continue;if(v.length>80)v=v.slice(0,80)+'…';d[h]=v}
  if(Object.keys(d).length)out[id]=d}
 return {out:out,bb:bb,n:Object.keys(out).length}}
/* ---- import ---- */
function importFiles(files,srcSel,st,done){var R=roster(),ids={};R.forEach(function(r){if(r[8])ids[String(r[8])]=1});
 if(!R.length){bad(st,T('كشف الطلاب غير محمّل في الموقع','The roster is not loaded'));return}
 var S={},tot=0,rep=[],i=0;st.className='ms st';st.textContent=T('جارٍ قراءة الملفات…','Reading files…');
 var step=function(){if(i>=files.length)return Promise.resolve();var f=files[i++];return readFile(f).then(function(sheets){var got=0,kind='';
  sheets.forEach(function(rows,si){var p=parseSheet(rows,ids);if(!p||!p.n)return;var src=srcSel==='auto'?(p.bb||/gc_|grade ?cent|blackboard/i.test(f.name)?'bb':'mn'):srcSel;kind=src;
   var lab=f.name.replace(/\.[^.]+$/,'').replace(/^gc_/,'').replace(/_fullgc_.*$/,'').slice(0,60)+(sheets.length>1?' — '+(si+1):'');lab=lab.replace(/[.\/~*\[\]]/g,'-');
   Object.keys(p.out).forEach(function(id){var k=shard(id);S[k]=S[k]||{};S[k][id]=S[k][id]||{};S[k][id][src]=S[k][id][src]||{};S[k][id][src][lab]={at:Date.now(),d:p.out[id]}});got+=p.n});
  tot+=got;rep.push((got?'✔ ':'⚠ ')+f.name+' — '+(got?got+' '+T('طالبًا','students')+' ('+SRC[kind]+')':T('لم أجد عمود أرقام يطابق طلاب الكشف','no ID column matching the roster')))}).catch(function(e){rep.push('⚠ '+f.name+' — '+(e&&e.message||e))}).then(step)};
 step().then(function(){if(!tot){bad(st,rep.join('\n'));return}return DB().then(function(db){if(!db)throw {code:'not-signed-in'};var ks=Object.keys(S),j=0;
  var put=function(){if(j>=ks.length)return Promise.resolve();var k=ks[j++];delete cache[k];return load(k).then(function(old){if(old&&old.__err&&old.__err!=='not-found')throw {code:old.__err};var o={};Object.keys(old||{}).forEach(function(x){if(x!=='__err')o[x]=old[x]});
   Object.keys(S[k]).forEach(function(id){var cur=o[id]||{};Object.keys(S[k][id]).forEach(function(src){cur[src]=cur[src]||{};Object.keys(S[k][id][src]).forEach(function(l){cur[src][l]=S[k][id][src][l]})});o[id]=cur});
   return db.doc('stugrade/'+k).set(o).then(function(){cache[k]=o;st.textContent=T('حفظ ','Saving ')+j+' / '+ks.length})}).then(put)};
  return put().then(function(){st.className='ms st';st.textContent=rep.join('\n')+'\n✔ '+T('حُفظت بيانات ','Saved data for ')+tot+' '+T('طالبًا — ابحث عن الطالب لترى غيابه ودرجاته','students — search a student to see it');done&&done()})})}).catch(function(e){var c=(e&&e.code)||'';if(/permission/.test(c)){st.className='ms st bad';st.innerHTML='⚠ '+esc(T('قاعدة البيانات رفضت الحفظ. أضف هذه الكتلة في Firebase (Firestore → Rules) فوق سطر match /{p=**} ثم أعد الاستيراد:','The database refused: add this block in Firebase rules above match /{p=**}, then import again:'))+'<pre>'+esc(RULE)+'</pre>'}else bad(st,(e&&e.message)||c||e)})}
function bad(st,m){st.className='ms st bad';st.textContent='⚠ '+m}
/* ---- card section ---- */
function section(card,id){if(card.querySelector('.sgR'))return;var w=document.createElement('div');w.className='sgR';w.textContent='📊 …';card.appendChild(w);
 load(shard(id)).then(function(o){if(o&&o.__err){w.textContent=/permission/.test(o.__err)?'📊 '+T('أضف قاعدة stugrade لرؤية الدرجات','Add the stugrade rule to see grades'):'';return}var s=o&&o[id];if(!s){w.innerHTML='<small>📊 '+esc(T('لا غياب ولا درجات مستوردة لهذا الطالب','No imported absence or grades'))+'</small>';return}
  var h='';['mn','bb'].forEach(function(src){var L=s[src];if(!L)return;Object.keys(L).sort().forEach(function(l){var e=L[l],d=e.d||{},ks=Object.keys(d);ks.sort(function(a,b){return (ABS.test(b)?1:0)-(ABS.test(a)?1:0)});
   h+='<details'+(h?'':' open')+'><summary>'+SRC[src]+' · '+esc(l)+' <small dir="ltr" style="unicode-bidi:isolate">'+esc(new Date(e.at||0).toLocaleDateString('en-GB'))+'</small></summary><table>';ks.forEach(function(k){h+='<tr'+(ABS.test(k)?' class="ab"':'')+'><th>'+esc(k)+'</th><td>'+esc(d[k])+'</td></tr>'});h+='</table></details>'})});
  w.innerHTML=h||''})}
var css=document.createElement('style');css.textContent='.sgR{width:100%;max-width:380px;text-align:start;margin-top:6px;font-size:13px}.sgR details{border:1px solid #dbe6f5;border-radius:12px;margin-top:5px;background:#fbfdff}.sgR summary{cursor:pointer;font-weight:800;padding:6px 10px;color:#13306e}.sgR summary small{color:#64748b;font-weight:600}.sgR table{width:100%;border-collapse:collapse}.sgR th,.sgR td{border-top:1px solid #e5edf8;padding:4px 8px;font-size:12.5px;vertical-align:top}.sgR th{font-weight:700;color:#334155;width:62%}.sgR td{font-weight:800;color:#1f5aa8;direction:ltr;text-align:center}.sgR tr.ab th,.sgR tr.ab td{color:#b91c1c;background:#fff5f5}';document.head.appendChild(css);
/* ---- hook into the Student data panel (owner only) ---- */
function addBar(M){var bx=M.querySelector('.bx'),st=M.querySelector('.st');if(!bx||!st||bx.querySelector('.sgBar'))return;
 var r=document.createElement('div');r.className='rw sgBar';
 r.innerHTML='<button type="button" class="pr">📥 '+esc(T('استيراد الغياب والدرجات (المنهل / بلاك بورد)','Import absence & grades (Manhal / Blackboard)'))+'</button><select style="font:inherit;padding:8px;border-radius:12px;border:1.5px solid #b6c8e6"><option value="auto">'+esc(T('تحديد المصدر تلقائيًا','Detect source'))+'</option><option value="mn">'+SRC.mn+'</option><option value="bb">'+SRC.bb+'</option></select><input type="file" multiple accept=".xlsx,.xls,.csv,.txt,.tsv" hidden><small style="color:#64748b;flex-basis:100%">'+esc(T('صدّر التقرير من المنهل (تقرير الغياب أو الدرجات ← Excel) ومن بلاك بورد (Gradebook ← Download) ثم اختر الملفات هنا، ويمكن اختيار عدة ملفات معًا. تُربط الأسطر بالطلاب عن طريق الرقم، وتبقى البيانات لك وحدك.','Export the report from Al Manhal (Excel) and Blackboard (Gradebook → Download), then choose the files; rows are matched by student ID and stay owner-only.'))+'</small>';
 st.parentNode.insertBefore(r,st);var b=r.querySelector('button'),sel=r.querySelector('select'),fi=r.querySelector('input');
 b.onclick=function(){fi.click()};fi.onchange=function(){var fs=[].slice.call(fi.files||[]);fi.value='';if(!fs.length)return;importFiles(fs,sel.value,st,function(){M.querySelectorAll('.sgR').forEach(function(x){x.remove()});scan(M)})}}
function scan(M){M.querySelectorAll('.spC.big').forEach(function(c){var cd=c.querySelector('code');var id=cd&&cd.textContent.replace(/\D/g,'');if(id)section(c,id)})}
new MutationObserver(function(){if(!isOwner())return;var M=document.getElementById('spM');if(!M)return;addBar(M);scan(M)}).observe(document.documentElement,{childList:true,subtree:true});
window.__stuGrades=function(id){return load(shard(id)).then(function(o){return o&&o[String(id)]||null})};
})();
