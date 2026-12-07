# Changelog de refactor

## 0.1.0 — Base JavaScript de estrategia

- Se añadió un MVP web con cartas, colocación en carriles, resolución por turnos, energía, oleadas y condiciones de victoria/derrota.
- Se limitó la limpieza posterior a las oleadas a tres turnos para evitar ciclos sin presión ni fin.
- Se separaron dominio, datos, RNG, presentación, pruebas y servidor local.
- Se añadió documentación de arquitectura y contribución.
- Se actualizó el README para ejecutar y probar la versión JavaScript.
- Se retiraron los fuentes Python/Pygame, sus cachés y binarios generados, además de las imágenes antiguas no usadas por el MVP.
- Se conservaron los ocho sonidos originales en `assets/audio/`; aún no están conectados a la partida.
- Se organizaron la página en `static/`, sus estilos en `static/styles/` y el servidor en `server/`.
- Cada carril ahora separa dos columnas de guardianes, dos de enemigos y una vista oscurecida del próximo slime.
- Los slimes que alcanzan la columna frontal permanecen y atacan al guardián más cercano o al jardín hasta ser derrotados.
- Cambio intencional de producto: esta base estratégica reemplaza el shooter como punto de entrada documentado. No se afirma paridad de comportamiento con el prototipo anterior.

## Deuda técnica priorizada

1. **Alta:** validar y ajustar balance/ritmo con sesiones reales; el MVP usa valores provisionales.
2. **Alta:** decidir si el loop final es estrictamente por turnos o tendrá temporizadores/acciones simultáneas.
3. **Media:** ampliar pruebas de balance para varias unidades en el mismo carril y futuras habilidades de cartas.
4. **Media:** definir persistencia de mazo/progresión y accesibilidad móvil antes de ampliar contenido.
5. **Menor:** integrar y probar los sonidos conservados en `assets/audio/` cuando se implemente audio para el MVP.
