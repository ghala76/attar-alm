'use strict';
const $ = s => document.querySelector(s);
if (!window.THREE) { $('#start p').textContent = 'تعذر تحميل المكتبة ثلاثية الأبعاد. تحقق من الاتصال ثم أعد تحميل الصفحة.'; throw new Error('three'); }
const T = THREE, canvas = $('#c');
const renderer = new T.WebGLRenderer({canvas, antialias:devicePixelRatio<2, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
const scene = new T.Scene(); scene.background = new T.Color('#1d130c');
const camera = new T.PerspectiveCamera(68, 1, .1, 100); camera.rotation.order = 'YXZ';
scene.add(new T.HemisphereLight('#fff0d8', '#4a3322', .75));
const lamp = (x,y,z,i,d) => { const l = new T.PointLight('#ffbd6b', i, d); l.position.set(x,y,z); scene.add(l); };
lamp(-9,5.5,-7,.8,18); lamp(0,5,7,.6,14); lamp(3,4,-8,.3,12); lamp(16,4,-8,.3,12);

/* ---------- رسم الخامات ---------- */
function tex(w,h,draw,rx,ry){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c); if(rx){t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(rx,ry);} return t; }
const rnd = n => Math.random()*n;
const stone = (g,w,h) => { g.fillStyle='#4d3b2c'; g.fillRect(0,0,w,h);
  for(let y=0,r=0;y<h;y+=32,r++) for(let x=-(r%2)*30;x<w;){ const s=34+rnd(36); g.fillStyle=`hsl(${25+rnd(14)},${18+rnd(16)}%,${36+rnd(22)}%)`; g.fillRect(x+2,y+2,s-4,28); x+=s; } };
const frieze = (g,w,h) => { g.fillStyle='#f0e2c4'; g.fillRect(0,0,w,h);
  const tri=(x,y,d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+32,y+d);g.lineTo(x+64,y);g.fill();};
  tri(0,60,-52,'#a92f24'); tri(32,4,52,'#22633f'); tri(-32,4,52,'#22633f'); tri(16,60,-24,'#1c1410'); };
const marble = (g,w,h) => { g.fillStyle='#cdb595'; g.fillRect(0,0,w,h); g.strokeStyle='#a88f70'; g.lineWidth=4; g.strokeRect(0,0,w,h);
  for(let i=0;i<90;i++){g.fillStyle=`rgba(110,80,50,${rnd(.15)})`;g.fillRect(rnd(w),rnd(h),rnd(9),3);} };
const mat = (o) => new T.MeshLambertMaterial(o);
const MC = {}; const M = c => MC[c] || (MC[c]=mat({color:c}));
const wood = M('#5a351d'), dark = M('#2a1b11'), gold = new T.MeshBasicMaterial({color:'#ffd27a'}), fabric = M('#b8a080'), red = M('#8e2d22');
function box(w,h,d,m,x,y,z,p=scene){ const b=new T.Mesh(new T.BoxGeometry(w,h,d),m); b.position.set(x,y,z); p.add(b); return b; }

/* ---------- المبنى ---------- */
const solids = []; // [x1,x2,z1,z2]
const block = (x,z,w,d) => solids.push([x-w/2,x+w/2,z-d/2,z+d/2]);
function wall(x1,z1,x2,z2){ const w=Math.abs(x2-x1)||.5, d=Math.abs(z2-z1)||.5, x=(x1+x2)/2, z=(z1+z2)/2, len=Math.max(w,d);
  box(w,7,d,mat({map:tex(256,256,stone,len/4,1.75)}),x,3.5,z); block(x,z,w,d);
  box(w+.06,.55,d+.06,mat({map:tex(64,64,frieze,len/.55,1),emissive:'#221'}),x,6.2,z);
  box(w+.1,.25,d+.1,wood,x,6.9,z); }
wall(-18,-14,.8,-14); wall(3.2,-14,18,-14); wall(-18,-14,-18,2); wall(18,-14,18,2);
wall(-18,2,-6,2); wall(-2,2,18,2);
wall(0,-14,0,-4); wall(0,0,0,2);
wall(-7,2,-7,12); wall(7,2,7,12); wall(-7,12,-2,12); wall(2,12,7,12);
block(0,12.4,4,.5); box(4,2,.5,M('#5a4532'),0,6,12); box(2.4,3,.5,M('#5a4532'),2,5.5,-14);
const floor=new T.Mesh(new T.PlaneGeometry(36,28),mat({map:tex(128,128,marble,24,19)})); floor.rotation.x=-Math.PI/2; floor.position.z=-1; scene.add(floor);
const roof=new T.Mesh(new T.PlaneGeometry(36,28),M('#33231a')); roof.rotation.x=Math.PI/2; roof.position.set(0,7,-1); scene.add(roof);
for(const [x,z] of [[-6.4,2],[-1.6,2],[0,-4.4],[0,.4],[.5,-13.8],[3.5,-13.8]]){ box(.8,7,.8,wood,x,3.5,z); box(.9,.2,.9,gold,x,4.4,z); }
for(const z of [-12.6,-6,0]) for(const x of [-17.7,17.7]){ box(.15,.7,.3,gold,x,3.6,z); box(.2,.1,.5,dark,x,4,z); }
for(const x of [4.2,16.8]) box(.9,4,.5,dark,x,2,-13.5);
for(const [x,z] of [[-17,-13],[-1,-13],[-17,1],[17,1],[-6,11],[6,11],[-6,3],[6,3]]){
  box(.6,.7,.6,M('#8a5b36'),x,.35,z); const l=new T.Mesh(new T.ConeGeometry(.55,1.4,7),M('#2f6b3a')); l.position.set(x,1.4,z); scene.add(l); block(x,z,.6,.6); }

/* ---------- اللوحات ---------- */
const clickable = [];
const badges=[];
function badge(x,y,z,data,label,w=1.1,h=.42){ const c=document.createElement('canvas'); c.width=330; c.height=126; const g=c.getContext('2d'), r=60;
  g.fillStyle='#e8c07a'; g.strokeStyle='#3b2616'; g.lineWidth=6; g.beginPath(); g.arc(r+3,63,r,Math.PI/2,Math.PI*1.5); g.arc(327-r,63,r,-Math.PI/2,Math.PI/2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#2a1c12'; g.font='bold 52px Tahoma'; g.textAlign='center'; g.direction='rtl'; g.fillText(label,165,82);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)})); s.scale.set(w,h,1); s.position.set(x,y,z); s.userData=data; s.base=[w,h]; badges.push(s); clickable.push(s); return s; }
function badgeFor(m,w,h){ const a=m.rotation.y, k=w/2-.65; scene.add(badge(m.position.x+Math.cos(a)*k+Math.sin(a)*.1, m.position.y+h/2-.3, m.position.z-Math.sin(a)*k+Math.cos(a)*.1, m.userData,'ⓘ معلومات')); }
function wrap(g,text,x,y,max,lh){ let line=''; for(const w of text.split(' ')){ if(line && g.measureText(line+w).width>max){g.fillText(line,x,y);y+=lh;line='';} line+=w+' '; } g.fillText(line,x,y); }
function village(g,x,y,w,h){ const s=g.createLinearGradient(0,y,0,y+h); s.addColorStop(0,'#7fb2dc'); s.addColorStop(1,'#f2d7a8'); g.fillStyle=s; g.fillRect(x,y,w,h);
  g.fillStyle='#6d6478'; g.beginPath(); g.moveTo(x,y+h*.6); [.2,.28,.45,.25,.4,.18].forEach((v,i)=>g.lineTo(x+w*i/5,y+h*v)); g.lineTo(x+w,y+h); g.lineTo(x,y+h); g.fill();
  g.fillStyle='#4d6a3d'; g.fillRect(x,y+h*.72,w,h*.28);
  for(let r=0;r<3;r++) for(let i=0;i<7-r;i++){ const bw=w/11, bx=x+w*.06+i*w/7.6+r*w/18, bh=h*(.2+((i*7+r*3)%5)*.035), by=y+h*(.7+r*.13)-bh;
    g.fillStyle=['#a9805a','#8d6a4c','#bf9a70'][(i+r)%3]; g.fillRect(bx,by,bw,bh); g.fillStyle='#f4ead6';
    for(let k=by+8;k<by+bh-8;k+=h*.07){ g.fillRect(bx+bw*.15,k,bw*.2,h*.03); g.fillRect(bx+bw*.62,k,bw*.2,h*.03); } g.fillRect(bx,by,bw,4); } }
function board(title,body,x,y,z,ry,w,h,art,img){
  const W=1024,H=Math.round(1024*h/w);
  const paint = pic => tex(W,H,g=>{ g.fillStyle='#f3e5c8'; g.fillRect(0,0,W,H); g.strokeStyle='#8e2d22'; g.lineWidth=18; g.strokeRect(9,9,W-18,H-18);
    g.direction='rtl'; g.textAlign='center'; g.fillStyle='#3b2616';
    if(art){ if(pic) g.drawImage(pic,40,40,W-80,H-200); else village(g,40,40,W-80,H-200);
      g.fillStyle='#3b2616'; g.font='bold 58px Tahoma'; g.fillText(title,W/2,H-90); g.font='34px Tahoma'; g.fillText(body,W/2,H-38); }
    else { g.font='bold 66px Tahoma'; g.fillText(title,W/2,110); g.font='40px Tahoma'; wrap(g,body,W/2,200,W-110,66); } });
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:paint(),color:'#ddd'}));
  m.position.set(x,y,z); m.rotation.y=ry; m.userData={title,body}; scene.add(m); clickable.push(m); if(title!=='جولة واقعية')badgeFor(m,w,h);
  if(img){ const p=new Image(); p.onload=()=>{m.material.map=paint(p);}; p.src='images/'+img; }
}
board('عن رجال ألمع','رجال ألمع قرية تاريخية في جنوب المملكة العربية السعودية، تمتاز بعمارتها الحجرية والطينية والخشبية وتفاصيلها المتدرجة. وتكشف زخارفها وفنونها التقليدية عن علاقة السكان بالمكان، وعن ذاكرة ثقافية تشكلت عبر البيوت والحصون والألوان والعادات المتوارثة.',-6.73,3,7,Math.PI/2,5,3.8);
board('عمارة رجال ألمع','تحكي عمارة رجال ألمع تاريخ المكان وحياة الأجداد من خلال مبانٍ متدرجة وحصون وبيوت شُيّدت من الحجر والطين والخشب. وتظهر في النوافذ والأبواب وتوزيع الكتل المعمارية قدرة السكان على بناء بيئة متناسقة مع طبيعة المنطقة واحتياجات الحياة اليومية.',-17.72,3,-9,Math.PI/2,5,3.8);

/* ---------- صور المعرض ---------- */
const IMG=n=>'images/p'+n+'.jpg';
function pic(n,title,body,x,y,z,ry,w,h){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:'#6b5238'}));
  m.position.set(x,y,z); m.rotation.y=ry; m.userData={title,body,img:IMG(n)}; scene.add(m); clickable.push(m); if(title!=='لوحة الترحيب')badgeFor(m,w,h);
  new T.TextureLoader().load(IMG(n),t=>{t.minFilter=T.LinearFilter; m.material.map=t; m.material.color.set('#ffffff'); m.material.needsUpdate=true;});
  const l=new T.Mesh(new T.PlaneGeometry(Math.min(w,3.6),.45),new T.MeshBasicMaterial({map:tex(768,96,g=>{g.fillStyle='#f3e5c8';g.fillRect(0,0,768,96);g.fillStyle='#3b2616';g.font='bold 44px Tahoma';g.textAlign='center';g.direction='rtl';g.fillText(title,384,64,740);})}));
  l.position.set(x,y-h/2-.35,z); l.rotation.y=ry; scene.add(l); }
pic(2,'لوحة الترحيب','يا مرحبًا وأهلًا وسهلًا بمن لفانا',4.4,3.1,2.27,0,4.4,3.12);
pic(4,'فن القط العسيري - عزيزة الغماز','لوحة فنية مستوحاة من فن القط العسيري للفنانة التشكيلية والحرفية السعودية عزيزة الغماز؛ يجمع العمل بين التناظر الهندسي في المنتصف والإطارات المتدرجة حوله بألوان متباينة تبرز دقة الخطوط والوحدات الزخرفية. وقد زيّنت مباني رجال ألمع من الداخل بنقش القط العسيري.',-14.5,3.2,-13.72,0,3.9,3.9);
pic(5,'بيوت رجال ألمع - سامية المهدلي','من أعمال الفنانة التشكيلية السعودية سامية المهدلي، تجسد اللوحة المباني الحجرية التاريخية في قرية رجال ألمع التراثية بمنطقة عسير، وتبرز تكويناتها المعمارية المتراصة ذات الطوابق المتعددة.',-9.4,3.2,-13.72,0,3,3.9);
pic(6,'رجال ألمع - فاطمة وليد الشمري','تحتفي اللوحة بجماليات الموروث الشعبي وروح المكان، حيث تتجلى الحيوية في حركة الراقصين وأزيائهم التراثية الزاهية أمام المباني الحجرية وأشجار النخيل.',-4.4,3.2,-13.72,0,3.7,3.9);
board('جولة واقعية','ستكونون في جولة واقعية داخل رجال ألمع، نتمنى أن تستمتعوا بها.',17.73,3.2,-9,-Math.PI/2,4.2,2.6);
pic(3,'حكاية رجال ألمع','رجال ألمع.. حكاية حجر وبشر، وإرث يتجدد.',.27,3.2,-9.5,Math.PI/2,4.6,3.25);

/* ---------- المجسم المركزي ---------- */
const model=new T.Group(); model.position.set(-9,0,-7); scene.add(model); block(-9,-7,6,6);
const cyl=(r,h,m,y)=>{const c=new T.Mesh(new T.CylinderGeometry(r,r,h,8),m);c.position.y=y;model.add(c);};
cyl(3.1,.8,wood,.4); cyl(2.9,.12,M('#66743f'),.86); cyl(3.14,.08,gold,.72);
for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ if(Math.abs(i)+Math.abs(j)>3) continue;
  const h=.45+(2-j)*.2+((i*i+j*3+9)%3)*.15, x=i*.85, z=j*.85;
  box(.55,h,.55,M(['#a57c55','#8a6546','#b8956c'][(i+j+6)%3]),x,.9+h/2,z,model); box(.62,.08,.62,dark,x,.94+h,z,model);
  for(let y=1.1;y<.8+h;y+=.28) for(const o of [-.13,.13]) box(.09,.12,.02,M('#f4ead6'),x+o,y,z+.285,model); }
[['المباني المتدرجة','مبانٍ متدرجة تُظهر قدرة السكان على بناء بيئة متناسقة مع طبيعة المنطقة.',0,2.9,-1.7],
 ['الحصون والبيوت','حصون وبيوت شُيّدت من الحجر والطين والخشب، تحكي تاريخ المكان وحياة الأجداد.',-1.7,2.4,0],
 ['النوافذ والأبواب','تظهر في النوافذ والأبواب وتوزيع الكتل المعمارية ملاءمة البناء لاحتياجات الحياة اليومية.',.85,2.2,1.7]
].forEach(([title,body,x,y,z])=>model.add(badge(x,y,z,{title,body},'اضغط هنا',1.3,.5)));

const ABOUT={title:'مجسم رجال ألمع',body:'قرية تراثية في منطقة عسير تتميز ببيوتها الحجرية متعددة الطوابق ونوافذها الملونة وزخارفها الجميلة، تحكي مبانيها تاريخ المنطقة وتعكس مهارة أهلها في البناء باستخدام الحجر والطين والخشب.'};
model.children.forEach(o=>{ if(!clickable.includes(o)){ o.userData=ABOUT; clickable.push(o); } });

/* ---------- الاستقبال ---------- */
box(3.4,1.1,.9,wood,0,.55,4.2); block(0,4.2,3.4,.9); box(.8,.5,.08,dark,0,1.4,4.2);
box(4.6,.02,3,red,0,.02,8.6); box(3.8,.02,2.2,M('#d9b77c'),0,.035,8.6); box(3.4,.02,1.8,red,0,.05,8.6);
for(const x of [-1,1]) box(1.95,4.5,.2,wood,x,2.25,12);

/* ---------- السينما ---------- */
for(let r=0;r<3;r++){ const z=-6+r*2.2, base=r*.18;
  box(10.8,.1+base,1.8,wood,10,(.1+base)/2,z);
  box(10.8,.05,.05,gold,10,.1+base,z+.9);
  for(let i=0;i<8;i++){ const x=5.6+i*1.26;
    box(1,.35,.85,fabric,x,base+.55,z); box(1,1,.22,fabric,x,base+1.1,z+.45);
    box(.8,.18,.02,red,x,base+1.1,z+.57);
    for(const o of [-.56,.56]) box(.12,.6,.9,wood,x+o,base+.55,z); } }
block(10,-3.8,10.8,6.2);
for(const x of [4.7,15.3]) for(let z=-11;z<2;z+=1.5) box(.12,.04,.5,gold,x,.03,z);
const SW=9.6, SH=5.4, SX=10, SY=3.15, SZ=-13.68;
box(SW+.4,SH+.4,.15,dark,SX,SY,SZ-.09);
const poster=new T.Mesh(new T.PlaneGeometry(SW,SH),new T.MeshBasicMaterial({map:tex(1024,576,g=>{village(g,0,0,1024,576); g.fillStyle='#000a'; g.fillRect(262,230,500,110); g.fillStyle='#fff'; g.font='bold 54px Tahoma'; g.textAlign='center'; g.direction='rtl'; g.fillText('▶ شاهد التجربة',512,305);})}));
poster.position.set(SX,SY,SZ); poster.userData={watch:true}; scene.add(poster); clickable.push(poster);
box(1.1,.4,.9,dark,10,6.3,-6);

function sign(text,x,y,z,ry){ const m=new T.Mesh(new T.PlaneGeometry(2.6,.65),new T.MeshBasicMaterial({map:tex(512,128,g=>{g.fillStyle='#f3e5c8';g.fillRect(0,0,512,128);g.fillStyle='#3b2616';g.font='bold 54px Tahoma';g.textAlign='center';g.direction='rtl';g.fillText(text,256,84);})})); m.position.set(x,y,z); m.rotation.y=ry||0; scene.add(m); }
sign('الغرفة الأولى ←',-4,5,2.27); sign('السينما التراثية ←',-.27,5,-2,-Math.PI/2); sign('المخرج',2,4.6,-13.7);
box(2.4,4,.1,M('#15100c'),2,2,-14.1); block(2,-14.2,2.4,.4); box(.15,4,1,wood,.9,2,-14.4);

/* ---------- الحركة ---------- */
let yaw=0, pitch=0, path=[], spin=false, watching=false;
const pos=new T.Vector3(0,2.2,10.5), keys={};
const blocked=(x,z)=>solids.some(([a,b,c,d])=>x>a-.35&&x<b+.35&&z>c-.35&&z<d+.35);
const nodes=[[0,10.5],[-4,6],[-4,0],[-7,-1],[-3,-2],[2,-2],[2,-12]];
const stops=[[0,0],[3,.35],[5,-.55],[6,0]]; // [نقطة, اتجاه]
const clear=(a,b)=>{ for(let i=1;i<=30;i++) if(blocked(a[0]+(b[0]-a[0])*i/30,a[1]+(b[1]-a[1])*i/30)) return false; return true; };
function goTo(s){ const [end,face]=stops[s], here=[pos.x,pos.z]; let from=-1,best=1e9;
  nodes.forEach((n,i)=>{const d=Math.hypot(n[0]-pos.x,n[1]-pos.z)+Math.abs(i-end)*.01; if(d<best&&clear(here,n)){best=d;from=i;}});
  path=[]; if(from<0){pos.set(nodes[end][0],2.2,nodes[end][1]);} else for(let i=from;;i+=Math.sign(end-i)){path.push(nodes[i]); if(i===end)break;}
  path.face=face; closeCard(); }
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>goTo(+b.dataset.s));
const codes={KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
addEventListener('keydown',e=>{ if(codes[e.code]){keys[codes[e.code]]=1;e.preventDefault();} if(e.key==='Escape'){closeCard();leave();} });
addEventListener('keyup',e=>{ keys[codes[e.code]]=0; });
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
document.querySelectorAll('[data-k]').forEach(b=>{ b.onpointerdown=e=>{e.preventDefault();keys[b.dataset.k]=1;}; b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=0; b.oncontextmenu=e=>e.preventDefault(); });

let drag=null; const ray=new T.Raycaster();
canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{ if(!drag||watching)return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.m+=Math.abs(dx)+Math.abs(dy); drag.x=e.clientX; drag.y=e.clientY;
  yaw+=dx*.004; pitch=Math.max(-.7,Math.min(.7,pitch+dy*.004)); path=[]; };
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{ const tap=drag&&drag.m<14; drag=null; if(!tap||watching)return;
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:-e.clientY/innerHeight*2+1},camera);
  const hit=ray.intersectObjects(scene.children,true)[0];
  if(!hit)return; if(hit.object===floor) return walkTo(hit.point.x,hit.point.z); if(!clickable.includes(hit.object))return; const u=hit.object.userData;
  if(u.watch) return watch(); $('#card h2').textContent=u.title; $('#card p').textContent=u.body; $('#card img').hidden=!u.img; if(u.img)$('#card img').src=u.img; $('#card').hidden=false; };
function walkTo(x,z){ if(blocked(x,z))return; const pts=[[pos.x,pos.z],...nodes,[x,z]], end=pts.length-1, prev={0:-1}, q=[0];
  while(q.length){ const i=q.shift(); if(i===end)break; pts.forEach((p,j)=>{ if(!(j in prev)&&clear(pts[i],p)){prev[j]=i;q.push(j);} }); }
  if(!(end in prev))return; path=[]; for(let i=end;i>0;i=prev[i])path.unshift(pts[i]); closeCard(); }
function closeCard(){$('#card').hidden=true;}
$('#close').onclick=closeCard;
$('#go').onclick=()=>{$('#start').hidden=true;};
$('#spin').onclick=()=>{spin=!spin;$('#spin').textContent=spin?'أوقف الدوران':'أدِر المجسم';};

/* ---------- الفيديو ---------- */
const VIDEO='nJLDZ5fyYrk'; let player=null, ready=false, apiTimer;
const say=t=>$('#msg').textContent=t;
const fail=c=>{ say('تعذر تشغيل الفيديو هنا'+(c&&c.data?' (رمز '+c.data+')':'')+'، استخدم «فتح على YouTube».'); $('#big').hidden=false; };
function makePlayer(){ player=new YT.Player('yt',{videoId:VIDEO,playerVars:Object.assign({playsinline:1,rel:0},/^https?:/.test(location.protocol)?{origin:location.origin}:{}),events:{
  onReady:()=>{ready=true;clearTimeout(apiTimer);say(''); if(watching)player.playVideo(); setTimeout(()=>{ if(watching&&ready&&![1,3].includes(player.getPlayerState())) say('إذا ما بدأ الفيديو اضغطي ▶ على الشاشة، أو افتحيه على YouTube.'); },6000);},
  onStateChange:e=>{$('#play').textContent=e.data===1?'إيقاف مؤقت':'تشغيل';},
  onError:fail}}); }
function watch(){ if(watching)return; watching=true; path=[]; for(const k in keys)keys[k]=0; closeCard();
  $('#start').hidden=true; document.body.classList.add('watching'); $('#big').hidden=true; $('#screen').hidden=$('#controls').hidden=false; resize();
  if(ready) return player.playVideo();
  say('جارٍ تحميل الفيديو…'); apiTimer=setTimeout(fail,10000);
  if(player)return;
  if(window.YT&&YT.Player) return makePlayer();
  if(!$('#ytapi')){ window.onYouTubeIframeAPIReady=makePlayer; const s=document.createElement('script'); s.id='ytapi'; s.src='https://www.youtube.com/iframe_api'; s.onerror=()=>{s.remove();fail();}; document.head.append(s); } }
function leave(){ if(!watching)return; watching=false; clearTimeout(apiTimer); if(ready)player.pauseVideo();
  $('#screen').hidden=$('#controls').hidden=true; document.body.classList.remove('watching'); resize(); }
$('#watch').onclick=watch; $('#leave').onclick=leave;
$('#play').onclick=()=>{ if(!ready)return; player.getPlayerState()===1?player.pauseVideo():player.playVideo(); };
$('#replay').onclick=()=>{ if(!ready)return; player.seekTo(0,true); player.playVideo(); };

/* ---------- دمج القطع الثابتة لتسريع الرسم ---------- */
function merge(parent){ const groups=new Map();
  for(const o of [...parent.children]){ if(!o.isMesh||o===floor||(clickable.includes(o)&&o.userData!==ABOUT))continue;
    if(!groups.has(o.material))groups.set(o.material,[]); groups.get(o.material).push(o); }
  groups.forEach((list,material)=>{ if(list.length<2)return; const data={position:[],normal:[],uv:[]};
    for(const o of list){ o.updateMatrix(); const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); g.applyMatrix4(o.matrix);
      for(const k in data){const a=g.attributes[k].array; for(let i=0;i<a.length;i++)data[k].push(a[i]);} parent.remove(o); }
    const g=new T.BufferGeometry(); for(const k in data)g.setAttribute(k,new T.Float32BufferAttribute(data[k],k==='uv'?2:3));
    const m=new T.Mesh(g,material); parent.add(m); if(list[0].userData===ABOUT){m.userData=ABOUT;clickable.push(m);} }); }
merge(scene); merge(model);

/* ---------- العرض ---------- */
function resize(){ const w=innerWidth,h=innerHeight,a=w/h; renderer.setSize(w,h,false); camera.aspect=a;
  const D=9; camera.fov=watching?2*Math.atan(Math.max(SW/2/a,SH/2/.7)/D*1.04)*180/Math.PI:(a<1?78:65);
  camera.updateProjectionMatrix();
  if(watching){ const k=h/2/Math.tan(camera.fov*Math.PI/360)/D, sw=SW*k, sh=SH*k;
    Object.assign($('#screen').style,{width:sw+'px',height:sh+'px',left:(w-sw)/2+'px',top:(h-sh)/2+'px'}); } }
addEventListener('resize',resize); resize();
const names=['المدخل والاستقبال','الغرفة الأولى: العمارة والنشأة التاريخية','الغرفة الثانية: السينما التراثية','المخرج'];
const clock=new T.Clock();
renderer.setAnimationLoop(()=>{ const dt=Math.min(clock.getDelta(),.05);
  if(spin) model.rotation.y+=dt*.4;
  if(watching){ camera.position.set(SX,SY,SZ+9); camera.rotation.set(0,0,0); }
  else {
    const f=(keys.w||0)-(keys.s||0), r=(keys.d||0)-(keys.a||0);
    if(r){ path=[]; yaw-=r*1.6*dt; }
    if(f){ path=[]; const sp=4*dt, x=pos.x-Math.sin(yaw)*f*sp, z=pos.z-Math.cos(yaw)*f*sp;
      if(!blocked(x,pos.z))pos.x=x; if(!blocked(pos.x,z))pos.z=z; }
    else if(path.length){ const [tx,tz]=path[0], dx=tx-pos.x, dz=tz-pos.z, d=Math.hypot(dx,dz), step=5*dt;
      let want=path.face; if(d>step){pos.x+=dx/d*step;pos.z+=dz/d*step; want=Math.atan2(-dx,-dz);} else {pos.x=tx;pos.z=tz;path.shift();}
      if(path.length){ yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*Math.min(1,dt*5); pitch*=.9; } else if(path.face!==undefined){ yaw=path.face; } }
    camera.position.copy(pos); camera.rotation.set(pitch,yaw,0);
  }
  const area=pos.z>2?0:pos.x<0?1:(pos.z<-10&&pos.x<4)?3:2;
  if($('#area').textContent!==names[area]) $('#area').textContent=names[area];
  $('#spin').hidden=area!==1; $('#watch').hidden=area<2;
  renderer.render(scene,camera);
});
