import org.gradle.testing.jacoco.tasks.JacocoReport

tasks.named<JacocoReport>("jacocoTestReport") {
    dependsOn(tasks.test)
    reports {
        xml.required.set(true)
        html.required.set(true)
        csv.required.set(false)
    }
}

tasks.register("coverage") {
    group = "verification"
    description = "Run unit tests and generate the JaCoCo coverage reports."
    dependsOn("test", "jacocoTestReport")
}
