// pipe <модели> <vad.bin> <wav> file|live auto|ru|kk|en [thr]  — проверка сборки кусков и языков
#include "pipeline.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
int main(int argc, char ** v) {
    whisper_log_set([](ggml_log_level, const char *, void *) {}, nullptr);
    std::ifstream f(v[3], std::ios::binary); std::string s((std::istreambuf_iterator<char>(f)), {});
    size_t d = s.find("data"); const int16_t * x = (const int16_t *) (s.data() + d + 8); size_t n = (s.size() - d - 8) / 2;
    std::vector<float> pcm(n); for (size_t i = 0; i < n; i++) pcm[i] = x[i] / 32768.f;
    if (const char * t = getenv("TUNE")) sscanf(t, "%f,%f,%f,%f,%f,%f,%f,%f", &soz::tune.min_s, &soz::tune.merge_s, &soz::tune.keep, &soz::tune.keep_short, &soz::tune.live, &soz::tune.commit, &soz::tune.first, &soz::tune.sure);
    soz::Fast F; if (!F.init(v[1], argc > 6 ? atoi(v[6]) : 1)) { puts(F.err.c_str()); return 1; }
    auto vp = whisper_vad_default_context_params(); vp.n_threads = 1; auto * vad = whisper_vad_init_from_file_with_params(v[2], vp);
    double t0 = soz::now_ms();
    if (!strcmp(v[4], "file")) {
        soz::FilePass p(F, vad, v[5], "ru,kk,en");
        for (size_t i = 0; i < n; i += 8000) { p.push(pcm.data() + i, std::min<size_t>(8000, n - i)); p.events(); }
        p.finish();
        for (auto & q : p.pieces) printf("%6.1f–%6.1f %s %.2f %s\n", q.a / 16000., q.b / 16000., q.lang.c_str(), q.p, q.text.c_str());
    } else {
        soz::Live p(F, vad, v[5], "ru,kk,en", "ru", argc > 7); std::string last;
        for (size_t i = 0; i < n; i += 1600) { p.push(pcm.data() + i, std::min<size_t>(1600, n - i)); std::string e = p.events(); e = e.substr(0, e.rfind(",\"level"));
            if (e != last) printf("%5.1f %s\n", (i + 1600) / 16000., e.c_str()); last = e; }
        p.finish(); printf("end %s\n", p.events().c_str());
    }
    printf("%s %.1f c звука за %.1f c %s\n", v[4], n / 16000., (soz::now_ms() - t0) / 1000, F.err.c_str());
}
