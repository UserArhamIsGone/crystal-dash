import org.gradle.api.tasks.testing.Test

tasks.withType<Test>().configureEach {
    useJUnitPlatform()
    testLogging {
        events("passed", "skipped", "failed")
        showStandardStreams = false
    }
    reports {
        junitXml.required.set(true)
        html.required.set(true)
    }
    maxParallelForks = 1
}
