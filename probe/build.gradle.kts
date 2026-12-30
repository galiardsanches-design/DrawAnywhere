// Чужое приложение для проверки VoiceService.kt: свой id, свой ключ, в готовый APK не входит
plugins { id("com.android.application") }
android {
    namespace = "app.probe"
    compileSdk = 36
    sourceSets { getByName("main").assets.srcDir("../app/src/androidTest/assets") }
    defaultConfig { applicationId = "app.probe"; minSdk = 29; targetSdk = 35; versionCode = 1; versionName = "1" }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    lint { checkReleaseBuilds = false; abortOnError = false }
}
