// Partidas de a dos: qué es de cada jugador y qué se comparte. La conexión está en red.js.
// Las escenas siempre trabajan con "el jugador actual" (Esc.p, Esc.vida, mg, bolsa, Dash, BRUK, K, J).
// como(1, fn) pone al invitado en ese lugar, corre fn y vuelve a dejar todo como estaba.
let DOS = false, act = 0, SEG = false; // SEG: el jugador actual es el invitado
const KT = {}, JT = {}, KS = [{}, {}], JS = [{}, {}]; // teclas de todos juntos (menús) y de cada jugador
const BRUK2 = { skin: 'c', hair: '#302838', top: ['#8c3038', '#cc4c48', '#f08870'], bot: '#33406e', hat: 'gorra', hc: ['#8c3038', '#cc4c48', '#f08870'], nombre: 'Lumo' };
const LOOK2 = { gen: 0, skin: 2, pel: 0, hair: 1, ojos: 0, cara: 0, top: 2, bot: 0, hat: 1 };
const Otro = { mg: null, bolsa: null, dash: { cd: 0, t: 0, d: 1 }, b: BRUK2, correr: false };
const limpiar = () => { for (const o of [JT, ...JS]) for (const k in o) delete o[k]; };
const soltar = () => { for (const o of [KT, ...KS]) for (const k in o) o[k] = false; };
const PJC = () => SEG ? '#80d8ff' : '#ffe070';

function cambiar(E) {
  [mg, Otro.mg] = [Otro.mg, mg]; [bolsa, Otro.bolsa] = [Otro.bolsa, bolsa]; [Dash, Otro.dash] = [Otro.dash, Dash]; [BRUK, Otro.b] = [Otro.b, BRUK]; [G.correr, Otro.correr] = [Otro.correr, G.correr]; SEG = !SEG;
  const f = E.f2; for (const k in f) [E[k], f[k]] = [f[k], E[k]];
}
function como(i, fn) {
  if (!DOS) return fn(); const E = Esc, a = act, k = K, j = J; if (i !== a) cambiar(E); act = i; K = KS[i]; J = JS[i];
  try { return fn(); } finally { if (i !== a) cambiar(E); act = a; K = k; J = j; }
}
const cada = fn => { if (!DOS) return fn(); como(0, fn); como(1, fn); };
// Cada escena entrega acá lo que es propio del invitado. Perlas, nevera, tiempo y mejoras se comparten
function juntar(E, f) { E.f2 = DOS ? f : null; if (DOS) { Otro.mg = Otro.bolsa = null; Otro.dash = { cd: 0, t: 0, d: 1 }; } }
const ocupado = e => DOS && Otro.mg && Esc.f2.tgt === e; // el otro ya está trabajando con esa criatura
const blanco = E => E.f2 && (E.bl ? E.f2.ko <= 0 : E.ko > 0) ? E.f2.p : E.p; // a quién apunta el jefe
const RET = () => SEG ? Red.lag : 0; // el invitado ve todo un poco después: los minijuegos de precisión lo descuentan

// Si uno cae y el otro sigue en pie, el caído lo sigue en una burbuja y vuelve solo
function cae(s) {
  const E = Esc; if (!DOS || !E.f2 || E.f2.ko > 0) return false;
  E.ko = s; mg = bolsa = null; sfx.mal(); avisar('¡Cayó ' + BRUK.nombre + '! Vuelve en ' + s + ' segundos.', 3); return true;
}
function flotar(dt) {
  const E = Esc, p = E.p, o = E.f2.p; E.ko -= dt; p.x += (o.x - o.dir * 30 - p.x) * Math.min(1, dt * 4); p.y += (o.y - 26 - p.y) * Math.min(1, dt * 4);
  if (E.ko <= 0) { E.ko = 0; p.x = o.x; p.y = o.y; p.vx = p.vy = 0; p.agua = o.agua; E.inv = 2; E.revive(); sfx.pop(); chispas(p.x, p.y - 18, 16, ['#fff', '#a8f0f0'], 90); }
  if (E.tras) E.tras(dt);
}
function burbuja(p, ko) {
  D(human(BRUK, 4, 'mal'), p.x, p.y, p.dir < 0, .7); g.strokeStyle = '#d8ffff'; g.lineWidth = 1; g.fillStyle = 'rgba(160,232,255,.25)'; g.beginPath(); g.arc(p.x, p.y - 16, 21, 0, 7); g.fill(); g.stroke();
  R(p.x - 12, p.y - 28, 4, 2, '#fff'); T(Math.ceil(ko), p.x, p.y - 46, PJC(), .5, INK);
}
function marca(p, y) { if (!DOS) return; const x = Math.round(p.x); y = Math.round(y + Math.sin(clock * 4)); R(x - 4, y - 1, 9, 5, INK); R(x - 1, y + 3, 3, 3, INK); R(x - 3, y, 7, 2, PJC()); R(x - 1, y + 2, 3, 1, PJC()); R(x, y + 3, 1, 1, PJC()); }

function turnos(dt) {
  const E = Esc; if (E.fin) return; E.mundo(dt);
  for (const i of [0, 1]) { if (E.fin || dlg || fadeCb) return; como(i, () => E.ko > 0 ? flotar(dt) : bolsa ? bolsaUpd() : mg ? mg.upd(dt) : E.jugador(dt)); }
}
function quedaSolo() { // el invitado se fue: la partida sigue con uno
  if (!DOS) return; if (Esc.ko > 0) { const p = Esc.p, o = Esc.f2.p; p.x = o.x; p.y = o.y; Esc.ko = 0; Esc.revive(); }
  DOS = false; for (const E of [Rio, Noche, Jefe, ReinaFuerza]) E.f2 = null; Otro.mg = Otro.bolsa = null; Editor.seg = false; soltar(); sueltaRaton(1); if (Esc === Editor) ir(Rio);
}

// ---------- Pantalla completa ----------
// Los navegadores solo la permiten después de una tecla o un clic, así que entra con el primero
let pcListo = false;
const enPC = () => document.fullscreenElement || document.webkitFullscreenElement;
const escribe = e => !!(e.target.closest && e.target.closest('form')); // en los cuadros de texto, las teclas son para escribir
function pantalla(si) {
  try {
    const d = document.documentElement, f = si ? d.requestFullscreen || d.webkitRequestFullscreen : document.exitFullscreen || document.webkitExitFullscreen;
    const r = f && f.call(si ? d : document); if (r && r.catch) r.catch(() => { });
  } catch (e) { }
}
function primeraVez() { if (pcListo) return; pcListo = true; if (!enPC()) pantalla(true); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || escribe(e)) return;
  if (e.code === 'KeyT') { pcListo = true; pantalla(!enPC()); } else if (!/^(Escape|Tab|Shift|F\d+)/.test(e.key)) primeraVez();
});
addEventListener('pointerup', primeraVez);
document.addEventListener('fullscreenchange', () => { escala(); if (!enPC() && Esc.pausable && !dlg) { delete JT.pausa; pausa = true; } });
