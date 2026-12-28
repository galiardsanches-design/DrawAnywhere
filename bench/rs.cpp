#include "pipeline.h"
#include <cmath>
#include <cstdio>
int main() { // тон 1 кГц проходит без потерь, 11 кГц гасится
    for (int rate : {48000, 44100, 8000, 16000, 24000}) for (double hz : {1000., 11000.}) { if (hz * 2 > rate) continue;
        soz::Resampler r(rate, 2); std::vector<float> o; std::vector<short> x; int left = rate * 2, k = 0;
        while (left > 0) { int n = std::min(left, 1111); x.clear(); for (int i = 0; i < n; i++, k++) { short s = (short) (16000 * sin(2 * M_PI * hz * k / rate)); x.push_back(s); x.push_back(s); } r.push(x.data(), n, o); left -= n; }
        r.finish(o); double e = 0; for (size_t i = 2000; i < o.size() - 2000; i++) e += o[i] * o[i]; printf("%d Гц, тон %.0f: %zu отсчётов, уровень %.4f\n", rate, hz, o.size(), sqrt(2 * e / (o.size() - 4000))); }
}
