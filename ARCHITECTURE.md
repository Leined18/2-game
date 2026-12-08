# Arquitectura de SlimeTrouble

## Mapa del proyecto

- `src/core/`: estado y reglas puras del combate por turnos.
- `src/data/`: reglas balanceables, cartas y mazo inicial.
- `src/shared/`: RNG con semilla y mezcla determinista.
- `src/ui/`: representación DOM del tablero y la mano.
- `static/`: documento HTML de entrada y archivos servidos al navegador.
- `static/game.html`: pantalla de juego; `static/index.html` es el menú principal.
- `static/styles/`: estilos de la interfaz.
- `server/`: servidor local y resolución de rutas estáticas.
- `tests/`: pruebas del dominio, independientes del navegador.
- `assets/audio/`: sonidos heredados conservados para integrarlos cuando el juego incorpore audio.
- Los fuentes, binarios, cachés e imágenes heredadas de Pygame se retiraron; los sonidos no se cargan todavía desde el MVP.

## Diagrama y flujo de dependencias

```text
static/index.html ──> static/game.html
                         └── src/main.js
      ├── src/core/index.js ──> src/data/index.js
      │                    └──> src/shared/index.js
      └── src/ui/index.js ────> src/data/index.js

tests/core.test.js ──────────> src/core/index.js
server/server.mjs ───────────> static/, src/, assets/
```

El dominio no depende del navegador ni de la UI. `main.js` coordina eventos, reglas y render. Las cartas y reglas se definen como datos; el RNG recibe una semilla desde `createGame(seed)`.

## Decisiones para el MVP

- JavaScript nativo con ES modules; sin framework ni dependencias.
- Un tablero de cuatro carriles verticales: aviso arriba, dos espacios enemigos al centro y dos espacios del viajero abajo. La mano se despliega desde una bandeja inferior.
- Las cartas se pagan sacrificando unidades ya colocadas; cada unidad vale un sacrificio y puede salir de cualquier carril.
- Un Aliento temporal y gratuito puede colocarse una vez por turno si hay un espacio libre. Tiene 1 de salud, no ataca y puede sacrificarse.
- La amenaza anuncia carril y tipo. Si la entrada está ocupada, conserva su anuncio hasta que pueda entrar.
- Los slimes descienden hasta la posición frontal; allí atacan al compañero más cercano o dañan la vitalidad del viajero si no hay uno, y permanecen hasta morir.
- La UI es DOM accesible en vez de Canvas: simplifica interacción y pruebas del MVP. Los carriles se dibujan en vertical aunque el dominio conserva su coordenada de profundidad.
- La ruta muestra cuatro biomas y su avance visual; las diferencias de reglas entre biomas quedan fuera de este MVP.
- La lógica muta un estado de partida único para mantener pequeña la superficie del prototipo.
- La semilla se puede fijar mediante `?seed=...` para reproducir partidas.
- El servidor local sirve solo archivos del proyecto y escucha en `127.0.0.1`.

## Ruta desde el resultado deseado

1. **MVP de combate (actual):** sacrificios, Aliento, amenaza telegrafiada, combate, victoria/derrota y RNG reproducible.
2. **Validación de diseño:** medir duración de partida, decisiones por turno y claridad de amenazas.
3. **Contenido data-driven:** añadir cartas y enemigos como datos y pruebas de sus interacciones.
4. **Persistencia y progresión:** guardar desbloqueos/configuración solo cuando el bucle central funcione.
5. **Presentación:** sustituir símbolos temporales por arte/audio y mejorar animación sin mover reglas al render.

No se deben imitar directamente arte, nombres o contenido propietario de otros juegos; la referencia es solo de género y ritmo.
