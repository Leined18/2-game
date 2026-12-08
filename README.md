# SlimeTrouble

Prototipo web de estrategia táctica por turnos: acompaña a un viajero en una ruta por biomas y gestiona cuatro sendas de amenazas.

## Requisitos

- Node.js 18 o posterior para el servidor local y las pruebas.
- Navegador moderno con soporte para módulos JavaScript.
- No requiere dependencias externas.

## Ejecutar

```bash
npm start
```

Abre <http://127.0.0.1:4173> para ver el menú principal. Pulsa **Jugar ahora** para iniciar una partida; desde la partida puedes volver al menú. Para ejecutar las pruebas: `npm test`.
Puedes fijar una semilla reproducible con `?seed=123`.

## Controles

1. Baja el cursor hacia el borde inferior para revelar la mano (también puedes pulsar «Tu mano»). En móvil, pulsa la bandeja.
2. Selecciona una carta. El Aliento aparece gratis una vez por turno si hay espacio en tu zona.
3. Para las demás cartas, marca en el tablero tantas unidades aliadas como indique su coste de sacrificio. Puedes sacrificar en cualquier carril.
4. Coloca la carta en una casilla libre de la zona inferior (las dos filas del viajero). También puedes ocupar una casilla que hayas seleccionado para sacrificar.
5. Los slimes anuncian el carril desde la parte superior y descienden hacia el viajero. Si su entrada está ocupada, esperan; al llegar abajo atacan hasta que los elimines.
6. Pulsa **Terminar turno** para resolver ataques, avance enemigo y aparición del siguiente Aliento.

La ruta muestra cuatro biomas como guía visual; las reglas y encuentros todavía son los mismos en todos.

Los fuentes y artefactos generados de Python/Pygame se retiraron. Los sonidos originales se conservan en `assets/audio/`; el MVP aún no los reproduce.

Consulta [ARCHITECTURE.md](./ARCHITECTURE.md) para el diseño del sistema y [CONTRIBUTING.md](./CONTRIBUTING.md) para añadir contenido.
