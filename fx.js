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
    if(path){const r=path.getBoundingClientRect();path.style.setProperty('--p',Math.min(100,Math.max(0,(innerHeight*.7-r.top)/r.height*100))+'%')}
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

// رسم الخط الزجزاج بين الكروت
(function(){
  const path=document.querySelector('.path');
  if(!path)return;
  const NS='http://www.w3.org/2000/svg';
  const lines=['base','lit'].map(name=>{
    const svg=document.createElementNS(NS,'svg');
    svg.setAttribute('class','zig '+name);
    svg.setAttribute('aria-hidden','true');
    const p=document.createElementNS(NS,'path');
    svg.appendChild(p);path.prepend(svg);
    return p;
  });
  function draw(){
    const cards=[...path.querySelectorAll('a')];
    let d='';
    cards.slice(1).forEach((b,i)=>{
      const a=cards[i];
      d+=`M${a.offsetLeft+a.offsetWidth/2} ${a.offsetTop+a.offsetHeight}`+
         `L${b.offsetLeft+b.offsetWidth/2} ${b.offsetTop} `;
    });
    lines.forEach(p=>p.setAttribute('d',d));
  }
  draw();
  addEventListener('resize',draw);
  addEventListener('load',draw);
  document.fonts?.ready.then(draw);
})();

// تنوير الكارت لما الخط يوصله
(function(){
  const path=document.querySelector('.path');
  if(!path)return;
  const cards=path.querySelectorAll('a');
  function mark(){
    const reach=innerHeight*.7-path.getBoundingClientRect().top;
    cards.forEach(c=>c.classList.toggle('reached',reach>c.offsetTop));
  }
  addEventListener('scroll',mark,{passive:true});
  addEventListener('resize',mark);
  mark();
})();

// الفوتر الموحد لكل الصفحات
(function(){
  const TEXT='Yalla Français © 2027، مشروع تخرج طلاب التربية العملي بكلية التربية جامعة بني سويف، قسم اللغة الفرنسية';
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

// صفحة تسجيل الدخول
(function(){
  if(!document.getElementById('google'))return;
  document.body.classList.add('auth');

  const brand=document.createElement('p');
  brand.className='auth-brand';
  brand.dir='ltr';
  brand.textContent='Yalla Français';
  document.body.appendChild(brand);

  // ننقل زرار الوضع بره الشريط قبل ما يختفي
  const theme=document.getElementById('theme');
  if(theme)document.body.appendChild(theme);

  const title=document.querySelector('.title');
  const tabs=document.querySelectorAll('.tab');
  const name=()=>{
    const up=document.querySelector('.tab.on')?.dataset.m==='up';
    if(title)title.textContent=up?'اشترك الآن':'أهلاً بعودتك';
  };
  tabs.forEach(t=>t.addEventListener('click',()=>setTimeout(name)));
  setTimeout(name);
})();