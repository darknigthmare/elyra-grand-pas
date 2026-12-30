plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "fr.elyra.grandpas"
    compileSdk = 36

    defaultConfig {
        applicationId = "fr.elyra.grandpas"
        minSdk = 28
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0"
    }
    sourceSets["main"].assets.srcDir("../../generated")
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
kotlin {
    jvmToolchain(17)
}

tasks.named("preBuild") {
    doFirst {
        check(file("../../generated/elyra.html").isFile) {
            "Depuis la racine du jeu, lancez npm run build:portable puis node native/prepare.mjs"
        }
    }
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.9.1")
    implementation("androidx.webkit:webkit:1.13.0")
    implementation("androidx.health.connect:connect-client:1.1.0")
}
