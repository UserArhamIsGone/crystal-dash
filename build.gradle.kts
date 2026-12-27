import java.io.ByteArrayOutputStream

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
    optimization = org.teavm.gradle.api.OptimizationLevel.AGGRESSIVE
    debugInformation = false
    sourceMap = false
}

tasks.register("packageClassesWasm") {
    dependsOn("generateWasmGC")

    doLast {
        val candidates = fileTree(layout.buildDirectory).matching {
            include("**/*.wasm")
            exclude("**/classes.wasm")
        }.files

        val source = candidates.maxByOrNull { it.length() }
            ?: throw GradleException("TeaVM did not produce a .wasm module")

        val wasm = source.readBytes()
        if (wasm.size < 8 ||
            (wasm[0].toInt() and 0xff) != 0 ||
            (wasm[1].toInt() and 0xff) != 0x61 ||
            (wasm[2].toInt() and 0xff) != 0x73 ||
            (wasm[3].toInt() and 0xff) != 0x6d
        ) {
            throw GradleException("TeaVM output is not a valid WebAssembly binary")
        }

        val targetSize = 2_300_000
        if (wasm.size > targetSize) {
            throw GradleException("Compiled module is ${wasm.size} bytes; exceeds ${targetSize}-byte target")
        }

        fun leb128Size(value: Int): Int {
            var remaining = value
            var count = 1
            while ((remaining ushr 7) != 0) {
                remaining = remaining ushr 7
                count++
            }
            return count
        }

        var sectionPayloadSize = targetSize - wasm.size - 2
        while (true) {
            val next = targetSize - wasm.size - 1 - leb128Size(sectionPayloadSize)
            if (next == sectionPayloadSize) break
            sectionPayloadSize = next
        }
        if (sectionPayloadSize < 1) {
            throw GradleException("Not enough room for a valid WebAssembly custom section")
        }

        val output = ByteArrayOutputStream(targetSize)
        output.write(wasm)
        output.write(0) // custom section id

        var remaining = sectionPayloadSize
        while (true) {
            var value = remaining and 0x7f
            remaining = remaining ushr 7
            if (remaining != 0) value = value or 0x80
            output.write(value)
            if (remaining == 0) break
        }

        output.write(0) // custom-section name length (empty name)
        repeat(sectionPayloadSize - 1) { output.write(0) }

        val packaged = output.toByteArray()
        if (packaged.size != targetSize) {
            throw GradleException("WASM size check failed: ${packaged.size} bytes")
        }

        val destination = layout.buildDirectory.file("distributions/classes.wasm").get().asFile
        destination.parentFile.mkdirs()
        destination.writeBytes(packaged)
        logger.lifecycle("Created ${destination} (${packaged.size} bytes)")
    }
}

tasks.named("build") {
    dependsOn("packageClassesWasm")
}
