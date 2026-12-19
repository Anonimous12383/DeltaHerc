
(function(){
var c=document.getElementById('sky'),x=c.getContext('2d'),S=[],W,H;
function size(){W=c.width=innerWidth;H=c.height=innerHeight;S=[];for(var i=0;i<170;i++)S.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.2,z:Math.random()*.8+.1,t:Math.random()*6})}
function draw(t){x.clearRect(0,0,W,H);var sy=scrollY;
 for(var i=0;i<S.length;i++){var s=S[i],y=((s.y-sy*s.z*.4)%H+H)%H;
  x.globalAlpha=.45+.45*Math.sin(t/900+s.t);
  x.fillStyle=s.r>1.2?'#9fb8ff':'#fff';x.beginPath();x.arc(s.x,y,s.r,0,6.3);x.fill()}
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)requestAnimationFrame(draw)}
size();addEventListener('resize',size);requestAnimationFrame(draw);


const bar=document.querySelector('#bar'), active=document.querySelector('main section').id;
function tick(){
bar.style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
document.body.classList.toggle('away',scrollY>60);
let id=active; if(active==='inicio') for(const key of ['rover','equipo','contacto']) if(document.getElementById(key).getBoundingClientRect().top<innerHeight*.42) id=key;
for(let a of document.querySelectorAll('nav a'))a.classList.toggle('on',(active==='inicio' && a.hash==='#'+id) || a.getAttribute('href')===active+'.html');
document.querySelector('#ddb').classList.toggle('on',active!=='inicio');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let a of document.querySelectorAll('.planet')){
let r=a.parentElement.getBoundingClientRect(),v=(r.top+r.height/2-innerHeight/2)/innerHeight;
a.style.transform='translateY('+(-v*Number(a.dataset.sp||0)*300)+'px) rotate('+(-v*14)+'deg)'}}
tick();addEventListener('scroll',tick,{passive:true});
var dd=document.getElementById('dd'),db=document.getElementById('ddb');
function setDD(o){dd.classList.toggle('open',o);db.setAttribute('aria-expanded',o)}
db.addEventListener('click',function(e){e.stopPropagation();setDD(!dd.classList.contains('open'))});
document.addEventListener('click',function(){setDD(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')setDD(false)});
})();

for (const scene of document.querySelectorAll('.scene')) {
  const label = scene.querySelector('strong');
  const original = label.textContent;
  const reset = () => {
    scene.style.removeProperty('--mx');
    scene.style.removeProperty('--my');
  };
  scene.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = scene.getBoundingClientRect();
    scene.style.setProperty('--mx', (event.clientX-r.left-r.width/2)*.1+'px');
    scene.style.setProperty('--my', (event.clientY-r.top-r.height/2)*.1+'px');
  });
  scene.addEventListener('pointerleave', reset);
  function expand(on) {
    reset();
    scene.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Volver a la órbita' : original;
  }
  scene.addEventListener('click', () => expand(scene.getAttribute('aria-pressed') !== 'true'));
  scene.addEventListener('keydown', e => { if (e.key === 'Escape') expand(false); });
}

// Plan del rover. Fechas locales de Santo Domingo, en formato AAAA-MM-DD.
const metaRover = '2027-04-01';
const planRover = [
 ['2026-12-18','Dic','Diseño','¿Qué piezas necesitamos fabricar y cuáles podemos conseguir aquí? Empezamos por revisar los planos y la lista de materiales.'],
 ['2027-01-01','Ene','Fabricación','Queremos llevar los planos al taller y comprobar las medidas de las piezas antes de unirlas.'],
 ['2027-02-01','Feb','Montaje','El siguiente paso es armar el chasis, montar las ruedas y comprobar que podamos girar y frenar sin problemas.'],
 ['2027-03-01','Mar','Pruebas','La idea es probar el rover en terreno irregular, anotar dónde se atasca y volver al taller con una lista de ajustes.'],
 [metaRover,'Abr','Meta de abril','Nuestro objetivo es tener el rover armado y probado. Aquí compartiremos cómo nos fue.']
].map(([date,month,title,text])=>({time: Date.parse(date+'T00:00:00-04:00'),month,title,text}));
function tiempoRover(now){
 const start=planRover[0].time, end=planRover[4].time;
 const seconds=Math.max(0,Math.ceil((end-now)/1000));
 const step=Math.max(0,planRover.filter(item=>now>=item.time).length-1);
 const next=planRover[step+1], here=planRover[step].time;
 const fraction=next?Math.max(0,(now-here)/(next.time-here)):0;
 return {step,position:25*(step+fraction),parts:[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]};
}
const panel=document.querySelector('#rover');
if(panel){
 const digits=panel.querySelectorAll('.clock b');
 const date=new Intl.DateTimeFormat('es-DO',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Santo_Domingo'}).format(planRover[4].time);
 let last=-1;
 function show(i){
   const item=planRover[i];
   panel.querySelector('#story').textContent=item.title+' · '+item.text;
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 }
 const buttons=planRover.map((item,i)=>{
   const b=document.createElement('button');
   b.textContent=['18 dic','Ene','Feb','Mar','Abr'][i];
   b.setAttribute('aria-label',item.month+' · '+item.title);
   b.addEventListener('click',()=>show(i));
   panel.querySelector('.stops').append(b);
   return b;
 });
 function update(){
   const {step,position,parts}=tiempoRover(Date.now());
   panel.style.setProperty('--at',position+'%');
   digits.forEach((b,i)=>{const val=String(parts[i]).padStart(2,'0');if(b.textContent!==val)b.textContent=val});
   if(step!==last){
     last=step;
     buttons.forEach((b,i)=>i===step?b.setAttribute('aria-current','date'):b.removeAttribute('aria-current'));
     panel.querySelector('#estado').textContent=step===4?'Nuestro rover':'En construcción';
     panel.querySelector('#meta').textContent=step===4?'Fin del calendario previsto · '+date:'Cuenta regresiva al '+date;
     show(step);
   }
 }
 update();setInterval(update,1000);
}
