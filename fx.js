(function(){
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // النجوم
  const c=document.createElement('canvas');c.id='stars';document.body.prepend(c);
  const x=c.getContext('2d');let S=[];
  const size=()=>{c.width=innerWidth;c.height=innerHeight;S=Array.from({length:70},()=>[Math.random()*c.width,Math.random()*c.height,Math.random()*1.4+.3,Math.random()*.25+.05]);draw()};
  function draw(){x.clearRect(0,0,c.width,c.height);x.fillStyle='#c9c6ff';S.forEach(s=>{x.beginPath();x.arc(s[0],s[1],s[2],0,7);x.fill()})}
  addEventListener('resize',size);size();
  if(!still)(function move(){S.forEach(s=>{s[1]-=s[3];if(s[1]<0)s[1]=c.height});draw();requestAnimationFrame(move)})();
  // ظهور العناصر مع النزول
  if(!still&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
    document.querySelectorAll('.card:not(.clock-wrap),.title').forEach(el=>{el.classList.add('rv');io.observe(el)});
  }
  // اللوحة المايلة وخط الطريق
  const panel=document.querySelector('.panel'),path=document.querySelector('.path');
  function onScroll(){
    if(panel&&!still)panel.style.setProperty('--t',Math.max(0,18-scrollY/20)+'deg');
    if(path){const r=path.getBoundingClientRect();path.style.setProperty('--p',Math.min(100,Math.max(0,(innerHeight*.7-r.top)/r.height*100))+'%')}
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
