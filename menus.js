// Menús: título, ranuras de guardado, editor de personaje, cierre, mejoras y armario.

// ---------- Personaje ----------
const OPC = {
  gen: ['Género', ['Chico', 'Chica', 'Neutro']],
  skin: ['Piel', ['Trigueña', 'Morena', 'Clara', 'Oscura', 'Dorada', 'Anfibia'], ['a', 'b', 'c', 'd', 'e', 'f']],
  pel: ['Peinado', ['Corto', 'Largo', 'Rulos', 'Rapado']],
  hair: ['Color de pelo', ['Castaño', 'Negro', 'Rubio', 'Rojo', 'Blanco', 'Azul', 'Rosa', 'Verde'], ['#5a3020', '#302838', '#e0b050', '#b84828', '#dcd4e4', '#3c64a8', '#e078a0', '#48885c']],
  ojos: ['Ojos', ['Negros', 'Marrones', 'Azules', 'Verdes', 'Violetas', 'Ámbar'], ['', '#7c4828', '#3078c8', '#389050', '#8848b0', '#d08820']],
  cara: ['Cara', ['Lisa', 'Pecas', 'Barba', 'Lentes', 'Cejas gruesas', 'Cicatriz']],
  top: ['Ropa', ['Verde', 'Azul', 'Roja', 'Violeta', 'Amarilla', 'Rosa', 'Negra', 'Blanca'], [['#2c5a50', '#3f8670', '#6cc09a'], ['#305890', '#4c80c0', '#88b8e8'], ['#8c3038', '#cc4c48', '#f08870'], ['#58407c', '#8c60b0', '#c8a0e0'], ['#a07820', '#e0b038', '#ffe080'], ['#a04870', '#e078a0', '#ffb8cc'], ['#282838', '#404058', '#68688c'], ['#a8a8c0', '#e0e0ec', '#ffffff']]],
  bot: ['Pantalón', ['Azul', 'Marrón', 'Negro', 'Rojo', 'Verde', 'Crema'], ['#33406e', '#6c4838', '#302838', '#8c3038', '#38604c', '#d0b890']],
  hat: ['Sombrero', ['Paja', 'Gorra', 'Rodete', 'Nada'], ['paja', 'gorra', 'mono', '']]
};
const LOOK0 = { gen: 0, skin: 0, pel: 0, hair: 0, ojos: 0, cara: 0, top: 0, bot: 0, hat: 0 };
function vestir(l, o = BRUK) {
  l = Object.assign({}, LOOK0, l); for (const k in OPC) l[k] = clamp(l[k] | 0, 0, OPC[k][1].length - 1); const v = k => OPC[k][2][l[k]];
  Object.assign(o, { nombre: o === BRUK2 ? 'Lumo' : 'Bruk', gen: 'mfn'[l.gen], skin: v('skin'), hair: v('hair'), ojos: v('ojos'), cara: l.cara, gl: l.cara === 3, top: v('top'), bot: v('bot'), hat: v('hat'), hc: v('top'), long: l.pel === 1, rulos: l.pel === 2, rapado: l.pel === 3 }); return l;
}
const Editor = {
  seg: false, // editando al segundo jugador
  init() { AU.mode = 'noche'; this.i = 0; this.bot = 0; this.l = como(this.seg ? 1 : 0, () => vestir(this.seg ? G.look2 || LOOK2 : G.look || LOOK0)); },
  listo() { G[this.seg ? 'look2' : 'look'] = this.l; if (this.seg) { Red.look = this.l; Red.env({ look: this.l }); } guardar(); sfx.bien(); if (DOS && !this.seg && !G.look2) { this.seg = true; ir(Editor); } else ir(Rio); },
  upd() { como(this.seg ? 1 : 0, () => this.elige()); }, // cada uno arma su propio personaje
  elige() {
    const ks = Object.keys(OPC), n = ks.length, fila = Math.min(this.i, n); // los dos botones comparten la última fila: entre ellos, izquierda y derecha
    if (J.up || J.down) { const f = (fila + (J.down ? 1 : n)) % (n + 1); this.i = f === n ? n + this.bot : f; sfx.mov(); return; }
    if (fila === n && (J.left || J.right)) { this.bot = 1 - this.bot; this.i = n + this.bot; sfx.mov(); return; }
    const k = ks[this.i], d = J.right || (J.act && k) ? 1 : J.left ? -1 : 0; if (k && d) { const m = OPC[k][1].length; this.l[k] = (this.l[k] + d + m) % m; this.l = vestir(this.l); sfx.ok(); }
    else if (J.act && this.i === ks.length) { for (const q in OPC) this.l[q] = Math.random() * OPC[q][1].length | 0; this.l = vestir(this.l); sfx.pop(); }
    else if (J.act && this.i === ks.length + 1) this.listo();
  },
  draw() { const act2 = act; como(this.seg ? 1 : 0, () => this.pinta(act2)); },
  pinta(act2) {
    fondoLocal(); R(0, 0, W, H, 'rgba(18,12,34,.72)'); T(DOS ? this.seg ? 'Invitado' : 'Anfitrión' : 'Tu personaje', 20, 12, this.seg ? '#80d8ff' : '#ffe070', 0, INK, 2); if (DOS && act2 !== +this.seg) T('Elige la otra persona', 364, 18, '#c8b0e0', 1, INK); panel(16, 34, 132, 168, '#3c6c80'); R(18, 160, 128, 40, '#5cac48'); R(18, 160, 128, 3, '#9ad850'); D(human(BRUK, clock * 5 % 4 | 0), 58, 192, false, 2.5); g.drawImage(face('bruk', clock * 2 % 4 < .5 ? 1 : 0), 72, 28); D(swimmer(clock * 4 % 2 | 0), 116, 180);
    panel(158, 34, 210, 168); Object.keys(OPC).forEach((k, i) => { const y = 40 + i * 14, on = this.i === i; if (act2 === +this.seg) { zona(162, y - 2, 124, 14, 'left', () => { this.i = i; }); zona(286, y - 2, 78, 14, 'right', () => { this.i = i; }); } if (on) R(162, y - 2, 202, 13, '#5c3c80'); T(OPC[k][0], 168, y + 1, on ? '#ffe070' : '#c8b0e0'); T((on ? '← ' : '') + OPC[k][1][this.l[k]] + (on ? ' →' : ''), 358, y + 1, '#fff', 1); });
    ['Al azar', DOS && !this.seg && !G.look2 ? 'Siguiente' : 'Empezar'].forEach((s, i) => { const on = this.i === 9 + i; if (act2 === +this.seg) zona(170 + i * 98, 177, 88, 18, 'act', () => { this.i = 9 + i; this.bot = i; }); R(170 + i * 98, 178, 88, 16, on ? '#c83c40' : '#4a3468'); T(s, 214 + i * 98, 183, '#fff', .5); });
  }
};

// ---------- Guardado: 3 ranuras, con archivo para exportar e importar ----------
const SUELTO = window.top === window, RK = i => 'ultima-cola-s' + i; // dentro de un marco el navegador bloquea las descargas
const guardar = () => { try { localStorage.setItem(RK(ranura), JSON.stringify(G)); return true; } catch (e) { return false; } };
function normal(s) { // completa partidas viejas y descarta archivos inválidos
  if (!s || typeof s !== 'object' || !(s.dia >= 1)) return null; const n = nuevo(), r = { ...n, ...s }, num = (v, d) => Number.isFinite(+v) ? +v : d;
  for (const k of ['dia', 'din', 'deuda', 'cuota', 'avisos', 'sinMod', 'enojo']) r[k] = num(s[k], n[k]); r.mej = {}; for (const m of MEJORAS) r.mej[m.k] = clamp(num(s.mej?.[m.k], 0) | 0, 0, m.p.length);
  r.stock = {}; for (const k of CAZA) r.stock[k] = (Array.isArray(s.stock?.[k]) ? s.stock[k] : []).slice(0, 99).map(v => clamp(num(v, 1) | 0, 1, 3)); r.vendidos = {}; for (const k in n.vendidos) r.vendidos[k] = num(s.vendidos?.[k], 0);
  r.cort = s.cort && typeof s.cort === 'object' ? s.cort : {}; r.vistos = Array.isArray(s.vistos) ? s.vistos : []; r.arm = [0, 1, 2].map(i => CAZA.includes(s.arm?.[i]) ? s.arm[i] : null); if (!CAZA.includes(r.antojo)) r.antojo = 'brocheta'; if (!CAZA.includes(r.mascota)) r.mascota = null; return r;
}
const leer = i => { try { let t = localStorage.getItem(RK(i)); if (!t && i === 0) t = localStorage.getItem('ultima-cola-1'); return normal(JSON.parse(t)); } catch (e) { return null; } };
const elegir = document.createElement('input'); elegir.type = 'file'; elegir.accept = '.json,application/json';
elegir.onchange = async () => { const f = elegir.files[0]; elegir.value = ''; if (!f) return; let s = null; try { s = normal(JSON.parse(await f.text())); } catch (e) { } if (!s) { avisar('Ese archivo no es una partida válida.'); return; } G = s; ranura = Ranuras.i; avisar(guardar() ? 'Partida importada.' : 'Este navegador no deja guardar.'); Ranuras.init(true); };
function exportar(s, i) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' })); a.href = u; a.download = 'ultima-cola-partida-' + (i + 1) + '-dia-' + s.dia + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); avisar('Archivo de guardado descargado.'); }
const entrar = () => Modo.online ? ir(Sala) : empezar(false);
function empezar(dos) { // empieza la partida cargada en G, solo o con invitado
  DOS = dos; soltar(); limpiar(); if (dos) { G.look2 = Red.look; vestir(G.look2 || LOOK2, BRUK2); } if (G.look) vestir(G.look); Editor.seg = !!(dos && G.look && !G.look2); ir(G.look && !Editor.seg ? Rio : Editor);
}
const Ranuras = {
  init(m) { this.s = [0, 1, 2].map(leer); if (m !== true) this.i = 0; this.m = -1; this.borra = false; },
  ops() { return this.s[this.i] ? ['Jugar', ...(SUELTO ? ['Exportar'] : []), this.borra ? '¿Seguro? Borrar' : 'Borrar', 'Volver'] : ['Partida nueva', 'Importar archivo', 'Volver']; },
  upd() {
    if (this.m < 0) { if (J.left || J.up) { this.i = (this.i + 2) % 3; sfx.mov(); } if (J.right || J.down) { this.i = (this.i + 1) % 3; sfx.mov(); } if (J.act) { this.m = 0; this.borra = false; sfx.ok(); } if (J.pausa) ir(Modo); return; }
    const o = this.ops(); if (J.up || J.down) { this.m = (this.m + (J.down ? 1 : o.length - 1)) % o.length; this.borra = false; sfx.mov(); } if (J.pausa) { this.m = -1; return; } if (!J.act) return;
    const a = o[this.m]; ranura = this.i; sfx.ok(); if (a === 'Jugar') { G = this.s[this.i]; entrar(); } else if (a === 'Partida nueva') { G = nuevo(); entrar(); } else if (a === 'Exportar') exportar(this.s[this.i], this.i); else if (a === 'Importar archivo') { soltar(); elegir.click(); } else if (a === 'Borrar') this.borra = true; else if (a === '¿Seguro? Borrar') { try { localStorage.removeItem(RK(this.i)); if (this.i === 0) localStorage.removeItem('ultima-cola-1'); } catch (e) { } this.init(true); avisar('Partida borrada.'); } else this.m = -1;
  },
  draw() {
    Titulo.fondo(); R(0, 0, W, H, 'rgba(18,12,34,.6)'); T(Modo.online ? 'Partida para la sala' : 'Partidas guardadas', W / 2, 16, '#ffe070', .5, INK, 2);
    this.s.forEach((s, i) => { const x = 16 + i * 120, on = this.i === i; panel(x, 44, 112, 142, on ? '#4a3070' : '#2b1d45', on ? '#ffe070' : '#7c5c90'); T('Ranura ' + (i + 1), x + 56, 51, on ? '#ffe070' : '#c8b0e0', .5); if (this.m < 0) zona(x, 44, 112, 142, 'act', () => { this.i = i; }); else zona(x, 44, 112, 142, null, on ? null : () => { this.i = i; this.m = 0; this.borra = false; }); if (on && this.m >= 0) { this.ops().forEach((t, j) => { zona(x + 4, 72 + j * 20, 104, 20, 'act', () => { if (this.m !== j) { this.m = j; this.borra = false; } }); if (this.m === j) R(x + 6, 74 + j * 20, 100, 16, '#c83c40'); T(t, x + 56, 79 + j * 20, '#fff', .5); }); return; } if (!s) { T('Vacía', x + 56, 104, '#8870a0', .5); return; } T('Día ' + s.dia, x + 56, 70, '#fff', .5, null, 2); T(plata(s.din) + ' perlas', x + 56, 92, '#ffd070', .5); T('Deuda ' + plata(s.deuda), x + 56, 104, '#c8b0e0', .5); g.drawImage(arma(s.mej.filo), x + 39, 118); if (s.mascota) D(bicho(s.mascota), x + 56, 180, false, .8); });
    T('Se guarda solo al final de cada día', W / 2, 200, '#e8d8f0', .5, INK); if (this.m < 0) volverZ();
  }
};

// ---------- Cierre, mejoras y armario ----------
const Cierre = {
  init() { const r = Noche.r; AU.mode = 'noche'; this.i = 0; this.t = 0; this.pag = 0; this.med = r.res.length ? r.res.reduce((a, b) => a + b, 0) / r.res.length : 3; this.fr = pick(this.med >= 3.2 ? RESE.bien : RESE.mal); let a; do a = pick(CAZA); while (a === G.antojo); G.antojo = a; this.fin = false; },
  upd(dt) {
    this.t += dt; if (this.pag === 0) { if (J.act && this.t > .6) { this.pag = 1; sfx.mov(); } return; } if (this.fin) return;
    if (this.pag === 2) { const n = G.mej.armario; if (J.up || J.down) { this.i = (this.i + (J.down ? 1 : n)) % (n + 1); sfx.mov(); } if (this.i < n && (J.left || J.right || J.act)) { const op = [null, ...CAZA].filter(k => !k || !G.arm.some((a, j) => a === k && j !== this.i)), q = op.indexOf(G.arm[this.i]); G.arm[this.i] = op[(q + (J.left ? op.length - 1 : 1)) % op.length]; sfx.ok(); } else if (J.act && this.i === n) this.dormir(); return; }
    if (J.up || J.down) { this.i = (this.i + (J.down ? 1 : 5)) % 6; sfx.mov(); } if (!J.act) return;
    if (this.i < 5) { const m = MEJORAS[this.i], n = G.mej[m.k]; if (n >= m.p.length) avisar('Ya está al máximo.'); else if (G.din < m.p[n]) { avisar('No te alcanza.'); sfx.mal(); } else { G.din -= m.p[n]; G.mej[m.k]++; sfx.bien(); if (todoComprado() && !G.domar) { G.domar = true; decir([['brasa', 'Lo compraste todo. Solo te falta compañía.'], ['brasa', 'Desde mañana puedes domar una criatura: acércate y pulsa F. Cada una ayuda a su manera.']]); } } }
    else if (G.mej.armario) { this.pag = 2; this.i = G.mej.armario; for (let j = 0; j < G.mej.armario; j++) if (!G.arm[j]) G.arm[j] = CAZA.filter(k => !G.arm.includes(k) && G.stock[k].length)[0] || null; sfx.mov(); } else this.dormir();
  },
  dormir() {
    this.fin = true; for (const k of CAZA) G.stock[k] = G.arm.slice(0, G.mej.armario).includes(k) ? G.stock[k].sort((a, b) => b - a).slice(0, PILA) : [];
    const sig = () => { G.dia++; if (!guardar()) avisar('Este navegador no deja guardar la partida.'); ir(Rio); }; if (G.dia % 3) return sig(); const c = CUOTAS[Math.min(G.cuota, 3)];
    if (G.din >= c) { G.din -= c; G.deuda -= c; G.cuota++; const n = CUOTAS[Math.min(G.cuota, 3)]; decir([['garza', 'Cuota de ' + plata(c) + '. Billete a billete. Qué bonito es verte pagar.'], ['garza', 'Quedan ' + plata(G.deuda) + '. La próxima, ' + plata(n) + ' en tres días.'], ...(G.cuota === 1 ? [['brasa', 'Primera cuota pagada. Tu abuela habría dicho algo feo, pero con cariño.']] : [])], sig); }
    else { const q = G.din; G.din = 0; G.deuda += 5000 - q; decir([['garza', 'Faltan perlas. Me llevo ' + plata(q) + ' y anoto 5.000 de interés.'], ['garza', 'Vuelvo en tres días. Con la misma corbata y menos paciencia.']], sig); }
  },
  draw() {
    fondoLocal(); R(0, 0, W, H, 'rgba(18,12,34,.65)'); panel(34, 8, 316, 200, '#f4e4c0', '#8c4838'); const r = Noche.r, c = CUOTAS[Math.min(G.cuota, 3)], f = (3 - G.dia % 3) % 3;
    if (!this.pag) {
      zona(0, 0, W, H); T('Cierre del día ' + G.dia, W / 2, 18, '#7c2838', .5, null, 2); const l = [['Clientes servidos', r.n], ['Se fueron enojados', r.ido], ['Ventas', plata(r.ventas)], ['Propinas', plata(r.prop)], ['Mejor combo', '×' + Noche.mc], ['En la caja', plata(G.din)]]; l.forEach(([a, b], i) => { if (this.t < i * .12) return; T(a, 64, 42 + i * 14, i === 5 ? '#7c2838' : INK); T(b, 320, 42 + i * 14, i === 5 ? '#7c2838' : INK, 1); });
      R(60, 128, 264, 1, '#c8a080'); T('Reseñas', 64, 135, '#7c5868'); T('★'.repeat(Math.max(1, Math.round(this.med))), 320, 135, '#c87810', 1); T(this.fr, W / 2, 149, INK, .5); T('Mañana el pueblo quiere: ' + PLATOS[G.antojo].c + ' ×2', W / 2, 164, '#a85020', .5); if (!G.mej.armario) T('Sin armario, lo que sobra se echa a perder', W / 2, 177, '#7c5868', .5); T('E continuar', W / 2, 192, '#7c2838', .5); return;
    }
    if (this.pag === 2) {
      T('Armario', 48, 18, '#7c2838', 0, null, 2); T('Una pila de ' + PILA + ' por casillero', 336, 23, '#7c5868', 1);
      for (let j = 0; j < 3; j++) { const y = 46 + j * 40, ab = j < G.mej.armario, k = G.arm[j], n = k ? Math.min(PILA, G.stock[k].length) : 0; if (ab) zona(42, y - 3, 300, 36, 'act', () => { this.i = j; }); if (this.i === j && ab) R(42, y - 3, 300, 36, '#ffc860'); R(50, y, 32, 30, INK); R(52, y + 2, 28, 26, ab ? '#a86c40' : '#584858'); if (ab && k) g.drawImage(ingr(k), 58, y + 8); T(!ab ? 'Bloqueado: cómpralo en Mejoras' : k ? PLATOS[k].ing : 'Vacío', 92, y + 6, ab ? INK : '#a89080'); if (ab && k) { R(92, y + 19, 122, 7, INK); R(93, y + 20, 120 * n / PILA, 5, '#48a050'); T(n + '/' + PILA, 222, y + 19, '#7c5868'); } if (this.i === j && ab) T('← →', 332, y + 11, '#7c2838', 1); }
      T('Lo que no guardes se echa a perder', W / 2, 168, '#7c5868', .5); zona(122, 180, 140, 20, 'act', () => { this.i = G.mej.armario; }); R(122, 181, 140, 18, this.i === G.mej.armario ? '#c83c40' : '#8c6868'); T(f ? 'Dormir' : 'Atender al cobrador', W / 2, 186, '#fff', .5); return;
    }
    T('Mejoras', 48, 16, '#7c2838', 0, null, 2); T('Caja: ' + plata(G.din), 336, 15, '#7c2838', 1); T('Cuota ' + plata(c) + (f ? ' en ' + f + (f > 1 ? ' días' : ' día') : ': HOY'), 336, 26, f ? '#7c5868' : '#c82838', 1);
    MEJORAS.forEach((m, i) => { const y = 41 + i * 27, n = G.mej[m.k], mx = m.p.length; zona(42, y - 3, 300, 27, 'act', () => { this.i = i; }); if (this.i === i) R(42, y - 3, 300, 26, '#ffc860'); T(m.k === 'filo' ? ARMAS[n] : m.n, 50, y, INK); T(m.k === 'filo' && n < mx ? 'Siguiente: ' + ARMAS[n + 1] : m.d, 50, y + 12, '#7c5868'); if (m.k === 'filo') g.drawImage(arma(n), 176, y - 2); for (let j = 0; j < mx; j++) { R(228 + j * 12, y + 5, 9, 9, INK); R(229 + j * 12, y + 6, 7, 7, j < n ? '#48a050' : '#fff8e8'); } T(n < mx ? plata(m.p[n]) : 'Máximo', 332, y + 6, n < mx && G.din < m.p[n] ? '#a89080' : '#7c2838', 1); });
    zona(122, 183, 140, 20, 'act', () => { this.i = 5; }); R(122, 184, 140, 18, this.i === 5 ? '#c83c40' : '#8c6868'); T(G.mej.armario ? 'Ir al armario' : f ? 'Dormir' : 'Atender al cobrador', W / 2, 189, '#fff', .5);
  }
};

// ---------- Título ----------
const VERSION = 'v12';
const Titulo = {
  init() { hacerTerreno(); AU.mode = 'noche'; const s = leer(0); vestir(s?.look); },
  upd() { if (J.act || J.jump) { sfx.bien(); ir(Modo); } },
  fondo() {
    g.drawImage(cielo(2), 0, 0); D(mk('solT', 90, 90, p => { p.e(45, 45, 43, 43, '#ffc868'); p.e(45, 45, 37, 37, '#ffe8a0'); }, null), 192, 132); g.drawImage(monte(1, '#6c4880', '#985c90', 44, 2), -(clock * 4 % 512), 42); g.drawImage(monte(1, '#6c4880', '#985c90', 44, 2), 512 - (clock * 4 % 512), 42); g.drawImage(monte(3, '#483868', '#68487c', 30, 3), -80, 74);
    g.drawImage(fondo, 0, 40, W, 70, 0, 150, W, 66); for (let x = 0; x < W; x += 4) R(x, 150 + Math.sin(x * .06 + clock * 2) * 1.5, 4, 1, (x >> 2) % 7 < 3 ? '#fff' : '#ffc8a0'); for (let i = 0; i < 12; i++) R(150 + Math.sin(i * 2.1 + clock) * 14, 154 + i * 5, 80 - i * 5, 1, '#ffd890');
    R(0, 142, 118, 12, INK); R(0, 143, 117, 4, '#a86c40'); for (let i = 0; i < 8; i++) R(i * 15, 143, 1, 4, '#6c4030'); [20, 100].forEach(x => R(x, 154, 5, 40, '#5c3430')); D(casa, 52, 145); D(farol, 100, 128);
    const F = [BRUK, { skin: 'c', hair: '#2c6878', top: HC[2], bot: '#33406e', hat: '', long: true, gl: true }, { skin: 'b', hair: '#302838', top: HC[4], bot: '#584838', hat: 'casco', hc: ['#a86c18', '#e8b030', '#ffe070'] }];
    R(262, 142, 122, 12, INK); R(263, 143, 121, 4, '#a86c40'); [280, 360].forEach(x => R(x, 154, 5, 40, '#5c3430')); F.forEach((o, i) => D(human(o, 0, i ? '' : 'feliz'), 282 + i * 24, 145, true)); D(modorro('cola'), 358, 146 + Math.sin(clock * 2) * .6);
  },
  draw() {
    this.fondo(); const y = 26 + Math.sin(clock * 1.5) * 2; T('LA ÚLTIMA', W / 2, y, '#fff4d0', .5, '#7c2048', 3); T('COLA', W / 2, y + 28, '#ffb840', .5, '#7c2048', 5);
    zona(0, 0, W, H); FB.boton(6, 5); T(VERSION, W - 6, 6, '#fff', 1, INK); T('Pulsa E o haz clic para empezar', W / 2, 172, clock * 2 % 2 < 1.4 ? '#ffe070' : '#fff', .5, INK); T('Con teclado o con mouse | P muestra los controles', W / 2, 203, '#e8d8f0', .5, INK);
  }
};
