/* آراء القرّاء: تظهر تحت المقالات والكتب والأعمال الأدبية، والتعليق لا يظهر إلا بعد موافقة صاحب الموقع */
window.BNC=function(k){
  if(!/^(post|book|work)-/.test(k))return;
  var d=document,main=d.getElementById('main');if(!main||main.querySelector('.cm'))return;
  function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  var s=el('section','cm wrap');s.id='comments';s.setAttribute('aria-labelledby','cm-h');s.hidden=true;
  var h=el('h2','',  'آراء القرّاء');h.id='cm-h';var list=el('div','cm-list');
  var f=el('form','cm-form');f.noValidate=true;
  f.innerHTML='<p class="cm-note">شاركنا رأيك أو اللي لمسك في النص. التعليقات بتظهر بعد المراجعة.</p>'+
   '<label>الاسم<input name="name" maxlength="60" autocomplete="name" required></label>'+
   '<label>رأيك<textarea name="body" rows="4" maxlength="1500" required></textarea></label>'+
   '<label class="cm-hp" aria-hidden="true">الموقع<input name="website" tabindex="-1" autocomplete="off"></label>'+
   '<button class="btn" type="submit">ابعت رأيك</button><p class="cm-msg" role="status"></p>';
  s.append(h,list,f);var at=main.querySelector('nav[aria-label="النص السابق والتالي"]')||main.querySelector('.rel');at?at.before(s):main.append(s);
  var fmt=function(t){try{return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}catch(e){return''}};
  fetch('/api/comments?page='+encodeURIComponent(k)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){
    s.hidden=false;
    if(!a.length)list.append(el('p','cm-empty','لسه مفيش آراء .. كن أول واحد يكتب.'));
    a.forEach(function(c){var x=el('article','cm-item');x.append(el('b','',c.name),el('time','',fmt(c.created)),el('p','',c.body));list.append(x)})
  }).catch(function(){});
  f.addEventListener('submit',function(e){e.preventDefault();e.stopPropagation();var m=f.querySelector('.cm-msg'),b=f.querySelector('button');
    var o={page:k,name:f.elements['name'].value.trim(),body:f.elements['body'].value.trim(),website:f.elements['website'].value};
    if(!o.name||o.body.length<2){m.textContent='اكتب اسمك ورأيك الأول.';return}
    b.disabled=true;m.textContent='بيتبعت…';
    fetch('/api/comments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){
      if(r.status===429)throw'كتبت كذا تعليق ورا بعض .. استنى شوية وجرّب تاني.';if(!r.ok)throw'حصلت مشكلة .. جرّب تاني بعد شوية.';
      f.reset();m.textContent='شكرًا! رأيك وصل، وهيظهر هنا بعد المراجعة.'}).catch(function(x){m.textContent=typeof x==='string'?x:'مفيش اتصال .. جرّب تاني.'}).then(function(){b.disabled=false})},true);
};
