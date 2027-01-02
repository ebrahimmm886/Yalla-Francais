// إعدادات الحساب
(async()=>{
  const $=id=>document.getElementById(id);
  await YF.ready;
  const u=YF.user,sb=YF.client;
  if(!u||!sb){$('name').textContent='زائر';$('login').hidden=false;return}
  const meta=u.user_metadata||{},back=new URL('profile.html',location.href).href;
  let name=meta.name||meta.full_name||'طالب';
  const state=t=>{$('state').textContent=t};
  const showName=()=>{$('name').textContent=name;$('initial').textContent=name.trim().charAt(0).toUpperCase()};
  const showPhoto=src=>{// ارتفاع الصورة بيتحسب من أبعادها الأصلية
    const img=new Image();
    img.onload=()=>$('avatar').style.setProperty('--ratio',img.naturalWidth/img.naturalHeight);
    img.src=src;
    $('avatar').style.setProperty('--pic',`url("${src}")`);$('initial').hidden=true};
  showName();
  $('email').textContent=u.email||'';
  $('settings').hidden=false;
  $('avatar').disabled=false;
  // رسالة الخطأ اللي بترجع بعد محاولة ربط حساب
  const back_error=new URLSearchParams(location.hash.slice(1)||location.search).get('error_description');
  if(back_error)state('الربط ماتمش: '+back_error);

  // نافذة واحدة لتعديل الاسم والإيميل وكلمة السر
  const box=$('box'),form=box.querySelector('form'),input=box.querySelector('input'),err=box.querySelector('.err');
  let save;
  const ask=(title,props,action)=>{
    box.querySelector('h3').textContent=title;
    form.reset();
    Object.assign(input,{type:'text',minLength:0,maxLength:100,value:'',dir:'auto'},props);
    input.setAttribute('aria-label',title);
    err.textContent='';save=action;box.showModal();
  };
  $('cancel').onclick=()=>box.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    const value=input.type==='password'?input.value:input.value.trim();
    if(!value)return;
    const error=await save(value);
    if(error){console.error(error);err.textContent='ماتحفظش: '+error.message}else box.close();
  };

  $('edit-name').onclick=()=>ask('الاسم الجديد',{maxLength:60,value:name},async v=>{
    const a=await sb.auth.updateUser({data:{name:v}});
    const e=a.error||(await sb.from('progress').update({name:v}).eq('user_id',u.id)).error;
    if(!e){name=v;showName();state('الاسم اتغير')}
    return e;
  });
  $('edit-email').onclick=()=>ask('الإيميل الجديد',{type:'email',dir:'ltr'},async v=>{
    const{error}=await sb.auth.updateUser({email:v},{emailRedirectTo:back});
    if(!error)state('بعتنا رسالة تأكيد، افتح إيميلك');
    return error;
  });
  $('edit-pass').onclick=()=>ask('كلمة السر الجديدة',{type:'password',minLength:6,dir:'ltr'},async v=>{
    const{error}=await sb.auth.updateUser({password:v});
    if(!error)state('كلمة السر اتغيرت');
    return error;
  });

  // ربط الحسابات
  const{data:ids}=await sb.auth.getUserIdentities();
  const linked=((ids&&ids.identities)||[]).map(i=>i.provider);
  document.querySelectorAll('[data-link]').forEach(b=>{
    const provider=b.dataset.link,on=linked.includes(provider);
    b.querySelector('small').textContent=on?'مربوط ✓':'اربط';
    b.disabled=on;
    b.onclick=async()=>{
      const{error}=await sb.auth.linkIdentity({provider,options:{redirectTo:back}});
      if(error){console.error(error);state('الربط ماتمش: '+error.message)}
    };
  });

  $('logout').onclick=async()=>{await YF.signOut();location.href='index.html'};

  // الصورة
  $('avatar').onclick=$('edit-photo').onclick=()=>$('file').click();
  const{data}=await sb.from('progress').select('avatar').eq('user_id',u.id).maybeSingle();
  const first=(data&&data.avatar)||meta.avatar_url;
  if(first)showPhoto(first);

  // تصغير الصورة قبل الحفظ (أقل من 190 ألف حرف)
  const shrink=async f=>{
    const img=await createImageBitmap(f);
    let side=Math.min(720,Math.max(img.width,img.height)),out;
    do{
      const k=side/Math.max(img.width,img.height),c=document.createElement('canvas');
      c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      out=c.toDataURL('image/jpeg',.82);
      side=Math.round(side*.85);
    }while(out.length>190000);
    return out;
  };
  $('file').onchange=async()=>{
    const f=$('file').files[0];
    if(!f)return;
    state('جاري الحفظ...');
    try{
      const avatar=await shrink(f);
      const r=await sb.from('progress').update({avatar}).eq('user_id',u.id).select('user_id');
      if(r.error||!r.data.length)throw r.error||new Error('no row');
      showPhoto(avatar);state('الصورة اتغيرت');
    }catch(e){console.error(e);state('الصورة ماتحفظتش، جرّب صورة تانية')}
    $('file').value='';
  };
})();
