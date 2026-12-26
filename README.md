# La Última Cola

Juego de pixel art para el navegador. De día buceas en el río y consigues ingredientes; de noche cocinas y atiendes una izakaya con una deuda enorme y una abuela más enorme todavía.

**Jugar:** https://laultimacola.github.io/

## Controles

| Tecla | Acción |
| --- | --- |
| Flechas o WASD | Moverte y bucear |
| Espacio | Saltar |
| Shift | Alternar entre correr y caminar |
| Q o X | Dash |
| E | Actuar y hablar |
| Tab | Bolsa |
| F | Domar; en la portada y en la pausa, enviar feedback |
| Mouse | Botones y opciones, y pegar en los combates |
| M / P | Sonido / Pausa |
| T | Pantalla completa |

En el celular aparecen botones en pantalla.

## Jugar de a dos por internet

1. Una persona elige **Crear sala online**, elige la partida y comparte el código de 5 caracteres.
2. La otra elige **Unirme con código** y lo escribe.

Las perlas, la nevera y las mejoras se comparten; la vida y el aire son de cada uno. La partida se guarda en el navegador de quien creó la sala.

Los navegadores se conectan directo entre sí (WebRTC), así que cada uno puede llegar a ver la dirección IP del otro: comparte el código solo con gente de confianza. Para encontrarse usan los servidores públicos de PeerJS y de Google (STUN).

## Archivos

- `index.html`: la página del juego
- `art.js`: dibujos, letras, música y sonidos
- `game.js`: reglas, minijuegos, restaurante y chistes
- `rio.js`: el mapa y las criaturas
- `menus.js`: personaje, partidas guardadas y mejoras
- `reina.js`: la jefa secreta
- `codigos.js`: códigos secretos
- `dos.js`: qué es de cada jugador, y pantalla completa
- `raton.js`: el mouse
- `feedback.js`: el cuadro para mandar comentarios
- `red.js`: salas con código y conexión

No usa librerías ni necesita instalación: basta con abrir `index.html`. Las partidas se guardan en el navegador de quien juega.