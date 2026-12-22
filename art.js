// La Última Cola: motor de pixel art, fuente bitmap, sprites originales y audio.
// Todo se dibuja por código sobre un lienzo de 384x216.
const W = 384, H = 216, INK = '#1b1230';
const cv = document.getElementById('c'); let g = cv.getContext('2d'); // g cambia mientras se dibuja la vista del invitado
g.imageSmoothingEnabled = false;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

// ---------- Fuente 5x7 (columnas en hexadecimal) ----------
const FONT = {};
(() => {
  const src = '0000000000|00005F0000|0007000700|147F147F14|242A7F2A12|2313086462|3649552250|0005030000|001C224100|0041221C00|082A1C2A08|08083E0808|0050300000|0808080808|0060600000|2010080402|3E5149453E|00427F4000|4261514946|2141454B31|1814127F10|2745454539|3C4A494930|0171090503|3649494936|064949291E|0036360000|0056360000|0008142241|1414141414|4122140800|0201510906|324979413E|7E1111117E|7F49494936|3E41414122|7F4141221C|7F49494941|7F09090101|3E41415132|7F0808087F|00417F4100|2040413F01|7F08142241|7F40404040|7F0204027F|7F0408107F|3E4141413E|7F09090906|3E4151215E|7F09192946|4649494931|01017F0101|3F4040403F|1F2040201F|7F2018207F|6314081463|0304780403|6151494543|00007F4141|0204081020|41417F0000|0402010204|4040404040|0001020400|2054545478|7F48444438|3844444420|384444487F|3854545418|087E090102|081454543C|7F08040478|00447D4000|2040443D00|007F102844|00417F4000|7C04180478|7C08040478|3844444438|7C14141408|081414187C|7C08040408|4854545420|043F444020|3C4040207C|1C2040201C|3C4030403C|4428102844|0C5050503C|4464544C44|0008364100|00007F0000|0041360800'.split('|');
  const cols = h => h.match(/../g).map(x => parseInt(x, 16));
  src.forEach((h, i) => FONT[String.fromCharCode(32 + i)] = cols(h));
  Object.assign(FONT, {
    p: cols('FC24242418'), q: cols('18242424FC'), g: cols('18A4A4A47C'), y: cols('1CA0A0A07C'), j: cols('4080847D00'),
    '★': cols('247C1E1F1E7C24'), '→': cols('08082A1C08'), '←': cols('081C2A0808'), '↑': cols('04027F0204'), '↓': cols('1020 7F2010'.replace(' ', '')),
    '¿': cols('3048454020'), '¡': cols('7D'), '×': cols('140814'), '…': cols('4000400040'), '—': cols('0808080808'), '«': cols('0814221422'), '»': cols('2214221408'), 'ı': cols('447C40'), '♥': cols('0E1F3E7C3E1F0E')
  });
})();
const ACC = { á: 'a', é: 'e', í: 'ı', ó: 'o', ú: 'u', ñ: 'n', ü: 'u', Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ñ: 'N' };
const glyphs = {};
function glyph(ch, col) {
  const k = ch + col;
  if (glyphs[k]) return glyphs[k];
  const base = ACC[ch] || ch;
  let c = (FONT[base] || FONT['?']).slice();
  if (ch === ' ') c = [0, 0, 0];
  else { while (c.length > 1 && !c[0]) c.shift(); while (c.length > 1 && !c[c.length - 1]) c.pop(); }
  const cn = document.createElement('canvas'); cn.width = c.length; cn.height = 11;
  const x = cn.getContext('2d'); x.fillStyle = col;
  c.forEach((v, i) => { for (let b = 0; b < 8; b++) if (v >> b & 1) x.fillRect(i, b + 3, 1, 1); });
  if (ACC[ch]) {
    const up = ch !== ch.toLowerCase() ? -2 : 0, m = Math.floor(c.length / 2);
    const dots = /[ñÑ]/.test(ch) ? [[m - 2, 0], [m - 1, -1], [m, 0], [m + 1, -1]] : ch === 'ü' ? [[m - 1, 0], [m + 1, 0]] : [[m + 1, -1], [m, 0]];
    dots.forEach(([a, b]) => x.fillRect(a, b + up + 3, 1, 1));
  }
  return glyphs[k] = cn;
}
const chw = ch => glyph(ch, '#fff').width + 1;
function tw(s) { let n = 0; for (const ch of String(s)) n += chw(ch); return n - 1; }
// al: 0 izquierda, .5 centro, 1 derecha. ol: color de contorno. sc: escala
function T(s, x, y, col = '#fff', al = 0, ol = null, sc = 1) {
  s = String(s); x = Math.round(x - tw(s) * sc * al); y = Math.round(y);
  const pass = (cx, cy, c) => { let p = cx; for (const ch of s) { const q = glyph(ch, c); g.drawImage(q, p, cy - 3 * sc, q.width * sc, q.height * sc); p += (q.width + 1) * sc; } };
  if (ol) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [0, 2]]) pass(x + a * sc, y + b * sc, ol);
  pass(x, y, col);
}
function wrap(s, w) {
  const out = []; let l = '';
  for (const word of s.split(' ')) { const t = l ? l + ' ' + word : word; if (tw(t) > w && l) { out.push(l); l = word; } else l = t; }
  out.push(l); return out;
}

// ---------- Pintor de sprites ----------
const cache = {};
function mk(key, w, h, fn, ol = INK) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  const dot = (a, b, col) => { x.fillStyle = col; x.fillRect(a | 0, b | 0, 1, 1); };
  const p = {
    x, dot,
    r(a, b, ww, hh, col) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(ww), Math.round(hh)); },
    // Elipse; con paleta [oscuro, medio, claro] se sombrea como una esfera con tramado
    e(cx, cy, rx, ry, pal) {
      for (let b = Math.floor(cy - ry); b <= cy + ry; b++) for (let a = Math.floor(cx - rx); a <= cx + rx; a++) {
        const dx = (a + .5 - cx) / rx, dy = (b + .5 - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        if (typeof pal === 'string') { dot(a, b, pal); continue; }
        const s = -(dx * .45 + dy * .85) + ((a + b) & 1 ? .09 : -.09);
        dot(a, b, s > .45 ? pal[2] : s < -.35 ? pal[0] : pal[1]);
      }
    },
    l(x0, y0, x1, y1, col, t = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) p.r(x0 + (x1 - x0) * i / n - (t - 1) / 2, y0 + (y1 - y0) * i / n - (t - 1) / 2, t, t, col);
    },
    t(pts, col) {
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
        let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > b + .5) !== (yj > b + .5) && a + .5 < (xj - xi) * (b + .5 - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) dot(a, b, col);
      }
    }
  };
  fn(p); x.setTransform(1, 0, 0, 1, 0, 0);
  if (ol) {
    const d = x.getImageData(0, 0, w, h).data, on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[(b * w + a) * 4 + 3] > 0;
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) dot(a, b, ol);
  }
  return cache[key] = c;
}
// Dibuja con ancla en centro-abajo
function D(s, x, y, flip = false, sc = 1) {
  x = Math.round(x); y = Math.round(y);
  const w = s.width * sc, h = s.height * sc;
  if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(s, Math.round(-w / 2), y - h, w, h); g.restore(); }
  else g.drawImage(s, Math.round(x - w / 2), y - h, w, h);
}
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function panel(x, y, w, h, bg = '#2b1d45', br = '#f0b860') { R(x - 1, y + 1, w + 2, h - 2, INK); R(x + 1, y - 1, w - 2, h + 2, INK); R(x, y, w, h, br); R(x + 2, y + 2, w - 4, h - 4, bg); R(x + 2, y + 2, w - 4, 1, 'rgba(255,255,255,.12)'); }

// ---------- Humanos ----------
const SK = { a: ['#c07a50', '#e8a878', '#ffd0a0'], b: ['#6e4030', '#96603f', '#bd8258'], c: ['#d09078', '#f4c4a4', '#ffe4cc'], d: ['#48281e', '#6c4030', '#945c40'], e: ['#a86038', '#cc8850', '#ecb478'], f: ['#3c6c74', '#60a09c', '#a0d4c4'] };
let BRUK = { skin: 'a', hair: '#5a3020', top: ['#2c5a50', '#3f8670', '#6cc09a'], bot: '#33406e', hat: 'paja' };
function human(o, f = 0, mood = '') {
  return mk('hu' + JSON.stringify(o) + f + mood, 36, 48, p => {
    p.x.translate(4, 10); // margen para pelo y sombrero
    // Cuadros 0-3: clientes. 4-9: correr, con torso inclinado. 10-15: caminar, con pasos más cortos
    const run = f >= 4, anda = f >= 10, q6 = (f - 4) % 6, ph = q6 / 6 * Math.PI * 2, za = anda ? 5 : 8, le = anda ? 3 : 6, b = run ? (anda ? [0, 1, 1, 0, 1, 1] : [0, 1, 2, 0, 1, 2])[q6] : f === 1 || f === 3 ? 1 : 0, s = SK[o.skin];
    const pierna = a => { const fx = 13 + Math.cos(a) * za, fy = 34 - Math.max(0, -Math.sin(a)) * le, kx = (13 + fx) / 2 + 2.5, ky = (28 - b + fy) / 2; p.l(13, 28 - b, kx, ky, o.bot, 4); p.l(kx, ky, fx, fy, o.bot, 3); p.r(fx - 1, fy, 5, 2, '#4a2c28'); };
    const brazo = a => { const c = Math.cos(a) * (anda ? .55 : 1); p.l(14, 22 - b, 13 + c * 5, 26 - b, o.top[1], 3); p.l(13 + c * 5, 26 - b, 16 + c * 8, 25 - b - c * 2, o.top[1], 2); p.r(16 + c * 8, 24 - b - c * 2, 3, 3, s[1]); };
    if (run) { brazo(ph); pierna(ph + Math.PI); pierna(ph); }
    else [[10, 15], [7, 17], [10, 15], [12, 13]][f].forEach(l => { p.r(l, 29, 4, 6, o.bot); p.r(l, 34, 5, 2, '#4a2c28'); });
    p.e(14, 25 - b, 6.5, 7, o.top);
    if (o.apron) { p.r(11, 23 - b, 8, 8, o.apron); p.r(11, 23 - b, 8, 1, '#fff'); }
    if (run) brazo(ph + Math.PI); else {
    p.e(8.5, 25 - b + (f === 1 ? 1 : 0), 2, 4, o.top); p.r(7, 28 - b, 3, 2, s[1]);
    p.e(19.5, 25 - b, 2, 4, o.top); p.r(18, 28 - b, 3, 2, s[1]); }
    if (run && !anda) p.x.translate(1, 0);
    if (o.gen === 'f') p.t([[9, 26 - b], [19, 26 - b], [22, 32 - b], [6, 32 - b]], o.bot);
    p.e(14, 13 - b, 8.5, 7.5, o.hair);
    if (o.rulos) [[6, 9], [5, 14], [8, 5], [14, 3], [20, 6], [7, 18]].forEach(([a, c]) => p.e(a, c - b, 3.5, 3.5, o.hair));
    if (o.rulos) p.r(7, 4 - b, 14, 9, o.hair); // tapa los huecos entre rulos
    if (o.long) p.r(5, 13 - b, 5, 10, o.hair);
    p.e(15, 14 - b, 7, 6, s);
    if (!o.rapado) p.r(8, 8 - b, 13, 3, o.hair);
    if (mood === 'feliz') { p.r(14, 13 - b, 3, 1, INK); p.r(19, 13 - b, 2, 1, INK); p.r(16, 17 - b, 4, 2, '#8c2f3c'); }
    else if (mood === 'mal') { p.r(14, 12 - b, 3, 1, INK); p.r(15, 13 - b, 2, 2, INK); p.r(19, 13 - b, 2, 2, INK); p.r(16, 18 - b, 3, 1, INK); }
    else { p.r(15, 13 - b, 2, 3, INK); p.r(19, 13 - b, 2, 3, INK); if (o.ojos) { p.r(15, 14 - b, 1, 2, o.ojos); p.r(19, 14 - b, 1, 2, o.ojos); } p.r(17, 18 - b, 2, 1, '#8c4a3c'); }
    if (o.gen === 'f') { p.dot(14, 12 - b, INK); p.dot(21, 12 - b, INK); }
    if (o.cara === 1) { p.dot(13, 15 - b, s[0]); p.dot(15, 17 - b, s[0]); p.dot(20, 17 - b, s[0]); }
    if (o.cara === 2) { p.r(11, 18 - b, 9, 3, o.hair); p.r(16, 18 - b, 3, 1, '#8c4a3c'); }
    if (o.cara === 4) { p.r(14, 11 - b, 4, 1, o.hair); p.r(18, 11 - b, 4, 1, o.hair); }
    if (o.cara === 5) p.l(20, 11 - b, 21, 18 - b, '#c05050');
    p.dot(13, 16 - b, '#f08070'); p.dot(21, 16 - b, '#f08070');
    if (o.hat === 'paja') { p.e(14, 9 - b, 12, 2.6, ['#b07a30', '#e0b050', '#ffe08a']); p.e(14, 6 - b, 7, 5, ['#b07a30', '#e0b050', '#ffe08a']); p.r(7, 7 - b, 14, 2, '#2c5a90'); }
    if (o.hat === 'gorra') { p.e(14, 7 - b, 8, 4.5, o.hc); p.r(15, 8 - b, 11, 2, o.hc[0]); }
    if (o.hat === 'mono') { p.e(12, 3 - b, 4, 3, o.hair); }
    if (o.hat === 'casco') { p.e(14, 7 - b, 9, 5.5, o.hc); p.e(18, 6 - b, 2.5, 2.5, '#fff6c0'); }
    if (o.gl) { p.r(13, 12 - b, 5, 1, '#fff'); p.r(18, 12 - b, 5, 1, '#fff'); p.r(13, 16 - b, 5, 1, '#fff'); }
  });
}
function swimmer(f) {
  return mk('sw' + f + JSON.stringify(BRUK), 48, 28, p => {
    p.x.translate(3, 2);
    const k = f ? 2 : -2, s = SK[BRUK.skin], PJ = ['#b07a30', '#e0b050', '#ffe08a'];
    p.l(14, 14, 4, 14 + k, BRUK.bot, 4); p.l(14, 16, 4, 17 - k, BRUK.bot, 4);
    p.t([[6, 12 + k], [0, 9 + k], [0, 17 + k]], '#f08038'); p.t([[6, 16 - k], [0, 13 - k], [0, 22 - k]], '#f08038');
    p.e(18, 14, 8, 5, BRUK.top);
    p.l(20, 16, 26 + k, 21, s[1], 3);
    p.e(29, 12, 7, 6.5, s); p.e(27, 9, 7, 4, BRUK.hair); if (BRUK.long) p.l(23, 9, 14, 10 + k, BRUK.hair, 4); if (BRUK.rulos) [[22, 6], [26, 4], [21, 11]].forEach(([a, b]) => p.e(a, b, 3, 3, BRUK.hair));
    p.r(30, 9, 7, 5, '#f0c040'); p.r(31, 10, 5, 3, '#a8f0f0'); p.dot(34, 11, INK);
    if (BRUK.hat === 'paja') { p.e(26, 6, 9, 2, PJ); p.e(26, 4, 5, 3, PJ); p.r(21, 5, 10, 1, '#2c5a90'); }
    if (BRUK.hat === 'gorra') { p.e(26, 6, 7, 3, BRUK.hc); p.r(30, 6, 8, 2, BRUK.hc[0]); }
    if (BRUK.hat === 'mono') p.e(21, 4, 3, 3, BRUK.hair);
    p.dot(35, 15, '#8c2f3c');
  });
}

// ---------- Fauna original ----------
const MO = ['#355c48', '#5f9660', '#a4cf7c'], CR = ['#c8a878', '#f0d8a4', '#fff2cc'];
// Modorro: tapir-salamandra musgoso y dormilón con cola de rayas
function modorro(st) { // 'cola' | 'corte' | 'mira'
  return mk('mo' + st, 58, 34, p => {
    if (st === 'cola') {
      p.e(47, 24, 9, 6, ['#b04c28', '#ee8038', '#ffba60']); p.e(38, 23, 5, 4, ['#b04c28', '#ee8038', '#ffba60']);
      [42, 47, 52].forEach(a => p.l(a, 19 + (a === 52 ? 1 : 0), a - 1, 28, '#fff0c8', 2));
    }
    p.e(27, 22, 15, 9, MO); p.e(25, 27, 11, 4, CR);
    p.r(17, 28, 5, 4, MO[0]); p.r(33, 28, 5, 4, MO[0]);
    p.e(13, 18, 10, 9, MO); p.e(6, 23, 5, 4, MO); p.r(2, 25, 4, 3, MO[1]); p.dot(2, 25, INK);
    p.e(17, 9, 3, 3.5, MO); p.e(17, 9.5, 1.5, 2, '#e89a8c');
    p.e(28, 13, 4, 2, '#8fc65a'); p.e(35, 15, 3, 2, '#8fc65a');
    p.e(28, 10, 2, 2, '#ffd8f0'); p.dot(27, 9, '#f0c040');
    if (st === 'mira') { p.e(9, 16, 3, 3, '#fff'); p.e(16, 16, 3, 3, '#fff'); p.r(9, 16, 2, 2, INK); p.r(15, 16, 2, 2, INK); p.r(8, 12, 4, 1, INK); p.r(14, 12, 4, 1, INK); }
    else { p.r(8, 17, 4, 1, INK); p.r(14, 17, 4, 1, INK); p.dot(11, 25, INK); }
    if (st !== 'cola') { p.r(40, 19, 4, 6, '#ffe8c8'); p.l(39, 19, 44, 24, '#e05858'); p.l(44, 19, 39, 24, '#e05858'); }
  });
}
// Espadarrana: rana mosquetera azul con espárrago por florete
function rana(st) { // idle, hi, mid, lo, llora
  return mk('ra' + st, 54, 42, p => {
    const B = ['#24508c', '#3c88c4', '#80d0e8'];
    p.t([[31, 20], [44, 38], [28, 38]], '#b02c48');
    p.e(24, 29, 8, 8, B); p.e(22, 31, 5, 6, ['#a8c8b0', '#dcf0c8', '#fff']);
    p.l(29, 34, 34, 39, B[1], 3); p.r(31, 39, 8, 2, B[0]); p.l(20, 34, 18, 39, B[1], 3); p.r(13, 39, 8, 2, B[0]);
    p.e(23, 18, 10, 6.5, B); p.e(17, 13, 3.5, 3.5, B); p.e(27, 13, 3.5, 3.5, B);
    p.r(14, 21, 13, 1, INK);
    if (st === 'llora') { p.l(15, 12, 18, 13, INK); p.l(25, 13, 28, 12, INK); p.r(15, 15, 2, 7, '#c0f0ff'); p.r(28, 15, 2, 7, '#c0f0ff'); }
    else { p.e(17, 13, 2, 2, '#fff'); p.e(27, 13, 2, 2, '#fff'); p.r(16, 12, 1, 3, INK); p.r(26, 12, 1, 3, INK); p.l(18, 19, 14, 18, INK); p.l(18, 19, 22, 18, INK); }
    p.e(23, 9, 12, 2.6, ['#4c2040', '#7c3058', '#b04c78']); p.e(24, 6, 6, 4.5, ['#4c2040', '#7c3058', '#b04c78']); p.l(28, 5, 38, 2, '#fff0c8', 3); p.l(38, 2, 41, 5, '#fff0c8', 2);
    if (st !== 'llora') {
      const [ax, ay, bx, by] = { idle: [15, 29, 7, 13], hi: [15, 24, 1, 9], mid: [14, 27, 0, 26], lo: [15, 30, 2, 39] }[st];
      p.l(20, 28, ax, ay, B[1], 3); p.l(ax, ay, bx, by, '#6cb040', 2);
      p.e(bx + 1, by + 1, 2, 2.5, ['#5c4890', '#8c68b8', '#b8a0dc']); p.dot((ax + bx) / 2, (ay + by) / 2, '#c8f078');
    }
  });
}
// Tetero: crustáceo violeta que vive en una tetera de barro
function tetero(f, claw) {
  return mk('te' + f + claw, 46, 32, p => {
    const V = ['#58307c', '#8c50b0', '#c890dc'], K = ['#8c3c30', '#c86848', '#f0a878'];
    [12, 18, 24, 30].forEach((a, i) => p.l(a, 24, a - 2 + ((i + f) % 2) * 3, 30, V[1], 2));
    p.e(24, 17, 11, 9, K); p.r(18, 7, 12, 2, K[0]); p.e(24, 6, 2, 2, K[2]);
    p.l(33, 19, 41, 10, K[1], 3); p.r(39, 8, 5, 2, K[2]);
    p.e(24, 18, 4, 3, '#f0d8a4'); p.e(24, 18, 2, 1.5, '#4888a0');
    p.e(13, 22, 6, 5, V); p.l(10, 18, 9, 13, V[1], 2); p.l(15, 18, 15, 13, V[1], 2);
    p.e(9, 12, 2, 2, '#fff'); p.e(15.5, 12, 2, 2, '#fff'); p.dot(8, 12, INK); p.dot(14, 12, INK);
    if (claw) { p.e(5, 23, 4.5, 5, V); p.t([[0, 14], [6, 20], [0, 22]], V[2]); p.t([[10, 14], [5, 20], [9, 23]], V[1]); }
    else { p.r(5, 21, 5, 3, '#ffe8c8'); p.dot(6, 22, '#e05858'); p.dot(8, 22, '#e05858'); }
  });
}
function pinchon(f) {
  return mk('pi' + f, 28, 28, p => {
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + f * .12; p.l(14, 14, 14 + Math.cos(a) * 12, 14 + Math.sin(a) * 12, i % 2 ? '#ff80a0' : '#d03870', 2); }
    p.e(14, 14, 7.5, 7.5, ['#8c1c5c', '#d03870', '#ff88a8']);
    p.r(10, 11, 3, 1, INK); p.r(16, 11, 3, 1, INK); p.r(11, 12, 2, 3, '#fff'); p.r(16, 12, 2, 3, '#fff'); p.r(11, 13, 1, 2, INK); p.r(17, 13, 1, 2, INK); p.r(12, 18, 5, 1, INK);
  });
}
const pez = c => mk('pz' + c, 14, 9, p => { p.e(8, 4.5, 4.5, 2.8, c); p.t([[5, 4.5], [1, 1], [1, 8]], c); p.dot(10, 3, INK); });
const ostra = open => mk('os' + open, 18, 13, p => {
  p.e(9, 9, 7, 3, ['#605880', '#9888b0', '#d8c8e0']);
  if (open) { p.e(9, 4, 7, 3, ['#605880', '#9888b0', '#d8c8e0']); p.e(9, 7, 2.5, 2.5, ['#c8c0f0', '#fff', '#fff']); } else p.e(9, 7, 7, 3, ['#605880', '#9888b0', '#d8c8e0']);
});
// Modorro Mayor, jefe sindicalista
function mayor(st) { // habla, grita, cae
  return mk('my' + st, 104, 104, p => {
    p.e(82, 84, 17, 10, ['#b04c28', '#ee8038', '#ffba60']); [74, 82, 90].forEach(a => p.l(a, 76, a - 2, 92, '#fff0c8', 3));
    p.e(54, 72, 28, 27, MO); p.e(48, 79, 19, 19, CR);
    p.l(34, 54, 68, 96, '#c83048', 6); p.r(48, 71, 8, 8, '#f8d048');
    p.e(38, 98, 10, 5, MO); p.e(68, 98, 10, 5, MO);
    p.e(44, 36, 23, 20, MO); p.e(26, 45, 12, 9, MO); p.r(14, 48, 7, 6, MO[1]); p.r(14, 49, 2, 2, INK);
    p.e(61, 19, 6, 7, MO); p.e(61, 20, 3, 4, '#e89a8c');
    const an = st === 'cae';
    p.e(34, 31, 6, 6, '#fff'); p.e(50, 31, 6, 6, '#fff');
    if (an) { p.r(30, 31, 9, 2, INK); p.r(46, 31, 9, 2, INK); } else { p.r(32, 30, 4, 5, INK); p.r(48, 30, 4, 5, INK); p.l(27, 23, 38, 27, INK, 2); p.l(46, 27, 57, 23, INK, 2); }
    p.e(30, 53, st === 'grita' ? 6 : 4, st === 'grita' ? 5 : 1.5, '#6c2038');
    p.e(46, 15, 21, 6, ['#701c30', '#b83044', '#e86468']); p.e(52, 11, 15, 6, ['#701c30', '#b83044', '#e86468']); p.r(52, 3, 2, 4, '#b83044');
    p.l(38, 70, 22, 62, MO[1], 8);
    p.t([[26, 58], [26, 66], [3, 74], [3, 48]], '#f0f0e0'); p.r(2, 47, 3, 28, '#e05848'); p.r(24, 56, 5, 12, '#e05848');
  });
}

// ---------- Doña Brasa: cara de abuela, cuerpo de luchadora ----------
const BP = ['#a86c40', '#d9a066', '#f2c890'], BL = '#6e4030', BH = ['#70666e', '#9b8f92', '#c0b4b6'], BT = ['#4c1c34', '#8c2c40', '#c0484c'];
const musc = (p, x, y, rx, ry, pal = BP, li = BL) => { p.e(x, y, rx + 1, ry + 1, li); p.e(x, y, rx, ry, pal); };
// Cuerpo entero, 84x90. b: 0 o 1, respiración. feliz: ojos cerrados
function brasa(b = 0, feliz = false) {
  return mk('brasa' + b + feliz, 84, 90, p => {
    // pantalón, faja y zapatos
    p.t([[28, 60], [56, 60], [65, 86], [45, 86], [42, 70], [39, 86], [19, 86]], '#2a2438'); p.t([[31, 62], [35, 62], [28, 84], [24, 84]], '#463c5c'); p.t([[52, 62], [55, 62], [61, 84], [57, 84]], '#463c5c'); p.l(42, 62, 42, 72, '#181424');
    p.r(20, 86, 18, 3, '#5c3430'); p.r(46, 86, 18, 3, '#5c3430');
    p.x.translate(0, b);
    // melena al viento, detrás
    [[[36, 3], [22, 0], [31, 12]], [[32, 7], [16, 8], [31, 17]], [[31, 13], [17, 19], [32, 22]], [[32, 18], [23, 28], [38, 25]], [[47, 3], [59, 0], [53, 12]], [[52, 7], [67, 7], [53, 17]], [[53, 13], [66, 19], [51, 22]], [[52, 18], [60, 27], [47, 25]]].forEach(q => p.t(q, BH[1]));
    [[26, 3, 32, 7], [21, 9, 30, 12], [22, 18, 30, 17], [55, 3, 51, 7], [62, 8, 54, 12], [61, 18, 54, 17]].forEach(q => p.l(...q, BH[0]));
    // trapecios, espalda y brazos en jarra
    p.t([[36, 16], [48, 16], [66, 33], [18, 33]], BP[1]); p.l(35, 24, 25, 31, BP[0]); p.l(49, 24, 59, 31, BP[0]);
    for (const l of [-1, 1]) { const X = a => 42 + a * l; p.l(X(27), 60, X(17), 60, BP[1], 5); musc(p, X(29), 57, 5, 7); musc(p, X(32), 45, 6.5, 8); musc(p, X(27), 34, 9.5, 8.5); p.r(X(17) - 3, 57, 6, 6, BP[2]); p.l(X(30), 53, X(28), 60, BP[0]); }
    // camiseta sin mangas, tensa sobre los músculos
    p.t([[23, 31], [61, 31], [59, 43], [54, 58], [30, 58], [25, 43]], BT[1]); p.t([[23, 34], [29, 34], [33, 57], [30, 57], [25, 43]], BT[0]); p.t([[61, 34], [57, 40], [52, 57], [54, 57], [59, 43]], BT[0]);
    musc(p, 32.5, 38, 8.5, 5.5, BT, '#30122c'); musc(p, 51.5, 38, 8.5, 5.5, BT, '#30122c');
    for (let i = 0; i < 3; i++) for (const a of [37.5, 46.5]) musc(p, a, 47 + i * 5, 3.6, 2, BT, '#30122c');
    p.r(28, 27, 6, 7, BT[1]); p.r(50, 27, 6, 7, BT[1]);
    p.r(28, 57, 28, 6, '#f0f0e8'); p.r(28, 60, 20, 1, '#b8b4c4'); p.r(36, 58, 20, 1, '#d4d0dc');
    // cabeza
    p.r(36, 20, 12, 8, BP[0]); p.e(42, 12, 12, 11, BH[1]); p.r(30, 12, 4, 13, BH[1]); p.r(51, 12, 3, 9, BH[1]);
    p.t([[34, 9], [51, 9], [52, 19], [48, 25], [42, 26], [36, 23], [34, 18]], BP[1]); p.l(36, 23, 42, 25, BP[0]); p.l(33, 6, 38, 3, BH[0]); p.l(44, 3, 50, 6, BH[0]); p.r(43, 8, 2, 3, BH[1]); p.dot(42, 10, BH[1]);
    p.r(32, 14, 2, 4, BP[0]); p.r(32, 18, 2, 2, '#f8d840');
    p.l(36, 12, 38, 11, INK); p.l(38, 11, 41, 12, INK); p.l(45, 12, 47, 11, INK); p.l(47, 11, 50, 12, INK);
    if (feliz) { p.r(37, 15, 4, 1, INK); p.r(46, 15, 4, 1, INK); } else { p.r(37, 14, 4, 1, INK); p.r(46, 14, 4, 1, INK); p.r(37, 15, 4, 2, '#fff'); p.r(46, 15, 4, 2, '#fff'); p.r(39, 15, 2, 2, '#4c2c44'); p.r(47, 15, 2, 2, '#4c2c44'); }
    p.l(44, 16, 45, 18, BP[0]); p.dot(44, 19, BL); p.dot(35, 19, '#5fcde4'); p.r(40, 21, 7, 2, '#a83c84'); p.r(41, 23, 4, 1, '#8c1430'); p.dot(42, 22, '#f8d840');
  });
}
// Retrato de diálogo, 76x86
function brasaCara(p, mouth) {
  p.x.setTransform(1, 0, 0, 1, 0, 0);
  // melena al viento
  p.t([[12, 24], [17, 12], [27, 5], [40, 3], [53, 7], [63, 15], [66, 28], [63, 44], [60, 60], [14, 62], [10, 44]], BH[1]);
  [[[16, 14], [4, 6], [11, 24]], [[12, 24], [0, 22], [11, 36]], [[11, 36], [1, 42], [12, 50]], [[13, 46], [2, 58], [20, 62]], [[24, 8], [18, 0], [36, 5]], [[56, 9], [68, 2], [63, 18]], [[64, 18], [75, 17], [65, 32]], [[64, 32], [74, 38], [62, 46]], [[62, 44], [72, 56], [56, 60]]].forEach(q => p.t(q, BH[1]));
  [[20, 13, 29, 8], [15, 24, 20, 14], [13, 38, 14, 28], [47, 8, 56, 13], [61, 22, 63, 34], [34, 6, 41, 6], [5, 9, 11, 14], [3, 25, 9, 29], [5, 54, 12, 50], [66, 6, 61, 11], [71, 19, 66, 24], [69, 53, 63, 48]].forEach(q => p.l(...q, BH[0])); p.l(24, 11, 33, 8, BH[2]); p.l(48, 11, 55, 15, BH[2]);
  // cuello, trapecios, hombros y pecho
  p.t([[25, 50], [55, 50], [74, 72], [74, 86], [2, 86], [2, 72]], BP[1]); p.r(27, 56, 26, 8, BP[0]); p.l(31, 58, 35, 73, BP[0], 2); p.l(49, 58, 44, 73, BP[0], 2); p.l(22, 62, 10, 71, BP[2]); p.l(57, 62, 67, 71, BP[2]);
  musc(p, 8, 82, 12, 12); musc(p, 68, 82, 12, 12); p.t([[20, 73], [27, 70], [32, 77], [46, 77], [50, 70], [57, 73], [59, 86], [18, 86]], BT[1]); p.l(38, 79, 38, 86, BT[0], 2); p.l(24, 76, 34, 79, BT[2]); p.l(43, 79, 53, 76, BT[2]); p.l(4, 78, 10, 84, '#b84c40');
  // cara
  p.t([[20, 21], [30, 17], [58, 19], [60, 36], [59, 50], [53, 59], [44, 63], [35, 61], [25, 55], [20, 46]], BP[1]); p.l(21, 48, 26, 55, BP[0], 2); p.l(27, 56, 36, 61, BP[0], 2); p.l(37, 61, 45, 62, BP[0]); p.l(30, 20, 55, 21, BP[2]);
  // oreja y aro
  p.e(17, 36, 4, 6, BP); p.l(17, 33, 18, 38, BL); p.e(17, 44, 3.5, 3.5, '#f8d840'); p.e(18, 44, 1.6, 1.6, BP[0]); p.dot(15, 42, '#fff8b0');
  // rulito de la frente
  p.r(40, 15, 9, 6, BH[1]); p.r(45, 20, 4, 5, BH[1]); p.r(40, 25, 8, 2, BH[1]); p.r(39, 22, 2, 4, BH[1]); p.r(41, 22, 2, 1, BH[1]); p.l(47, 17, 47, 24, BH[0]); p.r(41, 26, 6, 1, BH[0]);
  // cejas finas y arqueadas, ojos con pestañas
  p.l(24, 31, 28, 27, INK); p.l(28, 27, 32, 27, INK); p.l(32, 27, 37, 31, INK); p.l(46, 31, 49, 27, INK); p.l(49, 27, 53, 27, INK); p.l(53, 27, 57, 31, INK);
  for (const a of [31, 52]) { p.e(a, 37, 6, 3.6, BP[0]); p.e(a, 37.5, 5, 2.8, '#fff'); p.e(a + .5, 37.5, 2.4, 2.6, '#5c3850'); p.r(a, 37, 2, 2, INK); p.dot(a - 1, 36, '#fff'); p.r(a - 4, 34, 9, 1, INK); [-5, -3, -1, 1, 3, 5].forEach(k => p.r(a + k, 32 + (Math.abs(k) > 4 ? 1 : 0), 1, 2, INK)); [-3, 0, 3].forEach(k => p.dot(a + k, 41, INK)); }
  // nariz, lunar celeste, arrugas, labios y diente de oro
  p.l(42, 37, 43, 41, BP[0]); p.l(43, 41, 46, 45, BP[0], 2); p.l(40, 47, 46, 47, BP[0]); p.r(40, 46, 2, 2, BL); p.e(25, 43, 1.5, 1.5, '#5fcde4'); p.dot(24, 42, '#fff');
  p.l(27, 49, 29, 51, BH[0]); p.l(29, 51, 28, 54, BH[0]); p.l(54, 49, 56, 52, BH[0]); p.l(35, 49, 37, 48, BH[0]); p.l(49, 48, 51, 49, BH[0]);
  const y = mouth ? 1 : 0; p.t([[34, 53], [40, 49], [43, 50], [46, 49], [51, 52], [48, 56 + y * 2], [40, 57 + y * 2]], '#8c1430'); p.t([[36, 53], [40, 50], [43, 51], [46, 50], [50, 52], [47, 55 + y * 2], [40, 56 + y * 2]], '#b04890');
  if (mouth) { p.r(38, 53, 10, 3, '#4c1028'); p.r(39, 53, 8, 1, '#fff'); p.r(40, 53, 2, 2, '#f8d840'); } else { p.l(36, 53, 49, 53, '#7c1838'); p.r(39, 53, 2, 2, '#f8d840'); } p.r(44, 51, 3, 1, '#e090c8'); p.l(46, 59, 45, 61, BL);
}

// ---------- Retratos 76x76 ----------
function face(who, mouth = 0) {
  return mk('fa' + who + mouth + (who === 'bruk' ? JSON.stringify(BRUK) : ''), 76, 86, p => {
    p.x.translate(0, 10);
    const m = (x, y, w = 5) => mouth ? p.e(x, y, w, 4, '#7c2038') : p.r(x - w, y, w * 2, 2, '#7c2038');
    const head = (s, hair) => { p.e(38, 74, 28, 18, '#000'); p.e(38, 34, 26, 26, hair); p.r(32, 54, 12, 12, s[0]); p.e(39, 39, 21, 22, s); };
    const eyes = (y = 38, c = INK) => { [31, 48].forEach(a => { p.e(a, y, 4.5, 5.5, '#fff'); p.e(a + 1, y + 1, 2.5, 3.5, c); p.dot(a, y - 1, '#fff'); }); };
    if (who === 'bruk') {
      const s = SK[BRUK.skin], pe = BRUK.hair, gr = BRUK.cara === 4 ? 4 : 2;
      if (BRUK.long) p.r(12, 34, 52, 32, pe); if (BRUK.rulos) [[14, 24], [11, 38], [16, 50], [62, 24], [65, 38], [60, 50], [26, 12], [40, 8], [54, 13]].forEach(([a, b]) => p.e(a, b, 9, 9, pe));
      head(s, pe); p.e(38, 76, 28, 16, BRUK.top); p.r(27, 65, 22, 12, '#f0f0e0');
      if (BRUK.cara === 2) { p.e(40, 54, 15, 8, pe); p.e(40, 48, 12, 5, s); }
      eyes(38, BRUK.ojos || INK); p.l(26, 30, 35, 31, pe, gr); p.l(44, 31, 53, 30, pe, gr); m(40, 53);
      if (BRUK.gen === 'f') { p.l(25, 34, 22, 31, INK, 2); p.l(53, 34, 57, 31, INK, 2); }
      if (BRUK.cara === 1) [[24, 45], [28, 47], [31, 45], [47, 45], [51, 47], [54, 45]].forEach(([a, b]) => p.r(a, b, 1, 1, s[0]));
      if (BRUK.gl) { [24, 41].forEach(a => { p.r(a, 31, 14, 1, INK); p.r(a, 45, 14, 1, INK); p.r(a, 31, 1, 14, INK); p.r(a + 13, 31, 1, 14, INK); }); p.r(38, 37, 3, 1, INK); }
      if (BRUK.cara === 5) p.l(52, 28, 55, 49, '#c05050', 2); p.e(26, 48, 3, 2, '#f08070'); p.e(53, 48, 3, 2, '#f08070'); p.r(39, 44, 3, 2, s[0]);
      if (!BRUK.rapado) { p.r(18, 22, 9, 10, pe); if (BRUK.hat !== 'paja') p.t([[16, 16], [58, 16], [57, 26], [42, 22], [20, 32]], pe); }
      const PJ = ['#b07a30', '#e0b050', '#ffe08a'];
      if (BRUK.hat === 'paja') { p.e(38, 20, 34, 6, PJ); p.e(38, 11, 19, 11, PJ); p.r(20, 15, 37, 4, '#2c5a90'); }
      if (BRUK.hat === 'gorra') { p.e(38, 17, 25, 13, BRUK.hc); p.r(38, 21, 36, 5, BRUK.hc[0]); }
      if (BRUK.hat === 'mono') p.e(34, 7, 9, 8, pe);
    } else if (who === 'brasa') {
      brasaCara(p, mouth);
    } else if (who === 'lia') {
      const s = SK.c; p.r(12, 34, 52, 30, '#2c6878'); head(s, '#2c6878'); p.e(38, 78, 28, 16, ['#305038', '#50805c', '#80b088']); p.r(46, 66, 10, 7, '#f8d048');
      eyes(39, '#2c5868'); p.r(24, 32, 14, 1, INK); p.r(41, 32, 14, 1, INK); [24, 41].forEach(a => { p.r(a, 32, 1, 13, INK); p.r(a + 13, 32, 1, 13, INK); p.r(a, 45, 14, 1, INK); }); p.r(38, 37, 3, 1, INK);
      m(40, 53, 4); p.t([[16, 14], [60, 14], [56, 28], [40, 22], [20, 34]], '#2c6878'); p.e(26, 49, 3, 2, '#f8a098'); p.e(53, 49, 3, 2, '#f8a098');
    } else if (who === 'garza') { // el cobrador: una garza de traje
      p.e(38, 78, 28, 18, ['#20243c', '#3a4064', '#58608c']); p.t([[30, 62], [46, 62], [38, 76]], '#f0f0e0'); p.r(36, 64, 4, 12, '#c83048');
      p.r(32, 38, 13, 26, '#d8e0ec'); p.e(38, 28, 17, 16, ['#94a4c0', '#d8e0ec', '#fff']);
      p.l(50, 18, 70, 8, '#30406c', 4); p.l(48, 23, 68, 18, '#30406c', 3);
      p.t([[27, 26], [27, 39], [0, 40]], '#f0a030'); if (mouth) p.t([[28, 38], [28, 45], [8, 46]], '#c87820'); p.l(4, 39, 27, 34, '#a86818');
      p.e(34, 25, 5, 5, '#f8d048'); p.r(32, 24, 3, 3, INK); p.l(27, 18, 40, 22, '#30406c', 3); p.e(34, 25, 7, 7, 'rgba(255,255,255,.25)');
      p.r(24, 11, 28, 3, '#20243c'); p.r(29, 1, 18, 11, '#20243c'); p.r(29, 9, 18, 2, '#c83048');
    } else if (who === 'petra') {
      const s = SK.b; head(s, '#302838'); p.e(38, 78, 28, 16, ['#584838', '#907858', '#c0a880']);
      eyes(39); p.l(25, 31, 35, 34, '#302838', 3); p.l(44, 34, 55, 31, '#302838', 3); m(40, 54, 6);
      p.e(38, 17, 26, 14, ['#a86c18', '#e8b030', '#ffe070']); p.r(10, 21, 57, 4, '#a86c18'); p.e(40, 13, 7, 7, ['#c8c8d8', '#fff6c0', '#fff']);
    } else if (who === 'mayor') p.x.drawImage(mayor(mouth ? 'grita' : 'habla'), -2, 0);
    else if (who === 'reina') p.x.drawImage(reina(mouth ? 'canta' : 'duerme'), 0, 4, 84, 84, 0, 0, 76, 76);
    else if (who === 'modorro') { p.x.drawImage(modorro('mira'), 0, 0, 30, 34, 4, 2, 66, 74); }
  });
}

// ---------- Platos (se usan chicos y a pantalla completa) ----------
function plato(k, big) {
  const c = mk('pl' + k, 110, 84, p => {
    const bowl = (pal, rim) => { p.t([[14, 40], [96, 40], [80, 72], [30, 72]], pal[1]); p.t([[14, 40], [32, 40], [42, 72], [30, 72]], pal[2]); p.t([[82, 40], [96, 40], [80, 72], [68, 72]], pal[0]); p.r(36, 72, 38, 5, pal[0]); p.e(55, 40, 43, 13, rim); };
    if (k === 'sopa') {
      bowl(['#26346c', '#3c589c', '#6c90cc'], '#f0e8d8'); for (let a = 20; a < 90; a += 14) p.t([[a, 56], [a + 6, 51], [a + 12, 56], [a + 6, 61]], '#f0e8d8');
      p.e(55, 40, 38, 10, ['#b05c20', '#d88030', '#f0a848']);
      p.e(44, 37, 13, 8, ['#b04c28', '#ee8038', '#ffba60']); [38, 44, 50].forEach(a => p.l(a, 31, a - 1, 43, '#fff0c8', 2));
      p.e(70, 40, 8, 5, '#fff'); p.e(71, 40, 4, 3, '#f8c030'); [[27, 42], [59, 45], [62, 34], [82, 43], [32, 35]].forEach(([a, b]) => p.r(a, b, 4, 2, '#6cc050'));
    } else if (k === 'brocheta') {
      p.e(55, 62, 48, 12, ['#8c3830', '#c85848', '#f09070']); p.e(55, 60, 40, 8, '#4c2030');
      [0, 1, 2].forEach(i => { const y = 30 + i * 13, o = i * 3; p.l(8 + o, y + 10, 100 + o / 2, y - 6, '#d8b070', 2);
        for (let j = 0; j < 4; j++) { const a = 26 + j * 19 + o, b = y + 6.5 - j * 2.8; if (j % 2) p.e(a, b, 8, 5.5, ['#90481c', '#c87830', '#f0b060']); else { p.e(a, b, 9, 4.5, ['#3c7c34', '#6cb040', '#b8e070']); p.r(a - 3, b - 3, 1, 6, '#305828'); p.r(a + 3, b - 3, 1, 6, '#305828'); } } });
    } else if (k === 'pinzas') {
      p.e(55, 56, 49, 19, ['#a8b8c0', '#e4ecec', '#fff']); p.e(55, 54, 39, 13, ['#b8c4c8', '#d0dcdc', '#e4ecec']);
      [[34, 44, 1], [74, 46, -1], [55, 34, 1]].forEach(([a, b, s]) => { p.e(a, b, 13, 11, ['#a83040', '#e85c50', '#ffa080']); p.t([[a - 6 * s, b - 8], [a + 15 * s, b - 24], [a + 9 * s, b - 4]], '#ffa080'); p.t([[a + 4 * s, b - 5], [a + 22 * s, b - 12], [a + 12 * s, b + 5]], '#e85c50'); });
      [[24, 58], [50, 60], [64, 58], [88, 56], [42, 56]].forEach(([a, b]) => { p.r(a, b, 5, 3, '#fff0b0'); p.r(a + 6, b - 2, 3, 2, '#58a848'); });
    } else if (k === 'risotto') {
      p.e(55, 56, 48, 17, ['#38606c', '#5c98a0', '#a0d4cc']); p.e(55, 51, 36, 13, ['#c8a050', '#f0d080', '#fff0b8']); p.e(55, 45, 24, 9, ['#c8a050', '#f0d080', '#fff0b8']);
      [[40, 38, 9], [60, 33, 12], [76, 46, 7]].forEach(([a, b, z]) => { p.r(a - 2, b, 5, z, '#fff0d8'); p.e(a, b, z, z * .6, ['#2c5c9c', '#48a0d0', '#a8f0f0']); p.r(a - 3, b - 2, 2, 2, '#fff'); });
      [[30, 52], [48, 56], [68, 57], [84, 52], [50, 46]].forEach(([a, b]) => p.r(a, b, 3, 2, '#58a848'));
    } else if (k === 'arroz') {
      p.e(55, 38, 32, 24, ['#d8c8b8', '#fff4e4', '#fff']); bowl(['#702830', '#a84040', '#d87058'], '#a84040'); p.e(55, 36, 34, 14, ['#d8c8b8', '#fff4e4', '#fff']); p.e(55, 26, 22, 12, ['#d8c8b8', '#fff4e4', '#fff']); p.e(55, 21, 6, 5, ['#a02040', '#d84058', '#ff8890']);
    } else { // cerveza de baya
      p.r(74, 28, 14, 28, '#c8e0f0'); p.r(74, 34, 8, 16, INK); p.r(30, 14, 46, 60, '#c8e0f0'); p.r(33, 24, 40, 47, '#c84878'); p.r(36, 24, 5, 47, '#f088a0'); p.e(53, 17, 25, 8, ['#e8d0e0', '#fff', '#fff']);
    }
  });
  if (big) return c;
  const k2 = 'ps' + k; if (cache[k2]) return cache[k2];
  return mk(k2, 22, 18, p => { p.x.imageSmoothingEnabled = true; p.x.imageSmoothingQuality = 'high'; p.x.drawImage(c, 1, 1, 20, 16); const d = p.x.getImageData(0, 0, 22, 18); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; p.x.putImageData(d, 0, 0); });
}
const ingr = k => mk('in' + k, 16, 14, p => {
  if (k === 'sopa') { p.e(9, 7, 6, 4, ['#b04c28', '#ee8038', '#ffba60']); p.r(6, 4, 2, 7, '#fff0c8'); p.r(10, 4, 2, 7, '#fff0c8'); }
  if (k === 'brocheta') { p.l(3, 11, 11, 4, '#6cb040', 3); p.e(12, 3, 2.5, 2.5, '#8c68b8'); }
  if (k === 'risotto') { p.r(7, 6, 3, 6, '#fff0d8'); p.e(8, 5, 6, 4, ['#2c5c9c', '#48a0d0', '#a8f0f0']); p.r(5, 4, 2, 1, '#fff'); }
  if (k === 'llave') { p.e(5, 7, 4, 4, ['#a87820', '#f0c040', '#fff0a0']); p.e(5, 7, 1.5, 1.5, '#48a050'); p.r(8, 6, 7, 2, '#f0c040'); p.r(11, 8, 2, 3, '#f0c040'); p.r(14, 8, 1, 2, '#f0c040'); }
  if (k === 'palo') { p.l(2, 11, 13, 3, '#a8703c', 3); p.l(8, 7, 7, 3, '#a8703c', 2); p.dot(6, 2, '#6cc050'); }
  if (k === 'pinzas') { p.e(6, 9, 4, 4, ['#58307c', '#8c50b0', '#c890dc']); p.l(6, 6, 9, 2, '#c890dc', 2); p.l(9, 8, 13, 5, '#8c50b0', 2); }
});

// ---------- Audio: todo sintetizado, melodías propias ----------
const AU = { c: null, on: true, mode: null, step: 0, next: 0, fast: 1 };
function silencio() { AU.mudo = !AU.mudo; if (AU.s) AU.s.gain.value = AU.mudo ? 0 : 1; if (Red.aud) Red.aud.muted = AU.mudo; } // cada uno apaga solo su parlante
function auInit() { if (AU.c) { if (AU.c.state === 'suspended') AU.c.resume(); return; } try { AU.c = new (window.AudioContext || window.webkitAudioContext)(); AU.m = AU.c.createGain(); AU.m.gain.value = .22; AU.s = AU.c.createGain(); AU.s.gain.value = AU.mudo ? 0 : 1; AU.m.connect(AU.s); AU.s.connect(AU.c.destination); } catch (e) { AU.on = false; } }
function tone(f, at, d, type = 'square', v = .3, to = 0) {
  if (!AU.c || !AU.on) return; const o = AU.c.createOscillator(), a = AU.c.createGain(), t = AU.c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(AU.m); o.start(t); o.stop(t + d + .02);
}
function noise(at, d, v = .2, hp = 3000) {
  if (!AU.c || !AU.on) return; const n = AU.c.sampleRate * d | 0, b = AU.c.createBuffer(1, n, AU.c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AU.c.createBufferSource(), f = AU.c.createBiquadFilter(), a = AU.c.createGain(); f.type = 'highpass'; f.frequency.value = hp; a.gain.value = v; s.buffer = b; s.connect(f); f.connect(a); a.connect(AU.m); s.start(AU.c.currentTime + at);
}
const sfx = {
  ok() { tone(660, 0, .09); tone(990, .07, .14); }, bien() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .06, .16, 'square', .22)); },
  mal() { tone(220, 0, .2, 'sawtooth', .25, 90); }, pop() { tone(300, 0, .12, 'sine', .7, 1200); noise(.02, .08, .2); }, mov() { tone(520, 0, .04, 'square', .12); },
  salto() { tone(240, 0, .14, 'square', .16, 520); }, plaf() { noise(0, .25, .3, 700); }, moneda() { tone(988, 0, .07, 'square', .2); tone(1319, .07, .22, 'square', .2); },
  tch() { noise(0, .06, .3, 2500); tone(1500, 0, .05, 'triangle', .3); }, voz(p) { tone(p + rnd(-20, 30), 0, .045, 'square', .08); }, golpe() { noise(0, .2, .45, 300); tone(140, 0, .2, 'square', .3, 50); }
};
const mid = n => 440 * Math.pow(2, (n - 69) / 12);
const DIA = [72, 0, 76, 79, 0, 76, 74, 0, 69, 0, 72, 74, 0, 67, 0, 0, 65, 0, 69, 72, 0, 74, 72, 0, 71, 0, 67, 74, 0, 71, 0, 0];
const NOC = [[50, [65, 69, 72, 76]], [43, [65, 69, 71, 76]], [48, [64, 67, 71, 74]], [45, [64, 67, 70, 73]]];
const NML = [77, 0, 0, 76, 0, 0, 72, 0, 0, 0, 74, 0, 71, 0, 0, 0, 74, 0, 0, 71, 0, 67, 0, 0, 69, 0, 0, 73, 0, 0, 0, 0];
function musica() {
  if (!AU.c || !AU.on || !AU.mode) return; const now = AU.c.currentTime; if (AU.next < now - .5) AU.next = now + .05;
  while (AU.next < now + .15) {
    const t = Math.max(0, AU.next - now), s = AU.step++;
    if (AU.mode === 'dia') { const n = DIA[s % 32]; if (n) { tone(mid(n), t, .3, 'sine', .3); tone(mid(n) * 4, t, .06, 'sine', .08); } if (s % 4 === 0) tone(mid([48, 45, 41, 43][(s >> 3) % 4]), t, .28, 'triangle', .35); if (s % 4 === 2) noise(t, .03, .05, 7000); AU.next += .165 / AU.fast; }
    else if (AU.mode === 'noche') { const [b, ch] = NOC[(s >> 4) % 4], q = s % 16; if (q === 0 || q === 6 || q === 8 || q === 14) tone(mid(b + (q === 6 || q === 14 ? 7 : 0) - 12), t, .3, 'triangle', .45); if ([0, 3, 6, 10, 13].includes(q)) ch.forEach(n => tone(mid(n), t, .16, 'triangle', .09)); if (s % 2 === 0) noise(t, .025, .045, 8000); const n = (s >> 6) % 2 ? NML[(s >> 1) % 32] : 0; if (n && s % 2 === 0) tone(mid(n), t, .4, 'sine', .16); AU.next += .125; }
    else { const q = s % 16, b = [40, 40, 43, 38][(s >> 4) % 4]; if (q % 2 === 0) tone(mid(b + (q % 4 ? 12 : 0)), t, .12, 'square', .16); if (q % 4 === 0) tone(110, t, .1, 'sine', .5, 45); if (q % 8 === 4) noise(t, .1, .14, 1800); const n = [64, 0, 67, 0, 71, 69, 0, 67, 64, 0, 62, 64, 0, 0, 59, 0][q]; if (n) tone(mid(n), t, .13, 'square', .09); AU.next += .118; }
  }
}
