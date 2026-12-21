const $ = selector => document.querySelector(selector);
const nav = $('#nav');
const mobile = $('#mobile');
const dropdown = $('#dd');
const trigger = $('#ddb');
const home = document.body.classList.contains('home');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function setTeams(open) {
  dropdown.classList.toggle('open',open);
  trigger.setAttribute('aria-expanded',String(open));
}
function setNav(open) {
  nav.classList.toggle('open',open);
  mobile.setAttribute('aria-expanded',String(open));
  if(!open) setTeams(false);
}
mobile.addEventListener('click',()=>setNav(!nav.classList.contains('open')));
trigger.addEventListener('click',()=>setTeams(!dropdown.classList.contains('open')));
document.addEventListener('click',e=>{
  if(e.target.closest('a') || !e.target.closest('header')) setNav(false);
});
document.addEventListener('focusin',e=>{
  if(!dropdown.contains(e.target)) setTeams(false);
  if(!e.target.closest('header')) setNav(false);
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(dropdown.classList.contains('open')){setTeams(false);trigger.focus()}
  else if(nav.classList.contains('open')){setNav(false);mobile.focus()}
});
matchMedia('(max-width:820px)').addEventListener('change',()=>setNav(false));
const sections = ['inicio','rover','equipo','contacto'];
let previous;
function highlight(){
  const id = home ? sections.filter(key=>document.getElementById(key).getBoundingClientRect().top<=innerHeight*.38).pop() || 'inicio' : $('.area').id;
  const active = home && Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-1 ? 'contacto' : id;
  if(previous===active) return;
  previous=active;
  for(const a of nav.querySelectorAll('a')){
    const on = a.getAttribute('href')===(home?'#'+active:active+'.html');
    a.classList.toggle('on',on);
    if(on)a.setAttribute('aria-current',home?'location':'page');
    else a.removeAttribute('aria-current');
  }
  trigger.classList.toggle('on',!home);
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
highlight();

const sky=$('#sky'), ctx=sky.getContext('2d');
function stars(){
  const scale=Math.min(devicePixelRatio,2);
  sky.width=innerWidth*scale; sky.height=innerHeight*scale;
  ctx.scale(scale,scale);
  for(let i=0;i<innerWidth*innerHeight/7300;i++){
    ctx.fillStyle='rgba(172,197,255,'+(Math.random()*.65+.15)+')';
    ctx.beginPath(); ctx.arc(Math.random()*innerWidth,Math.random()*innerHeight,Math.random()*.9+.2,0,Math.PI*2);ctx.fill();
  }
}
stars();
let resizeTimer;
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(stars,200)});
if (home) {
  const frame = $('.portrait');
  const photo = frame.querySelector('.team');
  const orbit = frame.querySelector('.arc');
  const star = orbit.querySelector('.spark');
  const header = $('header');
  const ship = $('.flight');
  const hero = $('#inicio');
  const clamp = n => Math.min(1, Math.max(0, n));
  let drawing = false;

  function paintScroll() {
    drawing = false;
    if (reduced.matches) return;
    // La referencia se queda quieta. Solo se mueven la foto y la órbita.
    const box = frame.getBoundingClientRect();
    const top = header.offsetHeight;
    const height = Math.max(1, innerHeight - top);
    const travel = clamp((innerHeight - box.top) / (height + box.height));
    const center = travel * 2 - 1;
    const entry = clamp(travel / .48);
    const ease = 1 - (1 - entry) ** 2;
    const lift = Math.min(box.width * .07, 42);
    const angle = (134 + 102 * travel) * Math.PI / 180;
    const x = Math.cos(angle) * orbit.clientWidth * .5;
    const y = Math.sin(angle) * orbit.clientHeight * .5;
    const departure = clamp((top - hero.getBoundingClientRect().top) / hero.offsetHeight);

    photo.style.transform = `translate3d(0,${-center * lift}px,0) rotate(${center * 5}deg) scale(${.88 + ease * .12})`;
    orbit.style.transform = `rotate(${-14 - 12 * center}deg)`;
    star.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${travel * 150}deg)`;
    ship.style.translate = `${departure * 10}% ${-departure * 18}%`;
  }

  function scheduleScroll() {
    if (drawing || reduced.matches) return;
    drawing = true;
    requestAnimationFrame(paintScroll);
  }

  function syncMotion() {
    if (reduced.matches) {
      for (const el of [photo, orbit, star]) el.style.removeProperty('transform');
      ship.style.removeProperty('translate');
    } else {
      scheduleScroll();
    }
  }

  addEventListener('scroll', scheduleScroll, {passive:true});
  addEventListener('resize', scheduleScroll);
  addEventListener('pageshow', scheduleScroll);
  reduced.addEventListener('change', syncMotion);
  if ('ResizeObserver' in window) {
    const layout = new ResizeObserver(scheduleScroll);
    for (const el of [hero, frame, $('#rover')]) layout.observe(el);
  }
  syncMotion();
}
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
   const title=document.createElement('strong');
   title.textContent=item.title;
   panel.querySelector('#story').replaceChildren(title,document.createTextNode(item.text));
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
