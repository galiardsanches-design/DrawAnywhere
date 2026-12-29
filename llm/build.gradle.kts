plugins { id("com.android.library") }
val abi = (findProperty("abi") as String?) ?: "arm64-v8a"
// Подсказки к словам: llama.cpp со своей версией ggml, поэтому тоже отдельно
android {
    namespace = "app.soz.llm"
    compileSdk = 36
    ndkVersion = (findProperty("ndk") as String?) ?: "28.2.13676358"
    defaultConfig { minSdk = 29; ndk { abiFilters += abi }; externalNativeBuild { cmake { arguments += listOf("-DANDROID_STL=c++_static", "-DCMAKE_BUILD_TYPE=Release") + if (hasProperty("ccache")) listOf("-DCMAKE_C_COMPILER_LAUNCHER=ccache", "-DCMAKE_CXX_COMPILER_LAUNCHER=ccache") else emptyList() } } }
    externalNativeBuild { cmake { path = file("src/main/cpp/CMakeLists.txt") } }
    buildTypes { create("check") { initWith(getByName("release")) } }
}
