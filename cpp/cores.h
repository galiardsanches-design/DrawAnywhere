// Söz: закрепление потока за быстрыми ядрами. Общее для всех трёх библиотек
#pragma once
#include <algorithm>
#include <cstdio>
#include <sched.h>
#include <vector>
namespace soz {
inline int cpu_caps(std::vector<long> & cap) {
    long mx = 0;
    for (int i = 0; i < 64; i++) {
        char p[96]; long v = 0;
        snprintf(p, sizeof p, "/sys/devices/system/cpu/cpu%d/cpufreq/cpuinfo_max_freq", i);
        FILE * h = fopen(p, "r");
        if (!h) { snprintf(p, sizeof p, "/sys/devices/system/cpu/cpu%d/cpu_capacity", i); h = fopen(p, "r"); }
        if (!h) break;
        if (fscanf(h, "%ld", &v) != 1) v = 0;
        fclose(h);
        // ёмкость ядра точнее частоты, если доступна
        snprintf(p, sizeof p, "/sys/devices/system/cpu/cpu%d/cpu_capacity", i);
        if (FILE * g = fopen(p, "r")) { long q; if (fscanf(g, "%ld", &q) == 1 && q > 0) v = q; fclose(g); }
        cap.push_back(v); mx = std::max(mx, v);
    }
    return (int) mx;
}

inline int pin_big() {
    std::vector<long> cap; long mx = cpu_caps(cap);
    if (mx <= 0) return 0;
    cpu_set_t set; CPU_ZERO(&set); int big = 0;
    for (size_t i = 0; i < cap.size(); i++) if (cap[i] * 10 >= mx * 9) { CPU_SET(i, &set); big++; }
    if (big == 0 || big == (int) cap.size() || sched_setaffinity(0, sizeof set, &set) != 0) return 0;
    return big;
}

inline void unpin() {
    cpu_set_t set; CPU_ZERO(&set);
    for (int i = 0; i < 64; i++) CPU_SET(i, &set);
    sched_setaffinity(0, sizeof set, &set);
}
}
