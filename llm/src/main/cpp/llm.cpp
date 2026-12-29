#include "llm.h"
#include <algorithm>
#include <cmath>
#include "llama.h"
#pragma GCC diagnostic ignored "-Wdeprecated-declarations"
namespace soz {
static bool halted(void * d) { return ((std::atomic<bool> *) d)->load(); }
bool Llm::load(const std::string & path, int threads, int ctx) {
    static bool once = (llama_backend_init(), llama_log_set([](ggml_log_level, const char *, void *) {}, nullptr), true); (void) once;
    auto p = llama_model_default_params(); p.n_gpu_layers = 0; m = llama_model_load_from_file(path.c_str(), p); if (!m) { err = "модель не открылась"; return false; }
    auto q = llama_context_default_params(); nctx = ctx; q.n_ctx = ctx; q.n_batch = q.n_ubatch = nb; q.n_seq_max = 2; q.kv_unified = true; q.n_threads = q.n_threads_batch = threads; q.no_perf = true; q.abort_callback = halted; q.abort_callback_data = &stop;
    c = llama_init_from_model(m, q); if (!c) { err = "не хватило памяти"; return false; }
    return true;
}
Llm::~Llm() { if (c) llama_free(c); if (m) llama_model_free(m); }
std::vector<int> Llm::tok(const std::string & s, bool bos, bool special) {
    auto * v = llama_model_get_vocab(m); int n = -llama_tokenize(v, s.c_str(), s.size(), nullptr, 0, bos, special); std::vector<int> t(std::max(n, 0)); if (n > 0) llama_tokenize(v, s.c_str(), s.size(), t.data(), n, bos, special); return t;
}
int Llm::feed(const std::vector<int> & t, int from, int seq, bool all) {
    for (int i = 0; i < (int) t.size(); i += nb) {
        const int n = std::min(nb, (int) t.size() - i); llama_batch b = llama_batch_init(n, 0, 1); b.n_tokens = n;
        for (int k = 0; k < n; k++) { b.token[k] = t[i + k]; b.pos[k] = from + i + k; b.n_seq_id[k] = 1; b.seq_id[k][0] = seq; b.logits[k] = all || i + k + 1 == (int) t.size(); }
        const int e = llama_decode(c, b); llama_batch_free(b); if (e) return e;
        if (all && (int) t.size() > nb) return -99;     // варианты короче пачки, иначе их считать незачем
    }
    return 0;
}
static double lsm(const float * l, int n, int id) { float m = l[0]; for (int i = 1; i < n; i++) m = std::max(m, l[i]); double s = 0; for (int i = 0; i < n; i++) s += std::exp((double) l[i] - m); return l[id] - m - std::log(s); }
std::vector<float> Llm::score(const std::string & left, const std::vector<std::string> & cand, const std::string & right) {
    stop = false; std::vector<float> r; auto * mem = llama_get_memory(c); llama_memory_clear(mem, true); const int V = llama_vocab_n_tokens(llama_model_get_vocab(m));
    auto L = tok(left, true, false); if (L.empty()) L = tok("\n", true, false);
    if ((int) L.size() > nctx - 300) L.erase(L.begin() + 1, L.begin() + 1 + (L.size() - (nctx - 300)));
    if (feed(L, 0, 0, false)) { err = "остановлено"; return r; }
    const float * g = llama_get_logits_ith(c, -1); std::vector<float> first(g, g + V);
    for (auto & x : cand) {
        auto t = tok(x + right, false, false); if (t.empty()) { r.push_back(0); continue; } if ((int) t.size() > 250) t.resize(250);
        llama_memory_seq_rm(mem, 1, -1, -1); llama_memory_seq_cp(mem, 0, 1, -1, -1);
        double s = lsm(first.data(), V, t[0]);
        if (t.size() > 1) { std::vector<int> u(t.begin(), t.end() - 1); if (feed(u, L.size(), 1, true)) { r.clear(); err = "остановлено"; return r; } for (size_t i = 0; i + 1 < t.size(); i++) s += lsm(llama_get_logits_ith(c, (int) i), V, t[i + 1]); }
        r.push_back((float) s);
    }
    return r;
}
std::string Llm::gen(const std::string & sys, const std::string & user, int max) {
    stop = false; auto * mem = llama_get_memory(c); llama_memory_clear(mem, true); auto * v = llama_model_get_vocab(m); const int V = llama_vocab_n_tokens(v);
    const char * tp = llama_model_chat_template(m, nullptr); std::string t = tp ? tp : "", p; char d[128] = ""; llama_model_meta_val_str(m, "general.architecture", d, sizeof d); const std::string arch = d;
    // Шаблоны простые, поэтому пишем их сами и сразу выключаем «раздумья»
    if (arch == "gemma4" || t.find("<|turn>") != std::string::npos) p = "<|turn>system\n" + sys + "<turn|>\n<|turn>user\n" + user + "<turn|>\n<|turn>model\n";
    else if (arch.rfind("gemma", 0) == 0) p = "<start_of_turn>user\n" + sys + "\n\n" + user + "<end_of_turn>\n<start_of_turn>model\n";
    else p = "<|im_start|>system\n" + sys + "<|im_end|>\n<|im_start|>user\n" + user + "<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n";
    auto x = tok(p, true, true); std::string o; int pos = 0;
    if ((int) x.size() + max > nctx) return o;
    if (feed(x, 0, 0, false)) return o; pos = x.size();
    for (int k = 0; k < max; k++) {
        const float * l = llama_get_logits_ith(c, -1); int id = std::max_element(l, l + V) - l; if (llama_vocab_is_eog(v, id)) break;
        char b[256]; int n = llama_token_to_piece(v, id, b, sizeof b, 0, false); if (n > 0) o.append(b, n);
        if (feed({id}, pos++, 0, false)) break;
    }
    return o;
}
}
