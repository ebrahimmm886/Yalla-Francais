(async()=>{
  const $=id=>document.getElementById(id);
  await YF.ready;
  const sb=YF.client;
  if(!YF.user){$('state').innerHTML='سجّل دخول بحساب المدرس. <a class="btn red" href="login.html">دخول</a>';return}
  const t=await sb.rpc('is_teacher');
  if(t.error||!t.data){$('state').textContent='الصفحة دي للمدرس بس.';return}

  // textContent بس، لأن البيانات كاتبها الطلاب
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const date=d=>d?new Date(d).toLocaleDateString('ar-EG'):'—';
  const [p,c,m]=await Promise.all([
    sb.from('progress').select('name,lessons,scores,streak,last_day').order('last_day',{ascending:false,nullsFirst:false}),
    sb.from('comments').select('id,name,body,approved,created_at').order('approved').order('created_at',{ascending:false}),
    sb.from('messages').select('name,email,grade,body,created_at').order('created_at',{ascending:false}).limit(50)
  ]);
  if(p.error||c.error||m.error){console.error(p.error,c.error,m.error);$('state').textContent='البيانات ماتحمّلتش. اتأكد إنك شغّلت dashboard.sql.';return}
  $('state').textContent='';
  $('dash').hidden=false;

  const total=Object.keys(YF.LESSONS).length;
  const students=p.data.map(x=>({
    name:x.name||'بدون اسم',
    done:(x.lessons||[]).filter(i=>YF.LESSONS[i]).length,
    best:(x.scores||[]).length?Math.max(...x.scores.map(s=>Math.round(s.s/s.t*100))):null,
    streak:x.streak||0,last:x.last_day
  }));
  const avg=a=>a.length?a.reduce((n,v)=>n+v,0)/a.length:null;
  const score=avg(students.filter(s=>s.best!==null).map(s=>s.best));
  $('s-students').textContent=students.length;
  $('s-week').textContent=students.filter(s=>s.last&&Date.now()-new Date(s.last)<7*864e5).length;
  $('s-lessons').textContent=(avg(students.map(s=>s.done))||0).toFixed(1);
  $('s-score').textContent=score===null?'—':Math.round(score)+'%';

  function draw(){
    const q=$('search').value.trim().toLowerCase();
    $('students').replaceChildren(...students.filter(s=>s.name.toLowerCase().includes(q)).map(s=>{
      const tr=el('tr');
      [s.name,s.done+' من '+total,s.best===null?'—':s.best+'%',s.streak,date(s.last)].forEach(v=>tr.append(el('td',v)));
      return tr;
    }));
  }
  $('search').addEventListener('input',draw);
  draw();

  const empty=(box,text)=>{if(!box.children.length)box.append(el('p',text,'dash-state'))};
  const reviews=$('reviews-list');
  c.data.forEach(r=>{
    const card=el('div',null,'card item'),status=el('small');
    const toggle=el('button',null,'btn red'),no=el('button','حذف','btn');
    const paint=()=>{
      status.textContent=r.approved?'ظاهر على الموقع':'مش ظاهر على الموقع';
      toggle.textContent=r.approved?'إخفاء':'إظهار';
    };
    const act=async(btn,request,done)=>{
      btn.disabled=true;
      const{error}=await request;
      btn.disabled=false;
      if(error){console.error(error);return}
      done();
    };
    toggle.onclick=()=>{
      const approved=!r.approved;
      act(toggle,sb.from('comments').update({approved}).eq('id',r.id),()=>{r.approved=approved;paint()});
    };
    no.onclick=()=>{if(confirm('تحذف الرأي ده نهائي؟'))act(no,sb.from('comments').delete().eq('id',r.id),()=>{card.remove();empty(reviews,'مفيش تعليقات.')})};
    paint();
    card.append(el('b',r.name),status,el('p',r.body),toggle,' ',no);
    reviews.append(card);
  });
  empty(reviews,'مفيش تعليقات.');

  m.data.forEach(r=>{
    const card=el('div',null,'card item'),mail=el('a',r.email,'mail');
    mail.href='mailto:'+encodeURIComponent(r.email);
    card.append(el('b',r.name+' · '+(r.grade||'')),el('small',date(r.created_at)),el('p',r.body),mail);
    $('messages').append(card);
  });
  empty($('messages'),'مفيش رسايل.');
})();
