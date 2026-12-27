package dev.crystaldash.compiler;

/** Deterministic player movement and damage rules. */
public final class PlayerEngine {
    private PlayerEngine() {}
    public static int move(double x, double y, double inputX, double inputY, double speed, double dt) {
        double length = Math.sqrt(inputX * inputX + inputY * inputY);
        if (length > 1) { inputX /= length; inputY /= length; }
        double nextX = x + inputX * Math.max(0, speed) * Math.max(0, dt);
        double nextY = y + inputY * Math.max(0, speed) * Math.max(0, dt);
        return (int)Math.round(Math.abs(nextX) + Math.abs(nextY));
    }
    public static int applyDamage(int health, int damage) {
        return Math.max(0, health - Math.max(0, damage));
    }
    public static boolean canCollect(double px, double py, double cx, double cy, double radius) {
        return CollisionEngine.distanceSquared(px, py, cx, cy) <= radius * radius;
    }
}
