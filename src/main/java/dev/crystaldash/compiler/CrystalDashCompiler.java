package dev.crystaldash.compiler;

/** TeaVM entry point. The build compiles this Java code to WebAssembly GC. */
public final class CrystalDashCompiler {
    private static int bootCheck;

    private CrystalDashCompiler() { }

    public static void main(String[] args) {
        int score = ScoreEngine.award(0, 100);
        boolean collision = CollisionEngine.circlesOverlap(0, 0, 10, 15, 0, 5);
        int crystals = LevelEngine.crystalCount(1);
        bootCheck = collision ? score + crystals : score;
    }

    /** Small health check used by the compiler's entry point. */
    public static int getBootCheck() {
        return bootCheck;
    }
}
