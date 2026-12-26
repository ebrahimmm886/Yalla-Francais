const SUPABASE_URL='https://byzxyegkxzuklyovdvok.supabase.co';
const SUPABASE_KEY='sb_publishable_Wummnjfv-JeZCCiFDYTfmg_4oeKn3RS';
(function(){
  const LESSONS={salutations:'Se présenter',famille:'La famille',nombres:'Les nombres',couleurs:'Les couleurs',jours:'Les jours',temps:'Le temps',nourriture:'La nourriture',maison:'La maison'};
  const CONFIGURED=!SUPABASE_URL.startsWith('PASTE');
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

  /* ---------- تحميل Supabase ---------- */
  const ready=(async()=>{
    if(!CONFIGURED)return;
    await new Promise((res,rej)=>{
      const s=document.createElement('script');
      s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload=res;s.onerror=rej;document.head.appendChild(s);
    }).catch(()=>{});
    if(!window.supabase)return;
    sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
    const{data}=await sb.auth.getSession();
    user=(data.session&&data.session.user)||null;
    if(user)await pull();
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
    user=null;P=empty();
    try{localStorage.removeItem(KEY)}catch(e){}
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

  /* ---------- واجهة تلقائية في كل الصفحات ---------- */
  ready.then(()=>{
    // زرار الحساب في الهيدر
    const nav=document.querySelector('.nav'),menu=document.getElementById('menu');
    if(nav){
      const a=document.createElement('a');
      a.className='auth-btn';
      a.href=user?'profile.html':'login.html';
      a.textContent=user?(((user.user_metadata&&user.user_metadata.name)||'حسابي').split(' ')[0]):'تسجيل الدخول';
      nav.insertBefore(a,menu);
    }
    // زرار "خلّصت الدرس" في صفحات الدروس
    const page=location.pathname.split('/').pop().replace('.html','');
    if(LESSONS[page]){
      const box=document.querySelector('.section .container');
      const w=document.createElement('div');w.className='done-wrap';
      const b=document.createElement('button');w.appendChild(b);
      const render=()=>{
        const d=P.lessons.includes(page);
        b.className='btn '+(d?'is-done':'red');
        b.textContent=d?'✅ خلّصت الدرس':'☑️ علّم الدرس كمكتمل';
      };
      render();
      b.addEventListener('click',()=>{
        const on=!P.lessons.includes(page);
        setLesson(page,on);render();
        toast(on?'برافو! 🔥 '+liveStreak()+' يوم متواصل'+((!user&&CONFIGURED)?' · سجّل دخول عشان تتحفظ':''):'اتشال التعليم');
      });
      box.insertBefore(w,box.lastElementChild);
    }
    // علامة ✅ على الدروس المكتملة في صفحة الدروس
    document.querySelectorAll('a.card[href]').forEach(a=>{
      const id=a.getAttribute('href').replace('.html','');
      if(LESSONS[id]&&P.lessons.includes(id)){
        a.classList.add('done');
        a.insertAdjacentHTML('afterbegin','<span class="chk">✅</span>');
      }
    });
  });

  window.YF={
    ready,LESSONS,configured:CONFIGURED,
    get user(){return user},get progress(){return P},
    liveStreak,setLesson,addScore,signUp,signIn,signInGoogle,signOut,sendMessage
  };
})();

// إظهار زرار الحساب فورًا من آخر مرة
(function(){
  const nav=document.querySelector('.nav');
  if(!nav)return;
  const temp=document.createElement('a');
  temp.className='auth-btn';
  try{
    const saved=JSON.parse(localStorage.getItem('yf_btn'));
    if(saved){temp.href=saved.href;temp.textContent=saved.text;nav.appendChild(temp)}
  }catch(e){}
  YF.ready.then(()=>{
    temp.remove();
    const real=nav.querySelector('.auth-btn');
    try{if(real)localStorage.setItem('yf_btn',JSON.stringify({href:real.getAttribute('href'),text:real.textContent}))}catch(e){}
  });
})();