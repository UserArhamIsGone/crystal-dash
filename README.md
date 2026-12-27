# Crystal Dash — 16-bit Platform Adventure

A browser-first, side-scrolling platform game with a retro 16-bit console-era presentation.

## Play

- **Run:** Left / Right arrows or A / D
- **Jump:** Z, Space, or Up
- **Pause:** P, Escape, or the Pause button\n- **Fullscreen:** Full Screen button\n- **Debug overlay:** F3 (shows live FPS and Java 21 TeaVM build target)
- **Touch:** on-screen left, right, and jump buttons
- **Gamepad:** left stick / D-pad to move; A or D-pad Up to jump

Collect crystals, jump across floating platforms, stomp slimes from above, avoid touching enemies from the side, and reach the golden flag at the end of the stage. Falling or taking a hit costs one life.

## Features

- Side-scrolling camera and multi-screen level
- Pixel-art tile platforms, parallax mountains, clouds, and scenery
- Platform physics with gravity, variable jump height, coyote time, and jump buffering
- Patrol enemies that can be stomped
- Collectible crystals, score, lives, a midpoint checkpoint, and increasingly challenging stage progression
- Keyboard, touch, and gamepad input
- Best-score persistence through localStorage and optional IndexedDB
- Live FPS counter, F3 debug panel, and fullscreen mode\n- Responsive layout and reduced-motion support

## Run

Open `index.html` in a modern browser or publish the repository root with GitHub Pages. The gameplay runs in JavaScript; optional WebAssembly modules load independently and are not required to play.
