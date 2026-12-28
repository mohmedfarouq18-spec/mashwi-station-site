const S=window.SITE,$=s=>document.querySelector(s);
const el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x??'';if(c)e.className=c;return e};
const kd=f=>(f/1000).toFixed(3)+' د.ك',wa=t=>`https://wa.me/${S.phone}?text=${encodeURIComponent(t)}`;
const all={};S.menu.forEach(c=>c.items.forEach(([id,name,price,desc,on])=>{
 (c.sides||['']).forEach(s=>all[s?id+'|'+s:id]={name:s?`${name} مع ${s}`:name,price,on:on!==false});
 all['#'+id]={name,price,desc,on:on!==false,sides:c.sides}}));
let cart={},past=false,timer;
try{for(const [k,q] of Object.entries(JSON.parse(localStorage.getItem('ms-cart'))||{}))if(all[k]&&!k.startsWith('#')&&all[k].on&&Number.isInteger(q)&&q>0&&q<100)cart[k]=q}catch{}
function change(k,d){const q=Math.min(99,(cart[k]||0)+d);if(q>0)cart[k]=q;else delete cart[k];
 try{localStorage.setItem('ms-cart',JSON.stringify(cart))}catch{}draw()}
function add(k){change(k,1);$('#toast').textContent='✓ تمت الإضافة: '+all[k].name;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',1800)}
function btn(t,f,c='btn'){const b=el('button',t,c);b.type='button';b.onclick=f;return b}
function buttons(id){const i=all['#'+id];if(!i.on){const b=btn('غير متاح');b.disabled=true;return [b]}
 return i.sides?i.sides.map(s=>btn('+ '+s,()=>add(id+'|'+s))):[btn('أضف للطلب',()=>add(id))]}
const delivery=()=>$('#mode').value==='توصيل';
const fee=()=>delivery()?S.delivery.areas.find(a=>a.name===$('#area').value)?.fee??null:0;
const subtotal=()=>Object.entries(cart).reduce((s,[k,q])=>s+q*all[k].price,0);
function totals(){const f=fee(),s=subtotal(),o=['مجموع الأصناف: '+kd(s)];
 if(delivery())o.push(f===null?'رسوم التوصيل: يؤكدها المطعم':'رسوم التوصيل: '+kd(f),f===null?'الإجمالي النهائي يتحدد بعد تأكيد الرسوم':'الإجمالي: '+kd(s+f));
 return o}
function draw(){const box=$('#lines');box.textContent='';let n=0;
 for(const [k,q] of Object.entries(cart)){n+=q;const r=el('div','','line'),m=btn('−',()=>change(k,-1),'sq'),p=btn('+',()=>change(k,1),'sq');
  m.ariaLabel='تقليل '+all[k].name;p.ariaLabel='زيادة '+all[k].name;r.append(el('span',`${all[k].name} (${kd(q*all[k].price)})`),m,el('b',q),p);box.append(r)}
 box.append(el('p',n?totals().join('\n'):'سلتك فارغة.','totals'));
 $('#send').setAttribute('aria-disabled',!n);$('#done').hidden=true;
 $('#bar').textContent=n?`عرض الطلب (${n}) · ${kd(subtotal())}`:'اختر من المنيو';$('#bar').hidden=!past&&!n}
const val=i=>$('#'+i).value.trim();
const latin=v=>v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function check(){if(!Object.keys(cart).length)return 'أضف صنفًا أولًا.';
 if(!val('name'))return 'يرجى كتابة اسمك.';
 if(!/^\+?\d{8,15}$/.test(latin(val('tel')).replace(/[\s-]/g,'')))return 'يرجى إدخال رقم هاتف صحيح (8 أرقام على الأقل).';
 if(delivery()&&!val('area'))return 'يرجى كتابة المنطقة أو اختيارها.';
 if(delivery()&&!val('address'))return 'يرجى كتابة عنوان التوصيل.';
 if(state()===false)return 'المطعم مغلق الآن.';return ''}
function message(){return ['السلام عليكم، أبي أطلب:',...Object.entries(cart).map(([k,q])=>`• ${q} × ${all[k].name}`),'',
 'الاسم: '+val('name'),'الهاتف: '+latin(val('tel')),'الاستلام: '+$('#mode').value,
 ...(delivery()?['المنطقة: '+val('area'),'العنوان: '+val('address')]:[]),...totals(),val('note')&&'ملاحظات: '+val('note')].filter(x=>x!==''&&x!==undefined).join('\n')}
// null = المواعيد لسه مش متأكدة
function state(now=new Date()){if(!S.hours)return null;
 const t=now.toLocaleTimeString('en-GB',{timeZone:'Asia/Kuwait',hour:'2-digit',minute:'2-digit'}),{open:o,close:c}=S.hours;
 return o<c?t>=o&&t<c:t>=o||t<c}
$('#status').textContent=S.hours?`${state()?'مفتوح الآن':'مغلق الآن'} · من ${S.hours.open} إلى ${S.hours.close}`:'لمعرفة مواعيد العمل، تواصل معنا عبر واتساب';
S.featured.forEach(f=>{const i=f.item&&all['#'+f.item],name=i?i.name:f.name,c=el('article','','card'),m=el('img'),d=el('div');
 m.src=(window.IMG||{})[f.img]||`img/${f.img}.webp`;m.alt=name;m.loading='lazy';if(f.img==='tray')m.className='contain';m.width=640;m.height=480;
 d.append(el('h4',name),el('p',i?i.desc:f.desc),el('b',i?kd(i.price):'السعر يؤكده المطعم'));
 if(i)d.append(...buttons(f.item));else{const a=el('a','اسأل عن السعر','btn wa');a.href=wa(`السلام عليكم، كم سعر ${name}؟`);a.target='_blank';a.rel='noopener';d.append(a)}
 c.append(m,d);$('#feat').append(c)});
function show(n){const L=$('#list'),c=S.menu[n];L.textContent='';
 c.items.forEach(([id,name,price,desc])=>{const r=el('article','','item'),d=el('div'),a=el('div','','acts');
  d.append(el('h4',name),el('p',desc),el('b',kd(price)));a.append(...buttons(id));r.append(d,a);L.append(r)});
 document.querySelectorAll('.filters button').forEach((b,i)=>{b.classList.toggle('on',i===n);b.ariaPressed=i===n})}
S.menu.forEach((c,i)=>$('.filters').append(btn(c.t,()=>show(i),'')));
if(S.delivery.areas.length){const s=el('select');s.id='area';s.ariaLabel='المنطقة';s.append(new Option('اختر المنطقة',''),...S.delivery.areas.map(a=>new Option(`${a.name} (${kd(a.fee)})`,a.name)));$('#area').replaceWith(s)}
$('#mode').onchange=()=>{$('#where').hidden=!delivery();$('#err').textContent='';draw()};
$('#area').onchange=draw;
$('#bar').onclick=()=>{if(Object.keys(cart).length){draw();$('dialog').showModal()}else $('#menu').scrollIntoView()};
$('#x').onclick=()=>$('dialog').close();
// رابط حقيقي يضغطه العميل، فمانع النوافذ المنبثقة ما يوقفهوش
$('#send').onclick=e=>{const err=check();$('#err').textContent=err;if(err){e.preventDefault();return}
 const u=wa(message());e.currentTarget.href=u;$('#retry').href=u;$('#done').hidden=false;$('#done').scrollIntoView({block:'nearest'})};
$('#copy').onclick=()=>navigator.clipboard?.writeText(message()).then(()=>$('#copy').textContent='✓ تم النسخ',()=>$('#copy').textContent='تعذّر النسخ');
$('#clear').onclick=()=>{cart={};try{localStorage.removeItem('ms-cart')}catch{}draw();$('dialog').close()};
new IntersectionObserver(([e])=>{past=!e.isIntersecting;$('#bar').hidden=!past&&!Object.keys(cart).length}).observe($('.hero'));
show(0);draw();
