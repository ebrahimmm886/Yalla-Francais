// الوضع الليلي
const root=document.documentElement;
root.dataset.theme=localStorage.getItem('theme')||'light';
document.getElementById('theme')?.addEventListener('click',()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  localStorage.setItem('theme',root.dataset.theme);
});
// التابات
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{
  t.parentElement.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));
  const f=t.dataset.f;
  if(f)document.querySelectorAll('[data-grade]').forEach(c=>c.style.display=(f==='all'||c.dataset.grade===f)?'':'none');
}));

// فلاش كاردز
document.querySelectorAll('.fc').forEach(c=>c.addEventListener('click',()=>c.classList.toggle('flip')));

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

// فورم التواصل
document.getElementById('contact')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target,[name,email,grade,body]=f.elements,btn=f.querySelector('[type=submit]');
  btn.disabled=true;
  const ok=await YF.sendMessage({name:name.value.trim(),email:email.value.trim(),grade:grade.value,body:body.value.trim()});
  btn.disabled=false;
  alert(ok?'رسالتك وصلت، شكرًا!':'الرسالة ماتبعتتش. اتأكد من النت وجرّب تاني.');
  if(ok)f.reset();
});

// نطق الجمل بالفرنسي
const speak=t=>{
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t);
  u.lang='fr-FR';u.rate=.85;
  speechSynthesis.speak(u);
};
document.querySelectorAll('.say').forEach(b=>b.addEventListener('click',()=>{
  speak(b.parentElement.querySelector('b').textContent
    .replace('…','').replace(/\(e\)/g,'').replace(/\s*\/\s*/g,', '));
}));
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

//صفحة الترحيب 

(function(){
  const W=[['Bonjour','صباح الخير'],['Merci','شكرًا'],['Bienvenue','أهلاً بيك'],['Bon courage','شد حيلك'],['Bravo','برافو']];
  const box=document.getElementById('word');let i=0;
  setInterval(()=>{
    box.classList.add('out');
    setTimeout(()=>{i=(i+1)%W.length;box.children[0].textContent=W[i][0];box.children[1].textContent=W[i][1];box.classList.remove('out')},350);
  },2600);
})();

// كارت الكلمات في صفحة الترحيب
(function(){
  const box=document.getElementById('word');
  if(!box)return;
  const W=[['Bonjour','صباح الخير'],['Merci','شكرًا'],['Bienvenue','أهلاً بيك'],['Bon courage','شد حيلك'],['Bravo','برافو']];
  let i=0;
  setInterval(()=>{
    box.classList.add('out');
    setTimeout(()=>{
      i=(i+1)%W.length;
      box.children[0].textContent=W[i][0];
      box.children[1].textContent=W[i][1];
      box.classList.remove('out');
    },350);
  },2600);
})();