// La Última Cola: reglas y escenas. Cada escena tiene upd(dt) y draw().
// ---------- Balance: los números para ajustar están acá ----------
const PLATOS = {
  sopa: { n: 'Sopa de Cola de Modorro', c: 'Sopa', p: 640, ing: 'Cola de Modorro', kg: 3, d: 'Cola de origen emocional, en caldo lento.' },
  brocheta: { n: 'Brocheta «sin rana»', c: 'Brocheta', p: 250, ing: 'Espárrago de duelo', kg: 1, d: 'Espárrago ganado en duelo. La rana está bien.' },
  pinzas: { n: 'Pinzas de Tetero al ajillo', c: 'Pinzas', p: 320, ing: 'Pinza de Tetero', kg: 2, d: 'Vuelven a crecer. Él dice que no es el punto.' },
  risotto: { n: 'Risotto «No preguntes»', c: 'Risotto', p: 480, ing: 'Hongo farol', kg: 2, d: 'Brilla un poco. Es normal. Creemos.' },
  arroz: { n: 'Arroz de la Abuela', c: 'Arroz', p: 80, d: 'Siempre hay. Nadie pregunta por qué.' }
};
const CAZA = ['sopa', 'brocheta', 'pinzas', 'risotto'];
const DIA_SEG = 220, NOCHE_SEG = 100, RACIONES = 2, CUOTAS = [5000, 10000, 16000, 24000];
const ESTRELLA = [0, .5, .85, 1.2];
const ESPERA_SEG = 52; // segundos que aguanta un cliente
const PERFECTO = .8, RECHAZO = .5; // calidad mínima para que el cliente no se enoje / no devuelva el plato
const COLA_DIAS = 2, LLAVE_PROB = .02, DASH_CD = 3, PILA = 10;
const ARMAS = ['Cuchillo de plástico', 'Cuchillo de cocina', 'Cuchillo jamonero', 'Machete'];
const MEJORAS = [
  { k: 'filo', n: 'Arma', d: 'Corte perfecto más fácil', p: [900, 2400, 4800] },
  { k: 'nevera', n: 'Nevera más grande', d: '+6 kg de carga', p: [1200, 2800] },
  { k: 'aletas', n: 'Aletas rápidas', d: 'Nadas un 20% más rápido', p: [1000, 2400] },
  { k: 'farol', n: 'Farolitos', d: 'Los clientes esperan más', p: [1300, 3000] },
  { k: 'armario', n: 'Armario', d: 'Un casillero: guarda hasta 10', p: [1100, 2500, 4200] }
];
const todoComprado = () => MEJORAS.every(m => G.mej[m.k] >= m.p.length);
const nuevo = () => ({ dia: 1, din: 0, deuda: 500000, cuota: 0, stock: { sopa: [], brocheta: [], pinzas: [], risotto: [] }, mej: { filo: 0, nevera: 0, aletas: 0, farol: 0, armario: 0 }, arm: [null, null, null], look: null, avisos: 0, sinMod: 0, llave: false, palo: false, reina: null, domar: false, mascota: null, correr: false, cort: {}, vistos: [], jefe: false, antojo: 'brocheta', rep: [], intro: false, enojo: 0, vendidos: { sopa: 0, brocheta: 0, pinzas: 0, risotto: 0, arroz: 0 } });
let G = nuevo(), ranura = 0;
const precio = k => Math.round(PLATOS[k].p * (1 + .1 * nivel(k)) * (k === 'sopa' && G.jefe ? 1.25 : 1));
const nivel = k => Math.min(4, Math.floor(G.vendidos[k] / 8)); // cada 8 ventas, un nivel
const plata = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');

// ---------- Entrada ----------
let K = KT, J = JT; // mantenidas y recién pulsadas. En el modo de a dos apuntan a las del jugador actual (ver dos.js)
const MAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', KeyE: 'act', Enter: 'act', KeyZ: 'act', ShiftLeft: 'run', ShiftRight: 'run', KeyQ: 'dash', KeyX: 'dash', Tab: 'bolsa', KeyF: 'domar', KeyM: 'mute', KeyP: 'pausa', Escape: 'pausa' };
const press = (k, i = 0) => { auInit(); if (Red.inv && k !== 'mute') { if (!KT[k]) Red.env({ k, d: 1 }); KT[k] = true; return; } for (const [a, b] of [[KT, JT], [KS[i], JS[i]]]) { if (!a[k]) b[k] = true; a[k] = true; } };
addEventListener('keydown', e => { const k = MAP[e.code]; if (!k || e.ctrlKey || e.metaKey || escribe(e)) return; e.preventDefault(); if (!e.repeat) press(k); });
const libera = k => { KT[k] = KS[0][k] = false; if (Red.inv) Red.env({ k, d: 0 }); };
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) libera(k); });
addEventListener('blur', () => { soltar(); sueltaRaton(0); dedo = null; if (Red.inv) Red.env({ suelta: 1 }); if (Esc.pausable) pausa = true; });
document.querySelectorAll('[data-k]').forEach(b => {
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); press(b.dataset.k); });
  for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => { b.classList.remove('on'); libera(b.dataset.k); });
});
// Cada píxel del juego ocupa un número entero de píxeles de la pantalla: así nada se deforma al moverse
function escala() { const r = devicePixelRatio || 1, s = Math.min(innerWidth / W, innerHeight / H) * r, z = (s >= 2 ? Math.floor(s + .01) : s) / r; cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px'; cv.style.transform = ''; const b = cv.getBoundingClientRect(), a = v => (Math.round(v * r) - v * r) / r; cv.style.transform = 'translate(' + a(b.left) + 'px,' + a(b.top) + 'px)'; }
addEventListener('resize', escala); escala();

// ---------- Efectos, avisos y diálogos ----------
let parts = [], floats = [], shake = 0, aviso = null, dlg = null, fade = 0, fadeCb = null, pausa = false, Esc = null, clock = 0;
function chispas(x, y, n, cols, v = 60) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(v * .3, v); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, t: rnd(.3, .8), c: pick(cols), g: 120 }); } }
const flota = (s, x, y, c = '#fff') => floats.push({ s, x, y, c, t: 1.3 });
const avisar = (s, t = 3) => aviso = { s, t };
const NOM = { bruk: 'Bruk', brasa: 'Doña Brasa', lia: 'Lía, inspectora', garza: 'El cobrador', petra: 'Petra, geóloga VIP', mayor: 'Modorro Mayor', modorro: 'Modorro' };
const VOZ = { bruk: 300, brasa: 200, lia: 420, garza: 160, petra: 260, mayor: 110, modorro: 130 };
// op: [[texto, función], ...]. La última opción es la segura y sale marcada, para que repetir E no decida por ti
const decir = (l, cb, op) => dlg = { l, i: 0, n: 0, cb, op, oi: op ? op.length - 1 : 0, w: 0 };
function dlgUpd(dt) {
  const [w, s] = dlg.l[dlg.i], a = dlg.n | 0; dlg.n = Math.min(s.length, dlg.n + dt * 48);
  if ((dlg.n | 0) !== a && (dlg.n | 0) % 3 === 0) sfx.voz(VOZ[w]);
  if (dlg.op && dlg.i === dlg.l.length - 1) {
    if (dlg.n < s.length) return; dlg.w += dt; const n = dlg.op.length;
    if (J.left || J.up) { dlg.oi = (dlg.oi + n - 1) % n; sfx.mov(); } if (J.right || J.down) { dlg.oi = (dlg.oi + 1) % n; sfx.mov(); }
    if (J.act && dlg.w > .4) { const f = dlg.op[dlg.oi][1]; dlg = null; sfx.ok(); f && f(); } return;
  }
  if (J.act || J.jump) { if (dlg.n < s.length) dlg.n = s.length; else if (++dlg.i >= dlg.l.length) { const cb = dlg.cb; dlg = null; cb && cb(); } else { dlg.n = 0; sfx.mov(); } }
}
function dlgDraw() {
  const [w, s] = dlg.l[dlg.i], hab = dlg.n < s.length && clock * 9 % 2 < 1; modal();
  R(0, 0, W, H, 'rgba(18,12,34,.45)'); panel(8, 146, 368, 62);
  g.drawImage(face(w, hab ? 1 : 0), 14, 118); R(90, 152, 1, 50, '#6c4c80');
  T(NOM[w], 98, 153, '#ffd070'); let n = dlg.n | 0;
  wrap(s, 266).forEach((l, i) => { T(l.slice(0, Math.max(0, n)), 98, 167 + i * 11); n -= l.length + 1; });
  if (dlg.op && dlg.i === dlg.l.length - 1 && dlg.n >= s.length) { let x = 98; dlg.op.forEach(([t], i) => { const w = tw(t) + 14; R(x, 190, w, 13, i === dlg.oi ? '#c83c40' : '#4a3468'); zona(x, 187, w, 19, 'act', () => { if (dlg && dlg.op) dlg.oi = i; }); T(t, x + 7, 193, i === dlg.oi ? '#fff' : '#c8b0e0'); x += w + 6; }); }
  else if (dlg.n >= s.length && clock * 3 % 2 < 1) T('E', 364, 195, '#ffd070');
}
const ir = e => { if (fadeCb) return; fade = .001; fadeCb = () => { parts = []; floats = []; aviso = null; Esc = e; e.init && e.init(); }; };
function estrellas(n, x, y, al = .5) { T('★'.repeat(n), x, y, '#ffd040', al, INK); }

// ---------- Minijuegos ----------
let mg = null;
// Barra de precisión: 3 estrellas en el centro, 2 en el borde
function mgCorte(titulo, extra, cb, vueltas = 1) {
  const w = 9 + extra * 6; let t = 0, z = rnd(24, 96), left = vueltas, sum = 0, flash = 0;
  mg = {
    upd(dt) { t += dt; flash -= dt; const v = 2.5 + (vueltas - left) * .6, c = 60 + 58 * Math.sin((t - RET()) * v); this.c = 60 + 58 * Math.sin(t * v); if (J.act && t > .25) { const d = Math.abs(c - z), s = d < w / 2 ? 3 : d < w / 2 + 11 ? 2 : 1; sum += s; flash = .2; sfx.tch(); if (--left <= 0) { mg = null; cb(Math.round(sum / vueltas)); } else z = rnd(24, 96); } },
    draw() { panel(116, 54, 152, 46); T(titulo, 192, 60, '#ffe8b8', .5); R(131, 75, 122, 12, INK); R(132, 76, 120, 10, '#4a3468'); const bx = 132 + z; g.save(); g.beginPath(); g.rect(132, 76, 120, 10); g.clip(); R(bx - w / 2 - 11, 76, w + 22, 10, '#e0a030'); R(bx - w / 2, 76, w, 10, '#68c860'); g.restore(); R(132 + this.c - 1, 72, 3, 18, flash > 0 ? '#fff' : '#ff6058'); T('E', 192, 90, '#a890c0', .5); }, c: 0
  };
}
// Red: esperar el tirón y reaccionar
function mgRed(cb) {
  let t = 0, at = rnd(.9, 2.4);
  mg = {
    upd(dt) { t += dt; if (t >= at && t - dt < at) tone(1200, 0, .12); if (J.act && t > .2) { const r = t - at - RET(); mg = null; cb(r < 0 ? 0 : r < .38 ? 3 : r < .62 ? 2 : 1); } else if (t > at + 1) { mg = null; cb(0); } },
    draw() { panel(116, 54, 152, 40); const ya = t >= at; T(ya ? '¡TIRA!' : 'Red lanzada… espera el tirón', 192, ya ? 62 : 60, ya ? '#ff7060' : '#ffe8b8', .5, null, ya ? 2 : 1); if (!ya) R(186 + Math.sin(t * 7) * 3, 74, 12, 12, '#c0a0e0'); }
  };
}
// Duelo: parar con la dirección que marca la rana
function mgDuelo(r, cb) {
  const dirs = { up: 'hi', left: 'mid', down: 'lo' }, ar = { up: '↑', left: '←', down: '↓' }; let i = 0, ok = 0, err = 0, t = 0, d = null, pausaT = .7;
  mg = {
    upd(dt) {
      t += dt;
      if (!d) { if (t > pausaT) { d = pick(['up', 'left', 'down']); r.pose = dirs[d]; t = 0; sfx.tch(); } return; }
      const lim = 1.15 - i * .1 + RET(); const hit = ['up', 'left', 'right', 'down'].find(k => J[k]);
      if (hit || t > lim) {
        if (hit === d || (hit === 'right' && d === 'left')) { ok++; sfx.ok(); chispas(r.x - 18, r.y - 22, 8, ['#fff', '#ffe070']); } else { err++; sfx.golpe(); shake = .2; }
        i++; d = null; t = 0; r.pose = 'idle'; pausaT = rnd(.35, .8); if (ok >= 4 || err >= 3) { mg = null; cb(err >= 3 ? 0 : 3 - err); }
      }
    },
    draw() {
      if (MOUSE[VISTA].usado) ['left', 'up', 'down'].forEach((k, j) => { const x = 134 + j * 40; panel(x, 100, 36, 22, '#4a3468'); T(ar[k], x + 18, 104, '#fff', .5, INK, 2); zona(x, 98, 36, 26, k); });
      panel(104, 46, 176, 50); T('En guardia: para con la flecha', 192, 52, '#ffe8b8', .5); if (d) { T(ar[d], 192, 66, '#ff7060', .5, INK, 2); R(142, 86, 100 * (1 - t / (1.15 - i * .1)), 3, '#ffd070'); } else T('…', 192, 68, '#a890c0', .5); T('♥'.repeat(3 - err), 112, 84, '#ff6070'); T(ok + '/4', 272, 84, '#80e080', 1); }
  };
}
// Hervor: mantener la temperatura en la franja
function mgHervor(cb, pl = 'sopa') {
  let v = .2, vel = 0, pr = 0, t = 0;
  mg = {
    upd(dt) { t += dt; vel += (K.act ? 1.5 : -1.2) * dt; vel = clamp(vel, -.7, .7); v += vel * dt; if (v < 0 || v > 1) { v = clamp(v, 0, 1); vel = 0; } if (v > .42 && v < .82) pr += dt / 1.9; if (pr >= 1 || t > 11) { mg = null; cb(clamp(1.3 - t / 18, .3, 1) * Math.min(1, pr + .1)); } },
    draw() { panel(114, 20, 156, 68); T('Mantén E o clic: hervor', 192, 26, '#ffe8b8', .5); R(142, 38, 12, 44, INK); R(143, 39, 10, 42, '#4a3468'); R(143, 39 + 42 * .18, 10, 42 * .4, '#68c860'); R(140, 38 + 42 * (1 - v), 16, 3, '#ff6058'); D(plato(pl, 1), 205, 82, false, .5); R(172, 80, 70, 3, INK); R(172, 80, 70 * pr, 3, '#ffd070'); }
  };
}
// Parrilla: girar tres veces cuando pasa por el punto
function mgParrilla(cb) {
  let a = 0, n = 0, q = 0, col = '';
  mg = {
    upd(dt) { const ve = .92 + n * .12; a += dt * ve; if (J.act || a > 1.1) { const d = Math.abs(a - RET() * ve - .75); q += d < .13 ? 1 : d < .24 ? .7 : .25; col = d < .13 ? '#68c860' : d < .24 ? '#e0a030' : '#ff6058'; a = 0; n++; sfx.tch(); if (n >= 3) { mg = null; cb(q / 3); } } },
    draw() { panel(114, 20, 156, 68); T('E o clic: gira en lo verde', 192, 26, '#ffe8b8', .5); D(plato('brocheta', 1), 192, 74, n % 2 === 1, .45); R(142, 76, 100, 7, INK); R(142 + 51, 76, 48, 7, '#e0a030'); R(142 + 62, 76, 26, 7, '#68c860'); R(142 + Math.min(1, a) * 98, 74, 3, 11, '#fff'); for (let i = 0; i < 3; i++) R(180 + i * 9, 36, 6, 3, i < n ? col : '#4a3468'); }
  };
}
// Tabla: secuencia de flechas
function mgTabla(cb) {
  const ks = ['up', 'down', 'left', 'right'], ar = { up: '↑', left: '←', down: '↓', right: '→' }, s = Array.from({ length: 4 }, () => pick(ks)); let i = 0, er = 0, t = 0;
  mg = {
    upd(dt) { t += dt; const h = ks.find(k => J[k]); if (h) { if (h === s[i]) { i++; sfx.tch(); } else { er++; sfx.mal(); } } if (i >= 4 || t > 10) { mg = null; cb(clamp((i / 4) * (1.15 - er * .1 - Math.max(0, t - 4) * .05), .2, 1)); } },
    draw() { panel(114, 20, 156, 68); T('Corta: sigue las flechas', 192, 26, '#ffe8b8', .5); D(plato('pinzas', 1), 192, 66, false, .32); s.forEach((k, j) => zona(155 + j * 20, 64, 20, 24, j === i ? k : null)); s.forEach((k, j) => T(ar[k], 165 + j * 20, 70, j < i ? '#68c860' : j === i ? '#ffd070' : '#8870a0', .5, null, j === i ? 2 : 1)); }
  };
}
// Cocina: eliges el plato. Muestra cuántos te piden y cuántos ingredientes quedan
function mgMenu(cb) {
  const l = [...CAZA.filter(k => Carta.on[k]), 'arroz'], pend = k => Math.max(0, Noche.esperan(k).length - Noche.hechos(k)), hay = k => k === 'arroz' || G.stock[k].length > 0;
  const urg = Noche.cl.filter(c => c.st === 'espera' && c.ped.includes(c.k) && pend(c.k) && hay(c.k)).sort((a, b) => a.pa - b.pa)[0]; let i = urg ? Math.max(0, l.indexOf(urg.k)) : l.length - 1;
  mg = {
    upd() {
      if (J.up || J.down) { i = (i + (J.down ? 1 : l.length - 1)) % l.length; sfx.mov(); }
      if (J.act) { if (!hay(l[i])) { sfx.mal(); avisar('No te queda ese ingrediente.', 1.5); return; } mg = null; sfx.ok(); cb(l[i]); }
      else if (J.jump || J.left || J.right || (Noche.t <= 0 && !Noche.cl.length)) mg = null;
    },
    draw() {
      const h = 34 + l.length * 17, y0 = 86 - h; modal('jump'); panel(76, y0, 232, h); zona(76, y0, 232, h, null); T('¿Qué cocinas?', 84, y0 + 7, '#ffd070'); T('Piden', 246, y0 + 7, '#c8b0e0', .5); T('Quedan', 281, y0 + 7, '#c8b0e0', .5);
      l.forEach((k, j) => { const y = y0 + 18 + j * 17, n = pend(k), ok = hay(k); zona(80, y, 224, 17, 'act', () => { i = j; }); if (i === j) R(80, y, 224, 17, '#5c3c80'); g.globalAlpha = ok ? 1 : .4; g.drawImage(plato(k), 84, y - 1); T(PLATOS[k].c, 110, y + 5, i === j ? '#ffe070' : '#fff'); T(n || '-', 246, y + 5, n ? '#80f080' : '#8870a0', .5); T(k === 'arroz' ? 'Siempre' : G.stock[k].length, 281, y + 5, '#fff', .5); g.globalAlpha = 1; });
      T('E cocinar    Espacio cerrar', 192, y0 + h - 11, '#a890c0', .5);
    }
  };
}
function mgCerveza(cb) {
  let v = 0, em = false, t = 0;
  mg = {
    upd(dt) { // soltar antes de la línea no sirve nada: hay que terminar de llenar
      t += dt; if (K.act && t > .15) { em = true; v += dt * .5; } if (J.down) { mg = null; avisar('Dejaste la jarra. No se sirve a medias.'); return; }
      if (v >= 1.05) { mg = null; avisar('¡Se desbordó! Hay que servir otra.'); sfx.mal(); return; }
      if (em && !K.act) { em = false; v = Math.max(0, v - RET() * .5); if (v < .69) { avisar('Le falta: sigue hasta la línea.', 1.5); return; } mg = null; cb(Math.abs(v - .8) < .11 ? 1 : .85); }
    },
    draw() { panel(114, 20, 156, 68); T('Mantén E o clic hasta ahí', 192, 26, '#ffe8b8', .5); R(176, 38, 32, 46, '#c8e0f0'); R(178, 38, 28, 44, '#2b1d45'); const h = 44 * Math.min(1, v); R(178, 82 - h, 28, h, '#c84878'); if (v > .05) R(178, 82 - h, 28, 4, '#fff'); R(170, 82 - 44 * .8, 44, 1, '#ffd070'); T('→', 160, 43, '#ffd070'); }
  };
}

// ---------- Jefe: Modorro Mayor ----------
const Jefe = {
  pausable: true,
  init() { G.aire = true; AU.mode = 'jefe'; AU.step = 0; this.p = { x: 60, y: 180, vy: 0, vx: 0, dir: 1, an: 0 }; this.hp = 4; this.mm = this.mor = DOS ? 6 : 4; this.inv = 0; this.ko = 0; this.bl = 0; this.b = []; this.st = 'entra'; this.t = 1.4; this.n = 0; this.fin = false; juntar(this, { p: { x: 30, y: 180, vy: 0, vx: 0, dir: 1, an: 0 }, hp: 4, inv: 0, ko: 0, ag: false }); },
  revive() { this.hp = 2; }, rabia() { return Math.min(3, this.mm - this.mor); },
  sig() { this.bl = Math.random() * 2 | 0; const o = ['grita', 'lluvia', 'discurso']; this.st = o[this.n++ % 3]; this.t = { grita: 4.2, lluvia: 4, discurso: 5 }[this.st]; this.c = .3; if (this.st === 'discurso') avisar('¡Está dando un discurso! Llega hasta él y pulsa E', 3); },
  dano() { if (this.inv > 0 || this.ko > 0 || this.fin) return; this.hp--; this.inv = 1.3; shake = .3; sfx.golpe(); if (this.hp <= 0) { if (cae(10)) return; this.fin = true; decir([['mayor', 'Punto uno de ochenta y cuatro…'], ['bruk', '(Me rindo. Necesito aire.)']], () => { regresar(OX + 1600, () => Rio.caer()); }); } },
  upd(dt) { if (this.fin) return; this.mundo(dt); if (!this.fin) this.jugador(dt); },
  mundo(dt) { // lo que hace el jefe
    this.b = this.b.filter(b => !b.m); this.t -= dt; this.c -= dt; const p = blanco(this);
    if (this.st === 'grita' && this.c <= 0 && this.t > .9) { const alto = Math.random() < .5; this.b.push({ x: 262, y: alto ? 151 : 174, vx: -125 - this.rabia() * 12, vy: 0, s: pick(['¡PARO!', '¡YA!', '¡COLA!', '¡BASTA!']) }); this.c = 1.05; sfx.voz(100); }
    if (this.st === 'lluvia' && this.c <= 0 && this.t > .8) { this.b.push({ x: clamp(p.x + rnd(-50, 50), 20, 260), y: -10, vx: 0, vy: 105, s: null }); this.c = .38 - this.rabia() * .03; }
    if (this.st === 'discurso' && this.t <= 0) { avisar('Terminó el punto. Aplausos ensordecedores.'); cada(() => this.dano()); }
    if (this.t <= 0 && !this.fin) this.sig();
    for (const b of this.b) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > 182 || b.x < -30) b.m = 1; }
  },
  jugador(dt) {
    const p = this.p; this.inv -= dt;
    const ax = (K.right ? 1 : 0) - (K.left ? 1 : 0), ag = K.down && p.y >= 180; if (ax) p.dir = ax; this.ag = ag; p.mov = ax;
    const v = (this.st === 'discurso' ? -26 : 0) + dash(p); if (Dash.t > 0) this.inv = Math.max(this.inv, .1); p.x = clamp(p.x + ((ag ? 0 : ax * (G.correr ? 130 : 100)) + v) * dt, 14, 268); p.an += ax ? dt * (G.correr ? 15 : 9) : 0; p.vy += 620 * dt; if (p.y >= 180 && (J.jump || J.up)) { p.vy = -225; sfx.salto(); } p.y = Math.min(180, p.y + p.vy * dt); if (p.y >= 180) p.vy = 0;
    if (this.st === 'discurso' && p.x > 238 && J.act) { this.mor--; sfx.bien(); shake = .25; chispas(300, 100, 26, ['#ffe070', '#fff', '#e85848'], 120); flota(pick(['«¿Y si votamos?»', '«¿Hay merienda?»', '«¡Moción de orden!»', '«¿Esto es remunerado?»']), 200, 70, '#fff'); this.st = 'cae'; this.t = 1.6; this.b = []; if (this.mor <= 0) return this.gana(); }
    for (const b of this.b) { const w = b.s ? tw(b.s) / 2 + 4 : 7, top = p.y - (ag ? 15 : 32); if (!b.m && Math.abs(b.x - p.x) < w + 4 && b.y + 6 > top && b.y - 6 < p.y - 2) { b.m = 1; this.dano(); } }
  },
  dibPJ() {
    const p = this.p; if (this.ko > 0) return burbuja(p, this.ko); marca(p, p.y - 50); if (this.st === 'discurso' && p.x > 238) T('¡E!', p.x, p.y - 50, '#ffe070', .5, INK, 2);
    if (this.inv > 0 && clock * 14 % 2 < 1) return; const s = human(BRUK, p.y < 180 ? 1 : p.mov ? cuadro(p.an) : 0, this.inv > 0 ? 'mal' : ''); if (this.ag) { g.save(); g.translate(Math.round(p.x), 182); g.scale(p.dir, .5); g.drawImage(s, -18, -48); g.restore(); } else D(s, p.x, p.y + 2, p.dir < 0);
  },
  gana() {
    this.fin = true; const llave = () => { if (!G.llave && Math.random() < LLAVE_PROB) Rio.soltar('llave', OX + 1630, suelo(OX + 1630) - 40); };
    if (G.jefe) { decir([['mayor', 'Moción aprobada. Otra vez. Toma 120 perlas del fondo de huelga.']], () => { G.din += 120; regresar(OX + 1600, llave); }); return; }
    G.jefe = true; decir([['mayor', 'Nadie… nadie me había interrumpido con tanto interés.'], ['mayor', 'Firmemos: un gracias por corte, siesta pagada y revancha cuando quieras.'], ['bruk', '¿Y para mí?'], ['mayor', 'Dos colas donadas. Y la etiqueta «recolectado con consentimiento dudoso».'], ['brasa', 'Con esa etiqueta la sopa sube un 25%. Bendita burocracia.'], ['brasa', 'Y dicen que a veces se le cae una llave vieja. Muy, muy a veces.']], () => { G.stock.sopa.push(3, 3); regresar(OX + 1600, llave); }); },
  draw() {
    g.drawImage(cielo(2), 0, 0); g.drawImage(monte(3, '#483868', '#68487c', 30, 3), -60, 70);
    for (let i = 0; i < 9; i++) { const x = 26 + i * 32; D(modorro('mira'), x, 158 + i % 2 * 4 + (this.st === 'cae' ? Math.abs(Math.sin(clock * 9 + i)) * -5 : 0), i % 2 === 0, .7); if (i % 3 === 0) { R(x, 116, 2, 28, '#8c5838'); panel(x - 20, 104, 42, 14, '#f0e8d0', '#c83c40'); T(['UNIDOS', 'SIESTA', 'GRACIAS'][i / 3], x + 1, 108, '#a82838', .5); } }
    R(0, 180, W, 36, '#4c2a3c'); R(0, 180, W, 3, '#e0a060'); for (let i = 0; i < 20; i++) R(i * 21, 188 + i % 3 * 7, 9, 2, '#643a48');
    for (let i = 0; i < 3; i++) { R(262 + i * 34, 152, 33, 28, INK); R(263 + i * 34, 153, 31, 27, '#a86c40'); R(263 + i * 34, 158, 31, 2, '#7c4830'); R(263 + i * 34, 170, 31, 2, '#7c4830'); }
    const bo = this.st === 'cae' ? Math.sin(clock * 30) * 2 : Math.sin(clock * 3) * 2; D(mayor(this.st === 'cae' ? 'cae' : this.st === 'grita' || (this.st === 'discurso' && clock * 6 % 2 < 1) ? 'grita' : 'habla'), 316 + bo, 156);
    if (this.st === 'discurso') { for (let i = 0; i < 4; i++) { const r = (clock * 70 + i * 40) % 160; g.strokeStyle = `rgba(255,224,112,${.5 - r / 330})`; g.lineWidth = 2; g.beginPath(); g.arc(266, 112, r, 2.3, 3.9); g.stroke(); } panel(226, 34, 146, 20, '#fff8e8', '#c83c40'); T(['Punto 1: la siesta…', 'Punto 2: el flan…', 'Punto 3: la humedad…', 'Punto 4: el punto 1…'][this.n / 3 & 3], 299, 40, INK, .5); R(232, 49, 134 * clamp(this.t / 5, 0, 1), 2, '#e85848'); }
    for (const b of this.b) if (b.s) { const w = tw(b.s) + 8; panel(b.x - w / 2, b.y - 7, w, 14, '#fff8e8', '#e85848'); T(b.s, b.x, b.y - 3, '#a82838', .5); } else { R(b.x - 6, 178, 12, 2, 'rgba(0,0,0,.4)'); R(b.x - 6, b.y - 6, 12, 14, INK); R(b.x - 5, b.y - 5, 10, 12, '#fff8e8');[0, 3, 6].forEach(i => R(b.x - 3, b.y - 3 + i, 6, 1, '#a890a0')); }
    cada(() => this.dibPJ());
    fx(); vidas(this);
    T('Modorro Mayor, sindicalista', W - 10, 8, '#fff', 1, INK); R(W - 131, 20, 122, 7, INK); R(W - 130, 21, 120 * this.mor / this.mm, 5, '#e85848');
  }
};

// ---------- Carta ----------
const Carta = {
  init() { AU.mode = 'noche'; AU.step = 0; this.i = 0; this.on = { arroz: true }; CAZA.forEach(k => this.on[k] = G.stock[k].length > 0); this.nue = []; this.t = 0; },
  upd(dt) {
    this.t += dt; if (this.nue.length) { if (J.act && this.t > .7) { this.nue.shift(); this.t = 0; if (!this.nue.length) ir(Noche); else sfx.bien(); } return; }
    const ks = [...CAZA, 'arroz']; if (J.down || J.up) { this.i = (this.i + (J.down ? 1 : 5)) % 6; sfx.mov(); }
    if (J.act && !fadeCb) { if (this.i < 5) { const k = ks[this.i]; if (k === 'arroz') avisar('El arroz es innegociable.'); else if (!G.stock[k].length) { avisar('No te queda ese ingrediente.'); sfx.mal(); } else { this.on[k] = !this.on[k]; sfx.ok(); } } else { const n = ks.filter(k => this.on[k] && !G.vistos.includes(k)); G.vistos.push(...n); sfx.bien(); this.t = 0; if (n.length) this.nue = n; else ir(Noche); } }
  },
  draw() {
    if (this.nue.length) {
      zona(0, 0, W, H); const k = this.nue[0], a = Math.min(1, this.t * 3); R(0, 0, W, H, '#a82c40'); g.save(); g.translate(W / 2, 98); g.rotate(clock * .15); g.fillStyle = '#c84448'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(300, -36); g.lineTo(300, 36); g.fill(); } g.restore();
      T('Plato nuevo', W / 2, 16, '#ffe8b8', .5, INK); const s = plato(k, 1), z = a < 1 ? 1 : 1.5; D(s, W / 2, 160 + (1 - a) * 60, false, z);
      if (k !== 'brocheta') for (let i = 0; i < 6; i++) { const v = (clock * .5 + i / 6) % 1; g.globalAlpha = (1 - v) * .5; R(W / 2 - 30 + i * 12 + Math.sin(v * 7 + i) * 5, 72 - v * 36, 4, 8, '#fff'); } g.globalAlpha = 1;
      T(PLATOS[k].n, W / 2, 168, '#fff', .5, INK, tw(PLATOS[k].n) * 2 < 360 ? 2 : 1); T(PLATOS[k].d, W / 2, 192, '#ffe8b8', .5, INK); if (this.t > .7) T('E', W - 16, 200, '#ffe070', .5, INK); return;
    }
    fondoLocal(); R(0, 0, W, H, 'rgba(18,12,34,.6)'); panel(24, 12, 336, 192, '#f4e4c0', '#8c4838'); T('Carta de esta noche', W / 2, 20, '#7c2838', .5, null, 2); T('Antojo del pueblo: ' + PLATOS[G.antojo].c + ' (paga doble)', W / 2, 40, '#a85020', .5);
    [...CAZA, 'arroz'].forEach((k, i) => { const y = 52 + i * 25, s = G.stock[k], no = s && !s.length; zona(32, y - 1, 320, 25, 'act', () => { this.i = i; }); if (this.i === i) R(32, y - 1, 320, 24, '#ffc860'); g.globalAlpha = no ? .4 : 1; g.drawImage(plato(k), 38, y + 3); T(PLATOS[k].n, 68, y + 2, INK); T(k === 'arroz' ? PLATOS[k].d : s.length ? s.length + ' raciones  ' : 'Sin ingredientes', 68, y + 14, '#7c5868'); if (s && s.length) T('★'.repeat(Math.round(s.reduce((a, b) => a + b, 0) / s.length)), 68 + tw(s.length + ' raciones  '), y + 14, '#c87810'); T(plata(precio(k)), 312, y + 8, '#7c2838', 1); g.globalAlpha = 1; R(326, y + 6, 13, 13, INK); R(327, y + 7, 11, 11, '#fff8e8'); if (this.on[k] && !no) R(329, y + 9, 7, 7, '#48a050'); });
    zona(130, 177, 124, 20, 'act', () => { this.i = 5; }); R(130, 178, 124, 18, this.i === 5 ? '#c83c40' : '#8c6868'); T('Subir la persiana', W / 2, 184, '#fff', .5);
  }
};

// ---------- Restaurante ----------
let localC = null;
function fondoLocal() {
  if (!localC) localC = mk('local', W, H, p => {
    p.r(0, 0, W, 157, '#4c2c40'); for (let a = 0; a < W; a += 24) { p.r(a, 0, 1, 150, '#3c2238'); p.r(a + 1, 0, 1, 150, '#5c3848'); } p.r(0, 0, W, 10, '#2c1a30'); p.r(0, 10, W, 3, '#8c5040');
    p.r(196, 24, 82, 54, '#2c1a30'); p.r(200, 28, 74, 46, '#1c2850'); [[204, 44, 16, 30], [222, 52, 14, 22], [240, 40, 18, 34], [260, 50, 12, 24]].forEach(([a, b, c, d]) => { p.r(a, b, c, d, '#141c3c'); for (let i = 0; i < 3; i++) p.r(a + 3 + i * 4, b + 4 + i * 6, 2, 3, '#ffc860'); });
    p.r(90, 34, 92, 4, '#8c5040'); p.r(90, 60, 92, 4, '#8c5040'); for (let i = 0; i < 9; i++) { p.r(94 + i * 10, 22 + i % 3 * 2, 6, 12 - i % 3 * 2, ['#4c8c70', '#c85848', '#d8a040', '#5878b0'][i % 4]); p.r(96 + i * 10, 19 + i % 3 * 2, 2, 3, '#e8d8b0'); if (i < 6) p.e(100 + i * 15, 55, 5, 5, ['#a8b0c8', '#e0e4ec', '#fff']); }
    for (let i = 0; i < 3; i++) { p.r(292 + i * 17, 26, 13, 34, '#f4e4c0'); for (let j = 0; j < 4; j++) p.r(296 + i * 17 + j % 2 * 2, 31 + j * 6, 5, 2, '#a83040'); }
    // Cocina
    p.r(0, 118, 76, 40, '#58586c'); p.r(0, 116, 78, 4, '#a0a4b8'); p.r(6, 126, 28, 22, '#383448'); p.r(9, 130, 22, 12, '#e86030'); p.r(12, 134, 16, 8, '#ffc050'); p.r(2, 40, 68, 14, '#70748c'); p.r(12, 14, 34, 28, '#58586c'); p.r(8, 108, 28, 9, '#383448'); p.r(5, 108, 34, 2, '#80849c'); p.r(44, 113, 26, 4, '#d8a868');
    // Grifo
    p.r(340, 118, 44, 40, '#6c3c34'); p.r(338, 116, 46, 4, '#d89858'); p.r(354, 92, 14, 24, '#d8b050'); p.r(350, 90, 22, 5, '#f8e090'); p.r(346, 96, 8, 4, '#d8b050'); p.r(359, 80, 4, 11, '#c84878');
    // Piso
    p.r(0, 156, W, 60, '#7c4838'); for (let b = 0; b < 5; b++) { p.r(0, 156 + b * 12, W, 1, '#5c3030'); for (let a = b % 2 * 30; a < W; a += 60) p.r(a, 156 + b * 12, 1, 12, '#5c3030'); p.r(0, 157 + b * 12, W, 1, '#94583f'); }
  }, null);
  g.drawImage(localC, 0, 0); for (let i = 0; i < 26; i++) { const x = 200 + (i * 37 + clock * 20) % 74, y = 28 + (i * 53 + clock * 90) % 43; R(x, y, 1, 3, '#7090c8'); }
  for (let i = 0; i < 6; i++) { const x = 112 + i * 46; D(farol, x + Math.sin(clock * 1.2 + i), 34); g.globalAlpha = .06; g.fillStyle = '#ffb050'; for (const r of [16, 26, 38]) { g.beginPath(); g.arc(x, 24, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
}
const HC = [['#305890', '#4c80c0', '#88b8e8'], ['#904030', '#d06040', '#f0a070'], ['#3c7040', '#60a050', '#a0d078'], ['#704080', '#a060b0', '#d8a0e0'], ['#907020', '#d0a030', '#f8d868']];
const cliente = () => ({ skin: pick(['a', 'b', 'c']), hair: pick(['#302838', '#7c3c28', '#c87830', '#486880', '#a04060']), top: pick(HC), bot: '#33406e', hat: pick(['', '', 'gorra', 'mono']), hc: pick(HC), long: Math.random() < .4, gl: Math.random() < .2 });
const SILLAS = [102, 142, 182, 222, 262, 302];
const RESE = { bien: ['«Lloré. De gusto, creo.»', '«Origen emocional, dice. Repetí.»', '«No pregunté. Diez de diez.»', '«El Modorro del cartel me guiñó un ojo.»', '«Pedí la receta. Me pidieron el DNI.»', '«La abuela me sirvió doble. No me animé a decir que no.»', '«Entré triste, salí con sueño. Cinco estrellas.»', '«La cocinera ocupa media cocina. La otra media es sabor.»'], mal: ['«Esperé tanto que me creció algo a mí.»', '«El arroz, correcto. Yo, abandonado.»', '«Me fui con hambre y con dudas.»', '«Me quejé. La abuela se asomó. Retiro la queja.»', '«Mi plato y yo envejecimos juntos, separados.»', '«Conté las tablas del piso. Son muchas.»'] };
// ---------- Charlas de los clientes ----------
// Cada charla es una lista de [quién, texto]. Quién: 0 y 1 son clientes, 'b' es Doña Brasa
const PUERTA_X = 326;
const CHARLA_PUERTA = [
  [[0, 'Nunca vimos a la abuela entrar por la puerta.'], ['b', 'La puerta entró después que yo.']],
  [[0, 'Nunca vimos a la abuela entrar por la puerta.'], [1, 'Mide la puerta. Ahora mide a la abuela.'], [0, '…Mejor no pregunto.']],
  [[0, 'Oye, nunca vimos a la abuela entrar por la puerta.'], [1, 'Ni salir.'], ['b', 'Coman.']],
  [[0, 'Nunca vi a la abuela entrar por la puerta.'], [1, 'Dicen que construyeron la cocina alrededor.']]
];
const CHARLAS = [
  [[0, '¿Esto es cola?'], [1, 'No preguntes. Mastica.']],
  [[0, 'Pedí la cuenta y la abuela flexionó un brazo.'], [1, '¿Y?'], [0, 'Dejé propina.']],
  [[0, '¿La abuela levanta pesas?'], ['b', 'Las pesas me levantan la mano para pedir permiso.']],
  [[0, 'Abuela, ¿cuál es el secreto de la sopa?'], ['b', 'Que nadie pregunta dos veces.']],
  [[0, 'Le dije que estaba un poco salada.'], [1, '¿Y qué hizo?'], [0, 'La sal se disculpó.']],
  [[0, 'La abuela abrió un frasco sin tocarlo.'], [1, 'Lo miró fijo. Yo estaba ahí.']],
  [[0, 'Mi doctor me prohibió venir.'], [1, '¿Por el colesterol?'], [0, 'Por celos. Él no consigue mesa.']],
  [[0, 'Perdió 47 duelos seguidos y ahora cocina.'], [1, 'Con razón pica: es rencor.']],
  [[0, 'Vengo por la comida y me quedo por el miedo.']],
  [[0, '¿El arroz viene con algo?'], ['b', 'Con suerte.']],
  [[0, 'Este arroz sabe a que no quedaba otra cosa.'], ['b', 'Paladar fino.']],
  [[0, 'La cola estaba tan fresca que me dio las buenas noches.']],
  [[0, 'Un Modorro me miró feo en la entrada.'], [1, 'Es el dueño de tu cena.']],
  [[0, '¿Aceptan tarjeta?'], ['b', 'Acepto perlas, disculpas y que laven los platos.']],
  [[0, 'La cerveza de baya cuenta como fruta, ¿no?'], [1, 'Y tres cuentan como ensalada.']],
  [[0, 'Dejé una reseña de cuatro estrellas.'], ['b', '¿Cuatro?'], [0, '¡Cinco! ¡Dije cinco!']],
  [[0, '¿Por qué el hongo brilla?'], ['b', 'Para que lo encuentres si se te cae.']],
  [[0, 'La tetera de mi plato me guiñó un ojo.'], [1, 'Es el Tetero. Le caes bien.']],
  [[0, 'Vengo a dieta.'], ['b', 'Aquí las dietas esperan afuera.']],
  [[0, 'Abuela, ¿usted cuántos años tiene?'], ['b', 'Los que hagan falta.']],
  [[0, 'El cobrador vino ayer.'], [1, '¿La garza? ¿Y cobró?'], [0, 'Pagó él. La abuela le sonrió.']],
  [[0, 'Hoy la abuela me dijo «mi amor».'], [1, '¿Y por qué lloras?'], [0, 'Me dio una palmadita en la espalda.']],
  [[0, 'Se me cayó el tenedor.'], ['b', 'Ya lo atajé.'], [0, '¡Pero si está en la cocina!']],
  [[0, 'Dicen que los Modorros tienen sindicato.'], [1, 'Con razón la sopa llega siempre a horario.']],
  [[0, 'Traje a mi suegra.'], [1, '¿Dónde está?'], [0, 'Compitiendo con la abuela a pulseadas. Desde el martes.']],
  [[0, 'Le pedí la receta y me dio un formulario.'], [1, 'La burocracia le da sabor.']]
];
const porton = ab => mk('porton' + ab, 28, 50, p => { // puerta de tamaño normal: alcanza justo para un cliente
  p.r(2, 2, 24, 48, '#8c5040'); p.r(2, 2, 24, 1, '#c07850'); p.r(5, 5, 18, 45, ab ? '#141c3c' : '#a8603c');
  if (ab) { p.r(8, 12, 1, 2, '#ffe8a0'); p.r(16, 9, 1, 1, '#fff'); p.r(19, 18, 1, 1, '#fff'); p.r(5, 5, 4, 45, '#784030'); p.r(7, 27, 1, 2, '#f8d048'); }
  else { p.r(5, 5, 18, 1, '#d08850'); p.r(8, 9, 12, 12, '#5c3028'); p.r(9, 10, 10, 10, '#1c2850'); p.r(13, 10, 1, 10, '#5c3028'); p.r(9, 15, 10, 1, '#5c3028'); p.r(8, 26, 12, 20, '#90502f'); p.r(8, 26, 12, 1, '#6c3828'); p.e(20, 25, 1.5, 1.5, '#f8d048'); }
});
const Charla = {
  init() { this.ch = null; this.cd = 7; this.mazo = []; this.n = 0; },
  puede: c => ['mira', 'espera', 'come'].includes(c.st) && !c.mal && !c.enojo,
  upd(dt, cl) {
    const q = this.ch;
    if (q) {
      if (q.quien.some(c => !cl.includes(c) || c.st === 'va')) { this.ch = null; this.cd = 4; return; }
      if ((q.t -= dt) <= 0) { if (++q.i >= q.l.length) { this.ch = null; this.cd = rnd(7, 12); } else this.dice(); } return;
    }
    if ((this.cd -= dt) > 0) return; const l = cl.filter(this.puede); if (!l.length) { this.cd = 1; return; }
    const caben = c => c.every(([w]) => w !== 1) || l.length > 1; let c;
    if (this.n === 0 && Math.random() < .5 || this.n > 0 && Math.random() < .12) c = pick(CHARLA_PUERTA.filter(caben));
    else { if (!this.mazo.length) this.mazo = CHARLAS.slice().sort(() => Math.random() - .5); const i = this.mazo.findIndex(caben); c = i < 0 ? pick(CHARLA_PUERTA.filter(caben)) : this.mazo.splice(i, 1)[0]; }
    const a = pick(l), b = l.filter(x => x !== a).sort((x, y) => Math.abs(x.x - a.x) - Math.abs(y.x - a.x))[0], dos = c.some(([w]) => w === 1); this.n++; this.ch = { l: c, i: 0, t: 0, quien: dos ? [a, b] : [a] }; this.dice();
  },
  dice() { const q = this.ch, [w, s] = q.l[q.i]; q.t = 1.5 + s.length * .055; for (let i = 0; i < 4; i++) setTimeout(() => sfx.voz(w === 'b' ? 170 : w ? 360 : 290), i * 60); },
  draw() {
    const q = this.ch; if (!q) return; const [w, s] = q.l[q.i], ab = w === 'b', l = wrap(s, 128), an = Math.max(...l.map(tw)) + 12, al = l.length * 10 + 7, x0 = ab ? 56 : q.quien[w].x, y = 64 - al, x = Math.round(clamp(x0 - an / 2, 102, W - 6 - an));
    panel(x, y, an, al, ab ? '#ffe0c8' : '#fff8e8', ab ? '#c84850' : '#8c5040'); const cx = clamp(x0, x + 6, x + an - 8); if (ab) { R(x - 4, y + al - 9, 5, 3, '#c84850'); R(x - 7, y + al - 7, 4, 2, '#c84850'); } else { R(cx - 2, y + al, 5, 2, '#8c5040'); R(cx - 1, y + al + 2, 3, 2, '#8c5040'); }
    l.forEach((t, i) => T(t, x + 6, y + 4 + i * 10, '#3c2030'));
  }
};
const Noche = {
  pausable: true,
  init() { AU.mode = 'noche'; mg = null; this.t = NOCHE_SEG; this.cl = []; this.man = []; this.hace = null; this.suc = {}; this.p = { x: 200, dir: 1, an: 0 }; this.sp = 1.2; this.combo = 0; this.mc = 0; this.r = { ventas: 0, prop: 0, n: 0, ido: 0, res: [], por: {} }; this.vip = false; this.fin = false; this.mov = 0; juntar(this, { p: { x: 240, dir: -1, an: 0 }, man: [], hace: null, mov: 0 }); Charla.init(); avisar(DOS ? 'Uno cocina, otro sirve. Vienen más clientes que de costumbre' : 'E en la cocina (izquierda): cocinar. Lleva el plato al cliente', 6); },
  // Solo se puede pedir lo que alcanza: ingredientes más platos hechos, menos lo que ya esperan otros
  carta() { return [...CAZA.filter(k => Carta.on[k] && G.stock[k].length + this.hechos(k) > this.esperan(k).length), 'arroz']; },
  entra() {
    const lib = SILLAS.map((_, i) => i).filter(i => !this.suc[i] && !this.cl.some(c => c.s === i)); if (!lib.length) return; const s = pick(lib), vip = !this.vip && G.dia >= 2 && this.t < 65 ? (G.dia % 2 ? 'lia' : 'petra') : null; const o = vip === 'petra' ? { skin: 'b', hair: '#302838', top: ['#584838', '#907858', '#c0a880'], bot: '#584838', hat: 'casco', hc: ['#a86c18', '#e8b030', '#ffe070'] } : vip === 'lia' ? { skin: 'c', hair: '#2c6878', top: ['#305038', '#50805c', '#80b088'], bot: '#33406e', hat: '', long: true, gl: true } : cliente();
    if (vip) { this.vip = true; decir(vip === 'petra' ? [['petra', 'Soy geóloga y como lo que cruje. Quiero algo con textura de roca.'], ['brasa', 'Pinzas. Si te quedan. Si no, reza.']] : [['lia', 'Vengo de inspección. Estrictamente de inspección. ¿Qué es lo que huele tan bien?']]); }
    this.cl.push({ o, s, vip, x: PUERTA_X, st: 'llega', pa: 1, t: 0, ped: [] });
  },
  pide(c) {
    const m = this.carta(); let k = c.vip === 'petra' && m.includes('pinzas') ? 'pinzas' : m.length > 1 && Math.random() < .88 ? pick(m.slice(0, -1)) : pick(m); if (c.vip !== 'petra' && m.includes(G.antojo) && Math.random() < .3) k = G.antojo;
    c.star = 2; c.k = k; c.ped = [k]; if (G.dia > 1 || this.r.n > 1) if (Math.random() < (k === 'pinzas' ? .7 : .35)) c.ped.push('beb'); c.st = 'espera'; c.q = 0; c.nq = 0; sfx.mov();
  },
  servir(c, h) {
    this.man.splice(this.man.indexOf(h), 1); c.ped.splice(c.ped.indexOf(h.k), 1); c.q += h.q; c.nq++; if (h.k === 'beb') c.beb = h.q; else c.star = h.star; sfx.ok(); c.pa = Math.min(1, c.pa + .3);
    c.qm = Math.min(c.qm ?? 1, h.q);
    if (h.q < RECHAZO) { c.st = 'va'; c.mal = true; this.r.ido++; this.combo = 0; this.r.res.push(1); sfx.mal(); flota('¡Esto no se paga!', c.x, 62, '#ff7060'); return; }
    if (h.q < PERFECTO) { sfx.mal(); flota('¡No está perfecto!', c.x, 62, '#ff9060'); }
    if (c.ped.length) return; const q = c.q / c.nq, mala = c.qm < PERFECTO; if (!mala && q >= .8 && c.pa > .45) { this.combo++; this.mc = Math.max(this.mc, this.combo); if (this.combo > 1) flota('Combo ×' + this.combo, c.x, 62, '#ffe070'); } else this.combo = 0;
    const an = c.k === G.antojo ? 2 : 1, base = precio(c.k) * ESTRELLA[c.star] * an + (c.beb ? 40 + 50 * c.beb : 0), pro = mala ? 0 : base * .15 * q * (G.mascota === 'brocheta' ? 1.5 : 1) * (.4 + c.pa) * (1 + this.combo * .15) + (c.vip ? (mala || (c.vip === 'petra' && c.k !== 'pinzas') ? 0 : 400) : 0);
    c.enojo = mala; c.pago = [Math.round(base * (mala ? .5 : 1) / 10) * 10, Math.round(pro / 10) * 10]; c.st = 'come'; c.t = 3.4; c.nota = clamp(Math.round(1 + q * 2 + c.pa * 1.2 + c.star * .4), 1, mala ? 2 : 5); G.vendidos[c.k]++; this.r.por[c.k] = (this.r.por[c.k] || 0) + 1;
  },
  // Los platos no tienen dueño: sirven a cualquiera que pidió lo mismo. El ingrediente se gasta al cocinar
  esperan(k) { return this.cl.filter(c => c.st === 'espera' && c.k === k && c.ped.includes(k)).sort((a, b) => a.pa - b.pa); },
  hechos(k) { const o = this.f2; return [...this.man, ...(o ? o.man : [])].filter(h => h.k === k).length + (this.hace === k ? 1 : 0) + (o && o.hace === k ? 1 : 0); }, // cuenta también lo del otro jugador
  cocinar() {
    if (this.man.length >= 2) { avisar('Manos llenas: entrega un plato o tíralo a la basura.'); return; }
    mgMenu(k => {
      const star = k === 'arroz' ? 2 : G.stock[k].sort((a, b) => a - b).pop(); this.hace = k;
      const fin = q => { this.hace = null; this.man.push({ k, q, star }); const s = q >= PERFECTO ? '¡Perfecto!' : 'Imperfecto: ¿a la basura?'; flota(s, 84, 96, q >= .8 ? '#80f080' : '#ffe070'); q >= .8 ? sfx.bien() : sfx.ok(); };
      ({ sopa: mgHervor, brocheta: mgParrilla, pinzas: mgTabla, risotto: f => mgHervor(f, 'risotto') }[k] || (f => f(.8)))(fin);
    });
  },
  tirar() { this.man.pop(); sfx.golpe(); chispas(82, 160, 8, ['#a0a4b8', '#68c860'], 50); avisar('A la basura.'); },
  // Si se acabó un ingrediente y alguien todavía lo espera, acepta arroz. Así ningún pedido queda imposible
  ajusta() { for (const k of CAZA) { const l = this.esperan(k); while (l.length > G.stock[k].length + this.hechos(k)) { const c = l.pop(); c.ped[c.ped.indexOf(k)] = c.k = 'arroz'; avisar('Sin más ' + PLATOS[k].ing.toLowerCase() + ': le ofreces arroz.'); } } },
  obj() { // qué hace E según dónde estás
    const p = this.p; if (p.x >= 66 && p.x < 87 && this.man.length) return { a: 'tir', s: 'E tirar a la basura' }; if (p.x < 74) return { a: 'coc', s: 'E cocinar' }; if (p.x > 338) return { a: 'beb', s: 'E servir cerveza de baya' };
    const s = SILLAS.findIndex(x => Math.abs(x - p.x) < 19); if (s < 0) return null; const c = this.cl.find(c => c.s === s && c.st === 'espera'); if (c) { const h = this.man.find(h => c.ped.includes(h.k)); if (h) return { a: 'ser', c, h, s: 'E entregar' }; } if (this.suc[s]) return { a: 'lim', i: s, s: 'E limpiar' }; return null;
  },
  upd(dt) { if (this.fin) return; this.mundo(dt); if (!mg && !this.fin) this.jugador(dt); },
  mundo(dt) {
    this.t -= dt; this.sp -= dt;
    if (this.t > 0 && this.sp <= 0) { this.entra(); this.sp = clamp(8.2 - G.dia * .35, 5.5, 8) * rnd(.75, 1.2) * (DOS ? .7 : 1); }
    for (const c of this.cl) {
      const tx = SILLAS[c.s]; if (c.st === 'llega') { c.x -= 90 * dt; if (c.x <= tx) { c.x = tx; c.st = 'mira'; c.t = .8; } }
      else if (c.st === 'mira') { c.t -= dt; if (c.t <= 0) this.pide(c); }
      else if (c.st === 'espera') { c.pa -= dt / (ESPERA_SEG * (1 + G.mej.farol * .25)); if (c.pa <= 0) { c.st = 'va'; c.mal = true; this.r.ido++; this.combo = 0; this.r.res.push(1); sfx.mal(); flota('¡Me voy!', c.x, 70, '#ff7060'); } }
      else if (c.st === 'come') { c.t -= dt; if (c.t <= 0) { c.st = 'va'; const [a, b] = c.pago; this.r.ventas += a; this.r.prop += b; this.r.n++; this.r.res.push(c.nota); G.din += a + b; this.suc[c.s] = true; sfx.moneda(); flota('+' + plata(a + b), c.x, 84, '#ffd070'); chispas(c.x, 100, 10, ['#ffe070', '#fff'], 60); if (c.vip === 'petra') avisar(c.k === 'pinzas' ? 'Petra: «Cruje como el basalto.»' : 'Petra: «Blando. Sedimentario.»', 4); if (c.vip === 'lia') avisar('Lía: «No he visto nada. ¿Hay para llevar?»', 4); } }
      else if (c.st === 'va') c.x += 100 * dt;
    }
    this.cl = this.cl.filter(c => c.st !== 'va' || c.x < PUERTA_X); this.ajusta(); Charla.upd(dt, this.cl);
    if (this.t <= 0 && !this.cl.length && !mg && !(DOS && Otro.mg)) { this.fin = true; ir(Cierre); }
  },
  jugador(dt) {
    const p = this.p, ax = (K.right ? 1 : 0) - (K.left ? 1 : 0);
    if (ax) p.dir = ax; p.x = clamp(p.x + (ax * (G.correr ? 165 : 110) + dash(p)) * dt, 46, 358); p.an += ax ? dt * (G.correr ? 16 : 10) : 0; this.mov = ax;
    if (J.act) { const o = this.obj(); if (o) { if (o.a === 'coc') this.cocinar(); if (o.a === 'tir') this.tirar(); if (o.a === 'ser') this.servir(o.c, o.h); if (o.a === 'lim') { delete this.suc[o.i]; G.din += 5; sfx.tch(); chispas(SILLAS[o.i], 130, 8, ['#c0f8ff', '#fff'], 40); } if (o.a === 'beb') { if (this.man.length >= 2) avisar('Manos llenas: sirve primero.'); else mgCerveza(q => { this.man.push({ k: 'beb', q }); q >= .9 ? sfx.bien() : sfx.ok(); }); } } }
  },
  dibPJ() {
    const p = this.p; if (!this.man.length) marca(p, 150); D(human({ ...BRUK, apron: '#f0e8d0' }, this.mov && !mg ? cuadro(p.an) : 0), p.x, 200, p.dir < 0); this.man.forEach((h, i) => { const x = p.x + (this.man.length > 1 ? i * 20 - 10 : 0); D(plato(h.k), x, 164 - i * 2); T(h.q >= PERFECTO ? '★' : '!', x + 8, 142, h.q >= PERFECTO ? '#80f080' : '#ff6058', .5, INK); });
  },
  draw() {
    fondoLocal();
    // Doña Brasa vigila los fogones
    g.drawImage(brasa(clock * 1.2 % 2 | 0, true), 0, 0, 84, 58, -4, 58, 84, 58); R(0, 116, 78, 6, '#a0a4b8'); for (let i = 0; i < 4; i++) { const v = (clock * .5 + i / 4) % 1; g.globalAlpha = .4 * (1 - v); R(14 + i * 4 + Math.sin(v * 6 + i) * 3, 104 - v * 34, 4, 5, '#fff'); } g.globalAlpha = 1;
    D(porton(this.cl.some(c => (c.st === 'llega' || c.st === 'va') && c.x > PUERTA_X - 24)), PUERTA_X, 128);
    for (const c of this.cl) { const an = c.st === 'llega' || c.st === 'va'; D(human(c.o, an ? clock * 8 % 4 | 0 : 0, c.st === 'come' ? (c.enojo ? 'mal' : 'feliz') : c.mal || c.enojo || (c.st === 'espera' && c.pa < .35) ? 'mal' : ''), c.x + (c.st === 'come' ? Math.sin(clock * 22) : 0), 131 + (c.st === 'come' ? -Math.abs(Math.sin(clock * 8)) * 4 : 0), c.st === 'llega'); }
    // Barra
    R(84, 126, 252, 32, '#5c2c30'); R(82, 122, 256, 6, '#e0a060'); R(82, 122, 256, 1, '#ffd090'); R(82, 127, 256, 2, '#8c4c34'); for (let a = 90; a < 336; a += 20) R(a, 132, 1, 24, '#7c4038');
    SILLAS.forEach((x, i) => { const c = this.cl.find(c => c.s === i); if (c && c.st === 'come') D(plato(c.k), x, 127); if (this.suc[i]) { R(x - 8, 119, 16, 4, INK); R(x - 7, 120, 14, 2, '#d8dce8'); R(x - 3, 118, 5, 2, '#a86c40'); } });
    for (const c of this.cl) if (c.st === 'espera') { const w = 10 + c.ped.length * 22, y = 68; panel(c.x - w / 2, y, w, 24, c.vip ? '#fff0b0' : '#fff8e8', c.pa < .35 ? '#ff5048' : '#8c5040'); c.ped.forEach((k, i) => g.drawImage(plato(k), Math.round(c.x - w / 2 + 5 + i * 22), y + 1)); R(c.x - w / 2 + 4, y + 19, (w - 8) * clamp(c.pa, 0, 1), 2, c.pa < .35 ? '#ff5048' : '#48b050'); if (c.k === G.antojo && c.ped.includes(c.k)) T('×2', c.x + w / 2 - 3, y - 4, '#ffe070', .5, INK); if (c.vip) T('VIP', c.x - w / 2 + 4, y - 5, '#ffe070', 0, INK); }
    Charla.draw(); let tacho = false; cada(() => { if (this.man.length && this.p.x >= 66 && this.p.x < 87) tacho = true; }); D(basurero(tacho), 82, 172);
    const p = this.p; if (G.mascota) { const a = act ? this.f2.p : p; if (!act) this.px = (this.px ?? a.x) + (a.x - a.dir * 34 - (this.px ?? a.x)) * .06; D(bicho(G.mascota), this.px, 206, a.dir > 0, .6); }
    cada(() => this.dibPJ());
    fx(); const o = !mg && !dlg && this.obj(); if (o) { const x = clamp(p.x, 60, 322), w = tw(o.s) + 12; T(o.s, x, 204, '#ffe070', .5, INK); zona(x - w / 2, 198, w, 18); }
    R(0, 0, W, H, 'rgba(255,140,40,.05)');
    panel(6, 4, 92, 16); T(plata(G.din), 12, 9, '#ffd070'); T(this.t > 0 ? 'Cierre ' + Math.ceil(this.t) : 'Últimos', 92, 9, '#fff', 1); dashHud(6, 24); if (this.combo > 1) T('×' + this.combo, 108, 6, '#ffe070', 0, INK, 2);
  }
};

// ---------- Bucle ----------
function fx() {
  for (const p of parts) { g.globalAlpha = Math.min(1, p.t * 3); R(p.x, p.y, 2, 2, p.c); } g.globalAlpha = 1;
  for (const f of floats) T(f.s, f.x, f.y - (1.3 - f.t) * 16, f.c, .5, INK);
}
function paso(dt) {
  ratones(); clock += dt; baile = Math.max(0, baile - dt); cada(() => { if (!pausa) { Dash.cd = Math.max(0, Dash.cd - dt); Dash.t = Math.max(0, Dash.t - dt); } if (J.run && Esc.pausable) { G.correr = !G.correr; avisar((DOS ? BRUK.nombre + ': ' : '') + (G.correr ? 'corriendo' : 'caminando'), 1); } });
  if (J.mute) { silencio(); avisar(AU.mudo ? 'Sonido apagado' : 'Sonido activado', 1.5); } if (JS[0].domar && FB.puede()) { limpiar(); FB.abrir(); } else if (J.pausa && Esc.pausable && !dlg) pausa = !pausa; else if (pausa && (J.act || J.jump)) { pausa = false; limpiar(); }
  if (!pausa) {
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.t -= dt; if (p.b && p.y < AGUA) p.t = 0; } parts = parts.filter(p => p.t > 0); for (const f of floats) f.t -= dt; floats = floats.filter(f => f.t > 0); shake = Math.max(0, shake - dt); if (aviso && (aviso.t -= dt) <= 0) aviso = null;
    if (fadeCb) { fade += dt * 3; if (fade >= 1) { const f = fadeCb; fadeCb = null; f(); } } else {
      if (fade > 0) fade = Math.max(0, fade - dt * 3);
      if (dlg) dlgUpd(dt); else if (DOS && Esc.jugador) turnos(dt); else if (bolsa) bolsaUpd(); else if (mg) { mg.upd(dt); if (Esc === Noche) { const j = J.act; J.act = false; Noche.upd(dt); J.act = j; } } else Esc.upd(dt);
    }
  }
  limpiar();
}
function dibujar() {
  VISTA = act; ZONAS[VISTA] = []; g.setTransform(1, 0, 0, 1, 0, 0); if (shake > 0) g.translate(Math.round(rnd(-3, 3)), Math.round(rnd(-2, 2)));
  Esc.draw(); if (mg) { g.translate(0, Esc === Rio ? -42 : 126); modal(); mg.draw(); } g.setTransform(1, 0, 0, 1, 0, 0);
  if (aviso && !dlg) { const w = tw(aviso.s) + 14; panel(W / 2 - w / 2, Esc === Noche ? 24 : 186, w, 17); T(aviso.s, W / 2, Esc === Noche ? 29 : 191, '#fff', .5); }
  if (bolsa) bolsaDraw(); if (dlg) como(0, dlgDraw); if (baile > 0) baileDraw(); if (fade > 0) { const n = Math.ceil(fade * 14); g.fillStyle = INK; for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) g.fillRect(x * 16 + 8 - n * 8 / 14 | 0, y * 16 + 8 - n * 8 / 14 | 0, Math.ceil(n * 16 / 14), Math.ceil(n * 16 / 14)); }
  if (pausa) { modal(); R(0, 0, W, H, 'rgba(18,12,34,.7)'); T('Pausa', W / 2, 40, '#ffe070', .5, INK, 3); ['Flechas o WASD: moverte y bucear', 'Espacio: saltar', 'Shift: alternar correr y caminar', 'Q o X: dash en el piso (en combate, también en el aire)', 'E: actuar    Tab: bolsa    F: domar', 'Mouse: botones y opciones, y pegar en los combates', 'M: sonido    T: pantalla completa    P: pausa'].forEach((s, i) => T(s, W / 2, 80 + i * 14, '#fff', .5)); T('E para seguir', W / 2, 176, '#ffe070', .5); FB.boton(W / 2 - 39, 190); }
}
let ant = performance.now();
function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.05, (n - ant) / 1000); ant = n; Red.antes(n); paso(dt); dibujar(); Red.despues(); musica(); } // el próximo cuadro se pide primero: un error suelto no congela el juego
// El arranque está al final de reina.js, cuando ya cargó todo
