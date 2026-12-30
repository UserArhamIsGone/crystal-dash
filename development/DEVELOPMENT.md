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
│   └── src/main/java/dev/crystaldash/gradle/
├── config/checkstyle/checkstyle.xml
├── development/DEVELOPMENT.md
├── gradle/
│   ├── coverage.gradle.kts
│   ├── java.gradle.kts
│   ├── libs.versions.toml
│   ├── quality.gradle.kts
│   ├── testing.gradle.kts
│   ├── gradle-daemon-jvm.properties
│   └── wrapper/
├── gradlew
├── gradlew.bat
├── build.gradle.kts
├── settings.gradle.kts
├── gradle.properties
├── src/main/java/dev/crystaldash/compiler/
├── src/test/java/dev/crystaldash/compiler/EngineTest.java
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

The wrapper verifies the Gradle distribution using its SHA-256 checksum.

### Testing and code quality

The project uses JUnit Jupiter 6.1.3 for regression tests, JaCoCo 0.8.16 for test coverage, and Checkstyle 14.6.0 for Java source checks.

Run the tests:

```bash
./gradlew test
```

Run Checkstyle:

```bash
./gradlew checkstyleMain checkstyleTest
```

Generate coverage:

```bash
./gradlew coverage
```

The HTML coverage report is written to `build/reports/jacoco/test/html/index.html`. Test reports are written to `build/reports/tests/test/`.

The normal `check` lifecycle runs tests, Checkstyle, coverage generation, and SVG asset verification.

### TeaVM WebAssembly build

The TeaVM plugin compiles Java sources from `src/main/java` to the WebAssembly GC target. The build packages the result at `wasm/classes.wasm`.

```bash
./gradlew packageClassesWasm
```

The package target defaults to 2,300,000 bytes. The packaging task validates the WebAssembly v1 header and appends a valid, non-executable custom section to preserve that package size. The padding does not add executable game features.

### Individual verification tasks

```bash
./gradlew verifySvgAssets
./gradlew check
./gradlew clean build
```

The SVG verification task expects 204 non-empty SVG files by default. Set `-PcrystalDash.svg.expectedCount=...` when the asset library intentionally changes.

## Gradle Configuration Files

- `build.gradle.kts`: Main project plugins, versions, Java targets, and task wiring.
- `gradle/libs.versions.toml`: Central dependency and tool versions.
- `gradle/java.gradle.kts`: Java compiler and Javadoc configuration.
- `gradle/testing.gradle.kts`: JUnit Platform and test-report settings.
- `gradle/coverage.gradle.kts`: JaCoCo report and coverage task.
- `gradle/quality.gradle.kts`: Checkstyle report configuration.
- `config/checkstyle/checkstyle.xml`: Java import-quality rules.
- `buildSrc/`: Configuration-cache-compatible WASM packaging and SVG verification tasks.
- `gradle.properties`: Gradle daemon, parallel execution, build cache, and configuration cache settings.
- `gradle/gradle-daemon-jvm.properties`: Java 21 daemon runtime requirement.
- `gradle/wrapper/`: Wrapper JAR and checksum-pinned Gradle distribution.
- `.github/workflows/teavm-build.yml`: Wrapper validation, tests, quality checks, artifact verification, and report uploads.

## Editing the Game

| File | Purpose |
|---|---|
| `game.js` | Gameplay, physics, enemies, collisions, and game logic |
| `style.css` | Interface styling and responsive layout |
| `index.html` | Main game page and asset loading |
| `assets/` | Game artwork and graphics |
| `src/main/java/` | Java source compiled by TeaVM |
| `src/test/java/` | Java engine regression tests |
| `wasm/` | WebAssembly resources |

## GitHub Pages

The game is hosted using GitHub Pages.

Live URL: https://userarhamisgone.github.io/crystal-dash/

## Contributing

- Preserve existing gameplay systems.
- Keep the pixel-art rendering crisp.
- Avoid unnecessary external dependencies.
- Maintain keyboard and Makey Makey compatibility.
- Add regression tests when changing Java engine behavior.
- Keep Java imports clean.
- Ensure new assets load correctly.
- Keep the game playable in fullscreen.

## License

Apache License 2.0. See [LICENSE](LICENSE) for the complete license text.

---

**Crystal Dash Development Project**

Created and maintained by **UserArhamIsGone**.
