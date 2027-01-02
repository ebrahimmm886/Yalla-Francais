// تفاعلات الرئيسية
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // موجة مكان اللمسة
  document.querySelector('.dash').addEventListener('pointerdown',e=>{
    const el=e.target.closest('.resume,.mini>div,.fresh a,.quick a');
    if(!el)return;
    const r=el.getBoundingClientRect(),d=document.createElement('i');
    d.className='ripple';d.style.left=e.clientX-r.left+'px';d.style.top=e.clientY-r.top+'px';
    el.append(d);
    d.animate({scale:[0,18],opacity:[1,0]},600).onfinish=()=>d.remove();
  });
  // احتفال لما يدوس على دايرة التقدم
  document.getElementById('ring').addEventListener('click',e=>{
    navigator.vibrate?.(25);
    for(let i=0;i<24;i++){
      const b=document.createElement('i'),a=Math.random()*6.28,s=50+Math.random()*90;
      b.className='bit';b.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;background:${['#8f86ff','#ff6b7d','#ffd43b','#fff'][i%4]}`;
      document.body.append(b);
      b.animate([{transform:'none'},{transform:`translate(${Math.cos(a)*s}px,${Math.sin(a)*s+80}px) rotate(${a*200}deg)`,opacity:0}],{duration:900,easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish=()=>b.remove();
    }
  });
  // الأرقام بتعد لحد قيمتها
  YF.ready.then(()=>['st','ls','ts','av','pc'].forEach(id=>{
    const el=document.getElementById(id),text=el.textContent,n=parseInt(text);
    if(!n)return;
    const start=performance.now();
    (function step(now){
      const k=Math.max(0,Math.min(1,(now-start)/1200));
      el.textContent=text.replace(n,Math.round(n*(1-(1-k)**3)));
      if(k<1)requestAnimationFrame(step);
    })(start);
  }));
})();
