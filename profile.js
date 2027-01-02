(async()=>{
  const $=id=>document.getElementById(id);
  // عرض آخر بيانات محفوظة فورًا لحد ما السيرفر يرد
  const saved=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const me=saved('yf_me'),btn=saved('yf_btn');
  if(me){$('name').textContent=me.name;$('email').textContent=me.email;$('initial').textContent=me.name.charAt(0)}
  if(btn&&btn.img){$('me').style.setProperty('--pic',`url("${btn.img}")`);$('initial').hidden=true}
  const P0=window.YF&&YF.progress;
  if(P0){$('streak').textContent=YF.liveStreak();$('count').textContent=P0.lessons.length}
  await YF.ready;
  const P=YF.progress,u=YF.user,sb=YF.client,meta=(u&&u.user_metadata)||{};
  const el=(tag,props)=>Object.assign(document.createElement(tag),props);
  const name=meta.name||meta.full_name||(u?'يا بطل':'زائر');
  $('name').textContent=name;
  $('email').textContent=(u&&u.email)||'';
  try{u?localStorage.setItem('yf_me',JSON.stringify({name,email:u.email||''})):localStorage.removeItem('yf_me')}catch(e){}
  $('initial').textContent=u?name.trim().charAt(0).toUpperCase():'؟';

  const ids=Object.keys(YF.LESSONS),done=ids.filter(i=>P.lessons.includes(i));
  $('level').textContent=done.length===ids.length?'Niveau : Champion':done.length>=4?'Niveau : Avancé':'Niveau : Débutant';
  $('streak').textContent=YF.liveStreak();
  $('count').textContent=done.length;
  if(P.scores.length)$('best').textContent=Math.max(...P.scores.map(x=>Math.round(x.s/x.t*100)))+'%';
  $('bio').textContent=done.length===ids.length?'خلّصت كل الدروس، برافو!':'خلّصت '+done.length+' من '+ids.length+' دروس. كمّل وخد الختم الجاي.';
  $('meter').style.width=(done.length/ids.length*100)+'%';

  ids.forEach((id,i)=>{
    const ok=done.includes(id),a=el('a',{href:YF.href(id),className:'me-card k'+i%4+(ok?' ok':'')});
    a.append(el('b',{textContent:YF.LESSONS[id],dir:'ltr'}),el('small',{textContent:ok?'Validé':'Commencer'}));
    a.dataset.page=id;
    $('stamps').append(a);
  });

  // صور الدروس اللي الأدمن رافعها
  sb?.from('lesson_covers').select('page,image').then(({data,error})=>{
    if(error)return console.error(error);
    data.forEach(c=>{
      const card=$('stamps').querySelector(`[data-page="${c.page}"]`);
      if(card){card.style.setProperty('--img',`url("${c.image}")`);card.classList.add('pic')}
    });
  });

  const next=ids.find(i=>!done.includes(i));
  $('actions').append(el('a',{className:'me-main',href:u?(next?YF.href(next):'lessons.html'):'login.html',textContent:u?(next?'خد الختم الجاي':'راجع دروسك'):'سجّل دخول'}));
  if(!u)return;

  $('out-box').append(el('button',{type:'button',className:'btn',textContent:'تسجيل الخروج',onclick:async()=>{await YF.signOut();try{localStorage.removeItem('yf_me')}catch(e){}location.href='index.html'}}));

  // ----- الاسم -----
  const box=el('dialog',{className:'name-box'});
  box.innerHTML='<form><h3>غيّر اسمك</h3><input maxlength="60" required aria-label="الاسم الجديد"><p class="err" role="status"></p><div><button class="btn red" type="submit">حفظ</button><button class="btn" type="button">إلغاء</button></div></form>';
  document.body.append(box);
  const form=box.querySelector('form'),input=box.querySelector('input'),err=box.querySelector('.err');
  box.querySelector('[type=button]').onclick=()=>box.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    const value=input.value.trim();
    if(!value)return;
    const a=await sb.auth.updateUser({data:{name:value}});
    const b=a.error?a:await sb.from('progress').update({name:value}).eq('user_id',u.id);
    if(b.error){console.error(b.error);err.textContent='الاسم ماتغيرش، جرّب تاني';return}
    location.reload();
  };

  // ----- الصورة -----
  const show=src=>{$('me').style.setProperty('--pic',`url("${src}")`);$('initial').hidden=true};
  const{data,error}=await sb.from('progress').select('avatar').eq('user_id',u.id).maybeSingle();
  if(error)console.error(error);
  const first=(data&&data.avatar)||meta.avatar_url;
  if(first)show(first);

  const file=el('input',{type:'file',accept:'image/*',hidden:true});
  document.body.append(file);
  const round=(label,icon,onclick,parent)=>{
    const btn=el('button',{type:'button',className:'me-round',onclick});
    btn.setAttribute('aria-label',label);
    btn.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>`;
    $(parent).append(btn);
  };
  round('تغيير الصورة','<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',()=>file.click(),'top');
  round('تغيير الاسم','<path d="M4 20h4L19 9l-4-4L4 16z"/>',()=>{input.value=name;err.textContent='';box.showModal();input.select()},'top');
  round('سيبلنا رأيك','<path d="M4 5h16v11H9l-5 4z"/>',()=>location.href='comments.html','actions');

  // الصورة بتتحفظ بأبعادها الأصلية، بأكبر دقة تنفع للحفظ (أقل من 190 ألف حرف)
  const shrink=f=>new Promise((res,rej)=>{
    const img=new Image(),url=URL.createObjectURL(f);
    img.onload=()=>{
      let side=Math.min(1440,Math.max(img.width,img.height)),q=.82,out='';
      do{
        const k=side/Math.max(img.width,img.height),c=el('canvas',{width:Math.round(img.width*k),height:Math.round(img.height*k)});
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        out=c.toDataURL('image/jpeg',q);
        if(q>.62)q-=.1;else side=Math.round(side*.85);
      }while(out.length>190000);
      URL.revokeObjectURL(url);
      res(out);
    };
    img.onerror=rej;img.src=url;
  });
  file.onchange=async()=>{
    if(!file.files[0])return;
    $('state').textContent='جاري الحفظ...';
    try{
      const avatar=await shrink(file.files[0]);
      const r=await sb.from('progress').update({avatar}).eq('user_id',u.id).select('user_id');
      if(r.error||!r.data.length)throw r.error||new Error('no row');
      show(avatar);$('state').textContent='';
    }catch(e){console.error(e);$('state').textContent='الصورة ماتحفظتش، جرّب صورة تانية'}
    file.value='';
  };
})();
