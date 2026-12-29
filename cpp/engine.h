// Söz: общий для приложения и замеров слой над whisper.cpp
#pragma once
#include <atomic>
#include <functional>
#include <string>
#include <vector>
#include "whisper.h"

namespace soz {

struct Opts {
    int threads = 4;
    std::vector<std::string> langs;      // разрешённые языки; один = без определения
    int ctx_margin = -1;                 // -1: окно 30 с целиком; иначе длина речи + запас (в кадрах по 20 мс)
    int beam = 1;
    std::string prompt;
    std::atomic<bool> * cancel = nullptr;
};

struct Seg { int a, b; std::string text; };   // сотые доли секунды

struct Tok { std::string t; float p; };         // слово и самая слабая его часть

struct Result {
    std::vector<Seg> segs;
    std::vector<Tok> words;
    int code = 0;
    std::string text, lang;
    float lang_p = 1.f, no_speech = 0.f, avg_p = 0.f;
    double enc_ms = 0, dec_ms = 0;
};

struct Span { int a, b; };               // отсчёты 16 кГц

double now_ms();
whisper_context * load(const std::string & path, bool flash);
Result run(whisper_context * c, const float * pcm, int n, const Opts & o);

// Режет запись на куски речи: по паузам, не длиннее max_s
std::vector<Span> split(whisper_vad_context * v, const float * pcm, int n, float min_s, float max_s);

// Фразы, которые Whisper выдумывает на тишине и музыке
bool is_phantom(const std::string & text);
}
