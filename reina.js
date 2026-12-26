// Jefa secreta: la Reina Modorra. Dos caminos: a la fuerza o cantando. Al final, el arranque del juego.
function reina(st) { // duerme, canta, enoja, cae
  return mk('re' + st, 132, 112, p => {
    const Q = ['#28486c', '#447ca0', '#8cc8d0'], C = ['#a88cb0', '#e0d0e8', '#fff8ff'];
    p.e(66, 100, 62, 11, ['#702c50', '#b04870', '#e888a0']); [8, 124].forEach(a => p.e(a, 101, 5, 5, '#f0c040'));
    p.e(108, 80, 20, 12, ['#b07820', '#f0c048', '#fff0a0']); [96, 106, 116].forEach(a => p.l(a, 70, a - 3, 91, '#fff', 4));
    p.e(66, 76, 36, 24, Q); p.e(54, 84, 23, 14, C); p.e(34, 97, 9, 5, Q); p.e(78, 97, 10, 5, Q);
    p.e(42, 46, 27, 22, Q); p.e(20, 56, 13, 9, Q); p.r(6, 58, 8, 7, Q[1]); p.r(6, 60, 2, 2, INK); p.e(64, 32, 6, 8, Q); p.e(64, 33, 3, 5, '#f0a8b8');
    if (st === 'enoja') { p.e(30, 43, 6, 6, '#fff'); p.e(49, 43, 6, 6, '#fff'); p.r(28, 42, 4, 5, INK); p.r(47, 42, 4, 5, INK); p.l(23, 35, 35, 39, INK, 2); p.l(44, 39, 56, 35, INK, 2); }
    else { p.l(24, 43, 35, 44, INK, 2); p.l(44, 44, 55, 43, INK, 2); [25, 30, 46, 52].forEach(a => p.l(a, 45, a - 1, 48, INK)); }
    if (st === 'cae') { p.e(42, 39, 3, 3, '#ffe070'); p.e(57, 37, 2, 2, '#ffe070'); }
    p.e(26, 62, st === 'canta' ? 6 : 4, st === 'canta' ? 6 : 1.4, '#5c2448'); p.e(34, 53, 4, 2, '#e08cb0'); p.e(56, 53, 4, 2, '#e08cb0');
    // Corona de nenúfar
    p.e(46, 27, 21, 5, ['#2c6c50', '#48a068', '#98d880']); [[28, 24], [36, 17], [46, 13], [56, 17], [64, 24]].forEach(([a, b]) => p.e(a, b, 5, 8, ['#d070a0', '#ffb0cc', '#fff'])); p.e(46, 23, 4, 4, '#f8d048');
    [[44, 74], [58, 68], [76, 66], [88, 74]].forEach(([a, b]) => { p.e(a, b, 3, 3, '#ffb0cc'); p.dot(a, b, '#f8d048'); });
  });
}
function salon() {
  g.drawImage(cielo(3), 0, 0); D(mk('luna', 40, 40, p => { p.e(20, 20, 17, 17, '#f8f0c8'); [[14, 14, 4], [25, 22, 5], [16, 28, 2]].forEach(([a, b, r]) => p.e(a, b, r, r, '#e0d4a8')); }, null), 330, 52); for (let i = 0; i < 40; i++) if ((clock * 2 + i * 1.7) % 5 > 1) R(i * 83 % W, i * 47 % 110, 1, 1, '#fff');
  g.drawImage(monte(7, '#182c50', '#284878', 34, 2), -60, 72); for (let i = 0; i < 9; i++) { const x = i * 48 + 10; R(x, 118 - i % 3 * 8, 3, 66, '#285848'); R(x + 6, 128, 2, 54, '#387858'); R(x - 1, 108 - i % 3 * 8, 5, 13, '#7c5038'); }
  R(0, 180, W, 36, '#1c4058'); R(0, 180, W, 3, '#68b0a0'); for (let i = 0; i < 16; i++) R((i * 29 + clock * 6) % W, 188 + i % 4 * 7, 14, 1, '#3c7890');
  for (let i = 0; i < 12; i++) { const a = clock * .4 + i * 2.3; R(192 + Math.sin(a) * 180, 90 + Math.cos(a * 1.3 + i) * 60, 2, 2, clock * 3 + i & 1 ? '#f8f080' : '#a0c860'); }
}
const premioPaz = () => { G.llave = false; G.reina = 'paz'; G.din += 1500; regresar(150, () => avisar('Bendición de la Reina: los Modorros ya no te atacan. +1.500', 6)); };

// ---------- A la fuerza: tres fases. Sin recibir un solo golpe deja caer el palo ----------
const REINA_VIDA = 100, REINA_CASA = 312;
const ATAQUES = [ // cada fase suma ataques a los anteriores
  ['almohada', 'cola', 'ronquido', 'loto'],
  ['almohada', 'cola', 'ronquido', 'loto', 'salto', 'luna', 'burbuja'],
  ['cola', 'loto', 'salto', 'luna', 'burbuja', 'muro', 'caos']
];
const DURA = { almohada: 4, cola: 4.4, ronquido: 4.4, loto: 4.6, salto: 4, luna: 4.6, burbuja: 4.8, muro: 5.6, caos: 5, siesta: 2.8, ruge: 1.7 };
const AVISO_AT = { cola: '¡Salta las olas!', loto: '¡Rebotan!', salto: '¡Mira la sombra!', luna: '¡Sal de la luz!', burbuja: '¡Revienta las burbujas con E!', muro: '¡Busca el hueco!', caos: '¡Todo junto!' };
const ReinaFuerza = {
  pausable: true,
  init() { G.aire = true; AU.mode = 'jefe'; AU.step = 0; this.p = { x: 50, y: 180, vy: 0, dir: 1, an: 0 }; this.hp = 4; this.max = REINA_VIDA * (DOS ? 1.6 : 1); this.ko = 0; this.bl = 0; this.v = this.max; this.fase = 1; this.inv = 0; this.b = []; this.st = 'siesta'; this.t = 1.8; this.e = 0; this.sd = 0; this.n = 0; this.c = 0; this.ult = ''; this.golpe = 0; this.em = 0; this.qx = REINA_CASA; this.qy = 0; this.limpio = true; this.fin = false; juntar(this, { p: { x: 24, y: 180, vy: 0, dir: 1, an: 0 }, hp: 4, inv: 0, ko: 0, golpe: 0, em: 0 }); avisar('E de cerca: golpear. Dormida recibe el doble', 4); },
  revive() { this.hp = 2; }, empuja(v) { this.em = v; if (this.f2) this.f2.em = v; },
  dano() { if (this.inv > 0 || this.fin || this.ko > 0) return; this.limpio = false; this.hp--; this.inv = 1.3; shake = .3; sfx.golpe(); if (this.hp <= 0) { if (cae(10)) return; this.fin = true; decir([['reina', 'Cinco minutitos más… fuera de aquí.'], ['bruk', '(Conservo la llave. Puedo volver a intentarlo hoy.)']], () => regresar(150, () => Rio.caer())); } },
  poner(s) { this.st = s; this.bl = Math.random() * 2 | 0; this.t = DURA[s]; this.e = 0; this.c = .75; this.sd = 0; this.qx = REINA_CASA; this.qy = 0; this.dio = false; },
  sig() { // dos o tres ataques al azar, sin repetir el último, y después una siesta
    if (++this.n > (this.fase > 1 ? 3 : 2)) { this.n = 0; this.poner('siesta'); return; }
    const s = pick(ATAQUES[this.fase - 1].filter(a => a !== this.ult)); this.ult = s; this.poner(s);
  },
  pegar() {
    this.golpe = .38; const p = this.p, d = this.qx - p.x; for (const b of this.b) if (b.k === 's' && Math.abs(b.x - p.x) < 36 && Math.abs(b.y - p.y + 16) < 30) { b.m = 1; sfx.pop(); chispas(b.x, b.y, 8, ['#a8f0f0', '#fff'], 60); }
    if (Math.abs(d) > 108 || this.qy > 20 || this.st === 'ruge') { sfx.tch(); return; }
    p.dir = Math.sign(d) || 1; const n = [1, 1.4, 1.8, 2.4][G.mej.filo] * (this.st === 'siesta' ? 2 : 1); this.v -= n; sfx.pop(); shake = .08; chispas(this.qx - Math.sign(d) * 54, 140, 8, ['#fff', '#ffb0cc', '#ffe070'], 90); if (this.v <= 0) return this.gana();
    const f = this.v < this.max * .33 ? 3 : this.v < this.max * .66 ? 2 : 1;
    if (f > this.fase) { this.fase = f; this.b = []; this.n = 0; this.poner('ruge'); this.empuja(-420); shake = .5; tone(80, 0, .9, 'sawtooth', .4, 45); avisar(f === 2 ? 'Fase 2: ya no tiene sueño.' : 'Fase 3: ahora está de MUY mal humor.', 3); return; }
    if (this.st === 'siesta') { this.sd += n; if (this.sd >= this.max * .12) { this.empuja(-380); shake = .2; tone(110, 0, .3, 'sawtooth', .3, 60); flota('¡Me despertaste!', 250, 80, '#ffb0cc'); this.sig(); } }
  },
  atacar(dt) {
    const p = blanco(this), F = 1 + (this.fase - 1) * .14, listo = this.c <= 0 && this.t > .8, s = this.st;
    const ola = (x, v) => { this.b.push({ k: 'o', x, y: 172, vx: v * F, vy: 0 }); sfx.plaf(); };
    if (s === 'salto') { // sube, la sombra te sigue, cae y manda olas a los dos lados
      const e = this.e; if (e < .6) this.qy = e < .25 ? 0 : (e - .25) * 700; else if (e < 2.1) { this.qy = 260; if (e < 1.75) this.qx += (clamp(p.x, 40, 240) - this.qx) * Math.min(1, dt * 5); } else if (e < 2.3) this.qy = Math.max(0, 260 - (e - 2.1) * 1300);
      else if (e < 3.3) { this.qy = 0; if (!this.dio) { this.dio = true; shake = .45; sfx.golpe(); chispas(this.qx, 178, 26, ['#fff', '#68b0a0', '#ffb0cc'], 130); cada(() => { if (Math.abs(this.p.x - this.qx) < 46 && this.p.y > 110) this.dano(); }); ola(this.qx - 40, -130); ola(this.qx + 40, 130); } }
      else { const k = clamp((e - 3.3) / .6, 0, 1); if (this.x0 === undefined) this.x0 = this.qx; this.qx = this.x0 + (REINA_CASA - this.x0) * k; this.qy = Math.sin(k * Math.PI) * 70; } if (e < 3.3) this.x0 = undefined; return;
    }
    if (!listo) return;
    if (s === 'almohada' || s === 'caos') { this.b.push({ k: 'a', x: clamp(p.x + rnd(-45, 45), 16, 250), y: -12, vx: 0, vy: 115 * F }); this.c = s === 'caos' ? .8 : .42; if (s === 'caos' && ++this.dio % 2 === 0) ola(250, -140); }
    if (s === 'cola') { ola(250, -150); if (this.fase > 1 && Math.random() < .5) this.b.push({ k: 'o', x: 250 + 45 * F, y: 172, vx: -150 * F, vy: 0 }); this.c = rnd(.95, 1.35); }
    if (s === 'ronquido') { this.b.push({ k: 'z', x: 246, y: pick([170, 128]), vx: -120 * F, vy: 0 }); this.c = rnd(.7, .95); tone(90, 0, .3, 'sawtooth', .2, 60); }
    if (s === 'loto') { this.b.push({ k: 'l', x: 250, y: 120, vx: -rnd(85, 125) * F, vy: rnd(-120, 0) }); this.c = 1.05; sfx.salto(); }
    if (s === 'burbuja') { this.b.push({ k: 's', x: 244, y: rnd(90, 150), vx: 0, vy: 0, v: 46 * F, life: 6 }); this.c = 1.15; sfx.pop(); }
    if (s === 'luna') { const xs = [p.x]; while (xs.length < this.fase + 1) { const x = rnd(18, 246); if (xs.every(q => Math.abs(q - x) > 44)) xs.push(x); } xs.forEach(x => this.b.push({ k: 'r', x, y: 0, vx: 0, vy: 0, t: 1.05 })); this.c = 1.25; tone(880, 0, .3, 'sine', .15, 1300); }
    if (s === 'muro') { const h = clamp(Math.round((p.x - 16) / 26) + pick([-3, -2, 2, 3]), 0, 8); for (let i = 0; i < 10; i++) if (i !== h && i !== h + 1) this.b.push({ k: 'a', x: 16 + i * 26, y: -12, vx: 0, vy: 98 }); this.c = 1.75; }
  },
  upd(dt) { if (this.fin) return; this.mundo(dt); if (!this.fin) this.jugador(dt); },
  mundo(dt) { // la Reina y lo que lanza
    this.b = this.b.filter(b => !b.m); this.t -= dt; this.e += dt; this.c -= dt; this.atacar(dt); if (this.fin) return; if (this.t <= 0) this.sig(); const p = blanco(this);
    for (const b of this.b) {
      if (b.k === 'r') { b.t -= dt; if (b.t < .25 && !b.s) { b.s = 1; tone(1400, 0, .2, 'square', .1, 500); } if (b.t <= 0) b.m = 1; continue; }
      if (b.k === 's') { const dx = p.x - b.x, dy = p.y - 16 - b.y, d = Math.hypot(dx, dy) || 1; b.vx += (dx / d * b.v - b.vx) * dt * 2; b.vy += (dy / d * b.v - b.vy) * dt * 2; if ((b.life -= dt) <= 0) b.m = 1; }
      if (b.k === 'l') { b.vy += 420 * dt; if (b.y > 171 && b.vy > 0) { b.y = 171; b.vy = -232; tone(420, 0, .07, 'sine', .25, 260); } }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > 184 || b.x < -20 || b.x > 400) b.m = 1;
    }
  },
  jugador(dt) {
    const p = this.p; this.inv -= dt; this.golpe -= dt; this.em *= 1 - Math.min(1, dt * 6); const ax = (K.right ? 1 : 0) - (K.left ? 1 : 0); if (ax) p.dir = ax;
    const dv = dash(p); if (dv) this.inv = Math.max(this.inv, .1); p.x = clamp(p.x + (ax * (G.correr ? 140 : 105) + dv + this.em) * dt, 14, 250); p.an += ax ? dt * (G.correr ? 15 : 9) : 0; p.vy += 620 * dt; if (p.y >= 180 && (J.jump || J.up)) { p.vy = -235; sfx.salto(); } p.y = Math.min(180, p.y + p.vy * dt); if (p.y >= 180) p.vy = 0; p.mov = ax;
    if (J.act && this.golpe <= 0) { this.pegar(); if (this.fin) return; }
    for (const b of this.b) {
      if (b.m) continue; if (b.k === 'r') { if (b.t < .22 && Math.abs(b.x - p.x) < 15) this.dano(); continue; }
      if (Math.abs(b.x - p.x) < 13 && b.y + 7 > p.y - 29 && b.y - 7 < p.y - 2) { b.m = 1; this.dano(); }
    }
  },
  dibPJ() {
    const p = this.p; if (this.ko > 0) return burbuja(p, this.ko); marca(p, p.y - 50); if (this.inv > .12 && clock * 14 % 2 < 1) return;
    D(human(BRUK, p.y < 180 ? 4 : p.mov ? cuadro(p.an) : 0, this.inv > .12 ? 'mal' : ''), p.x, p.y + 2, p.dir < 0); const a = this.golpe > .2; g.save(); g.translate(Math.round(p.x + p.dir * 8), Math.round(p.y - 9)); g.scale(p.dir, 1); g.rotate(a ? .5 : -.7); g.drawImage(arma(G.mej.filo), 0, -6); g.restore();
  },
  gana() {
    this.fin = true; this.b = []; this.qx = REINA_CASA; this.qy = 0; sfx.bien(); chispas(300, 110, 40, ['#ffb0cc', '#fff', '#ffe070'], 140); const l = this.limpio;
    decir([['reina', '…Está bien. Me rindo. Haces demasiado ruido para esta hora.'], ['reina', l ? 'Ni un rasguño. Toma mi palo de rascarme la espalda.' : 'Si me hubieras ganado sin un rasguño, te daba mi palo.'], ['brasa', 'Se volvió a dormir. Nadie salió herido, salvo tu dignidad.']], () => { G.llave = false; G.reina = G.reina || 'fuerza'; G.din += 600; regresar(150, () => { avisar('+600 perlas', 3); if (l && !G.palo) Rio.soltar('palo', 190, suelo(190) - 40); }); });
  },
  draw() {
    salon(); if (this.fase > 1) R(0, 0, W, H, this.fase === 2 ? 'rgba(120,40,120,.16)' : 'rgba(190,30,60,.2)');
    for (const b of this.b) if (b.k === 'r') { const on = b.t < .25; g.globalAlpha = on ? .9 : .18 + (clock * 12 % 2 < 1 ? .1 : 0); R(b.x - 14, 0, 28, 180, on ? '#fff8c8' : '#a8c8ff'); g.globalAlpha = 1; if (on) R(b.x - 6, 0, 12, 180, '#fff'); else { R(b.x - 14, 176, 28, 4, '#ffe070'); T('!', b.x, 160, '#ffe070', .5, INK); } }
    const s = this.fin ? 'cae' : this.st === 'siesta' ? 'duerme' : ['ronquido', 'ruge', 'burbuja'].includes(this.st) ? 'canta' : 'enoja'; if (this.qy > 4) { const w = 90 - Math.min(50, this.qy * .2); R(this.qx - w / 2, 177, w, 4, 'rgba(10,8,24,.6)'); }
    D(reina(s), this.qx + (this.st === 'ruge' ? rnd(-2, 2) : 0), 190 - this.qy + Math.sin(clock * 2) * 1.5); if (this.st === 'siesta' && !this.fin) T('z z Z', 262, 74 - clock * 8 % 10, '#fff', 0, INK);
    if (AVISO_AT[this.st] && this.e < 1.1 && !this.fin) T(AVISO_AT[this.st], 150, 62, '#ffe070', .5, INK);
    for (const b of this.b) {
      if (b.k === 'a') { R(b.x - 9, 178, 18, 2, 'rgba(0,0,0,.45)'); D(mk('almo', 24, 18, p => { p.e(12, 9, 10, 6.5, ['#b088b0', '#f0d8f0', '#fff']); [[3, 3], [21, 3], [3, 15], [21, 15]].forEach(([a, c]) => p.e(a, c, 2, 2, '#ffb0cc')); }), b.x, b.y + 9); }
      else if (b.k === 'o') D(mk('ola', 26, 22, p => { p.t([[2, 21], [4, 8], [12, 2], [22, 10], [24, 21]], '#f0c048'); p.t([[7, 21], [9, 10], [13, 7], [15, 21]], '#fff'); }), b.x, 181, b.vx > 0);
      else if (b.k === 'l') D(mk('loto', 24, 24, p => { for (let i = 0; i < 8; i++) p.e(12 + Math.cos(i * .785) * 6, 12 + Math.sin(i * .785) * 6, 4, 4, ['#d070a0', '#ffb0cc', '#fff']); p.e(12, 12, 4, 4, '#f8d048'); }), b.x, b.y + 11);
      else if (b.k === 's') { D(mk('burb', 26, 26, p => { p.e(13, 13, 11, 11, ['#3c7ca0', '#68b8d0', '#c8f8ff']); p.e(13, 14, 8, 8, '#2c5880'); p.r(8, 6, 4, 2, '#fff'); }, '#d8ffff'), b.x, b.y + 12); T('Z', b.x, b.y - 3, '#fff', .5); }
      else if (b.k === 'z') T('Z', b.x, b.y - 8, '#a8f0f0', .5, INK, 2);
    }
    cada(() => this.dibPJ());
    fx(); vidas(this); if (this.limpio) T('Sin un rasguño', 10, DOS ? 58 : 42, '#80f080', 0, INK); T('Reina Modorra | Fase ' + this.fase, W - 10, 8, '#fff', 1, INK); R(W - 171, 20, 162, 8, INK); R(W - 170, 21, 160 * clamp(this.v / this.max, 0, 1), 6, ['#ff88b0', '#d868e0', '#ff4858'][this.fase - 1]); for (const q of [.33, .66]) R(W - 170 + 160 * q, 20, 1, 8, '#fff');
  }
};

// ---------- Por las buenas: la Reina canta una frase y tú la repites. Melodía propia ----------
const COMPAS = 60 / 112, DIRS = ['left', 'down', 'up', 'right'], NOTA = { left: 62, down: 65, up: 69, right: 72 };
const FRASES = [ // [tiempo, dirección, semitonos de adorno]
  [[0, 0], [1, 1], [2, 2], [3, 3], [5, 2], [6, 1]],
  [[0, 3], [1, 3], [2, 1], [3, 0], [4, 2], [5.5, 1], [6, 0]],
  [[0, 0], [.5, 1], [1, 2], [2.5, 3], [3, 2], [4, 0], [5, 3], [6, 1], [6.5, 2]],
  [[0, 2], [1, 0], [1.5, 0], [2, 3], [3, 1], [3.5, 2], [4.5, 3], [5, 1], [6, 2], [7, 0]],
  [[0, 0], [.5, 3], [1, 0], [1.5, 3], [2.5, 1], [3, 2], [4, 1], [4.5, 2], [5, 3], [6, 0], [6.5, 1], [7, 3]]
];
const ReinaRitmo = {
  pausable: true,
  init() { AU.mode = null; this.t = -3; this.med = 50; this.fin = false; this.b = -99; this.combo = 0; this.can = 0; this.yo = 0; this.txt = ''; this.tt = 0; this.dir = null; this.notas = []; FRASES.forEach((f, i) => { for (const lado of [0, 1]) for (const [b, d] of f) this.notas.push({ t: (i * 16 + lado * 8 + b) * COMPAS, d: DIRS[d], yo: !!lado }); }); this.dura = (FRASES.length * 16 + 1) * COMPAS; avisar('Escucha a la Reina y repite con las flechas', 4); },
  turno() { return this.t >= 0 && (this.t / COMPAS % 16) >= 7.6 && (this.t / COMPAS % 16) < 15.7; },
  quien() { return DOS ? Math.max(0, Math.floor(this.t / COMPAS / 16)) % 2 : 0; }, // de a dos, cada frase le toca a uno
  di(s, c) { this.txt = s; this.tc = c; this.tt = .5; },
  upd(dt) {
    if (this.fin) return; this.t += dt; this.can -= dt; this.yo -= dt; this.tt -= dt; const m = Math.floor(this.t / COMPAS * 2);
    if (m !== this.b) { this.b = m; if (m % 2 === 0) { tone(120, 0, .12, 'sine', .55, 45); if (m >= 0) tone(mid([38, 41, 36, 33][(m >> 3) % 4 & 3] + (m % 4 ? 7 : 0)), 0, .22, 'triangle', .4); if (m < 0) tone(660, 0, .06, 'square', .15); } else noise(0, .03, .07, 7000); if ((m & 3) === 2) noise(0, .08, .14, 1800); }
    for (const n of this.notas) {
      if (n.h) continue; if (!n.yo && this.t >= n.t) { n.h = 1; this.can = .3; this.dir = n.d; tone(mid(NOTA[n.d]), 0, .28, 'triangle', .4); tone(mid(NOTA[n.d] + 12), 0, .2, 'sine', .15); }
      if (n.yo && this.t > n.t + .17 + (DOS && Math.floor(n.t / COMPAS / 16) % 2 ? Red.lag : 0)) { n.h = 2; this.med -= 7; this.combo = 0; this.di('Se te pasó', '#ff9080'); }
    }
    const ret = DOS && this.quien() ? Red.lag : 0, JJ = DOS ? JS[this.quien()] : J; for (const d of DIRS) if (JJ[d]) {
      const n = this.notas.filter(n => n.yo && !n.h && n.d === d && Math.abs(n.t + ret - this.t) < .17).sort((a, b) => Math.abs(a.t + ret - this.t) - Math.abs(b.t + ret - this.t))[0];
      if (n) { n.h = 1; const e = Math.abs(n.t + ret - this.t), per = e < .075; this.med += per ? 4 : 2; this.combo++; this.yo = .25; this.dir = d; this.di(per ? '¡Divino!' : 'Bonito', per ? '#80f080' : '#ffe070'); tone(mid(NOTA[d] + 12), 0, .22, 'square', .16); chispas(226, 112, 6, ['#ffb0cc', '#fff'], 60); }
      else if (this.turno()) { this.med -= 4; this.combo = 0; this.di('Desafinado', '#ff7060'); tone(150, 0, .12, 'sawtooth', .15); }
    }
    this.med = clamp(this.med, 0, 100);
    if (this.med <= 0) { this.fin = true; decir([['reina', 'No. No. Me dio insomnio. Vuelve cuando ensayes.'], ['bruk', '(Conservo la llave. Puedo volver a intentarlo hoy.)']], () => regresar(150)); }
    else if (this.t > this.dura) { this.fin = true; if (this.med >= 50) { sfx.bien(); decir([['reina', 'Hacía cien años que nadie me cantaba para dormir.'], ['reina', 'Tienes mi bendición. Mis Modorros no volverán a enojarse contigo.'], ['brasa', 'Y sin levantar un cuchillo. Me estás ablandando.']], premioPaz); } else decir([['reina', 'Casi. Se me cerró un ojo. Uno solo.'], ['bruk', '(Conservo la llave. Puedo volver a intentarlo hoy.)']], () => regresar(150)); }
  },
  draw() {
    salon(); D(reina(this.can > 0 ? 'canta' : 'duerme'), 72, 192 + (this.can > 0 ? -3 : Math.sin(clock * 2)), true); D(human(this.quien() ? BRUK2 : BRUK, this.yo > 0 ? 1 : 0, this.yo > 0 ? 'feliz' : ''), 350, 186 - (this.yo > 0 ? 4 : 0), true, 1.5);
    zona(131, 62, 70, 100, 'left'); zona(251, 62, 70, 100, 'right'); zona(201, 27, 50, 85, 'up'); zona(201, 112, 50, 85, 'down'); // las cuatro direcciones, alrededor del nenúfar
    const cx = 226, cy = 112, AR = { up: '↑', left: '←', down: '↓', right: '→' }, V = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }, CO = { left: ['#a04870', '#ff88b0', '#fff'], right: ['#a07820', '#f8c840', '#fff8c0'], up: ['#286c88', '#58c0d8', '#e0ffff'], down: ['#38703c', '#70c060', '#e0ffc0'] };
    // Nenúfar central: las flores llegan flotando desde cuatro lados
    for (let i = 1; i < 4; i++) { g.strokeStyle = 'rgba(160,240,232,.16)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, i * 32 + this.t * 10 % 8, (i * 32 + this.t * 10 % 8) * .8, 0, 0, 7); g.stroke(); }
    D(mk('nenufar', 74, 60, p => { p.e(37, 30, 35, 28, ['#286c50', '#40986c', '#80d090']); p.t([[37, 30], [74, 20], [74, 38]], '#1c5048'); for (let i = 0; i < 8; i++) p.l(37, 30, 37 + Math.cos(i * .785) * 30, 30 + Math.sin(i * .785) * 23, '#2c7c58'); }), cx, cy + 30);
    for (const d of DIRS) { const [a, b] = V[d]; T(AR[d], cx + a * 22, cy + b * 17 - 3, (this.can > 0 || this.yo > 0) && this.dir === d ? '#fff' : '#a8e8b0', .5, INK); }
    for (const n of this.notas) { const q = n.t - this.t; if (n.h || q > 1.5 || q < -.2) continue; const [a, b] = V[n.d], r = 22 + Math.max(-4, q * 62), y = b ? 17 + Math.max(-4, q * 50) : 0, X = cx + a * r, Y = cy + b * y; D(mk('flor' + n.d + n.yo, 22, 22, p => { for (let i = 0; i < 6; i++) p.e(11 + Math.cos(i * 1.047) * 5.5, 11 + Math.sin(i * 1.047) * 5.5, 4, 4, n.yo ? CO[n.d] : ['#585878', '#8c8cb0', '#c8c8e0']); p.e(11, 11, 4.5, 4.5, INK); }), X, Y + 11); T(AR[n.d], X, Y - 3, '#fff', .5); }
    if (this.tt > 0) T(this.txt, cx, 184, this.tc, .5, INK); T(this.turno() ? DOS ? '¡Turno de ' + (this.quien() ? BRUK2 : BRUK).nombre + '!' : '¡Tu turno!'
 : 'Canta la Reina', cx, 199, this.turno() ? '#ffe070' : '#c8c8e0', .5, INK); if (this.combo > 2) T('×' + this.combo, 350, 104, '#ffe070', .5, INK, 2);
    fx(); T('Sueño de la Reina', 12, 6, '#fff', 0, INK); R(10, 17, 124, 9, INK); R(12, 19, 120 * this.med / 100, 5, this.med >= 50 ? '#80e080' : '#ff88b0'); R(71, 15, 2, 13, '#ffe070');
  }
};

// ---------- Arranque ----------
NOM.reina = 'Reina Modorra'; VOZ.reina = 190;
Esc = Titulo; Esc.init(); requestAnimationFrame(loop); cv.focus();
