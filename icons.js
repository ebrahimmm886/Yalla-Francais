// أيقونات الموقع: تطبيق اختيارات الأدمن، وخانة تعديلها في لوحة التحكم
(()=>{
  const CACHE='yf_icons';
  const EMOJI=/\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
  const SKIP=/^[©®™✔✕✖▲▼▶◀⏹❚]/; // رموز تحكم مش أيقونات
  const clean=k=>k.replace(/\uFE0F/g,'');
  let map={};
  try{map=JSON.parse(localStorage.getItem(CACHE))||{}}catch(e){}

  const draw=(box,value,key)=>{
    if(value.startsWith('data:image/')){const i=new Image();i.src=value;i.alt='';i.style.cssText='width:1.2em;height:1.2em;object-fit:contain;vertical-align:-.2em';box.replaceChildren(i)}
    else box.textContent=value==='none'?'':value||key;
  };
  function swap(node){
    const host=node.parentElement;
    if(!host||host.closest('script,style,textarea,#theme,[data-noicon]'))return;
    const text=node.nodeValue,found=[...text.matchAll(EMOJI)].filter(m=>!SKIP.test(m[0])&&clean(m[0]) in map);
    if(!found.length)return;
    if(host.tagName==='OPTION'||host.tagName==='TITLE')return;
    const out=document.createDocumentFragment();let last=0;
    found.forEach(m=>{
      const span=document.createElement('span');span.dataset.noicon='';
      draw(span,map[clean(m[0])],m[0]);
      out.append(text.slice(last,m.index),span);
      last=m.index+m[0].length;
    });
    out.append(text.slice(last));
    node.replaceWith(out);
  }
  function scan(root){
    if(root.nodeType===3)return swap(root);
    const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),all=[];
    while(walk.nextNode())all.push(walk.currentNode);
    all.forEach(swap);
  }
  scan(document.body);
  new MutationObserver(list=>list.forEach(m=>m.type==='characterData'?swap(m.target):m.addedNodes.forEach(scan)))
    .observe(document.body,{childList:true,subtree:true,characterData:true});

  if(!window.YF)return;
  YF.ready.then(async()=>{
    const sb=YF.client;
    if(!sb)return;
    const{data,error}=await sb.from('site_icons').select('key,value');
    if(!error){
      const fresh=Object.fromEntries(data.map(r=>[r.key,r.value]));
      try{localStorage.setItem(CACHE,JSON.stringify(fresh))}catch(e){}
      map=fresh;scan(document.body);
    }
    const dash=document.getElementById('dash');
    if(dash&&YF.user&&(await sb.rpc('is_teacher')).data)editor(sb,dash);
  });

  async function editor(sb,dash){
    const el=(tag,props)=>Object.assign(document.createElement(tag),props);
    const files='index lessons contact profile login reset vocab quiz comments dashboard salutations famille nombres couleurs jours temps nourriture maison grammar phonetics'.split(' ').map(f=>f+'.html')
      .concat(['script.js','auth.js','contact.js','comments.js','editor.js','recorder.js','content.js']);
    const texts=await Promise.all(files.map(f=>fetch(f).then(r=>r.ok?r.text():'').catch(()=>'')));
    const keys=[...new Set(texts.join(' ').match(EMOJI).filter(k=>!SKIP.test(k)).map(clean))];

    const box=el('details',{className:'card'}),grid=el('div',{className:'icon-grid'}),state=el('p',{className:'dash-state'});
    box.dataset.noicon='';state.setAttribute('role','status');
    box.append(el('summary',{textContent:'الأيقونات'}),el('p',{textContent:'اكتب رمز جديد، أو ارفع صورة، أو شيل الأيقونة خالص.'}),grid,state);
    dash.append(box);

    const save=async(key,value,preview)=>{
      const{error}=value===null?await sb.from('site_icons').delete().eq('key',key):await sb.from('site_icons').upsert({key,value});
      if(error){console.error(error);state.textContent='ماتحفظش. اتأكد إنك شغّلت icons.sql.';return}
      value===null?delete map[key]:map[key]=value;
      try{localStorage.setItem(CACHE,JSON.stringify(map))}catch(e){}
      draw(preview,value||'',key);
      state.textContent='اتحفظ. هيظهر في الصفحات مع أول فتح.';
    };
    const shrink=file=>new Promise((res,rej)=>{
      const img=new Image(),url=URL.createObjectURL(file);
      img.onload=()=>{
        const c=el('canvas',{width:64,height:64}),k=Math.min(64/img.width,64/img.height),w=img.width*k,h=img.height*k;
        c.getContext('2d').drawImage(img,(64-w)/2,(64-h)/2,w,h);
        URL.revokeObjectURL(url);res(c.toDataURL('image/png'));
      };
      img.onerror=rej;img.src=url;
    });
    keys.forEach(key=>{
      const preview=el('b',{className:'icon-now'});draw(preview,map[key]||'',key);
      const input=el('input',{placeholder:'رمز',maxLength:8});
      input.onchange=()=>input.value.trim()&&save(key,input.value.trim(),preview);
      const file=el('input',{type:'file',accept:'image/*',hidden:true});
      file.onchange=()=>file.files[0]&&shrink(file.files[0]).then(v=>save(key,v,preview)).catch(()=>state.textContent='الصورة دي ماتقريتش.');
      const btn=(text,onclick)=>el('button',{type:'button',className:'btn',textContent:text,onclick});
      const item=el('div',{className:'icon-item'});
      item.append(preview,input,btn('صورة',()=>file.click()),btn('بدون',()=>save(key,'none',preview)),btn('الأصلية',()=>save(key,null,preview)),file);
      grid.append(item);
    });
    document.head.append(el('style',{textContent:'.icon-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-top:12px}.icon-item{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;border:1px solid var(--rule);border-radius:22px;padding:10px}.icon-now{width:100%;text-align:center;font-size:1.8rem;min-height:1.6em}.icon-item input:not([type=file]){width:70px;text-align:center}.icon-item .btn{padding:4px 10px;font-size:.8rem}'}));
  }
})();
