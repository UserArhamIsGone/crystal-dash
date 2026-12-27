package dev.crystaldash.compiler;

/** Score calculations shared by the Crystal Dash runtime. */
public final class ScoreEngine {
    private ScoreEngine() { }

    public static int award(int score, int points) {
        if (points < 0) throw new IllegalArgumentException("points must not be negative");
        long result = (long) score + points;
        return (int) Math.min(Integer.MAX_VALUE, Math.max(0, result));
    }

    public static int best(int current, int candidate) {
        return Math.max(Math.max(0, current), Math.max(0, candidate));
    }
}
