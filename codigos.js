// Códigos que se escriben con los números del teclado en cualquier momento.
let baile = 0, tecleado = '';
const CODIGOS = {
  '67'() { baile = 4; for (let i = 0; i < 8; i++) tone(i % 2 ? 392 : 330, i * .45, .2, 'square', .16); },
  '2468'() { if (Esc !== Rio || Rio.fin) { avisar('Ese código funciona de día, en el río.'); return; } G.llave = true; sfx.bien(); avisar('Llave de prueba: ve a la izquierda de la casa.', 5); } // PRUEBA: borrar esta línea para quitar la llave gratis
};
addEventListener('keydown', e => {
  if (!/^\d$/.test(e.key) || e.repeat || e.ctrlKey || e.metaKey || escribe(e)) return; auInit(); tecleado = (tecleado + e.key).slice(-8);
  for (const c in CODIGOS) if (tecleado.endsWith(c)) { tecleado = ''; if (Red.inv) Red.env({ cod: c }); else CODIGOS[c](); return; }
});
// Doña Brasa sube y baja las palmas, una y otra
function baileDraw() {
  const a = Math.sin(clock * 7) * 13, sale = Math.min(1, (4 - baile) * 5, baile * 5), oy = Math.round((1 - sale) * 130); g.save(); g.translate(0, oy);
  panel(102, 62, 180, 128, '#7c2c48', '#ffd070'); g.save(); g.beginPath(); g.rect(104, 64, 176, 124); g.clip();
  for (let i = 0; i < 9; i++) R(104 + i * 22, 64, 11, 124, 'rgba(255,255,255,.05)');
  g.drawImage(face('brasa', clock * 7 % 6.283 < 3.14 ? 1 : 0), 154, 102 + Math.round(Math.abs(a) / 6));
  const mano = mk('palma', 34, 22, p => { p.r(3, 10, 25, 9, BP[1]); p.r(3, 10, 25, 2, BP[2]); [4, 10, 16].forEach(x => p.r(x, 6, 5, 5, BP[2])); p.r(23, 4, 5, 8, BP[1]); });
  const bola = r => mk('bola' + r, r * 2 + 4, r * 2 + 4, p => p.e(r + 2, r + 2, r, r, BP), BL);
  for (const l of [-1, 1]) { const x = 192 + l * 62, y = 144 + a * l; [[.95, 9], [.72, 11], [.4, 14], [0, 13]].forEach(([t, r]) => D(bola(r), 192 + l * (32 + 30 * t), 178 + (y + 6 - 178) * t + r + 2)); D(mano, x, y + 9, l < 0); T(l < 0 ? '6' : '7', x, y - 36, l < 0 ? '#ffe070' : '#80f0e0', .5, INK, 3); }
  g.restore(); T('¡Seis, siete!', W / 2, 70, '#fff', .5, INK, 2); g.restore();
}
