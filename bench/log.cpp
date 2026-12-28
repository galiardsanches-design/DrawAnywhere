// Заглушки: статической программе для проверки на ARM не нужны ни журнал Android, ни загрузка библиотек
#define W extern "C" __attribute__((weak))
W int __android_log_print(int, const char *, const char *, ...) { return 0; }
W int __android_log_write(int, const char *, const char *) { return 0; }
W int dladdr(const void *, void *) { return 0; }
W void * dlopen(const char *, int) { return nullptr; }
W void * dlsym(void *, const char *) { return nullptr; }
W int dlclose(void *) { return 0; }
W char * dlerror() { return nullptr; }
