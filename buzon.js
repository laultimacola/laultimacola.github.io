// Buzón de feedback: un cuadro de texto que manda el mensaje a un formulario de Google.
// El archivo no se llama «feedback» a propósito: los bloqueadores de anuncios frenan ese nombre.
// Se abre con F o con el botón, en la portada, en el menú de modos y en la pausa.
const BUZON = { url: 'https://docs.google.com/forms/d/e/1FAIpQLSdHrPPJLvju75oR-ON5jh-Bc2MGPDIetjM6XWUEjNsT0nB-vQ/formResponse', campo: 'entry.896668927' }; // dirección «formResponse» del formulario y nombre de su pregunta
FB = { // reemplaza al buzón vacío de raton.js
  abierta: false, enviando: false,
  puede: () => !FB.abierta && !fadeCb && !Red.inv && (pausa || Esc === Titulo || Esc === Modo),
  boton(x, y) { if (VISTA || Red.inv) return; panel(x, y, 78, 18, '#4a3468'); T('F  Feedback', x + 39, y + 5, '#ffe070', .5); zona(x, y, 78, 18, 'domar'); },
  abrir() { this.abierta = true; soltar(); fbTxt.textContent = 'No pongas datos personales.'; fbCaja.hidden = false; fbMsg.focus(); },
  cerrar() { this.abierta = false; fbCaja.hidden = true; soltar(); limpiar(); cv.focus(); },
  async enviar() {
    const m = fbMsg.value.trim(); if (this.enviando) return; if (m.length < 3) { fbTxt.textContent = 'Escribe algo antes de enviar.'; return; }
    if (!BUZON.url) { fbTxt.textContent = 'El buzón todavía no está conectado.'; return; }
    this.enviando = true; fbTxt.textContent = 'Enviando…';
    try { // Google no deja leer la respuesta desde otra página: solo se sabe si hubo conexión
      await fetch(BUZON.url, { method: 'POST', mode: 'no-cors', credentials: 'omit', body: new URLSearchParams({ [BUZON.campo]: m + '\n[' + VERSION + ']' }) });
      fbMsg.value = ''; this.cerrar(); avisar('¡Gracias por tu mensaje!');
    } catch (e) { fbTxt.textContent = 'No se pudo enviar. Revisa tu conexión o prueba en laultimacola.github.io'; }
    this.enviando = false;
  }
};
const fbCaja = document.createElement('form'); fbCaja.className = 'caja'; fbCaja.hidden = true;
fbCaja.innerHTML = '<label for="fb">¿Qué te pareció el juego?</label><textarea id="fb" rows="5" maxlength="1000" placeholder="Errores, ideas, lo que te gustó…"></textarea><p role="status"></p><div><button type="submit">Enviar</button><button type="button">Volver</button></div>';
document.body.append(fbCaja); const [fbMsg, fbTxt] = [fbCaja.querySelector('textarea'), fbCaja.querySelector('p')];
fbCaja.addEventListener('submit', e => { e.preventDefault(); FB.enviar(); });
fbCaja.querySelector('button[type=button]').addEventListener('click', () => FB.cerrar());
fbCaja.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); FB.cerrar(); } });
