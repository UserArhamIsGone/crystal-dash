# Crystal Dash

A browser-first pixel-art arcade game. Open `index.html` locally or publish the repository root with GitHub Pages. No runtime package manager or external game framework is required.

## Play

- Move with **WASD**, **arrow keys**, touch controls, or a gamepad left stick.
- Collect every crystal to clear the arena.
- Avoid the slimes; collisions cost one life.
- Press **Space** or **Escape**, or use the Pause button.
- Each new level adds crystals and faster enemies.
- Your best score is saved locally, with IndexedDB as an additional save path.

## Runtime

- `index.html` — accessible game layout and controls
- `style.css` — responsive pixel-art interface
- `game.js` — deterministic frame-step gameplay, input, collision, scoring, particles, and progression
- `wasm/engine.js` — optional WebAssembly module loader with per-module fallback
- `wasm/` — WebAssembly modules and matching WAT source files
- `wasm/classes.wasm` — TeaVM-generated WebAssembly GC artifact packaged to 2,300,000 bytes by the build
- `local-storage/database.js` — IndexedDB initialization and persistence
- `local-storage/*.json` — IndexedDB store descriptors

The game remains playable if optional WebAssembly modules or IndexedDB are unavailable. JavaScript provides the gameplay fallback.

## Optional Java / TeaVM build

Requires JDK 21 and Gradle 8.14.3. Run:

```sh
gradle --no-configuration-cache packageClassesWasm
```

The GitHub Actions workflow verifies the generated file at `wasm/classes.wasm` is exactly 2,300,000 bytes and uploads it as an artifact. The padded custom section is size metadata/padding, not extra gameplay code.

## Accessibility

Keyboard focus indicators, semantic button labels, live HUD values, touch controls, and reduced-motion preferences are included.
