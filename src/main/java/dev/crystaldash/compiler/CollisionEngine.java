package dev.crystaldash.compiler;

/** Deterministic collision helpers suitable for TeaVM compilation. */
public final class CollisionEngine {
    private CollisionEngine() { }

    public static boolean circlesOverlap(double ax, double ay, double ar,
                                         double bx, double by, double br) {
        double dx = ax - bx;
        double dy = ay - by;
        double radius = Math.max(0, ar) + Math.max(0, br);
        return dx * dx + dy * dy <= radius * radius;
    }

    public static double distanceSquared(double ax, double ay, double bx, double by) {
        double dx = ax - bx;
        double dy = ay - by;
        return dx * dx + dy * dy;
    }
}
