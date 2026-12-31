// نصوص الموقع: تطبيق تعديلات المدرسين، ووضع التعديل من على الصفحة نفسها
(()=>{
  if(!window.YF||document.getElementById('dash'))return; // لوحة التحكم ليها أدواتها
  const CACHE='yf_texts',page=YF.current||'index';
  // محتوى بيتعدل من لوحة التحكم أو بيخص الطالب نفسه
  const SKIP='script,style,textarea,#theme,[data-noicon],.ph,.bubble,.teacher-block,.fc,#reviews,.auth-btn,#name,.fields,.toast,dialog,.text-edit';
  const WHOLE='.ask'; // جملة متقسمة كلمة كلمة: بتتعدل مرة واحدة
  let map={};
  try{map=JSON.parse(localStorage.getItem(CACHE))||{}}catch(e){}

  const scope=e=>e.closest('header,footer')?'*':page;
  const key=(e,orig)=>scope(e)+'|'+orig;
  const seen=new WeakMap(); // النص الأصلي واللي ظاهر دلوقتي لكل عنصر
  function item(target,el){
    const read=target.nodeType===3?()=>target.nodeValue:
      el.matches(WHOLE)?()=>target.textContent:()=>target.placeholder;
    let s=seen.get(target);
    if(!s||read()!==s.shown)seen.set(target,s={shown:read(),orig:read().trim()});
    return{
      el,orig:s.orig,current:read().trim(),
      set(value){
        const next=target.nodeType===3?s.shown.replace(s.shown.trim(),()=>value):value;
        if(read().trim()===next.trim())return;
        s.shown=next;
        if(target.nodeType===3)target.nodeValue=next;
        else if(el.matches(WHOLE))target.replaceChildren(...value.split(' ').flatMap((w,i)=>{
          const span=document.createElement('span');span.textContent=w;span.style.animationDelay=i*.12+'s';
          return i?[' ',span]:[span];
        }));
        else target.placeholder=next;
        s.shown=read();
      }
    };
  }
  // كل النصوص اللي تتعدل جوه عنصر
  function items(root){
    const found=[];
    if(root.nodeType===3){
      const e=root.parentElement;
      if(e&&!e.closest(SKIP)&&!e.closest(WHOLE)&&root.nodeValue.trim())found.push(item(root,e));
      return found;
    }
    if(root.nodeType!==1||root.closest(SKIP))return found;
    const whole=root.closest(WHOLE);
    if(whole)return[item(whole,whole)];
    if(root.placeholder)found.push(item(root,root));
    root.childNodes.forEach(n=>found.push(...items(n)));
    return found;
  }
  const apply=root=>items(root).forEach(t=>{const v=map[key(t.el,t.orig)];if(v!==undefined)t.set(v)});
  apply(document.body);
  new MutationObserver(list=>list.forEach(m=>m.type==='characterData'?apply(m.target):m.addedNodes.forEach(apply)))
    .observe(document.body,{childList:true,subtree:true,characterData:true});

  YF.ready.then(async()=>{
    const sb=YF.client;
    if(!sb)return;
    const{data,error}=await sb.from('site_texts').select('page,orig,value').in('page',['*',page]);
    if(error)console.error(error);
    else{
      // لو المدرس رجّع نص للأصلي، نرجّعه هنا كمان
      const old=map;map=Object.fromEntries(data.map(r=>[r.page+'|'+r.orig,r.value]));
      items(document.body).forEach(t=>{const k=key(t.el,t.orig);if(k in old&&!(k in map))t.set(t.orig)});
      apply(document.body);
      try{localStorage.setItem(CACHE,JSON.stringify({...old,...map}))}catch(e){}
    }
    if(YF.user&&(await sb.rpc('is_teacher')).data)editor(sb);
  });

  function editor(sb){
    if(window!==top)return; // المعاينة جوه لوحة التحكم للفرجة بس
    const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
    const toggle=el('button',{type:'button',className:'btn red text-edit text-toggle',textContent:'✎ تعديل الصفحة'});
    const box=el('dialog',{className:'text-box text-edit'});
    document.body.append(toggle,box);
    // وضع التعديل بيفضل شغال وإنت بتتنقل، لحد ما تدوس "خلصت"
    let on=false;
    const setMode=value=>{
      on=value;
      document.documentElement.classList.toggle('yf-editing',value);
      try{on?sessionStorage.setItem('yf_edit','1'):sessionStorage.removeItem('yf_edit')}catch(e){}
      document.body.classList.toggle('text-editing',on);
      toggle.textContent=on?'✔ خلصت التعديل':'✎ تعديل الصفحة';
    };
    toggle.onclick=()=>setMode(!on);
    try{if(location.hash==='#edit'||sessionStorage.getItem('yf_edit'))setMode(true)}catch(e){}

    /* ---------- تحديد المربع ---------- */
    const phone=matchMedia('(max-width:760px)');
    const keys=()=>phone.matches?['mx','my']:['x','y'];

    /* ---------- التراجع ---------- */
    const history=[];
    const undoBtn=el('button',{type:'button',className:'btn text-edit text-undo',textContent:'↩ تراجع',hidden:true});
    document.body.append(undoBtn);
    async function writeBox(area,selector,style){
      const row={page:area,selector};
      const{error}=style&&Object.keys(style).length?await sb.from('site_boxes').upsert({...row,style}):await sb.from('site_boxes').delete().match(row);
      if(error)console.error(error);
      else window.setBox(area,selector,style&&Object.keys(style).length?style:null);
      return!error;
    }
    const remember=(area,selector,before)=>{history.push({area,selector,before:{...before}});undoBtn.hidden=false};
    undoBtn.onclick=async()=>{
      const last=history.at(-1);
      if(last&&await writeBox(last.area,last.selector,last.before))history.pop();
      undoBtn.hidden=!history.length;
    };

    const BOXES='.card,.panel,.btn,.tab,.nav,.word,.float,#postcard,.ph,.pass,.merci';
    function selectorOf(e){
      if(e.matches('.nav'))return'header .nav';
      const link=e.getAttribute('href');
      if(link&&/^[\w.#?=-]+$/.test(link))return`a.${e.classList[0]}[href="${link}"]`;
      const path=[];
      for(;e&&e!==document.body;e=e.parentElement){
        const same=[...e.parentElement.children].filter(x=>x.tagName===e.tagName);
        path.unshift(e.tagName.toLowerCase()+':nth-of-type('+(same.indexOf(e)+1)+')');
      }
      return'body>'+path.join('>');
    }
    // خانات شكل المربع: [الاسم، النوع، أقصى قيمة]
    // [الاسم، النوع، أدنى أو الاختيارات، أقصى، الوحدة]
    const yes=(v,name)=>['list',[['',name?'لأ':''],[v,name||'أيوه']]];
    const GROUPS={
      'الكلام':{color:['لون الكلام','color'],size:['حجم الخط','range',10,90,'px'],font:['نوع الخط','list',[['','الأصلي'],...['Readex Pro','Cairo','Alexandria','Tajawal','Almarai','Baloo Bhaijaan 2'].map(f=>[f,f])]],
        weight:['سُمك الخط','list',[['','الأصلي'],['400','عادي'],['700','تقيل'],['800','تقيل جدًا']]],align:['مكان الكلام','list',[['','الأصلي'],['right','يمين'],['center','في النص'],['left','شمال']]],
        line:['المسافة بين السطور','range',10,30,''],italic:['خط مايل',...yes('italic','أيوه')],underline:['خط تحت الكلام',...yes('underline','أيوه')]},
      'الشكل':{bg:['لون الخلفية','color'],solid:['وضوح الخلفية','range',0,100,'%'],bc:['لون الإطار','color'],bw:['سُمك الإطار','range',0,10,'px'],
        bs:['نوع الإطار','list',[['','الأصلي'],['dashed','متقطع'],['dotted','منقط'],['double','مزدوج']]],r:['تدوير الحواف','range',0,60,'px'],
        sh:['الظل','range',0,100,'px'],shc:['لون الظل','color'],blur:['التغبيش (blur)','range',0,20,'px'],op:['الشفافية كلها','range',10,100,'%']},
      'المكان والمقاس':{[keys()[0]]:['يمين وشمال','range',-600,600,'px'],[keys()[1]]:['فوق وتحت','range',-600,600,'px'],w:['العرض','range',30,100,'%'],zoom:['التكبير','range',50,150,'%'],
        rot:['الميل','range',-30,30,'°'],pad:['المسافة من جوه','range',0,60,'px'],space:['المسافة فوق وتحت','range',0,100,'px'],hide:['إخفاء العنصر',...yes('hide','أيوه')]},
      'التأثيرات':{hover:['لما الماوس يقرّب','list',[['','الأصلي'],['grow','يكبر'],['lift','يترفع'],['shine','ينوّر']]],
        anim:['حركة مستمرة','list',[['','من غير'],['float','يطفو'],['pulse','ينبض'],['glow','يتوهج']]]}
    };

    function open(found,target){
      const state=el('p',{className:'hint'});state.setAttribute('role','status');
      const fields=found.map(t=>el('textarea',{value:t.current,dir:'auto',rows:Math.min(4,1+Math.floor(t.current.length/35)),maxLength:2000}));
      const parts=[el('h3',{textContent:'تعديل'}),...fields];

      let look=null,reset=()=>{},selector='',area='',before={},changed=false;
      if(target&&window.setBox){
        const{el:clicked,around}=target;
        let node=clicked,all=false;
        const inputs=[]; // دوال بتحدّث الخانات لما الاختيار يتغير
        const KINDS=['.ph','.tab','.btn','.panel','.word','.float','.card'];
        const kindOf=e=>KINDS.find(k=>e.matches(k))||(e.matches('h1,h2,h3,p,a,button')?e.tagName.toLowerCase():'');
        const pick=()=>{
          if(changed)window.setBox(area,selector,Object.keys(before).length?before:null);
          area=all?'*':scope(node);selector=all?kindOf(node):selectorOf(node);
          before=window.getBox(area,selector);look={...before};changed=false;
          inputs.forEach(f=>f());
        };
        pick();
        const radios=el('div',{className:'look-scope'});
        const option=(text,n,every,checked)=>radios.append(el('label',{},el('input',{type:'radio',name:'scope',checked,onchange:()=>{node=n;all=every;pick()}}),text));
        option('العنصر ده بس',clicked,false,true);
        if(around&&around!==clicked)option('المربع اللي حواليه',around,false);
        const main=around||clicked;
        if(kindOf(main))option('كل اللي زيه في الموقع',main,true);
        const now=getComputedStyle(clicked);
        const px=v=>Math.round(parseFloat(v)||0);
        const start={size:px(now.fontSize),line:15,solid:100,bw:px(now.borderTopWidth),r:Math.min(60,px(now.borderTopLeftRadius)),sh:0,blur:0,op:100,x:0,y:0,mx:0,my:0,w:100,zoom:100,rot:0,pad:px(now.paddingTop),space:px(now.marginTop)};
        const control=([k,[name,type,min,max,unit]])=>{
          const input=type==='list'?el('select',{},...min.map(([value,textContent])=>el('option',{value,textContent:textContent||'لأ'})))
            :el('input',type==='color'?{type}:{type,min,max});
          const value=el('output',{dir:'ltr'});
          const print=()=>value.textContent=type==='list'?'':unit?input.value+unit:input.value;
          inputs.push(()=>{input.value=look[k]??(type==='list'?'':type==='color'?'#5b4cf5':start[k]);print()});
          inputs.at(-1)();
          input.oninput=()=>{
            input.value===''?delete look[k]:look[k]=input.value;print();
            if(k==='solid'&&!look.bg)look.bg='#1a1a38';
            changed=true;window.setBox(area,selector,look);
          };
          return el('label',{},el('span',{},name+' ',value),input);
        };
        parts.push(radios,...Object.entries(GROUPS).map(([title,set])=>
          el('details',{},el('summary',{textContent:title}),el('div',{className:'look-grid'},...Object.entries(set).map(control)))));
        reset=()=>{look={};changed=true;window.setBox(area,selector,null);inputs.forEach(f=>f())};
      }

      let saved=false;
      const save=async original=>{
        if(original)reset();
        for(const[i,t]of found.entries()){
          const value=original?t.orig:fields[i].value.trim();
          if(!value){state.textContent='النص ماينفعش يبقى فاضي.';return}
          if(value===t.current)continue;
          const row={page:scope(t.el),orig:t.orig};
          const{error}=value===t.orig?await sb.from('site_texts').delete().match(row):await sb.from('site_texts').upsert({...row,value});
          if(error){console.error(error);state.textContent='ماتحفظش. اتأكد إنك شغّلت texts.sql.';return}
          if(value===t.orig)delete map[key(t.el,t.orig)];else map[key(t.el,t.orig)]=value;
          t.set(value);
        }
        if(changed){
          if(!await writeBox(area,selector,look)){state.textContent='ماتحفظش. اتأكد إنك شغّلت boxes.sql.';return}
          remember(area,selector,before);
        }
        try{localStorage.setItem(CACHE,JSON.stringify(map))}catch(e){}
        saved=true;box.close();
      };
      // لو اتقفل من غير حفظ، المربع يرجع زي ما كان
      box.onclose=()=>{if(changed&&!saved)window.setBox(area,selector,Object.keys(before).length?before:null)};
      const btn=(text,onclick,red)=>el('button',{type:'button',className:'btn'+(red?' red':''),textContent:text,onclick});
      box.replaceChildren(...parts,state,
        el('div',{className:'text-actions'},btn('حفظ',()=>save(false),true),btn('رجّع الأصلي',()=>save(true)),btn('إلغاء',()=>box.close())));
      box.showModal();
    }

    /* ---------- السحب: ضغطة طويلة وبعدين حرّك ---------- */
    let press=null,dragged=false;
    const tip=el('output',{className:'text-edit drag-tip',hidden:true,dir:'ltr'});
    document.body.append(tip);
    const cancel=()=>{if(press){clearTimeout(press.timer);press=null}};
    addEventListener('pointerdown',e=>{
      dragged=false;cancel();
      if(!on||e.button||!e.isPrimary||e.target.closest('.text-edit'))return;
      const target=e.target.closest(BOXES)||e.target.closest('a,button,p,h1,h2,h3,label,summary,img')||e.target;
      if(target===document.body||target===document.documentElement)return;
      const p=press={x:e.clientX,y:e.clientY,target};
      p.timer=setTimeout(()=>{
        p.area=scope(target);p.selector=selectorOf(target);
        p.before=window.getBox(p.area,p.selector);p.style={...p.before};
        p.dragging=true;target.classList.add('dragging');
        navigator.vibrate&&navigator.vibrate(30);
      },400);
    });
    addEventListener('pointermove',e=>{
      if(!press)return;
      const dx=e.clientX-press.x,dy=e.clientY-press.y;
      if(!press.dragging){if(Math.hypot(dx,dy)>10)cancel();return}
      const[kx,ky]=keys();
      // بيلزق في المكان الأصلي لما تقرّب منه
      const place=(start,d)=>{const v=Math.max(-600,Math.min(600,Math.round((+start||0)+d)));return Math.abs(v)<8?0:v};
      press.style[kx]=place(press.before[kx],dx);press.style[ky]=place(press.before[ky],dy);
      press.moved=true;
      window.setBox(press.area,press.selector,press.style);
      tip.hidden=false;tip.textContent=press.style[kx]+' , '+press.style[ky];
    });
    const drop=async()=>{
      const p=press;cancel();tip.hidden=true;
      if(!p||!p.dragging)return;
      dragged=true;p.target.classList.remove('dragging');
      if(!p.moved)return;
      if(await writeBox(p.area,p.selector,p.style))remember(p.area,p.selector,p.before);
      else{window.setBox(p.area,p.selector,Object.keys(p.before).length?p.before:null);alert('المكان ماتحفظش. اتأكد من boxes.sql.')}
    };
    addEventListener('pointerup',drop);
    addEventListener('pointercancel',drop);
    addEventListener('touchmove',e=>{if(press&&press.dragging)e.preventDefault()},{passive:false});
    addEventListener('contextmenu',e=>{if(on)e.preventDefault()});
    addEventListener('dragstart',e=>{if(on)e.preventDefault()});

    // في وضع التعديل: الضغطة بتفتح المحرر بدل ما تنفّذ الزرار أو اللينك
    addEventListener('click',e=>{
      if(!on||e.target.closest('.text-edit'))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(dragged){dragged=false;return}
      const target=e.target.closest('a,button,p,h1,h2,h3,label,summary')||e.target;
      const found=items(target),area=e.target.closest(BOXES);
      const clicked=target===document.body||target===document.documentElement?null:target;
      if(found.length>8)found.length=0;
      if(found.length||clicked)open(found,clicked&&{el:clicked,around:area});
    },true);
  }
})();
