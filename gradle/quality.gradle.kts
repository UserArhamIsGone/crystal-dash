import org.gradle.api.plugins.quality.Checkstyle

tasks.withType<Checkstyle>().configureEach {
    reports {
        xml.required.set(true)
        html.required.set(true)
    }
}
