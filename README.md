# Crystal Dash

A small arcade game that runs directly in the browser. No build tools or dependencies are required.

## Play

Open [the game](https://userarhamisgone.github.io/crystal-dash/) after enabling GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main` → `/ (root)`).

You can also open `index.html` locally in a modern browser.

## How to play

- Move with **WASD** or the **arrow keys**.
- Collect every glowing crystal to clear the arena.
- Avoid the purple slimes. Each collision costs one life.
- Press **Space** to pause or resume.
- On touchscreens, use the on-screen directional controls.

## Features

- Title, level-clear, and game-over screens
- Increasing difficulty across levels
- Score, lives, level, and locally saved best score
- Sound effects with a mute toggle
- Responsive layout and touch controls

## Files

- `index.html` — page structure
- `style.css` — interface and responsive styling
- `game.js` — gameplay, rendering, controls, and progression

Made for fun.

## WebAssembly and IndexedDB

- `wasm/` contains 17 compiled WebAssembly modules (`.wasm`) and their matching WebAssembly Text (`.wat`) sources. The browser loader initializes the modules without a build step.
- `local-storage/` contains 81 JSON store descriptors plus the IndexedDB bootstrap. The browser creates the database and its object stores on first launch.
- Best-score data is saved in IndexedDB, with `localStorage` retained as a compatibility fallback.
- WebAssembly Text files are source files; the browser loads the compiled `.wasm` binaries.
