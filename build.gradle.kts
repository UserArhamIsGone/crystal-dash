plugins {
    java
    id("org.teavm") version "0.17.0"
}

group = "dev.crystaldash"
version = "1.0.0"

repositories { mavenCentral() }

java {
    toolchain { languageVersion.set(JavaLanguageVersion.of(21)) }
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
        def candidates = fileTree(layout.buildDirectory).matching {
            include "**/*.wasm"
            exclude "**/classes.wasm"
        }.files
        if (candidates.isEmpty()) {
            throw new GradleException("TeaVM did not produce a .wasm module")
        }
        def source = candidates.sort { a, b -> a.length() <=> b.length() }.last()
        byte[] wasm = source.bytes
        if (wasm.length < 8 || wasm[0] != 0 || wasm[1] != 0x61 ||
            wasm[2] != 0x73 || wasm[3] != 0x6d) {
            throw new GradleException("TeaVM output is not a valid WebAssembly binary")
        }
        final long target = 2300000L
        if (wasm.length > target) {
            throw new GradleException("Compiled module is ${wasm.length} bytes; exceeds 2,300,000-byte target")
        }
        long payload = target - wasm.length
        int lebBytes
        while (true) {
            long v = payload
            lebBytes = 1
            while ((v >>>= 7) != 0) lebBytes++
            long next = target - wasm.length - 1 - lebBytes
            if (next == payload) break
            payload = next
        }
        if (payload < 1) throw new GradleException("Not enough room for a valid padding section")
        def out = new ByteArrayOutputStream()
        out.write(wasm)
        out.write(0) // custom section id
        long v = payload
        while (true) {
            int b = (int)(v & 0x7f)
            v >>>= 7
            out.write(v == 0 ? b : (b | 0x80))
            if (v == 0) break
        }
        out.write(0) // empty custom-section name
        for (long n = 1; n < payload; n++) out.write(0)
        byte[] packaged = out.toByteArray()
        if (packaged.length != target) throw new GradleException("WASM packaging size check failed: ${packaged.length}")
        def destination = layout.buildDirectory.file("distributions/classes.wasm").get().asFile
        destination.parentFile.mkdirs()
        destination.bytes = packaged
        logger.lifecycle("Created ${destination} (${packaged.length} bytes)")
    }
}

tasks.named("build") { dependsOn("packageClassesWasm") }
