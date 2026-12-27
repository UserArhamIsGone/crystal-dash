package dev.crystaldash.compiler;

/** Level progression and difficulty values for Crystal Dash. */
public final class LevelEngine {
    private LevelEngine() { }

    public static int crystalCount(int level) {
        return 10 + Math.max(0, level - 1) * 2;
    }

    public static int slimeCount(int level) {
        return Math.min(7, Math.max(2, level + 1));
    }

    public static double slimeSpeed(double baseSpeed, int level) {
        return Math.max(0, baseSpeed) + Math.max(0, level) * 9.0;
    }
}
