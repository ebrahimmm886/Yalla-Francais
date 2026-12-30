// التابات
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{
  t.parentElement.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));
  const f=t.dataset.f;
  if(f)document.querySelectorAll('[data-grade]').forEach(c=>c.style.display=(f==='all'||c.dataset.grade===f)?'':'none');
}));

// الاختبار
const box=document.getElementById('quiz');
if(box){
  const BANK=[

    {q:'"Bonjour" معناها إيه؟',o:['مساء الخير','صباح الخير / مرحبًا','مع السلامة'],a:1},
    {q:'كمّل: Je ___ étudiant.',o:['suis','es','est'],a:0},
    {q:'"Merci" معناها؟',o:['من فضلك','آسف','شكرًا'],a:2},
    {q:'الجمع من "un livre" هو:',o:['des livres','les livre','un livres'],a:0},
    {q:'"Comment tu t\'appelles ?" معناها؟',o:['عندك كام سنة؟','اسمك إيه؟','منين انت؟'],a:1}
        ,{q:'"le pain" معناها؟',o:['العيش','الزبدة','الجبنة'],a:0},
    {q:'"الماء" بالفرنسي؟',o:['le jus','l\'eau','le lait'],a:1},
    {q:'"J\'ai faim" معناها؟',o:['أنا عطشان','أنا جعان','أنا تعبان'],a:1},
    {q:'"l\'addition" معناها؟',o:['المنيو','الحجز','الحساب'],a:2},
    {q:'"le petit-déjeuner" هي وجبة؟',o:['الفطار','العشاء','الغداء'],a:0},
    {q:'"عايز قهوة" بالفرنسي؟',o:['Je voudrais un café','J\'ai soif un café','Je suis un café'],a:0},
    {q:'"le poulet" معناها؟',o:['السمك','الفراخ','اللحمة'],a:1},
    {q:'"la pomme" معناها؟',o:['التفاح','الكمثرى','العنب'],a:0},
    {q:'"grillé" معناها؟',o:['مطبوخ','مشوي','مالح'],a:1},
    {q:'"le prix" معناها؟',o:['السعر','الرف','السوق'],a:0},
    {q:'"Bonsoir" معناها؟',o:['صباح الخير','مساء الخير','تصبح على خير'],a:1},
    {q:'"quatre-vingts" يساوي؟',o:['60','80','90'],a:1},
    {q:'"lundi" معناها؟',o:['الاثنين','الثلاثاء','الأحد'],a:0},
    {q:'"rouge" معناها؟',o:['أخضر','أزرق','أحمر'],a:2},
    {q:'"la mère" معناها؟',o:['الأب','الأم','الأخت'],a:1},
    {q:'"J\'ai soif" معناها؟',o:['أنا عطشان','أنا جعان','أنا آسف'],a:0}
  ];
  // 10 أسئلة عشوائية في كل مرة
  const Q=[...BANK].sort(()=>Math.random()-.5).slice(0,10);

  let i=0,s=0;
  const show=()=>{
    if(i>=Q.length){
  window.YF&&YF.addScore(s,Q.length);
      box.innerHTML=`<div class="card" style="text-align:center"><h2>نتيجتك ${s} / ${Q.length} 🎉</h2><p>${s>=Q.length*0.8?'Excellent! ممتاز':'حاول تاني وهتتحسن 💪'}</p><br><button class="btn red" onclick="location.reload()">ابدأ من جديد</button></div>`;return;}
    document.getElementById('bar').style.width=(i/Q.length*100)+'%';
    box.innerHTML=`<div class="card"><h3>${i+1}) ${Q[i].q}</h3>${Q[i].o.map((t,k)=>`<button class="opt" data-k="${k}">${t}</button>`).join('')}</div>`;
    box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const k=+b.dataset.k;
      box.querySelectorAll('.opt').forEach(x=>x.disabled=true);
      b.classList.add(k===Q[i].a?'ok':'no');
      box.querySelectorAll('.opt')[Q[i].a].classList.add('ok');
      if(k===Q[i].a)s++;
      setTimeout(()=>{i++;show()},1000);
    });
  };
  show();
}

// النطق: تسجيل المدرس لو موجود، وإلا صوت المتصفح
const spoken=t=>t.replace(/…/g,'').replace(/\(e\)/g,'').replace(/\s*\/\s*/g,', ').replace(/\s+/g,' ').trim();
const sayKey=t=>spoken(t).toLowerCase();
const clips={}; // تسجيلات المدرس، بتتحمّل من auth.js
let playing;
const robot=t=>{
  const u=new SpeechSynthesisUtterance(spoken(t));
  u.lang='fr-FR';u.rate=.85;
  speechSynthesis.speak(u);
};
const speak=t=>{
  speechSynthesis.cancel();
  if(playing)playing.pause();
  playing=clips[sayKey(t)];
  if(!playing)return robot(t);
  playing.currentTime=0;
  playing.play().catch(e=>{if(e.name!=='AbortError')robot(t)});
};
// تحميل تسجيلات الصفحة بدري عشان تشتغل من غير تأخير
const preloadClips=()=>document.querySelectorAll('.ph b,.bubble b,[data-say]').forEach(e=>{
  const a=clips[sayKey(e.dataset.say||e.textContent)];
  if(a&&a.preload!=='auto'){a.preload='auto';a.load()}
});
document.querySelectorAll('.say').forEach(b=>b.addEventListener('click',()=>speak(b.parentElement.querySelector('b').textContent)));
document.querySelectorAll('.nb').forEach(c=>c.addEventListener('click',()=>speak(c.dataset.say)));

// تمييز اليوم الحالي في صفحة الأيام
(function(){
  const line=document.getElementById('todayLine');
  if(!line)return;
  const fr=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  const d=new Date().getDay();
  line.textContent="Aujourd'hui, c'est "+fr[d];
  document.querySelector('.ph[data-d="'+d+'"]')?.classList.add('today');
})();
