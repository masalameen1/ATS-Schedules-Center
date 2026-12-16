/* Keeps the platform alive on iPad/phones:
   1) the screen stays awake while the exam timer, the timing view or a timetable is shown (Wake Lock API, video fallback for older iOS);
   2) the signed-in role survives a tab reload after the screen locks (12 h, cleared on sign-out);
   3) the last open view is reopened after such a reload. */
(function(){
'use strict';
var TTL=12*3600e3;
function keep(){try{var r=sessionStorage.getItem('tt_role');if(r)localStorage.setItem('tt_keep',JSON.stringify({r:r,m:sessionStorage.getItem('tt_mail')||'',at:Date.now()}))}catch(e){}}
keep();setInterval(keep,60000);document.addEventListener('visibilitychange',function(){if(document.hidden)keep()});
function clear(){try{localStorage.removeItem('tt_keep');localStorage.removeItem('tt_lastview');localStorage.removeItem('tt_etsess')}catch(e){}}
var wrapX=function(){var o=window.__doExit;if(o&&!o.__ka){var w=function(){clear();return o.apply(this,arguments)};w.__ka=1;window.__doExit=w}};
setInterval(wrapX,1000);wrapX();
/* remember + restore the open view */
var cur=function(){var v=document.querySelector('.view:not([hidden])');return v?v.id.replace(/^v_/,''):''};
var restored=false;
setInterval(function(){try{if(!restored)return;var id=cur();if(document.body.classList.contains('etOpen'))id='etimer';if(id)localStorage.setItem('tt_lastview',JSON.stringify({id:id,at:Date.now()}))}catch(e){}},3000);
(function(){var o=null;try{o=JSON.parse(localStorage.getItem('tt_lastview')||'null')}catch(e){}
 var n=0,iv=setInterval(function(){n++;var g=document.getElementById('gate');var gateOn=g&&!g.classList.contains('off');
  if(typeof window.showView==='function'&&!gateOn&&document.querySelector('.view')){clearInterval(iv);
   try{if(o&&o.id&&Date.now()-o.at<TTL&&o.id!=='etimer'&&!window.__etResume&&!sessionStorage.getItem('tt_reopen')&&cur()!==o.id)window.showView(o.id)}catch(e){}
   setTimeout(function(){restored=true},1500)}else if(n>100){clearInterval(iv);restored=true}},200)})();
/* screen wake lock */
var lock=null,vid=null;
function want(){if(document.hidden)return false;if(document.body.classList.contains('etOpen'))return true;var id=cur();return id==='timing'||id==='ramadan'||id==='teachers'||id==='exam'||id==='finals'}
function vidOn(){try{if(!vid){vid=document.createElement('video');vid.setAttribute('playsinline','');vid.setAttribute('muted','');vid.muted=true;vid.loop=true;vid.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px';vid.src='data:video/mp4;base64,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aHJvbWFfbWU9MSB0cmVsbGlzPTAgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9MCB0aHJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIHN0aXRjaGFibGU9MSBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2h0cD0xIGtleWludD0yNTAga2V5aW50X21pbj0xIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9MTAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAEmWIhAAZ/+x/wlV/0QKRHm1/8QEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHAAAACEGaIRiDH/7wARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAc=';document.body.appendChild(vid)}var p=vid.play();p&&p.catch&&p.catch(function(){})}catch(e){}}
function vidOff(){try{vid&&vid.pause()}catch(e){}}
function sync(){var w=want();
 if('wakeLock' in navigator){if(w&&!lock){navigator.wakeLock.request('screen').then(function(l){lock=l;l.addEventListener('release',function(){lock=null})}).catch(function(){vidOn()})}else if(!w&&lock){try{lock.release()}catch(e){}lock=null}}
 else{w?vidOn():vidOff()}}
setInterval(sync,5000);document.addEventListener('visibilitychange',function(){setTimeout(sync,300)});
['touchend','click'].forEach(function(ev){document.addEventListener(ev,function(){sync()},{passive:true})});
})();
