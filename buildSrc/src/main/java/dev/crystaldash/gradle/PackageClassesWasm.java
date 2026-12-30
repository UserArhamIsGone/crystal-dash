package dev.crystaldash.gradle;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.util.Arrays;

import org.gradle.api.DefaultTask;
import org.gradle.api.GradleException;
import org.gradle.api.file.RegularFileProperty;
import org.gradle.api.provider.Property;
import org.gradle.api.tasks.Input;
import org.gradle.api.tasks.InputFile;
import org.gradle.api.tasks.OutputFile;
import org.gradle.api.tasks.PathSensitive;
import org.gradle.api.tasks.PathSensitivity;
import org.gradle.api.tasks.TaskAction;

/**
 * Packages TeaVM's WebAssembly GC output as wasm/classes.wasm.
 *
 * This task uses managed Gradle properties instead of capturing build-script
 * objects, making it compatible with the Gradle configuration cache.
 */
public abstract class PackageClassesWasm extends DefaultTask {

    @InputFile
    @PathSensitive(PathSensitivity.NONE)
    public abstract RegularFileProperty getInputWasm();

    @OutputFile
    public abstract RegularFileProperty getOutputWasm();

    @Input
    public abstract Property<Integer> getTargetSize();

    @TaskAction
    public void packageWasm() throws IOException {
        File source = getInputWasm().get().getAsFile();
        byte[] wasm = Files.readAllBytes(source.toPath());

        byte[] expectedHeader = new byte[] {
            0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00
        };
        if (wasm.length < expectedHeader.length ||
                !Arrays.equals(Arrays.copyOf(wasm, expectedHeader.length), expectedHeader)) {
            throw new GradleException("TeaVM output is not a valid WebAssembly v1 module");
        }

        // Keep the historical 2.3 MB package size with a valid custom section.
        // The custom section is non-executable and adds no game functionality.
        int targetSize = getTargetSize().get();
        if (targetSize < 16) {
            throw new GradleException("WASM target size must be at least 16 bytes");
        }
        if (wasm.length > targetSize - 3) {
            throw new GradleException(
                    "Compiled module is " + wasm.length +
                    " bytes; it exceeds the " + targetSize + "-byte package target");
        }

        int sectionPayloadSize = targetSize - wasm.length - 2;
        while (true) {
            int next = targetSize - wasm.length - 1 - leb128Size(sectionPayloadSize);
            if (next == sectionPayloadSize) {
                break;
            }
            sectionPayloadSize = next;
        }
        if (sectionPayloadSize < 1) {
            throw new GradleException("Not enough room for a valid WebAssembly custom section");
        }

        ByteArrayOutputStream output = new ByteArrayOutputStream(targetSize);
        output.write(wasm);
        output.write(0); // Custom section ID.
        writeLeb128(output, sectionPayloadSize);
        output.write(0); // Empty custom-section name.
        for (int i = 1; i < sectionPayloadSize; i++) {
            output.write(0);
        }

        byte[] packaged = output.toByteArray();
        if (packaged.length != targetSize) {
            throw new GradleException(
                    "WASM size check failed: " + packaged.length + " bytes");
        }

        File destination = getOutputWasm().get().getAsFile();
        File parent = destination.getParentFile();
        if (parent != null) {
            Files.createDirectories(parent.toPath());
        }
        Files.write(destination.toPath(), packaged);
        getLogger().lifecycle(
                "Created " + destination + " (" + packaged.length + " bytes)");
    }

    private static int leb128Size(int value) {
        int remaining = value;
        int count = 1;
        while ((remaining >>> 7) != 0) {
            remaining >>>= 7;
            count++;
        }
        return count;
    }

    private static void writeLeb128(ByteArrayOutputStream output, int value) {
        int remaining = value;
        while (true) {
            int next = remaining & 0x7f;
            remaining >>>= 7;
            if (remaining != 0) {
                next |= 0x80;
            }
            output.write(next);
            if (remaining == 0) {
                return;
            }
        }
    }
}
