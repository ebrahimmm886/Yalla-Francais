// أيقونات الموقع: كل رمز في النص بيتحول لأيقونة مرسومة بألوان الموقع
(()=>{
  const p=d=>`<path d="${d}"/>`,c=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const check=p('M20 6 9 17l-5-5'),pencil=p('M17 3a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5zM15 5l4 4');
  const mic=p('M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3');
  // [الرسمة، لون خاص]
  const ICONS={
    '🔊':[p('M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12')],
    '🎧':[p('M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z')],
    '🎙':[mic],
    '▶':[p('M7 4.5v15L19.5 12z'),'solid'],
    '❚':[p('M7 5h3v14H7zM14 5h3v14h-3z'),'solid'],
    '⏹':[p('M6 6h12v12H6z'),'solid'],
    '✔':[check],'✅':[check],
    '✕':[p('M6 6l12 12M18 6 6 18')],
    '➕':[p('M12 5v14M5 12h14')],
    '✎':[pencil],'✏':[pencil],
    '📝':[p('M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3')],
    '💬':[p('M4 5h16v11H10l-6 4z')],
    '🔤':[p('M3 18 8 6l5 12M4.8 14h6.4M15 11a3 3 0 0 1 6 0v7M21 15h-3a2 2 0 0 0 0 4c1.5 0 3-1 3-2')],
    '🎬':[p('M3 9h18v11H3zM3 9l1-5 17 2-1 3M9 4.7 11 9M15 5.4 17 9')],
    '❓':[c(12,12,9)+p('M9.5 9.5a2.5 2.5 0 1 1 3.500 2.3c-.7.4-1 .9-1 1.7M12 17h0')],
    '📘':[p('M5 4a2 2 0 0 1 2-2h12v17H7a2 2 0 0 0-2 2zM5 21h14M9 7h6')],
    '✈':[p('M21 4 3 11l7 3 3 7zM10 14l11-10')],
    '📧':[p('M3 6h18v12H3zM3 7l9 7 9-7')],
    '💡':[p('M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-.9 1.2-1 2h-5c-.1-.8-.4-1.500-1-2z'),'sun'],
    '☀':[c(12,12,4)+p('M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5'),'sun'],
    '🌙':[p('M20 13A8 8 0 1 1 11 4a6.500 6.500 0 0 0 9 9z')],
    '🔥':[p('M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 0 2 1 3 2 3 1.500-2.500.500-6 1.500-9z'),'warm'],
    '🎉':[p('M4 20 9 8l7 7zM14 6l1-3M17 9l4-2M18 14l3 1M11 4l.500 2'),'warm'],
    '💪':[p('M12 3l2.700 5.600 6.100.800-4.500 4.200 1.100 6.100L12 16.800l-5.400 2.900 1.100-6.100L3.200 9.400l6.100-.800z'),'warm'],
    '👋':[p('M8 13V6a1.500 1.500 0 0 1 3 0v5-7a1.500 1.500 0 0 1 3 0v7-5a1.500 1.500 0 0 1 3 0v9a6 6 0 0 1-6 6c-3 0-4-2-7-7a1.500 1.500 0 0 1 2.500-1.500z'),'sun'],
    '🍴':[p('M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 2-4 6-3 10h3')]
  };
  const FIND=new RegExp('(❚❚|'+Object.keys(ICONS).join('|')+')\\uFE0F?','gu');

  function swap(node){
    const host=node.parentElement,text=node.nodeValue;
    if(!host||host.closest('script,style,textarea,option,title,#theme'))return;
    const found=[...text.matchAll(FIND)];
    if(!found.length)return;
    const out=document.createDocumentFragment();let last=0;
    found.forEach(m=>{
      const[shape,tone='']=ICONS[[...m[1]][0]];
      const icon=document.createElement('span');
      icon.className='ic '+tone;icon.setAttribute('aria-hidden','true');
      icon.innerHTML=`<svg viewBox="0 0 24 24">${shape}</svg>`;
      out.append(text.slice(last,m.index),icon);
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
})();
