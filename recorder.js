// تسجيل النطق بصوت المدرس
(async()=>{
  await YF.ready;
  const sb=YF.client,dash=document.getElementById('dash');
  if(!sb||!YF.user||!(await sb.rpc('is_teacher')).data)return;

  const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
  const btn=(text,onclick,red)=>el('button',{type:'button',className:'btn'+(red?' red':''),textContent:text,onclick});
  const state=el('p',{className:'dash-state'});state.setAttribute('role','status');
  const select=el('select',{className:'pick'}),list=el('div');
  const panel=el('details',{className:'card'},el('summary',{textContent:'🎙️ تسجيل النطق'}),select,state,list);
  dash.append(panel);

  let saved={},active=null; // المسجّل الشغال دلوقتي

  // كل الكلمات والجمل اللي ليها زرار نطق في الدرس
  async function texts(page){
    const[html,items,blocks]=await Promise.all([
      page.startsWith('u-')?'':fetch(page+'.html').then(r=>r.text()),
      sb.from('lesson_items').select('orig,fr,hidden').eq('page',page),
      sb.from('lesson_blocks').select('type,data').eq('page',page).order('position').order('id')
    ]);
    if(items.error||blocks.error)throw items.error||blocks.error;
    const doc=new DOMParser().parseFromString(html,'text/html');
    const all=[...doc.querySelectorAll('.ph b')].map(b=>{
      const edit=items.data.find(x=>x.orig===b.textContent);
      return edit?(edit.hidden?'':edit.fr):b.textContent;
    });
    all.push(...[...doc.querySelectorAll('[data-say]')].map(e=>e.dataset.say));
    blocks.data.filter(b=>b.type==='words'||b.type==='talk').forEach(b=>all.push(...b.data.map(x=>x.fr)));
    return[...new Map(all.filter(t=>t&&sayKey(t)).map(t=>[sayKey(t),t])).values()];
  }

  function row(text){
    const key=sayKey(text);
    let take=null,url='';
    const mark=el('small');
    const record=btn('🎙️ سجّل',toggle,true);
    const listen=btn('▶ اسمع',()=>take?new Audio(url).play():speak(text));
    const keep=btn('حفظ',save,true);
    const remove=btn('حذف التسجيل',erase);
    const paint=()=>{
      mark.textContent=take?'لسه ماتحفظش':saved[key]?'✔ متسجل':'بصوت المتصفح';
      keep.hidden=!take;
      remove.hidden=!saved[key]||!!take;
    };

    async function toggle(){
      if(active){ // وقف التسجيل الحالي
        const mine=active.button===record;
        active.stop();
        if(mine)return;
      }
      let stream;
      try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
      catch(e){console.error(e);state.textContent='اسمح للموقع يستخدم المايك.';return}
      const type=['audio/mp4;codecs=mp4a.40.2','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));
      const recorder=new MediaRecorder(stream,type?{mimeType:type}:{}),parts=[];
      const limit=setTimeout(()=>stop(),30000);
      const stop=()=>{clearTimeout(limit);if(recorder.state!=='inactive')recorder.stop();active=null;record.textContent='🎙️ سجّل'};
      recorder.ondataavailable=e=>parts.push(e.data);
      recorder.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());
        take=new Blob(parts,{type:recorder.mimeType.split(';')[0]});
        URL.revokeObjectURL(url);url=URL.createObjectURL(take);
        state.textContent='';paint();
      };
      recorder.start();
      active={button:record,stop};
      record.textContent='⏹ وقف';
      state.textContent='بيسجّل... انطق وبعدين دوس وقف.';
    }

    async function save(){
      keep.disabled=true;
      const path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+(take.type==='audio/mp4'?'.m4a':'.webm');
      const bucket=sb.storage.from('audio');
      let{error}=await bucket.upload(path,take,{contentType:take.type});
      if(!error)({error}=await sb.from('recordings').upsert({text:key,path}));
      keep.disabled=false;
      if(error){console.error(error);state.textContent='ماتحفظش. اتأكد إنك شغّلت audio.sql.';return}
      if(saved[key])await bucket.remove([saved[key]]);
      saved[key]=path;
      clips[key]=new Audio(bucket.getPublicUrl(path).data.publicUrl);
      take=null;state.textContent='اتحفظ.';paint();
    }

    async function erase(){
      if(!confirm('تحذف التسجيل ده؟'))return;
      const{error}=await sb.from('recordings').delete().eq('text',key);
      if(error){console.error(error);state.textContent='ماتحذفش، جرّب تاني.';return}
      await sb.storage.from('audio').remove([saved[key]]);
      delete saved[key];delete clips[key];paint();
    }

    paint();
    return el('div',{className:'line'},el('b',{textContent:text,dir:'ltr',className:'say-text'}),mark,record,listen,keep,remove);
  }

  async function load(){
    if(active)active.stop();
    const page=select.value;
    state.textContent='لحظة...';list.replaceChildren();
    try{
      const[found,stored]=await Promise.all([texts(page),sb.from('recordings').select('text,path')]);
      if(stored.error)throw stored.error;
      if(page!==select.value)return;
      saved=Object.fromEntries(stored.data.map(r=>[r.text,r.path]));
      list.replaceChildren(...found.map(row));
      state.textContent=found.length?found.filter(t=>saved[sayKey(t)]).length+' متسجلين من '+found.length:'مفيش كلمات في الدرس ده لسه.';
    }catch(e){console.error(e);state.textContent='البيانات ماتحمّلتش. اتأكد إنك شغّلت audio.sql.'}
  }

  // القايمة بتتحدّث كل ما تفتح القسم
  panel.ontoggle=async()=>{
    if(!panel.open){if(active)active.stop();return}
    const chosen=select.value,{data}=await sb.from('lessons').select('id,title').order('id');
    select.replaceChildren(
      ...Object.entries(YF.LESSONS).filter(([id])=>!id.startsWith('u-')).map(([id,name])=>el('option',{value:id,textContent:name})),
      ...(data||[]).map(l=>el('option',{value:'u-'+l.id,textContent:l.title}))
    );
    if(chosen)select.value=chosen;
    load();
  };
  select.onchange=load;
})();
