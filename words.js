// كلمات الفلاش كاردز: الشكل  فرنسي=عربي ; (ضيف أو عدّل براحتك)
(function(){
const L1=`Bonjour=صباح الخير;Bonsoir=مساء الخير;Salut=أهلاً;Au revoir=مع السلامة;Merci=شكرًا;Pardon=آسف;Oui=أيوه;Non=لا;S'il vous plaît=من فضلك;De rien=العفو;
le père=الأب;la mère=الأم;le frère=الأخ;la sœur=الأخت;le fils=الابن;la fille=البنت;le grand-père=الجد;la grand-mère=الجدة;l'oncle=العم / الخال;la tante=العمة / الخالة;
le cousin=ابن العم / الخال;le bébé=الرضيع;l'enfant=الطفل;l'homme=الرجل;la femme=الست;le garçon=الولد;l'ami=الصاحب;le voisin=الجار;la famille=العيلة;les parents=الوالدين;
l'école=المدرسة;le lycée=المدرسة الثانوية;la classe=الفصل;l'élève=التلميذ;le professeur=المدرس;le livre=الكتاب;le cahier=الكراسة;le stylo=القلم الجاف;le crayon=القلم الرصاص;la gomme=الأستيكة;
la règle=المسطرة;le cartable=شنطة المدرسة;le tableau=السبورة;la leçon=الدرس;le devoir=الواجب;l'examen=الامتحان;la note=الدرجة;la question=السؤال;la réponse=الإجابة;le mot=الكلمة;
un=واحد;deux=اتنين;trois=تلاتة;quatre=أربعة;cinq=خمسة;six=ستة;sept=سبعة;huit=تمانية;neuf=تسعة;dix=عشرة;
onze=حداشر;douze=اتناشر;vingt=عشرين;trente=تلاتين;cinquante=خمسين;cent=مية;mille=ألف;premier=الأول;dernier=الأخير;la moitié=النص;
rouge=أحمر;bleu=أزرق;vert=أخضر;jaune=أصفر;noir=أسود;blanc=أبيض;gris=رمادي;rose=وردي;marron=بني;violet=بنفسجي;
lundi=الاثنين;mardi=الثلاثاء;mercredi=الأربعاء;jeudi=الخميس;vendredi=الجمعة;samedi=السبت;dimanche=الأحد;aujourd'hui=النهارده;demain=بكرة;hier=امبارح;
janvier=يناير;février=فبراير;mars=مارس;avril=أبريل;mai=مايو;juin=يونيو;juillet=يوليو;août=أغسطس;septembre=سبتمبر;octobre=أكتوبر;
novembre=نوفمبر;décembre=ديسمبر;la semaine=الأسبوع;le mois=الشهر;l'année=السنة;le matin=الصبح;le soir=المسا;la nuit=الليل;l'heure=الساعة;la minute=الدقيقة;
la tête=الراس;les yeux=العينين;le nez=المناخير;la bouche=البُق;l'oreille=الودن;la main=الإيد;le pied=القدم;les cheveux=الشعر;la dent=السنة (الأسنان);le cœur=القلب;
le chat=القطة;le chien=الكلب;le cheval=الحصان;l'oiseau=العصفور;le poisson=السمكة;la vache=البقرة;le mouton=الخروف;le lion=الأسد;l'éléphant=الفيل;le lapin=الأرنب;
grand=كبير / طويل;petit=صغير;beau=جميل;nouveau=جديد;vieux=قديم / عجوز;bon=كويس;mauvais=وحش;heureux=سعيد;triste=حزين;gentil=طيب;
joyeux=فرحان;fatigué=تعبان;fort=قوي;faible=ضعيف;rapide=سريع;lent=بطيء;facile=سهل;difficile=صعب;propre=نضيف;sale=وسخ`;
const L2=`le pain=العيش;le lait=اللبن;l'eau=المية;le riz=الرز;la viande=اللحمة;le poulet=الفراخ;le fromage=الجبنة;l'œuf=البيضة;le beurre=الزبدة;le sucre=السكر;
le sel=الملح;le thé=الشاي;le café=القهوة;le jus=العصير;la soupe=الشوربة;la salade=السلطة;la pomme=التفاحة;la banane=الموزة;la fraise=الفراولة;le raisin=العنب;
la tomate=الطماطم;l'oignon=البصل;la carotte=الجزر;la pomme de terre=البطاطس;le concombre=الخيار;le citron=الليمون;le gâteau=التورتة;la glace=الآيس كريم;le miel=العسل;la confiture=المربى;
le petit-déjeuner=الفطار;le déjeuner=الغدا;le dîner=العشا;l'assiette=الطبق;le verre=الكوباية;la tasse=الفنجان;la fourchette=الشوكة;la cuillère=المعلقة;le couteau=السكينة;l'addition=الحساب;
la maison=البيت;l'appartement=الشقة;la chambre=الأوضة;la cuisine=المطبخ;le salon=الصالة;la salle de bain=الحمام;le jardin=الجنينة;le balcon=البلكونة;la porte=الباب;la fenêtre=الشباك;
le lit=السرير;la table=الترابيزة;la chaise=الكرسي;l'armoire=الدولاب;le canapé=الكنبة;le miroir=المراية;la lampe=اللمبة;le tapis=السجادة;l'escalier=السلم;l'ascenseur=الأسانسير;
la ville=المدينة;le village=القرية;la rue=الشارع;la place=الميدان;le pont=الكوبري;le musée=المتحف;la bibliothèque=المكتبة;l'hôpital=المستشفى;la pharmacie=الصيدلية;la banque=البنك;
la poste=مكتب البريد;la gare=محطة القطر;l'aéroport=المطار;le port=المينا;l'hôtel=الفندق;le restaurant=المطعم;le marché=السوق;le magasin=المحل;la mosquée=الجامع;l'église=الكنيسة;
la voiture=العربية;le bus=الأتوبيس;le train=القطر;l'avion=الطيارة;le bateau=المركب;le vélo=العجلة;le métro=المترو;le billet=التذكرة;le voyage=الرحلة;la valise=شنطة السفر;
le médecin=الدكتور;l'infirmier=الممرض;l'ingénieur=المهندس;l'avocat=المحامي;le pilote=الطيار;le boulanger=الخباز;l'agriculteur=الفلاح;le vendeur=البياع;le journaliste=الصحفي;le policier=الشرطي;
le soleil=الشمس;la lune=القمر;le ciel=السما;la pluie=المطر;le vent=الهوا;le nuage=السحابة;la mer=البحر;le fleuve=النهر;la montagne=الجبل;le désert=الصحرا;
le printemps=الربيع;l'été=الصيف;l'automne=الخريف;l'hiver=الشتا;il fait chaud=الجو حر;il fait froid=الجو برد;l'arbre=الشجرة;la fleur=الوردة;la plage=الشط;la nature=الطبيعة;
manger=ياكل;boire=يشرب;dormir=ينام;parler=يتكلم;écouter=يسمع;lire=يقرا;écrire=يكتب;aller=يروح;venir=ييجي;jouer=يلعب;
travailler=يشتغل;étudier=يذاكر;acheter=يشتري;vendre=يبيع;voyager=يسافر;regarder=يتفرج;chanter=يغني;nager=يعوم;courir=يجري;aimer=يحب;
ouvrir=يفتح;fermer=يقفل;donner=يدي;prendre=ياخد;chercher=يدور على;trouver=يلاقي;commencer=يبدأ;finir=يخلّص;aider=يساعد;attendre=يستنى`;

const grid=document.querySelector('.grid');
if(!grid||!document.title.includes('المفردات'))return;
const parse=s=>s.split(';').map(x=>x.trim().split('=')).filter(x=>x.length===2);
const LEVELS={1:parse(L1),2:parse(L2)};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let deck=[];
const ALL=[...LEVELS[1],...LEVELS[2]];
const next=()=>{if(!deck.length)deck=shuffle(ALL);return deck.pop()};

// العنوان من غير الكلام اللي بين القوسين
const title=document.querySelector('.title');
if(title)title.textContent='فلاش كاردز ';

const css=document.createElement('style');
css.textContent='.grid.flash{gap:clamp(8px,1.6vw,20px)}.flash .fc{height:clamp(120px,18vw,190px);min-width:0}.flash .fc span{font-size:clamp(.95rem,1.8vw,1.4rem);padding:6px;overflow-wrap:anywhere}';
document.head.appendChild(css);
grid.classList.add('flash');

// عدد الأعمدة حسب عرض الشاشة، وعدد الصفوف صفين (الموبايل 3 صفوف)
const layout=()=>innerWidth>=1000?[5,2]:innerWidth>=700?[4,2]:innerWidth>=480?[3,2]:[2,3];
let current='';
function build(){
  const[cols,rows]=layout();
  if(current===cols+'x'+rows)return;
  current=cols+'x'+rows;
  grid.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;
  grid.innerHTML='';
  for(let i=0;i<cols*rows;i++){
    const card=document.createElement('div');
    card.className='fc';card.tabIndex=0;
    card.innerHTML='<div><span dir="ltr"></span><span></span></div>';
    const[front,back]=card.querySelectorAll('span');
    let word=next();front.textContent=word[0];
    const flip=()=>{
      if(!card.classList.contains('flip')){back.textContent=word[1];card.classList.add('flip')}
      else{word=next();front.textContent=word[0];card.classList.remove('flip')}
    };
    card.addEventListener('click',flip);
    card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
    grid.appendChild(card);
  }
}
addEventListener('resize',build);
build();
})();
