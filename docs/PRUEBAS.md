# EcoExplorer – Plan de pruebas (TH-05)

## 1. Pruebas automáticas
`npm test` ejecuta `src/store.test.js` (puntos, desafíos, estado del ecosistema, resultado final).

## 2. Pruebas funcionales manuales (criterios Gherkin)
| Historia | Prueba | Resultado esperado | OK |
|---|---|---|---|
| HU-01 | Pulsar "Entrar al ecosistema" | Se carga la escena con agua, peces y animales | ☐ |
| HU-02 | Moverse con WASD hasta el borde | La cámara se detiene en el límite | ☐ |
| HU-03 | Apuntar a un pez/coral/tortuga y pulsar E | Panel con nombre y descripción; clic en el vacío lo cierra | ☐ |
| HU-04 | Recoger un residuo | Desaparece, +10 puntos, sube el estado | ☐ |
| HU-05 | Examinar tortuga enredada, pulsar F, luego E | F muestra aviso; E libera y suma +25 | ☐ |
| HU-06 | Pulsar P varias veces; luego recoger residuos | El estado baja, el agua se enturbia, hay menos peces y corales blancos; al recoger todo se recupera | ☐ |
| HU-07 | Completar rescate y limpieza | Contador actualizado al instante y +50 por cada desafío | ☐ |
| HU-08 | Pulsar Enter o el botón "Finalizar exploración" | Pantalla con el total de puntos; "Volver a explorar" reinicia | ☐ |

## 3. Rendimiento
Abre `http://localhost:5173/?debug` para ver los FPS. Criterio: mantener 30 FPS o más durante 2 minutos de exploración en un equipo de gama media.

## 4. Compatibilidad
Probar en Chrome, Firefox y Edge (escritorio). Registrar versión y resultado.

## 5. Definición de Hecho
- [ ] Criterios de aceptación cumplidos
- [ ] `npm test` y `npm run build` sin errores
- [ ] Sin errores en consola en Chrome y Firefox
- [ ] Código revisado e integrado en main
- [ ] Desplegado y aceptado en la Sprint Review

## 6. Físicas y shaders (TH-07 y TH-08)
| Prueba | Resultado esperado | OK |
|---|---|---|
| Caminar contra un coral, una tortuga o el terreno | La cámara se detiene, no los atraviesa | ☐ |
| Caminar contra el borde del mapa | Pared invisible | ☐ |
| Pulsar P y observar los residuos nuevos | Caen desde arriba despacio y quedan sobre el fondo | ☐ |
| Mirar el suelo | Ondas de luz (cáusticas) animadas | ☐ |
| Mirar hacia arriba | Superficie con olas | ☐ |
| Bajar el estado del ecosistema (P varias veces) | Las cáusticas se apagan y la superficie se vuelve verde pardo | ☐ |
`npm test` incluye `src/physics.test.js` (caída amortiguada y pared).
