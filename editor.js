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
    talk:{name:'محادثة',add:'+ جملة',row:(x={})=>pair(['fr','ar','who'],[area(x.fr,'الجملة بالفرنسي',true),area(x.ar,'الجملة بالعربي'),input(x.who,'المتكلم (اختياري)')])},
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
    card.id_=b.id;card.dirty=!b.id;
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
      const other=cards()[cards().indexOf(card)+step];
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

  /* ---------- اختيار الدرس ---------- */
  const select=el('select',{className:'pick'});
  const tools=el('div',{className:'block-actions'}),adder=el('div',{className:'block-actions'});
  const basic=el('details',{className:'card'}),basicList=el('div');
  basic.append(el('summary',{textContent:'تعديل كلمات الدرس الأساسية'}),basicList);
  let custom=[],current='';

  async function fill(chosen){
    const{data,error}=await sb.from('lessons').select('*').order('id');
    if(error)console.error(error);
    custom=data||[];
    select.replaceChildren(
      ...Object.entries(YF.LESSONS).filter(([id])=>!id.startsWith('u-')).map(([id,name])=>el('option',{value:id,textContent:name})),
      ...custom.map(l=>el('option',{value:'u-'+l.id,textContent:l.title+(l.published?'':' (مسودة)')}))
    );
    if(chosen)select.value=chosen;
  }

  function drawTools(){
    const l=custom.find(x=>'u-'+x.id===current);
    tools.replaceChildren(el('a',{className:'btn',href:YF.href(current),textContent:'معاينة الدرس'}));
    if(!l)return;
    tools.append(btn(l.published?'إخفاء عن الطلاب':'نشر للطلاب',async()=>{
      if(!l.published&&!cards().some(c=>c.id_))return say('احفظ قسم واحد على الأقل قبل النشر.');
      const{error}=await sb.from('lessons').update({published:!l.published}).eq('id',l.id);
      if(failed(error))return;
      l.published=!l.published;
      select.selectedOptions[0].textContent=l.title+(l.published?'':' (مسودة)');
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
      await fill();load();
    }));
  }

  async function load(){
    const page=current=select.value;
    say('');blocks.replaceChildren();tools.replaceChildren();
    const isCustom=page.startsWith('u-');
    basic.hidden=isCustom;basic.open=false;
    const[html,items,saved]=await Promise.all([
      isCustom?'':fetch(page+'.html').then(r=>r.text()),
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
  }
  select.onchange=()=>{
    if(cards().some(c=>c.dirty)&&!confirm('فيه قسم ماتحفظش. تسيبه؟')){select.value=current;return}
    load();
  };

  Object.entries(TYPES).forEach(([type,t])=>adder.append(btn('+ '+t.name,()=>{
    const card=block(current,{type});
    blocks.append(card);
    card.scrollIntoView({behavior:'smooth',block:'center'});
    card.querySelector('.block-title').focus({preventScroll:true});
  },true)));

  /* ---------- درس جديد ---------- */
  const title=input('','اسم الدرس بالفرنسي',true),titleAr=input('','اسم الدرس بالعربي');
  title.maxLength=titleAr.maxLength=60;title.required=titleAr.required=true;
  const grade=el('select',{},el('option',{value:'1',textContent:'أولى ثانوي'}),el('option',{value:'2',textContent:'تانية ثانوي'}));
  const form=el('form',{className:'card lesson-form',hidden:true},title,titleAr,grade,el('button',{type:'submit',className:'btn red',textContent:'إنشاء الدرس'}));
  form.onsubmit=async e=>{
    e.preventDefault();
    const data={title:title.value.trim(),title_ar:titleAr.value.trim(),grade:+grade.value};
    if(!data.title||!data.title_ar)return;
    const{data:made,error}=await sb.from('lessons').insert(data).select('id').single();
    if(failed(error))return;
    form.reset();form.hidden=true;
    await fill('u-'+made.id);
    await load();
    say('الدرس اتعمل. ضيف أول قسم.');
  };

  dash.append(
    el('h2',{textContent:'المحتوى التعليمي'}),
    btn('+ درس جديد',()=>{form.hidden=!form.hidden;if(!form.hidden)title.focus()},true),form,
    el('h3',{textContent:'1. اختار الدرس'}),select,tools,
    el('h3',{textContent:'2. أقسام الدرس'}),blocks,
    el('h3',{textContent:'3. ضيف قسم جديد'}),adder,state,basic
  );
  await fill();
  load();
})();
