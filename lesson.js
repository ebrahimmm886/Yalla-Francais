// عنوان صفحة الدرس الذي أضافه المدرس (المحتوى من content.js)
(async()=>{
  await YF.ready;
  const $=id=>document.getElementById(id),id=YF.current||'';
  const found=YF.client&&/^u-\d+$/.test(id)&&(await YF.client.from('lessons').select('title,title_ar,grade,published').eq('id',id.slice(2)).maybeSingle()).data;
  if(!found){$('title').textContent='الدرس ده مش موجود';return}
  document.title=found.title+' | Yalla Français';
  $('title').textContent=found.title+' — '+found.title_ar;
  $('grade').textContent=(found.grade===1?'أولى ثانوي':'تانية ثانوي')+(found.published?'':' (لسه ماتنشرش)');
  $('grade').hidden=false;
})();
