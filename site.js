(function(){
var d=document,R=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},all=function(s){return[].slice.call(d.querySelectorAll(s))};
function save(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function toast(t){var e=d.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;($('dialog[open]')||d.body).appendChild(e);setTimeout(function(){e.remove()},2200)}
function syncTheme(){var on=R.dataset.theme==='dark';all('[data-theme-toggle]').forEach(function(b){b.setAttribute('aria-pressed',on)})}syncTheme();

d.addEventListener('click',function(e){
  var t=e.target.closest('[data-open],[data-close],[data-theme-toggle],[data-size],[data-copy],[data-print]');
  if(!t){if(e.target.tagName==='DIALOG')e.target.close();else if(e.target.closest('dialog .tl a'))e.target.closest('dialog').close();return}
  var s=t.dataset;
  if(s.open){var g=$('#d-'+s.open);if(g&&g.showModal){e.preventDefault();g.showModal();var i=$('input',g);i&&i.focus()}}
  else if('close' in s)t.closest('dialog').close();
  else if('themeToggle' in s){R.dataset.theme=R.dataset.theme==='dark'?'light':'dark';save('bn-theme',R.dataset.theme);syncTheme()}
  else if(s.size){var v=parseFloat(getComputedStyle(R).getPropertyValue('--read'))||1;v=Math.min(1.6,Math.max(.8,Math.round((v+s.size*.1)*10)/10));R.style.setProperty('--read',v);save('bn-size',v);toast('حجم الخط '+Math.round(v*100)+'%')}
  else if(s.copy)copy(s.copy);
  else if('print' in s){var o=$('dialog[open]');o&&o.close();window.print()}
});
function copy(u){function old(){var a=d.createElement('textarea');a.value=u;($('dialog[open]')||d.body).appendChild(a);a.select();var ok=false;try{ok=d.execCommand('copy')}catch(e){}a.remove();toast(ok?'نُسخ الرابط':'تعذّر النسخ. انسخ الرابط من شريط العنوان.')}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(function(){toast('نُسخ الرابط')},old);else old()}

/* تقدّم القراءة والعنوان الحالي */
var upd=null,tick=0;
addEventListener('scroll',function(){upd&&(tick||(tick=requestAnimationFrame(upd)))},{passive:true});addEventListener('resize',function(){upd&&upd()});
function reading(){var prose=$('[data-prose]'),bar=$('[data-progress]');upd=null;if(!prose||!bar)return;
  var links=all('.toc a'),heads=links.map(function(a){return d.getElementById(decodeURIComponent(a.hash.slice(1)))});
  upd=function(){tick=0;var r=prose.getBoundingClientRect(),n=r.height-innerHeight*.6;bar.style.transform='scaleX('+Math.min(1,Math.max(0,(120-r.top)/Math.max(n,1)))+')';
    var cur=-1;heads.forEach(function(h,i){if(h&&h.getBoundingClientRect().top<140)cur=i});links.forEach(function(a,i){i===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})};upd()}

/* اقتراحات البحث */
var inp=$('#s-top'),sug=$('.sug');
if(inp&&sug&&window.BN&&BN.api){var tm,seq=0;inp.addEventListener('input',function(){clearTimeout(tm);var q=inp.value.trim(),n=++seq;if(q.length<2){sug.textContent='';return}
  tm=setTimeout(function(){fetch(BN.api+(BN.api.indexOf('?')<0?'?':'&')+'q='+encodeURIComponent(q)).then(function(r){return r.ok?r.json():[]}).then(function(a){if(n!==seq)return;sug.textContent='';
    if(!a.length){var p=d.createElement('p');p.textContent='لا اقتراحات لهذه الكلمة. اضغط «بحث» للبحث الكامل.';sug.appendChild(p)}
    a.forEach(function(x){var l=d.createElement('a'),b=d.createElement('b'),s=d.createElement('span');l.href=x.url;b.textContent=x.title;s.textContent=x.type;l.append(b,s);sug.appendChild(l)})}).catch(function(){})},220)})}
d.addEventListener('change',function(e){if(e.target.matches('.fs select')){var f=e.target.form;f.requestSubmit?f.requestSubmit():f.submit()}});

/* النور يتبع المؤشر في الواجهة، على الأجهزة ذات المؤشر فقط */
function light(){var hero=$('.hero'),lit=$('.wall.lit');
  if(!hero||!lit||!matchMedia('(hover:hover) and (min-width:801px) and (prefers-reduced-motion:no-preference)').matches)return;var f=0,x,y;
  hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;f||(f=requestAnimationFrame(function(){f=0;lit.style.setProperty('--x',x+'px');lit.style.setProperty('--y',y+'px')}))});
  hero.addEventListener('pointerleave',function(){lit.style.removeProperty('--x');lit.style.removeProperty('--y')})}
function init(){syncTheme();reading();light()}
init();window.BN&&(BN.init=init,BN.toast=toast);
})();
