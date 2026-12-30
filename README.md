# RETROVERSE MOBILE
### Premium Arcade · 0.1.0

Un salón recreativo original que permite viajar por tres generaciones de videojuegos. Con 20 máquinas jugables, un salón 3D en primera persona, modos de competición y un taller de niveles. Edición autónoma de RETROVERSE PREMIUM para pantallas táctiles; no incluye ROMs ni assets de juegos comerciales.

## Jugar

**Jugar en el teléfono:** abre la URL de GitHub Pages cuando esté activada. No requiere instalar una app.

**Sin instalar nada en el ordenador:** descarga el repositorio completo (Code → Download ZIP), descomprímelo y abre `index.html`. El catálogo, el salón 3D, los récords, las insignias, el editor y la liga funcionan sin conexión.

**Con servidor de partidas en red:** abre una terminal en la carpeta y ejecuta:

```bash
npm start
```

Abre `http://localhost:8080`. Se requiere Node.js 20 o posterior. Para funcionamiento normal no necesita npm install: el servidor usa exclusivamente módulos nativos de Node.js.

### Mobile Edition (independiente)

La entrada de esta edición es `index.html`. Contiene todos sus motores y recursos, sin depender de RETROVERSE PREMIUM. El proyecto de escritorio permanece en [su repositorio original](https://github.com/yassmyss/retroverse_premium). Las dos ediciones guardan el progreso con las mismas claves de almacenamiento: en GitHub Pages pueden compartirlo en el mismo navegador y origen. En orígenes diferentes, utiliza Exportar/Importar progreso desde Trofeos.

- Catálogo y navegación adaptados al dedo, pantalla de partida sin encabezado general y controles a la vista inmediatamente.
- Mando táctil deslizante con diagonales, botones simultáneos, etiquetas específicas de cada recreativa y limpieza de pulsaciones al pausar, cambiar de página, perder el foco o girar la pantalla.
- En vertical, pantalla y mandos apilados; en horizontal, pantalla central y mandos a los lados. El modo de pantalla completa es opcional, según compatibilidad del navegador.
- Acelera, frena y usa el turbo con botones dedicados en las carreras. En Iron Circuit, el botón Súper activa las dos acciones a la vez; el duelo local conserva el segundo mando físico/teclado (no hay dos juegos de controles táctiles en un único teléfono).
- Salón 3D y Pulse Court con mandos táctiles. El modo en red sigue necesitando el servidor Node.js.
- Los créditos virtuales se pueden recargar directamente desde la partida, gratis.

Pruebas: `npm test` comprueba la lógica táctil de las veinte máquinas en un DOM simulado, incluida la pulsación simultánea, el deslizamiento, la liberación tras cancelación y pausa, y la conservación del progreso. `npm run test:mobile-browser` permite comprobar tamaños de pantalla y gestos de puntero en Chromium; requiere instalar el navegador mediante Playwright. La validación en teléfonos físicos continúa pendiente.

### Jugar con otra persona en la red local (LAN)

En PowerShell:

```powershell
$env:HOST="0.0.0.0"
npm start
```

Ambas personas deben abrir la misma dirección IP local del ordenador que ejecuta el servidor, con puerto 8080. En **Online → Pulse Court**, crea una sala, comparte su código de seis caracteres y la segunda persona se une con ese código. El servidor actualiza autoritativamente las posiciones y la puntuación; se utiliza sondeo HTTP, no una plataforma de juego público en la nube. El comportamiento de los mandos de red se prueba mediante dos clientes HTTP; no se ha verificado todavía con dos navegadores de personas reales.

No publiques directamente este servidor de desarrollo en Internet. Un despliegue público requiere HTTPS, endurecimiento, persistencia, controles de abuso y pruebas de carga.

### GitHub Pages

Para servir la parte offline: Settings → Pages → Deploy from a branch → main / (root). GitHub Pages no ejecuta el servidor Node.js; la arena online requiere un host de Node separado. Si aún no se ha activado, selecciona esa rama y guarda. La dirección esperada es https://yassmyss.github.io/retroverse_mobile/; comprueba el estado del despliegue en Settings → Pages.

## Máquinas incluidas

| Recreativa | Género / objetivo |
|---|---|
| Rift Patrol | Supera tres oleadas alienígenas usando disparos y escudo |
| Gravito | Sobrevive en un campo gravitatorio fracturado |
| Forge Ascent | Tres sectores de plataformas, núcleos y salida desbloqueable |
| Prism Break | Rompe una matriz de 55 cristales con rebotes |
| Circuit Ghost | Hackea nodos de un laberinto y esquiva centinelas |
| Hypersonic Run | Carrera de perspectiva pseudo-3D, turbo y obstáculos |
| Iron Circuit | Combate 1v1, dos asaltos, combos, bloqueo y súper; IA o dos jugadores locales |
| Phantom Edge | Duelo cenital armado en dos rondas |
| Skybound 87 | Combate aéreo vertical, bomba y jefe final |
| Harbor Siege | Avanza por tres sectores y combate con disparo y salto |
| Tide Hunter | Explora ruinas submarinas, recoge tesoros y gestiona oxígeno |
| Meteor Courier | Aterriza en tres plataformas controlando gravedad e inclinación |
| Vector Vault | Puzle de piezas, líneas encadenadas y dificultad creciente |
| Tarmac Tactics | Carrera con curvas, tráfico y turbo |
| Neon Brawl | Combate callejero con tres oleadas y multiplicador de combos |
| Crown Relay | Captura la reliquia antes que el rival |
| Reactor Bastion | Defensa estratégica con torretas mejorables y cuatro oleadas |
| Echo Temple | Tres cámaras de puzles de empuje con deshacer |
| Gravity Shift | Plataformas con inversión de gravedad, tres sectores |
| Signal Raid | Galería de tiro con blancos temporales y gestión de munición |

Además, **Pulse Court** es una arena aparte para dos personas conectadas al mismo servidor.

## Progresión y herramientas

- 26 insignias de logros, incluidas dos secretas.
- 80 medallas: bronce, plata, oro y platino por cada una de las 20 máquinas. Los niveles se calculan a partir de partidas, récords y victorias.
- Liga por décadas: tres máquinas sorteadas (70s, 80s, 90s), una partida por máquina. Los resultados se normalizan y el torneo conserva su historial local.
- Taller: editor 17 × 11 con muros, salida, entrada, trampas y núcleos. Validador de conectividad, pruebas jugables gratuitas, guardado local y exportación/importación JSON.
- Controles táctiles, teclado y mandos estándar. WASD/flechas y Espacio/Z, X/Mayús; P/Esc pausa. En Iron Circuit local: J1 WASD + Z/X; J2 IJKL + U/O; también dos mandos.
- Fondos y hojas de sprites originales; recursos WebP optimizados. Efectos de sonido sintetizados opcionales. La banda sonora musical completa está pendiente.

## Arquitectura

- `games.js`: ocho motores originales.
- `art.js`, `director.js`: escenas, atlas, sprites, campañas y combate.
- `expansion.js`, `elite.js`: doce motores adicionales.
- `hall.js`: proyección perspectiva, texturas, colisiones y navegación del salón 3D mediante JavaScript/Canvas, sin Unreal Engine ni WebGL.
- `app.js`, `premium.js`: interfaz, sesiones, progresión, liga y taller.
- `index.html`, `mobile.css`, `mobile.js`: edición móvil separada, con los mismos motores y progreso.
- `online.js`, `server.cjs`: cliente y servidor autoritativo de Pulse Court.
- `assets/`: once imágenes originales optimizadas.
- `engine-test.cjs`, `puzzle-test.cjs`, `app-test.cjs`, `server-test.cjs`, `mobile-test.cjs`, `mobile-browser-test.mjs`: pruebas.

No hay cuentas, publicidad, telemetría ni microtransacciones. El progreso offline se conserva en localStorage. La clasificación personal y los niveles también se guardan en localStorage. Las salas online y sus resultados están en memoria del servidor y no son persistentes.

## Desarrollo y comprobaciones

```bash
npm install
npm test
npx playwright install chromium
npm run test:mobile-browser
```

Pruebas automatizadas efectuadas: renderizado y simulación de 20 motores, estados de victoria, soluciones de Echo Temple, integración de aplicación mediante DOM simulado, taller, torneo y servidor HTTP con dos clientes.
Se ha comprobado el comportamiento de los mandos con eventos simulados; las pruebas de diseño y gestos con Chromium no han podido ejecutarse en el entorno de desarrollo por falta de un binario operativo. La validación en teléfonos físicos y el ajuste de dificultad siguen pendientes.

## Roadmap hacia 50 máquinas

1. **0.1 — Fundación**: 20 máquinas, salón 3D, liga, medallas, taller y arena en red local.
2. **0.2 — Selección arcade**: pulido artístico, animaciones, pruebas humanas, accesibilidad y 10 máquinas adicionales.
3. **0.3 — Competición**: 10 máquinas más, partidas online refinadas, persistencia y clasificación verificable.
4. **1.0 — El salón definitivo**: 50 máquinas, música original, más escenarios, torneos operativos y editor ampliado.

Cada máquina debe contar con un objetivo, controles, condiciones de victoria y derrota, puntuación, arte propio y pruebas. No se incluyen máquinas ficticias o desactivadas para alcanzar el número objetivo.
