// Söz: быстрый движок (TinyASR), язык, паузы. Без Android, чтобы проверять на компьютере
#pragma once
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <vector>
#include "cores.h"
#include "engine.h"
#include "tinyasr.h"
#include "tinylid.h"

namespace soz {

// Подобрано на склеенных живых записях трёх языков (bench/mix.py)
struct Tune {
    float min_s = 4.f;        // короче этого кусок не режем: язык по нему слышен плохо
    float merge_s = 14.f;    // соседние куски одного языка склеиваем до этой длины
    float keep = 0.5f, keep_short = 0.6f;   // увереннее этого — меняем язык записи
    float live = 0.65f, commit = 0.75f;     // то же в диктовке: в начале реплики и на готовой фразе
    float sure = 0.97f;      // ниже этой уверенности язык перепроверяем по тексту
    float blank = 1.0f;      // цена молчания в поиске по лучу: без неё на живой речи теряются слова
    float first = 1.7f;      // столько секунд речи ждём до первой проверки
};
extern Tune tune;

struct Wd { std::string t; int a, b; float p; };   // слово, миллисекунды от начала записи, уверенность
std::string join(const std::vector<Wd> & w);

struct Fast {                              // модели из APK, грузятся по мере надобности
    std::string dir, err;
    std::string vad_bytes;
    TinylidModel * lid = nullptr;
    std::map<std::string, tinyasr_models *> m;   // пакет -> модель
    std::mutex mu;
    int threads = 1;
    bool init(const std::string & d, int thr);
    tinyasr_models * get(const std::string & lang);
    // Какой из языков звучит; "" если речи нет
    std::string detect(const float * pcm, int n, const std::string & cand, float * p);
    // То же, но спорные случаи между казахским и русским решает сам текст: казахский пакет понимает оба языка,
    // и в казахской речи он пишет ә, ғ, қ, ң, ө, ұ, ү, і, а в русской нет
    std::string settle(const float * pcm, int n, const std::string & cand, float * p);
    std::vector<Wd> once(const std::string & lang, const float * pcm, int n, int beam, const std::string & lex = "", float bias = 0);
    ~Fast();
};

// Тихую запись делаем громче по ходу дела: иначе пропадают целые фразы. Громкую не трогаем
struct Gain {
    float env = 0, g = 1; std::vector<float> o;
    const float * run(const float * x, int n);
};

// Режет поток на куски речи по паузам
struct Chunker {
    whisper_vad_context * v;
    float min_s, max_s;
    std::vector<float> rest;               // неполный кадр VAD
    long pos = 0;                          // обработано отсчётов
    bool speech = false;
    long start = -1, last_voice = -1, from = 0;
    long best_cut = -1; float best_p = 2;  // самое тихое место во второй половине длинного куска
    explicit Chunker(whisper_vad_context * c, float mn, float mx) : v(c), min_s(mn), max_s(mx) { whisper_vad_reset_state(v); }
    void push(const float * x, int n, std::vector<Span> & out);
    void finish(std::vector<Span> & out);
private:
    void frame(float p, std::vector<Span> & out);
    void emit(long a, long b, std::vector<Span> & out);
};

struct Piece { long a, b; std::string lang, text; float p = 1; bool dirty = true, done = false; std::vector<Wd> ws; };

// Расшифровка записи по мере поступления звука
struct FilePass {
    Gain gain; Fast & f; std::string mode;            // "auto" или код языка
    Chunker ch;
    std::vector<float> buf; long buf0 = 0; // звук, который ещё понадобится
    std::vector<Piece> pieces;
    tinyasr_file * t = nullptr; std::string cur; long t0 = 0, fed = 0; size_t first = 0, routed = 0;
    std::string cand;
    int beam = 4;
    std::string lex; float bias = 0;       // словарь пользователя: слово на строке
    FilePass(Fast & f, whisper_vad_context * v, const std::string & mode, const std::string & cand);
    ~FilePass() { if (t) tinyasr_file_free(t); }
    void push(const float * x, int n);
    void finish();
    std::string events();                  // JSON изменившихся кусков
private:
    void route(const std::vector<Span> & s, bool last);
    void drain();
    void close();
};

// Живая диктовка
struct Live {
    Gain gain; Fast & f; whisper_vad_context * v; std::string mode, cand, lang;
    tinyasr_session * s = nullptr;
    std::vector<float> turn; long turn0 = 0, sess0 = 0, now = 0;  // звук, ещё не ставший готовым текстом
    // Готовая фраза: что услышал движок и что получилось со словарём (для мягкого словаря; решает приложение)
    struct Said { std::vector<Wd> w, x; };
    std::vector<Said> commit; std::vector<Wd> partial;
    std::string soft; float soft_bias = 0;
    float level = 0, lang_p = 0;
    std::string lex; float bias = 0;
    bool low;
    // Реплика: речь между паузами длиннее 0,6 с
    std::vector<float> rest; bool talk = false; long utt = -1, voice = -1; int spoken = 0, checked = 0;
    Live(Fast & f, whisper_vad_context * v, const std::string & mode, const std::string & cand, const std::string & first, bool low, const std::string & lex = "", float bias = 0);
    ~Live() { if (s) tinyasr_session_free(s); }
    void push(const float * x, int n);
    void finish();
    std::string events();
private:
    void open(long at);
    void take(const char * json);
    void add(const std::vector<Wd> & w, long a, long b);
    void hear(const float * x, int n);
    void check();
    std::vector<Wd> whole(const std::string & lang, long a, long b);
};

std::string esc(const std::string & s);
}

namespace soz {
// Любая частота и число каналов -> 16 кГц моно, потоком
struct Resampler {
    int in, ch, half; double step, pos; std::vector<float> h, tab; static const int PH = 256;
    Resampler(int rate, int channels);
    void push(const short * x, int frames, std::vector<float> & out);
    void finish(std::vector<float> & out);
};
}
