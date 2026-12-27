package dev.crystaldash.compiler;

/** Compact deterministic enemy archetype stat generator. */
public final class ArchetypeEngine {
    private static final int COUNT = 32;
    private ArchetypeEngine() {}
    public static int stat(int archetype, int field) {
        int id = Math.floorMod(archetype, COUNT);
        switch (Math.floorMod(field, 6)) {
            case 0: return 1 + id % 6;                 // health
            case 1: return 48 + (id * 17) % 151;       // speed
            case 2: return 10 + id % 17;               // radius
            case 3: return 1 + id % 3;                 // damage
            case 4: return 25 + (id * 37) % 476;       // score
            default: return 35 + (id * 13) % 160;      // cooldown in hundredths
        }
    }
    public static int count() { return COUNT; }
}
