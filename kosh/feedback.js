/* КОШ — кнопка комментариев (22.12.2026), по образцу ../feedback.js.
   Нажать кнопку и указать место (или перетащить кнопку на него) → написать → Отправить.
   Уходит в ту же Google-форму, что и комментарии Kedr; каждый комментарий начинается с «[КОШ]».
   Место определяется само: дом, этаж, комната, предмет, координаты и ссылка, открывающая тот же вид. */
{
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSf0Q6cCYABAvUj7cU88NKzo0RGgcTfSi2syiMwGhJ71KQ8Brg/formResponse',FF={comment:'entry.797529445',place:'entry.1713236543',tech:'entry.2090406889',name:'entry.1296679076'},QK='kosh-feedback-queue',NK='kosh-feedback-name';
const css=document.createElement('style');css.textContent=`
#fb{position:fixed;right:16px;bottom:18px;z-index:5;width:54px;height:54px;padding:0;border-radius:50%;background:var(--r);color:var(--c);border:3px solid var(--c);box-shadow:0 4px 14px #0b1e2055;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;display:grid;place-items:center}
#fb svg{width:25px;height:25px;pointer-events:none}#fb.drag{opacity:.9;cursor:grabbing}#fb[aria-pressed=true]{background:var(--g)}
body.walk #fb{bottom:226px}
#fbar{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:6;width:min(430px,calc(100vw - 32px));background:var(--r);color:#fff;border-radius:10px;box-shadow:0 4px 18px #0b1e2060;padding:10px 14px 6px;text-align:center;font-size:15px}
#fbar div{display:flex;justify-content:center;gap:6px}#fbar button{font-weight:500;text-decoration:underline;text-underline-offset:3px}
#fbox{position:fixed;z-index:7;width:330px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);overflow:auto;background:var(--c);border-radius:12px;box-shadow:0 10px 34px #0b1e2070;padding:16px}
#fbox h2{margin:0 0 4px;font-size:18px}#fbox p{margin:0 0 10px;font-size:14px;color:#4d6662}
#fbox textarea,#fbox input{display:block;width:100%;font:16px/1.4 inherit;font-family:inherit;color:inherit;background:#fff;border:1px solid #b9c7c0;border-radius:8px;padding:9px 10px;margin-bottom:8px}#fbox textarea{height:104px;resize:vertical}
#fbox div{display:flex;justify-content:flex-end;gap:6px}#fbox #fsend{background:var(--g);color:var(--c);border-radius:8px;font-weight:500}#fbox button:disabled{opacity:.5}
body.pick #v{cursor:crosshair}body.pick #hint{opacity:0!important}
@media(max-width:900px){body.walk #fb{bottom:176px}}
@media(max-width:600px){#fb{right:10px;bottom:74px;width:50px;height:50px}body.walk #fb{bottom:194px}#fbar{bottom:72px;z-index:8}}`;document.head.append(css);
const btn=document.createElement('button');btn.id='fb';btn.type='button';btn.setAttribute('aria-label','Оставить комментарий к месту');btn.title='Оставить комментарий: нажмите и укажите место или перетащите на него';btn.setAttribute('aria-pressed','false');
btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 4h16v12h-9l-5 4v-4H4z"/><path d="M8 8.5h8M8 12h5"/></svg>';document.body.append(btn);
let bar=null,box=null;const pin=new THREE.Group;{const m=new THREE.MeshBasicMaterial({color:'#e0471d',depthTest:false,transparent:true}),a=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),m),b=new THREE.Mesh(new THREE.SphereGeometry(1.45,20,14),new THREE.MeshBasicMaterial({color:'#fff',depthTest:false,transparent:true,opacity:.75}));b.renderOrder=9;a.renderOrder=10;pin.add(b,a);pin.visible=false;sc.add(pin)}

const NAMES={chair:'стул',table:'стол',sofa:'диван или кресло',bed:'кровать',counter:'стойка или столешница',stove:'плита',sink:'раковина',wc:'унитаз',shower:'душ',shelf:'стеллаж',fridge:'холодильник',lockers:'шкафчики',washer:'стиральная машина',boiler:'оборудование техузла',stool:'барный стул',plant:'растение',night:'тумбочка',win:'окно',w1:'окно',w2:'окно',panx:'панорамное окно',bdoor:'дверь',wicker:'плетёное кресло',vase:'столик с букетом',pan:'панорамное окно',door:'дверь',gdoor:'стеклянная дверь',open:'проём',pass:'окно выдачи'},
MATS={log:'бревенчатая стена',lin:'потолок или обшивка',floor:'пол',deck:'настил террасы',roof:'крыша',tile:'плитка',pave:'мощение',wall:'перегородка',glass:'стекло',slate:'каменный цоколь',mat:'коврик',felt:'диван',olive:'диван или стул',wat:'вода в чане',kilim:'узорное полотно',black:'камин',orange:'горка или крыша площадки',lamp:'светильник',rug:'ковёр',dark:'тёмный металл (рама, перила, лестница)',wood:'тёмное дерево',oak:'деревянная деталь'};
const n1=v=>v.toFixed(1).replace('.',',');
function pick(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);const h=ray.intersectObjects(Object.values(layers).filter(l=>l.visible),true).find(h=>h.object.userData.m!=='ao'),q=ray.ray,t=q.direction.y<-.001?-q.origin.y/q.direction.y:1e9;
  if(h&&h.distance<t){const n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):V(0,1,0);if(n.dot(q.direction)>0)n.negate();return{p:h.point,n,m:h.object.userData.m}}return t<600?{p:q.at(t,V(0,0,0)),n:V(0,1,0),m:''}:null}
function describe(hit){if(!hit)return{title:mode==='walk'&&here?roomName(here):'Вид целиком',lines:[]};
  const p=hit.p,i=p.clone().addScaledVector(hit.n,.12);let r=null,g=null;for(const q of rooms){const y0=fy(q),[a,c]=q.G.loc(i.x,i.z);if(i.y>y0-.25&&i.y<y0+3.45&&inR(q,a,c)){r=q;break}}
  if(r)g=r.G;else for(const q of groups){if(q.id==='fence'||q.aux)continue;const[a,c]=q.loc(p.x,p.z),e=q.eave||q.bb||(q.id==='nb'?[-4,-3.5,4,3.5]:q.id==='car'?[-2.4,-1.1,2.4,1.1]:[-1.5,-1.8,1.5,1.8]),b=[Math.min(e[0],q.tub?-3.8:1e9)-.5,e[1]-.5,Math.max(e[2],q.tub?4.6:-1e9)+.5,Math.max(e[3],q.tub?11:-1e9)+.9];if(a>b[0]&&a<b[2]&&c>b[1]&&c<b[3]){g=q;break}}
  let th='';if(g&&g.things){const[a,c]=g.loc(p.x,p.z),y=p.y-g.y;let bs=1e9;for(const t of g.things)if(a>t[1]-.1&&a<t[3]+.1&&c>t[2]-.1&&c<t[4]+.1&&y>t[5]+.02&&y<t[6]+.05){const s=(t[3]-t[1])*(t[4]-t[2]);if(s<bs){bs=s;th=NAMES[t[0]]||''}}}
  th=th||MATS[hit.m]||'';const nm=g&&g.title?g.title:g&&g.id==='nb'?'Соседняя база':g&&g.id==='car'?'Парковка':g?g.id:'';
  const title=[r?roomName(r):nm?(g.id==='car'?nm:nm+', снаружи'):'Участок',th].filter(Boolean).join(' — ');
  const lines=[];if(r)lines.push('Площадь: '+r.area);if(g&&g.id!=='car'){const[a,c]=g.loc(p.x,p.z);if(g.title)lines.push(`${g.title}: ${n1(a)} м от левого торца, ${n1(-c)} м от входного фасада, высота ${n1(p.y-g.y)} м от пола 1 этажа`);else lines.push(`Внутри дома: ${n1(a)} м от центра вправо (на плане), ${n1(c)} м к террасе, высота ${n1(p.y-g.y)} м от пола`)}else lines.push(`На участке: ${n1(-p.z)} м от лицевой границы, ${n1(Math.abs(p.x-GATE))} м ${p.x<GATE?'влево':'вправо'} от въезда`);return{title,lines,p}}
function roomName(r){const h=r.cabin||r.G.title+(r.G===TK?', '+r.floor+' этаж':'');return r.out?h:h+', '+r.name.charAt(0).toLowerCase()+r.name.slice(1)}
const f2=v=>+v.toFixed(2);
function viewLink(p){const a=mode==='walk'?['w',f2(me.x),f2(me.y),f2(me.z),f2(me.yaw),f2(me.pit)]:['m',f2(orb.t.x),f2(orb.t.y),f2(orb.t.z),f2(orb.th),f2(orb.ph),f2(orb.d),cut];return location.origin+location.pathname+'?place='+a.join('_')+(p?'&pin='+[p.x,p.y,p.z].map(f2).join('_'):'')}

const load=()=>{try{return JSON.parse(localStorage.getItem(QK)||'[]')}catch(e){return[]}},save=q=>{try{localStorage.setItem(QK,JSON.stringify(q))}catch(e){}},drop=t=>save(load().filter(x=>x.t!==t));
function post(i){const b=new URLSearchParams;b.append(FF.comment,i.comment);b.append(FF.place,i.place);b.append(FF.tech,i.tech);if(i.name)b.append(FF.name,i.name);return fetch(FORM,{method:'POST',mode:'no-cors',body:b})}
const flush=()=>{for(const i of load())post(i).then(()=>drop(i.t)).catch(()=>{})};addEventListener('online',flush);setTimeout(flush,4000);
function setPick(on){document.body.classList.toggle('pick',on);btn.setAttribute('aria-pressed',on);bar?.remove();bar=null;if(!on)return;bar=document.createElement('div');bar.id='fbar';bar.setAttribute('role','status');bar.innerHTML='Нажмите на место, которое нужно переделать. Можно сначала повернуться.<div><button type="button">Обо всей базе</button><button type="button">Отмена</button></div>';const[a,b]=bar.querySelectorAll('button');a.onclick=()=>{setPick(false);open(null)};b.onclick=()=>setPick(false);document.body.append(bar)}
function close(){box?.remove();box=null;pin.visible=false}
function showPin(p){pin.position.copy(p);pin.visible=true;pin.userData.t=1}
function open(hit,x,y){close();setPick(false);const d=hit?describe(hit):{title:'Вся база',lines:[]};if(d.p)showPin(d.p);const link=viewLink(d.p);
  box=document.createElement('form');box.id='fbox';box.innerHTML='<h2>Что здесь переделать?</h2><p></p><textarea aria-label="Комментарий" placeholder="Например: сдвинуть дверь, сделать окно шире, убрать стену"></textarea><input aria-label="Ваше имя" placeholder="Ваше имя" autocomplete="given-name"><div><button type="button">Отмена</button><button id="fsend">Отправить</button></div>';
  box.querySelector('p').textContent=d.title;document.body.append(box);const w=box.offsetWidth,h=box.offsetHeight,cl=(v,m)=>Math.max(12,Math.min(m,v));box.style.left=(x==null?(innerWidth-w)/2:cl(x+18,innerWidth-w-12))+'px';box.style.top=(innerWidth<600?12:x==null?(innerHeight-h)/2:cl(y+18,innerHeight-h-12))+'px';
  const ta=box.querySelector('textarea'),nm=box.querySelector('input'),send=box.querySelector('#fsend');try{nm.value=localStorage.getItem(NK)||''}catch(e){}ta.focus();box.querySelector('button').onclick=close;
  box.onsubmit=e=>{e.preventDefault();const c=ta.value.trim();if(!c){ta.focus();return}const i={t:Date.now(),comment:'[КОШ] '+c,place:['КОШ, 3D-модель базы',d.title,...d.lines,'Открыть это место: '+link].join('\n'),tech:[location.origin+location.pathname,new Date().toISOString(),navigator.userAgent,'окно '+innerWidth+'×'+innerHeight].join('\n'),name:nm.value.trim()};
    try{localStorage.setItem(NK,i.name)}catch(e){}save([...load(),i]);send.disabled=true;send.textContent='Отправляем…';const me=box,done=t=>{if(box!==me)return;box.innerHTML='<h2></h2><p style="margin:0"></p>';box.firstChild.textContent=t[0];box.lastChild.textContent=t[1];setTimeout(()=>{if(box===me)close()},t[2])};
    post(i).then(()=>{drop(i.t);done(['Спасибо!','Комментарий отправлен Павлу.',2200])}).catch(()=>done(['Пока нет связи','Комментарий сохранён и уйдёт, когда вы снова откроете эту страницу с интернетом.',4500]))}}
// первое касание места в режиме выбора (вызывается из tap)
window.koshPick=e=>{if(!document.body.classList.contains('pick'))return false;const h=pick(e.clientX,e.clientY);if(h)open(h,e.clientX,e.clientY);return true};
let st=null,mv=false;const reset=()=>{st=null;btn.classList.remove('drag');btn.style.cssText=''};
btn.addEventListener('pointerdown',e=>{st=[e.clientX,e.clientY];mv=false;btn.setPointerCapture(e.pointerId)});
btn.addEventListener('pointermove',e=>{if(!st||!mv&&Math.abs(e.clientX-st[0])+Math.abs(e.clientY-st[1])<8)return;if(!mv){mv=true;setPick(false);close();btn.classList.add('drag')}btn.style.left=e.clientX-27+'px';btn.style.top=e.clientY-27+'px';btn.style.right=btn.style.bottom='auto'});
btn.addEventListener('pointerup',e=>{if(!st)return;reset();if(mv){const h=pick(e.clientX,e.clientY);h?open(h,e.clientX,e.clientY):setPick(true)}});btn.addEventListener('pointercancel',reset);
btn.addEventListener('click',()=>{if(mv){mv=false;return}close();setPick(!document.body.classList.contains('pick'))});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(box||bar)){e.stopImmediatePropagation();close();setPick(false)}},true);
// размер метки не зависит от расстояния
window.koshPin=()=>{if(pin.visible)pin.scale.setScalar(Math.max(.02,pin.position.distanceTo(cam.position)*.011))};
// ссылка из комментария открывает тот же вид
{const q=new URLSearchParams(location.search),a=(q.get('place')||'').split('_'),n=a.slice(1).map(Number);if(n.length>=5&&n.every(isFinite)){if(a[0]==='w'){[me.x,me.y,me.z,me.yaw,me.pit]=n;me.ty=me.yaw;me.tp=me.pit;setMode('walk')}else if(a[0]==='m'&&n.length===7){setMode('map');applyCut([0,1,2].includes(n[6])?n[6]:0);orbT.t.set(n[0],n[1],n[2]);[orbT.th,orbT.ph,orbT.d]=n.slice(3,6);orb.t.copy(orbT.t);orb.th=orbT.th;orb.ph=orbT.ph;orb.d=orbT.d}
  const p=(q.get('pin')||'').split('_').map(Number);if(p.length===3&&p.every(isFinite))showPin(V(...p))}}
}
