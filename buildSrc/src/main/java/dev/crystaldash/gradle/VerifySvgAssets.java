package dev.crystaldash.gradle;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

import org.gradle.api.DefaultTask;
import org.gradle.api.GradleException;
import org.gradle.api.file.DirectoryProperty;
import org.gradle.api.provider.Property;
import org.gradle.api.tasks.Input;
import org.gradle.api.tasks.InputDirectory;
import org.gradle.api.tasks.PathSensitive;
import org.gradle.api.tasks.PathSensitivity;
import org.gradle.api.tasks.TaskAction;

/** Verifies the repository's checked-in SVG asset library. */
public abstract class VerifySvgAssets extends DefaultTask {

    @InputDirectory
    @PathSensitive(PathSensitivity.RELATIVE)
    public abstract DirectoryProperty getSvgDirectory();

    @Input
    public abstract Property<Integer> getExpectedCount();

    @TaskAction
    public void verifyAssets() throws IOException {
        Path root = getSvgDirectory().get().getAsFile().toPath();
        if (!Files.isDirectory(root)) {
            throw new GradleException("SVG asset directory does not exist: " + root);
        }

        List<Path> svgFiles;
        try (Stream<Path> paths = Files.walk(root)) {
            svgFiles = paths
                    .filter(Files::isRegularFile)
                    .filter(path -> path.getFileName().toString()
                            .toLowerCase(java.util.Locale.ROOT).endsWith(".svg"))
                    .sorted()
                    .toList();
        }

        int expected = getExpectedCount().get();
        if (svgFiles.size() != expected) {
            throw new GradleException(
                    "Expected " + expected + " SVG assets, found " + svgFiles.size());
        }

        for (Path svg : svgFiles) {
            if (Files.size(svg) == 0) {
                throw new GradleException("SVG asset is empty: " + root.relativize(svg));
            }
        }

        getLogger().lifecycle(
                "Verified " + svgFiles.size() + " non-empty SVG assets in " + root);
    }
}
