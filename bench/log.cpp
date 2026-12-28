extern "C" { __attribute__((weak)) int __android_log_print(int, const char *, const char *, ...) { return 0; } __attribute__((weak)) int __android_log_write(int, const char *, const char *) { return 0; } }
extern "C" __attribute__((weak)) int dladdr(const void *, void *) { return 0; }
