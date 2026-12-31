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


// ======================================
// YALLA FRANÇAIS - MICRO INTERACTIONS
// ======================================

(function () {
  const style = document.createElement('style');

  style.textContent = `
    /* Toast Notification */
    .yf-toast {
      position: fixed;
      bottom: 25px;
      left: 50%;
      z-index: 99999;
      transform: translate(-50%, 20px);
      background: #17172b;
      color: #fff;
      border: 1px solid #6d5cff;
      border-radius: 14px;
      padding: 13px 22px;
      font-family: 'Readex Pro', sans-serif;
      font-size: 14px;
      box-shadow: 0 8px 30px #0005;
      opacity: 0;
      visibility: hidden;
      transition: .3s ease;
      max-width: 90%;
      text-align: center;
    }

    .yf-toast.show {
      opacity: 1;
      visibility: visible;
      transform: translate(-50%, 0);
    }

    /* Ripple Effect */
    .yf-ripple {
      position: absolute;
      border-radius: 50%;
      background: #ffffff55;
      transform: scale(0);
      animation: yf-ripple .55s ease-out;
      pointer-events: none;
    }

    @keyframes yf-ripple {
      to {
        transform: scale(4);
        opacity: 0;
      }
    }

    /* Button press */
    .btn, button, .chip, .tab, .opt {
      transition:
        transform .2s ease,
        box-shadow .2s ease,
        background .2s ease;
    }

    .btn:active,
    button:active,
    .chip:active,
    .tab:active,
    .opt:active {
      transform: scale(.97);
    }

    @media (prefers-reduced-motion: reduce) {
      .yf-toast,
      .yf-ripple,
      .btn,
      button,
      .chip,
      .tab,
      .opt {
        animation: none !important;
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  // إنشاء الإشعار
  const toast = document.createElement('div');
  toast.className = 'yf-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);

  let toastTimer;

  // دالة يمكن استدعاؤها من أي ملف JS
  window.showMotionToast = function (message, duration = 3000) {
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  };

  // تأثير الضغط على الأزرار
  document.addEventListener('pointerdown', function (event) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = event.target.closest(
      '.btn, button, .chip, .tab, .opt'
    );

    if (!target || target.disabled) return;

    const rect = target.getBoundingClientRect();

    if (getComputedStyle(target).position === 'static') {
      target.style.position = 'relative';
    }

    target.style.overflow = 'hidden';

    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);

    ripple.className = 'yf-ripple';
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';

    ripple.style.left =
      (event.clientX - rect.left - size / 2) + 'px';

    ripple.style.top =
      (event.clientY - rect.top - size / 2) + 'px';

    target.appendChild(ripple);

    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });
  });

})();

