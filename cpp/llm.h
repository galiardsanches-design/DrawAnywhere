// Söz: маленькая языковая модель. Только два умения: оценить, насколько фраза похожа на живую речь, и дописать по подсказке
#pragma once
#include <atomic>
#include <string>
#include <vector>
struct llama_model; struct llama_context;
namespace soz {
struct Llm {
    llama_model * m = nullptr; llama_context * c = nullptr; int nb = 512, nctx = 2048; std::atomic<bool> stop{false}; std::string err;
    bool load(const std::string & path, int threads, int ctx = 2048);
    // Логарифм вероятности каждого варианта: левая часть общая, правая дописывается к каждому
    std::vector<float> score(const std::string & left, const std::vector<std::string> & cand, const std::string & right);
    std::string gen(const std::string & system, const std::string & user, int max);
    ~Llm();
private:
    std::vector<int> tok(const std::string & s, bool bos, bool special);
    int feed(const std::vector<int> & t, int from, int seq, bool all);   // 0 — всё хорошо
};
}
