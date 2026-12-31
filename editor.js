// محرر الدروس في لوحة المدرس: الدرس ← أقسام (كلمات، محادثة، فيديو، اختبار)
(async()=>{
  await YF.ready;
  const sb=YF.client,dash=document.getElementById('dash');
  if(!sb||!YF.user||!(await sb.rpc('is_teacher')).data)return;

  const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
  const btn=(text,onclick,red)=>el('button',{type:'button',className:'btn'+(red?' red':''),textContent:text,onclick});
  const input=(value,placeholder,fr)=>el('input',{value:value||'',placeholder,dir:fr?'ltr':'rtl',maxLength:300});
  const area=(value,placeholder,fr)=>el('textarea',{value:value||'',placeholder,dir:fr?'ltr':'rtl',rows:2,maxLength:1000});
  const state=el('p',{className:'dash-state'});state.setAttribute('role','status');
  const say=t=>{state.textContent=t;if(t)state.scrollIntoView({block:'nearest'})};
  const failed=(error,text)=>{if(error){console.error(error);say(text||'ماتحفظش، جرّب تاني. اتأكد إنك شغّلت content.sql.')}return !!error};

  /* ---------- أنواع الأقسام ---------- */
  const line=(fields,values)=>{
    const row=el('div',{className:'line'},...fields);
    row.values=values;
    row.append(btn('✕',()=>{const card=row.closest('.block');row.remove();card.dirty=true}));
    return row;
  };
  function question(x={}){
    const q=input(x.q,'السؤال'),name='q'+Math.random().toString(36).slice(2);
    const options=[0,1,2,3].map(i=>{
      const radio=el('input',{type:'radio',name,checked:i===(x.a||0),title:'الإجابة الصح'});
      const text=input(x.o&&x.o[i],i<2?'إجابة '+(i+1):'إجابة '+(i+1)+' (اختياري)');
      text.dir='auto';
      return{radio,text,row:el('label',{className:'choice'},radio,text)};
    });
    return line([el('div',{className:'question'},q,...options.map(o=>o.row))],()=>{
      const filled=options.filter(o=>o.text.value.trim());
      if(!q.value.trim()&&!filled.length)return null;
      const a=filled.findIndex(o=>o.radio.checked);
      if(!q.value.trim()||filled.length<2||a<0)throw'كل سؤال محتاج نص، وإجابتين على الأقل، وعلامة على الإجابة الصح.';
      return{q:q.value.trim(),o:filled.map(o=>o.text.value.trim()),a};
    });
  }
  const pair=(keys,fields)=>line(fields,()=>{
    const v=Object.fromEntries(keys.map((k,i)=>[k,fields[i].value.trim()]));
    if(!v.fr&&!v.ar)return null;
    if(!v.fr||!v.ar)throw'اكتب الفرنسي والعربي في كل سطر.';
    return v;
  });
  const TYPES={
    words:{name:'كلمات',add:'+ كلمة',row:(x={})=>pair(['fr','ar'],[input(x.fr,'بالفرنسي',true),input(x.ar,'بالعربي')])},
    talk:{name:'جمل ومحادثة',add:'+ جملة',row:(x={})=>pair(['fr','ar','who'],[area(x.fr,'الجملة بالفرنسي',true),area(x.ar,'الجملة بالعربي'),input(x.who,'المتكلم (اختياري)')])},
    text:{name:'فقرة',add:'+ فقرة',row:(x={})=>pair(['fr','ar'],[area(x.fr,'الفقرة بالفرنسي',true),area(x.ar,'ترجمتها بالعربي')])},
    video:{name:'فيديو'},
    quiz:{name:'اختبار',add:'+ سؤال',row:question}
  };

  /* ---------- كارت القسم ---------- */
  const blocks=el('div',{className:'blocks'});
  const cards=()=>[...blocks.children];
  async function saveOrder(){
    for(const[i,c]of cards().entries())if(c.id_){
      const{error}=await sb.from('lesson_blocks').update({position:i}).eq('id',c.id_);
      if(failed(error))return;
    }
  }
  function block(page,b){
    const type=TYPES[b.type];
    const title=input(b.title,'عنوان القسم');title.className='block-title';
    const rows=el('div');
    const card=el('div',{className:'card block'},el('small',{textContent:'قسم '+type.name}),title,rows);
    card.id_=b.id;card.type_=b.type;card.dirty=!b.id;
    card.oninput=()=>card.dirty=true;
    let url;
    if(b.type==='video'){
      url=input(b.data&&b.data.url,'لينك الفيديو من YouTube أو Google Drive',true);
      rows.append(url);
    }else{
      (b.data&&b.data.length?b.data:[{}]).forEach(x=>rows.append(type.row(x)));
    }
    const read=()=>{
      if(!title.value.trim())throw'اكتب عنوان القسم.';
      if(url){
        if(!YF.embed(url.value))throw'اللينك لازم يكون فيديو من YouTube أو Google Drive.';
        return{url:url.value.trim()};
      }
      const list=[...rows.children].map(r=>r.values()).filter(Boolean);
      if(!list.length)throw'القسم فاضي.';
      return list;
    };
    const save=btn('حفظ القسم',async()=>{
      let data;
      try{data=read()}catch(m){return say(m)}
      save.disabled=true;
      const row={page,type:b.type,title:title.value.trim(),data,position:cards().indexOf(card)};
      const table=sb.from('lesson_blocks');
      const res=card.id_?await table.update(row).eq('id',card.id_):await table.insert(row).select('id').single();
      save.disabled=false;
      if(failed(res.error))return;
      if(!card.id_)card.id_=res.data.id;
      card.dirty=false;
      say('اتحفظ قسم «'+row.title+'».');
    },true);
    const move=step=>async()=>{
      const same=cards().filter(c=>c.type_===b.type),other=same[same.indexOf(card)+step];
      if(!other)return;
      step<0?other.before(card):other.after(card);
      await saveOrder();
    };
    const remove=btn('حذف القسم',async()=>{
      if(!confirm('تحذف القسم ده؟'))return;
      if(card.id_){
        const{error}=await sb.from('lesson_blocks').delete().eq('id',card.id_);
        if(failed(error,'ماتحذفش، جرّب تاني.'))return;
      }
      card.remove();
    });
    const actions=el('div',{className:'block-actions'},save,btn('▲',move(-1)),btn('▼',move(1)),remove);
    if(type.row)actions.prepend(btn(type.add,()=>{rows.append(type.row());card.dirty=true}));
    card.append(actions);
    return card;
  }

  /* ---------- كلمات الدروس الأساسية: تعديل أو إخفاء ---------- */
  function original(page,item){
    const fr=input(item.fr,'بالفرنسي',true),ar=input(item.ar,'بالعربي');
    const row=el('div',{className:'line'+(item.hidden?' off':'')});
    const write=async hidden=>{
      const data={page,orig:item.orig,fr:fr.value.trim(),ar:ar.value.trim(),hidden};
      if(!data.fr||!data.ar)return say('اكتب الفرنسي والعربي.');
      const{error}=await sb.from('lesson_items').upsert(data,{onConflict:'page,orig'});
      if(failed(error))return;
      item.hidden=hidden;
      row.classList.toggle('off',hidden);
      hide.textContent=hidden?'إظهار':'إخفاء';
      say('اتحفظ.');
    };
    const hide=btn(item.hidden?'إظهار':'إخفاء',()=>write(!item.hidden));
    row.append(fr,ar,btn('حفظ',()=>write(!!item.hidden),true),hide);
    return row;
  }

  /* ---------- التنقل: البداية ← الدروس ← الدرس ← القسم ---------- */
  const tile=(icon,name,note,onclick,cls='tile')=>el('button',{type:'button',className:cls,onclick},
    el('span',{className:'ico',textContent:icon}),el('b',{textContent:name}),el('small',{textContent:note}));
  const crumbs=el('nav',{className:'crumbs'}),stage=el('div',{className:'stage-ed'});
  const tools=el('div',{className:'block-actions'}),basicList=el('div'),tabs=el('div',{className:'tabs-ed'}),panel=el('div',{className:'pane'});
  const TABS=[['talk','💬','جمل'],['words','🔤','كلمات'],['text','📝','فقرة'],['video','🎬','فيديو'],['quiz','❓','اختبار'],['audio','🎙️','الصوت']];
  let lessons=[],custom=[],current='',tab='';

  const dirty=()=>cards().some(c=>c.dirty);
  const leave=()=>!dirty()||confirm('فيه قسم ماتحفظش. تسيبه؟');
  function go(...trail){ // مسار الرجوع
    say('');
    crumbs.replaceChildren(...trail.map(([name,fn],i)=>{
      const b=btn(name,()=>{if(leave()){YF.stopRecording?.();fn()}});
      b.disabled=i===trail.length-1;
      return b;
    }));
  }

   async function fetchLessons(){
    const{data,error}=await sb.from('lessons').select('*').order('id');
    if(error)console.error(error);
    custom=data||[];
    lessons=[
      {id:'grammar',name:'القواعد',note:'صفحة القواعد'},
      {id:'phonetics',name:'الصوتيات',note:'صفحة الصوتيات'},
      ...Object.entries(YF.LESSONS).filter(([id])=>!id.startsWith('u-')).map(([id,name])=>({id,name,note:'درس أساسي'})),
      ...custom.map(l=>({id:'u-'+l.id,name:l.title,note:l.published?'منشور':'مسودة'}))
    ];
  }
  function home(){
    blocks.replaceChildren();tools.replaceChildren();
    go(['المحتوى',home]);
    stage.replaceChildren(el('div',{className:'choices-ed'},
      tile('➕','درس جديد','اعمل درس من الصفر',create),
      tile('✏️','تعديل درس','كلمات وجمل وفيديو وصوت',pick)));
  }

  function create(){
    go(['المحتوى',home],['درس جديد',create]);
    stage.replaceChildren(form);
    title.focus();
  }

  async function pick(){
    blocks.replaceChildren();tools.replaceChildren();
    go(['المحتوى',home],['الدروس',pick]);
    await fetchLessons();
    stage.replaceChildren(el('div',{className:'books-ed'},...lessons.map((l,i)=>tile('📘',l.name,l.note,()=>open(l),'book-ed k'+i%4))));
  }

  function show(key){
    YF.stopRecording?.();
    tab=key;say('');
    [...tabs.children].forEach(t=>t.classList.toggle('on',t.dataset.k===key));
    cards().forEach(c=>c.hidden=c.type_!==key);
    if(key==='audio'){panel.replaceChildren(YF.recorder(current));return}
    const add=btn('+ قسم '+TYPES[key].name,()=>{
      const card=block(current,{type:key});
      blocks.append(card);
      card.querySelector('.block-title').focus();
      panel.querySelector('.empty')?.remove();
    },true);
    const extra=[];
    if(key==='words'&&basicList.children.length)extra.push(el('h3',{textContent:'كلمات وجمل الدرس الأساسية'}),basicList);
    else if(!cards().some(c=>c.type_===key))extra.push(el('p',{className:'dash-state empty',textContent:'القسم ده لسه فاضي.'}));
    panel.replaceChildren(add,blocks,...extra);
  }

  // صورة كارت الدرس (بتظهر في صفحة الحساب)
  function coverButton(page){
    const file=el('input',{type:'file',accept:'image/*',hidden:true});
    const shrink=f=>new Promise((res,rej)=>{
      const img=new Image(),url=URL.createObjectURL(f);
      img.onload=()=>{
        let side=Math.min(700,Math.max(img.width,img.height)),out='';
        do{
          const k=side/Math.max(img.width,img.height),c=document.createElement('canvas');
          c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          out=c.toDataURL('image/jpeg',.75);side=Math.round(side*.85);
        }while(out.length>150000);
        URL.revokeObjectURL(url);res(out);
      };
      img.onerror=rej;img.src=url;
    });
    file.onchange=async()=>{
      if(!file.files[0])return;
      say('جاري رفع الصورة...');
      try{
        const{error}=await sb.from('lesson_covers').upsert({page,image:await shrink(file.files[0])});
        if(error)throw error;
        say('صورة الدرس اتحفظت.');
      }catch(e){console.error(e);say('الصورة ماتحفظتش. اتأكد إنك شغّلت covers.sql.')}
      file.value='';
    };
    const button=btn('صورة الدرس',()=>file.click(),true);
    button.append(file);
    file.onclick=e=>e.stopPropagation();
    return button;
  }

  function drawTools(){
    const l=custom.find(x=>'u-'+x.id===current);
    tools.replaceChildren(el('a',{className:'btn',href:YF.href(current),textContent:'معاينة الدرس'}));
    tools.append(coverButton(current));
    if(!l)return;
    tools.append(btn(l.published?'إخفاء عن الطلاب':'نشر للطلاب',async()=>{
      if(!l.published&&!cards().some(c=>c.id_))return say('احفظ قسم واحد على الأقل قبل النشر.');
      const{error}=await sb.from('lessons').update({published:!l.published}).eq('id',l.id);
      if(failed(error))return;
      l.published=!l.published;
      drawTools();
      say(l.published?'الدرس اتنشر.':'الدرس بقى مسودة.');
    },true),btn('حذف الدرس',async()=>{
      if(!confirm('تحذف الدرس وكل أقسامه؟'))return;
      for(const table of['lesson_blocks','lesson_items']){
        const{error}=await sb.from(table).delete().eq('page',current);
        if(failed(error,'ماتحذفش، جرّب تاني.'))return;
      }
      const{error}=await sb.from('lessons').delete().eq('id',l.id);
      if(failed(error,'ماتحذفش، جرّب تاني.'))return;
      pick();
    }));
  }

  async function open(lesson){
    const page=current=lesson.id;
    blocks.replaceChildren();tools.replaceChildren();panel.replaceChildren();
    go(['المحتوى',home],['الدروس',pick],[lesson.name,()=>open(lesson)]);
    stage.replaceChildren(tools,tabs,panel);
    const[html,items,saved]=await Promise.all([
      page.startsWith('u-')?'':fetch(page+'.html').then(r=>r.text()),
      sb.from('lesson_items').select('*').eq('page',page),
      sb.from('lesson_blocks').select('*').eq('page',page).order('position').order('id')
    ]);
    if(page!==current)return;
    if(failed(items.error||saved.error,'شغّل content.sql الأول.'))return;
    blocks.replaceChildren(...saved.data.map(b=>block(page,b)));
    basicList.replaceChildren(...[...new DOMParser().parseFromString(html,'text/html').querySelectorAll('.ph')].map(r=>{
      const orig=r.querySelector('b').textContent;
      return original(page,items.data.find(x=>x.orig===orig)||{orig,fr:orig,ar:r.querySelector('span').textContent});
    }));
    drawTools();
    show('words');
  }

  TABS.forEach(([key,icon,name])=>{
    const t=tile(icon,name,'',()=>show(key));
    t.dataset.k=key;
    tabs.append(t);
  });

  /* ---------- درس جديد ---------- */
  const title=input('','اسم الدرس بالفرنسي',true),titleAr=input('','اسم الدرس بالعربي');
  title.maxLength=titleAr.maxLength=60;title.required=titleAr.required=true;
  const grade=el('select',{},el('option',{value:'1',textContent:'أولى ثانوي'}),el('option',{value:'2',textContent:'تانية ثانوي'}));
  const form=el('form',{className:'card lesson-form'},title,titleAr,grade,el('button',{type:'submit',className:'btn red',textContent:'إنشاء الدرس'}));
  form.onsubmit=async e=>{
    e.preventDefault();
    const data={title:title.value.trim(),title_ar:titleAr.value.trim(),grade:+grade.value};
    if(!data.title||!data.title_ar)return;
    const{data:made,error}=await sb.from('lessons').insert(data).select('id').single();
    if(failed(error))return;
    form.reset();
    await fetchLessons();
    await open(lessons.find(l=>l.id==='u-'+made.id));
    say('الدرس اتعمل. ضيف أول قسم.');
  };

  dash.append(el('h2',{textContent:'المحتوى التعليمي'}),crumbs,stage,state);
  home();
})();
