package dev.crystaldash.compiler;

/** Reachability root for Crystal Dash's TeaVM WebAssembly build. */
public final class CrystalDashCompiler {
    private static int bootCheck;
    private CrystalDashCompiler() { }

    public static void main(String[] args) {
        int score = ScoreEngine.award(0, 100);
        boolean hit = CollisionEngine.circlesOverlap(0, 0, 10, 15, 0, 5);
        int crystals = LevelEngine.crystalCount(1);
        int player = PlayerEngine.move(0, 0, 1, 0, 245, 1.0 / 60.0);
        int enemy = EnemyEngine.nextHealth(4, 1);
        int crystalValue = CrystalEngine.collectValue(2, 100);
        int particles = ParticleEngine.remaining(60, 1.0 / 60.0);
        int archetype = ArchetypeEngine.stat(7, 3);
        bootCheck = hit ? score + crystals + player + enemy + crystalValue + particles + archetype : score;
    }

    public static int getBootCheck() { return bootCheck; }
}
