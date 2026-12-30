package dev.crystaldash.compiler;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/** Regression tests for the deterministic Java game-engine helpers. */
final class EngineTest {

    @Test
    void scoreCalculationsClampAndRejectInvalidAwards() {
        assertEquals(15, ScoreEngine.award(10, 5));
        assertEquals(0, ScoreEngine.award(-10, 5));
        assertEquals(Integer.MAX_VALUE,
                ScoreEngine.award(Integer.MAX_VALUE - 1, 100));
        assertEquals(12, ScoreEngine.best(8, 12));
        assertEquals(0, ScoreEngine.best(-4, -2));
        assertThrows(IllegalArgumentException.class,
                () -> ScoreEngine.award(10, -1));
    }

    @Test
    void circleCollisionIncludesTouchingEdgesAndClampsNegativeRadii() {
        assertTrue(CollisionEngine.circlesOverlap(0, 0, 5, 10, 0, 5));
        assertFalse(CollisionEngine.circlesOverlap(0, 0, 4, 10, 0, 5));
        assertTrue(CollisionEngine.circlesOverlap(0, 0, -10, 0, 0, 1));
        assertEquals(25, CollisionEngine.distanceSquared(0, 0, 3, 4), 1.0e-12);
    }

    @Test
    void playerMovementNormalizesDiagonalInput() {
        assertEquals(1,
                PlayerEngine.move(0, 0, 1, 1, 60, 1.0 / 60.0));
        assertEquals(7, PlayerEngine.move(3, 4, 0, 0, 10, 1));
        assertEquals(5, PlayerEngine.applyDamage(5, -2));
        assertEquals(2, PlayerEngine.applyDamage(5, 3));
        assertTrue(PlayerEngine.canCollect(0, 0, 3, 4, 5));
        assertFalse(PlayerEngine.canCollect(0, 0, 3, 4, 4));
    }

    @Test
    void crystalValuesAreBoundedAndPhasesWrap() {
        assertEquals(10, CrystalEngine.collectValue(-3, 10));
        assertEquals(50, CrystalEngine.collectValue(9, 10));
        assertEquals(0, CrystalEngine.collectValue(3, -10));
        assertEquals(Integer.MAX_VALUE,
                CrystalEngine.collectValue(5, Integer.MAX_VALUE));
        assertEquals(Math.PI, CrystalEngine.nextPhase(3 * Math.PI, 0), 1.0e-12);
        assertEquals(0.65, CrystalEngine.glow(0), 1.0e-12);
    }

    @Test
    void enemyHealthMovementAndScoringAreDeterministic() {
        assertEquals(3, EnemyEngine.nextHealth(4, 1));
        assertEquals(0, EnemyEngine.nextHealth(4, 10));
        assertEquals(5, EnemyEngine.velocityX(10, 20, 5, false), 1.0e-12);
        assertEquals(-5, EnemyEngine.velocityX(10, 20, 5, true), 1.0e-12);
        assertEquals(0, EnemyEngine.velocityY(10, 10, 5, false), 1.0e-12);
        assertEquals(0, EnemyEngine.velocityX(10, 20, -5, false), 1.0e-12);
        assertEquals(120, EnemyEngine.scoreForDefeat(100, 3));
    }

    @Test
    void levelProgressionStaysWithinConfiguredBounds() {
        assertEquals(10, LevelEngine.crystalCount(1));
        assertEquals(16, LevelEngine.crystalCount(4));
        assertEquals(2, LevelEngine.slimeCount(0));
        assertEquals(7, LevelEngine.slimeCount(100));
        assertEquals(28, LevelEngine.slimeSpeed(10, 2), 1.0e-12);
    }

    @Test
    void particleLifetimeDampingAndOpacityStayBounded() {
        assertEquals(59, ParticleEngine.remaining(60, 1.0 / 60.0));
        assertEquals(0, ParticleEngine.remaining(2, 1));
        assertEquals(50, ParticleEngine.damp(100, 0.5, 1.0 / 60.0), 1.0e-12);
        assertEquals(1, ParticleEngine.opacity(0, 10), 1.0e-12);
        assertEquals(0.5, ParticleEngine.opacity(5, 10), 1.0e-12);
        assertEquals(0, ParticleEngine.opacity(2, 0), 1.0e-12);
    }

    @Test
    void archetypeStatsWrapIndexesIntoValidRanges() {
        assertEquals(32, ArchetypeEngine.count());
        assertEquals(2, ArchetypeEngine.stat(7, 3));
        assertEquals(2, ArchetypeEngine.stat(39, 3));
        assertTrue(ArchetypeEngine.stat(-1, 1) >= 48);
        assertTrue(ArchetypeEngine.stat(-1, 1) <= 198);
    }

    @Test
    void compilerEntryPointInitializesReachabilityCheck() {
        CrystalDashCompiler.main(new String[0]);
        assertTrue(CrystalDashCompiler.getBootCheck() > 0);
    }
}
