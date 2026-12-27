package dev.crystaldash.compiler;

/** Crystal collection, value tiers, and animation phase helpers. */
public final class CrystalEngine {
    private CrystalEngine() {}
    public static int collectValue(int tier, int baseValue) {
        int multiplier = Math.max(1, Math.min(5, tier));
        long value = (long)Math.max(0, baseValue) * multiplier;
        return (int)Math.min(Integer.MAX_VALUE, value);
    }
    public static double glow(double phase) {
        return 0.65 + Math.sin(phase * 3.0) * 0.25;
    }
    public static double nextPhase(double phase, double delta) {
        double next = phase + Math.max(0, delta);
        return next > Math.PI * 2 ? next % (Math.PI * 2) : next;
    }
}
