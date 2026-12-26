// Mouse (y dedo). Al dibujar, cada pantalla anota sus zonas con zona(). Un clic elige la zona de arriba de todo
// y se convierte en la tecla que corresponde, así las reglas del juego son las mismas que con teclado.
// El mouse aprieta botones y opciones, y pega en los combates. Moverse, saltar y el dash van con teclado.
// Los clics del invitado llegan por red.js.
const ZONAS = [[], []], MOUSE = [{ usado: false, k: null }, { usado: false, k: null }];
let VISTA = 0, colaRaton = [];
let FB = { abierta: false, puede: () => false, boton() { }, cerrar() { } }; // buzón vacío: si buzon.js no carga, el juego sigue sin ese botón

// k: tecla que aprieta (null: ninguna). sel(x, y): qué deja elegido antes de apretarla
function zona(x, y, w, h, k = 'act', sel = null) { const m = g.getTransform(); ZONAS[VISTA].push({ x: x + m.e, y: y + m.f, w, h, k, sel }); }
function modal(k = 'act') { ZONAS[VISTA] = [{ x: 0, y: 0, w: W, h: H, k, sel: null }]; } // tapa todo lo que está debajo
const zonaEn = (v, x, y) => { const l = ZONAS[v]; for (let i = l.length - 1; i >= 0; i--) { const z = l[i]; if (x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) return z; } return null; };
function volverZ() { T('← Volver', 8, 6, '#e8d8f0', 0, INK); zona(0, 0, 60, 20, 'pausa'); }


function sueltaRaton(v) { const m = MOUSE[v]; if (m.k) { KT[m.k] = KS[v][m.k] = false; m.k = null; } }
function aprieta(k, v) { const m = MOUSE[v]; if (m.k) KT[m.k] = KS[v][m.k] = false; KT[k] = KS[v][k] = false; press(k, v); m.k = k; }
function ratones() { // se atiende al empezar cada cuadro
  const l = colaRaton; colaRaton = [];
  for (const [v, tipo, x, y, b] of l) {
    if (v && !DOS) continue; const m = MOUSE[v];
    if (tipo === 2) { sueltaRaton(v); continue; } if (fadeCb) continue; const z = zonaEn(v, x, y);
    if (tipo === 0) { if (z && z.sel && z.k === 'act') como(v, () => z.sel(x, y)); continue; }
    if (b) continue; m.usado = true;
    if (z) { if (z.sel) como(v, () => z.sel(x, y)); if (z.k) aprieta(z.k, v); continue; }
    if (!Esc.jugador) { if (!ZONAS[v].length) aprieta('act', v); continue; }
    if (Esc === Jefe || Esc === ReinaFuerza) aprieta('act', v); // en los combates, el clic pega
  }
}

const aLienzo = e => { const b = cv.getBoundingClientRect(); return [clamp((e.clientX - b.left) * W / b.width, 0, W - 1), clamp((e.clientY - b.top) * H / b.height, 0, H - 1)]; };
let dedo = null, ultMov = 0;
function mandaRaton(tipo, e) { const [x, y] = aLienzo(e); if (Red.inv) Red.env({ r: [tipo, Math.round(x), Math.round(y), e.button] }); else colaRaton.push([0, tipo, x, y, e.button]); }
cv.addEventListener('pointerdown', e => {
  if (FB.abierta) return; cv.focus(); auInit(); if (dedo !== null && dedo !== e.pointerId) return; e.preventDefault(); dedo = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) { } mandaRaton(1, e);
});
cv.addEventListener('pointermove', e => {
  if (dedo !== null && dedo !== e.pointerId) return; const n = performance.now(); if (Red.inv && n - ultMov < 40) return; ultMov = n; mandaRaton(0, e);
  if (e.pointerType === 'mouse' && !Red.inv) { const [x, y] = aLienzo(e), z = zonaEn(0, x, y); cv.style.cursor = z && (z.k || z.sel) && (z.w < W || z.h < H) ? 'pointer' : 'default'; }
});
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => { if (dedo !== e.pointerId || (e.pointerType === 'mouse' && e.buttons)) return; dedo = null; mandaRaton(2, e); });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }); // que la rueda no active el desplazamiento
