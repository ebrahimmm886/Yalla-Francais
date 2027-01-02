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
.logo-text{overflow:hidden;white-space:nowrap;max-width:0;opacity:0;translate:14px 0;transition:max-width .5s cubic-bezier(.22,1,.36,1),opacity .35s,translate .5s,margin .5s}
.brand-open .logo-text{max-width:260px;opacity:1;translate:0;margin-right:10px}
html body.signed .nav .auth-btn{white-space:nowrap;transition:font-size .4s cubic-bezier(.22,1,.36,1),padding .4s,gap .4s}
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
})();
