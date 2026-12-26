// Multijugador online con código de invitación.
// Quien crea la sala corre el juego. El invitado manda sus teclas y recibe imagen y sonido de su propia vista.
// Los dos navegadores se conectan directo (WebRTC). El servidor público de PeerJS solo los presenta.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', LARGO = 5, SALA = 'laultimacola-';
const azar = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => LETRAS[v % LETRAS.length]).join('');
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
const TECLAS = new Set(['up', 'down', 'left', 'right', 'jump', 'act', 'run', 'dash', 'bolsa', 'domar', 'pausa']);
const Red = {
  rol: null, ok: false, codigo: '', est: '', lag: .15, look: null, id: '', ws: null, pc: null, ch: null, otro: '', cayo: false, visto: 0, n: 0,

  // ---- Presentación: encontrar al otro por su código
  abrir(id) {
    this.id = id; const n = this.n; let ws; try { ws = this.ws = new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4&id=' + id + '&token=' + azar(10)); } catch (e) { this.est = 'red'; return; }
    ws.onmessage = e => { if (n === this.n && ws === this.ws) try { this.llega(JSON.parse(e.data)); } catch (x) { } };
    ws.onclose = () => { if (n !== this.n || ws !== this.ws) return; this.ws = null; if (this.ok) return void (this.rol === 'host' && setTimeout(() => n === this.n && !this.ws && this.abrir(id), 4000)); if (this.est !== 'noexiste') this.est = 'red'; if (this.rol === 'host') setTimeout(() => n === this.n && !this.ws && this.abrir(id), 4000); };
  },
  manda(type, payload) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ type, dst: this.otro, payload })); },
  crear() { this.cerrar(); this.rol = 'host'; this.est = 'abriendo'; this.codigo = azar(LARGO); this.abrir(SALA + this.codigo); },
  unirse(c) {
    this.cerrar(); this.rol = 'inv'; this.est = 'buscando'; this.codigo = c; this.otro = SALA + c; this.abrir(SALA + 'i-' + azar(12)); const n = this.n;
    setTimeout(() => { if (n === this.n && !this.ok && this.est === 'buscando') this.est = 'lento'; }, 25000);
  },
  llega(m) {
    if (m.type === 'OPEN') { if (this.rol === 'host') this.est = 'espera'; else this.ofrecer(); }
    else if (m.type === 'ID-TAKEN') { if (this.rol === 'host' && !this.ok) this.crear(); }
    else if (m.type === 'EXPIRE' || m.type === 'LEAVE') { if (this.rol === 'inv' && !this.ok) this.est = 'noexiste'; }
    else if (m.type === 'OFFER' && this.rol === 'host') { if (!this.ok) this.responder(m).catch(() => { }); }
    else if (m.src !== this.otro || !this.pc) return;
    else if (m.type === 'ANSWER') this.pc.setRemoteDescription(m.payload.sdp).then(() => this.cola()).catch(() => this.est = 'red');
    else if (m.type === 'CANDIDATE') { this.ice.push(m.payload.candidate); this.cola(); }
  },
  cola() { if (this.pc && this.pc.remoteDescription) for (const c of this.ice.splice(0)) this.pc.addIceCandidate(c).catch(() => { }); },
  nuevo() {
    if (this.pc) { this.pc.onconnectionstatechange = null; this.pc.close(); } const pc = this.pc = new RTCPeerConnection({ iceServers: ICE }); this.ice = [];
    pc.onicecandidate = e => { if (e.candidate) this.manda('CANDIDATE', { candidate: e.candidate.toJSON(), type: 'media', connectionId: 'lc' }); };
    pc.onconnectionstatechange = () => { if (pc === this.pc && ['failed', 'closed'].includes(pc.connectionState)) this.corta(); }; return pc;
  },
  async ofrecer() { // invitado
    const pc = this.nuevo(); this.medios = new MediaStream(); pc.addTransceiver('video', { direction: 'recvonly' }); pc.addTransceiver('audio', { direction: 'recvonly' }); this.canal(pc.createDataChannel('teclas'));
    pc.ontrack = e => { this.medios.addTrack(e.track); try { e.receiver.playoutDelayHint = 0; e.receiver.jitterBufferTarget = 0; } catch (x) { } const el = e.track.kind === 'video' ? this.video() : this.audio(); el.srcObject = new MediaStream([e.track]); el.play().catch(() => { }); };
    await pc.setLocalDescription(await pc.createOffer()); this.manda('OFFER', { sdp: { type: 'offer', sdp: pc.localDescription.sdp }, type: 'media', connectionId: 'lc' });
  },
  async responder(m) { // anfitrión
    this.otro = m.src; const pc = this.nuevo(); pc.ondatachannel = e => this.canal(e.channel); await pc.setRemoteDescription(m.payload.sdp); this.lienzos(); auInit();
    const v = this.cv3.captureStream(60).getVideoTracks()[0]; v.contentHint = 'detail'; const env = pc.addTrack(v);
    if (AU.c) { if (!AU.st) { AU.st = AU.c.createMediaStreamDestination(); AU.m.connect(AU.st); } pc.addTrack(AU.st.stream.getAudioTracks()[0]); }
    await pc.setLocalDescription(await pc.createAnswer()); this.manda('ANSWER', { sdp: { type: 'answer', sdp: pc.localDescription.sdp }, type: 'media', connectionId: 'lc' }); this.cola();
    try { const q = env.getParameters(); q.degradationPreference = 'maintain-resolution'; if (q.encodings && q.encodings[0]) { q.encodings[0].maxBitrate = 5e6; q.encodings[0].maxFramerate = 60; } await env.setParameters(q); } catch (e) { }
  },
  video() { if (!this.vid) { this.vid = document.createElement('video'); this.vid.muted = true; this.vid.playsInline = true; } return this.vid; },
  audio() { if (!this.aud) { this.aud = document.createElement('audio'); this.aud.muted = !!AU.mudo; } return this.aud; },
  lienzos() { if (this.cv3) return; const c = (w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const x = q.getContext('2d'); x.imageSmoothingEnabled = false; return [q, x]; };[this.cv2, this.g2] = c(W, H);[this.cv3, this.g3] = c(W * 2, H * 2); },

  // ---- Ya conectados
  canal(ch) {
    this.ch = ch; ch.onopen = () => { this.visto = performance.now(); if (this.rol === 'inv') this.env({ hola: 1, look: miLook() }); }; ch.onclose = () => { if (ch === this.ch) this.corta(); };
    ch.onmessage = e => { if (ch !== this.ch) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || typeof m !== 'object') return; this.visto = performance.now(); this.rol === 'host' ? this.oyeHost(m) : this.oyeInv(m); };
  },
  env(m) { if (this.ch && this.ch.readyState === 'open') this.ch.send(JSON.stringify(m)); },
  oyeHost(m) { // lo que llega de afuera se acepta solo si es una tecla o un aspecto conocido
    if (m.hola) { this.look = m.look && typeof m.look === 'object' ? limpio(m.look) : null; this.ok = true; this.est = 'listo'; this.env({ dale: 1 }); if (Esc !== Sala) avisar('Se conectó tu invitado. Entra al empezar el próximo día.', 5); }
    else if (typeof m.pong === 'number') { const r = (performance.now() - m.pong) / 1000; if (r >= 0 && r < 5) this.lag += (clamp(r + .08, .08, .45) - this.lag) * .3; }
    else if (Array.isArray(m.r)) { const [t, x, y, b] = m.r.map(Number); if (DOS && [0, 1, 2].includes(t) && x >= 0 && x <= W && y >= 0 && y <= H && colaRaton.length < 200) colaRaton.push([1, t, x, y, b | 0]); }
    else if (m.suelta) { sueltaRaton(1); for (const k in KS[1]) KT[k] = KS[1][k] = false; }
    else if (TECLAS.has(m.k) && DOS) { if (m.d) press(m.k, 1); else KT[m.k] = KS[1][m.k] = false; }
    else if (typeof m.cod === 'string' && DOS && Object.hasOwn(CODIGOS, m.cod)) CODIGOS[m.cod]();
  },
  oyeInv(m) {
    if (m.dale) { this.ok = true; this.est = 'listo'; } else if (typeof m.ping === 'number') this.env({ pong: m.ping });
    else if (m.look && typeof m.look === 'object') try { localStorage.setItem('ultima-cola-look', JSON.stringify(limpio(m.look))); } catch (e) { }
  },
  corta() { if (this.ok) this.cayo = true; else if (this.rol === 'inv' && this.est !== 'noexiste') this.est = 'red'; },
  cerrar() { this.n++; this.env({ chau: 1 }); const { ws, pc, ch } = this; this.ws = this.pc = this.ch = null; this.rol = null; this.ok = this.cayo = false; this.est = ''; this.look = null; this.otro = ''; if (ch) ch.close(); if (pc) pc.close(); if (ws) ws.close(); if (this.vid) this.vid.srcObject = null; if (this.aud) this.aud.srcObject = null; },
  get inv() { return this.rol === 'inv' && this.ok; },

  // ---- Cada cuadro
  latido() { // va por reloj y no por cuadro: sigue aunque la ventana esté minimizada
    const n = performance.now(); if (this.ok && n - this.visto > 12000) this.cayo = true;
    if (this.rol === 'host' && this.ok) this.env({ ping: n });
    if (this.ws && this.ws.readyState === 1 && n - (this.ul || 0) > 4500) { this.ul = n; this.ws.send('{"type":"HEARTBEAT"}'); }
  },
  antes() {
    if (!this.cayo) return; this.cayo = false;
    if (this.rol === 'inv') { this.cerrar(); this.est = 'corto'; Esc = Unirse; Unirse.init(true); return; }
    this.ok = false; const pc = this.pc; this.pc = this.ch = null; if (pc) pc.close(); this.est = 'espera'; if (DOS) { quedaSolo(); avisar('Tu invitado se desconectó. Puede volver con el código ' + this.codigo, 6); }
  },
  despues() { // dibuja la vista del invitado y la manda
    if (this.rol !== 'host' || !this.pc || !this.cv3) return;
    if (DOS) { const a = g; g = this.g2; try { como(1, dibujar); } finally { g = a; } }
    this.g3.drawImage(DOS ? this.cv2 : cv, 0, 0, W * 2, H * 2);
  }
};
const limpio = l => { const r = {}; for (const k in OPC) r[k] = clamp(l[k] | 0, 0, OPC[k][1].length - 1); return r; };
const miLook = () => { try { const t = JSON.parse(localStorage.getItem('ultima-cola-look')); if (t && typeof t === 'object') return limpio(t); } catch (e) { } const s = leer(0); return s && s.look ? limpio(s.look) : null; };
setInterval(() => Red.latido(), 1000);
addEventListener('pagehide', () => { if (Red.rol) Red.cerrar(); });

// ---------- Pantallas ----------
const Modo = {
  online: false, OPS: [['Jugar solo', 'Una persona, como siempre'], ['Crear sala online', 'Te doy un código para invitar'], ['Unirme con código', 'Entra a la sala de otra persona']],
  init() { this.i = 0; DOS = false; Red.cerrar(); },
  upd() {
    if (J.up || J.down) { this.i = (this.i + (J.down ? 1 : 2)) % 3; sfx.mov(); } if (J.pausa) ir(Titulo);
    if (J.act && !fadeCb) { sfx.ok(); this.online = this.i === 1; ir(this.i === 2 ? Unirse : Ranuras); }
  },
  draw() { Titulo.fondo(); R(0, 0, W, H, 'rgba(18,12,34,.55)'); T('¿Cómo quieres jugar?', W / 2, 24, '#ffe070', .5, INK, 2); this.OPS.forEach(([a, b], i) => { const y = 58 + i * 42, on = this.i === i; zona(92, y, 200, 36, 'act', () => { this.i = i; }); panel(92, y, 200, 36, on ? '#4a3070' : '#2b1d45', on ? '#ffe070' : '#7c5c90'); T(a, W / 2, y + 8, on ? '#ffe070' : '#fff', .5); T(b, W / 2, y + 21, '#c8b0e0', .5); }); T('Con flechas y E, o con el mouse', W / 2, 196, '#e8d8f0', .5, INK); volverZ(); FB.boton(W - 84, 5); }
};
const Sala = {
  init() { Red.crear(); this.t = 0; },
  upd(dt) {
    this.t += dt; if (Red.ok) { sfx.bien(); empezar(true); return; } if (J.pausa) { Red.cerrar(); ir(Ranuras); return; }
    if (J.act && Red.est === 'espera') { const m = ok => avisar(ok ? 'Código copiado.' : 'No se pudo copiar: díctaselo.'); try { navigator.clipboard.writeText(Red.codigo).then(() => m(true), () => m(false)); } catch (e) { m(false); } }
  },
  draw() {
    Titulo.fondo(); R(0, 0, W, H, 'rgba(18,12,34,.6)'); panel(52, 30, 280, 140); T('Tu sala', W / 2, 40, '#ffe070', .5, null, 2); const e = Red.est;
    if (e === 'espera' || e === 'listo') { T('Código de invitación', W / 2, 66, '#c8b0e0', .5); T(Red.codigo.split('').join(' '), W / 2, 86, '#fff', .5, INK, 4); T(e === 'listo' ? '¡Entró!' : 'Esperando a la otra persona' + '.'.repeat(this.t * 2 % 4 | 0), W / 2, 126, '#80f080', .5); T('E o clic: copiar código', W / 2, 142, '#ffe070', .5); zona(52, 60, 280, 96); T('Que entre al juego y elija «Unirme con código»', W / 2, 155, '#c8b0e0', .5); }
    else if (e === 'red') { T('No hay conexión con el servidor.', W / 2, 88, '#ff9080', .5); T('Sigo intentando. Prueba en laultimacola.github.io', W / 2, 104, '#c8b0e0', .5); } else T('Abriendo la sala…', W / 2, 96, '#fff', .5);
    volverZ();
  }
};
// El código se escribe en un campo de verdad: así funciona pegar, y también el teclado del celular
const caja = document.createElement('form'); caja.className = 'caja'; caja.hidden = true; caja.innerHTML = '<label for="cod">Código de invitación</label><input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><p role="status"></p><div><button type="submit">Entrar</button><button type="button">Volver</button></div>';
document.body.append(caja); const [campo, estado, volverB] = [caja.querySelector('input'), caja.querySelector('p'), caja.querySelector('button[type=button]')];
const sinRuido = s => s.toUpperCase().split('').filter(c => LETRAS.includes(c)).join('').slice(0, LARGO);
campo.addEventListener('input', () => { campo.value = sinRuido(campo.value); });
campo.addEventListener('keydown', e => { if (e.key === 'Escape') volverB.click(); });
caja.addEventListener('submit', e => { e.preventDefault(); const c = sinRuido(campo.value); if (c.length < LARGO) { Red.est = 'corta'; return; } auInit(); Red.unirse(c); });
volverB.addEventListener('click', () => { Red.cerrar(); if (Esc === Unirse) ir(Modo); });
const EST = { '': 'Pídeselo a quien creó la sala.', buscando: 'Buscando la sala…', listo: '¡Conectado!', noexiste: 'No encontré esa sala. Revisa el código.', red: 'No se pudo conectar. Prueba en laultimacola.github.io', lento: 'No logré conectarlos. Puede ser la red de alguno: prueben con otra.', corta: 'El código tiene ' + LARGO + ' letras o números.', corto: 'Se cortó la conexión. Puedes volver a entrar con el código.' };
const Unirse = {
  init(m) { AU.mode = 'noche'; DOS = false; if (m !== true) Red.est = ''; caja.hidden = false; campo.focus(); },
  upd() { estado.textContent = EST[Red.est] || ''; if (fadeCb) caja.hidden = true; if (Red.inv && !fadeCb) { caja.hidden = true; soltar(); cv.focus(); AU.mode = null; ir(Invitado); } },
  draw() { Titulo.fondo(); R(0, 0, W, H, 'rgba(18,12,34,.6)'); }
};
const Invitado = {
  init() { AU.mode = null; this.v = false; }, upd() { },
  draw() { const v = Red.vid; if (v && v.readyState >= 2 && v.videoWidth) { g.drawImage(v, 0, 0, W, H); return; } R(0, 0, W, H, INK); T('Conectado. Esperando la imagen…', W / 2, 104, '#ffe8b8', .5); }
};
