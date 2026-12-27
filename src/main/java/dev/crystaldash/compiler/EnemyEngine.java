package dev.crystaldash.compiler;

/** Enemy pursuit, evasion, and health calculations. */
public final class EnemyEngine {
    private EnemyEngine() {}
    public static int nextHealth(int health, int incomingDamage) {
        return Math.max(0, health - Math.max(0, incomingDamage));
    }
    public static double velocityX(double ex, double px, double speed, boolean evade) {
        double dx = px - ex;
        return (evade ? -1 : 1) * Math.signum(dx) * Math.max(0, speed);
    }
    public static double velocityY(double ey, double py, double speed, boolean evade) {
        double dy = py - ey;
        return (evade ? -1 : 1) * Math.signum(dy) * Math.max(0, speed);
    }
    public static int scoreForDefeat(int base, int wave) {
        return Math.max(0, base) + Math.max(0, wave - 1) * 10;
    }
}
