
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

// El desplazamiento vertical queda libre para navegar en el móvil.
for (const scene of document.querySelectorAll('.scene')) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let timeout;
  function reset() {
    scene.style.removeProperty('--mx');
    scene.style.removeProperty('--my');
    scene.classList.remove('tracking');
  }
  function move(event) {
    if (reduce.matches || !event.isPrimary) return;
    clearTimeout(timeout);
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    const range = Math.min(88, bounds.width * .18);
    scene.classList.add('tracking');
    scene.style.setProperty('--mx', x * range + 'px');
    scene.style.setProperty('--my', y * range + 'px');
  }
  scene.addEventListener('pointerdown', move);
  scene.addEventListener('pointermove', move);
  scene.addEventListener('pointerleave', e => { if(e.pointerType !== 'touch') reset() });
  scene.addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse') timeout = setTimeout(reset, 380);
  });
  scene.addEventListener('pointercancel',reset);
}

for (const group of document.querySelectorAll('.topics')) {
  const triggers = [...group.querySelectorAll('button')];
  const detail = group.querySelector('.info');
  let pending;
  function select(active) {
    clearTimeout(pending);
    triggers.forEach(button => {
      const open = button === active;
      button.setAttribute('aria-expanded', String(open));
      const text = document.getElementById(button.getAttribute('aria-controls'));
      text.setAttribute('aria-hidden', String(!open));
      text.toggleAttribute('inert',!open);
    });
    detail.classList.toggle('opened', !!active);
    // Si el texto aparece más abajo que la pantalla, muestra solo lo necesario.
    if (active) {
      const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
      pending = setTimeout(() => {
        const bounds = detail.getBoundingClientRect();
        const room = group.getBoundingClientRect().top - document.querySelector('header').offsetHeight - 18;
        const offset = Math.min(bounds.top + detail.firstElementChild.scrollHeight + 36 - (window.visualViewport?.height ?? innerHeight), room);
        if (offset > 0 && bounds.top < innerHeight + 140) {
          window.scrollBy({top: offset,behavior: instant ? 'instant' : 'smooth'});
        }
      }, instant ? 0 : 100);
    }
  }
  for (const button of triggers) {
    button.addEventListener('click', () => {
      select(button.getAttribute('aria-expanded') === 'true' ? null : button);
    });
  }
  group.addEventListener('keydown', e => {
    if(e.key === 'Escape') select(null);
  });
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
