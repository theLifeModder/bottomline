import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val versionInfo = Properties().apply {
    rootProject.file("version.properties").inputStream().use { load(it) }
}

android {
    namespace = "com.androidbutbetter.bottomline"
    compileSdk = 34
    defaultConfig {
        applicationId = namespace
        minSdk = 26
        targetSdk = 34
        versionCode = versionInfo.getProperty("VERSION_CODE").toInt()
        versionName = versionInfo.getProperty("VERSION_NAME")
    }
    val devKey = rootProject.file(".signing/dev.jks")
    if (devKey.exists()) {
        signingConfigs.getByName("debug") {
            storeFile = devKey
            keyAlias = "dev"
            storePassword = "android"
            keyPassword = "android"
        }
    }
}
