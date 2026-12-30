import dev.crystaldash.gradle.PackageClassesWasm
import dev.crystaldash.gradle.VerifySvgAssets
import org.gradle.api.tasks.compile.JavaCompile
import org.gradle.api.tasks.javadoc.Javadoc
import org.gradle.api.tasks.testing.Test
import org.gradle.api.tasks.wrapper.Wrapper
import org.gradle.testing.jacoco.tasks.JacocoReport

plugins {
    java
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

tasks.withType<JavaCompile>().configureEach {
    options.encoding = "UTF-8"
    options.release.set(21)
}

tasks.withType<Javadoc>().configureEach {
    options.encoding = "UTF-8"
    isFailOnError = true
}

tasks.withType<Test>().configureEach {
    useJUnitPlatform()
    testLogging {
        events("passed", "skipped", "failed")
    }
    reports {
        junitXml.required.set(true)
        html.required.set(true)
    }
}

jacoco {
    toolVersion = libs.versions.jacoco.get()
}

tasks.named<JacocoReport>("jacocoTestReport") {
    dependsOn(tasks.test)
    reports {
        xml.required.set(true)
        html.required.set(true)
        csv.required.set(false)
    }
}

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
