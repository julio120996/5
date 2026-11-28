/* ====== EDITA AQUÍ ====== */
const FRASES = ['Se puede enredar.', 'Nunca se rompe.', 'El hilo siempre llega hasta ti.'];
const DE = 'Julio';
// Los párrafos con cita:true salen en cursiva roja (frases de la novela, parafraseadas).
const MENSAJES = [
  { t: 'Dicen que en los cielos hay un hilo rojo que une a dos almas destinadas: se enreda, se estira, pero nunca se rompe.' },
  { t: 'Hua Cheng esperó ochocientos años por su dios, y para él nadie más ocupó ese lugar.', cita: true },
  { t: 'Yo no soy tan valiente como el Rey Fantasma, pero quiero decirte algo, Milagros:' },
  { t: 'Tal vez no sea la persona que buscas en este momento, pero me esfuerzo cada día por ser esa persona indicada.' },
  { t: 'Si algún día el hilo se enreda, que me encuentre contigo.', cita: true }
];
const TXT_BOTON = 'Tengo algo más que decirte';
/* ========================= */

const $ = id => document.getElementById(id);
const cv = $('c'), x = cv.getContext('2d');
let W, H, auto = true;
const M = { x: 0, y: 0 }, P = [], B = [];
function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
addEventListener('resize', size); size();
M.x = W / 2; M.y = H / 2;
for (let i = 0; i < 90; i++) P.push({ x: M.x, y: M.y });
for (let i = 0; i < 38; i++) B.push({ x: Math.random() * W, y: Math.random() * H, p: Math.random() * 6, s: 6 + Math.random() * 8, v: .2 + Math.random() * .5 });
addEventListener('pointermove', e => { auto = false; M.x = e.clientX; M.y = e.clientY; });

function mariposa(b, t) {
  const a = Math.abs(Math.sin(t / 110 + b.p));
  x.save(); x.translate(b.x, b.y); x.rotate(Math.sin(t / 700 + b.p) * .5);
  x.fillStyle = 'rgba(150,205,255,.85)'; x.shadowColor = '#9fd4ff'; x.shadowBlur = 12;
  for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * b.s * .55 * a, 0, b.s * .55 * a + .5, b.s, 0, 0, 7); x.fill(); }
  x.restore();
}
function loop(t) {
  x.clearRect(0, 0, W, H);
  let tx = M.x, ty = M.y;
  if (auto) { tx = W / 2 + Math.sin(t / 900) * W * .38; ty = H / 2 + Math.sin(t / 620) * H * .28; }
  P[0].x += (tx - P[0].x) * .2; P[0].y += (ty - P[0].y) * .2;
  for (let i = 1; i < P.length; i++) { P[i].x += (P[i - 1].x - P[i].x) * .42; P[i].y += (P[i - 1].y - P[i].y) * .42; }
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#ff2a5f'; x.lineWidth = 3;
  x.shadowColor = '#ff2a5f'; x.shadowBlur = 16; x.beginPath(); x.moveTo(P[0].x, P[0].y);
  for (let i = 1; i < P.length - 1; i++) x.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2);
  x.stroke();
  for (const b of B) {
    b.y -= b.v; b.x += Math.sin(t / 900 + b.p) * .6 + (P[0].x - b.x) * .0008;
    if (b.y < -20) { b.y = H + 20; b.x = Math.random() * W; }
    mariposa(b, t);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* Secuencia inicial */
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await wait(800);
  for (const f of FRASES) { $('frase').textContent = f; $('frase').classList.add('v'); await wait(3000); $('frase').classList.remove('v'); await wait(1300); }
  $('nombre').classList.add('v'); await wait(3500);
  $('rollo').classList.add('ver'); $('pista').classList.add('ver');
})();

/* Jalar el hilo */
let sx = 0, drag = false, abierto = false;
$('rollo').addEventListener('pointerdown', e => { sx = e.clientX; drag = true; });
addEventListener('pointerup', () => drag = false);
addEventListener('pointermove', e => { if (drag && Math.abs(e.clientX - sx) > 40) abrir(); });
$('rollo').addEventListener('click', abrir);

async function abrir() {
  if (abierto) return; abierto = true;
  $('rollo').classList.add('abre'); $('pista').classList.remove('ver');
  await wait(1000);
  $('rollo').classList.remove('ver'); $('nombre').classList.remove('v');
  $('carta').classList.add('ver'); $('carta').style.touchAction = 'pan-y';
  for (const m of MENSAJES) {
    const p = document.createElement('p'); if (m.cita) p.className = 'cita'; $('texto').appendChild(p);
    for (const ch of m.t) { p.textContent += ch; await wait(26); }
    await wait(500); $('carta').scrollTop = $('carta').scrollHeight;
  }
  $('firma').textContent = '— ' + DE;
  $('btnVoz').textContent = TXT_BOTON;
  $('btnVoz').hidden = false;          // el botón sale siempre al final de la carta
  $('carta').scrollTop = $('carta').scrollHeight;
}

/* Video de fondo: arranca con el proyecto y sigue hasta el final */
const fondo = $('fondo'), btnMus = $('btnMus');
let silenciado = false, quiere = true;   // quiere = el video debe estar corriendo
fondo.volume = 0.5;
fondo.addEventListener('error', () => console.error('No se pudo cargar video/fondo.mp4 (revisa la ruta y el nombre)'));
fondo.addEventListener('volumechange', () => btnMus.classList.toggle('off', fondo.muted));
function videoOn(on) {
  quiere = on;
  $('fondoWrap').classList.toggle('ver', on); btnMus.hidden = !on;
  if (on) fondo.play().catch(e => console.error('Video:', e));
  else setTimeout(() => { if (!$('fondoWrap').classList.contains('ver')) fondo.pause(); }, 3000);
}
fondo.muted = true;                       // el navegador solo permite arrancar en silencio
videoOn(true);                            // empieza junto con el proyecto
// Si el celular pausa el video por su cuenta, se reanuda (si no deja con sonido, sigue en silencio)
function reanudar() {
  if (!quiere || document.hidden || !fondo.paused || fondo.ended) return;
  fondo.play().catch(() => { fondo.muted = true; fondo.play().catch(() => {}); });
}
fondo.addEventListener('pause', () => setTimeout(reanudar, 400));
document.addEventListener('visibilitychange', reanudar);
// el sonido solo se puede activar tras un clic o toque completo (pointerdown no cuenta en celular)
function activarSonido() {
  if (silenciado) return;
  fondo.muted = false;
  if (fondo.paused) fondo.play().catch(() => {});
}
addEventListener('click', activarSonido);
addEventListener('touchend', activarSonido, { passive: true });
btnMus.onclick = () => { silenciado = !silenciado; fondo.muted = silenciado; };

/* Botón "Tengo algo más que decirte": reproduce audio/mensaje.mp3 */
const v = $('voz'), btn = $('btnVoz');
v.addEventListener('error', () => console.error('No se pudo cargar audio/mensaje.mp3'));
function subirCarta(on) {
  $('carta').classList.toggle('sube', on); document.body.classList.toggle('audio', on);
  setTimeout(() => { $('carta').scrollTop = $('carta').scrollHeight; }, 850);   // deja a la vista firma y botón
}
v.addEventListener('playing', () => { btn.textContent = 'Pausar'; fondo.muted = true; videoOn(true); subirCarta(true); });   // el video sigue, pero en silencio
v.addEventListener('pause', () => { if (!v.ended) btn.textContent = 'Seguir escuchando'; if (!silenciado) fondo.muted = false; });
v.addEventListener('ended', () => { btn.textContent = 'Escuchar otra vez'; if (!silenciado) fondo.muted = false; subirCarta(false); });
btn.onclick = () => { if (v.paused) v.play().catch(e => console.error('Audio:', e)); else v.pause(); };