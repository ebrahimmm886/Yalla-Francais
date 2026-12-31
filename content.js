// محتوى المدرس في صفحة الدرس: تعديل الكلمات الأساسية وعرض الأقسام
(async()=>{
  await YF.ready;
  const sb=YF.client,page=YF.current;
  if(!sb)return;
  const[items,blocks]=await Promise.all([
    sb.from('lesson_items').select('orig,fr,ar,hidden').eq('page',page),
    sb.from('lesson_blocks').select('type,title,data').eq('page',page).order('position').order('id')
  ]);
  if(items.error)console.error(items.error);
  if(blocks.error)console.error(blocks.error);

  const rows=[...document.querySelectorAll('.ph')];
  (items.data||[]).forEach(x=>rows.filter(r=>r.querySelector('b').textContent===x.orig).forEach(r=>{
    if(x.hidden)r.style.display='none';
    r.querySelector('b').textContent=x.fr;
    r.querySelector('span').textContent=x.ar;
  }));

  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
  const speaker=fr=>{
    const b=el('button','say','🔊');b.type='button';b.setAttribute('aria-label','اسمع النطق');
    b.onclick=()=>speak(fr);
    return b;
  };
  const show={
    words(card,data){
      data.forEach(x=>{
        const row=el('div','ph'),text=el('div'),fr=el('b',null,x.fr);fr.dir='ltr';
        text.append(fr,el('span',null,x.ar));row.append(text,speaker(x.fr));card.append(row);
      });
    },
    talk(card,data){
      data.forEach((x,i)=>{
        const row=el('div','talk'+(i%2?' reply':'')),bubble=el('div','bubble'),fr=el('b',null,x.fr);fr.dir='ltr';
        if(x.who)bubble.append(el('small',null,x.who));
        bubble.append(fr,el('span',null,x.ar));
        row.append(bubble,speaker(x.fr));card.append(row);
      });
    },
    text(card,data){
      data.forEach(x=>{
        const fr=el('p','para',x.fr);fr.dir='ltr';
        card.append(fr,el('p','para-ar',x.ar),speaker(x.fr));
      });
    },
    video(card,data){
      const src=YF.embed(data.url);
      if(!src)return;
      const f=el('iframe','video');f.src=src;f.title='فيديو الدرس';f.allowFullscreen=true;f.loading='lazy';
      f.allow='autoplay; encrypted-media; picture-in-picture';
      card.append(f);
    },
    quiz(card,data){
      let answered=0,right=0;
      const result=el('p','quiz-result');result.setAttribute('role','status');
      data.forEach((x,n)=>{
        const box=el('div','quiz-q');const q=el('p',null,(n+1)+'. '+x.q);q.dir='auto';box.append(q);
        const options=x.o.map((text,i)=>{
          const b=el('button','opt',text);b.type='button';b.dir='auto';
          b.onclick=()=>{
            options.forEach(o=>o.disabled=true);
            b.classList.add(i===x.a?'ok':'no');
            options[x.a].classList.add('ok');
            if(i===x.a)right++;
            if(++answered===data.length){
              YF.addScore(right,data.length);
              result.textContent='نتيجتك '+right+' من '+data.length;
              const again=el('button','btn','حاول تاني');again.type='button';
              again.onclick=()=>{card.querySelectorAll('.quiz-q,.quiz-result').forEach(e=>e.remove());show.quiz(card,data)};
              result.append(' ',again);
            }
          };
          return b;
        });
        box.append(...options);card.append(box);
      });
      card.append(result);
    }
  };
  const box=document.querySelector('.section .container');
  (blocks.data||[]).forEach(b=>{
    const card=el('div','card teacher-block');
    card.append(el('h3',null,b.title));
    show[b.type](card,b.data);
    box.insertBefore(card,box.querySelector('.done-wrap'));
  });
  preloadClips();
})();
