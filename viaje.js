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
  const bottom = Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-1;
  const missionTarget = home && location.hash === '#equipo' && id === 'equipo' &&
    $('#equipo').getBoundingClientRect().top >= $('header').offsetHeight - 2;
  const reachedContact = bottom || $('#contacto').getBoundingClientRect().top <= $('header').offsetHeight + 2;
  const active = reachedContact && !missionTarget && (home || location.hash==='#contacto') ? 'contacto' : id;
  if(previous===active) return;
  previous=active;
  for(const a of nav.querySelectorAll('a')){
    const on = a.getAttribute('href')===(home || active==='contacto' ? '#'+active : active+'.html');
    a.classList.toggle('on',on);
    if(on)a.setAttribute('aria-current',home || active==='contacto' ? 'location':'page');
    else a.removeAttribute('aria-current');
  }
  trigger.classList.toggle('on', !home && active!=='contacto');
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
addEventListener('hashchange',highlight);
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
// Plan mensual. Se usa la hora de Santo Domingo, sin depender de la zona del visitante.
const metaRover = '2027-04-01';
const planRover = [
  ['2026-07-01','Julio','Punto de partida','¿Qué necesita un rover para avanzar sobre piedras y arena? Esa es la primera pregunta de nuestro recorrido.'],
  ['2026-08-01','Agosto','El equipo','Construir el rover también implica conseguir materiales, llevar las cuentas y documentar lo que hacemos. Así se conectan nuestros seis equipos.'],
  ['2026-09-01','Septiembre','El terreno','Una rueda que gira bien en el piso del taller puede patinar en la arena. El tipo de suelo nos da pistas sobre la forma y el agarre que necesitamos.'],
  ['2026-10-01','Octubre','Primeros bocetos','Con un dibujo a escala podemos comparar ideas y ver cuánto espacio queda para las ruedas cuando giran.'],
  ['2026-11-01','Noviembre','Materiales','Al elegir una pieza también nos importa cuánto pesa, cuánto cuesta y si podemos reemplazarla con lo que tenemos en el taller.'],
  ['2026-12-01','Diciembre','Diseño','¿Qué piezas necesitamos fabricar y cuáles podemos conseguir aquí? Empezamos por revisar los planos y la lista de materiales.'],
  ['2027-01-01','Enero','Fabricación y montaje','En el taller vamos a fabricar las piezas, armar el chasis y montar las ruedas para dejar el rover listo para las pruebas de febrero.'],
  ['2027-02-01','Febrero','Pruebas y envío','Probaremos el rover en terreno irregular para ver cómo gira, frena y supera los obstáculos. Después de los últimos ajustes, lo enviaremos ese mismo mes.'],
  ['2027-03-01','Marzo','Preparativos del viaje','En marzo nos toca coordinar el viaje y revisar juntos qué necesita llevar cada integrante del equipo.'],
  [metaRover,'Abril','Viaje a la NASA','En abril tenemos previsto viajar a la sede de la NASA para participar en el Human Exploration Rover Challenge.']
].map(([date,month,title,text]) => ({
  date, month, title, text, time:Date.parse(date+'T00:00:00-04:00')
}));
const lastStop = planRover.length - 1;
const goalTime = planRover[lastStop].time;
function tiempoRover(now) {
  const seconds = Math.max(0, Math.ceil((goalTime - now) / 1000));
  const step = Math.max(0, planRover.filter(item => item.time <= now).length - 1);
  const here = planRover[step].time;
  const next = planRover[step + 1];
  const fraction = next ? Math.max(0,(now - here) / (next.time - here)) : 0;
  return {step,position:100*(step + fraction)/lastStop,
    parts:[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]};
}

const panel = $('#rover');
if (panel) {
  const digits = [...panel.querySelectorAll('.clock b')];
  const stops = $('.stops');
  const road = $('.road');
  const today = $('#today');
  let current = -1, selected = -1;
  let position = 0;
  const buttons = planRover.map((item,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',item.month+' de '+item.date.slice(0,4)+' · '+item.title);
    button.setAttribute('aria-controls','story');
    button.textContent = item.month.slice(0,3);
    const end = document.createElement('span');
    const year = (i === 0 || i === lastStop) ? ' '+item.date.slice(0,4) : '';
    end.textContent = item.month.slice(3)+year;
    button.append(end);
    button.addEventListener('click', () => show(i));
    stops.append(button);
    return button;
  });
  road.style.setProperty('--months',buttons.length);
  function move() {
    // El marcador azul indica la fecha real incluso al consultar otro mes.
    const target = selected === current ? position : 100*selected/lastStop;
    road.style.setProperty('--vehicle',target+'%');
  }
  function show(index) {
    if (index === selected) return;
    const item = planRover[index];
    const first = selected === -1;
    selected = index;
    move();
    for (const [i,button] of buttons.entries()) {
      button.setAttribute('aria-pressed',String(i === index));
    }
    $('#chosen').dateTime = item.date.slice(0,7);
    $('#chosen').textContent = item.month+' de '+item.date.slice(0,4);
    $('#stage-name').textContent = item.title;
    $('#stage-copy').textContent = item.text;
    today.hidden = selected === current;
    if (!first && !reduced.matches && $('#stage-name').animate) {
      for (const el of [$('#stage-name'),$('#stage-copy')]) {
        el.getAnimations().forEach(a => a.cancel());
        el.animate([{transform:'translateY(6px)',opacity:.45},{transform:'translateY(0)',opacity:1}],
          {duration:280,easing:'ease-out'});
      }
    }
  }
  today.addEventListener('click', () => {
    show(current);
    buttons[current].focus({preventScroll:true});
  });
  stops.addEventListener('keydown', event => {
    const i = buttons.indexOf(event.target);
    if (i < 0) return;
    const dest = {ArrowRight:Math.min(i+1,lastStop),ArrowLeft:Math.max(i-1,0),Home:0,End:lastStop}[event.key];
    if (dest === undefined) return;
    event.preventDefault();
    buttons[dest].focus({preventScroll:true});
    show(dest);
  });
  function update() {
    const {step,position:at,parts} = tiempoRover(Date.now());
    position = at;
    digits.forEach((el,i) => {
      const value = String(parts[i]).padStart(2,'0');
      if (el.textContent !== value) el.textContent = value;
    });
    road.style.setProperty('--at',at+'%');
    if (step !== current) {
      const follow = selected === current;
      current = step;
      for (const [i,b] of buttons.entries()) {
        b.classList.toggle('past',i < step);
        if(i === step) b.setAttribute('aria-current','date');
        else b.removeAttribute('aria-current');
      }
      const end = step === lastStop;
      // El estado sigue el mes actual aunque se consulte otra etapa.
      const status = {
        '2027-02-01':'Pruebas y envío',
        '2027-03-01':'Rumbo a la NASA',
        [metaRover]:'Viaje previsto'
      };
      $('#estado').textContent = status[planRover[step].date] || 'En construcción';
      $('#meta').firstChild.textContent = end ? 'Visita a la NASA en ' : 'Cuenta regresiva al ';
      const label = $('#meta time');
      label.dateTime = end ? metaRover.slice(0,7) : metaRover;
      label.textContent = end ? 'abril de 2027' : '1 de abril de 2027';
      if (follow) show(step);
      today.hidden = selected === current;
    }
    if (selected === current) move();
  }
  update();
  setInterval(update,1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  requestAnimationFrame(() => requestAnimationFrame(() => road.classList.add('ready')));
}

// Relieve de la pista. Se dibuja una vez y se ajusta al cambiar el tamaño.
const terrain = $('#terrain');
if (terrain) {
  function drawTerrain() {
    const w = terrain.clientWidth, h = terrain.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    terrain.width = Math.round(w * ratio);
    terrain.height = Math.round(h * ratio);
    const ctx = terrain.getContext('2d');
    ctx.scale(ratio,ratio);
    const tau = 2 * Math.PI;
    const cols = Math.ceil(w/22), rows = 22;
    // Líneas de nivel en perspectiva, con las crestas más altas hacia los extremos.
    function point(i,j) {
      const depth = j / rows;
      const t = i / cols;
      const x = (t-.5) * (1+.56*depth) + .5;
      const ridge = (m,s) => Math.exp(-(((t-m) / s)**2));
      const height = .2 + .32*ridge(.17+.07*depth,.09) + .39*ridge(.91-.06*depth,.115)
        + .13*ridge(.39,.085) + .18*ridge(-.03,.11);
      const ripple = .035*Math.sin(tau*(6*t+.84*depth))+.018*Math.sin(tau*(14*t-.76*depth))
        + .008*Math.cos(tau*(26*t+.5*depth));
      return [x*w,h*(1 - (height+ripple)*(1-depth)**1.4 - .025*(1-depth))];
    }
    const grid = Array.from({length:rows+1},(_,j) =>
      Array.from({length:cols+1},(_,i) => point(i,j)));
    const tint = ctx.createLinearGradient(0,h*.25,0,h);
    tint.addColorStop(0,'rgba(60,109,226,.24)');
    tint.addColorStop(1,'rgba(14,49,139,.03)');
    ctx.beginPath();
    for (const p of grid[0]) ctx.lineTo(...p);
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=tint;ctx.fill();
    ctx.lineWidth = .85;
    grid.forEach((points,j) => {
      ctx.beginPath();
      for (const p of points) ctx.lineTo(...p);
      ctx.strokeStyle='rgba(115,165,255,'+(j===0 ? .51 : .24*(1-j/rows))+')';
      ctx.stroke();
    });
    ctx.beginPath();
    for (let i=0;i<=cols;i++) {
      ctx.moveTo(...grid[0][i]);
      for (const row of grid) ctx.lineTo(...row[i]);
    }
    ctx.strokeStyle='rgba(95,144,236,.17)';ctx.stroke();
    // Estrellas estáticas para no distraer de la cuenta atrás.
    for (let k=1;k<=Math.round(w/12);k++) {
      const x = (k*.61803398875%1)*w;
      const y = ((Math.sin(59*k)+1)*.38+.025)*h;
      if(y>grid[0][Math.round(x/w*cols)][1]-5) continue;
      ctx.beginPath();
      ctx.arc(x,y,k%7===0?1.15:.65,0,tau);
      ctx.fillStyle = 'rgba(194,218,255,'+(.18+(k%6)*.09)+')';ctx.fill();
    }
  }
  drawTerrain();
  if ('ResizeObserver' in window) new ResizeObserver(drawTerrain).observe(terrain);
  else addEventListener('resize',drawTerrain);
}
