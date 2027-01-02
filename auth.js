const SUPABASE_URL='https://byzxyegkxzuklyovdvok.supabase.co';
const SUPABASE_KEY='sb_publishable_Wummnjfv-JeZCCiFDYTfmg_4oeKn3RS';
(function(){
  // قائمة الدروس الأساسية: [الاسم بالفرنسي، بالعربي، الصف]
  const CORE={
    salutations:['Se présenter','التحيات والتعارف',1],
    famille:['La famille','الأسرة والأصدقاء',1],
    nombres:['Les nombres','الأرقام',1],
    couleurs:['Les couleurs','الألوان',1],
    jours:['Les jours','الأيام',1],
    temps:['Le temps','الوقت والمواعيد',1],
    nourriture:['La nourriture','الأكل والمشروبات',2],
    maison:['La maison','البيت والغرفة',2]
  };
  const LESSONS=Object.fromEntries(Object.entries(CORE).map(([id,l])=>[id,l[0]]));
  const KEY='yf_progress';
  const empty=()=>({lessons:[],scores:[],streak:0,last:''});
  const load=()=>{try{return Object.assign(empty(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return empty()}};
  let P=load(),sb=null,user=null,timer=null;

  /* ---------- تواريخ والـ streak ---------- */
  const ymd=d=>{const z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
  const today=()=>ymd(new Date());
  const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return ymd(d)};
  const touch=()=>{const t=today();if(P.last===t)return;P.streak=(P.last===yesterday())?P.streak+1:1;P.last=t};
  const liveStreak=()=>(P.last===today()||P.last===yesterday())?P.streak:0;

  /* ---------- دمج تقدم الجهاز مع تقدم السحابة ---------- */
  function merge(a,b){
    const lessons=[...new Set([...(a.lessons||[]),...(b.lessons||[])])];
    const seen=new Set(),scores=[];
    [...(a.scores||[]),...(b.scores||[])].forEach(x=>{if(!seen.has(x.d)){seen.add(x.d);scores.push(x)}});
    scores.sort((x,y)=>x.d<y.d?-1:1);
    const newer=(a.last||'')>=(b.last||'')?a:b;
    return{lessons,scores:scores.slice(-50),streak:newer.streak||0,last:newer.last||''};
  }

  /* ---------- حفظ ---------- */
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}
    clearTimeout(timer);
    if(user)timer=setTimeout(push,600);
  }
  async function push(){
    if(!sb||!user)return;
    const{error}=await sb.from('progress').upsert({
      user_id:user.id,name:(user.user_metadata&&(user.user_metadata.name||user.user_metadata.full_name))||null,
      lessons:P.lessons,scores:P.scores,streak:P.streak,last_day:P.last||null,
      updated_at:new Date().toISOString()
    });
    if(error){console.error(error);toast('التقدم اتحفظ على الجهاز بس')}
  }
  async function pull(){
    const{data,error}=await sb.from('progress').select('*').eq('user_id',user.id).maybeSingle();
    if(error){console.error(error);toast('مقدرناش نحمّل تقدمك من السيرفر');return}
    if(data)P=merge(P,{lessons:data.lessons||[],scores:data.scores||[],streak:data.streak||0,last:data.last_day||''});
    try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}
    await push();
  }

  /* ---------- دروس المدرس: رقمها u-1 و u-2 ... ---------- */
  const extra=[];
  const href=id=>id.startsWith('u-')?'lesson.html?id='+id:id+'.html';
  const fromHref=h=>h.startsWith('lesson.html?id=')?h.split('=')[1]:h.replace('.html','');
  const file=location.pathname.split('/').pop().replace('.html','');
  const current=file==='lesson'?new URLSearchParams(location.search).get('id'):file;
  async function loadLessons(){
    const{data,error}=await sb.from('lessons').select('id,title,title_ar,grade').eq('published',true).order('id');
    if(error){console.error(error);return}
    data.forEach(l=>{const id='u-'+l.id;extra.push({...l,id});LESSONS[id]=l.title});
  }
  // كارت الدرس في خريطة الرئيسية وفي صفحة الدروس
  function drawLessons(list){
    const fresh=document.getElementById('new'),books=document.querySelector('.books[data-view="#grade"]');
    list.forEach((l,i)=>{
      // الرئيسية بتعرض دروس المدرس الجديدة بس، والأحدث الأول
      [l.id.startsWith('u-')&&fresh,books].filter(Boolean).forEach(box=>{
        const a=document.createElement('a'),h=document.createElement('h3'),p=document.createElement('p');
        a.href=href(l.id);h.dir='ltr';h.textContent=l.title;p.textContent=l.title_ar;
        if(box===fresh){a.className='card';a.append(h,p);box.prepend(a);return}
        else{
          a.className='card book c'+i%4;a.dataset.g=l.grade;
          const s=document.createElement('span');s.className='label';s.append(h,p);a.append(s);
        }
        box.appendChild(a);
      });
    });
  }
  drawLessons(Object.entries(CORE).map(([id,[title,title_ar,grade]])=>({id,title,title_ar,grade})));

  // لينك YouTube أو Drive ← لينك العرض جوه الصفحة
  function embed(url){
    const y=url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
    if(y)return'https://www.youtube-nocookie.com/embed/'+y[1];
    const d=url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
    return d?'https://drive.google.com/file/d/'+d[1]+'/preview':'';
  }

  async function loadClips(){
    const{data,error}=await sb.from('recordings').select('text,path');
    if(error){console.error(error);return}
    data.forEach(r=>{
      const a=new Audio();a.preload='none';a.src=sb.storage.from('audio').getPublicUrl(r.path).data.publicUrl;
      clips[r.text]=a;
    });
  }

  /* ---------- تحميل Supabase ---------- */
  const ready=(async()=>{
    await new Promise((res,rej)=>{
      const s=document.createElement('script');
      s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload=res;s.onerror=rej;document.head.appendChild(s);
    }).catch(()=>{});
    if(!window.supabase)return;
    sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
    const{data}=await sb.auth.getSession();
    user=(data.session&&data.session.user)||null;
    await Promise.all([loadLessons(),loadClips(),user&&pull()]);
  })().catch(e=>console.error(e));

  /* ---------- حسابات ---------- */
  const arErr=m=>{
    m=m||'';
    if(/invalid login/i.test(m))return'الإيميل أو كلمة السر غلط';
    if(/already registered/i.test(m))return'الإيميل ده مسجّل قبل كده';
    if(/at least 6/i.test(m))return'كلمة السر لازم تكون 6 حروف على الأقل';
    if(/valid email|invalid email/i.test(m))return'اكتب إيميل صحيح';
    if(/rate limit/i.test(m))return'محاولات كتير، استنى شوية وجرّب تاني';
    return'حصلت مشكلة: '+m;
  };
  async function signUp(name,email,pass){
    if(!sb)return{error:'الاتصال بالسيرفر مش شغال'};
    if(!name)return{error:'اكتب اسمك'};
    const{data,error}=await sb.auth.signUp({email,password:pass,options:{data:{name},emailRedirectTo:location.protocol.startsWith('http')?new URL('login.html',location.href).href:undefined}});
    if(error)return{error:arErr(error.message)};
    if(data.session){user=data.user;await pull();return{ok:true}}
    return{confirm:true};
  }
  async function signIn(email,pass){
    if(!sb)return{error:'الاتصال بالسيرفر مش شغال'};
    const{data,error}=await sb.auth.signInWithPassword({email,password:pass});
    if(error)return{error:arErr(error.message)};
    user=data.user;await pull();return{ok:true};
  }
  async function signInGoogle(){
    if(!sb)return{error:'الاتصال بالسيرفر مش شغال'};
    if(!location.protocol.startsWith('http'))return{error:'دخول جوجل محتاج الموقع يتفتح من سيرفر، مش من الملف مباشرة'};
    const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL('login.html',location.href).href}});
    return error?{error:arErr(error.message)}:{ok:true};
  }
  async function signOut(){
    clearTimeout(timer);await push();
    if(sb)await sb.auth.signOut();
    try{localStorage.removeItem('yf_teacher')}catch(e){}
    user=null;P=empty();
    try{localStorage.removeItem(KEY);localStorage.removeItem(CACHE)}catch(e){}
  }

  async function sendMessage(m){
    await ready;
    if(!sb)return false;
    const{error}=await sb.from('messages').insert(m);
    return !error;
  }

  /* ---------- نشاط الطالب ---------- */
  function setLesson(id,on){
    const had=P.lessons.includes(id);
    if(on&&!had){P.lessons.push(id);touch()}
    if(!on&&had)P.lessons=P.lessons.filter(x=>x!==id);
    save();
  }
  function addScore(s,t){
    P.scores.push({d:new Date().toISOString(),s,t});
    P.scores=P.scores.slice(-50);touch();save();
  }

  function toast(m){
    let t=document.querySelector('.toast');
    if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}
    t.textContent=m;
    requestAnimationFrame(()=>t.classList.add('show'));
    clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2800);
  }

  /* ---------- زرار الحساب: يظهر فورًا من آخر مرة وبعدين يتحدّث ---------- */
  const nav=document.querySelector('.nav'),CACHE='yf_btn';
  function drawButton(d){
    if(!nav||!d)return;
    let a=nav.querySelector('.auth-btn');
    if(!a){a=document.createElement('a');a.className='auth-btn';nav.appendChild(a)}
    const key=JSON.stringify(d);
    if(a.dataset.key===key)return; // نفس البيانات: مانرسمش الزرار من جديد
    a.dataset.key=key;
    a.href=d.href;a.textContent=d.text;
    if(d.img){const i=document.createElement('img');i.alt='';i.src=d.img;a.prepend(i)}
  }
  try{drawButton(JSON.parse(localStorage.getItem(CACHE)))}catch(e){}
  async function account(){
    if(!nav)return;
    const meta=(user&&user.user_metadata)||{};
    const d=user?{href:'profile.html',text:(meta.name||meta.full_name||'حسابي').split(' ')[0],img:meta.avatar_url||''}:{href:'login.html',text:'تسجيل الدخول'};
    if(user){
      const{data}=await sb.from('progress').select('avatar').eq('user_id',user.id).maybeSingle();
      if(data&&data.avatar)d.img=data.avatar;
    }
    drawButton(d);
    try{localStorage.setItem(CACHE,JSON.stringify(d))}catch(e){}
  }

  /* ---------- واجهة تلقائية في كل الصفحات ---------- */
  ready.then(()=>{
    account();
    // زرار "خلّصت الدرس" في صفحات الدروس
    const page=current;
    if(LESSONS[page]){
      const box=document.querySelector('.section .container');
      const w=document.createElement('div');w.className='done-wrap';
      const b=document.createElement('button');w.appendChild(b);
      const render=()=>{
        const d=P.lessons.includes(page);
        b.className='btn '+(d?'is-done':'red');
        b.textContent=d?'خلّصت الدرس':'علّم الدرس كمكتمل';
      };
      render();
      b.addEventListener('click',()=>{
        const on=!P.lessons.includes(page);
        setLesson(page,on);render();
        toast(on?'برافو! 🔥 '+liveStreak()+' يوم متواصل'+((!user)?' · سجّل دخول عشان تتحفظ':''):'متسرع انت، خد بالك');
      });
      box.appendChild(w);
    }
    drawLessons(extra);
    if(extra.length){dispatchEvent(new Event('hashchange'));dispatchEvent(new Event('scroll'))}
    // علامة ✅ على الدروس المكتملة في صفحة الدروس
    document.querySelectorAll('a.card[href]').forEach(a=>{
      const id=fromHref(a.getAttribute('href'));
      if(LESSONS[id]&&P.lessons.includes(id)){
        a.classList.add('done');
        a.insertAdjacentHTML('afterbegin','<span class="chk"></span>');
      }
    });
  });

  window.YF={
    ready,LESSONS,href,current,embed,
    get client(){return sb},get user(){return user},get progress(){return P},
    liveStreak,setLesson,addScore,signUp,signIn,signInGoogle,signOut,sendMessage
  };
})();

// اختيار النوع: ذكر أو أنثى
YF.ready.then(()=>{
  const u=YF.user;
  if(!u||document.getElementById('google')||!window.supabase)return;

  const showInPassport=g=>{
    const fields=document.querySelector('.fields');
    if(fields)fields.insertAdjacentHTML('beforeend',
      `<small dir="ltr">Sexe / النوع</small><p>${g==='female'?'أنثى':'ذكر'}</p>`);
  };
  const saved=u.user_metadata&&u.user_metadata.gender;
  if(saved)return showInPassport(saved);

  const box=document.createElement('dialog');
  box.className='gender';
  box.innerHTML='<h3>إنت…؟</h3><p>اختار مرة واحدة بس</p><button class="btn" data-g="male">ذكر</button> <button class="btn" data-g="female">أنثى</button><p class="hint" role="status"></p>';
  document.body.appendChild(box);
  box.addEventListener('cancel',e=>e.preventDefault());
  box.showModal();

  const sb=YF.client;
  box.querySelectorAll('button').forEach(b=>b.addEventListener('click',async()=>{
    const gender=b.dataset.g;
    const{error}=await sb.auth.updateUser({data:{gender}});
    if(error){console.error(error);box.querySelector('.hint').textContent='ماتحفظش، جرّب تاني';return}
    u.user_metadata={...u.user_metadata,gender};
    box.close();
    showInPassport(gender);
  }));
});

// زرار الداشبورد للمدرسين بس: يظهر فورًا من آخر مرة، وبعدين يتأكد من السيرفر
(()=>{
  const links=document.getElementById('links'),KEY='yf_teacher';
  if(!links)return;
  let link=null;
  const show=on=>{
    if(on&&!link){
      link=document.createElement('a');
      link.href='dashboard.html';
      link.textContent='تحكم';
      if(location.pathname.endsWith('dashboard.html'))link.className='active';
      links.appendChild(link);
    }
    if(!on&&link){link.remove();link=null}
  };
  try{show(localStorage.getItem(KEY)==='1')}catch(e){}
  YF.ready.then(async()=>{
    let is=false;
    if(YF.user){
      const{data,error}=await YF.client.rpc('is_teacher');
      if(error)return; // مشكلة نت: سيب الزرار زي ما هو
      is=!!data;
    }else if(!YF.client)return;
    show(is);
    try{is?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(e){}
  });
})();
