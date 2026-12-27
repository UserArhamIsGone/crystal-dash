plugins {
    java
    id("org.teavm") version "0.17.0"
}

group = "dev.crystaldash"
version = "1.0.0"

repositories {
    mavenCentral()
}

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(21))
    }
}

teavm.wasmGC {
    mainClass = "dev.crystaldash.compiler.CrystalDashCompiler"
    optimization = org.teavm.gradle.api.OptimizationLevel.ADVANCED
    debugInformation = true
    sourceMaps = true
}

tasks.named("build") {
    dependsOn("generateWasmGC")
}
