# EcoExplorer

Experiencia web 3D educativa (React + Three.js + react-three-fiber).

## Ejecutar
```
npm install
npm run dev
```

## Sprint 1
TH-01 proyecto base · TH-02 Canvas 3D · HU-01 ingreso al ecosistema · HU-02 movimiento con límites.

## Sprint 2
- HU-03: apunta con la mira y haz clic (o E) en peces, tortugas, corales o residuos para ver su información.
- HU-04: recoge residuos (+10 puntos de conservación y sube el estado del ecosistema).
- TH-03: modelos 3D de bajo poligonaje en `src/models.jsx`, con geometrías y materiales compartidos.

### Reemplazar por modelos .glb reales
1. Optimiza el archivo (por ejemplo con `npx gltf-transform optimize in.glb out.glb`).
2. Colócalo en `public/models/` y cárgalo con `useGLTF('/models/pez.glb')` de `@react-three/drei`.
3. Devuelve `<primitive object={scene.clone()} />` dentro del componente correspondiente de `models.jsx`.

## Sprint 3
- TH-04: estado global con zustand en `src/store.js` (puntos, ecosystemHealth, residuos, animales ayudados). Ejecuta `npm install` otra vez: hay una dependencia nueva.
- HU-05: dos tortugas están enredadas en redes. Examínalas (clic o E) y luego retira la red (E o clic). Si pulsas F les das comida: acción incorrecta, recibes un aviso. Rescatar suma +25 puntos.
- HU-06: cada cierto tiempo un barco arroja residuos y el estado baja 10 puntos (P lo dispara a mano para probar). Con menos salud el agua se enturbia, hay menos peces y los corales se blanquean; al recoger residuos y ayudar animales todo se recupera.

## Sprint 4
- HU-07: tabla de puntos en `src/store.js` (`POINTS`), desafíos con bonus (+50), contador con efecto "+N" y panel de desafíos.
- HU-08: pantalla de resultado final (`src/Result.jsx`). Se abre con Enter o con el botón "Finalizar exploración" (pulsa Esc antes para liberar el mouse).
- TH-05: pruebas con `npm test`, plan en `docs/PRUEBAS.md` y contador de FPS con `?debug`.
- TH-06: despliegue estático (`npm run build` genera `dist/`) y workflow de GitHub Pages en `.github/workflows/deploy.yml`.

### Publicar en GitHub Pages
1. Sube el proyecto a un repositorio de GitHub (rama `main`).
2. En Settings → Pages, elige **Source: GitHub Actions**.
3. Cada push a `main` ejecuta las pruebas, compila y publica. El enlace aparece en la pestaña Actions y en Settings → Pages.

## Modelos 3D (.glb)
Los modelos están en `public/models/` y se cargan en `src/models.jsx` con `useGLTF`. Si un archivo falla, se usa una figura simple de respaldo.

| Archivo | Uso |
|---|---|
| `peces.glb` | 4 especies de pez (`pez_0` a `pez_3`) |
| `coral.glb` | 4 variedades de coral (`coral_0` a `coral_3`); se blanquean cuando baja el estado del ecosistema |
| `tortuga.glb` | Tortuga marina; la tortuga enredada lleva encima `red.glb` |
| `botella.glb`, `bolsa.glb`, `lata.glb`, `red.glb` | Residuos recogibles |
| `barco.glb` | Barco que arroja residuos (HU-06) |
| `terreno.glb` | Fondo marino: 6 baldosas en espejo (`src/Terrain.jsx`), con textura repetida y relieve; corales, residuos y tortugas se apoyan en su altura |

Los originales pesaban 40 MB; se optimizaron a 1,5 MB (texturas reducidas y en WebP, menos triángulos, sin mapas de normales).
Si algún modelo se ve al revés, ajusta `rotation` o `scale` en `src/models.jsx`. Por ejemplo, la tortuga usa `rotation={[0, Math.PI, 0]}`: quítalo si nada hacia atrás.
Ver `docs/CREDITOS.md` para la autoría y licencia de cada modelo.

## Físicas y shaders
**Físicas (Rapier, `@react-three/rapier`)**
- `src/Player.jsx`: el jugador es una esfera con cuerpo físico. Choca con el terreno, los corales, las tortugas y las paredes del mapa; ya no atraviesa nada. Un techo invisible lo mantiene bajo la superficie.
- `src/Terrain.jsx`: cada baldosa del terreno tiene una malla de colisión (`TrimeshCollider`) idéntica a la visible.
- `src/Ecosystem.jsx`: corales y tortugas son cuerpos fijos con colisión. Los residuos son cuerpos dinámicos: los del vertido caen desde la superficie, se hunden despacio (amortiguación del agua) y se apoyan sobre el fondo.
- Con `?debug` en la dirección se dibujan los colliders y los FPS.

**Shaders propios (GLSL, `src/shaders.js`)**
- Cáusticas: ondas de luz animadas sobre el terreno y los corales, inyectadas en los materiales de Three.js con `onBeforeCompile`. Se atenúan cuando el agua está contaminada.
- Superficie del agua: `ShaderMaterial` con olas en el vertex shader y color, brillo Fresnel y transparencia en el fragment shader. Se ve al mirar hacia arriba y se enturbia según el estado del ecosistema.
