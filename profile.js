(async()=>{
  const $=id=>document.getElementById(id);
  await YF.ready;
  const P=YF.progress,u=YF.user,meta=(u&&u.user_metadata)||{};
  const name=meta.name||meta.full_name||(u?'يا بطل':'زائر');
  $('name').textContent=name;
  $('photo').textContent=u?name.trim().charAt(0).toUpperCase():'؟';

  const ids=Object.keys(YF.LESSONS),done=ids.filter(i=>P.lessons.includes(i));
  $('level').textContent=done.length===ids.length?'Niveau : Champion':done.length>=4?'Niveau : Avancé':'Niveau : Débutant';
  $('streak').textContent=YF.liveStreak();
  $('count').textContent=done.length+' / '+ids.length;
  $('tests').textContent=P.scores.length;
  if(P.scores.length)$('best').textContent=Math.max(...P.scores.map(x=>Math.round(x.s/x.t*100)))+'%';

  $('stamps').innerHTML=ids.map((id,i)=>{
    const ok=done.includes(id);
    return `<a class="visa${ok?' ok':''}" href="${id}.html" style="--r:${(i%3-1)*8}deg;animation-delay:${i*.08}s"><b dir="ltr">${YF.LESSONS[id]}</b><small>${ok?'Validé':'لسه'}</small></a>`;
  }).join('');

  const next=ids.find(i=>!done.includes(i));
  const act=$('actions');
  if(next)act.insertAdjacentHTML('beforeend',`<a class="btn red" href="${next}.html">خد الختم الجاي</a>`);
  act.insertAdjacentHTML('beforeend',u?'<button class="btn" type="button" id="out">تسجيل الخروج</button>':'<a class="btn" href="login.html">سجّل دخول عشان تحفظ أختامك</a>');
  $('out')?.addEventListener('click',async()=>{
    await YF.signOut();
    try{localStorage.removeItem('yf_btn')}catch(e){}
    location.href='index.html';
  });
})();

// صورة الطالب
(async()=>{
  await YF.ready;
  const u=YF.user,photo=document.getElementById('photo');
  if(!u||!window.supabase)return;
  const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const hint=document.createElement('p');
  hint.className='photo-hint';
hint.textContent='';
  photo.closest('.holder').after(hint);

  const show=src=>{
    photo.textContent='';
    photo.style.background=`url("${src}") center/cover`;
    hint.textContent='';
  };
  const {data,error}=await sb.from('progress').select('avatar').eq('user_id',u.id).maybeSingle();
  if(error)console.error(error);
  const first=(data&&data.avatar)||(u.user_metadata&&u.user_metadata.avatar_url);
  if(first)show(first);

  const input=document.createElement('input');
  input.type='file';input.accept='image/*';input.hidden=true;
  document.body.appendChild(input);
  photo.classList.add('can');
  photo.tabIndex=0;
  photo.setAttribute('role','button');
  photo.setAttribute('aria-label','تغيير الصورة');
  photo.addEventListener('click',()=>input.click());
  photo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click()}});

  // قص وتصغير الصورة قبل الحفظ
  const shrink=file=>new Promise((res,rej)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const c=document.createElement('canvas');c.width=240;c.height=297;
      const k=Math.max(c.width/img.width,c.height/img.height);
      const w=img.width*k,h=img.height*k;
      c.getContext('2d').drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg',.82));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);rej()};
    img.src=url;
  });

  input.addEventListener('change',async()=>{
    const file=input.files[0];
    if(!file)return;
    hint.textContent='جاري الحفظ...';
    try{
      const avatar=await shrink(file);
      const {data,error}=await sb.from('progress').update({avatar}).eq('user_id',u.id).select('user_id');
      if(error||!data.length)throw error||new Error('no row');
      show(avatar);
    }catch(e){
      console.error(e);
      hint.textContent='الصورة ماتحفظتش، جرّب صورة تانية';
    }
    input.value='';
  });
})();

// السطرين اللي تحت في الباسبور
(async()=>{
  await YF.ready;
  const u=YF.user,id=((u&&u.id)||'GUEST').replace(/-/g,'').slice(0,9).toUpperCase();
  const who=((u&&u.email)||'visiteur').split('@')[0].replace(/[^a-z0-9]/gi,'<').toUpperCase();
  const line=t=>(t+'<'.repeat(36)).slice(0,36);
  document.getElementById('mrz').textContent=line('P<YFR'+who)+'\n'+line(id+'<YFR2027');
})();


// تغيير الاسم: دوس على الاسم
(async()=>{
  await YF.ready;
  const u=YF.user,el=document.getElementById('name');
  if(!u||!window.supabase)return;
  const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  el.style.cursor='pointer';
  el.title='دوس عشان تغير اسمك';
  el.insertAdjacentText('beforeend',' ✎');

  const box=document.createElement('dialog');
  box.className='name-box';
  box.innerHTML='<form><h3>غيّر اسمك</h3><p dir="ltr">Comment tu t’appelles ?</p><input maxlength="60" required aria-label="الاسم الجديد"><p class="err" role="status"></p><div><button class="btn red" type="submit">حفظ</button><button class="btn" type="button">إلغاء</button></div></form>';
  document.body.appendChild(box);
  const form=box.querySelector('form'),input=box.querySelector('input'),
        err=box.querySelector('.err'),save=box.querySelector('[type=submit]');

  el.addEventListener('click',()=>{
    input.value=el.textContent.replace(' ✎','');
    err.textContent='';
    box.showModal();
    input.select();
  });
  box.querySelector('[type=button]').addEventListener('click',()=>box.close());
  box.addEventListener('click',e=>{if(e.target===box)box.close()});

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const name=input.value.trim();
    if(!name)return;
    save.disabled=true;
    const a=await sb.auth.updateUser({data:{name}});
    const b=a.error?a:await sb.from('progress').update({name}).eq('user_id',u.id);
    if(b.error){console.error(b.error);err.textContent='الاسم ماتغيرش، جرّب تاني';save.disabled=false;return}
    location.reload();
  });
})();