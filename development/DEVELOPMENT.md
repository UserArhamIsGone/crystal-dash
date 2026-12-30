# Crystal Dash

A pixel-art 2D platform game featuring crystal collecting, enemy mobs, lava hazards, treasure chests, and Makey Makey support.

## Development

Crystal Dash is a browser-based platformer using HTML, CSS, and JavaScript.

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

```text
crystal-dash/
├── .github/workflows/teavm-build.yml
├── assets/
├── buildSrc/
│   ├── build.gradle.kts
│   └── src/main/java/dev/crystaldash/gradle/PackageClassesWasm.java
├── development/DEVELOPMENT.md
├── gradle/wrapper/
│   ├── gradle-wrapper.jar
│   └── gradle-wrapper.properties
├── gradlew
├── gradlew.bat
├── build.gradle.kts
├── settings.gradle.kts
├── gradle.properties
├── src/main/java/dev/crystaldash/compiler/
├── wasm/classes.wasm
├── index.html
├── style.css
└── game.js
```

## Development Setup

The browser game can be run by opening `index.html` in a modern browser. No Node.js installation is required for the basic browser game.

### Requirements

- JDK 21
- Git (to clone the repository)
- No separately installed Gradle is required; the Gradle Wrapper downloads the pinned Gradle distribution.

### Gradle Wrapper

The repository includes the standard Gradle Wrapper for Gradle **9.9.4**.

Linux, macOS, and Codespaces:

```bash
./gradlew --version
./gradlew clean build
```

Windows:

```bat
gradlew.bat --version
gradlew.bat clean build
```

The wrapper verifies the Gradle distribution using its SHA-256 checksum. The GitHub Actions workflow also validates the wrapper JAR before building.

### TeaVM WebAssembly build

The TeaVM plugin compiles Java sources from `src/main/java` to the WebAssembly GC target. The build packages the result at `wasm/classes.wasm`.

Build only the WebAssembly artifact:

```bash
./gradlew packageClassesWasm
```

The package target defaults to 2,300,000 bytes. The packaging task validates the WebAssembly v1 header and appends a valid, non-executable custom section to preserve that package size. It does not add executable game features. The packaging logic lives in `buildSrc` as a typed Gradle task so it can be stored in the configuration cache.

To override the target size for a local build, pass:

```bash
./gradlew packageClassesWasm -PcrystalDash.wasm.targetBytes=2300000
```

## Gradle Configuration

- `build.gradle.kts`: Java 21 toolchain, TeaVM 0.17.1, WebAssembly packaging, and wrapper task configuration.
- `buildSrc/`: Configuration-cache-compatible WebAssembly packaging task.
- `settings.gradle.kts`: Plugin and dependency repositories.
- `gradle.properties`: Gradle daemon, parallel execution, build cache, and configuration cache settings.
- `gradle/gradle-daemon-jvm.properties`: Java 21 daemon runtime requirement.
- `gradle/wrapper/`: Wrapper JAR and checksum-pinned Gradle distribution.
- `.github/workflows/teavm-build.yml`: Wrapper validation, build, artifact verification, and uploads.

## Editing the Game

| File | Purpose |
|---|---|
| `game.js` | Gameplay, physics, enemies, collisions, and game logic |
| `style.css` | Interface styling and responsive layout |
| `index.html` | Main game page and asset loading |
| `assets/` | Game artwork and graphics |
| `src/main/java/` | Java source compiled by TeaVM |
| `wasm/` | WebAssembly resources |

## GitHub Pages

The game is hosted using GitHub Pages.

Live URL: https://userarhamisgone.github.io/crystal-dash/

## Contributing

- Preserve existing gameplay systems.
- Keep the pixel-art rendering crisp.
- Avoid unnecessary external dependencies.
- Maintain keyboard and Makey Makey compatibility.
- Test enemy movement and hazard collisions.
- Ensure new assets load correctly.
- Keep the game playable in fullscreen.

## License

Apache License 2.0. See [LICENSE](LICENSE) for the complete license text.

---

**Crystal Dash Development Project**

Created and maintained by **UserArhamIsGone**.
