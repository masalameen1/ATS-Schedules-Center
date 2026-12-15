/* Student sign-in by student ID only (kept on this device): greets the student by name, opens their class timetable,
   and lets the broadcast / exam-seat screens recognise them. No photo is shown here: an ID-only entry cannot prove who is typing. */
(function(){
'use strict';
var role='';try{role=sessionStorage.getItem('tt_role')||''}catch(e){}
if(role!=='student')return;
var K='tt_mysid';
var get=function(){try{return localStorage.getItem(K)||''}catch(e){return ''}};
var KC='tt_mycode';var getC=function(){try{return localStorage.getItem(KC)||''}catch(e){return ''}};var putC=function(v){try{if(v)localStorage.setItem(KC,v);else localStorage.removeItem(KC)}catch(e){}};
var put=function(v){try{if(v)localStorage.setItem(K,v);else{localStorage.removeItem(K);localStorage.removeItem(KC)}}catch(e){}};
var tok=function(id,code){var b=new TextEncoder().encode('ats|'+String(id).trim()+'|'+String(code).trim().toUpperCase());return crypto.subtle.digest('SHA-256',b).then(function(h){return [].map.call(new Uint8Array(h),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')})};
function fetchPhoto(id,code){return tok(id,code).then(function(t){return new Promise(function(res){if(!window.__pubDoc)return res(null);var done=false,un=null;var fin=function(v){if(done)return;done=true;try{un&&un()}catch(e){}res(v)};setTimeout(function(){fin(null)},8000);try{un=window.__pubDoc('stupub/'+t).onSnapshot(function(d){fin(d&&d.p&&/^data:image\//.test(d.p)?d.p:null)},function(){fin(null)})}catch(e){fin(null)}})})}
var en=function(){try{return (window.__UL||localStorage.getItem('tt_ul'))==='en'}catch(e){return false}};
var T=function(a,e){return en()?e:a};
var roster=function(){try{var o=JSON.parse(localStorage.getItem('tt_roster')||'null');if(o&&Array.isArray(o.rows)&&o.rows.length)return o.rows}catch(e){}return window.__EXR||[]};
var rowOf=function(id){id=String(id||'').replace(/\D/g,'');if(!id)return null;var R=roster();for(var i=0;i<R.length;i++)if(R[i]&&String(R[i][8])===id)return R[i];return null};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
/* class code from the student list -> option of the class filter (#fC) */
var key=function(c){c=String(c||'').toUpperCase();var g=(c.match(/\d+/)||[''])[0].replace(/^0+/,'');var s=(c.match(/(\d+)\s*$/)||['',''])[1];var codes=(c.replace(/^A?\d+/,'').match(/[A-Z]{2,}/g)||[]).sort().join('+');return g+'|'+codes+'|'+s};
function classOpt(r){var s=document.getElementById('fC');if(!s||!r)return '';var want=[r[11],r[1]].filter(Boolean),opts=[].slice.call(s.options).map(function(o){return o.value}).filter(Boolean);
 for(var i=0;i<want.length;i++){var k=key(want[i]);for(var j=0;j<opts.length;j++)if(key(opts[j])===k)return opts[j]}
 for(i=0;i<want.length;i++){var k2=key(want[i]).split('|');for(j=0;j<opts.length;j++){var o=key(opts[j]).split('|');if(o[0]===k2[0]&&o[2]===k2[2]&&k2[1]&&o[1]&&(o[1].indexOf(k2[1])===0||k2[1].indexOf(o[1])===0))return opts[j]}}return ''}
function setCls(v){var vw=document.getElementById('v_teachers')||document;var btns=[].slice.call(vw.querySelectorAll('button'));var g=(String(v).match(/\d+/)||[''])[0];var gb=btns.find(function(b){return b.offsetParent&&/^Grade\s*0?\d+$/i.test(b.textContent.trim())&&(b.textContent.match(/\d+/)||[''])[0].replace(/^0+/,'')===g.replace(/^0+/,'')});if(gb&&!/\bon\b|active|sel/.test(gb.className))gb.click();setTimeout(function(){var cb=[].slice.call(vw.querySelectorAll('button')).find(function(b){return b.offsetParent&&b.textContent.trim()===v});if(cb){cb.click();return}var s=document.getElementById('fC');if(s&&s.value!==v){s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}},150)}
function openClass(r){var v=classOpt(r);if(!v||!document.getElementById('fC'))return false;var opened=false;try{var nb=document.querySelector('.nb[data-view="teachers"]');var cv=window.__curView&&window.__curView();if(nb&&cv!=='teachers'){nb.click();opened=true}}catch(e){}if(opened){setTimeout(function(){setCls(v)},350);setTimeout(function(){setCls(v)},1200)}else setCls(v);return true}
/* let the broadcast + other screens know who this student is */
if(!window.__getMyName)window.__getMyName=function(){var r=rowOf(get());return r?String(r[2]):''};
window.__myStuId=function(){return get()};
/* ---- card ---- */
var css=document.createElement('style');css.textContent=
'#stuIn{margin:10px auto 14px;max-width:980px;background:#fff;border:1px solid #dbe6f5;border-radius:20px;padding:14px 16px;box-shadow:0 8px 22px rgba(19,48,110,.08);display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-family:Cairo,Inter,system-ui,sans-serif;color:#13306e}'+
'#stuIn .av{width:96px;height:120px;overflow:hidden;'+'border-radius:14px;background:linear-gradient(135deg,#eef5ff,#f3faf4);display:flex;align-items:center;justify-content:center;font-size:34px;flex:none}'+
'#stuIn .tx{flex:1 1 220px;min-width:0}#stuIn .tx b{display:block;font-size:18px}#stuIn .tx small{color:#1f5aa8;font-weight:700;direction:ltr;display:inline-block}'+
'#stuIn input{font:inherit;font-size:17px;padding:10px 14px;border-radius:14px;border:1.5px solid #b6c8e6;width:200px;direction:ltr;text-align:center}'+
'#stuOv{position:fixed;inset:0;z-index:2147480000;background:rgba(10,25,60,.45);display:flex;align-items:flex-start;justify-content:center;padding:8vh 12px;overflow:auto}#stuOv .bx{position:relative;width:100%;max-width:980px}#stuOv .bx>.x{position:absolute;top:8px;inset-inline-end:10px;z-index:2;border:0;background:none;font-size:18px;cursor:pointer;color:#64748b}#stuOv #stuIn{margin:0;padding-inline-end:40px}'+
'#stuIn button{font:inherit;font-weight:800;border-radius:14px;padding:9px 14px;border:1.5px solid #1f5aa8;background:#fff;color:#1f5aa8;cursor:pointer}#stuIn button.pr{background:#1f5aa8;color:#fff}#stuIn .er{color:#b91c1c;font-weight:700;width:100%}';
document.head.appendChild(css);
function host(){return document.querySelector('main.stage')||document.body}
var ov=null;function closeOv(){if(ov){ov.remove();ov=null}}
window.__stuMine=function(){closeOv();var old=document.getElementById('stuIn');if(old)old.remove();ov=document.createElement('div');ov.id='stuOv';ov.onclick=function(e){if(e.target===ov)closeOv()};var bx=document.createElement('div');bx.className='bx';var x=document.createElement('button');x.type='button';x.className='x';x.textContent='✕';x.onclick=closeOv;bx.appendChild(x);ov.appendChild(bx);document.body.appendChild(ov);draw(bx)};
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeOv()});
function draw(into){var c=document.getElementById('stuIn');var known=!!rowOf(get());if(!into&&known&&!ov){if(c)c.remove();return}if(!c){c=document.createElement('div');c.id='stuIn';if(into)into.appendChild(c);else if(ov)ov.querySelector('.bx').appendChild(c);else{var h=host();h.insertBefore(c,h.firstChild)}}
 var id=get(),r=rowOf(id);c.dir=en()?'ltr':'rtl';
 if(!r){c.innerHTML='<div class="av">🎓</div><div class="tx"><b>'+esc(T('أدخل رقمك الطلابي','Enter your student ID'))+'</b><small style="color:#64748b;direction:inherit">'+esc(T('مرة واحدة فقط — يحفظه الموقع على هذا الجهاز','Only once — saved on this device'))+'</small></div><input inputmode="numeric" autocomplete="off" placeholder="2014001436"><button type="button" class="pr go">'+esc(T('دخول','Enter'))+'</button>'+(id?'<div class="er">'+esc(T('لم أجد هذا الرقم في كشف الطلاب، تأكد منه.','This ID is not in the student list — please check it.'))+'</div>':'');
  var inp=c.querySelector('input'),go=function(){var v=inp.value.replace(/\D/g,'');if(!v)return;put(v);var rr=rowOf(v);if(rr&&!ov){c.remove();setTimeout(function(){openClass(rr)},50)}else draw()};c.querySelector('.go').onclick=go;inp.onkeydown=function(e){if(e.key==='Enter')go()};return}
 c.innerHTML='<div class="av">🧑‍🎓</div><div class="tx"><b>'+esc(T('أهلًا ','Welcome, '))+esc(String(r[2]).split(' ').slice(0,2).join(' '))+'</b><small>'+esc(r[11]||r[1])+'</small> · <small>'+esc(id)+'</small></div><button type="button" class="pr cls">📅 '+esc(T('جدول صفي','My class timetable'))+'</button><button type="button" class="out">'+esc(T('لست أنا','Not me'))+'</button>';
 c.querySelector('.cls').onclick=function(){closeOv();if(!openClass(r)){window.__stuMine();alertMsg()}};c.querySelector('.out').onclick=function(){put('');closeOv();draw()};
 var av=c.querySelector('.av');var show=function(u){av.innerHTML='';var im=new Image();im.src=u;im.alt='';im.style.cssText='width:100%;height:100%;object-fit:cover;display:block';av.appendChild(im)};
 var askCode=function(msg){var w=document.createElement('div');w.className='cw';w.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap';w.innerHTML='<input class="cd" maxlength="8" autocomplete="off" placeholder="'+esc(T('رمز الصورة','Photo code'))+'" style="width:150px;letter-spacing:3px;text-transform:uppercase"><button type="button" class="cgo">🔑 '+esc(T('أظهر صورتي','Show my photo'))+'</button>'+(msg?'<span class="er" style="width:auto">'+esc(msg)+'</span>':'');c.insertBefore(w,c.querySelector('.cls'));var ci=w.querySelector('.cd'),go=function(){var v=ci.value.replace(/[^A-Za-z0-9]/g,'').toUpperCase();if(v.length<6)return;w.querySelector('.cgo').disabled=true;fetchPhoto(id,v).then(function(u){if(u){putC(v);w.remove();show(u)}else{w.remove();askCode(T('الرمز غير صحيح — تأكد منه من معلمك','Wrong code — check it with your teacher'))}})};w.querySelector('.cgo').onclick=go;ci.onkeydown=function(e){if(e.key==='Enter')go()}};
 var sc=getC();if(sc)fetchPhoto(id,sc).then(function(u){if(u)show(u);else{putC('');askCode()}});else askCode()}
function alertMsg(){var c=document.getElementById('stuIn');if(!c)return;var d=c.querySelector('.er')||document.createElement('div');d.className='er';d.textContent=T('لم أجد جدول صفك في الموقع بعد.','Your class timetable is not in the site yet.');c.appendChild(d)}
/* prefill the student-ID boxes of other screens (exam seat, broadcast) */
setInterval(function(){var id=get();if(!id||!rowOf(id))return;[].forEach.call(document.querySelectorAll('input'),function(i){if(i.closest('#stuIn')||i.value||i.dataset.sidf)return;var ph=i.getAttribute('placeholder')||'';if(/رقم الطالب|رقمك الطلابي|student id/i.test(ph)&&!/اسم|name/i.test(ph)){i.dataset.sidf='1';i.value=id;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}})},1200);
/* exiting the site forgets the student on this device */
var wrapExit=function(){var f=window.__doExit;if(typeof f!=='function'||f.__stu)return;var g=function(){put('');return f.apply(this,arguments)};g.__stu=1;window.__doExit=g};wrapExit();setInterval(wrapExit,1000);
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#rcExit,#exitOv .go,#exitOv .ok,#exitOv [data-exit]');if(b&&b.id!=='rcExit')put('')},true);
var tries=0,iv=setInterval(function(){tries++;if(document.querySelector('main.stage')&&document.getElementById('fC')){clearInterval(iv);draw();var r=rowOf(get());if(r)setTimeout(function(){openClass(r)},300)}else if(tries>40)clearInterval(iv)},250);
})();
