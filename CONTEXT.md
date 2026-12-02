# CONTEXT — 2 Años Mi Canelita (para retomar en otro chat)

> Lee este archivo al iniciar un nuevo chat para retomar sin perder ritmo. Proyecto de Steven para su novia — 2 años juntos (26.08.2024 → 26.08.2026).

**Repositorio:** https://github.com/stevenaraque/aniversary  
**Ramas:**
- `main` @ `04010f3` — **estable, producción en Vercel** (UMBRA + origami Three.js + perf 30fps + mariposa Danaus)
- Rama de trabajo: solo `main` (acordado con Alejandro, 16-09-2026)
- `reflect/spacious-glass` @ `129afef` — experimental spacious (desactualizada, no usar)
- Backup físico: `anniversary-app-backup-pre-reflect/` en `Template/`

**Stack:** React 19 + Vite 8 + Tailwind 4 (`@tailwindcss/vite`) + Motion (`motion`) + Lucide + Three 0.160  
**Node:** v24.19.0

---

## Decisiones de diseño (no revertir sin preguntar)

1. **Paleta:** Negro profundo `#050505` / Obsidian `#0a0a0f` / Rojo vino `#8b0000→#dc143c` / Dorado `#d4af37` `#f9e076` `#b8941f` (`src/index.css:3` `@theme`) + Bone `#e8dcc8`. Gold/crimson para glass, cometas, prism.
2. **Tipografía — Cormorant Garamond (delicada, fineza)** (`index.html:6`): `h1/h2` Cormorant 700 `text-gradient-blood` / `white`, `p/body` Cormorant 300. Se sustituyó Cinzel/Cinzel Decorative por Cormorant en títulos, botones, badges (look fino y coherente). Sora queda solo para micro-etiquetas/fallback. No usar Georgia, no reintroducir Cinzel sin preguntar.
3. **Liquid Glass** (`src/index.css:48`): `.glass` blur 16-40px saturate 1.4-1.8, `.glass-prominent`, `.glass-deep`, `.glass-refraction` conic 20s, `interact-lift/glow`.
4. **Fondo animado global** `src/components/CosmosBackground.jsx:1` — **Río de Cometas Dorados en cascada continua** canvas `fixed inset-0` **180★** + 5 nebulosas + **12 cometas** (desktop) `5 móvil` con estela doble + **120 partículas** `80 móvil`, **throttle 30fps** `now-lastLoop<33` `src/components/CosmosBackground.jsx:223`, DPR cap 1.5, buffer circular, halo solo si mueve, pause `visibilitychange`. Spawn denso `rand(1.6,4)` frames. **NO congela** el cosmos con `prefers-reduced-motion`. `StarRainCanvas` 18/36★ throttled 34ms + `FrostCanvas` **24 partículas/2 cristales** solo desktop y no en `prefers-reduced/saveData`. Fondo transparente en secciones para ver cometas.
5. **Patrón Container/Wrapper** (`src/index.css:280`): `.main-wrapper` 100% flex center `min-h-[100dvh] h-[100dvh] overflow-hidden` → `.container` 1200 / `.container-lg` 1280 + `px 20→16` → grid. Intro usa `container-lg grid [1.05fr_0.95fr] gap-14` con foto. Sin scroll en Intro/Countdown.
6. **Motion** `src/lib/motion-tokens.js:1`: `springs.gentle/bouncy`, `motionTokens`. Intro: `StarRainCanvas` canvas, `FrostCanvas` ice crystals, `GothicButton` bat, `umbra` circles/dust/ink. Countdown: `TimeBlock` con anillo SVG progress.
7. **Iconos** `src/components/Icons.jsx:1`: `BatIcon` / `FlowerIcon` custom + Lucide `Crown/Gem/Heart/Skull`. Flaticon bat para botón Recordemos.
8. **Puzzle 4×4** `src/components/Puzzle.jsx:7` — 16 piezas, `glass-deep` + spotlight, fix `isSolvable` → `(inv+filaAbajo)%2===1`.
9. **Datos editables** `src/data/memories.js` `photos.js` `songs.js` — arrays simples, `public/puzzle-main.jpg` (reemplazar por foto real), `public/gothic/*.png` marcos.
10. **Build:** `npm run build` OK `59.6kB CSS / 358kB JS (102kB gzip) + 470kB three (118kB) + 129kB motion (42kB)` `vite.config.js:5` `manualChunks`. Tailwind `bg-linear-to-*`.

---

## Flujo App (`src/App.jsx:15`)

`SECTIONS = ['intro','countdown','puzzle','memories','letter','collage','playlist','final']` 8 secciones con `useState` lazy `sessionStorage` + `goNext`/`goPrev` + `resetProgress` + `AnimatePresence mode="wait"`. `CosmosBackground` fijo global + `relative z-10`. Persistencia: `sessionStorage 'aniversary:section'` sobrevive reloads, se borra al cerrar navegador/pestaña. `Playlist.jsx` `onNext`→`final`, `onReset`→`intro`. `Final.jsx:1` es scrollable con `CosmosBackground` visible.

| Sección | Archivo | Notas |
|---------|---------|-------|
| Intro | `Intro.jsx:99` | UMBRA hero `100dvh` static, `StarRain 18/36` + `Frost 24/2` + `geometric circles` + `dust/ink/fog` + `GothicButton Recordemos` bat + `gothic-prism` foto 575px `prism-border` |
| Countdown | `Countdown.jsx:7` | Fecha **26.08.2024** calendario real, `TimeBlock` 6 con anillo `gold/crimson` + watermark `II`, `pebble-button` bat, `Mi Canelita` badge |
| Puzzle | `Puzzle.jsx:64` | 4×4 premium, `Saltar puzzle` siempre visible (decisión Alejandro 19-09-2026), `Ver aviso` solo con `?debug=1` `src/components/Puzzle.jsx:140` |
| MemoryLane | `MemoryLane.jsx:17` | Swipe drag x 80/vel 400 |
| Letter | `Letter.jsx:7` | Carta papyrus + **vuelo 3D gótico** `ButterflyFlight.jsx:1` (Danaus reutilizada + circuito CatmullRom 1 recorrido (~16s) + follow-cam, escena limpia sin títulos, fondo transparente sobre cosmos) |
| Collage | `Collage.jsx:39` | Masonry 13 fotos sin hueco |
| Playlist | `Playlist.jsx:153` | Reproductor gótico (disco + lista panel, 30 partículas desktop) + `onNext`→`final` |
| Final | `Final.jsx:1` | Hero Elena&Matteo + declaración + timeline 5 + gallery 5 + vow ∞ + lightbox, scroll, Marcellus |

---

## Qué está hecho / Pendiente

**Hecho 08-2026:** Intro gótica UMBRA 100dvh sin scroll, estrella lenta 35% + 575px marco prismático adaptado a foto (height auto, sin cover), cross-ring 16 cruces, candelabros quitados, esquinas quitadas, Countdown 26.08 con cálculo calendario, pebble-button optimizado sin lag, push `b64efab`.

**Pendiente del usuario (no tocar sin pedir):**
- Carta real en `Letter.jsx:106`
- Fotos `memories.js`, `photos.js` (reemplazar `puzzle-main.jpg` por foto real), canciones `songs.js`
- Ajustar intensidad cometas si quiere más sutil

**No hacer:** Cambiar estructura 7 secciones, puzzle 5×5, volver a Georgia, quitar dorado, usar emojis.

---

## Comandos

```powershell
cd "C:\Users\USER\Desktop\anniversary-app"
git checkout main; npm run dev          # http://localhost:5173
npm run build
git log --oneline -5
# debug puzzle: http://localhost:5173/?debug=1  muestra Ver aviso (Saltar siempre visible)
```

**Deploy:** Vercel importa `stevenaraque/aniversary` branch `main` (auto).

---

## Para el próximo chat

1. Lee este CONTEXT.md
2. Verifica rama `git branch --show-current` (debe ser `main`)
3. Pregunta antes de cambiar paleta/tipografía
4. Mantén `main` como producción


## Update 25-08-2026
- MemoryLane responsive + puzzle centrado + margenes invisibles estandarizados en todas las secciones
- Push 09bc618

## Update 28-08-2026
- **Collage fix hueco** `Collage.jsx:27` `photos.js:13` — 12 fotos daba `XXX.` 1 celda hueco al final (holes 1 frag 0). Fix inicial `3x1→2x1` + último `2x2→2x1` fragmentó grilla (`XX.X` en medio, holes 4 frag 2, se veía más grande). Revertido a SPANS orig estable. Solución: `photos.js` 12→13 fotos (agregado 1 `'/puzzle-main.jpg'`) → packing denso 4 cols `XXXX` holes 0 frag 0 perfecto sin hueco. 13 es count óptimo con SPANS orig; 12 y 15 dan hueco limpio al final inevitable.
- **Botón 3D Nuestra música** `index.css:384` `Collage.jsx:253` — pegado al borde. Aplicado CSS Uiverse `chintu_2484`: `.cover` black 64×75 white shadow, `.button` #ddd rgb(221) white border, `box-shadow rgb(116)`, `active translateY(4.5px)`. Fix borde: `.d3warpper` `margin 0.5rem auto 1.5rem` + `scale:1`, `Collage.jsx` `main-wrapper pb-10 sm:pb-14` y contenedor botón `mb-10 pb-6` para respiración y clic sin clipping (overflow visible).
- **Botón fix 28-08 v2** `Collage.jsx:64` `index.css:434` — pegado en computador + animación no se veía. `main-wrapper pb-16 sm:pb-20` + spacer `h-10 sm:h-14` (~1cm extra scroll) para que no quede pegado al borde y deje hacer scroll. Animación: `handleMusicPress` `Collage.jsx:67` con `isPressing` + `setTimeout 220ms` antes de `onNext`, botón con clase `.pressed` `index.css:434` `rotateX(13deg) translateY(4.5px)` preservando perspectiva, se ve hundirse y luego navega.
- **Navegación atrás** `App.jsx:42` `Countdown.jsx:52` `Puzzle.jsx:25` `MemoryLane.jsx:35` `Letter.jsx:7` `Collage.jsx:61` `Playlist.jsx:45` — agregado `goPrev` a todas las secciones (excepto `Intro` que es inicio). Botón glass `ArrowLeft` `absolute top-4 left-4 sm:top-6 sm:left-6 z-20 w-10 h-10 rounded-full glass border-white/10 hover:border-gold/25` consistente en todas las páginas, `Letter.jsx:342` ya tenía y se mantiene. Build OK 62kB CSS / 450kB JS.
- **Persistencia sessionStorage** `App.jsx:16` `App.jsx:33` `Playlist.jsx:45` — `STORAGE_KEY='aniversary:section'`, `useState` lazy lee `sessionStorage`, `useEffect` guarda cada cambio. Reload mantiene sección. Cerrar navegador/pestaña borra → vuelve a `intro`. `Playlist.jsx` `onReset` limpia storage.
- **Página Final** `Final.jsx:1` `App.jsx:15` `index.html:11` — convertida de HTML a React con `motion` reveal `whileInView`, `HERO` Elena&Matteo `/ DECLARATION / TIMELINE 5 / GALLERY 5 + lightbox / VOW ∞ / FOOTER`, `Marcellus` agregada `index.html:11`, `SECTIONS` 7→8, `Playlist` ahora `onNext`→`final`, `Final` con `onPrev`/`onReset` + `CosmosBackground` global visible, scroll `100vh` hero + `section` 100px. Build OK 63kB CSS / 466kB JS (subido).

## Update 28-08-2026 (limpieza + rendimiento + tipografía)
- **Lint limpio (0/0)** `oxlint`: quitados imports sin usar (`Intro Heart/Unlock`, `Countdown motionTokens`, `MemoryLane var x`), eliminado hook muerto `useInViewOnce.js`, `Puzzle.jsx` `setSolved` en effect → derivado `solved = isSolved && started` (sin setState en effect).
- **Dead code eliminado** (no se importaban): `AnimatedBackground.jsx`, `App.css`, `src/assets/`, `public/gothic/*.png` (incl. `skull-vine-frame.png` 1.7MB), `public/icons.svg`, `public/favicon.svg`. `framer-motion` quitado de `package.json` (queda como dep transitiva de `motion`).
- **Rendimiento** `CosmosBackground.jsx`: responsive móvil (estrellas 300→140, cometas 18→8, partículas 500→160). Diseño en desktop intacto.

## Update 28-08-2026 (refix cosmos + cascada)
- **Fix cometas estáticos** `CosmosBackground.jsx`: revertido freeze por `prefers-reduced-motion` (dejaba las estrellas/cometas quietas) → el cosmos siempre corre `loop()`. Ver punto 4.
- **Efecto cascada continua** `CosmosBackground.jsx:159` `CosmosBackground.jsx:204`: `createComet` más rápido (speed 4-8) con `tailLen 240-420`, estela triple (halo 0.32 / mid 0.6 / core full), `MAX_COMETS` desktop 18→26 con spawn denso `rand(2,5)` frames → lluvia dorada continua en toda la página (canvas `fixed` visible en todas las secciones). Móvil: 8 cometas, spawn espaciado `rand(20,32)`, flash solo bajo 50% del máximo.
- Build OK 61.8kB CSS / 468kB JS (subido).
- **Tipografía → Cormorant Garamond (delicada/fineza)** `index.html:6` `src/index.css`: reemplazado `Cinzel`/`Cinzel Decorative` por Cormorant en títulos, botones, badges, números countdown; body y `p` ahora Cormorant 300 (antes Sora). Cargados pesos Cormorant 300-700 + italic 300. Quitados Cinzel/Cinzel Decorative de Google Fonts. Sora queda solo micro-etiquetas.
- Build OK 61.8kB CSS / 468kB JS (subido).

## Update 28-08-2026 (reproductor gótico nuevo diseño)
- **`Playlist.jsx` reescrito** con el diseño gótico del reproductor que el usuario aportó: panel izquierdo lista (ornamentos dorados, ecualizador animado 3 barras rojas en canción activa, línea activa rojo-dorado, número/hover-play) + panel derecho tarjeta con disco giratorio + aura pulsante (vino), esquinas doradas, glow superior, título `Cinzel Decorative`, artista `Philosopher` italic, visualizador de barras, barra de progreso rojo→dorado con knob, controles play 3D con borde cónico + shuffle/prev/next/repeat, toast, partículas doradas (canvas, solo desktop), viñeta. Botón volver + footer CTA se mantienen.
- **Iconos**: Font Awesome sustituido por Lucide (`Shuffle, SkipBack, SkipForward, Play, Pause, Repeat, ArrowLeft`).
- **Fuentes re-integradas** para el reproductor en `index.html`: `Cinzel`, `Cinzel Decorative`, `Philosopher` (además de Cormorant/Sora/Marcellus del resto de la app).
- **Reproducción**: si la canción tiene `src` usa `<audio>` real (timeupdate/ended/repeat); si `src:''` usa reproducción simulada con duración (`seconds`) del diseño original. Shuffle/repeat/prev(>3s reinicia)/next + atajos teclado (Space/←/→). `songs.js` ahora incluye `duration` y `seconds`.
- **Pendiente**: colocar canciones en `src` (`.mp3` en `/public/music/` o URLs) con `duration`/`seconds` reales en `src/data/songs.js`.
- **Ajuste desktop sin scroll** `Playlist.jsx`: compactado panel derecho (disco 200→168px, paddings/right/controls/disc-section reducidos, aura 250→200, título min-height 56→44, marginTop 56→52, left padding 40→26) → todo cabe en `100dvh` en PC sin scroll.
- **Fix scroll real** `Playlist.jsx`: causa = `.goth-layout{min-height:100vh}` + `.goth-player` con `min-h` (crecía al alto del contenido → scroll de página). Ahora: `.goth-player` `h-[100dvh] overflow-hidden` + `.goth-layout{flex:1;min-height:0}` + footer en fila (`.goth-footer` flex-shrink:0) + padding del player 56px top/12px bottom. **Verificado en Chrome headless**: `documentElement.scrollHeight == innerHeight` (pageScrollable:false) en playlist y en las 8 secciones, incluso a 673px de alto.
- **Móvil super responsive** `Playlist.jsx`: lista compactada 45vh→30vh; disco proporcional `min(30vh,34vw,128px)`; paddings/textos en escala; en ≤900px el `.goth-player` pasa a `height:auto;overflow-y:auto`. **Verificado en Chrome headless** (iPhoneSE 320, iPhone 390, Galaxy 360, Pixel 412, Tablet 768, laptop): card+playBtn+footer caben (fitsViewport:true).
- **Reescrito con metodología de encapsulación flex-wrap (sin breakpoints de layout)** `Playlist.jsx`: `.goth-layout{display:flex;flex-wrap:wrap}`, `.goth-left{flex:1 1 340px;min-width:0;max-width:100%}`, `.goth-right{flex:0 1 440px;min-width:0;max-width:100%}`. El div interno se adapta al contenedor padre: en ancho <780px los paneles **se apilan** (lista arriba, player abajo); en ≥780px quedan lado a lado. Se eliminó el `flex-direction:column` del media 900 (ya lo hace flex-wrap). `.goth-player{width:100%;max-width:100vw;overflow-x:hidden!important}`. **Verificado en Chrome headless en 9 tamaños: `scrollW==clientW` y `horizOverflow:false` en todos** (cero scroll horizontal), con apilamiento correcto en celular/tablet y lado a lado en laptop/desktop.
- Build OK (subido).


## Update 15-09-2026 — perf/speed-fix + origami en main

- **Cosmos 30fps** `src/components/CosmosBackground.jsx:223` `180★/100` `12☄/5` `120P/80` throttle `33ms`, `FrostCanvas` `42→24` + `saveData/reduced` check `src/components/Intro.jsx:47`, `Playlist` `50→30` `src/components/Playlist.jsx:359`, `Playfair Display` quitado `index.html:11`, `vite.config.js:5` `manualChunks` `motion 42kB` `three 118kB` separado — pestaña normal ya no se arrastra con extensiones
- **Origami en main** `src/components/origamiButterfly.js:199` lazy 148×148 12.5Hz bicolor, grupos fix `origamiButterfly.js:49`, reduce 0.6Hz
- **Puzzle debug** `src/components/Puzzle.jsx:138` `Saltar puzzle`/`Ver aviso` solo con `?debug=1` + atajo `sessionStorage`
- Build `59.6kB CSS / 358kB JS (102kB gzip) + 470kB three (118kB) + 129kB motion (42kB)` lint 0/0, push `75f805f` `c7eb44d`

## Update 16-09-2026 — vuelo 3D en carta (recorrido 2D retirado)

- **Cambio:** fase `flying` de `Letter.jsx` ya no usa recorrido 2D (Bézier DOM + trails). Ahora monta `src/components/ButterflyFlight.jsx:1` (React.lazy): escena gótica transparente sobre el cosmos (mesa oscura + libros + jarrón vino + 2 candelabros + polvo dorado), Danaus actual reutilizada (`origamiButterfly.js` ahora exporta `makeMats/buildButterfly/poseFlap/FLAP_HZ`), circuito del demo 1 recorrido (~16s, `LAPS=1`) + despegue, follow-cam con botón Seguir, sin panel ni telemetría, sin títulos durante el vuelo (cabecera de carta oculta en `flying`).
- **Perf:** DPR cap 1.5, throttle 30fps, sombras 1024 solo desktop, pausa en pestaña oculta, dispose total, three sigue en chunk separado (`ButterflyFlight` 13.6kB lazy). Main inicial baja 359→353kB.
- **Bugs cazados con capturas:** `cleanup` fuera del `try` no veía `onResize` (pantalla negra al abrir carta) → handlers en `let` externos con guardas. Móvil vertical quedaba dentro de la mesa → FOV 58 + distancia follow ×2.2 en portrait. `forceContextLoss` en cleanup envenenaba la re-creación inmediata (la app se remonta sola al inicio + StrictMode monta doble) → solo `dispose()`. `getTangentAt(lapT)` sin envolver rompía desde la vuelta 2 (`distanceToSquared` de undefined) → todo muestreo con `lapT % 1`.
- **Verificado:** lint 0/0, build OK, capturas headless desktop (vuelo + carta abierta, 0 errores) y móvil (encuadre + 0 errores). Scripts: `shot-flight.cjs` / `probe-flight*.cjs` en `AppData/Local/Temp/opencode`.
- **Update posterior:** vuelo a 1 recorrido (~16s, `LAPS=1`, `SAFETY_TIMEOUT` 45s) + `webglcontextlost` avanza a la carta (pantalla negra si el navegador pierde el contexto) + `FlightErrorBoundary` abre la carta si el chunk no carga.

## Update 16-09-2026 — bodegón 3D reemplaza vuelo gótico (mesa.txt)

- **Cambio:** `Letter.jsx:7` fase `flying` ya no monta `ButterflyFlight.jsx` (Danaus gótico sobre cosmos). Ahora `src/components/MesaFlight.jsx:1` (React.lazy): port fiel de `mesa.txt` — bodegón romántico Three.js. Mesa redonda + mantel lino con pliegues físicos (`LatheGeometry` prof 19) + 2 doilies encaje, anillo cojín vino con `Torus` + gema `Cone` + destello `Sprite` + burst 22★, 2 velas `PointLight` + `Sprite` glow + humo 12, ramo 5 rosas `Plane petalGeo` 22pétalos/rosa + kraft + ribbon, carta con `envelopeTexture` + `noteTex` Caveat + lacre corazón, bombones 7 surtido corazón `Extrude` + drizzle + roseta `Tube`, pluma, 15 pétalos quietos + 34 lluvia `fallPool`, polvo 110 `Points`, mariposa origami papel washi ala `fore/hind` `wingTexture` + corazón `HEART_ROUTE` 20pts CatmullRom + `routeLine` dashed + escamas 26 `fleckPool`.
- **Mariposa:** posada en ramo `perchPos -1.09,0.83,-0.63` → `takeoff` 2s `QuadraticBezier` → `fly` corazones 2 laps. `applyWings` fase 25/13Hz shape `pow(0.72)`, frena en curvas `factorS 0.55-1.5` via `tangent angle`. Tras 2 corazones + 1.4s → `finish` abre carta papyrus (`Letter.jsx` `phase open`). `letter` click también hace `finish` tras 1.2s.
- **UI:** canvas full `fixed inset-0` fondo cálido `#F2E9DA` + vignette, brand `Fraunces/Instrument Sans` header, botones `Seguir` (followRef) + `Abrir carta` (fade+onDone), `tip` raycaster hover `NAMES`, `toasts` paper, hint `Arrastra...`. Controles `OrbitControls` autoRotate 0.5, `Raycaster` picks `interactives` 6 objetos, `VIEWS` 7 presets `flyTo` 1.5s easeIO, atajos 1-7/P/L, mood día/noche lerp `hemi/sun/fill/envMap`.
- **Perf/robustez:** igual que ButterflyFlight — DPR cap 2 (1 si software), throttle 30fps `now-lastLoop<33`, `safety 45s`, `webglcontextlost` → `finish`, `FlightErrorBoundary` → open, `visibilitychange` keep, `resize` fit, dispose total + remove fontLink + clear toasts, `PMREM RoomEnvironment`. Chunk lazy `MesaFlight 40.8kB (15.5 gzip)` + `three 534kB (136 gzip)`, `index 353kB (99.7 gzip)`, lint 0/0, build OK.
- **Letter:** `Letter.jsx:6` ahora `MesaFlight`, card head `Viene una mariposa` → `Un anillo, una carta y un ramo`. `ButterflyFlight.jsx` conservado como histórico no usado.
- **Build:** `61kB CSS / 353kB JS (99.7 gzip) + 534kB three (136) + 129kB motion (42) + 40.8kB MesaFlight (15.5)` lint 0/0.

## Rama perf/no-jank — histórico (ya mergeado en main)

Auditoría sección por sección: lo que trababa el navegador era cantidad de capas animadas simultáneas, no el diseño. Cambios aplicados (lint 0/0 + build OK 58.6kB CSS / 488.4kB JS):

- **Cosmos global** `CosmosBackground.jsx`: DPR con tope 1.5, cometas desktop 31→20 (móvil 10→8), partículas 500→260, estela 3→2 pasadas, reciclaje O(n)→buffer circular, halo solo si mueve, debounce 150ms, pause hidden.
- **Playlist** `Playlist.jsx`: onda 180ms, `SongRow` memo, `transition:all`→específicas.
- **Collage** `Collage.jsx`: blur solo primera entrada, `whileHover zIndex`→CSS, flotantes a CSS, `decoding="async"`.
- **Blurs/Transiciones/Intro/Countdown/etc** ya listados — todo aplicado en main.

## Rama feat/letter-origami — histórico (ya en main)

- **Qué:** mariposa CSS/DOM → origami papel `three@0.160.0` solo modelo + aleteo `flapWave` 12.5Hz Rodrigues
- **Cómo:** `mountOrigamiButterfly(canvas,{size})` `import()` dinámico solo `flying` → chunk separado `5.6kB + three 470kB`, canvas 148×148, cleanup + pause hidden + reduce 0.6Hz
- **Bug:** `addGroup(0,N,0)+addGroup(0,N,1)` sin groups no dibuja
- Ahora en `main` `75f805f`

## Update 19-09-2026 — auditoría + ramo girasoles (main `ea992ff`)

- **Auditoría general** `01d57fc`: lint 0/0. Borrados `ButterflyFlight.jsx` + `origamiButterfly.js` (0 imports, `Letter` usa `MesaFlight`). `MesaFlight`: pausa hidden, throttle 30fps, pick 120ms, dispose total escena, timers con id. `Collage`: fuera `filter:blur` en entrada.
- **Calidad** (mismo commit): `.container/.container-lg/.container-sm` → `.shell/.shell-lg/.shell-sm` (colisión Tailwind), reset `*` → `@layer base` box-sizing (¡activa 68 utilidades m-/p- muertas, revisar visual!), neon global → solo `h1,h2,h3`, clave Intro → `VITE_INTRO_CODE` + `.env.example`, fuera `motionTokens`/`glassTokens`.
- **Rendimiento**: Cosmos halo pre-renderizado por paleta (1 drawImage + 1 gradiente por cometa), Playlist partículas 30fps, Intro `blur(28→8px)` móvil, MesaFlight DPR 1.5 móvil.
- **Ramo girasoles** (demo `girasoles.txt` v2, tirado a ras): 20 cabezas doble corona + kraft churruscado `(1.46,0.50,1.01)` + tallos en abanico desde boca calculada por matriz + nube blanca (sin sombras) + 7 hojas al mantel + 3 capullos. Sin collar/intermedias (atravesaban el kraft `e404998`). Posición orilla trasera `(-0.65,0.03,-1.00)`, `rotation.y=-0.91` (miran izquierda).
- **Cinta + moño** `ea992ff`: lazo torus SIN rotación (el tubo va en Z, el toro por defecto ya abraza — rotarlo lo pone de canto). Moño: lazadas gota `TubeGeometry` + nudo con venda + colas V curvas. Perillas: `bowGroup.scale`, `RIBBON_Y`, coef `3.0` colas.
- **Onda de luz**: click → `lightRipple` + pétalos + `flyTo` (conservada del demo, sin toasts).
- **Build:** `63kB CSS / 172kB JS + 538kB three + 130kB motion`, lint 0/0.

## Update 19-09-2026 — fixes post-auditoría security-audit run-1
- **Puzzle debug gate** `src/components/Puzzle.jsx:29-31,140-153` — `Saltar puzzle`/`Ver aviso` otra vez solo con `?debug=1` (`showDebug` vía `URLSearchParams.has('debug')`). Cierra drift docs-vs-código.
- **Intro RAF guards** `src/components/Intro.jsx:36-42,63-78` — `StarRainCanvas` y `FrostCanvas` con flag `running` (no duplican RAF en `visibilitychange` espurios, paran en hidden, cleanup total). `FrostCanvas` con DPR cap 1.5 + `setTransform` (antes backing 1x sin escalar).
- **Playlist toast cleanup** `src/components/Playlist.jsx:251-252` — `clearTimeout(toastTimeout)` en unmount.
- **Headers prod** `vercel.json:1` (nuevo) — CSP (`self` + fonts.googleapis/gstatic + picsum + `data:` favicon, `frame-ancestors 'none'`), HSTS preload, nosniff, DENY frame, referrer estricta. Solo aplica en Vercel; dev intacto.
- Reporte: `~/security-audit-skill/anniversary-app/run-1/REPORT.md` (0 confirmados, 8/8 covered).
- Lint 0/0, build OK.

## Update 19-09-2026 — moño rojo visible (MesaFlight)
- **Problema:** el moño quedaba enterrado en la maza de tallos (posición Z más allá de la boca) y la cinta circular quedaba tragada por el kraft aplastado (escala 1.46/0.50) + churruscado. En captura no se veía ningún moño.
- **Fix** `src/components/MesaFlight.jsx:760-850`: rojo terracota → rojo vivo `0xC81E2B` (+ brillo `metalness 0.08`), lazadas ×1.25 + tubo 0.024, nudo 0.048→0.060, colas largas en V (−0.30), escala moño 1.1→1.55, cinta `RIBBON_R` 0.40→0.44 (holgura sobre el papel), tubo cinta 0.030, **moño movido a la parte superior del anillo** `(0, RIBBON_Y+RIBBON_R+0.02, RIBBON_Z+0.02)` — antes flotaba en la maza de tallos.
- **Verificado:** lint 0/0, build OK, captura headless vista `b1.png` (moño rojo + banda sobre el kraft, sin errores de consola).
- Lint 0/0, build OK.

## Update 19-09-2026 — Saltar puzzle siempre visible
- `src/components/Puzzle.jsx` — `Saltar puzzle` otra vez siempre visible (petición Alejandro); `Ver aviso` sigue solo con `?debug=1`. Verificado en captura `puzzle-saltar.png` sin `?debug`. Lint 0/0.

## Update 19-09-2026 — moño real + caja corazón nueva (MesaFlight)
- **Moño ramo real** `src/components/MesaFlight.jsx:801-850` — nudo esferita → anillo estrangulador oscuro + capuchón rojo aplanado (técnica satén del demo), + 2ª lazada interior parada (moño doble), colas planas → extruidas sólidas con grosor. Verificado en captura.
- **Caja corazón** (port fiel `CHOCOLATES.txt`, petición Alejandro) — fuera caja plana anterior; nueva: corazón borgoña con lunares dorados + filete oro, forro terciopelo, 9 bombones en rejilla (trufa/cuadro/cúpula/nuez/rollo + corazón chocolate al centro) sobre servilletas, tapa joyero con placa oro + motivo + bandas cruzadas + moño satén, abre parada −83° como tarjeta. Escala demo→mesa `0.23`, `boxGroup.rotation.y = 0.51` (punta hacia cámara box), `register` radio 0.55, vista box `t-y 0.22`. Sin sueltos del demo (quedan fuera de la mesa) ni DOM/toasts (Mesa no usa). Acción abrir/cerrar y loop intactos (misma `lid`/`boxT`/`boxTarget`).
- **Verificado:** lint 0/0, build OK, capturas headless vistas `c1.png` (caja abierta con 9 bombones + tapa parada, 0 errores) y ramo con moño doble rojo.
- Lint 0/0, build OK.

## Update 19-09-2026 — caja +20% y 2 sillas (MesaFlight)
- `HB_K` 0.23→0.276 (corazón ~20% más grande, verificado en `c1.png`).
- **Sillas** `src/components/MesaFlight.jsx` (bloque tras el piso): 2 sillas enfrentadas en ±z (radio 4.35, leve yaw), madera clara `0x7A4A26` + cojín vino `0xA62639` (la madera oscura quedaba silueta). Patas/asiento/respaldo con travesaños. Decor (sin pick). Verificado en `c0.png`.
- Lint 0/0, build OK.

## Update 29-09-2026 — card paseo con morph WebGL (MorphSlider + ogl)
- **Nuevo:** `src/components/MorphSlider.jsx` + `MorphSlider.css` (lazy chunk 15.7kB) + `ogl` 49.2kB chunk propio (`vite.config.js:13`). Transiciones melt/ripple/shear/swirl, drag pointer, tap→lightbox. SIN gsap: tween rAF propio (~70kB ahorrados).
- **MemoryLane** solo card derecha: slider con imágenes de `memories.js` (videos conservan placeholder + overlay, engine persistente con `active` que pausa RAF sin destruir contexto). readSet/lightbox/desc/gate onNext intactos. Flechas ±1 por todas (gate exige leer videos) con `goToIndex` + cola `pendingIndex` (fix desync flechas rápidas), `announce` solo en `commit`, dir circular.
- **Perf:** throttle 30fps, DPR cap 1.5, pausa `visibilitychange`, dispose total. CSP sin cambios (imágenes locales).
- **Diseño v2 (29-09):** morph más suave (`duration` 1.35s, `intensity` 0.4, `aberration`/`drift` 0.25, viñeta vino `#0b0510`), marco gold hairline + glow, aspect cine `4/3→16/10`, caption Cormorant itálica con scrim (2 líneas), entrada `ms-enter`, flechas gold. Nota build: OOM transitorio del host — reintentar con `NODE_OPTIONS=--max-old-space-size=3072`.
- **Diseño v3 (29-09):** morph 1.6s + `intensity` 0.35 + destello gold radial al cambiar (`ms-flash`, re-disparo con `key={index}`, apagado en reduced-motion).
- Lint 0/0, build OK.

