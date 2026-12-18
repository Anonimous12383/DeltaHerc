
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
let id=active==='inicio' && scrollY>innerHeight*.6?'equipo':active;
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
