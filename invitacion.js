/* ===== DATOS EDITABLES ===== */
const FECHA = '2027-01-16';          // sábado 16 de enero de 2027
const HORA = '16:00';                 // hora de la ceremonia (Bolivia, -04:00)
const WHATSAPP = '59172869306';                  // número para confirmar, ej. '59170000000' (vacío = se oculta la sección)
const LINK_IGLESIA = 'https://maps.app.goo.gl/ZsuXaqEumKeg6rdf8';              // link de Google Maps de la Iglesia Bethel Adonai (vacío = se oculta el botón)
/* ========================== */

const $ = s => document.querySelector(s);
const music = $('#music'), cover = $('#cover'), inv = $('#invitation'), controls = $('#controls');
const musicBtn = $('#music-toggle'), animBtn = $('#anim-toggle');
document.body.classList.add('locked');

/* retrasos escalonados */
document.querySelectorAll('.reveal, .hero').forEach(s => [...s.children].forEach((c, i) => c.style.setProperty('--d', (i * .12).toFixed(2))));

/* ===== ABRIR ===== */
let opened = false;
function openInvitation() {
  if (opened) return; opened = true;
  cover.classList.add('opening');
  playMusic();
  setTimeout(() => {
    inv.hidden = false; controls.hidden = false;
    cover.classList.add('gone'); document.body.classList.remove('locked');
    window.scrollTo(0, 0); $('.names').focus({ preventScroll: true });
    startPetals(); initGallery();
  }, 900);
  setTimeout(() => cover.remove(), 2000);
}
$('#heart').addEventListener('click', openInvitation);
$('#open').addEventListener('click', openInvitation);

/* ===== MÚSICA ===== */
function playMusic() {
  music.volume = .8;
  music.play().then(() => setMusic(true)).catch(() => setMusic(false));
}
function setMusic(on) { musicBtn.setAttribute('aria-pressed', on); musicBtn.setAttribute('aria-label', on ? 'Pausar música' : 'Reproducir música'); }
musicBtn.addEventListener('click', () => music.paused ? playMusic() : (music.pause(), setMusic(false)));
let wasPlaying = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { wasPlaying = !music.paused; music.pause(); }
  else if (wasPlaying) music.play().catch(() => {});
});

/* ===== ANIMACIONES ===== */
animBtn.addEventListener('click', () => {
  const still = document.body.classList.toggle('still');
  animBtn.setAttribute('aria-pressed', !still);
  animBtn.setAttribute('aria-label', still ? 'Reanudar animaciones' : 'Pausar animaciones');
});

/* ===== REVEAL ===== */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(s => io.observe(s));

/* ===== PÉTALOS ===== */
function startPetals() {
  const box = $('#petalos');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  setInterval(() => {
    if (document.hidden || document.body.classList.contains('still') || box.childElementCount > 18) return;
    const p = document.createElement('i');
    p.className = 'pet' + (Math.random() < .3 ? ' g' : '');
    const dur = 9 + Math.random() * 7;
    p.style.cssText = `left:${Math.random() * 100}%;--dx:${(Math.random() * 160 - 80).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;animation-duration:${dur}s;opacity:${(.6 + Math.random() * .4).toFixed(2)}`;
    box.appendChild(p); setTimeout(() => p.remove(), dur * 1000);
  }, 900);
}

/* ===== CALENDARIO ===== */
(() => {
  const [y, m, d] = FECHA.split('-').map(Number);
  const first = (new Date(y, m - 1, 1).getDay() + 6) % 7, total = new Date(y, m, 0).getDate();
  let h = '<span></span>'.repeat(first);
  for (let i = 1; i <= total; i++) h += `<span${i === d ? ' class="day"' : ''}>${i}</span>`;
  $('#cal-days').innerHTML = h;
})();

/* ===== CUENTA REGRESIVA ===== */
(() => {
  const target = new Date(`${FECHA}T${HORA}:00-04:00`).getTime();
  const els = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));
  function tick() {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    if (s === 0) { $('#countdown').hidden = true; $('#today').hidden = false; return; }
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    els.forEach((e, i) => { const t = String(v[i]).padStart(2, '0'); if (e.textContent !== t) { e.textContent = t; e.classList.remove('tick'); void e.offsetWidth; e.classList.add('tick'); } });
  }
  tick(); setInterval(tick, 1000);
})();

/* ===== UBICACIÓN IGLESIA ===== */
if (LINK_IGLESIA) { const a = $('#map-iglesia'); a.href = LINK_IGLESIA; a.hidden = false; }


const lb=$('#lightbox'),lbImg=$('#lb-img'),nav=$('#lbnav');
const pics=[...document.querySelectorAll('#ring img')], labels=['Junto al altar','La firma','Nuestra boda','Al atardecer'];
let index=0,auto,visible=false;
const norm=n=>(n+pics.length)%pics.length;
function timer(){
 clearInterval(auto);
 if(visible&&!lb.open&&!document.hidden&&!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!$('#galeria').matches(':focus-within,:hover'))auto=setInterval(()=>show(index+1),5600);
}
function show(n){
 index=norm(n);
 pics.forEach((img,i)=>{
 const delta=norm(i-index),pos=delta===3?-1:delta;
 img.parentNode.dataset.pos=pos;img.parentNode.style.setProperty('--sign',Math.sign(pos));
 $('#thumbs').children[i].setAttribute('aria-current',i===index);
 });
 $('#caption').textContent=labels[index]+' · '+(index+1)+' / 4';
 if(lb.open&&!nav.hidden){lbImg.src=pics[index].src;lbImg.alt=pics[index].alt;$('#counter').textContent=(index+1)+' / 4'}
}
function expand(i){show(i);nav.hidden=false;lbImg.src=pics[index].src;lbImg.alt=pics[index].alt;$('#counter').textContent=(index+1)+' / 4';lb.showModal();timer()}
function swipe(el){
 let start;
 el.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;start=[e.clientX,e.clientY,e.target.closest('figure')];el.setPointerCapture(e.pointerId);clearInterval(auto)});
 el.addEventListener('pointercancel',()=>{start=null;timer()});
 el.addEventListener('pointerup',e=>{if(!start)return;const [x,y,f]=start;start=null;const dx=e.clientX-x;
 if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(e.clientY-y))show(index-Math.sign(dx));
 else if(f&&Math.abs(dx)<8&&Math.abs(e.clientY-y)<10){const i=pics.indexOf(f.firstElementChild);if(i===index)expand(i);else show(i)}
 timer()});
}
function initGallery(){
 pics.forEach((img,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Ver foto '+(i+1));b.append(img.cloneNode());b.onclick=()=>show(i);$('#thumbs').append(b)});
 for(const id of ['prev','lbprev'])$('#'+id).onclick=()=>show(index-1);
 for(const id of ['next','lbnext'])$('#'+id).onclick=()=>show(index+1);
 $('#stage').onclick=e=>{if(e.detail===0)expand(index)};
 swipe($('#stage'));swipe(lbImg);
 for(const el of [$('#galeria'),lb])el.addEventListener('keydown',e=>{if(lb.open&&nav.hidden)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1))}});
 for(const type of ['mouseenter','mouseleave','focusin','focusout'])$('#galeria').addEventListener(type,()=>setTimeout(timer,0));
 document.addEventListener('visibilitychange',timer);animBtn.addEventListener('click',timer);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;timer()}).observe($('#stage'));show(0)
}
document.querySelectorAll('[data-full]').forEach(b=>b.onclick=()=>{if(b.dataset.full==='foto-principal.jpg')expand(3);else{nav.hidden=true;lbImg.src=b.dataset.full;lbImg.alt=b.querySelector('img').alt;lb.showModal();timer()}});
lb.onclick=e=>{if(e.target===lb||e.target.closest('.close'))lb.close()};lb.onclose=timer;
/* ===== CONFIRMACIÓN ===== */
if (WHATSAPP) {
  $('#confirmar').hidden = false;
  $('#dudas').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('¡Hola! Tengo una consulta sobre la boda de Cristian & Angie.')}`;
  $('#rsvp').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#guest').value.trim(), n = $('#people').value;
    if (!name) { $('#guest').focus(); return; }
    const msg = `¡Hola! Soy ${name} y confirmo mi asistencia a la boda de Cristian & Angie el sábado 16 de enero. Asistiremos ${n} persona${n === '1' ? '' : 's'}. 💚`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
}
document.querySelector('#stage').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();expand(index)}})
