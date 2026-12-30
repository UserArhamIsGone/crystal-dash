# Crystal Dash

A pixel-art 2D platform game featuring crystal collecting, enemy mobs, lava hazards, treasure chests, and Makey Makey support.

## Development

Crystal Dash is developed as a browser-based platformer using HTML, CSS, and JavaScript.

**Repository:** [UserArhamIsGone/crystal-dash](https://github.com/UserArhamIsGone/crystal-dash)

**Live game:** [Play Crystal Dash](https://userarhamisgone.github.io/crystal-dash/)

## Features

- Pixel-art graphics and animations
- Side-scrolling platform gameplay
- Crystal collection and scoring
- Ten-heart health system
- Enemy mobs with wandering AI
- Lava hazards that damage the player and eliminate mobs
- Treasure chests and collectible items
- Checkpoints
- Sword combat
- Speed potions and food
- Fullscreen mode
- FPS counter and F3 debug overlay
- Makey Makey controller support

## Controls

| Input | Action |
|---|---|
| A | Move left |
| D | Move right |
| SPACE | Jump |
| Arrow Left / Right | Move |
| X | Attack with sword |
| E | Open nearby chest / use speed potion |
| Q | Eat food |
| F3 | Toggle debug information |
| P | Pause |
| ESC | Pause / exit fullscreen |

## Project Structure

\`\`\`text
crystal-dash/
├── assets/
│   ├── player.svg
│   ├── heart-full.svg
│   ├── heart-empty.svg
│   └── ...
├── src/
│   └── main/java/dev/crystaldash/compiler/
├── wasm/
│   └── classes.wasm
├── .github/
│   └── workflows/
│       └── teavm-build.yml
├── build.gradle.kts
├── settings.gradle.kts
├── gradle.properties
├── index.html
├── style.css
└── game.js
\`\`\`

## Game Systems

### Player

The player can move, jump, collect crystals, use items, and fight enemies.

### Enemy AI

Enemies wander across the level with changing directions and movement speeds. They can encounter lava and be eliminated by it.

### Lava

Lava pools are positioned along the grassy ground. Contact damages the player and eliminates enemies that touch the hazard.

### Health

The player has ten hearts. Food items can restore health.

### Crystal Collection

Collect crystals to increase the score and progress toward completing the level.

### Treasure Chests

Treasure chests contain useful items, including weapons, food, and speed potions.

## Development Setup

The browser game can be run by opening \`index.html\` in a modern browser. No Node.js installation is required for the basic browser game.

### TeaVM WebAssembly build

The TeaVM build compiles the Java sources in \`src/main/java\` to a WebAssembly GC module.

**Requirements:** JDK 21 and Gradle 9.8.1 or a compatible newer Gradle release.

Build the project:

\`\`\`bash
gradle clean build
\`\`\`

Build only the WebAssembly artifact:

\`\`\`bash
gradle packageClassesWasm
\`\`\`

The generated TeaVM module is packaged at \`wasm/classes.wasm\`. The packaging task validates the WebAssembly v1 header and keeps the repository artifact at exactly 2,300,000 bytes by appending a valid custom section. This padding does not add executable game features.

The GitHub Actions workflow runs the same Gradle build and verifies the generated artifact.

## Editing the Game

| File | Purpose |
|---|---|
| \`game.js\` | Gameplay, physics, enemies, collisions, and game logic |
| \`style.css\` | Interface styling and responsive layout |
| \`index.html\` | Main game page and asset loading |
| \`assets/\` | Game artwork and graphics |
| \`src/main/java/\` | Java source compiled by TeaVM |
| \`wasm/\` | WebAssembly resources |

## GitHub Pages

The game is hosted using GitHub Pages.

Every update to the published branch can trigger a new deployment.

Live URL:

https://userarhamisgone.github.io/crystal-dash/

## Contributing

When developing Crystal Dash:

- Preserve existing gameplay systems.
- Keep the pixel-art rendering crisp.
- Avoid unnecessary external dependencies.
- Maintain keyboard and Makey Makey compatibility.
- Test enemy movement and hazard collisions.
- Ensure new assets load correctly.
- Keep the game playable in fullscreen.

## License

Apache License 2.0.

See [LICENSE](LICENSE) for the complete license text.

---

**Crystal Dash Development Project**

Created and maintained by **UserArhamIsGone**.
