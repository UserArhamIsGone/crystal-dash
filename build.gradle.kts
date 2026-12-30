import dev.crystaldash.gradle.PackageClassesWasm
import dev.crystaldash.gradle.VerifySvgAssets
import org.gradle.api.tasks.wrapper.Wrapper

plugins {
    java
    checkstyle
    alias(libs.plugins.teavm)
    jacoco
}

group = "dev.crystaldash"
version = "1.0.0"

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(21))
    }
    withSourcesJar()
}

dependencies {
    testImplementation(libs.junit.jupiter)
    testRuntimeOnly(libs.junit.platform.launcher)
}

checkstyle {
    toolVersion = libs.versions.checkstyle.get()
    configFile = rootProject.file("config/checkstyle/checkstyle.xml")
    maxWarnings = 0
    isIgnoreFailures = false
}

jacoco {
    toolVersion = libs.versions.jacoco.get()
}

// Keep language compilation, tests, coverage, and style rules in separate
// Kotlin Gradle scripts so each build concern has a clear home.
apply(from = "gradle/java.gradle.kts")
apply(from = "gradle/testing.gradle.kts")
apply(from = "gradle/coverage.gradle.kts")
apply(from = "gradle/quality.gradle.kts")

teavm.wasmGC {
    mainClass = "dev.crystaldash.compiler.CrystalDashCompiler"
    targetFileName = "classes.wasm"
    optimization = org.teavm.gradle.api.OptimizationLevel.AGGRESSIVE
    debugInformation = false
    sourceMap = false
}

val generatedWasm = layout.buildDirectory.file("generated/teavm/wasm-gc/classes.wasm")
val packagedWasm = layout.projectDirectory.file("wasm/classes.wasm")
val wasmTargetBytes = providers.gradleProperty("crystalDash.wasm.targetBytes")
    .map { it.toInt() }
    .orElse(2_300_000)

tasks.register<PackageClassesWasm>("packageClassesWasm") {
    group = "build"
    description = "Compile, validate, and package the Crystal Dash WebAssembly GC module."

    dependsOn(tasks.named("generateWasmGC"))
    inputWasm.set(generatedWasm)
    outputWasm.set(packagedWasm)
    targetSize.set(wasmTargetBytes)
}

tasks.register<VerifySvgAssets>("verifySvgAssets") {
    group = "verification"
    description = "Verify the expected SVG asset library is present and non-empty."

    svgDirectory.set(layout.projectDirectory.dir("assets"))
    expectedCount.set(
        providers.gradleProperty("crystalDash.svg.expectedCount")
            .map { it.toInt() }
            .orElse(204)
    )
}

tasks.named("check") {
    dependsOn("verifySvgAssets", "jacocoTestReport")
}

tasks.named("build") {
    dependsOn("packageClassesWasm")
}

tasks.named<Wrapper>("wrapper") {
    gradleVersion = "9.9.4"
    distributionType = Wrapper.DistributionType.BIN
    distributionSha256Sum = "b2e9488498a2495d12f499d55c9a16fc48b1961ef051d384e13276e333de9f9b"
}
