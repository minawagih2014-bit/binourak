(function(){
/* ملفات PDF. link = رابط خارجي عام (مثل Google Drive) يعمل عند كل الزوار؛ وبدونه يظهر الزر لمن تسمح له المنصة بالتحميل فقط. */
var PDFS={'work-qowa':{file:'files/qowa.pdf',name:'قوة قيامته.pdf',link:'https://drive.google.com/file/d/1VgiHelMG0yxkNq4pvzG4GL6lNnqKZG7P/view'},'work-dalma':{file:'files/dalma.pdf',name:'ضلمة.pdf',link:'https://drive.google.com/file/d/1sSa3RAsG-ggo5urdi3d7U3cTAR60gT3c/view'},'book-wahda':{file:'files/wahda.pdf',name:'الوحدة والتناغم في حياة الكنيسة.pdf',link:'https://drive.google.com/file/d/1hnZIa7OHK1BCVpeE2S2HBAHDDxghD9xx/view'}},saver=null;
function pdfButton(){var p=PDFS[shown],box=main.querySelector('.cta');if(!p||!box||box.querySelector('[data-pdf]')||!(p.link||saver))return;
  var b=d.createElement(p.link?'a':'button');b.className='btn line';b.dataset.pdf='';b.textContent='تحميل PDF';
  if(p.link){b.href=p.link;b.target='_blank';b.rel='noopener'}else{b.type='button';b.addEventListener('click',function(){b.disabled=true;b.textContent='جارٍ التجهيز…';
    fetch(p.file).then(function(r){if(!r.ok)throw{code:'fetch'};return r.blob()}).then(function(x){return saver.save({filename:p.name,data:x})}).then(function(){BN.toast('تم تجهيز الملف للحفظ')},function(e){if(e&&e.code!=='declined')BN.toast('تعذّر التحميل هنا. جرّب من متصفح الكمبيوتر.')}).then(function(){b.disabled=false;b.textContent='تحميل PDF'})})}
  box.append(b)}
var d=document,main=d.getElementById('main'),pages,idx,shown=d.body.dataset.k||'home';
var no={dl:'تحميل الملفات يعمل على الموقع بعد تركيبه',feed:'خلاصة RSS تعمل على الموقع بعد تركيبه'};
var load=Promise.all([fetch('/pages.json').then(function(r){return r.json()}),fetch('/search.json').then(function(r){return r.json()})]).then(function(a){pages=a[0];idx=a[1];route()});
function norm(s){return s.toLowerCase().replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىئی]/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function find(q,f){var w=norm(q).split(' ').filter(Boolean).map(function(x){return x.length>4&&x.slice(0,2)==='ال'?x.slice(2):x});f=f||{};
  return idx.filter(function(p){return w.every(function(x){return p.ti.includes(x)||p.b.includes(x)})&&(!f.type||p.type===f.type)&&(!f.topic||p.topic===f.topic)&&(!f.label||p.tags.indexOf(f.label)>=0)&&(!f.y||String(p.y)===f.y)})
  .map(function(p,i){return{p:p,i:i,s:f.sort?0:w.filter(function(x){return p.ti.includes(x)}).length}}).sort(function(a,b){return b.s-a.s||a.i-b.i}).map(function(x){return x.p})}
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function results(f){var box=main.querySelector('.results'),l=find(f.s||'',f);box.textContent='';var n=l.length;box.append(el('p','count',n===0?'لا توجد نتائج مطابقة. جرّب كلمة أقصر، أو أزل أحد المرشّحات.':n===1?'نتيجة واحدة':n===2?'نتيجتان':n+(n<11?' نتائج':' نتيجة')));
  l.forEach(function(p){var a=el('article'),h=el('h2'),k=el('a','',p.t),m=el('div','m');k.href=p.k==='home'?'/':'/'+p.k+'/';h.append(k);m.append(el('span','ty',p.tn),el('span','topic',p.topicn),el('span','',p.d));if(p.demo)m.append(el('span','demo','محتوى تجريبي'));a.append(h,el('p','',p.s),m);box.append(a)})}
function show(k,f){if(k==='search'&&!f)f={};var p=pages[k]||pages['404'];shown=k;d.querySelectorAll('dialog[open]').forEach(function(x){x.close()});main.innerHTML=p.h;d.title=p.t;d.body.className=k==='home'?'home':'';
  var top={post:'articles',book:'library',reader:'library',reflection:'reflections',work:'works'}[k.split('-')[0]]||k.split('-in-')[0];d.querySelectorAll('.links a,.big a').forEach(function(a){a.getAttribute('href')==='#'+top?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
  BN.init();pdfButton();if(f){main.querySelector('#s-page').value=f.s||'';results(f)}scrollTo({top:0,behavior:'instant'})}
function route(){var h=location.hash.slice(1);if(h&&pages[h]&&location.pathname==='/')location.replace(h==='home'?'/':'/'+h+'/');if(shown==='search'){var o={};new URLSearchParams(location.search).forEach(function(v,k){o[k]=v});var i=main.querySelector('#s-page');if(i)i.value=o.s||'';results(o)}}
if(window.claude&&claude.use)claude.use('downloads').then(function(x){saver=x;pdfButton()},function(){});
pdfButton();if(window.BNC)BNC(shown);
d.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;if(a.dataset.no){e.preventDefault();BN.toast(no[a.dataset.no]);return}
  var h=a.getAttribute('href')||'';if(h[0]!=='#'||h.length<2||!pages)return;var k=h.slice(1);e.preventDefault();
  if(a.dataset.open==='search')return;
  if(pages[k]){if(k===shown){scrollTo(0,0);d.querySelectorAll('dialog[open]').forEach(function(x){x.close()})}else{show(k);try{location.hash=k}catch(x){}}}
  else{var t=d.getElementById(decodeURIComponent(k));t&&t.scrollIntoView()}});
d.addEventListener('submit',function(e){e.preventDefault();var f=e.target;if(f.matches('.contact')){BN.toast('');return}
  load.then(function(){var o={};new FormData(f).forEach(function(v,k){o[k]=v});if(shown==='search'){results(o);try{history.replaceState(null,'','/search/?'+new URLSearchParams(o))}catch(x){}}else location.href='/search/?'+new URLSearchParams(o)})});
/* اقتراحات فورية */
var inp=d.getElementById('s-top'),sug=d.querySelector('.sug');inp.addEventListener('input',function(e){e.stopImmediatePropagation();if(!idx)return;sug.textContent='';var q=inp.value.trim();if(q.length<2)return;var l=find(q).slice(0,6);
  if(!l.length)sug.append(el('p','','لا اقتراحات لهذه الكلمة.'));l.forEach(function(p){var a=el('a');a.href=p.k==='home'?'/':'/'+p.k+'/';a.append(el('b','',p.t),el('span','',p.tn));sug.append(a)})},true);
})();
