(function(){
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // النجوم
  const c=document.createElement('canvas');c.id='stars';document.body.prepend(c);
  const x=c.getContext('2d');let S=[];
  const size=()=>{c.width=innerWidth;c.height=innerHeight;S=Array.from({length:70},()=>[Math.random()*c.width,Math.random()*c.height,Math.random()*1.4+.3,Math.random()*.25+.05]);draw()};
  function draw(){x.clearRect(0,0,c.width,c.height);x.fillStyle='#c9c6ff';S.forEach(s=>{x.beginPath();x.arc(s[0],s[1],s[2],0,7);x.fill()})}
  addEventListener('resize',size);size();
  if(!still)(function move(){S.forEach(s=>{s[1]-=s[3];if(s[1]<0)s[1]=c.height});draw();requestAnimationFrame(move)})();
  // ظهور العناصر مع النزول
  if(!still&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
    document.querySelectorAll('.card:not(.clock-wrap),.title').forEach(el=>{el.classList.add('rv');io.observe(el)});
  }
  // اللوحة المايلة وخط الطريق
  const panel=document.querySelector('.panel'),path=document.querySelector('.path');
  function onScroll(){
    if(panel&&!still)panel.style.setProperty('--t',Math.max(0,18-scrollY/20)+'deg');
    if(path){const r=path.getBoundingClientRect();const reach=innerHeight*.7-r.top;
      path.style.setProperty('--p',Math.min(100,Math.max(0,reach/r.height*100))+'%');
      path.querySelectorAll('a').forEach(c=>c.classList.toggle('reached',reach>c.offsetTop))}
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
})();

// تبديل الوضع الليلي والنهاري
(function(){
  // تحميل مكتبة Font Awesome
  const link=document.createElement('link');
  link.rel='stylesheet';
  link.href='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css';
  document.head.appendChild(link);

  const h=document.documentElement, btn=document.getElementById('theme');
  const NIGHT_ICON='<i class="fa-solid fa-moon" style="color:rgb(109,92,255)"></i>';
  const DAY_ICON='<i class="fa-solid fa-sun" style="color:#ffd43b"></i>';
  const show=()=>{if(btn)btn.innerHTML=h.classList.contains('day')?NIGHT_ICON:DAY_ICON};
  try{h.classList.toggle('day',localStorage.getItem('mode')==='day')}catch(e){}
  show();
   const flip=()=>{
    const day=h.classList.toggle('day');
    try{localStorage.setItem('mode',day?'day':'night')}catch(e){}
    show();
  };
  btn?.addEventListener('click',()=>{
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!document.startViewTransition||calm){flip();return}
    const r=btn.getBoundingClientRect();
    const x=r.left+r.width/2, y=r.top+r.height/2;
    const end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    h.classList.add('switching');
    const t=document.startViewTransition(flip);
    t.ready.then(()=>h.animate(
      {clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${end}px at ${x}px ${y}px)`]},
      {duration:700,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'}
    ));
    t.finished.finally(()=>h.classList.remove('switching'));
   });
})();

// الفوتر الموحد لكل الصفحات
(function(){
  const TEXT='Yalla Français © 2027، مشروع تخرج طلاب التربية العملي بكلية التربية جامعة بني سويف، قسم اللغة الفرنسية';
  if(document.getElementById('google'))return;
  let footer=document.querySelector('footer');
  if(!footer){footer=document.createElement('footer');document.body.appendChild(footer)}
  footer.textContent=TEXT;
})();

// إطار متحرك في الناف بار
(function(){
  const nav=document.getElementById('links');
  const active=nav&&nav.querySelector('a.active');
  if(!active)return;
  const pill=document.createElement('span');
  pill.className='nav-pill';
  nav.prepend(pill);

  let from=null;
  try{
    from=nav.querySelector(`a[href="${sessionStorage.getItem('navFrom')}"]`);
    sessionStorage.setItem('navFrom',active.getAttribute('href'));
  }catch(e){}

  let target=from||active;
  const move=()=>{
    pill.style.width=target.offsetWidth+'px';
    pill.style.height=target.offsetHeight+'px';
    pill.style.transform=`translate(${target.offsetLeft}px,${target.offsetTop}px)`;
  };
  move();
  setTimeout(()=>{pill.classList.add('go');target=active;move()},60);
  new ResizeObserver(move).observe(nav);
  document.fonts?.ready.then(move);
})();

// زرار الرجوع العايم
(function(){
  const page=location.pathname.split('/').pop().replace('.html','');
  if(!page||page==='index'||page==='welcome')return;
  const btn=document.createElement('button');
  btn.type='button';
  btn.className='back-fab';
  btn.setAttribute('aria-label','رجوع');
  btn.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  btn.addEventListener('click',()=>{
    let inside=false;
    try{inside=new URL(document.referrer).origin===location.origin}catch(e){}
    if(inside&&history.length>1)history.back();
    else location.href='index.html';
  });
  document.body.appendChild(btn);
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

// أيقونة الموقع في التاب
['icon','apple-touch-icon'].forEach(rel=>{
  const link=document.createElement('link');
  link.rel=rel;
  link.href='icon.png';
  document.head.appendChild(link);
});

// أيقونة جنب اسم الموقع في كل الصفحات
(function(){
  const ICON='icon.png'; // اسم ملف الأيقونة بتاعتك
  document.querySelectorAll('.logo,.auth-brand').forEach(el=>{
    const img=document.createElement('img');
    img.src=ICON;
    img.alt='';
    img.className='logo-icon';
    el.appendChild(img);
  });
})();

// تعديلات المدرس على صفحات الدروس والقواعد والصوتيات
const contentPage=location.pathname.split('/').pop().replace('.html','');
if(window.YF&&(YF.LESSONS[contentPage]||['grammar','phonetics'].includes(contentPage))){
  const s=document.createElement('script');s.src='content.js';document.body.appendChild(s);
}

// أيقونات الموقع اللي الأدمن بيعدّلها
document.body.appendChild(Object.assign(document.createElement("script"),{src:"icons.js"}));

// الشريط: شريط سفلي على الموبايل، وقايمة من صورة الحساب
(()=>{
  const nav=document.querySelector('.nav'),links=document.getElementById('links'),theme=document.getElementById('theme');
  if(!nav||!links)return;
  const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICONS={'index.html':'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>','lessons.html':'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>','contact.html':'<path d="M4 5h16v11H9l-5 4z"/>'};
  Object.entries(ICONS).forEach(([href,path])=>links.querySelector(`a[href="${href}"]`)?.insertAdjacentHTML('afterbegin',svg(path)));

  // على الموبايل الروابط بتنزل تحت
  const small=matchMedia('(max-width:760px)');
  const place=()=>small.matches?document.body.append(links):nav.insertBefore(links,theme);
  small.addEventListener('change',place);
  place();

  // اللوجو: الأيقونة بس، والاسم يظهر بالضغط
  const logo=nav.querySelector('.logo');
  const text=[...logo.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(text){
    const span=document.createElement('span');
    span.className='logo-text';
    span.textContent=text.textContent.trim()+' |';
    text.replaceWith(span);
    logo.setAttribute('aria-label','Yalla Français');
  }

  const menu=document.createElement('div');
  menu.className='acc-menu';
  menu.hidden=true;
  document.body.append(menu);
  const signedIn=()=>nav.querySelector('.auth-btn')?.getAttribute('href')==='profile.html';
  const mark=()=>document.body.classList.toggle('signed',signedIn());
  new MutationObserver(mark).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
  mark();

  function fill(){
    let teacher=false;
    try{teacher=localStorage.getItem('yf_teacher')==='1'}catch(e){}
    const day=document.documentElement.classList.contains('day');
    menu.innerHTML='<a href="profile.html">حسابي</a>'+(teacher?'<a href="dashboard.html">لوحة التحكم</a>':'')+`<button type="button">${day?'الوضع الليلي':'الوضع النهاري'}</button>`;
    menu.querySelector('button').onclick=()=>{close();theme.click()};
  }
  const close=()=>{menu.hidden=true;document.body.classList.remove('acc-open')};
  document.addEventListener('click',e=>{
    if(e.target.closest('.nav .logo')){
      e.preventDefault();
      nav.classList.toggle('brand-open');
      return close();
    }
    if(e.target.closest('.nav .auth-btn')&&signedIn()){
      e.preventDefault();
      // أول ضغطة تفتح الاسم، والتانية تفتح القايمة
      if(!document.body.classList.contains('acc-open')){document.body.classList.add('acc-open');return}
      fill();
      menu.hidden=!menu.hidden;
      menu.style.top=(nav.getBoundingClientRect().bottom+8)+'px';
      menu.style.left=Math.max(10,nav.getBoundingClientRect().left)+'px';
      return;
    }
    nav.classList.remove('brand-open');
    if(!menu.contains(e.target))close();
  });
  addEventListener('scroll',()=>{menu.hidden=true},{passive:true});
  addEventListener('keydown',e=>{if(e.key==='Escape'){close();nav.classList.remove('brand-open')}});

  const style=document.createElement('style');
  style.textContent=`
a,button{-webkit-tap-highlight-color:transparent}
html:root body header .nav{display:flex;flex-wrap:nowrap;justify-content:center;width:max-content;max-width:calc(100% - 16px);margin-inline:auto;gap:18px;padding:8px 12px}
html:root body header .links{margin:0}
html body header .logo{display:flex;align-items:center;cursor:pointer}
html body header .logo-icon{margin:0}
.logo-text{overflow:hidden;white-space:nowrap;max-width:0;opacity:0;visibility:hidden;filter:blur(4px);scale:.85;transform-origin:left;background:linear-gradient(90deg,#c7c3ff,#6d5cff,#ff6b7d,#ffd43b,#8f86ff,#c7c3ff);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:logo-glow 2.5s linear infinite}
html.day .logo-text{background-image:linear-gradient(90deg,#3b33b8,#6d5cff,#c92f44,#b7791f,#3b33b8,#3b33b8)}
.brand-open .logo-text{max-width:260px;margin-right:10px;opacity:1;visibility:visible;filter:none;scale:1}
body.nav-ready .logo-text{transition:opacity .18s,filter .22s,scale .22s,max-width .4s ease .12s,margin .4s ease .12s,visibility 0s .52s}
body.nav-ready .brand-open .logo-text{transition:max-width .45s,margin .45s,opacity .3s .15s,filter .3s .15s,scale .3s .15s,visibility 0s}
html body.signed .nav .auth-btn{white-space:nowrap}
html body.signed.nav-ready .nav .auth-btn{transition:font-size .4s cubic-bezier(.22,1,.36,1),padding .4s,gap .4s}
html body.signed:not(.acc-open) .nav .auth-btn{font-size:0;gap:0;padding:3px}
html body.signed:not(.acc-open) .nav .auth-btn img{margin:0;width:38px;height:38px}
html body.signed:not(.acc-open) .nav .auth-btn:not(:has(img))::after{content:"";width:38px;height:38px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Ccircle cx='12' cy='9' r='4'/%3E%3Cpath d='M5 20c1-4 4-5 7-5s6 1 7 5z'/%3E%3C/svg%3E") center/26px no-repeat}
body.signed header #theme,.links a[href="dashboard.html"]{display:none !important}
.links a svg{display:none}
.acc-menu{position:fixed;z-index:80;min-width:190px;padding:8px;border-radius:22px;background:var(--sheet);border:1px solid #8f86ff66;box-shadow:0 20px 50px #0008;display:flex;flex-direction:column}
.acc-menu[hidden]{display:none}
.acc-menu a,.acc-menu button{padding:10px 16px;border:0;border-radius:14px;background:none;color:var(--ink);font:inherit;text-align:right;cursor:pointer}
.acc-menu a:hover,.acc-menu button:hover{background:#8f86ff2e}
@media(max-width:760px){
  html:root body > .links{position:fixed;inset:auto 10px calc(10px + env(safe-area-inset-bottom,0px)) 10px;z-index:60;width:auto;margin:0;display:flex;padding:6px;border-radius:28px;background:var(--sheet);border:1px solid #8f86ff55;box-shadow:0 10px 34px #0007}
  html:root body > .links a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 2px;font-size:.75rem}
  html:root body > .links a svg{display:block;width:22px;height:22px}
  html body{display:flex;flex-direction:column;min-height:100vh;min-height:100svh}
  html body > .section{width:100%}
  html:root body footer{position:static;margin-top:auto}
  body:has(> .links) .back-fab{display:none}
  html body{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}
  html body .back-fab,html body.auth #theme{bottom:calc(96px + env(safe-area-inset-bottom,0px))}
  html body .toast{bottom:100px}
  html body:has(#me){padding-bottom:0}
  body:has(#me) footer{display:none}
}`;
  document.head.append(style);
  // الحركات تشتغل بعد أول رسم للصفحة بس، عشان الشريط مايتحركش وهي بتفتح
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('nav-ready')));
})();
