(async()=>{
  await YF.ready;
  if(!window.supabase)return;
  const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY),u=YF.user;
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};

  // صفحة كتابة الرأي
  const form=document.getElementById('review');
  if(form){
    const msg=document.getElementById('review-msg'),btn=form.querySelector('button'),text=document.getElementById('review-body');
    if(!u){msg.textContent='سجّل دخول الأول عشان تكتب رأيك.';btn.disabled=true;return}
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const body=text.value.trim();
      if(!body)return;
      btn.disabled=true;
      const meta=u.user_metadata||{};
      const {data}=await sb.from('progress').select('avatar').eq('user_id',u.id).maybeSingle();
      const {error}=await sb.from('comments').insert({
        user_id:u.id,
        name:(meta.name||meta.full_name||'طالب').slice(0,60),
        avatar:(data&&data.avatar)||meta.avatar_url||null,
        body
      });
      btn.disabled=false;
      if(error){console.error(error);msg.textContent='تعليقك ماتبعتش، جرّب تاني.';return}
      form.reset();
      msg.textContent='شكرًا! رأيك هيظهر في الرئيسية بعد المراجعة.';
    });
  }

  // شريط الآراء في الرئيسية
  const box=document.getElementById('reviews');
  if(!box)return;
  box.append(el('h2','title','آراء الطلاب'));
  const {data,error}=await sb.from('comments').select('name,avatar,body').eq('approved',true).order('created_at',{ascending:false}).limit(20);
  if(error)console.error(error);
  if(data&&data.length){
    const card=c=>{
      const item=el('figure','review'),who=el('figcaption');
      let pic;
      if(c.avatar){pic=el('img');pic.src=c.avatar;pic.alt=''}
      else pic=el('span','letter',c.name.charAt(0));
      who.append(pic,el('b','',c.name));
      item.append(who,el('p','',c.body));
      return item;
    };
    let list=[...data];
    while(list.length<6)list=list.concat(data);
    const strip=el('div','reviews-strip'),track=el('div','reviews-track');
    track.style.animationDuration=list.length*7+'s';
    [0,1].forEach(i=>{const half=el('div');half.append(...list.map(card));if(i)half.setAttribute('aria-hidden','true');track.append(half)});
    strip.append(track);
    box.append(strip);
  }
  const link=el('a','btn','سيبلنا رأيك');
  link.href='comments.html';
  const wrap=el('p','reviews-add');
  wrap.append(link);
  box.append(wrap);
})();
