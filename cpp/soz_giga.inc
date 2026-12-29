// Söz: поиск по лучу для GigaAM RNN-T со словарём пользователя, уверенностью слов и запасными вариантами.
// Вставляется в конец decoder.cpp сценарием patch_giga.py; звук уже закодирован, поэтому повторный проход почти ничего не стоит.
namespace {
struct SozState { std::vector<float> h, c, g; };             // g: проекция предиктора
struct SozHyp { std::vector<int> tok, fr; std::vector<float> lp; float score = 0; std::shared_ptr<SozState> st; int ctx = 0; };
std::string soz_esc(const std::string & s) { std::string o; for (unsigned char c : s) { if (c == '"' || c == '\\') { o += '\\'; o += (char) c; } else if (c < 32) o += ' '; else o += (char) c; } return o; }
}  // namespace

float soz_blank_cost = 0;   // штраф за молчание: на живой речи луч слишком охотно пропускает слова
std::string soz_decode(const HostDecoderWeights & host, const GigaamHParams & hp, const transcribe::Tokenizer & tk, const float * encoded, int T, const char * phrases, float bias, int beam, int n_alts) {
    const int H = hp.pred_hidden, D = hp.enc_d_model, J = hp.joint_hidden, N = hp.joint_n_classes, blank = N - 1;
    static const void * owner = nullptr; static soz::Pieces pc;
    if (owner != &host) { pc = {}; for (int i = 0; i < std::min(tk.n_tokens(), blank); i++) if (!tk.is_strippable_special(i)) pc.add(tk.token(i), i); owner = &host; }
    soz::Bias B;
    if (phrases && bias > 0) {
        std::string l; std::vector<std::vector<int>> seen;
        auto put = [&](const std::string & s) { std::vector<int> t; if (pc.phrase(s, t) && t.size() < 24 && std::find(seen.begin(), seen.end(), t) == seen.end()) { seen.push_back(t); B.add(t, bias); } };
        for (const char * p = phrases;; p++) { if (*p && *p != '\n') { l += *p; continue; } if (!l.empty()) { put(l); put(soz::fold(l, false)); put(soz::fold(l, true)); l.clear(); } if (!*p) break; }
        B.build();
    }
    std::vector<float> ep((size_t) T * J), gates(4 * H), in(H), join(J), lg(N);
    for (int t = 0; t < T; t++) matvec_add(host.joint_enc_w.data(), host.joint_enc_b.data(), encoded + (size_t) t * D, J, D, ep.data() + (size_t) t * J);
    auto next = [&](const SozState * a, int tok) {
        auto s = std::make_shared<SozState>(); s->h.resize(H); s->c.resize(H); s->g.resize(J); static const std::vector<float> zero(4096, 0.f);
        if (tok < 0) std::fill(in.begin(), in.end(), 0.f); else std::memcpy(in.data(), host.pred_embed.data() + (size_t) tok * H, H * sizeof(float));
        lstm_step(in.data(), a ? a->h.data() : zero.data(), a ? a->c.data() : zero.data(), host.lstm_Wx[0].data(), host.lstm_Wh[0].data(), host.lstm_b[0].data(), H, s->h.data(), s->c.data(), gates.data());
        matvec_add(host.joint_pred_w.data(), host.joint_pred_b.data(), s->h.data(), J, H, s->g.data()); return s;
    };
    auto same = [](const SozHyp & a, const SozHyp & b) { return a.tok.size() == b.tok.size() && a.tok == b.tok; };
    auto push = [&](std::vector<SozHyp> & v, SozHyp && h) { for (auto & o : v) if (same(o, h)) { const float a = std::max(o.score, h.score), b = std::min(o.score, h.score); if (h.score > o.score) o = std::move(h); o.score = a + std::log1p(std::exp(b - a)); return; } v.push_back(std::move(h)); };
    const auto better = [](const SozHyp & a, const SozHyp & b) { return a.score > b.score; };
    struct Cand { float s, lp; int hyp, tok; };
    std::vector<SozHyp> cur(1); cur[0].st = next(nullptr, -1);
    for (int t = 0; t < T; t++) {
        std::vector<SozHyp> done, act = std::move(cur); const float * e = ep.data() + (size_t) t * J;
        for (int sym = 0; !act.empty(); sym++) {
            std::vector<Cand> cand;
            for (int k = 0; k < (int) act.size(); k++) {
                auto & y = act[k];
                for (int j = 0; j < J; j++) { const float v = e[j] + y.st->g[j]; join[j] = v > 0 ? v : 0; }
                matvec_add(host.joint_out_w.data(), host.joint_out_b.data(), join.data(), N, J, lg.data());
                float m = lg[0]; for (int i = 1; i < N; i++) m = std::max(m, lg[i]);
                double z = 0; for (int i = 0; i < N; i++) { const float d = lg[i] - m; if (d > -16) z += std::exp(d); } const float lse = m + (float) std::log(z);
                const float lb = lg[blank] - lse, lnb = std::log(std::max(1e-6f, 1 - std::exp(lb)));   // уверенность в куске, если слово здесь есть
                if (sym < 5 && lb < -1e-4f) {
                    const float cut = m - 9;
                    for (int i = 0; i < blank; i++) if (lg[i] > cut) { float d = 0; if (!B.empty()) B.step(y.ctx, i, &d); cand.push_back({y.score + lg[i] - lse + d, lg[i] - lse - lnb, k, i}); }
                }
                SozHyp z2 = y; z2.score += lb - soz_blank_cost; push(done, std::move(z2));
            }
            std::sort(done.begin(), done.end(), better); if ((int) done.size() > beam) done.resize(beam);
            const float floor = (int) done.size() == beam ? done.back().score : done[0].score - 12;
            std::sort(cand.begin(), cand.end(), [](const Cand & a, const Cand & b) { return a.s > b.s; });
            std::vector<SozHyp> na;
            for (auto & c : cand) { if ((int) na.size() >= beam || c.s <= floor) break;
                SozHyp y = act[c.hyp]; float d = 0; if (!B.empty()) y.ctx = B.step(y.ctx, c.tok, &d); y.score = c.s; y.tok.push_back(c.tok); y.fr.push_back(t); y.lp.push_back(c.lp); y.st = next(act[c.hyp].st.get(), c.tok); push(na, std::move(y)); }
            act = std::move(na);
        }
        cur = std::move(done);
    }
    if (!B.empty()) for (auto & y : cur) y.score -= B.held(y.ctx);
    std::sort(cur.begin(), cur.end(), better);
    auto words = [&](const SozHyp & y) {
        std::string o = "["; std::string w; int a = 0, b = 0; float p = 0; char q[80];
        auto flush = [&] { if (w.empty()) return; snprintf(q, sizeof q, "\",\"a\":%d,\"b\":%d,\"p\":%.3f}", a * 40, (b + 1) * 40, std::exp(p)); o += (o.size() > 1 ? ",{\"t\":\"" : "{\"t\":\"") + soz_esc(w) + q; w.clear(); };
        for (size_t i = 0; i < y.tok.size(); i++) {
            std::string s = tk.is_strippable_special(y.tok[i]) ? "" : tk.token(y.tok[i]); bool sp = s.compare(0, 3, "\xe2\x96\x81") == 0 || (!s.empty() && s[0] == ' ');
            if (sp) { flush(); s.erase(0, s[0] == ' ' ? 1 : 3); p = 0; a = y.fr[i]; } else if (w.empty()) { p = 0; a = y.fr[i]; }
            for (size_t k; (k = s.find("\xe2\x96\x81")) != std::string::npos;) s.replace(k, 3, " ");
            bool alnum = false; for (unsigned char c : s) if (c >= 0xC3 || (c < 128 && std::isalnum(c))) alnum = true;
            w += s; b = y.fr[i]; if (alnum) p = std::min(p, y.lp[i]);
        }
        flush(); return o + "]";
    };
    std::string o = "{\"words\":" + words(cur[0]) + ",\"alts\":[";
    for (int i = 1; i < (int) cur.size() && i <= n_alts; i++) { char q[40]; snprintf(q, sizeof q, "%s{\"d\":%.2f,\"words\":", i > 1 ? "," : "", cur[i].score - cur[0].score); o += q + words(cur[i]) + "}"; }
    return o + "]}";
}
