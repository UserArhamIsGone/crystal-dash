# Crystal Dash — Scratch Edition

This folder contains the editable Scratch 3 build guide for the browser game.

## Stage
Create these variables for all sprites:
- `Score`
- `Lives`

On the Stage:
- When green flag clicked
  - set `Score` to 0
  - set `Lives` to 3
  - broadcast `Start`

## Player sprite
Use a small blue circular character costume.

- When I receive `Start`
  - show
  - go to x: 0 y: 0
  - forever
    - if key `right arrow` pressed: change x by 5
    - if key `left arrow` pressed: change x by -5
    - if key `up arrow` pressed: change y by 5
    - if key `down arrow` pressed: change y by -5
    - if touching `Slime` and not recently hit:
      - change `Lives` by -1
      - wait 1 second
    - if `Lives` = 0: broadcast `Game Over`

## Crystal sprite
Use a cyan diamond costume.

- When I receive `Start`
  - show
  - go to a random position
  - forever
    - if touching `Player`
      - change `Score` by 1
      - play sound `pop`
      - go to a random position
    - if `Score` = 10: broadcast `Level Clear`

## Slime sprite
Use a purple blob costume.

- When I receive `Start`
  - show
  - go to a random position
  - forever
    - point towards `Player`
    - move 2 steps
    - if on edge, bounce

## Game Over and Level Clear
On the Stage:
- When I receive `Game Over`
  - say `Game over! Click the green flag to try again.`
  - stop all
- When I receive `Level Clear`
  - say `Level clear! You collected all 10 crystals!`
  - stop all

## Controls
Arrow keys move the player. Collect 10 crystals and avoid the slime.

> This is a Scratch block-by-block build specification, not an exported `.sb3` project file yet.