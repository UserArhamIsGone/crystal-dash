package dev.crystaldash.compiler;

/** Lightweight particle lifetime and damping calculations. */
public final class ParticleEngine {
    private ParticleEngine() {}
    public static int remaining(int frames, double deltaSeconds) {
        return Math.max(0, frames - (int)Math.ceil(Math.max(0, deltaSeconds) * 60));
    }
    public static double damp(double velocity, double drag, double deltaSeconds) {
        double factor = Math.pow(Math.max(0, Math.min(1, drag)), Math.max(0, deltaSeconds) * 60);
        return velocity * factor;
    }
    public static double opacity(double age, double lifetime) {
        if (lifetime <= 0) return 0;
        return Math.max(0, Math.min(1, 1 - age / lifetime));
    }
}
