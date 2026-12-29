plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}
val abi = (findProperty("abi") as String?) ?: "arm64-v8a"
android {
    namespace = "app.soz"
    compileSdk = 36
    ndkVersion = (findProperty("ndk") as String?) ?: "28.2.13676358"
    defaultConfig {
        applicationId = "app.soz"
        minSdk = 29
        targetSdk = 35
        versionCode = 3
        versionName = "1.2"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        ndk { abiFilters += abi }
        externalNativeBuild { cmake { arguments += listOf("-DANDROID_STL=c++_static", "-DCMAKE_BUILD_TYPE=Release") + if (hasProperty("ccache")) listOf("-DCMAKE_C_COMPILER_LAUNCHER=ccache", "-DCMAKE_CXX_COMPILER_LAUNCHER=ccache") else emptyList() } }
    }
    externalNativeBuild { cmake { path = file("src/main/cpp/CMakeLists.txt") } }
    buildTypes {
        release { isMinifyEnabled = true; isShrinkResources = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "rules.pro") }
        // Для проверок изнутри: то же самое, но с настоящими именами классов
        create("check") { initWith(getByName("release")); isMinifyEnabled = false; isShrinkResources = false; signingConfig = signingConfigs.getByName("debug") }
    }
    testBuildType = "check"
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
    androidResources { noCompress += "z" }
    packaging { resources.excludes += "/META-INF/**"; jniLibs.useLegacyPackaging = false }
    lint { checkReleaseBuilds = false; abortOnError = false }
}
dependencies {
    implementation(project(":exact"))
    implementation(project(":llm"))
    implementation(platform("androidx.compose:compose-bom:2025.10.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.animation:animation")
    implementation("androidx.activity:activity-compose:1.11.0")
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.9.4")
    implementation("androidx.savedstate:savedstate:1.3.3")
    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
    androidTestImplementation("androidx.test.uiautomator:uiautomator:2.3.0")
}
