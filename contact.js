(function(){
  const WHATSAPP='201200363831'; // رقم الواتساب بكود مصر من غير +
  const form=document.getElementById('postcard');
  if(!form)return;
  const $=id=>document.getElementById(id);
  const merci=$('merci'),link=$('wa');

  form.addEventListener('submit',e=>{
    e.preventDefault();
    const m={name:$('pc-name').value.trim(),email:$('pc-email').value.trim(),grade:$('pc-grade').value,body:$('pc-body').value.trim()};
    if(!m.name||!m.body)return;
    const text=`Bonjour ! 👋\nالاسم: ${m.name}\nالإيميل: ${m.email}\nالصف: ${m.grade}\nالرسالة: ${m.body}`;
    link.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    // حفظ في Supabase (جدول messages)
    YF.sendMessage(m).then(ok=>{if(!ok)console.warn('الرسالة ماتحفظتش في الداتابيز')});
    // لازم يتفتح فورًا مع الضغطة عشان المتصفح مايمنعوش
    window.open(link.href,'_blank','noopener');
    form.classList.add('fly');
    setTimeout(()=>{form.hidden=true;form.style.display='none';merci.hidden=false},700);
  });

  $('again').addEventListener('click',()=>{
    form.reset();merci.hidden=true;form.hidden=false;form.style.display='';
    requestAnimationFrame(()=>form.classList.remove('fly'));
  });
})();

// زرار "دوس واسمعني": الكارت يظهر أثناء الصوت
(function(){
  const SHOW_AT=1.2; // الثانية اللي الكارت يظهر عندها
  const stage=document.querySelector('.stage-post');
  if(!stage)return;
  const audio=new Audio('message.mp3');
  audio.preload='auto';

  const box=document.createElement('div');
  box.className='listen';
  box.innerHTML='<button type="button" class="play" aria-label="تشغيل الصوت">▶</button><p>مهم جدًا… دوس واسمعني 🎧</p><button type="button" class="skip">تخطّي</button>';
  stage.before(box);
  stage.classList.add('waiting');
  const play=box.querySelector('.play'),skip=box.querySelector('.skip');

  let shown=false;
  function reveal(){
    if(shown)return;
    shown=true;
    skip.hidden=true;
    stage.classList.remove('waiting');
    stage.classList.add('arrive');
    setTimeout(()=>stage.scrollIntoView({behavior:'smooth',block:'nearest'}),150);
  }

  play.addEventListener('click',()=>{
    if(audio.paused)audio.play().catch(reveal);
    else audio.pause();
  });
  skip.addEventListener('click',()=>{audio.pause();reveal()});
  audio.addEventListener('play',()=>{play.textContent='❚❚';play.classList.add('on')});
  ['pause','ended'].forEach(n=>audio.addEventListener(n,()=>{play.textContent='▶';play.classList.remove('on')}));
  audio.addEventListener('timeupdate',()=>{
    box.style.setProperty('--p',(audio.currentTime/(audio.duration||1)*360)+'deg');
    if(audio.currentTime>=SHOW_AT)reveal();
  });
  audio.addEventListener('ended',reveal);
  audio.addEventListener('error',reveal);
})();

// جملة "رأيك يهمنا" تظهر مع الكارت
(function(){
  const stage=document.querySelector('.stage-post'),box=document.querySelector('.listen');
  if(!stage||!box)return;
  const TEXT='رأيك يهمنا… سيبلنا كومنت وقولنا إيه رأيك في الموقع 💬';
  const line=document.createElement('p');
  line.className='ask';
  TEXT.split(' ').forEach((w,i)=>{
    const s=document.createElement('span');
    s.textContent=w;
    s.style.animationDelay=(i*.12)+'s';
    line.append(s,' ');
  });
  box.querySelector('p').after(line);
  const show=()=>{if(stage.classList.contains('arrive'))line.classList.add('in')};
  new MutationObserver(show).observe(stage,{attributes:true,attributeFilter:['class']});
  show();
})();

// شريط فريق العمل
(function(){
  const title=document.querySelector('.section .title');
  if(!title)return;
  const NAMES=['إبراهيم محمود','عادل محمد','إسراء عبد الغني','أميرة مصطفى','آية رزق'];
  const half=[...NAMES,...NAMES].map(n=>`<span dir="rtl">${n}</span>`).join('');
  const team=document.createElement('div');
  team.className='team';
  team.innerHTML=`<h3>فريق العمل</h3><div class="team-strip"><div class="team-track"><div>${half}</div><div aria-hidden="true">${half}</div></div></div>`;
  title.before(team);
})();
