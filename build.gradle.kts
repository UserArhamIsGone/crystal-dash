import dev.crystaldash.gradle.PackageClassesWasm
import org.gradle.api.tasks.compile.JavaCompile
import org.gradle.api.tasks.wrapper.Wrapper

plugins {
    java
    id("org.teavm") version "0.17.1"
}

group = "dev.crystaldash"
version = "1.0.0"

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(21))
    }
}

tasks.withType<JavaCompile>().configureEach {
    options.encoding = "UTF-8"
    options.release.set(21)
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

tasks.named("build") {
    dependsOn("packageClassesWasm")
}

tasks.named<Wrapper>("wrapper") {
    gradleVersion = "9.9.4"
    distributionType = Wrapper.DistributionType.BIN
    distributionSha256Sum = "b2e9488498a2495d12f499d55c9a16fc48b1961ef051d384e13276e333de9f9b"
}
