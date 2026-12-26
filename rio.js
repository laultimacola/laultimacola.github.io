// El mundo de día: mapa, criaturas, objetos que caen, bolsa, avisos y mascotas.

// ---------- Sprites nuevos ----------
// Sombrillo: caracol con un hongo farol por caparazón
function sombrillo(st) { // 'cola' con hongo | 'corte' sin hongo
  return mk('so' + st, 40, 38, p => {
    const C = ['#a87058', '#dca888', '#ffdcc0'];
    p.e(20, 32, 15, 4, C); p.e(8, 26, 5, 6, C); p.l(6, 21, 4, 14, C[1], 2); p.l(10, 21, 11, 14, C[1], 2); p.e(4, 13, 2, 2, '#fff'); p.e(11, 13, 2, 2, '#fff'); p.dot(3, 13, INK); p.dot(10, 13, INK); p.r(4, 28, 4, 1, INK);
    if (st === 'cola') { p.r(20, 18, 8, 13, '#fff0d8'); p.r(20, 18, 2, 13, '#d8c0a8'); p.e(24, 13, 14, 10, ['#2c5c9c', '#48a0d0', '#a8f0f0']); p.r(9, 17, 30, 2, '#2c5c9c'); [[18, 9], [27, 7], [31, 13], [22, 14]].forEach(([a, b]) => p.e(a, b, 2, 1.6, '#fff8c0')); }
    else { p.e(24, 26, 7, 4, '#fff0d8'); p.r(21, 24, 7, 3, '#ffe8c8'); p.dot(23, 25, '#e05858'); p.dot(26, 25, '#e05858'); }
  });
}
// Topadillo: armadillo minero ladrón de llaves
const topadillo = (llave) => mk('to' + llave, 46, 36, p => {
  const A = ['#8c6418', '#d0a038', '#f8dc80'], B = ['#805060', '#c08898', '#ecc0c8'];
  p.l(38, 28, 45, 32, B[1], 3); p.e(26, 23, 15, 11, A); [16, 22, 28, 34].forEach(a => p.l(a, 13 + Math.abs(a - 26) * .3, a + 1, 32, A[0], 1)); p.e(9, 23, 8, 6, B); p.r(1, 23, 4, 3, B[2]); p.dot(1, 24, INK);
  p.r(8, 20, 2, 3, INK); p.l(6, 18, 11, 19, INK); p.e(12, 15, 7, 4, ['#a03028', '#e05840', '#ff9870']); p.e(8, 14, 2.5, 2.5, '#fff8a0'); [16, 24, 33].forEach(a => p.r(a, 32, 4, 3, B[0]));
  if (llave) p.x.drawImage(ingr('llave'), 0, 25, 13, 11);
});
// Fregón: perro lanudo que parece una fregona y se lleva los palos
const fregon = (f, palo) => mk('fr' + f + palo, 46, 34, p => {
  const L = ['#5c8c90', '#a0ccc4', '#e8fff0']; [12, 19, 28, 35].forEach((a, i) => p.r(a + ((i + f) % 2) * 3, 26, 3, 7, L[0])); p.e(25, 18, 16, 10, L); for (let a = 11; a < 41; a += 3) p.l(a, 20, a - 1 + (a + f) % 2, 29, L[a % 2 ? 1 : 2], 2);
  p.e(10, 14, 9, 8, L); for (let a = 3; a < 17; a += 3) p.l(a, 8, a, 16, L[2], 2); p.e(3, 18, 2.5, 2, INK); p.l(40, 14, 44, 4 + f * 2, L[1], 4); p.r(6, 21, 5, 2, '#d86078'); p.r(15, 21, 4, 5, '#f0c040');
  if (palo) { p.l(1, 25, 14, 19, '#a8703c', 3); }
});
const basurero = ab => mk('ba' + ab, 20, 28, p => { p.t([[3, 9], [17, 9], [15, 27], [5, 27]], '#70809c'); [6, 10, 13].forEach(a => p.r(a, 11, 1, 14, '#48546c')); p.r(3, 9, 14, 2, '#a0b0c8'); if (ab) p.l(2, 7, 14, 2, '#a0b0c8', 3); else { p.r(2, 6, 16, 3, '#a0b0c8'); p.r(8, 4, 4, 2, '#70809c'); } });
const arma = n => mk('ar' + n, 34, 12, p => { const M = [['#e8f0ff', '#b8d0f0'], ['#e0e4ec', '#a0a8b8'], ['#f0f4f8', '#a8b4c8'], ['#d0d8d8', '#7c8c90']][n], l = [12, 15, 23, 21][n], h = [4, 5, 3, 8][n]; p.r(1, 5, 9, 4, ['#f07898', '#6c4030', '#302838', '#48543c'][n]); p.r(10, 4, l, h, M[0]); p.r(10, 3 + h, l, 1, M[1]); p.t([[10 + l, 4], [13 + l, 4], [10 + l, 4 + h]], M[0]); if (n === 0) for (let a = 11; a < 21; a += 2) p.dot(a, 8, INK); });
const bicho = k => k === 'sopa' ? modorro('cola') : k === 'brocheta' ? rana('idle') : k === 'pinzas' ? tetero(clock * 4 % 2 | 0, true) : sombrillo('cola');
const BICHO = { sopa: ['Modorro', 'Bajo el agua gastas menos aire.'], brocheta: ['Espadarrana', 'Mejores propinas de noche.'], pinzas: ['Tetero', 'Carga 4 kilos por ti.'], risotto: ['Sombrillo', 'Alumbra: el día dura 30 segundos más.'] };
const molino = f => mk('ml' + f, 96, 110, p => { p.t([[36, 108], [40, 46], [58, 46], [64, 108]], '#e8d8c0'); p.t([[36, 108], [40, 46], [45, 46], [43, 108]], '#fff4e0'); p.t([[35, 48], [49, 30], [63, 48]], '#a84850'); p.r(45, 90, 10, 18, '#6c4030'); p.r(46, 64, 7, 9, '#48688c'); for (let i = 0; i < 4; i++) { const a = f * .26 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); p.l(49, 46, 49 + c * 42, 46 + s * 42, '#6c4030', 2); p.t([[49 + c * 12 - s * 2, 46 + s * 12 + c * 2], [49 + c * 42 - s * 2, 46 + s * 42 + c * 2], [49 + c * 42 - s * 11, 46 + s * 42 + c * 11], [49 + c * 12 - s * 11, 46 + s * 12 + c * 11]], '#f8e8c8'); } p.e(49, 46, 3, 3, '#6c4030'); });
const fardo = mk('fardo', 34, 28, p => { p.e(17, 15, 14, 12, ['#a87820', '#e0b040', '#ffe080']); p.e(17, 15, 8, 7, '#c89030'); p.e(17, 15, 4, 3, '#f0cc60'); });
const girasol = mk('girasol', 18, 36, p => { p.r(8, 14, 2, 21, '#48883c'); p.e(5, 25, 4, 2, '#68b048'); p.e(13, 21, 4, 2, '#68b048'); p.e(9, 9, 7.5, 7.5, ['#d08820', '#f8c030', '#fff080']); p.e(9, 9, 3.5, 3.5, '#6c3c28'); });
const otono = mk('otono', 50, 76, p => { p.l(25, 74, 25, 40, '#543448', 5); p.l(25, 54, 14, 40, '#543448', 3); const v = ['#8c3458', '#d05c50', '#ffa860']; p.e(15, 38, 13, 11, v); p.e(36, 34, 12, 12, v); p.e(25, 19, 18, 16, v); });
const hongote = mk('hongote', 54, 70, p => { p.t([[21, 68], [24, 26], [31, 26], [35, 68]], '#ecd8e0'); p.r(21, 40, 3, 27, '#b898b8'); p.e(27, 22, 25, 15, ['#58407c', '#8c68b0', '#d0a8e0']); p.r(3, 28, 49, 3, '#58407c'); [[14, 18], [28, 12], [40, 20], [26, 23]].forEach(([a, b]) => p.e(a, b, 4, 3, '#f8f0c0')); });
const puerta = ab => mk('pu' + ab, 74, 76, p => { p.e(37, 44, 34, 38, ['#485068', '#707c90', '#a0b0b8']); p.r(3, 60, 68, 16, '#707c90'); p.e(37, 44, 21, 26, '#38405c'); p.r(16, 46, 42, 30, ab ? '#101830' : '#2c6c58'); p.e(37, 45, 20, 22, ab ? '#101830' : '#2c6c58'); if (!ab) { [24, 32, 41, 49].forEach(a => p.r(a, 30, 1, 46, '#1c4c44')); p.e(37, 50, 5, 5, ['#a87820', '#f0c040', '#fff0a0']); p.r(36, 49, 2, 5, INK); } [[12, 18], [28, 9], [50, 10], [62, 24], [7, 38]].forEach(([a, b]) => p.e(a, b, 7, 4, ['#3c7848', '#68a850', '#a8dc70'])); });

// ---------- Terreno ----------
const OX = 760, MW = 4700, MH = 400, AGUA = 150;
const PTS = [[0, 96], [60, 110], [140, 117], [300, 104], [440, 112], [600, 122], [760, 118],
  ...[[150, 118], [190, 140], [230, 200], [320, 262], [400, 232], [440, 165], [462, 138], [545, 136], [575, 165], [640, 290], [760, 342], [860, 300], [900, 180], [925, 140], [1012, 136], [1042, 172], [1120, 300], [1260, 372], [1400, 320], [1470, 200], [1505, 142], [1560, 126], [1760, 120]].map(([a, b]) => [a + OX, b]),
  [2720, 122], [2860, 108], [3060, 122], [3180, 128], [3230, 162], [3330, 238], [3480, 256], [3600, 215], [3690, 150], [3750, 128], [3950, 106], [4120, 122], [4300, 100], [4500, 112], [4700, 92]];
function suelo(x) { x = clamp(x, 0, MW - 1); let i = 0; while (PTS[i + 1][0] < x) i++; const [a, b] = PTS[i], [c, d] = PTS[i + 1], t = (x - a) / (c - a), s = t * t * (3 - 2 * t); return b + (d - b) * s + Math.sin(x * .11) * 1.6 + Math.sin(x * .043) * 2; }
const lejos = a => { for (let k = 0; k < 160; k += 4) if (suelo(a - k) > AGUA || suelo(a + k) > AGUA) return k; return 999; }; // distancia al agua
let terreno = null, fondo = null;
function hacerTerreno() {
  if (terreno) return; terreno = document.createElement('canvas'); terreno.width = MW; terreno.height = MH; const x = terreno.getContext('2d'), im = x.createImageData(MW, MH), d = im.data;
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = ['#7a4c34', '#643a30', '#4c2a2c', '#38202a'].map(hex), B = ['#4c7084', '#35566e', '#274260', '#1c2e4c'].map(hex), ar = ['#e8d498', '#b8a880', '#6c8890'].map(hex);
  const PA = [['#9ad850', '#5cac48', '#3c8044'], ['#f0d860', '#c8a83c', '#90803c'], ['#e89868', '#b06070', '#6c4870']].map(l => l.map(hex)), A2 = A.map(c => c.map(v => v + 22));
  for (let a = 0; a < MW; a++) { const s = suelo(a) | 0, moj = lejos(a), ed = a + (a * 37 % 90), ce = PA[ed > 3760 ? 2 : ed > 2560 && ed < 3230 ? 1 : 0]; for (let b = Math.max(0, s); b < MH; b++) { const p = b - s, dt = (a + b & 1) * 5 + (a * 7 + b * 13) % 5; let c = null; if (s < AGUA - 3) { if (p < 3) c = ce[0]; else if (p < 6 + a % 4) c = ce[1]; else if (p < 9 + a % 3) c = ce[2]; } else if (p < 2) c = ar[0]; else if (p < 7 + a % 3) c = ar[1]; else if (p < 10) c = ar[2]; if (!c) { const n = clamp((p + dt) / 24 | 0, 0, 3), bajo = b > AGUA + 6 + moj * 1.6 + dt; c = (bajo ? B : A)[n]; if ((a * 31 + (b >> 1) * 57) % 211 < 3) c = bajo ? B[0] : A2[0]; } const i = (b * MW + a) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } }
  x.putImageData(im, 0, 0);
  fondo = document.createElement('canvas'); fondo.width = W; fondo.height = MH - AGUA; const y = fondo.getContext('2d'), C = ['#3cb0b8', '#2c98b0', '#2480a4', '#206890', '#1c5280', '#18406c', '#143058', '#102448'];
  for (let b = 0; b < MH - AGUA; b++) for (let a = 0; a < W; a++) { y.fillStyle = C[clamp((b + ((a & 1) ^ (b & 1)) * 9 + (a * 3 & 3)) / 30 | 0, 0, 7)]; y.fillRect(a, b, 1, 1); }
}
const cieloCache = {};
function cielo(q) {
  if (cieloCache[q]) return cieloCache[q]; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const C = [['#58b8e0', '#78cce4', '#a0e0e4', '#d0f0e0'], ['#58a0d8', '#88c0dc', '#c0dcd0', '#f0e8b8'], ['#4c4488', '#985090', '#e87068', '#ffb860'], ['#101838', '#1c2858', '#2c4078', '#4c6898']][q];
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { x.fillStyle = C[clamp((b + ((a ^ b) & 1) * 10 + (a & 2) * 2) / 42 | 0, 0, 3)]; x.fillRect(a, b, 1, 1); } return cieloCache[q] = c;
}
const monte = (k, col, col2, h, f, id = '') => mk('mt' + k + id, 512, 120, p => { for (let a = 0; a < 512; a++) { const t = a / 512 * 6.2832, y = 60 - h * (Math.sin(t * f) * .5 + Math.sin(t * (f * 2 + 1) + 1) * .3 + Math.sin(t * 13 + k) * .12) | 0; p.r(a, y, 1, 120 - y, col); p.r(a, y, 1, 3 + a % 3, col2); } }, null);
const arbol = mk('arbol', 50, 70, p => { p.l(25, 68, 25, 38, '#6c4030', 5); p.l(25, 48, 36, 36, '#6c4030', 3); const v = ['#2c7048', '#48a050', '#98d860']; p.e(16, 34, 13, 11, v); p.e(35, 32, 13, 12, v); p.e(25, 19, 17, 15, v); [[18, 20], [32, 28], [26, 12], [14, 34]].forEach(([a, b]) => p.e(a, b, 2, 2, '#f05868')); });
const casa = mk('casa', 90, 74, p => { p.r(12, 34, 66, 38, '#d8b080'); p.r(12, 34, 66, 4, '#8c5838'); p.t([[2, 36], [16, 14], [74, 14], [88, 36]], '#2c5878'); for (let i = 0; i < 6; i++) p.l(18 + i * 11, 15, 10 + i * 14, 35, '#4888a0'); p.r(12, 50, 66, 3, '#8c5838'); p.r(20, 54, 16, 18, '#5c3430'); p.r(44, 41, 28, 9, '#c83c40'); p.r(46, 55, 24, 11, '#ffe098'); p.r(57, 55, 2, 11, '#8c5838'); });
const farol = mk('farol', 16, 24, p => { p.r(7, 0, 2, 4, '#403050'); p.e(8, 12, 6, 8, ['#a82c30', '#e85040', '#ffa060']); p.r(4, 4, 8, 2, '#403050'); p.r(4, 19, 8, 2, '#403050'); });
const ESPERA = [['Hmm.', 'Creo que', 'eso… era mío.'], ['Ay.'], ['Ya va', 'la tercera…']];
const DECO = [[arbol, 210], [arbol, 390], [arbol, 560], [arbol, OX + 128], [arbol, OX + 530], [arbol, OX + 1000], [arbol, OX + 1612], [arbol, 2560], [fardo, 2690], [fardo, 2730], [fardo, 3010], [arbol, 3120], [otono, 3790], [hongote, 3900], [otono, 3985], [otono, 4090], [hongote, 4240], [otono, 4330], [hongote, 4480], [otono, 4560], [otono, 4640], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [girasol, 2790 + i * 19 + (i > 2 ? 90 : 0)])];

// ---------- Dash, bolsa y regreso desde un jefe ----------
let Dash = { cd: 0, t: 0, d: 1 };
// puede: en el río solo desde el piso; en los combates, siempre
function dash(p, puede = true) { if (J.dash && !puede) { sfx.tch(); avisar(G.aire && !p.agua ? 'Parece que perdí los poderes de dashear en el aire…' : 'El dash solo sale desde el piso.', 3); } else if (J.dash && Dash.cd <= 0) { Dash.cd = DASH_CD; Dash.t = .16; Dash.d = p.dir; sfx.salto(); noise(0, .12, .2, 1500); } return Dash.t > 0 ? Dash.d * 300 : 0; }
function dashHud(x, y) { const l = Dash.cd <= 0; R(x, y, 44, 11, INK); R(x + 1, y + 1, 42 * (1 - Dash.cd / DASH_CD), 9, l ? '#48a050' : '#6c4c80'); T(l ? 'Dash Q' : Dash.cd.toFixed(1), x + 22, y + 2, '#fff', .5); }
function regresar(x, luego) { fade = .001; fadeCb = () => { parts = []; floats = []; Esc = Rio; AU.mode = 'dia'; const p = Rio.p; p.x = x; p.y = suelo(x); p.vx = p.vy = 0; mg = Otro.mg = bolsa = Otro.bolsa = null; if (Rio.f2) { Object.assign(Rio.f2.p, { x: x + 24, y: suelo(x + 24), vx: 0, vy: 0, agua: false }); Rio.f2.cam = { x: clamp(x - W / 2, 0, MW - W), y: 0 }; } Rio.cam.x = clamp(x - W / 2, 0, MW - W); Rio.cam.y = 0; luego && luego(); }; }
const cuadro = an => (G.correr ? 4 : 10) + (an % 6 | 0);
// En los combates se ven las dos vidas: primero la propia
function vidas(E) { const yo = act; cada(() => { const mio = act === yo, y = mio ? 0 : 34; vidaHud(E.ko > 0 ? 0 : E.hp / 4, 10, 12 + y); if (mio) dashHud(10, 28); }); }
function vidaHud(v, x, y) { T(DOS ? BRUK.nombre : 'Vida', x, y, DOS ? PJC() : '#ff9098', 0, INK); R(x + 27, y, 76, 8, INK); R(x + 28, y + 1, 74 * clamp(v, 0, 1), 6, v < .35 ? '#ff4048' : '#e85868'); R(x + 28, y + 1, 74 * clamp(v, 0, 1), 1, '#ffb0b0'); }
let bolsa = null;
const cosas = () => [...(G.llave ? [{ k: 'llave', n: 'Llave musgosa', d: 'Abre algo a la izquierda de la casa. Úsala hoy.' }] : []), ...(G.palo ? [{ k: 'palo', n: 'Palo de la Reina', d: 'E: tirarlo. A alguien le va a gustar.' }] : []), ...Rio.bag.map(b => ({ k: b.k, n: PLATOS[b.k].ing + ' ' + '★'.repeat(b.s), d: PLATOS[b.k].kg + ' kg' }))];
function bolsaUpd() {
  const l = cosas(); if (J.bolsa || J.pausa || J.jump) { bolsa = null; return; } if (!l.length) { if (J.act) bolsa = null; return; }
  if (J.up || J.down) { bolsa.i = (bolsa.i + (J.down ? 1 : l.length - 1)) % l.length; sfx.mov(); }
  if (J.act && l[bolsa.i]?.k === 'palo') { bolsa = null; Rio.tirarPalo(); }
}
function bolsaDraw() {
  const l = cosas(), i0 = Math.max(0, bolsa.i - 6); modal('bolsa'); panel(92, 22, 200, 172); zona(92, 22, 200, 172, null); zona(230, 26, 58, 18, 'bolsa'); T('Tab cerrar', 282, 34, '#a890c0', 1); T('Bolsa', 102, 30, '#ffd070', 0, null, 2); if (!l.length) T('Vacía. Como tu cuenta.', 192, 100, '#c8b0e0', .5);
  l.slice(i0, i0 + 7).forEach((o, j) => { const i = i0 + j, y = 52 + j * 17; zona(98, y - 2, 188, 17, 'act', () => { if (bolsa) bolsa.i = i; }); if (i === bolsa.i) R(98, y - 2, 188, 17, '#5c3c80'); g.drawImage(ingr(o.k), 102, y - 1); T(o.n, 123, y + 3); }); const s = l[bolsa.i]; if (s) wrap(s.d, 180).forEach((t, i) => T(t, 102, 173 + i * 10, '#c8b0e0'));
}

// ---------- Escena ----------
const Rio = {
  pausable: true,
  init() {
    hacerTerreno(); AU.mode = 'dia'; AU.fast = 1; mg = null; bolsa = null;
    this.sol = DIA_SEG + (G.mascota === 'risotto' ? 30 : 0); this.t = this.sol; this.bag = []; this.dr = []; this.air = 100; this.vida = 100; this.inv = 0; this.fin = false; this.topo = null; this.perro = null; this.surge = null;
    this.p = { x: OX + 60, y: 118, vx: 0, vy: 0, dir: 1, an: 0, agua: false, piso: true }; this.pet = { x: OX + 30, y: 118 };
    this.ko = 0; this.tgt = null; if (Red.rol === 'host') { DOS = Red.ok; if (DOS) vestir(Red.look || G.look2 || LOOK2, BRUK2); } juntar(this, { cam: { x: OX, y: 0 }, p: { x: OX + 90, y: 118, vx: 0, vy: 0, dir: 1, an: 0, agua: false, piso: true }, vida: 100, air: 100, inv: 0, ko: 0, tgt: null });
    const listo = id => !(G.cort[id] > G.dia); this.en = []; this.paro = G.sinMod === G.dia;
    if (!this.paro) [OX + 448, OX + 742, OX + 1028, OX + 1492, 3216, 3702].forEach((x, i) => this.en.push({ k: 'sopa', id: 'm' + i, x, y: Math.min(suelo(x), AGUA + 5), bal: suelo(x) > AGUA + 20, st: listo('m' + i) ? 'cola' : 'corte' }));
    [OX + 512, OX + 975, OX + 1575, 2960, 4030].forEach((x, i) => this.en.push({ k: 'brocheta', id: 'r' + i, x, y: suelo(x) + 1, st: listo('r' + i) ? 'idle' : 'llora', pose: 'idle' }));
    [OX + 300, OX + 372, OX + 690, OX + 795, OX + 1180, OX + 1290, 3350, 3450, 3560].forEach((x, i) => this.en.push({ k: 'pinzas', id: 't' + i, x, x0: x, y: suelo(x), st: listo('t' + i) ? 'cola' : 'corte', ph: i }));
    [330, 2620, 3860, 4170, 4420].forEach((x, i) => this.en.push({ k: 'risotto', id: 's' + i, x, x0: x, y: suelo(x) + 1, st: listo('s' + i) ? 'cola' : 'corte', ph: i }));
    this.pin = [...Array.from({ length: 5 + Math.min(5, G.enojo) }, (_, i) => OX + 290 + (i * 257 + G.dia * 83) % 1100), 3340, 3500].map((x, i) => ({ x, y: rnd(192, x > 3000 ? 200 : 250), ph: i * 2, r: rnd(14, 32) })).filter(q => suelo(q.x) > q.y + 36);
    this.os = [OX + 265, OX + 420, OX + 655, OX + 835, OX + 1120, OX + 1240, OX + 1370, 3300, 3410, 3520, 3610].filter((_, i) => (i + G.dia) % 3).map(x => ({ x, y: suelo(x) + 2, a: false }));
    this.pz = Array.from({ length: 30 }, (_, i) => ({ x: i < 22 ? rnd(OX + 240, OX + 1450) : rnd(3270, 3600), y: i < 22 ? rnd(180, 330) : rnd(172, 215), v: rnd(8, 25) * pick([1, -1]), c: pick(['#f8c050', '#f07860', '#90e8d0', '#e0a0f0']) }));
    this.cam = { x: OX, y: 0 };
    if (!G.intro) decir([['brasa', BRUK.nombre + '. Perdiste 47 duelos seguidos y ahora heredas una izakaya con 500.000 perlas de deuda. Qué suerte la tuya.'], ['bruk', '¿Y qué cocinamos?'], ['brasa', 'Lo que vuelve a crecer. Toma este cuchillo. Es de plástico: el bueno te lo tienes que ganar.'], ['brasa', 'Corta la cola del Modorro solo si ya creció. Si insistes, te avisan. Al tercer aviso, no vienen en todo un día.'], ['brasa', 'Lo que cortas cae al piso: pásale por encima para guardarlo. Y vuelve antes de que anochezca.'], ['garza', 'Primera cuota: 5.000 perlas al cerrar el día 3. Préstamos Garza. Sonríe, estás endeudado.']], () => { G.intro = true; avisar(DOS ? 'Shift: correr. Q: dash. P: controles. Las perlas y la nevera se comparten' : 'Shift: correr. Q: dash. Tab: bolsa. P: ver todos los controles', 7); });
    else if (G.llave) this.robo();
    else if (this.paro) decir([['mayor', 'Tres avisos, compañeros. Hoy ningún Modorro sale a la orilla.'], ['brasa', 'Te lo ganaste. Hoy toca espárrago, pinza y hongo.']]);
    else if (G.dia === 2) decir([['lia', 'Inspección de Bienestar Animal. ¿Esas colas tienen consentimiento?'], ['bruk', '…Consentimiento dudoso.'], ['lia', 'Lo anoto. Los Modorros montaron un piquete al otro lado del río. Más allá hay llanura, laguna y bosque. Y resérvame mesa.']]);
    else avisar(pick(['El Modorro del río te saluda. Muy despacio.', 'Marea tranquila. Conciencia, no tanto.', 'Una rana practica estocadas. Te está mirando.']), 4);
  },
  robo() { // la llave pasó la noche en la cocina: el Topadillo se la lleva
    this.topo = { x: this.p.x + 62, llave: true, v: 0 };
    decir([['bruk', '¡Eh! ¡Ese armadillo tiene mi llave!'], ['brasa', 'Un Topadillo. Le encanta lo que brilla. Tres cortes perfectos seguidos y la suelta. Falla uno y adiós.']], () => {
      const corte = n => mgCorte('Topadillo: perfecto ' + n + ' de 3', G.mej.filo, s => {
        if (s < 3) { G.llave = false; this.topo.v = 150; sfx.mal(); avisar('El Topadillo se escapó con la llave.', 4); return; }
        chispas(this.topo.x, suelo(this.topo.x) - 14, 10, ['#ffe070', '#fff']); sfx.ok(); if (n < 3) return corte(n + 1);
        G.llave = false; this.topo.llave = false; this.topo.v = 150; sfx.bien(); this.soltar('llave', this.topo.x, suelo(this.topo.x) - 20); avisar('¡Soltó la llave! Recógela y úsala hoy.', 4);
      }); corte(1);
    });
  },
  soltar(k, x, y, s = 0, vx = rnd(-30, 30)) { this.dr.push({ k, x, y, s, vx, vy: -150, t: 0 }); },
  tirarPalo() { G.palo = false; const p = this.p; this.soltar('palo', p.x, p.y - 20, 0, p.dir * 130); this.dr[this.dr.length - 1].tirado = true; this.perro = { x: this.cam.x - 40, st: 'va' }; sfx.salto(); },
  kg() { return this.bag.reduce((s, b) => s + PLATOS[b.k].kg, 0); }, max: () => 12 + (DOS ? 6 : 0) + G.mej.nevera * 6 + (G.mascota === 'pinzas' ? 4 : 0),
  cerca() {
    const p = this.p; let b = null, bd = 30;
    for (const e of this.en) { if (ocupado(e)) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * .8), corte = e.k === 'sopa' && e.st === 'corte' && !(e.eco > 0); if (d < bd && (e.st === 'cola' || e.st === 'idle' || corte)) { bd = d; b = e; } }
    for (const o of this.os) if (!o.a && Math.hypot(o.x - p.x, o.y - p.y) < 20) return { ost: o };
    if (b) return b; if (Math.abs(p.x - 105) < 32) return { puerta: 1 }; if (p.x > OX - 10 && p.x < OX + 95 && !p.agua) return { casa: 1 }; if (Math.abs(p.x - OX - 1690) < 50 && G.dia >= 2) return { jefe: 1 }; return null;
  },
  bichoCerca() { if (!G.domar) return null; const p = this.p; return this.en.find(e => !ocupado(e) && e.k !== G.mascota && Math.hypot(e.x - p.x, (e.y - p.y) * .8) < 32); },
  herir(n, vx) { if (this.inv > 0) return; this.inv = 1.4; this.vida -= n; this.p.vx = vx; this.p.vy = -60; shake = .25; sfx.golpe(); flota('-' + n, this.p.x, this.p.y - 30, '#ff7060'); },
  // Perder un combate cuesta la mitad de lo que llevas. La llave y el palo no se pierden
  caer() { const n = Math.ceil(this.bag.length / 2); for (let i = 0; i < n; i++) this.bag.splice(Math.random() * this.bag.length | 0, 1); this.vida = 50; this.air = 100; this.inv = 2; this.ko = 0; if (this.f2) Object.assign(this.f2, { vida: 50, air: 100, inv: 2, ko: 0 }); avisar(n ? 'Perdiste la mitad de la bolsa: ' + n + (n > 1 ? ' ingredientes.' : ' ingrediente.') : 'Te derrotaron, pero no llevabas nada.', 5); },
  revive() { this.vida = 50; this.air = 70; },
  guarda(e, s) {
    this.soltar(e.k, e.x + (e.k === 'sopa' ? 16 : 0), e.y - 18, s); G.cort[e.id] = G.dia + COLA_DIAS;
    sfx.pop(); if (s === 3) setTimeout(sfx.bien, 120); flota('¡pop!', e.x, e.y - 30, '#fff'); flota('★'.repeat(s), e.x, e.y - 18, '#ffd040'); chispas(e.x + (e.k === 'sopa' ? 16 : 0), e.y - 12, 16, ['#ffe070', '#fff', '#ffa8c0'], 90);
  },
  actuar(q) {
    if (q.ost) { q.ost.a = true; G.din += 35; sfx.moneda(); flota('+35', q.ost.x, q.ost.y - 14, '#ffd070'); return; }
    if (q.casa) {
      const vac = !this.bag.length, hay = CAZA.some(k => G.stock[k].length); if (vac && !hay) { decir([['brasa', 'Con las manos vacías no entras a mi cocina. Vuelve al río.']]); return; }
      decir([['brasa', vac ? 'No traes nada nuevo, pero algo quedó guardado. ¿Cerramos el día y cocinamos?' : 'Traes ' + this.kg() + ' kilos. ¿Cerramos el día y a la cocina?']], null, [['Sí, a cocinar', () => this.volver()], ['No, sigo afuera', null]]); return;
    }
    if (q.puerta) { if (!G.llave) { decir([['bruk', 'Una puerta cubierta de musgo. Alguien ronca del otro lado. Hace falta una llave.']]); return; } decir([['bruk', 'La llave encaja. Se oye una respiración enorme.']], null, [['Pelear', () => ir(ReinaFuerza)], ['Cantarle', () => ir(ReinaRitmo)], ['Ahora no', null]]); return; }
    if (q.jefe) {
      if (G.jefe) { if (this.t < 30) { avisar('Queda poca luz para otra asamblea.'); return; } decir([['mayor', '¿Otra moción? Son 20 segundos de tu día.']], null, [['Revancha', () => { this.t -= 20; ir(Jefe); }], ['No', null]]); return; }
      decir([['mayor', '¡Compañeros! ¡Dos días tarda en crecer una cola y ni un aplauso!'], ['bruk', '¿Podemos negociar?'], ['brasa', '(Interrúmpelo mientras habla. Es la única forma.)']], null, [['Negociar', () => ir(Jefe)], ['Todavía no', null]]); return;
    }
    if (q.k === 'sopa' && q.st === 'corte') { // cola que todavía crece: aviso
      G.avisos++; sfx.mal(); q.mira = 2; q.st = 'mira'; q.frase = ['Todavía', 'crece…']; if (G.avisos >= 3) { G.avisos = 0; G.sinMod = G.dia + 1; decir([['mayor', 'Tercer aviso. Mañana no viene ningún Modorro. Está en el acta.']]); } else avisar('Aviso ' + G.avisos + ' de 3: esa cola todavía está creciendo.', 3); return;
    }
    if (this.kg() + PLATOS[q.k].kg > this.max()) { avisar('La nevera está llena. Vuelve a casa o amplíala.'); sfx.mal(); return; }
    this.p.vx = this.p.vy = 0; this.tgt = q;
    if (q.k === 'sopa') mgCorte(ARMAS[G.mej.filo], G.mej.filo, s => { this.guarda(q, s); q.st = 'corte'; q.eco = 5; avisar(G.reina === 'paz' ? 'Lo notará en 5 segundos. La Reina ya le explicó.' : 'Lo notará en 5 segundos. ¡Recoge y aléjate!'); });
    if (q.k === 'risotto') mgCorte('Corta el sombrero: 2 cortes', G.mej.filo, s => { this.guarda(q, s); q.st = 'corte'; if (s === 1) { this.t = Math.max(1, this.t - 15); avisar('Esporas: te dormiste 15 segundos.'); } }, 2);
    if (q.k === 'pinzas') mgRed(s => { if (!s) { q.st = 'huye'; sfx.mal(); avisar('Se escapó y avisó a los demás.'); this.en.forEach(e => { if (e.k === 'pinzas' && e.st === 'cola' && Math.abs(e.x - q.x) < 160) e.susto = 4; }); } else { this.guarda(q, s); q.st = 'corte'; } });
    if (q.k === 'brocheta') { this.p.x = q.x - 34; this.p.y = suelo(this.p.x); this.p.dir = 1; mgDuelo(q, s => { if (!s) { this.herir(25, -190); this.p.vy = -170; avisar('«Touché», dice la rana. Vuelve cuando practiques.'); } else { this.guarda(q, s); q.st = 'llora'; } }); }
  },
  domar(e) { this.tgt = e; mgCorte('Caricias: 3 veces con calma', 1, s => { if (s >= 2) { G.mascota = e.k; this.pet = { x: e.x, y: e.y }; if (e.k === 'risotto') { this.sol += 30; this.t += 30; } sfx.bien(); chispas(e.x, e.y - 14, 20, ['#ff80a0', '#fff', '#ffe070'], 90); avisar('¡' + BICHO[e.k][0] + ' te sigue! ' + BICHO[e.k][1], 5); } else { sfx.mal(); avisar('Te miró raro. Inténtalo con más calma.'); } }, 3); },
  volver(tarde) { if (this.fin) return; this.fin = true; for (const b of this.bag) for (let i = 0; i < RACIONES; i++) G.stock[b.k].push(tarde ? Math.max(1, b.s - 1) : b.s); G.enojo = this.bag.length > 5 ? this.bag.length - 3 : 0; ir(Carta); },
  desmayo() { const b = this.bag.length ? [pick(this.bag)] : []; this.bag = b; this.air = 1; decir([['modorro', '…'], ['modorro', '…Ay.'], ['brasa', 'Te sacó del agua un Modorro. Eso sí que es vergüenza. ' + (b.length ? 'Solo salvaste un ingrediente.' : 'Y no traías nada.')]], () => this.volver()); },
  recoger(o) {
    if (o.k === 'llave') { G.llave = true; decir([['bruk', '¡Una llave musgosa! ¿De qué puerta será?'], ['brasa', 'Al oeste de mi casa hay una. Ve HOY: si la llave duerme en la cocina, un Topadillo se la lleva.']]); sfx.bien(); return true; }
    if (o.k === 'palo') { if (o.tirado) return false; G.palo = true; avisar('Palo de la Reina. Abre la bolsa con Tab para usarlo.', 4); sfx.bien(); return true; }
    if (this.kg() + PLATOS[o.k].kg > this.max()) { if (!aviso) avisar('No entra en la nevera.', 1.5); return false; } this.bag.push({ k: o.k, s: o.s }); sfx.moneda(); flota('+' + PLATOS[o.k].ing, this.p.x, this.p.y - 34, '#ffe070'); return true;
  },
  upd(dt) {
    if (this.fin) return; this.mundo(dt); if (!dlg && !this.fin) this.jugador(dt);
  },
  mundo(dt) { // tiempo, criaturas y objetos: una vez por cuadro, juegue uno o jueguen dos
    const p = this.p; this.t -= dt; AU.fast = this.t < 40 ? 1.3 : 1;
    if (this.t <= 0) { decir([['brasa', 'Se hizo de noche. Lo que traes ya perdió frescura, pero la persiana sube igual.']], () => this.volver(true)); return; }
    if (this.t < 45 && this.t + dt >= 45) avisar('Atardece. Conviene volver a la casa.', 4);
    for (const e of this.en) {
      if (e.eco > 0) { e.eco -= dt; if (e.eco <= 0) { e.st = 'mira'; e.mira = 2.6; e.frase = G.reina === 'paz' ? ['Ah.', 'Con permiso', 'real. Bueno.'] : pick(ESPERA); if (G.reina !== 'paz') { cada(() => { const p = this.p; if (!(this.ko > 0) && Math.hypot(e.x - p.x, e.y - p.y) < 100) { this.herir(25, Math.sign(p.x - e.x || 1) * 200); avisar('Indignación muy tardía: te alcanzó.'); } }); this.surge = { x: e.x, y: e.y - 10, r: 0 }; } sfx.voz(120); } }
      if (e.mira > 0) { e.mira -= dt; if (e.mira <= 0) e.st = 'corte'; }
      if (e.k === 'risotto') { e.x = e.x0 + Math.sin(clock * .2 + e.ph) * 16; e.y = suelo(e.x) + 1; }
      if (e.k === 'pinzas') { e.susto = Math.max(0, (e.susto || 0) - dt); if (e.st === 'huye') { e.x += 70 * dt; if (e.x > e.x0 + 60) { e.st = 'cola'; e.x0 = e.x; e.susto = 5; } } else e.x = clamp(e.x + Math.cos(clock * .5 + e.ph) * (e.susto ? 30 : 7) * dt, e.x0 - 30, e.x0 + 30); e.y = suelo(e.x); }
      if (e.bal) e.y = AGUA + 5 + Math.sin(clock * 1.5 + e.x) * 1.5;
    }
    if (this.surge) { this.surge.r += 130 * dt; if (this.surge.r > 110) this.surge = null; }
    // Objetos en el piso: caen, se hunden despacio y se recogen al pasar
    for (const o of this.dr) { o.t += dt; const s = suelo(o.x), mo = o.y > AGUA + 4; o.vy = mo ? Math.min(o.vy + 200 * dt, 26) : o.vy + 480 * dt; o.vx *= 1 - dt * (o.y >= s - 1 ? 8 : 1); o.x = clamp(o.x + o.vx * dt, 20, MW - 20); o.y += o.vy * dt; if (o.y >= suelo(o.x)) { if (o.vy > 60) sfx.tch(); o.y = suelo(o.x); o.vy = o.vy > 90 ? -o.vy * .35 : 0; } }
    this.dr = this.dr.filter(o => !o.fin);
    if (this.topo && this.topo.v) { this.topo.x += this.topo.v * dt; if (this.topo.x > this.p.x + 400) this.topo = null; }
    if (this.perro) { const f = this.perro, o = this.dr.find(o => o.tirado); if (f.st === 'va') { if (!o) f.st = 'huye'; else { const d = o.x - f.x; f.x += Math.sign(d) * 170 * dt; f.dir = Math.sign(d); if (Math.abs(d) < 12 && o.t > .8) { f.st = 'huye'; f.palo = true; o.fin = true; this.dr = this.dr.filter(o => !o.fin); sfx.bien(); avisar('Un Fregón se llevó el palo. Se lo ve feliz.', 4); } } } else { f.dir = 1; f.x += 190 * dt; if (f.x > this.cam.x + W + 60) this.perro = null; } }
    for (const f of this.pz) { f.x += f.v * dt; if (suelo(f.x) < f.y + 10) { f.v *= -1; f.x += f.v * dt * 3; } }
  },
  jugador(dt) {
    if (J.bolsa) { bolsa = { i: 0 }; sfx.mov(); return; } const p = this.p; for (const o of this.dr) if (!o.fin && o.t > .55 && Math.hypot(o.x - p.x, o.y - p.y + (p.agua ? 6 : 4)) < 22 && this.recoger(o)) o.fin = true; this.dr = this.dr.filter(o => !o.fin);
    const vm = 78 * (1 + G.mej.aletas * .2) * (G.correr ? 1.2 : 1), ax = (K.right ? 1 : 0) - (K.left ? 1 : 0), ay = (K.down ? 1 : 0) - (K.up ? 1 : 0);
    if (ax) p.dir = ax; const era = p.agua; p.agua = p.y > AGUA + 8;
    if (p.agua !== era) { chispas(p.x, AGUA, 10, ['#fff', '#a0f0f0'], 70); sfx.plaf(); if (p.agua) p.vy *= .35; }
    this.inv -= dt; p.an += p.agua ? (ax || ay ? dt * (G.correr ? 9 : 6) : 0) : dt * Math.abs(p.vx) / 10; let sup = false; const dv = dash(p, p.piso && !p.agua);
    if (p.agua) {
      p.vx += (ax * vm - p.vx) * Math.min(1, dt * 5); p.vy += (ay * vm * .9 - (ay ? 0 : 8) - p.vy) * Math.min(1, dt * 5);
      if (p.y < AGUA + 14 && !K.down) { sup = true; p.vy = 0; p.y += (AGUA + 12 + Math.sin(clock * 3) - p.y) * Math.min(1, dt * 10); } // nadando no se salta: se sale por la orilla
      if (Math.random() < dt * 3 && !sup) parts.push({ x: p.x + p.dir * 12, y: p.y - 16, vx: rnd(-4, 4), vy: -28, t: 1.3, c: '#b8f4f4', g: -10, b: 1 });
    } else {
      if (G.correr && p.piso && Math.abs(p.vx) > 60 && Math.random() < dt * (ax * p.vx < 0 ? 60 : 14)) parts.push({ x: p.x - Math.sign(p.vx) * 8, y: p.y - 2, vx: -p.vx * .15, vy: rnd(-22, -6), t: rnd(.2, .45), c: pick(['#e8dcc0', '#c8b898']), g: 30 });
      p.vx += (ax * (G.correr ? 150 : 82) - p.vx) * Math.min(1, dt * (ax ? 6.5 : 9)); p.vy += 520 * dt; if (p.piso && (J.jump || J.up)) { p.vy = -190; sfx.salto(); } }
    if (dv) { p.vx = dv; if (p.vy > 0) p.vy = 0; this.inv = Math.max(this.inv, .1); parts.push({ x: p.x, y: p.y - rnd(4, 24), vx: -dv * .2, vy: 0, t: .3, c: '#fff', g: 0 }); }
    this.air = clamp(this.air + (p.agua && !sup ? -4.5 * (G.correr ? 1.4 : 1) * (G.mascota === 'sopa' ? .65 : 1) : 20) * dt, -1, 100);
    p.x = clamp(p.x + p.vx * dt, 12, MW - 14); p.y += p.vy * dt; const s = suelo(p.x); p.piso = false; if (p.y >= s || (!p.agua && p.vy >= 0 && p.y > s - 9 && s < AGUA + 6)) { p.y = s; p.vy = Math.min(0, p.vy); p.piso = true; }
    if (G.mascota && !SEG) { const m = this.pet, mx = p.x - p.dir * 36; m.x += (mx - m.x) * Math.min(1, dt * 3); m.y += (Math.min(suelo(m.x), p.agua ? p.y + 4 : MH) - m.y) * Math.min(1, dt * 7); if (Math.abs(m.x - p.x) > 400) m.x = p.x; }
    for (const q of this.pin) { q.yy = q.y + Math.sin(clock * 1.1 + q.ph) * q.r; q.xx = q.x + Math.cos(clock * .6 + q.ph) * 20; if (Math.hypot(q.xx - p.x, q.yy - (p.y - 10)) < 17) this.herir(20, Math.sign(p.x - q.xx || 1) * 170); }
    if (!p.agua) this.vida = Math.min(100, this.vida + 1.5 * dt);
    if (this.vida <= 0) { if (cae(8)) return; this.vida = 1; decir([['brasa', 'Te dieron una paliza. Te traje a casa, pero la mitad de la bolsa quedó por el camino.']], () => regresar(OX + 60, () => this.caer())); return; }
    if (this.air <= 0) { if (cae(8)) return; this.desmayo(); return; }
    if (J.domar) { const b = this.bichoCerca(); if (b) this.domar(b); else if (!G.domar) avisar('Para domar, primero compra todas las mejoras.'); }
    else if (J.act) { const q = this.cerca(); if (q) this.actuar(q); }
    this.tras(dt);
  },
  tras(dt) { // cada jugador tiene su propia cámara
    const p = this.p;
    this.cam.x += (clamp(p.x - W / 2 + p.dir * 24, 0, MW - W) - this.cam.x) * Math.min(1, dt * 4); this.cam.y += (clamp(p.y - 125, 0, MH - H) - this.cam.y) * Math.min(1, dt * 5);
  },
  dibPJ() {
    const p = this.p; if (this.ko > 0) return burbuja(p, this.ko); marca(p, p.y - (p.agua ? 34 : 52));
    if (!(this.inv > .12 && clock * 14 % 2 < 1)) { if (p.agua) D(swimmer(p.an % 2 | 0), p.x, p.y + 3, p.dir < 0); else D(human(BRUK, !p.piso ? 4 : Math.abs(p.vx) > 8 ? cuadro(p.an) : 0), p.x, p.y + 2, p.dir < 0); }
  },
  draw() {
    // La cámara se redondea junto con el personaje: así no tiembla al correr
    const p = this.p, cx = Math.round(p.x) - Math.round(p.x - this.cam.x), cy = Math.round(p.y) - Math.round(p.y - this.cam.y), q = this.t < 45 ? 2 : this.t < 110 ? 1 : 0, ve = (x, m = 60) => x > cx - m && x < cx + W + m;
    g.drawImage(cielo(q), 0, 0); const sy = 26 + (1 - this.t / this.sol) * 90 - cy * .3; g.drawImage(mk('sol' + q, 34, 34, z => { z.e(17, 17, 15, 15, q === 2 ? '#ffe090' : '#fff6c8'); z.e(17, 17, 12, 12, q === 2 ? '#ff9850' : '#ffe880'); }, null), 290, sy);
    for (let i = 0; i < 5; i++) { const nx = ((i * 97 + clock * 3 - cx * .1) % 460 + 460) % 460 - 50; D(mk('nub' + i % 2, 60, 22, z => { z.e(20, 14, 16, 6, '#fff'); z.e(32, 10, 12, 8, '#fff'); z.e(44, 15, 12, 5, i % 2 ? '#e8f4f8' : '#fff'); }, null), nx, 40 + i * 13 % 34 - cy * .2); }
    const L = (s, f, y) => { const o = -((cx * f) % 512); g.drawImage(s, Math.round(o), y - Math.round(cy * (.3 + f))); g.drawImage(s, Math.round(o) + 512, y - Math.round(cy * (.3 + f))); };
    L(q === 2 ? monte(1, '#6c4880', '#985c90', 44, 2) : monte(2, '#5c98b0', '#88bcc4', 44, 2), .15, 34); if (q === 2) L(monte(3, '#483868', '#68487c', 30, 3), .3, 66); else { // misma silueta en todas las zonas; solo el color cambia, de a poco
      L(monte(4, '#3c7c78', '#5ca484', 30, 3), .3, 66); const seco = clamp(Math.min(cx - 2300, 3350 - cx) / 260, 0, 1), hongo = clamp((cx - 3420) / 260, 0, 1);
      if (seco) { g.globalAlpha = seco; L(monte(4, '#8c9c58', '#c0b868', 30, 3, 'seco'), .3, 66); } if (hongo) { g.globalAlpha = hongo; L(monte(4, '#7c5c80', '#a87890', 30, 3, 'hongo'), .3, 66); } g.globalAlpha = 1; }
    const ay = AGUA - cy; if (ay < H) { const f = Math.max(0, -ay); g.drawImage(fondo, 0, f, W, H, 0, Math.max(0, ay), W, H); }
    g.save(); g.translate(-cx, -cy);
    g.globalAlpha = .1; g.fillStyle = '#d8fff0'; for (let i = 0; i < 37; i++) { const x = i * 130 + Math.sin(clock * .3 + i) * 14; if (!ve(x, 120)) continue; g.beginPath(); g.moveTo(x, AGUA); g.lineTo(x + 20, AGUA); g.lineTo(x - 30, AGUA + 180); g.lineTo(x - 74, AGUA + 180); g.fill(); } g.globalAlpha = 1;
    for (let x = Math.floor((cx - 20) / 23) * 23; x < cx + W + 20; x += 23) { const s = suelo(x); if (x < 0 || s < AGUA + 30) continue; const n = 5 + x * 7 % 9; for (let i = 0; i < n; i++) R(x + Math.sin(clock * 1.4 + i * .5 + x) * i * .5, s - i * 5, 3, 6, ['#1c6c64', '#2c8c70', '#5cb878'][(x + i) % 3]); }
    for (const f of this.pz) if (ve(f.x)) D(pez(f.c), f.x, f.y, f.v < 0);
    if (ve(105)) D(puerta(false), 105, suelo(105) + 4); if (ve(OX + 58)) D(casa, OX + 58, suelo(OX + 58) + 3); if (ve(2900, 100)) D(molino((clock * 3 | 0) % 6), 2900, suelo(2900) + 3);
    for (const [s, x] of DECO) if (ve(x)) D(s, x, suelo(x) + 3);
    if (ve(OX + 1690, 90)) { for (let i = 0; i < 3; i++) { const x = OX + 1672 + i * 28, y = suelo(x) + 2; R(x - 18, y - 44 + i % 2 * 5, 2, 34, '#8c5838'); panel(x - 31, y - 58 + i % 2 * 5, 27, 16, '#f0e8d0', '#c83c40'); T((G.jefe ? ['¡SÍ!', 'COLA', 'VOTO'] : ['¡NO!', 'COLA', 'PARO'])[i], x - 17, y - 54 + i % 2 * 5, '#a82838', .5); D(modorro('mira'), x, y, i === 1); } if (G.dia < 2) T('Asamblea: mañana', OX + 1690, suelo(OX + 1690) - 74, '#fff', .5, INK); }
    g.drawImage(terreno, cx, cy, W, H, cx, cy, W, H);
    // Pasto y flores
    for (let x = Math.floor(cx / 11) * 11; x < cx + W + 11; x += 11) { const s = suelo(x); if (s > AGUA - 6) continue; const h = x * 7919 % 13, b = x > 3760 ? 2 : x > 2560 && x < 3230 ? 1 : 0, w = Math.sin(clock * 2 + x) > .4 ? 1 : 0; if (h < 6) { R(x, s - 4, 1, 5, ['#5cac48', '#e0c050', '#b06070'][b]); R(x + 2 + w, s - 6, 1, 7, ['#9ad850', '#f8e080', '#e89868'][b]); } else if (h < 9) { R(x + 1, s - 5, 1, 6, '#48883c'); R(x + w, s - 8, 3, 3, [['#ff88a8', '#fff', '#ffd050'], ['#e85848', '#fff', '#f8a040'], ['#b088e0', '#a8f0f0', '#ffd8a0']][b][h - 6]); R(x + 1 + w, s - 7, 1, 1, '#a85020'); } }
    for (const o of this.os) if (ve(o.x)) D(ostra(o.a), o.x, o.y);
    for (const e of this.en) {
      if (!ve(e.x)) continue; const s = e.y + (e.bal ? 6 : 2);
      if (e.k === 'sopa') { if (e.bal) { R(e.x - 30, s - 4, 62, 5, INK); R(e.x - 29, s - 4, 60, 3, '#a86c40'); for (let i = 0; i < 5; i++) R(e.x - 29 + i * 13, s - 4, 1, 3, '#6c4030'); } D(modorro(e.st), e.x, s - (e.bal ? 3 : 0)); if (e.st === 'cola') { const z = clock * .7 % 1; T('z', e.x - 18 - z * 6, s - 32 - z * 12, '#fff', 0, INK); } }
      if (e.k === 'brocheta') D(rana(e.st === 'llora' ? 'llora' : e.pose), e.x, s);
      if (e.k === 'risotto') { D(sombrillo(e.st), e.x, s + 1, Math.cos(clock * .2 + e.ph) > 0); if (e.st === 'cola') { g.globalAlpha = .12 + Math.sin(clock * 2 + e.ph) * .04; g.fillStyle = '#a8f0f0'; g.beginPath(); g.arc(e.x, s - 24, 24, 0, 7); g.fill(); g.globalAlpha = 1; } }
      if (e.k === 'pinzas') { D(tetero(clock * (e.susto ? 10 : 3) % 2 | 0, e.st !== 'corte'), e.x, s); const z = (clock * .5 + e.ph * .3) % 1; g.globalAlpha = 1 - z; R(e.x + 17 + Math.sin(z * 9) * 2, s - 26 - z * 22, 2, 2, '#fff'); g.globalAlpha = 1; }
      if (e.mira > 0) { panel(e.x - 38, e.y - 66, 76, 11 * e.frase.length + 5, '#fff8e8', '#5f9660'); e.frase.forEach((l, i) => T(l, e.x, e.y - 61 + i * 11, INK, .5)); }
    }
    for (const o of this.dr) { const y = o.y + (o.vy === 0 ? Math.sin(clock * 5 + o.x) * 1.5 - 2 : 0); if (o.t > .5) R(o.x - 6, o.y, 12, 1, 'rgba(27,18,48,.35)'); D(ingr(o.k), o.x, y); if ((clock * 3 + o.x | 0) % 4 === 0) R(o.x + 5, y - 13, 2, 2, '#fff'); }
    for (const w of this.pin) if (ve(w.x)) D(pinchon(clock * 4 % 2 | 0), w.xx || w.x, (w.yy || w.y) + 14);
    if (this.topo) D(topadillo(this.topo.llave), this.topo.x, suelo(this.topo.x) + 2, this.topo.v > 0); if (this.perro) D(fregon(clock * 10 % 2 | 0, !!this.perro.palo), this.perro.x, suelo(this.perro.x) + 2, this.perro.dir > 0);
    if (this.surge) { g.strokeStyle = '#ffe070'; g.lineWidth = 2; g.beginPath(); g.arc(this.surge.x, this.surge.y, this.surge.r, 0, 7); g.stroke(); }
    if (G.mascota) D(bicho(G.mascota), this.pet.x, this.pet.y + 2, p.dir > 0, .6);
    cada(() => this.dibPJ());
    fx();
    if (ay > -10 && ay < H + 10) { g.globalAlpha = .3; for (let x = cx - cx % 4; x < cx + W; x += 4) if (suelo(x) > AGUA) R(x, AGUA + Math.sin(x * .06 + clock * 2) * 1.5, 4, 8, '#58d0d0'); g.globalAlpha = 1; for (let x = cx - cx % 4; x < cx + W; x += 4) if (suelo(x) > AGUA) R(x, AGUA + Math.sin(x * .06 + clock * 2) * 1.5, 4, 1, (x >> 2) % 7 < 3 ? '#fff' : '#b0f0e8'); }
    const c = !mg && !dlg && this.cerca(), bc = !mg && !dlg && this.bichoCerca(); if (c) { const x = c.ost ? c.ost.x : c.x || p.x, y = (c.ost ? c.ost.y - 16 : c.x ? c.y - 46 : p.y - 46) + Math.sin(clock * 5) * 2, s = c.ost ? 'E abrir' : c.casa ? 'E tocar la puerta' : c.puerta ? 'E puerta de musgo' : c.jefe ? (G.jefe ? 'E revancha' : 'E negociar') : c.k === 'sopa' ? (c.st === 'corte' ? 'Está creciendo' : 'E cortar') : c.k === 'brocheta' ? 'E batirse' : c.k === 'risotto' ? 'E cortar hongo' : 'E lanzar red'; { const w = Math.max(44, tw(s) + 10); zona(x - w / 2, y - 5, w, c.ost ? 34 : 60); } T(s, x, y, c.st === 'corte' ? '#ff9080' : '#ffe070', .5, INK); }
    if (bc) { T('F domar', bc.x, bc.y - 58, '#ffa8c0', .5, INK); zona(bc.x - 28, bc.y - 63, 56, 15, 'domar'); }
    g.restore(); if (q === 2) R(0, 0, W, H, 'rgba(255,96,48,.13)');
    const hx = p.x - cx, tapa = hx < (DOS ? 212 : 118) && p.y - cy - 46 < (DOS ? 56 : 74); g.globalAlpha = tapa ? .3 : 1; // el panel no tapa al personaje
    panel(6, 6, 86, 35); T('Vida', 11, 10, '#ff9098'); R(38, 11, 48, 6, INK); R(39, 12, 46 * clamp(this.vida / 100, 0, 1), 4, this.vida < 35 && clock * 6 % 2 < 1 ? '#fff' : '#e85868');
    T('Aire', 11, 20, '#a0f0f0'); R(38, 21, 48, 6, INK); R(39, 22, 46 * clamp(this.air / 100, 0, 1), 4, this.air < 30 ? '#ff6058' : '#58d8d8'); T('Sol', 11, 30, '#ffe080'); R(38, 31, 48, 6, INK); R(39, 32, 46 * clamp(this.t / this.sol, 0, 1), 4, '#ffc040');
    if (DOS) como(1 - act, () => { const o = this.p, sx = o.x - cx; if (sx < 0 || sx > W) { g.globalAlpha = 1; T(sx < 0 ? '←' : '→', sx < 0 ? 6 : W - 6, 100, PJC(), sx < 0 ? 0 : 1, INK, 2); g.globalAlpha = tapa ? .3 : 1; } panel(98, 6, 86, 25, '#2b1d45', PJC()); T('Vida', 103, 10, '#ff9098'); R(130, 11, 48, 6, INK); R(131, 12, 46 * (this.ko > 0 ? 0 : clamp(this.vida / 100, 0, 1)), 4, this.vida < 35 && clock * 6 % 2 < 1 ? '#fff' : '#e85868'); T('Aire', 103, 20, '#a0f0f0'); R(130, 21, 48, 6, INK); R(131, 22, 46 * clamp(this.air / 100, 0, 1), 4, this.air < 30 ? '#ff6058' : '#58d8d8'); });
    zona(52, 45, 42, 12, 'run'); dashHud(6, 45); T(G.correr ? 'Corre' : 'Camina', 55, 48, '#fff', 0, INK); let ix = 6; for (const k of ['llave', 'palo']) if (G[k]) { g.drawImage(ingr(k), ix, 60); ix += 18; } if (G.avisos) T('Avisos ' + G.avisos + '/3', ix, 63, '#ff9080', 0, INK);
    g.globalAlpha = hx > W - 122 && p.y - cy - 46 < 34 ? .3 : 1;
    zona(W - 104, 6, 98, 46, 'bolsa'); panel(W - 104, 6, 98, 25); T('Día ' + G.dia, W - 99, 10, '#ffd070'); T(plata(G.din), W - 11, 10, '#fff', 1); T('Nevera ' + this.kg() + '/' + this.max() + ' kg', W - 99, 20, '#c8b0e0');
    this.bag.forEach((b, i) => g.drawImage(ingr(b.k), W - 22 - i % 6 * 16, 35 + (i / 6 | 0) * 15));
    g.globalAlpha = 1;
  }
};
