# Contribuir contenido

## Añadir una carta

1. Declara sus atributos en `src/data/index.js`.
2. Usa `sacrifices` para indicar cuántas unidades ya colocadas paga; no hay coste de energía.
3. Añade su identificador al mazo inicial si debe aparecer desde el principio.
4. Añade reglas al dominio solo si introduce una mecánica nueva; no pongas reglas en la UI.
5. Cubre la interacción con una prueba en `tests/`.

## Añadir un enemigo

1. Declara su tipo y atributos en `ENEMY_TYPES` dentro de `src/data/index.js`.
2. Mantén movimiento, ataque y efectos en `src/core/`.
3. Mantén su representación visual en `src/ui/`.
4. Añade pruebas para su regla y su condición límite.

Las dependencias deben apuntar hacia el dominio: la UI y el punto de entrada pueden importar `core` y `data`, nunca al revés. No agregues dependencias externas sin justificar el beneficio y validar el impacto en el MVP.
