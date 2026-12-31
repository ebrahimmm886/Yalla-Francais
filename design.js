// تصميم الموقع: تطبيق اختيارات المدرس على كل الصفحات، وخانة تعديلها في لوحة التحكم
(()=>{
  const CACHE='yf_design';
  const FONTS=['Readex Pro','Cairo','Alexandria','Tajawal','Almarai','Baloo Bhaijaan 2'];
  const BOX='.card,.panel,header .nav',BTN='.btn,.tab,.auth-btn';
  // كل خانة: [الاسم، النوع، الاختيارات أو الحدود، الـ CSS]
  const FIELDS={
    font:['نوع الخط','list',FONTS.map(f=>[f,f]),v=>`body,body *:not([class*="fa-"]):not(.hello):not(.merci b){font-family:'${v}',sans-serif!important}`],
    size:['حجم الخط','range',[90,115,100],v=>`html{font-size:${v}%!important}`],
    accent:['لون الأزرار','color','#5b4cf5',v=>`.btn.red,.auth-btn,.back-fab{background:${v}!important}`],
    title:['لون العناوين','color','#8f86ff',v=>`h2.title,.card h3{color:${v}!important}`],
    border:['لون الإطارات','color','#8f86ff',v=>`${BOX},${BTN}{border-color:${v}!important}`],
    width:['سُمك الإطار','range',[0,4,1],v=>`${BOX}{border-width:${v}px!important;border-style:solid!important}`],
    radius:['تدوير الكروت','range',[0,40,28],v=>`${BOX}{border-radius:${v}px!important}`],
    round:['تدوير الأزرار','range',[0,40,28],v=>`${BTN},input,select,textarea{border-radius:${v}px!important}`],
    fill:['خلفية الكروت','list',[['solid','سادة'],['clear','شفافة'],['glass','زجاج']],v=>`${BOX}{background:${{solid:'var(--sheet)',clear:'transparent',glass:'color-mix(in srgb,var(--sheet) 45%,transparent)'}[v]}!important}`+(v==='glass'?`@media(min-width:761px){${BOX}{backdrop-filter:blur(14px)}}`:'')],
    shadow:['الظل','range',[0,40,0],v=>`.card,.panel{box-shadow:0 ${v/3}px ${v}px rgba(0,0,0,.35)!important}`],
    gap:['المسافة بين الكروت','range',[6,40,16],v=>`.grid,.bento,.books{gap:${v}px!important}.teacher-block{margin-top:${v}px!important}`],
    page:['لون خلفية الموقع','color','#05050c',v=>`html:root body{background:${v}!important}`],
    ink:['لون الكلام','color','#eeeeff',v=>`html:root body,html:root .card p{color:${v}!important}`],
    bar:['لون الشريط العلوي والسفلي','color','#141433',v=>`html:root header .nav,html:root footer{background:${v}!important}`],
    pad:['المسافة جوه الكارت','range',[10,34,18],v=>`.card:not(.book),.panel{padding:${v}px!important}`],
    hover:['تأثير الماوس','list',[['grow','يكبر'],['glow','ينوّر'],['none','من غير']],v=>{
      const css={grow:'scale:1.04',glow:'box-shadow:0 0 20px #8f86ff!important',none:'scale:1!important'}[v];
      return`@media(hover:hover){a.card:hover,.btn:hover{${css}}}`;
    }]
  };
  // أقسام الرئيسية اللي ترتيبها بيتغير (العنوان الكبير ثابت فوق)
  const SECTIONS={
    stats:['لوحة التقدم',['.stage']],
    marquee:['شريط الكلمات',['.marquee']],
    reviews:['آراء الطلاب',['#reviews']],
    lessons:['دروس جديدة',['.title:has(+.path)','.path']],
    features:['المنصة',['.title:has(+.bento)','.bento']]
  };
  const orderOf=v=>{
    const list=String(v||'').split(',').filter((k,i,all)=>SECTIONS[k]&&all.indexOf(k)===i);
    return[...list,...Object.keys(SECTIONS).filter(k=>!list.includes(k))];
  };
  const orderCss=v=>{
    const home='body>.container:has(>.hero2)';
    return`${home}{display:flex;flex-direction:column}`+orderOf(v).map((k,i)=>SECTIONS[k][1].map(q=>`${home}>${q}{order:${i+1}}`).join('')).join('');
  };
  // مانقبلش غير القيم اللي من الاختيارات
  const valid=(k,v)=>{
    const[,type,o]=FIELDS[k];
    if(type==='list')return o.some(x=>x[0]===v);
    if(type==='color')return/^#[0-9a-f]{6}$/i.test(v);
    return v!==''&&+v>=o[0]&&+v<=o[1];
  };
  const sheet=document.createElement('style');
  window.applyDesign=data=>{
    if(data.font&&valid('font',data.font)&&!document.getElementById('font-'+FONTS.indexOf(data.font))){
      document.head.append(Object.assign(document.createElement('link'),{id:'font-'+FONTS.indexOf(data.font),rel:'stylesheet',
        href:'https://fonts.googleapis.com/css2?family='+data.font.replace(/ /g,'+')+':wght@400;700&display=swap'}));
    }
    sheet.textContent=Object.keys(FIELDS).filter(k=>k in data&&valid(k,data[k])).map(k=>FIELDS[k][3](data[k])).join('\n')+(data.order?orderCss(data.order):'');
    document.head.append(sheet);
  };
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(CACHE))||{}}catch(e){}
  applyDesign(saved);
  const remember=()=>{try{localStorage.setItem(CACHE,JSON.stringify(saved))}catch(e){}};

  /* ---------- شكل مربع واحد بعينه ---------- */
  const BOXES='yf_boxes',hex=v=>/^#[0-9a-f]{6}$/i.test(v),num=(v,max)=>v!==undefined&&v!==''&&+v>=0&&+v<=max;
  const boxSheet=document.createElement('style'),boxes={};
  const has=(v,min,max)=>v!==undefined&&v!==''&&+v>=min&&+v<=max;
  const FONT=['Readex Pro','Cairo','Alexandria','Tajawal','Almarai','Baloo Bhaijaan 2'];
  const loadFont=f=>{
    const id='font-'+FONT.indexOf(f);
    if(!document.getElementById(id))document.head.append(Object.assign(document.createElement('link'),{id,rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+':wght@400;700&display=swap'}));
  };
  const boxCss=(selector,s)=>{
    if(!/^[\w\s>:()\-.\[\]="#?]+$/.test(selector))return'';
    const css=[],text=[],at=`html:root ${selector}`;
    // الكلام: بيتطبق على العنصر وكل اللي جواه
    if(hex(s.color))text.push(`color:${s.color}`,`-webkit-text-fill-color:${s.color}`);
    if(has(s.size,10,90))text.push(`font-size:${s.size}px`);
    if(FONT.includes(s.font)){loadFont(s.font);text.push(`font-family:'${s.font}',sans-serif`)}
    if(['400','700','800'].includes(s.weight))text.push(`font-weight:${s.weight}`);
    if(['right','center','left'].includes(s.align))text.push(`text-align:${s.align}`);
    if(has(s.line,10,30))text.push(`line-height:${s.line/10}`);
    if(s.italic==='italic')text.push('font-style:italic');
    if(s.underline==='underline')text.push('text-decoration:underline');
    // المربع
    if(hex(s.bg))css.push(`background:color-mix(in srgb,${s.bg} ${has(s.solid,0,100)?s.solid:100}%,transparent)`);
    if(hex(s.bc))css.push(`border-color:${s.bc}`);
    if(has(s.bw,0,10))css.push(`border-width:${s.bw}px`,`border-style:${['dashed','dotted','double'].includes(s.bs)?s.bs:'solid'}`);
    else if(['dashed','dotted','double'].includes(s.bs))css.push(`border-style:${s.bs}`);
    if(has(s.r,0,60))css.push(`border-radius:${s.r}px`);
    if(has(s.sh,0,100))css.push(`box-shadow:0 ${s.sh/3}px ${s.sh}px ${hex(s.shc)?s.shc:'rgba(0,0,0,.45)'}`);
    if(has(s.blur,0,20))css.push(`backdrop-filter:blur(${s.blur}px)`,`-webkit-backdrop-filter:blur(${s.blur}px)`);
    if(has(s.op,10,100))css.push(`opacity:${s.op/100}`);
    // المكان والمقاس
    if(has(s.pad,0,60))css.push(`padding:${s.pad}px`);
    if(has(s.space,0,100))css.push(`margin-block:${s.space}px`);
    if(has(s.w,30,100))css.push(`width:${s.w}%`,'margin-inline:auto');
    if(has(s.rot,-30,30))css.push(`rotate:${s.rot}deg`);
    if(has(s.zoom,50,150))css.push(`scale:${s.zoom/100}`);
    if(['float','pulse','glow'].includes(s.anim))css.push(`animation:yf-${s.anim} 3s ease-in-out infinite`);
    const rule=(q,list)=>list.length?`${q}{${list.map(c=>c+'!important').join(';')}}`:'';
    let out=rule(at,[...css,...text])+rule(`${at} *`,text);
    // المكان: اللابتوب (x,y) والموبايل (mx,my) كل واحد لوحده
    for(const[q,x,y]of[['min-width:761px',s.x,s.y],['max-width:760px',s.mx,s.my]])
      if(has(x,-600,600)||has(y,-600,600))out+=`@media(${q}){${rule(at,[`translate:${+x||0}px ${+y||0}px`])}}`;
    if(['grow','lift','shine'].includes(s.hover))out+=`@media(hover:hover){${rule(at+':hover',[{grow:'scale:1.08',lift:'translate:0 -8px',shine:'box-shadow:0 0 24px #8f86ff'}[s.hover]])}}`;
    // المخفي بيبان باهت في وضع التعديل عشان تقدر ترجّعه
    if(s.hide==='hide')out+=`html:root:not(.yf-editing) ${selector}{display:none!important}html.yf-editing ${selector}{opacity:.3!important}`;
    return out;
  };
  // boxes: المفتاح «الصفحة|المحدد»
  window.setBox=(page,selector,style)=>{
    style?boxes[page+'|'+selector]=style:delete boxes[page+'|'+selector];
    drawBoxes();
    try{localStorage.setItem(BOXES,JSON.stringify(boxes))}catch(e){}
  };
  window.getBox=(page,selector)=>boxes[page+'|'+selector]||{};
  const here=()=>(window.YF&&YF.current)||'index';
  const group=k=>/^\*\|[.#]?[\w-]+$/.test(k); // تعديل المجموعة يتكتب الأول، عشان تعديل الواحد يغلبه
  function drawBoxes(){
    boxSheet.textContent=Object.entries(boxes).sort(([a],[b])=>group(b)-group(a)).map(([k,s])=>{
      const i=k.indexOf('|'),page=k.slice(0,i);
      return page==='*'||page===here()?boxCss(k.slice(i+1),s):'';
    }).join('\n');
    document.head.append(boxSheet);
  }
  try{Object.assign(boxes,JSON.parse(localStorage.getItem(BOXES)))}catch(e){}
  drawBoxes();

  if(!window.YF)return;
  YF.ready.then(async()=>{
    const sb=YF.client;
    if(!sb)return;
    const{data,error}=await sb.from('site_design').select('data').maybeSingle();
    if(error)console.error(error);
    else{saved=(data&&data.data)||{};remember();if(!window.previewing)applyDesign(saved)}
    const stored=await sb.from('site_boxes').select('page,selector,style');
    if(stored.error)console.error(stored.error);
    else{
      Object.keys(boxes).forEach(k=>delete boxes[k]);
      stored.data.forEach(r=>boxes[r.page+'|'+r.selector]=r.style);
      drawBoxes();
      try{localStorage.setItem(BOXES,JSON.stringify(boxes))}catch(e){}
    }
    const dash=document.getElementById('dash');
    if(dash&&YF.user&&(await sb.rpc('is_teacher')).data)panel(sb,dash);
  });

  function panel(sb,dash){
    const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
    const btn=(text,onclick,red)=>el('button',{type:'button',className:'btn'+(red?' red':''),textContent:text,onclick});
    let draft={...saved};
    const grid=el('div',{className:'design-grid'}),state=el('p',{className:'dash-state'});state.setAttribute('role','status');
    const frame=el('iframe',{className:'design-frame',title:'معاينة الموقع'});
    const sections=el('div',{className:'design-order'});
    const drawOrder=()=>{
      const list=orderOf(draft.order);
      sections.replaceChildren(el('h3',{textContent:'ترتيب أقسام الرئيسية'}),...list.map((k,i)=>{
        const move=(text,step)=>{
          const b=btn(text,()=>{
            [list[i],list[i+step]]=[list[i+step],list[i]];
            draft.order=list.join(',');state.textContent='لسه ماتحفظش.';drawOrder();show();
          });
          b.disabled=!list[i+step];b.setAttribute('aria-label',(step<0?'طلّع ':'نزّل ')+SECTIONS[k][0]);
          return b;
        };
        return el('div',{},el('span',{textContent:SECTIONS[k][0]}),move('▲',-1),move('▼',1));
      }));
    };
    const show=()=>{
      window.previewing=true;
      frame.contentWindow&&frame.contentWindow.applyDesign&&frame.contentWindow.applyDesign(draft);
    };
    // المعاينة بتتعمل على الرئيسية بعد ما تحمّل التصميم المحفوظ
    frame.onload=()=>{show();setTimeout(show,1500)};
    const draw=()=>grid.replaceChildren(...Object.entries(FIELDS).map(([k,[name,type,o]])=>{
      let input;
      if(type==='list')input=el('select',{},el('option',{value:'',textContent:'الأصلي'}),...o.map(([value,textContent])=>el('option',{value,textContent})));
      else input=el('input',type==='color'?{type}:{type,min:o[0],max:o[1]});
      input.value=draft[k]??(type==='list'?'':type==='color'?o:o[2]);
      input.oninput=()=>{input.value===''?delete draft[k]:draft[k]=input.value;state.textContent='لسه ماتحفظش.';show()};
      return el('label',{},el('span',{textContent:name}),input);
    }));
    const redraw=()=>{draw();drawOrder()};
    const write=async(data,done)=>{
      const{error}=await sb.from('site_design').upsert({id:1,data});
      if(error){console.error(error);state.textContent='ماتحفظش. اتأكد إنك شغّلت design.sql.';return}
      saved={...data};draft={...data};remember();applyDesign(saved);redraw();
      state.textContent=done;
    };
    const size=(w,h)=>{frame.style.width=w;frame.style.height=h};
    const box=el('details',{className:'card'},el('summary',{textContent:'تصميم الموقع'}),grid,sections,
      el('div',{className:'block-actions'},
        btn('حفظ للكل',()=>write(draft,'اتحفظ. التصميم اتغير لكل الطلاب.'),true),
        btn('رجّع التصميم الأصلي',async()=>{
          if(!confirm('ترجّع تصميم الموقع الأصلي؟'))return;
          await write({},'رجع التصميم الأصلي.');frame.contentWindow.location.reload();
        }),
        btn('معاينة موبايل',()=>size('360px','640px')),btn('معاينة لابتوب',()=>size('100%','560px'))),
      state,frame);
    box.ontoggle=()=>{if(box.open&&!frame.src){redraw();size('360px','640px');frame.src='index.html'}};
    dash.append(el('div',{className:'card easy-edit'},el('h3',{textContent:'عدّل من على الصفحة نفسها'}),
      el('p',{textContent:'دوس على أي كلام أو مربع في الموقع وغيّر شكله.'}),el('a',{className:'btn red',href:'index.html#edit',textContent:'✎ ابدأ التعديل'})),box,btn('رجّع كل الموقع للأصلي',async()=>{
      if(!confirm('هيتمسح كل تعديلات التصميم والنصوص والمربعات. متأكد؟'))return;
      for(const t of['site_boxes','site_texts']){
        const{error}=await sb.from(t).delete().neq('page','');
        if(error){console.error(error);state.textContent='ماتمسحش، جرّب تاني.';return}
      }
      await write({},'');
      ['yf_boxes','yf_texts'].forEach(k=>localStorage.removeItem(k));location.reload();
    }));
  }
})();
