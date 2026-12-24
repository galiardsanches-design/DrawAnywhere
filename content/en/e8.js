(function () {
  const { num, gcd, lcm, fr, rawfr, rd, poly, sg, pr, nice } = M;
  const st = 'e8', g = 11, s = 'Algebra', G = 'Geometry', AN = 'Calculus', PI = Math.PI, E = 1e-9;
  const one = (f, e = 1e-9) => a => Math.abs(f(a)) < e;
  const pv = (c, x) => c.reduce((q, k) => q * x + k, 0);
  const lg2 = (b, x) => Math.log(x) / Math.log(b);

  T({ id: 'kornin', st, s, g, t: 'nth roots and fractional exponents', need: ['korni2', 'stepen'], goal: 'See that a root is just a power with a fractional exponent.',
    say: R`
$\sqrt[3]{64}=4$, because $4^3=64$. An $n$th root takes you back to the base.

**An even** root works like a square root: what’s under it can’t be negative, the answer can’t be negative, and $\sqrt[4]{a^4}=|a|$. **An odd** root accepts any number: $\sqrt[3]{-8}=-2$, and $\sqrt[3]{a^3}=a$, with no absolute value.

**A fractional exponent.** What should $a^{\frac13}$ be so that the exponent rules don’t break? $\left(a^{\frac13}\right)^3=a^{1}=a$. So it’s the number whose cube is $a$, which is $\sqrt[3]a$. This gives
$$a^{\frac mn}=\sqrt[n]{a^m}$$
The denominator is the root, the numerator is the power. $8^{\frac23}=(\sqrt[3]8)^2=4$. Take the root first, and the numbers stay smaller.

A minus flips the number, as always: $16^{-\frac34}=\frac1{(\sqrt[4]{16})^3}=\frac18$.

**All the old rules still work**, so the easiest way to handle a complicated expression with roots is to rewrite it with powers:
$$\frac{\sqrt a\cdot\sqrt[3]a}{\sqrt[6]a}=a^{\frac12+\frac13-\frac16}=a^{\frac23}$$

**To compare roots,** rewrite them with the same index. $\sqrt3=\sqrt[6]{27}$, $\sqrt[3]5=\sqrt[6]{25}$, so $\sqrt3$ is larger.`,
    rule: R`$a^{\frac mn}=\sqrt[n]{a^m}$ for $a>0$. For $a,b\ge0$: $\sqrt[n]{ab}=\sqrt[n]a\sqrt[n]b$, $\sqrt[n]{\sqrt[k]a}=\sqrt[nk]a$. Always: $\sqrt[2k]{a^{2k}}=|a|$, $\sqrt[2k+1]{a^{2k+1}}=a$.`,
    ex: [{ q: '$27^{\\frac23}-\\left(\\frac1{16}\\right)^{-\\frac12}+\\sqrt[5]{-32}$', s: ['$27^{\\frac23}=3^2=9$.', '$\\left(\\frac1{16}\\right)^{-\\frac12}=16^{\\frac12}=4$.', '$\\sqrt[5]{-32}=-2$.', '$9-4-2=3$.'], a: '3' }],
    oops: ['Working out $8^{\\frac23}$ as $\\frac{8\\cdot2}3$.', 'Taking an even root of a negative number.'],
    gen: [
      r => { const b = r.p([2, 3, 4, 5]), n = r.p(b > 3 ? [2, 3] : [2, 3, 4]), m = r.p([1, 2, 3].filter(m => gcd(m, n) === 1)), k = r.i(0, 1); const v = b ** m; return { q: `$${b ** n}^{${k ? '-' : ''}\\frac{${m}}{${n}}}$`, a: k ? 1 / v : v, h: `First the ${['square', 'cube', 'fourth'][n - 2]} root, then the power ${m}.`, s: `$\\sqrt[${n}]{${b ** n}}=${b}$, $${b}^{${m}}=${v}$${k ? `, then flip it: $\\frac1{${v}}$` : ''}.`.replace('\\sqrt[2]', '\\sqrt'), v: Math.exp(Math.log(b ** n) * m / n * (k ? -1 : 1)) }; },
      r => { const n = r.p([3, 4, 5]), a = r.p(n === 5 ? [2, 3] : [2, 3, 4, 5]), neg = n % 2 && r.i(0, 1), k = r.i(2, 6), b = r.i(2, 9); return { q: `$${k}\\sqrt[${n}]{${neg ? '-' : ''}${a ** n}}+${b}$`, a: k * (neg ? -a : a) + b, h: `Which number to the power ${n} gives ${neg ? '-' : ''}${a ** n}?`, s: `$${k}\\cdot ${pr(neg ? -a : a)}+${b}=${k * (neg ? -a : a) + b}$.`, v: Math.round(k * (neg ? -1 : 1) * Math.exp(Math.log(a ** n) / n)) + b }; },
      r => { const [p, q] = [r.i(1, 5), r.p([2, 3, 4])], [m, n] = [r.i(1, 5), r.p([2, 3, 6])]; return { q: `Simplify $a^{${fr(p, q)}}\\cdot a^{${fr(m, n)}}$. Enter the exponent.`, a: p / q + m / n, h: 'Add the exponents.', s: `$${fr(p, q)}+${fr(m, n)}=${fr(p * n + m * q, q * n)}$.`, v: Math.log2(2 ** (p / q) * 2 ** (m / n)) }; }
    ],
    tasks: [
      { q: '$\\sqrt[3]{4}\\cdot\\sqrt[3]{16}$', a: 4, h: 'Put it all under one root.', s: '$\\sqrt[3]{64}=4$.', v: Math.cbrt(4) * Math.cbrt(16) },
      { q: '$\\sqrt[4]{(-3)^4}$', a: 3, h: 'It’s an even root.', s: '$|-3|=3$.', v: Math.sqrt(Math.sqrt(81)) },
      { q: 'Which is larger?', opts: ['$\\sqrt3$', '$\\sqrt[3]5$'], h: 'Rewrite both as sixth roots.', s: '$\\sqrt[6]{27}>\\sqrt[6]{25}$.', v: Math.sqrt(3) > Math.cbrt(5), l: 2 },
      { q: 'Solve: $x^4=81$', a: [-3, 3], h: 'The power is even.', s: '$x=\\pm3$.', v: V.root(x => x ** 4 - 81) },
      { q: '$\\frac{a-b}{a^{\\frac12}-b^{\\frac12}}$ when $a=9$, $b=4$', a: 5, h: '$a-b=(\\sqrt a-\\sqrt b)(\\sqrt a+\\sqrt b)$', s: '$\\sqrt9+\\sqrt4=5$.', v: (9 - 4) / (3 - 2), l: 2 }
    ] });

  T({ id: 'irrac', st, s, g, t: 'Radical equations and inequalities', need: ['kornin', 'intervaly', 'viet'], goal: 'Get rid of the root without picking up extraneous solutions.',
    say: R`
$\sqrt{x+7}=x+1$. It’s tempting to square both sides: $x+7=x^2+2x+1$, $x^2+x-6=0$, $x=2$ or $x=-3$.

Let’s check. $x=2$: $\sqrt9=3$, correct. $x=-3$: $\sqrt4=2$, but the right side is $-2$. Wrong!

**Where did the extra root come from?** The squares of $2$ and $-2$ are the same, so squaring erased the difference. That’s why you **must check** afterward.
${fig.plot({ f: [x => Math.sqrt(x + 7), x => x + 1, x => -Math.sqrt(x + 7)], x: [-7.5, 5], y: [-4.5, 5.5], p: [[2, 3, '2', [6, 16]], [-3, -2, 'extra', [10, 14], 1]] })}
**You can skip the check** if you write down a condition right away: a root is never negative, so the right side can’t be negative either.
$$\sqrt A=B\Leftrightarrow\begin{cases}A=B^2\\B\ge0\end{cases}$$

**Two roots:** leave one on the left, square, simplify, square again. **Substitution** helps when a root repeats: $x-5\sqrt x+6=0$, $t=\sqrt x$.

**Inequalities:**
- $\sqrt A<B$: you need $A\ge0$, $B>0$, and $A<B^2$, all at once;
- $\sqrt A>B$: either $B<0$ and $A\ge0$ (a root is always greater than a negative number), or $B\ge0$ and $A>B^2$.`,
    rule: R`$\sqrt A=B\Leftrightarrow A=B^2,\ B\ge0$. $\sqrt A=\sqrt B\Leftrightarrow A=B,\ A\ge0$. $\sqrt A<B\Leftrightarrow 0\le A<B^2,\ B>0$.`,
    ex: [{ q: '$\\sqrt{2x+3}-\\sqrt{x-2}=2$', s: ['$\\sqrt{2x+3}=2+\\sqrt{x-2}$. Square it: $2x+3=4+4\\sqrt{x-2}+x-2$.', '$x+1=4\\sqrt{x-2}$. Square again: $x^2+2x+1=16x-32$.', '$x^2-14x+33=0$: 3 and 11.', 'Check: $3-1=2$ and $5-3=2$. Both work.'], a: '3 and 11' }],
    oops: ['Not checking the roots.', 'Squaring a sum as if it were the sum of the squares: $(2+\\sqrt{x-2})^2\\ne4+x-2$.'],
    gen: [
      r => { const b = r.nz(-4, 5), x = r.i(Math.max(-b, -5), 8), A = (x + b) ** 2 - x; const f = z => Math.sqrt(z + A) - z - b; const rs = V.find(f, -60, 60).map(z => Math.round(z)); const ot = 1 - 2 * b - x; return { q: `$\\sqrt{x${A ? sg(A) : ''}}=x${sg(b)}$`, a: rs, h: 'Square both sides and check each root.', s: `$x^2${sg(2 * b - 1)}x${sg(b * b - A)}=0$, the candidates are $${x}$ and $${ot}$. The condition $x\\ge ${-b}$ leaves $${rs.join(';\\ ')}$.`.replace(/([+-])1x/, '$1x'), v: a => a.length === rs.length && a.every(z => z + A >= 0 && z + b >= 0 && Math.abs(z + A - (z + b) ** 2) < E) && [x, ot].every(z => a.includes(z) === (z + b >= 0)), l: 2 }; },
      r => { const a = r.i(2, 5), b = r.nz(-9, 9), n = r.i(1, 7); return { q: `$\\sqrt{${poly([a, b])}}=${n}$`, a: (n * n - b) / a, h: 'Square both sides.', s: `$${a}x=${n * n}${sg(-b)}$, $x=${fr(n * n - b, a)}$.`, v: x => Math.abs(Math.sqrt(a * x + b) - n) < 1e-9 }; }
    ],
    tasks: [
      { q: '$\\sqrt{x-4}=-3$. If there are no roots, enter “none”.', a: [], h: 'What sign can a root have?', s: 'A square root is never negative.', v: V.root(x => Math.sqrt(x - 4) + 3) },
      { q: '$x-5\\sqrt x+6=0$', a: [4, 9], h: '$t=\\sqrt x$', s: '$t=2$ or $3$.', v: V.root(x => x - 5 * Math.sqrt(x) + 6), l: 2 },
      { q: '$\\sqrt[3]{x+1}=-2$', a: -9, h: 'Cube both sides. You don’t need to check.', s: '$x+1=-8$.', v: one(x => Math.cbrt(x + 1) + 2) },
      { q: '$\\sqrt{x+2}<x$', a: { i: '(2;∞)' }, h: '$x>0$ and $x+2<x^2$', s: '$x^2-x-2>0$ and $x>0$.', v: V.ineq(x => x + 2 >= 0 && Math.sqrt(x + 2) < x - E), l: 3 },
      { q: '$(x-3)\\sqrt{x-1}\\ge0$', a: { i: '{1}∪[3;∞)' }, h: 'The root is never negative. When is it zero?', s: '$x=1$ works (0 = 0). Otherwise you need $x\\ge3$. A single point is written in curly braces.', v: V.ineq(x => x >= 1 - 1e-12 && (x - 3) * Math.sqrt(Math.max(0, x - 1)) >= -1e-12), l: 3 }
    ] });

  T({ id: 'pokaz', st, s, g, t: 'Exponential functions and equations', need: ['kornin', 'geomprog'], goal: 'Solve anything with x in the exponent.',
    say: R`
Bacteria double every hour: after $x$ hours there are $2^x$ of them. Savings, viruses, and debts grow the same way. With a base less than 1, the same law describes a drug leaving your body or tea cooling down toward room temperature.
${fig.plot({ f: [x => 2 ** x, x => .5 ** x], x: [-4, 4], y: [-1, 8], p: [[0, 1, '1', [-8, -8]]], lab: [[2.1, 6, '2ˣ', 'b1'], [-3.1, 6, '(½)ˣ', 'b2']] })}
- It’s always **positive** and never reaches zero.
- Every one of these graphs passes through $(0;1)$: $a^0=1$.
- If $a>1$, it increases; if $0<a<1$, it decreases.

**Equations.** The function only ever goes one way, so $a^x=a^y$ only when $x=y$. That means your goal is **equal bases**. $8^{x-1}=16$: $2^{3x-3}=2^4$, $x=\frac73$.

**Factor out a common factor.** $3^{x+2}-3^x=72$: $3^x(9-1)=72$, $3^x=9$, $x=2$.

**Substitution.** $4^x-6\cdot2^x+8=0$. Since $4^x=(2^x)^2$, let $t=2^x$, $t>0$: $t^2-6t+8=0$, $t=2$ or 4, $x=1$ or 2.

**Divide** if the bases are different but the exponent is the same: $3^x=5^x$, $\left(\frac35\right)^x=1$, $x=0$.

**Inequalities.** Drop the bases, but if the base is **less than 1, the sign flips**, because the function is decreasing. $\left(\frac12\right)^x>\frac18$ means $x<3$.`,
    rule: R`$a^x>0$. $a^{f}=a^{h}\Leftrightarrow f=h$. $a^{f}>a^{h}$: if $a>1$, then $f>h$; if $0<a<1$, then $f<h$.`,
    ex: [{ q: '$9^x-8\\cdot3^x-9=0$', s: ['$t=3^x>0$: $t^2-8t-9=0$.', '$t=9$ or $t=-1$. The second is impossible.', '$3^x=9$.'], a: '$x=2$' }, { q: '$0.2^{x^2-x}\\ge0.04$', s: ['$0.04=0.2^2$.', 'The base is less than 1: $x^2-x\\le2$.', '$(x-2)(x+1)\\le0$.'], a: '$[-1;2]$' }],
    oops: ['Not flipping the sign when the base is less than 1.', 'Adding exponents in a sum: $2^x+2^x=2^{x+1}$, not $2^{2x}$.', 'Multiplying a number by the base: $6\\cdot2^x\\ne12^x$.'],
    gen: [
      r => { const b = r.p([2, 3, 5]), k = r.i(2, 3), n = r.i(1, 4), x = r.i(-3, 4), a = r.nz(-4, 4); const m = k * (x + a); const M0 = Math.abs(m) > (b === 2 ? 7 : b === 3 ? 4 : 3); if (M0) return { q: `$${b}^{x${sg(a)}}=${fr(...(n >= 0 ? [b ** Math.min(n, 3)] : [1, 1]))}$`, a: Math.min(n, 3) - a, h: `Write the right side as a power of ${b}.`, s: `$x${sg(a)}=${Math.min(n, 3)}$.`, v: q => Math.abs(b ** (q + a) - b ** Math.min(n, 3)) < 1e-9 }; return { q: `$${b ** k}^{x${sg(a)}}=${m < 0 ? fr(1, b ** -m) : b ** m}$`, a: x, h: `Write everything with base ${b}.`, s: `$${b}^{${k}(x${sg(a)})}=${b}^{${m}}$, $x${sg(a)}=${x + a}$, $x=${x}$.`, v: q => Math.abs((b ** k) ** (q + a) - b ** m) < 1e-9 * Math.max(1, b ** m) }; },
      r => { const b = r.p([2, 3]), [p, q] = r.two(0, b === 2 ? 4 : 3), A = b ** p, B = b ** q; return { q: `$${b * b}^x-${A + B}\\cdot ${b}^x+${A * B}=0$`, a: [p, q], h: `Let $t=${b}^x$.`, s: `$t^2-${A + B}t+${A * B}=0$: $t=${A}$ or $t=${B}$. $x=${p}$ or $x=${q}$.`, v: V.root(x => (b ** x - A) * (b ** x - B), -8, 12), l: 2 }; },
      r => { const w = r.i(0, 1), b = r.p([2, 3, 5]), n = r.i(1, 3), a = r.nz(-5, 5), gt = r.i(0, 1); const x0 = n - a, right = !!(w ? !gt : gt); return { q: `$${w ? `\\left(\\frac1{${b}}\\right)` : b}^{x${sg(a)}}${gt ? '>' : '<'}${w ? `\\frac1{${b ** n}}` : b ** n}$`, a: { i: right ? `(${x0};∞)` : `(-∞;${x0})` }, h: w ? 'The base is less than 1: flip the sign.' : 'The base is greater than 1: the sign stays the same.', s: `$x${sg(a)}${right ? '>' : '<'}${n}$, $x${right ? '>' : '<'}${x0}$.`, v: V.ineq(x => { const d = (x + a) * (w ? -1 : 1) - n * (w ? -1 : 1); return gt ? d > E : d < -E; }), l: 2 }; }
    ],
    tasks: [
      { q: '$2^{x+3}-2^x=56$', a: 3, h: 'Factor out $2^x$.', s: '$2^x\\cdot7=56$, $2^x=8$.', v: one(x => 2 ** (x + 3) - 2 ** x - 56) },
      { q: '$5^x=-25$. If there are no roots, enter “none”.', a: [], h: 'What sign does an exponential function have?', s: 'It’s always positive.', v: V.root(x => 5 ** x + 25, -10, 10) },
      { q: 'The amount of a drug in the blood halves every 6 hours. You take 400 mg. How much is left after a full day?', a: 25, u: 'mg', h: 'Halve it four times.', s: '$400\\div16=25$.', v: 400 * .5 ** (24 / 6) },
      { q: '$2\\cdot4^x-5\\cdot6^x+3\\cdot9^x=0$', a: [0, -1], h: 'Divide by $9^x$ and let $t=\\left(\\frac23\\right)^x$.', s: '$2t^2-5t+3=0$: $t=1$ gives 0, $t=\\frac32$ gives $-1$. Check: $\\left(\\frac23\\right)^{-1}=\\frac32$.', v: V.root(x => 2 * 4 ** x - 5 * 6 ** x + 3 * 9 ** x, -8, 8), l: 3 },
      { q: '$3^{|x-1|}=9$', a: [-1, 3], h: '$|x-1|=2$', s: '$x=3$ or $-1$.', v: V.root(x => Math.abs(x - 1) - 2), l: 2 }
    ] });

  T({ id: 'logar', st, s, g, t: 'Logarithms and their properties', need: ['pokaz'], goal: 'Stop fearing logarithms: a logarithm is just an exponent.',
    say: R`
**A logarithm answers one question: what power do I need?** $\log_28$: what power of 2 gives 8? The third. That’s all there is to it.
$$\log_ab=c\Leftrightarrow a^c=b$$
$\log_{10}1000=3$, $\log_5\frac1{25}=-2$, $\log_93=\frac12$, $\log_a1=0$, $\log_aa=1$.

**Restrictions:** $b>0$ (a power is always positive), $a>0$, $a\ne1$.

**The log rules are the exponent rules read backward.** When you multiply, exponents add up, and a logarithm is an exponent. So:
$$\log_a(xy)=\log_ax+\log_ay,\quad \log_a\frac xy=\log_ax-\log_ay,\quad \log_ax^n=n\log_ax$$
All of this is for $x>0$, $y>0$.
**Changing the base:** $\log_ab=\frac{\log_cb}{\log_ca}$. This gives $\log_ab=\frac1{\log_ba}$ and $\log_{a^k}b=\frac1k\log_ab$.

**The basic identity:** $a^{\log_ab}=b$. You raised $a$ to exactly the power that gives $b$.

**Names:** $\log_{10}x$ is the common logarithm, base 10. $\ln x$ is the natural logarithm, base $e\approx2.718$.
${fig.plot({ f: [x => Math.log2(x), x => 2 ** x, x => x], x: [-3, 7], y: [-3.5, 6], lab: [[4.4, 1.5, 'log₂ x', 'b1'], [.2, 5.2, '2ˣ', 'b2']], cap: 'A logarithm is a mirror image of an exponential function' })}
**What it’s for:** a logarithm turns “how many times” into “how much more.” In a magnitude 7 earthquake, the ground shakes with 10 times the amplitude of a magnitude 6.`,
    rule: R`$a^{\log_ab}=b$; $\log_axy=\log_ax+\log_ay$; $\log_a\frac xy=\log_ax-\log_ay$; $\log_ax^n=n\log_ax$ (for $x,y>0$); $\log_ab=\frac{\log_cb}{\log_ca}$`,
    ex: [{ q: '$\\log_672-\\log_62+9^{\\log_35}$', s: ['The difference: $\\log_6\\frac{72}2=\\log_636=2$.', '$9^{\\log_35}=(3^2)^{\\log_35}=(3^{\\log_35})^2=5^2=25$.', '$2+25=27$.'], a: '27' }],
    oops: ['$\\log(x+y)=\\log x+\\log y$ is wrong. You add logarithms when the numbers are **multiplied**.', 'Working out $\\frac{\\log_28}{\\log_22}$ as $\\log_2\\frac82$. Dividing logarithms is a change of base: the answer is 3, not 2.', 'Writing $\\log_2(-4)=-2$. There’s no logarithm of a negative number.'],
    gen: [
      r => { const b = r.p([2, 3, 4, 5, 10]), n = r.i(-3, b === 2 ? 6 : b < 5 ? 4 : 3); return { q: `$\\log_{${b}} ${n < 0 ? fr(1, b ** -n) : b ** n}$`, a: n, h: `What power of ${b} gives this number?`, s: `$${b}^{${n}}=${n < 0 ? fr(1, b ** -n) : b ** n}$.`, v: Math.round(lg2(b, b ** n) * 1e9) / 1e9 }; },
      r => { const b = r.p([2, 3, 5, 6, 12]), n = r.p(b > 5 ? [1, 2] : [2, 3]), N = b ** n, k = r.i(0, 1); if (k) { const d = []; for (let i = 2; i < N; i++) if (N % i === 0 && !Number.isInteger(Math.round(lg2(b, i) * 1e9) / 1e9)) d.push(i); if (d.length) { const x = r.p(d); return { q: `$\\log_{${b}}${x}+\\log_{${b}}${N / x}$`, a: n, h: 'A sum of logarithms is the logarithm of a product.', s: `$\\log_{${b}}${N}=${n}$.`, v: Math.round((lg2(b, x) + lg2(b, N / x)) * 1e9) / 1e9 }; } } const m = r.p([3, 5, 7].filter(z => z % b)); return { q: `$\\log_{${b}}${N * m}-\\log_{${b}}${m}$`, a: n, h: 'A difference of logarithms is the logarithm of a quotient.', s: `$\\log_{${b}}${N}=${n}$.`, v: Math.round((lg2(b, N * m) - lg2(b, m)) * 1e9) / 1e9 }; },
      r => { const b = r.p([2, 3, 5]), p = r.i(1, 4), q = r.i(2, 4), m = r.p([2, 3, 5, 7]), w = r.i(0, 1); return w ? { q: `$${b ** 2}^{\\log_{${b}}${m}}$`, a: m * m, h: `$${b * b}=${b}^2$`, s: `$(${b}^{\\log_{${b}}${m}})^2=${m}^2=${m * m}$.`, v: Math.round(Math.exp(Math.log(b * b) * lg2(b, m)) * 1e6) / 1e6, l: 2 } : { q: `$\\log_{${b ** q}}${b ** p}$`, a: p / q, h: `Write both numbers as powers of ${b}.`, s: `$${b ** q}^x=${b ** p}$: $${b}^{${q}x}=${b}^{${p}}$, $x=${fr(p, q)}$.`, v: lg2(b ** q, b ** p), l: 2 }; }
    ],
    tasks: [
      { q: 'For which $x$ does $\\log_3(8-2x)$ exist?', a: { i: '(-∞;4)' }, h: 'What’s inside the logarithm must be greater than zero.', s: '$8-2x>0$, $x<4$.', v: V.ineq(x => 8 - 2 * x > E) },
      { q: '$\\log_23\\cdot\\log_38$', a: 3, h: 'Switch to one base.', s: '$\\log_23\\cdot\\frac{\\log_28}{\\log_23}=3$.', v: Math.round(lg2(2, 3) * lg2(3, 8) * 1e9) / 1e9, l: 2 },
      { q: 'You know that $\\log_52=a$. Write $\\log_540$ in terms of $a$.', a: { e: '3*a+1' }, h: '$40=8\\cdot5$', s: '$\\log_5 8+1=3a+1$.', v: () => Math.abs(lg2(5, 40) - 3 * lg2(5, 2) - 1) < E, l: 2 },
      { q: 'Which is larger: $\\log_23$ or $\\log_35$?', opts: ['$\\log_23$', '$\\log_35$'], h: 'Compare each one with 1.5.', s: '$2^{1.5}\\approx2.83<3$, so the first is greater than 1.5. $3^{1.5}\\approx5.2>5$, so the second is less.', v: lg2(2, 3) > 1.5 && lg2(3, 5) < 1.5, l: 3 },
      { q: 'Each unit of magnitude means 10 times the amplitude. How many times greater is the amplitude of a magnitude 8 earthquake than that of a magnitude 5?', a: 1000, h: '$10^{8-5}$', s: '$10^3$.', v: 10 ** 3 }
    ] });

  T({ id: 'loguravn', st, s, g, t: 'Logarithmic equations and inequalities', need: ['logar', 'intervaly'], goal: 'Solve problems with logarithms and keep the domain in mind.',
    say: R`
**The simplest kind** you solve by definition: $\log_3(x-1)=2$ means $x-1=3^2$, $x=10$.

**Equal bases:** $\log_af=\log_ah$ means $f=h$, but both must be **positive**. It’s enough to check one, since the other is equal to it.

**Combining into one logarithm.** $\log_2x+\log_2(x-2)=3$. Write down the domain right away: $x>2$. Then $\log_2(x(x-2))=3$, $x^2-2x=8$, $x=4$ or $-2$. The second one isn’t in the domain.

Why did an extra root appear? At $x=-2$ neither of the original logarithms exists, but the product of the numbers inside them, $(-2)(-4)=8$, is positive.

**Substitution:** $\log_2^2x-5\log_2x+6=0$, where $\log_2^2x$ means $(\log_2x)^2$. $t=\log_2x$ is 2 or 3, so $x=4$ or 8. Here $t$ can be anything, even negative.

**Inequalities.** A logarithm with a base greater than 1 increases, and with a base less than 1 it decreases:
- $a>1$: the sign stays the same;
- $0<a<1$: the sign **flips**;
- and what’s inside the logarithm must **always** be greater than zero.

$\log_{0.5}(x-1)>-2$: the domain is $x>1$, $-2=\log_{0.5}4$, flip the sign: $x-1<4$, $x<5$. The answer is $(1;5)$.

**Taking logarithms:** in $2^x=5$ you can’t make the bases match, so the answer stays as $x=\log_25\approx2.32$.`,
    rule: R`$\log_af=b\Leftrightarrow f=a^b$. $\log_af=\log_ah\Leftrightarrow f=h>0$. In an inequality with $a<1$, flip the sign, and always remember $f>0,\ h>0$.`,
    ex: [{ q: '$\\log_3(x+6)+\\log_3(x-2)=2$', s: ['The domain: $x>2$.', '$(x+6)(x-2)=9$, $x^2+4x-21=0$: 3 and $-7$.', 'Only 3 is in the domain. Check: $\\log_39+\\log_31=2$.'], a: '3' }],
    oops: ['Not writing down the domain and keeping an extraneous root.', '$\\log_2x^2=2\\log_2x$ loses the negative values of $x$. The correct form is $2\\log_2|x|$.'],
    gen: [
      r => { const b = r.p([2, 3, 5]), n = r.i(-1, 3), k = r.i(1, 4), a = r.nz(-9, 9); return { q: `$\\log_{${b}}(${poly([k, a])})=${n}$`, a: (b ** n - a) / k, h: `What’s inside the logarithm equals $${b}^{${n}}$.`, s: `$${poly([k, a])}=${n < 0 ? fr(1, b) : b ** n}$, $x=${n < 0 ? fr(1 - a * b, b * k) : fr(b ** n - a, k)}$.`, v: x => Math.abs(lg2(b, k * x + a) - n) < 1e-9 }; },
      r => { const b = r.p([2, 3]), [p, q] = r.two(-2, 4); const S = p + q, P = p * q; return { q: `$\\log_{${b}}^2x${S ? sg(-S) + `\\log_{${b}}x` : ''}${P ? sg(P) : ''}=0$`.replace(/([+-])1\\log/, '$1\\log'), a: [b ** p, b ** q], h: `Let $t=\\log_{${b}}x$.`, s: `$t=${p}$ or $t=${q}$, $x=${p < 0 ? fr(1, b ** -p) : b ** p}$ or $x=${q < 0 ? fr(1, b ** -q) : b ** q}$.`, v: a => a.length === 2 && a.every(x => Math.abs((lg2(b, x) - p) * (lg2(b, x) - q)) < 1e-9) && a[0] !== a[1], l: 2 }; },
      r => { const w = r.i(0, 1), b = r.p([2, 3]), n = r.i(1, 3), a = r.i(-6, 6), gt = r.i(0, 1); const N = b ** n, right = !!(w ? !gt : gt); return { q: `$\\log_{${w ? `\\frac1{${b}}` : b}}(x${a ? sg(-a) : ''})${gt ? '>' : '<'}${w ? -n : n}$`, a: { i: right ? `(${a + N};∞)` : `(${a};${a + N})` }, h: `${w ? 'The base is less than 1, so the sign flips.' : 'The sign stays the same.'} And what’s inside the logarithm must be greater than zero.`, s: `$x${a ? sg(-a) : ''}${right ? '>' : '<'}${N}$ and $x>${a}$.`, v: V.ineq(x => x > a + E && (gt ? lg2(w ? 1 / b : b, x - a) > (w ? -n : n) + E : lg2(w ? 1 / b : b, x - a) < (w ? -n : n) - E)), l: 2 }; }
    ],
    tasks: [
      { q: '$\\log_{10}(x^2-x)=\\log_{10}(3x-3)$. If there are no roots, enter “none”.', a: [3], h: '$x^2-x=3x-3$, then check that both sides are positive.', s: '$x=1$ or 3. At 1 you get $\\log_{10}0$, which doesn’t exist.', v: V.root(x => { const a = x * x - x, b = 3 * x - 3; return a > 1e-9 && b > 1e-9 ? Math.log10(a / b) : NaN; }), l: 2 },
      { q: '$3^x=7$. Write the answer using natural logarithms.', a: Math.log(7) / Math.log(3), at: '$\\log_37=\\frac{\\ln7}{\\ln3}$', in: 'ln7/ln3', h: 'Enter it like this: ln7/ln3. Find the logarithm yourself.', s: '$x=\\log_37=\\frac{\\ln7}{\\ln3}$.', v: one(x => 3 ** x - 7), l: 2 },
      { q: '$\\log_2x+\\log_4x=6$', a: 16, h: '$\\log_4x=\\frac12\\log_2x$', s: '$\\frac32\\log_2x=6$, $\\log_2x=4$.', v: one(x => lg2(2, x) + lg2(4, x) - 6), l: 2 },
      { q: '$x^{\\log_{10}x}=100x$', a: [.1, 100], h: 'Take the base 10 logarithm of both sides.', s: 'The left side becomes $\\log_{10}x\\cdot\\log_{10}x$, the right side $2+\\log_{10}x$. Let $t=\\log_{10}x$: $t^2=2+t$, $t=2$ or $-1$, $x=100$ or $0.1$.', v: a => a.length === 2 && a.every(x => Math.abs(x ** Math.log10(x) - 100 * x) < 1e-6), l: 3 },
      { q: 'A deposit grows by 10% a year. After how many full years will it have at least doubled?', a: 8, h: '$1.1^n\\ge2$', s: '$n\\ge\\log_{1.1}2\\approx7.27$, so 8.', v: (() => { let n = 0, x = 1; while (x < 2) { x *= 1.1; n++; } return n; })(), l: 2 }
    ] });

  T({ id: 'proizvexp', st, s: AN, g, t: 'The number e. Derivatives of eˣ and ln x', need: ['logar', 'issled'], goal: 'Find out what makes e better than other numbers.',
    say: R`
The more bacteria there are, the faster they multiply: the rate of growth is proportional to the amount. So the derivative of $a^x$ is $a^x$ again, multiplied by some number.
$$\frac{a^{x+h}-a^x}{h}=a^x\cdot\frac{a^h-1}{h}$$
For $2^x$ this factor is about 0.69, and for $3^x$ it’s about 1.10. Somewhere between them there’s a base for which it’s exactly **1**. That’s the number $e=2.71828\ldots$ So
$$(e^x)'=e^x$$
At every point the slope equals the height. Only $e^x$ can do that, along with $e^x$ multiplied by a number: $Ce^x$.
${fig.plot({ f: [Math.exp, x => x + 1], x: [-3, 2.4], y: [-1, 7], p: [[0, 1, 'slope 1', [10, 12]]], lab: [[1, 5.6, 'eˣ', 'b1']] })}
For any other base, the factor turns out to be $\ln a$: $(a^x)'=a^x\ln a$.

**The logarithm** is $e^x$ reflected in the line $y=x$. Where the height of the exponential is $x$, its slope is also $x$. The reflection swaps “up” and “right,” so the slope of the logarithm is the reciprocal: $(\ln x)'=\frac1x$. The farther you go, the more slowly it grows.

$(\log_ax)'=\frac1{x\ln a}$.

**Composite functions** follow the same chain rule: $(e^{3x})'=3e^{3x}$, $(\ln(x^2+1))'=\frac{2x}{x^2+1}$.

**Analyzing a function.** $f(x)=xe^{-x}$: $f'=e^{-x}-xe^{-x}=e^{-x}(1-x)$. The factor $e^{-x}$ is always positive, so the sign depends on $1-x$. The maximum is at $x=1$.`,
    rule: R`$(e^x)'=e^x$, $(a^x)'=a^x\ln a$, $(\ln x)'=\frac1x$, $(\log_ax)'=\frac1{x\ln a}$`,
    ex: [{ q: 'Find the minimum value of $f(x)=x-\\ln x$', s: ['The domain is $x>0$. $f\'=1-\\frac1x=\\frac{x-1}x$.', 'It’s negative before 1 and positive after, so this is a minimum.', '$f(1)=1-0=1$.'], a: '1' }],
    oops: ['$(e^x)\'=xe^{x-1}$. The power rule doesn’t work here: the variable is in the exponent.', '$(\\ln5x)\'=\\frac1{5x}$. The correct answer is $\\frac5{5x}=\\frac1x$.'],
    gen: [
      r => { const L = [['e^{5x}', '5e^{5x}', x => Math.exp(5 * x), x => 5 * Math.exp(5 * x), ['e^{5x}', '5xe^{5x-1}', '5e^x']], ['\\ln(3x)', '\\frac1x', x => Math.log(3 * x), x => 1 / x, ['\\frac1{3x}', '\\frac3x', '3\\ln x']], ['x^2e^x', '(x^2+2x)e^x', x => x * x * Math.exp(x), x => (x * x + 2 * x) * Math.exp(x), ['2xe^x', 'x^2e^x', '2x+e^x']], ['\\ln(x^2+4)', '\\frac{2x}{x^2+4}', x => Math.log(x * x + 4), x => 2 * x / (x * x + 4), ['\\frac1{x^2+4}', '\\frac1{2x}', '\\frac{2x+4}{x^2+4}']], ['x\\ln x', '\\ln x+1', x => x * Math.log(x), x => Math.log(x) + 1, ['\\frac1x', '\\ln x', '1']], ['2^x', '2^x\\ln2', x => 2 ** x, x => 2 ** x * Math.LN2, ['2^x', 'x2^{x-1}', '\\frac{2^x}{\\ln2}']], ['e^{-x}', '-e^{-x}', x => Math.exp(-x), x => -Math.exp(-x), ['e^{-x}', '-xe^{-x-1}', '-e^x']], ['e^{x^2}', '2xe^{x^2}', x => Math.exp(x * x), x => 2 * x * Math.exp(x * x), ['e^{x^2}', 'x^2e^{x^2-1}', 'e^{2x}']]]; const q = r.p(L); return { q: `Find the derivative: $f(x)=${q[0]}$`, opts: [`$${q[1]}$`, ...q[4].map(z => `$${z}$`)], h: 'Use the table and the chain rule.', s: `$${q[1]}$.`, v: [.5, 1.3].every(x => Math.abs(V.d(q[2], x) - q[3](x)) < 1e-4 * Math.max(1, Math.abs(q[3](x)))) }; },
      r => { const k = r.i(2, 9), c = r.nz(-6, 6); return { q: `$f(x)=${k}e^x${sg(c)}x$. Find $f'(0)$.`.replace(/([+-])1x/, '$1x'), a: k + c, h: '$e^0=1$', s: `$f'=${k}e^x${sg(c)}$, and at zero that’s $${k + c}$.`, v: Math.round(V.d(x => k * Math.exp(x) + c * x, 0) * 1e6) / 1e6 }; },
      r => { const k = r.i(1, 9), x = r.i(1, 9); return { q: `$f(x)=${k === 1 ? '' : k}\\ln x$. Find $f'(${x})$.`, a: k / x, h: '$\\frac kx$', s: `$${fr(k, x)}$.`, v: a => Math.abs(V.d(z => k * Math.log(z), x) - a) < 1e-6 }; }
    ],
    tasks: [
      { q: 'At which $x$ does $f(x)=xe^{-x}$ have its maximum?', a: 1, h: '$f\'=e^{-x}(1-x)$', s: '$x=1$.', v: x => { const f = z => z * Math.exp(-z); return f(x) > f(x + .01) && f(x) > f(x - .01); } },
      { q: 'The tangent to $y=e^x$ at $x=0$ has the form $y=kx+b$. Enter $k;b$.', a: { p: [1, 1] }, h: 'The height is 1, the slope is 1.', s: '$y=x+1$.', v: q => q.p[0] === Math.exp(0) && q.p[1] === Math.exp(0) },
      { q: 'Find the minimum value of $e^{2x}-4e^x+7$.', a: 3, h: '$t=e^x$: $t^2-4t+7$', s: '$(t-2)^2+3$, and $t=2$ is possible.', v: Math.round(Math.min(...[...Array(20001)].map((_, i) => { const t = Math.exp(i / 1e4); return t * t - 4 * t + 7; })) * 1e4) / 1e4, l: 2 },
      { q: 'On which interval is $f(x)=\\frac{\\ln x}x$ increasing? Write the start and end separated by a semicolon.', a: { p: [0, Math.E] }, in: '0; e', at: '$(0;e]$', h: '$\\frac{1-\\ln x}{x^2}\\ge0$', s: '$\\ln x\\le1$, $x\\le e$.', v: q => { const f = z => Math.log(z) / z; return f(q.p[1]) > f(q.p[1] + .01) && f(q.p[1]) > f(q.p[1] - .01) && q.p[0] === 0; }, l: 3 }
    ] });

  T({ id: 'pervoobr', st, s: AN, g, t: 'Antiderivatives and indefinite integrals', need: ['proizvexp'], goal: 'Find a function from its derivative.',
    say: R`
From distance we found speed: that’s the derivative. But what if you know the speed and need the distance? You need the **reverse operation**. A function $F$ with $F'=f$ is called an **antiderivative** of $f$.

An antiderivative of $2x$ is $x^2$. But $x^2+5$ is one too, since the derivative of a constant is zero. That’s why we write **$+C$**: the speedometer tells you how far you’ve gone, but not where you started.
$$\int f(x)\,dx=F(x)+C$$
The sign $\int$ is read “integral,” and $dx$ shows which letter we’re integrating with respect to.
**You get this table by reading the derivative table from right to left:**
${fig.table({ h: ['$f$', '$F$'], r: [['$x^n$', '$\\frac{x^{n+1}}{n+1}$'], ['$\\frac1x$', '$\\ln|x|$'], ['$e^x$', '$e^x$'], ['$a^x$', '$\\frac{a^x}{\\ln a}$'], ['$\\cos x$', '$\\sin x$'], ['$\\sin x$', '$-\\cos x$'], ['$\\frac1{\\cos^2x}$', '$\\tan x$']] })}
For a power, the exponent **goes up** by 1, and you divide by the new exponent.

**The rules:** in a sum, take each term separately. A constant factor comes out in front. If the inside is linear, $f(kx+b)$, divide by $k$: $\int\cos3x\,dx=\frac{\sin3x}3+C$, because when you check, the chain rule gives an extra 3.

**For products and quotients** there’s no easy formula. Rewrite them first: $\int\frac{x^3+2}{x}dx=\int\left(x^2+\frac2x\right)dx=\frac{x^3}3+2\ln|x|+C$.

**You can always check yourself:** differentiate your answer.

**You can find $C$** if you know a point: $F(1)=5$, plug it in.`,
    rule: R`$\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$, $n\ne-1$; $\int\frac{dx}x=\ln|x|+C$; $\int f(kx+b)\,dx=\frac1kF(kx+b)+C$`,
    ex: [{ q: 'Find the antiderivative of $f(x)=6x^2-4x+3$ whose graph passes through $(1;7)$', s: ['$F=6\\cdot\\frac{x^3}3-4\\cdot\\frac{x^2}2+3x+C=2x^3-2x^2+3x+C$.', '$F(1)=2-2+3+C=7$, $C=4$.'], a: '$2x^3-2x^2+3x+4$' }],
    oops: ['$\\int\\sin x\\,dx=\\cos x$. It needs a minus: $-\\cos x$.', 'Forgetting $+C$.', 'Integrating a product as the product of the integrals.'],
    gen: [
      r => { const n = r.i(1, 2), F = [r.nz(-4, 4), r.nz(-5, 5), r.nz(-7, 7), 0].slice(2 - n); const f = F.slice(0, -1).map((k, i) => k * (F.length - 1 - i)), x = r.i(1, 2), v = pv(F, x), c = r.i(-5, 9); return { q: `For $f(x)=${poly(f)}$, find the antiderivative with $F(0)=${c}$. What is $F(${x})$?`, a: v + c, h: 'The power goes up by 1, and you divide by it. $C$ is $F(0)$.', s: `$F(x)=${poly([...F.slice(0, -1), c])}$, $F(${x})=${v + c}$.`, v: Math.round((V.int(z => pv(f, z), 0, x) + c) * 1e6) / 1e6 }; },
      r => { const k = r.i(2, 6), L = [[`\\cos ${k}x`, `\\frac{\\sin ${k}x}{${k}}`, x => Math.cos(k * x), x => Math.sin(k * x) / k, [`\\sin ${k}x`, `${k}\\sin ${k}x`, `-\\frac{\\sin ${k}x}{${k}}`]], [`\\sin ${k}x`, `-\\frac{\\cos ${k}x}{${k}}`, x => Math.sin(k * x), x => -Math.cos(k * x) / k, [`\\frac{\\cos ${k}x}{${k}}`, `-\\cos ${k}x`, `-${k}\\cos ${k}x`]], [`e^{${k}x}`, `\\frac{e^{${k}x}}{${k}}`, x => Math.exp(k * x), x => Math.exp(k * x) / k, [`e^{${k}x}`, `${k}e^{${k}x}`, `\\frac{e^{${k}x+1}}{${k}x+1}`]], [`(x+${k})^4`, `\\frac{(x+${k})^5}{5}`, x => (x + k) ** 4, x => (x + k) ** 5 / 5, [`4(x+${k})^3`, `(x+${k})^5`, `\\frac{x^5}{5}+${k}^4`]], [`\\frac{${k}}{x}`, `${k}\\ln|x|`, x => k / x, x => k * Math.log(x), [`-\\frac{${k}}{x^2}`, `\\ln|${k}+x|`, `\\frac{${k}}{\\ln|x|}`]]]; const q = r.p(L); return { q: `$\\int ${q[0]}\\,dx$`, opts: [`$${q[1]}+C$`, ...q[4].map(z => `$${z}+C$`)], h: 'Check the options by differentiating them.', s: `The derivative of $${q[1]}$ is $${q[0]}$.`, v: [.4, .9].every(x => Math.abs(V.d(q[3], x) - q[2](x)) < 1e-4 * Math.max(1, Math.abs(q[2](x)))) }; }
    ],
    tasks: [
      { q: 'A car’s speed is $v(t)=2t+3$ m/s. How many meters does it travel in the first 4 seconds?', a: 28, u: 'm', h: '$s=t^2+3t$, $s(0)=0$', s: '$16+12=28$.', v: Math.round(V.int(t => 2 * t + 3, 0, 4) * 1e6) / 1e6 },
      { q: '$F\'(x)=\\frac1{\\sqrt x}$, $F(1)=0$. Find $F(9)$.', a: 4, h: '$x^{-\\frac12}\\to2\\sqrt x$', s: '$2\\sqrt x-2$, which is 4 at 9.', v: Math.round(V.int(x => 1 / Math.sqrt(x), 1, 9) * 1e6) / 1e6, l: 2 },
      { q: 'Why do we add $C$ to the answer?', opts: ['because the derivative of a constant is zero', 'to allow for the uncertainty', 'because $C$ is the area', 'it’s a convention with no real meaning'], h: 'Differentiate $x^2+5$ and $x^2-7$.', s: 'They all have the same derivative.' },
      { q: '$\\int\\frac{x^2-1}{x-1}dx$ for $x\\ne1$. Enter the antiderivative without $C$.', a: { e: 'x^2/2+x' }, h: 'Cancel first.', s: '$\\int(x+1)dx=\\frac{x^2}2+x$.', v: a => [.3, 2.5].every(x => Math.abs(V.d(z => M.ev(M.parse(a.e), { x: z }), x) - (x * x - 1) / (x - 1)) < 1e-6), l: 2 }
    ] });

  T({ id: 'integral', st, s: AN, g, t: 'Definite integrals, area, volume', need: ['pervoobr'], goal: 'See an integral as a sum of thin strips.',
    say: R`
You drive at a constant 60 km/h for 2 hours. The distance is $60\cdot2$, the area of the rectangle under the speed graph. But what if the speed changes? Cut the time into tiny pieces. In each piece the speed is almost constant, and the distance is a thin strip. Add up all the strips and you get the **area under the graph**. That’s an integral, and the sign $\int$ is a stretched letter S, for “sum.”
${fig.plot({ f: [x => .25 * x * x + 1], x: [-.5, 5], y: [-.5, 7], fill: [x => .25 * x * x + 1, 0, 1, 4], p: [[1, 0, 'a', [0, 16]], [4, 0, 'b', [0, 16]]] })}
**The fundamental theorem of calculus** (the Newton–Leibniz formula). The distance from $a$ to $b$ is the difference between two odometer readings. And the odometer is the antiderivative of the speed:
$$\int_a^bf(x)\,dx=F(b)-F(a)$$
$\int_1^3x^2dx=\frac{27}3-\frac13=\frac{26}3$. The constant $C$ cancels out, so we don’t write it.

**Area** is never negative, but an integral can be: below the axis it has a minus sign. So to find an area below the axis, change the sign.

**Between two graphs:** top minus bottom,
$$S=\int_a^b(f_{\text{top}}-f_{\text{bot}})\,dx$$
The limits are the points where the graphs intersect.
${fig.plot({ f: [x => x + 2, x => x * x], x: [-2.5, 3.2], y: [-1, 6], fill: [x => x + 2, x => x * x, -1, 2], p: [[-1, 1, '−1', [-8, 14]], [2, 4, '2']] })}
**The volume of a solid of revolution.** Each slice is a thin disk of radius $f(x)$ and area $\pi f^2$: $V=\pi\int_a^bf^2(x)\,dx$.`,
    rule: R`$\int_a^bf\,dx=F(b)-F(a)$. Area between graphs: top minus bottom. Volume of revolution: $\pi\int_a^bf^2dx$.`,
    ex: [{ q: 'Find the area between $y=x+2$ and $y=x^2$', s: ['They intersect where $x^2-x-2=0$: $-1$ and 2.', 'The line is on top: $\\int_{-1}^2(x+2-x^2)dx$, $F=\\frac{x^2}2+2x-\\frac{x^3}3$.', '$F(2)=2+4-\\frac83=\\frac{10}3$, $F(-1)=\\frac12-2+\\frac13=-\\frac76$.', '$\\frac{10}3+\\frac76=\\frac{27}6$.'], a: '$4.5$' }],
    oops: ['Subtracting the wrong way around: $F(a)-F(b)$.', 'Losing the minus when you plug the lower limit into parentheses.', 'Using a single integral when the graph crosses the axis, so the pieces cancel each other out.'],
    gen: [
      r => { const a = r.i(-2, 1), b = a + r.i(1, 3), c = [3 * r.nz(-2, 3), 2 * r.nz(-3, 3), r.nz(-5, 5)]; const F = x => c[0] / 3 * x ** 3 + c[1] / 2 * x * x + c[2] * x; return { q: `$\\int\\limits_{${a}}^{${b}}(${poly(c)})\\,dx$`, a: F(b) - F(a), h: `$F(x)=${poly([c[0] / 3, c[1] / 2, c[2], 0])}$`, s: `$F(${b})-F(${a})=${F(b)}-${pr(F(a))}=${F(b) - F(a)}$.`, v: Math.round(V.int(x => pv(c, x), a, b) * 1e6) / 1e6 }; },
      r => { const p = r.i(-3, 1), q = p + r.i(1, 4); const A = (q - p) ** 3 / 6; return { q: `Find the area of the region bounded by the parabola $y=${poly([1, -p - q, p * q])}$ and the $x$-axis.`, a: A, h: `The roots are $${p}$ and $${q}$. The region is below the axis, so put a minus in front.`, s: `$-\\int_{${p}}^{${q}}(${poly([1, -p - q, p * q])})dx=${fr((q - p) ** 3, 6)}$.`, v: z => Math.abs(V.int(x => -(x - p) * (x - q), p, q) - z) < 1e-6, l: 2 }; }
    ],
    tasks: [
      { q: '$\\int\\limits_0^{\\pi}\\sin x\\,dx$', a: 2, h: '$-\\cos x$', s: '$-\\cos\\pi+\\cos0=2$. The area under one hump of the wave is exactly 2.', v: Math.round(V.int(Math.sin, 0, PI) * 1e6) / 1e6 },
      { q: '$\\int\\limits_1^{e}\\frac{3}{x}dx$', a: 3, h: '$3\\ln x$', s: '$3\\ln e-3\\ln1=3$.', v: Math.round(V.int(x => 3 / x, 1, Math.E) * 1e6) / 1e6 },
      { q: 'A car is braking: $v=20-5t$ m/s. How far does it go before it stops?', a: 40, u: 'm', h: 'It stops at $t=4$.', s: '$20t-2.5t^2$ at $t=4$: $80-40=40$.', v: Math.round(V.int(t => 20 - 5 * t, 0, 4) * 1e6) / 1e6 },
      { q: 'Find the area between $y=x^2$ and $y=\\sqrt x$', a: 1 / 3, h: 'They intersect at 0 and 1, and the root is on top.', s: '$\\frac23-\\frac13=\\frac13$.', v: z => Math.abs(V.int(t => (t - t ** 4) * 2 * t, 0, 1) - z) < 1e-6, l: 2 },
      { q: 'The curve $y=\\sqrt x$ from 0 to 4 is rotated around the $x$-axis. Find the volume, with π.', a: 8 * PI, h: '$\\pi\\int_0^4x\\,dx$', s: '$\\pi\\cdot\\frac{16}2=8\\pi$.', v: z => Math.abs(PI * V.int(x => x, 0, 4) - z) < 1e-6, l: 3 },
      { q: '$\\int\\limits_0^{2\\pi}\\cos x\\,dx$', a: 0, h: 'Some parts are above the axis and some are below.', s: '$\\sin2\\pi-\\sin0=0$. The pieces canceled out, although the area isn’t zero, it’s 4.', v: Math.round(V.int(Math.cos, 0, 2 * PI) * 1e6) / 1e6, l: 2 }
    ] });

  T({ id: 'sluch', st, s: 'Probability', g, t: 'Random variables and expected value', need: ['usloveroyat', 'stat'], goal: 'Work out whether a game, insurance or a lottery is worth it.',
    say: R`
**A random variable** is a number that depends on chance: what you roll, how much you win. We describe it with a table that shows each value and its probability. The probabilities add up to **1**.

**The expected value** is the average you’ll approach if you repeat something many times. Multiply each value by its probability and add:
$$E(X)=x_1p_1+x_2p_2+\ldots+x_np_n$$
**Is it worth playing?** A ticket costs 500 ₸. Out of 1,000 tickets, one wins 200,000 and ten win 5,000 each.
${fig.table({ h: ['Winnings', '200,000', '5,000', '0'], side: 1, r: [['Probability', '0.001', '0.01', '0.989']] })}
$E=200+50+0=250$ ₸. You pay 500 and get back 250 on average. On every ticket you lose half the price. The organizer knows that.

**Variance** shows the spread: $\text{Var}(X)=E(X^2)-(E(X))^2$. Two games can have the same expected value, but in one you lose 100 at a time and in the other 100,000. It’s the same average squared deviation, worked out in a shorter way: the mean of the squares minus the square of the mean. **The standard deviation** is $\sigma=\sqrt{\text{Var}(X)}$.

**For Bernoulli trials** ($n$ attempts, probability of success $p$) you don’t need a table: $E(X)=np$, $\text{Var}(X)=np(1-p)$. Say there are 40 questions with 4 options each, and you guess every time. On average you’ll get $40\cdot\frac14=10$ right.

**The law of large numbers:** anything can happen in a single trial, but the more trials there are, the closer the average gets to $E(X)$. The larger the spread, the more trials you need. That’s how insurance companies make a living.`,
    rule: R`The sign $\sum$ means “add everything up.” $\sum p_i=1$, $E(X)=\sum x_ip_i$, $\text{Var}(X)=E(X^2)-E(X)^2$. Bernoulli: $E(X)=np$, $\text{Var}(X)=np(1-p)$.`,
    ex: [{ q: 'Find $E(X)$ and $\\text{Var}(X)$ for the number you roll on a die.', s: ['$E(X)=\\frac{1+2+3+4+5+6}6=3.5$.', '$E(X^2)=\\frac{1+4+9+16+25+36}6=\\frac{91}6$.', '$\\text{Var}(X)=\\frac{91}6-\\frac{49}4=\\frac{35}{12}$.'], a: '$E(X)=3.5$, $\\text{Var}(X)=\\frac{35}{12}\\approx2.92$' }],
    oops: ['Averaging the values without using the probabilities.', 'Expecting to roll exactly $E(X)$. There’s no 3.5 on a die, it’s an average.'],
    gen: [
      r => { const p = r.sh([[2, 3, 5], [1, 4, 5], [2, 2, 6], [3, 3, 4], [1, 2, 7]][r.i(0, 4)]), x = [r.i(-5, 0), r.i(1, 5), r.i(6, 12)]; return { q: `Find the expected value.${fig.table({ h: ['X', ...x], side: 1, r: [['p', ...p.map(z => num(z / 10))]] })}`, a: rd(x.reduce((q, z, i) => q + z * p[i] / 10, 0)), h: 'Multiply each value by its probability, then add.', s: `$${x.map((z, i) => `${pr(z)}\\cdot ${num(p[i] / 10)}`).join('+')}=${num(x.reduce((q, z, i) => q + z * p[i] / 10, 0))}$.`, v: x.reduce((q, z, i) => q + z * p[i], 0) / 10 }; },
      r => { const n = r.i(2, 20) * 10, p = r.i(1, 9) / 10, w = r.i(0, 1); return { q: `An event happens with probability ${num(p)}. The trial is repeated ${n} times. Find the ${w ? 'variance of the' : 'expected'} number of successes.`, a: rd(w ? n * p * (1 - p) : n * p), h: w ? '$np(1-p)$' : '$np$', s: `$${n}\\cdot ${num(p)}${w ? `\\cdot ${num(1 - p)}` : ''}=${num(w ? n * p * (1 - p) : n * p)}$.`, v: w ? n * p - n * p * p : p * n }; }
    ],
    tasks: [
      { q: 'The probabilities in a table are 0.2, 0.35, $p$, and 0.15. Find $p$.', a: .3, h: 'They add up to 1.', s: '$1-0.7=0.3$.', v: 1 - .2 - .35 - .15 },
      { q: 'An insurance policy costs 30,000 ₸. With probability 0.01 it pays out 2,000,000. How much does the company earn per customer on average?', a: 10000, u: '₸', h: 'What’s the expected payout?', s: '$30000-20000=10000$.', v: 30000 - .01 * 2e6, l: 2 },
      { q: 'A game: heads, +300 ₸, tails, −200 ₸. What’s the average result of one game?', a: 50, u: '₸', h: 'Take half of each.', s: '$150-100=50$.', v: (300 - 200) / 2 },
      { q: 'The expected value of $X$ is 4. What’s the expected value of $3X+5$?', a: 17, h: 'The average behaves just like the numbers themselves.', s: '$3\\cdot4+5=17$.', v: 12 + 5, l: 2 }
    ] });

  T({ id: 'komplex', st, s, g, t: 'Complex numbers (STEM track)', need: ['kvur', 'vektory'], goal: 'Find out where the square root of minus one comes from.',
    say: R`
People used to say, “$3-5$ doesn’t exist.” Then they invented negative numbers, and life got easier. It’s the same story with $\sqrt{-1}$.

Let’s call the new number $i$ and agree that $i^2=-1$. There are no other new rules, only ordinary algebra.

**A complex number** is $z=a+bi$, where $a$ is the real part and $b$ is the imaginary part. We add them like polynomials and multiply them like expressions in parentheses, but write $-1$ in place of $i^2$:
$$(2+3i)(1-4i)=2-8i+3i-12i^2=14-5i$$
**The conjugate** is $\bar z=a-bi$. The product $z\bar z=a^2+b^2$ is an ordinary number. So to divide, multiply the top and bottom by the conjugate, just as you do with roots.

**The picture.** The number $a+bi$ is the point $(a;b)$ on a plane. The absolute value $|z|=\sqrt{a^2+b^2}$ is the distance to zero, just like the usual absolute value.
${fig.plot({ x: [-3, 5], y: [-4, 4], s: [[0, 0, 3, 2], [0, 0, 3, -2, 'ds']], p: [[3, 2, '3 + 2i'], [3, -2, '3 − 2i', [8, 14]]], xn: 'Re', yn: 'Im' })}
**Multiplying by $i$** means turning by 90°. Do it twice and you’ve turned by 180°, which is multiplying by $-1$: $i^2=-1$. And two half turns bring you back to where you started, which is why a minus times a minus makes a plus.

**The powers of $i$** go in a circle: $i,-1,-i,1$. $i^{2026}$: $2026=4\cdot506+2$, so it’s $-1$.

**Quadratic equations** now always have roots. $x^2-2x+5=0$: $D=-16$, $\sqrt D=4i$, $x=1\pm2i$.`,
    rule: R`$i^2=-1$, $|a+bi|=\sqrt{a^2+b^2}$, $z\bar z=|z|^2$, $\frac{1}{a+bi}=\frac{a-bi}{a^2+b^2}$`,
    ex: [{ q: '$\\frac{5+i}{2-3i}$', s: ['Multiply by $2+3i$. The bottom is $4+9=13$.', 'The top is $10+15i+2i+3i^2=7+17i$.'], a: '$\\frac7{13}+\\frac{17}{13}i$' }],
    oops: ['Writing $i^2=1$.', 'Working out the absolute value as $a+b$.'],
    gen: [
      r => { const [a, b, c, d] = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)], w = r.i(0, 2), z = (p, q) => `${p}${q < 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}i`; const A = [[a + c, b + d], [a - c, b - d], [a * c - b * d, a * d + b * c]][w]; return { q: `$(${z(a, b)})${['+', '-', '\\cdot'][w]}(${z(c, d)})$. Enter the real and imaginary parts separated by a semicolon.`, a: { p: A }, h: w === 2 ? 'Expand the parentheses, $i^2=-1$.' : 'Take each part separately.', s: `$(${A[0]};\\ ${A[1]})$.`, v: q => { if (w < 2) return q.p[0] - a === (w ? -c : c) && q.p[1] - b === (w ? -d : d); return Math.abs(Math.hypot(...q.p) - Math.hypot(a, b) * Math.hypot(c, d)) < 1e-9 && Math.abs(Math.cos(Math.atan2(q.p[1], q.p[0]) - Math.atan2(b, a) - Math.atan2(d, c)) - 1) < 1e-9 || !q.p[0] && !q.p[1]; } }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [20, 21, 29]]), w = r.p([1, -1]), u = r.p([1, -1]); return { q: `Find $|${a * u}${w < 0 ? '-' : '+'}${b}i|$.`, a: c, h: 'It’s the distance to zero.', s: `$\\sqrt{${a * a}+${b * b}}=${c}$.`, v: Math.hypot(a, b) }; }
    ],
    tasks: [
      { q: '$i^{100}$', a: 1, h: 'The circle has four steps.', s: '$100=4\\cdot25$.', v: [1, 0, -1, 0][100 % 4] },
      { q: 'Solve $x^2+4x+13=0$. Enter the real part and the positive imaginary part separated by a semicolon.', a: { p: [-2, 3] }, h: '$D=16-52=-36$', s: '$x=\\frac{-4\\pm6i}2=-2\\pm3i$.', v: q => 2 * q.p[0] === -4 && q.p[0] ** 2 + q.p[1] ** 2 === 13, l: 2 },
      { q: '$(1+i)^2$ equals', opts: ['$2i$', '$2$', '$1+i^2$', '$0$'], h: 'The square of a sum.', s: '$1+2i-1=2i$.', v: 1 - 1 === 0 && 2 * 1 * 1 === 2 },
      { q: '$(3+2i)(3-2i)$', a: 13, h: '$z\\bar z$', s: '$9+4=13$.', v: 9 + 4 }
    ] });

  T({ id: 'difur', st, s: AN, g, t: 'Differential equations (STEM track)', need: ['integral'], goal: 'See how laws of growth are written using derivatives.',
    say: R`
In an ordinary equation you look for a number. In a differential equation you look for a **function**. You know how it changes and need to find out what it is.

**The simplest kind:** $y'=2x$. All you need is an antiderivative: $y=x^2+C$. There are infinitely many solutions, a whole family of curves. An **initial condition** picks out one of them. For example, if $y(0)=3$, then $C=3$.
${fig.plot({ f: [x => x * x + 3, x => x * x + 1, x => x * x - 1], x: [-3, 3], y: [-2, 7], p: [[0, 3, 'y(0) = 3', [10, -6]]] })}
**The main law of growth:** $y'=ky$. The rate is proportional to the amount: bacteria, savings, decay, cooling (there the “amount” is the difference from room temperature). Which function is equal to its own derivative, up to a factor? $e^{kx}$. So
$$y=Ce^{kx},\quad C=y(0)$$
If $k>0$, it grows; if $k<0$, it dies away.

**Separable equations.** Collect everything with $y$ on the left and everything with $x$ on the right, then integrate both sides. $y'=\frac xy$: $\frac{dy}{dx}=\frac xy$, $y\,dy=x\,dx$, $\frac{y^2}2=\frac{x^2}2+C$. Multiply by 2 and call the constant $C$ again: $y^2=x^2+C$. The notation $\frac{dy}{dx}$ is the same derivative $y'$: a tiny change in $y$ divided by a tiny change in $x$.

**Oscillations:** $y''=-\omega^2y$. Think of a weight on a spring: the farther it goes, the harder it’s pulled back. The solution is a wave: $y=A\cos(\omega x+\varphi)$. Check it: each derivative brings out a factor of $\omega$, and the second derivative of cosine is minus cosine. You get $y''=-\omega^2y$.

**Checking** is easy: substitute the function into the equation.`,
    rule: R`$y'=f(x)$: $y=\int f\,dx+C$. $y'=ky$: $y=Ce^{kx}$. $y''=-\omega^2y$: $y=A\cos(\omega x+\varphi)$.`,
    ex: [{ q: 'A colony grows at the rate $y\'=0.5y$, starting with 200 bacteria. How many will there be in 4 hours?', s: ['$y=Ce^{0.5t}$, $C=200$.', '$y(4)=200e^2\\approx200\\cdot7.39\\approx1478$.'], a: 'about 1,478' }],
    oops: ['Writing $y=\\frac{ky^2}2$ for $y\'=ky$. You integrate with respect to $x$, not $y$.', 'Forgetting to find $C$ from the initial condition.'],
    gen: [
      r => { const a = r.i(1, 4) * 2, b = r.nz(-5, 5), c = r.i(-5, 9), x = r.i(1, 4); return { q: `$y'=${poly([a, b])}$, $y(0)=${c}$. Find $y(${x})$.`, a: a / 2 * x * x + b * x + c, h: 'Find the antiderivative and the constant.', s: `$y=${poly([a / 2, b, c])}$, $y(${x})=${a / 2 * x * x + b * x + c}$.`, v: Math.round((V.int(z => a * z + b, 0, x) + c) * 1e6) / 1e6 }; },
      r => { const k = r.nz(-6, 6); let C; do C = r.i(2, 30); while (C === Math.abs(k)); return { q: `$y'=${k === 1 ? '' : k === -1 ? '-' : k}y$, $y(0)=${C}$. Which function works?`, opts: [`$${C}e^{${k === 1 ? '' : k === -1 ? '-' : k}x}$`, `$${k === 1 ? '' : k === -1 ? '-' : k}e^{${C}x}$`, `$e^{${k === 1 ? '' : k === -1 ? '-' : k}x}+${C}$`, `$${C}x^{${k}}$`], h: 'Check the derivative, then substitute 0.', s: `$${C}e^{${k}x}$: the derivative is the function times $${k}$.`, v: [.2, .5].every(x => Math.abs(V.d(z => C * Math.exp(k * z), x) - k * C * Math.exp(k * x)) < 1e-3 * C * Math.exp(Math.abs(k) * x)) }; }
    ],
    tasks: [
      { q: 'Which function is a solution of $y\'\'=-4y$?', opts: ['$\\sin2x$', '$e^{2x}$', '$x^2$', '$\\sin4x$'], h: 'Differentiate twice.', s: '$(\\sin2x)\'\'=-4\\sin2x$.', v: Math.abs((Math.sin(2.02) + Math.sin(1.98) - 2 * Math.sin(2)) / 1e-4 + 4 * Math.sin(2)) < 1e-2 },
      { q: '$y\'=\\frac xy$, $y(0)=3$, $y>0$. Find $y(4)$.', a: 5, h: '$y^2=x^2+C$', s: '$C=9$, $y=\\sqrt{25}=5$.', v: (() => { let y = 3; const n = 4000, h = 4 / n; for (let i = 0; i < n; i++) { const x = i * h, k1 = x / y, k2 = (x + h / 2) / (y + h * k1 / 2); y += h * k2; } return Math.round(y * 1e4) / 1e4; })(), l: 2 },
      { q: 'The amount of a substance is $y=80e^{-0.1t}$. What’s the initial mass?', a: 80, h: '$t=0$', s: '$e^0=1$.', v: 80 * Math.exp(0) },
      { q: 'A substance decays by the law $y\'=-ky$, and in 5 years its amount halved. What fraction will be left after 15 years?', a: 1 / 8, h: 'Halve it three times.', s: '$\\left(\\frac12\\right)^3$.', v: Math.exp(-Math.log(2) / 5 * 15), l: 2 }
    ] });

  T({ id: 'prizma', st, s: G, g, t: 'Prisms and parallelepipeds', need: ['stereo2', 'ploshadi'], goal: 'Find the surface area and volume of any “column.”',
    say: R`
**A prism** is a polygon dragged along a line segment. It has two identical bases, and its lateral faces are parallelograms. If you drag it straight up, it’s a **right** prism, and the lateral faces are rectangles. A **regular** prism is a right prism with a regular polygon as its base.
${fig.geo({ p: { A: [0, 0], B: [3.4, 0], C: [4.4, 1.2], K: [0, 3.2], L: [3.4, 3.2], M: [4.4, 4.4] }, s: ['AB', 'BC', 'AK', 'BL', 'CM', 'KL', 'LM', 'KM'], d: ['AC'], hide: ['A', 'B', 'C', 'K', 'L', 'M'], l: { AK: 'h' }, h: 190 })}
**The lateral area of a right prism.** Unfold the faces into a strip. You get a rectangle: its length is the **perimeter of the base**, and its width is the height. $S_{\text{lat}}=P\cdot h$. For the total area, add the two bases.

**Volume.** The bottom layer, 1 unit high, holds as many unit cubes as the area of the base. There are $h$ layers. So $V=S_{\text{base}}\cdot h$, whatever shape is at the bottom.

**An oblique prism.** Picture a stack of coins pushed to one side: the volume is the same. The formula is the same too, but $h$ is the **height**, not the length of a lateral edge. The lateral area of an oblique prism has to be worked out face by face, because the faces are parallelograms.

**A parallelepiped** is a prism with a parallelogram at the bottom, and a **cube** is the neatest case: $V=a^3$, $S=6a^2$, diagonal $a\sqrt3$.

You can solve almost every problem with right triangles. In a right prism, the diagonal, the diagonal of the base, and the height make one.`,
    rule: R`Right prism: $S_{\text{lat}}=P_{\text{base}}h$. Any prism: $S_{\text{total}}=S_{\text{lat}}+2S_{\text{base}}$, $V=S_{\text{base}}h$`,
    ex: [{ q: 'The base of a right prism is a right triangle with legs 6 and 8, and the height is 10. Find the total surface area and the volume.', s: ['The hypotenuse is 10, the perimeter is 24, and the area of the base is 24.', '$S_{\\text{lat}}=24\\cdot10=240$, $S_{\\text{total}}=240+48=288$.', '$V=24\\cdot10=240$.'], a: '288 and 240' }],
    oops: ['Forgetting the second base in the total surface area.', 'Using a lateral edge instead of the height in an oblique prism.'],
    gen: [
      r => { const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 9), w = r.i(0, 1); return { q: `A rectangular box measures ${a} × ${b} × ${c}. Find its ${w ? 'total surface area' : 'volume'}.`, a: w ? 2 * (a * b + b * c + a * c) : a * b * c, h: w ? 'Six faces, in equal pairs.' : 'The base times the height.', s: w ? `$2(${a * b}+${b * c}+${a * c})=${2 * (a * b + b * c + a * c)}$.` : `$${a}\\cdot ${b}\\cdot ${c}=${a * b * c}$.`, v: w ? 2 * (a + b) * c + 2 * a * b : a * b * c }; },
      r => { const a = r.i(1, 5) * 2, h = r.i(2, 12); return { q: `A regular triangular prism has base side ${a} and height ${h}. Find its volume.`, a: a * a * Math.sqrt(3) / 4 * h, h: 'The area of an equilateral triangle is $\\frac{a^2\\sqrt3}4$.', s: `$${a * a / 4 === 1 ? '' : a * a / 4}\\sqrt3\\cdot ${h}=${a * a / 4 * h}\\sqrt3$.`, v: .5 * a * a * Math.sin(PI / 3) * h, l: 2 }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), h = r.i(3, 12); return { q: `The base of a right prism is a right triangle with legs ${a} and ${b}. The height is ${h}. Find the lateral area.`, a: (a + b + c) * h, h: 'You need the hypotenuse.', s: `$(${a}+${b}+${c})\\cdot ${h}=${(a + b + c) * h}$.`, v: (a + b + Math.hypot(a, b)) * h }; }
    ],
    tasks: [
      { q: 'The diagonal of a cube is $5\\sqrt3$. Find its volume.', a: 125, h: '$a\\sqrt3$', s: '$a=5$.', v: 5 ** 3 },
      { q: 'The volume of a cube is 64. Find its total surface area.', a: 96, h: 'The edge is 4.', s: '$6\\cdot16=96$.', v: 6 * Math.cbrt(64) ** 2 },
      { q: 'A pool is 25 × 10 m. Its bottom slopes, so the depth goes from 1 to 2 m. How many cubic meters of water does it hold?', a: 375, u: 'm³', h: 'It’s a prism with a trapezoid on the side.', s: 'The trapezoid is $\\frac{1+2}2\\cdot25=37.5$, the width is 10: 375.', v: 25 * 10 * 1.5, l: 2 },
      { q: 'A regular square prism has base side 4 and diagonal 9. Find its height.', a: 7, h: 'The diagonal of the base is $4\\sqrt2$.', s: '$81-32=49$.', v: Math.sqrt(81 - 32), l: 2 },
      { q: 'The lateral edge of an oblique prism is 8 and makes a 30° angle with the base. The area of the base is 15. Find the volume.', a: 60, h: 'The height is $8\\sin30°$.', s: '$15\\cdot4=60$.', v: 15 * 8 * Math.sin(PI / 6), l: 2 }
    ] });

  T({ id: 'piramida', st, s: G, g, t: 'Pyramids', need: ['prizma', 'podobie'], goal: 'See why there’s a one third in the formula, and find the height.',
    say: R`
**A pyramid** has a polygon at the bottom, with all its vertices connected to one point, the apex. In a **regular** pyramid the base is a regular polygon and the apex is right above its center.
${fig.geo({ p: { A: [0, 0], B: [4, 0], C: [5.6, 1.6], D: [1.6, 1.6], S: [2.8, 5], O: [2.8, .8], M: [4.8, .8] }, s: ['AB', 'BC', 'SA', 'SB', 'SC'], d: ['AD', 'DC', 'SD', 'SO', 'OM'], r: ['SM'], q: ['SOM'], off: { O: [-10, 10], M: [14, 2] }, h: 220 })}
**Why $\frac13$.** You can cut a cube into **three** identical pyramids that share an apex at one corner. Each has the base and height of the cube but a third of its volume. So $V=\frac13S_{\text{base}}h$.

**The slant height** ($SM$) is the height of a lateral face. In a regular pyramid all the slant heights are equal, and $S_{\text{lat}}=\frac12P\cdot l$, where $l$ is the slant height.

**The two main triangles:**
- $SOM$: the height, the radius of the circle **inscribed** in the base, and the slant height. The angle at $M$ is the angle between a lateral **face** and the base;
- $SOA$: the height, the radius of the **circumscribed** circle, and a lateral edge. The angle at $A$ is the angle between the **edge** and the base.

**A truncated pyramid (a frustum)** is what’s left when you cut the top off parallel to the base. $V=\frac h3(S_1+\sqrt{S_1S_2}+S_2)$.

**A cross-section** parallel to the base at half the height has sides half as long and a quarter of the area. The small pyramid on top has exactly $\frac18$ of the volume.`,
    rule: R`$V=\frac13S_{\text{base}}h$, $S_{\text{lat}}=\frac12Pl$ (regular), frustum: $V=\frac h3(S_1+\sqrt{S_1S_2}+S_2)$`,
    ex: [{ q: 'A regular square pyramid has base side 6 and slant height 5. Find the volume and the total surface area.', s: ['$OM=3$ (half the side), $SO=\\sqrt{25-9}=4$.', '$V=\\frac13\\cdot36\\cdot4=48$.', '$S_{\\text{lat}}=\\frac12\\cdot24\\cdot5=60$, and the total is $60+36=96$.'], a: '$V=48$, $S=96$' }],
    oops: ['Mixing up the slant height and a lateral edge.', 'Losing the $\\frac13$ in the volume.'],
    gen: [
      r => { const a = r.i(2, 9), h = r.i(1, 6) * 3; return { q: `A regular square pyramid has base side ${a} and height ${h}. Find its volume.`, a: a * a * h / 3, h: '$\\frac13S_{\\text{base}}h$', s: `$\\frac13\\cdot ${a * a}\\cdot ${h}=${a * a * h / 3}$.`, v: V.int(z => (a * z / h) ** 2, 0, h) }; },
      r => { const [p, q, c] = r.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [6, 8, 10]]); return { q: `A regular square pyramid has base side ${2 * p} and height ${q}. Find its slant height.`, a: c, h: 'The legs are the height and half the side.', s: `$\\sqrt{${q * q}+${p * p}}=${c}$.`, v: Math.hypot(p, q) }; },
      r => { const a = r.i(2, 10), l = r.i(a, 15); return { q: `A regular square pyramid has base side ${a} and slant height ${l}. Find its total surface area.`, a: a * a + 2 * a * l, h: 'Four triangles and a square.', s: `$4\\cdot\\frac12\\cdot ${a}\\cdot ${l}+${a * a}=${a * a + 2 * a * l}$.`, v: 4 * (a * l / 2) + a ** 2, l: 2 }; }
    ],
    tasks: [
      { q: 'The height of a regular pyramid was made 6 times larger, and the side of its base was cut in half. How many times larger did the volume get?', a: 1.5, h: 'The area of the base became 4 times smaller.', s: '$6\\div4=1.5$.', v: 6 / 4 },
      { q: 'A regular tetrahedron (all its edges are equal) has edge 6. Find its height.', a: 2 * Math.sqrt(6), h: 'The radius of the circle circumscribed around the base is $\\frac{6}{\\sqrt3}$.', s: '$\\sqrt{36-12}=\\sqrt{24}=2\\sqrt6$.', v: Math.sqrt(36 - 12), l: 2 },
      { q: 'A plane parallel to the base goes through the midpoint of the height and cuts off the top. What fraction of the volume is left at the bottom?', a: 7 / 8, h: 'The top is similar to the whole pyramid, with $k=\\frac12$.', s: '$1-\\frac18$.', v: 1 - .5 ** 3, l: 2 },
      { q: 'A truncated pyramid has base areas 4 and 25 and height 6. Find its volume.', a: 78, h: '$\\sqrt{4\\cdot25}=10$', s: '$2\\cdot(4+10+25)=78$.', v: 25 * 10 / 3 - 4 * 4 / 3, l: 2 },
      { q: 'A regular square pyramid has lateral edge 5, and the diagonal of its base is 6. Find the volume.', a: 24, h: 'Find the height using half the diagonal. The area of the square is $\\frac{d^2}2$.', s: '$h=4$, $S=18$, $V=24$.', v: 18 * Math.sqrt(25 - 9) / 3, l: 2 }
    ] });

  T({ id: 'cilkon', st, s: G, g, t: 'Cylinders and cones', need: ['piramida', 'okr9'], goal: 'See that they are a prism and a pyramid with a round base.',
    say: R`
**A cylinder** is a prism with a circle at the bottom. All the formulas are the same: $V=S_{\text{base}}h=\pi r^2h$. To get the lateral area, unroll it like the label on a can: it’s a $2\pi r\times h$ rectangle.

**A cone** is a pyramid with a round base: $V=\frac13\pi r^2h$, exactly a third of the cylinder.
${fig.geo({ p: { S: [2, 4], A: [0, 0], B: [4, 0], O: [2, 0] }, s: ['SA', 'SB'], d: ['SO', 'OB'], e: [[2, 0, 2, .5, 'd']], q: ['SOB'], l: { SB: 'l' }, t: [[1.7, 1.7, 'h'], [3, .22, 'r']], off: { O: [-10, 10] }, h: 190 })}
**The slant height** $l$, the radius, and the height are connected by the Pythagorean theorem: $l^2=r^2+h^2$.

**The lateral area of a cone.** Cut it along the slant height and unroll it. You get a **sector** of radius $l$, and its arc is as long as the circumference of the base, $2\pi r$. The area of a sector is $\frac12\cdot$ arc $\cdot$ radius: $\frac12\cdot2\pi r\cdot l=\pi rl$.

**Cross-sections:** an axial cross-section is a cut through the axis, from top to bottom through the middle. For a cylinder it’s a $2r\times h$ rectangle, and for a cone it’s an isosceles triangle. Cuts parallel to the base are circles.

**A truncated cone** (a paper cup, a bucket): $V=\frac{\pi h}3(R^2+Rr+r^2)$, $S_{\text{lat}}=\pi(R+r)l$.

**Something to notice.** A cone-shaped glass filled to half its height holds only $\frac18$ of its volume: both the radius and the height are half as big.`,
    rule: R`Cylinder: $V=\pi r^2h$, $S_{\text{lat}}=2\pi rh$. Cone: $V=\frac13\pi r^2h$, $S_{\text{lat}}=\pi rl$, $l^2=r^2+h^2$.`,
    ex: [{ q: 'The axial cross-section of a cone is an equilateral triangle with side 6. Find the volume and the total surface area.', s: ['$r=3$, $l=6$, $h=\\sqrt{36-9}=3\\sqrt3$.', '$V=\\frac13\\pi\\cdot9\\cdot3\\sqrt3=9\\sqrt3\\pi$.', '$S=\\pi\\cdot3\\cdot6+9\\pi=27\\pi$.'], a: '$9\\sqrt3\\pi$ and $27\\pi$' }],
    oops: ['Using the height instead of the slant height in the lateral area of a cone.', 'Using the diameter instead of the radius.'],
    gen: [
      r => { const a = r.i(2, 8), h = r.i(2, 12), w = r.i(0, 1); return { q: `A cylinder has radius ${a} and height ${h}. Find its ${w ? 'total surface area' : 'volume'}, with π.`, a: (w ? 2 * a * (a + h) : a * a * h) * PI, h: w ? 'The side and two bases.' : 'The base times the height.', s: w ? `$2\\pi\\cdot ${a}\\cdot ${h}+2\\pi\\cdot ${a * a}=${2 * a * (a + h)}\\pi$.` : `$\\pi\\cdot ${a * a}\\cdot ${h}=${a * a * h}\\pi$.`, v: w ? 2 * PI * a * h + 2 * PI * a * a : PI * a * a * h }; },
      r => { const [p, q, l] = r.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [6, 8, 10], [8, 6, 10]]), w = r.i(0, 1); return { q: `A cone has radius ${p} and ${w ? 'height ' + q : 'slant height ' + l}. Find its ${w ? 'lateral area' : 'volume'}, with π.`, a: (w ? p * l : p * p * q / 3) * PI, h: 'Start with the Pythagorean theorem.', s: w ? `$l=${l}$, $\\pi\\cdot ${p}\\cdot ${l}=${p * l}\\pi$.` : `$h=${q}$, $\\frac13\\pi\\cdot ${p * p}\\cdot ${q}=${nice(p * p * q / 3)}\\pi$.`, v: w ? PI * p * Math.hypot(p, q) : PI * V.int(z => (p * z / q) ** 2, 0, q), l: 2 }; }
    ],
    tasks: [
      { q: 'The axial cross-section of a cylinder is a square with side 10. Find the lateral area, with π.', a: 100 * PI, h: '$r=5$, $h=10$', s: '$2\\pi\\cdot5\\cdot10=100\\pi$.', v: PI * 10 * 10 },
      { q: 'A cone 24 cm high is full of water. You pour the water into a cylinder with the same base and the same height. How high is the water?', a: 8, u: 'cm', h: 'The cone has a third of the volume.', s: '$24\\div3=8$.', v: 24 / 3 },
      { q: 'A cylindrical barrel has radius 0.3 m and height 1 m. How many liters does it hold? $\\pi\\approx3.14$. Round to a whole number.', a: 283, eps: .6, u: 'L', h: 'There are 1,000 liters in a cubic meter.', s: '$3.14\\cdot0.09=0.2826$ m³.', v: 3.14 * .09 * 1000 },
      { q: 'The side of a cone unrolls into half a circle of radius 8. Find the radius of the base.', a: 4, h: 'The arc is as long as the circumference of the base.', s: '$8\\pi=2\\pi r$.', v: 8 * PI / (2 * PI), l: 2 },
      { q: 'A cone-shaped glass is filled to half its height. What fraction of the volume is full?', a: 1 / 8, h: 'Similar shapes.', s: '$\\left(\\frac12\\right)^3$.', v: .5 ** 3 }
    ] });

  T({ id: 'shar', st, s: G, g, t: 'Balls, spheres and combined solids', need: ['cilkon', 'integral'], goal: 'Derive the volume of a ball and solve “one inside another” problems.',
    say: R`
**A sphere** is a shell: all its points are at distance $R$ from the center. **A ball** is the sphere and everything inside it.

**Finding the volume with an integral.** Slice the ball into thin disks. At distance $x$ from the center, the Pythagorean theorem gives a disk of radius $\sqrt{R^2-x^2}$:
$$V=\pi\int_{-R}^R(R^2-x^2)\,dx=\frac43\pi R^3$$
**Surface area.** Picture the ball as lots of thin pyramids with their apexes at the center. Each has height $R$, and together their bases make up the surface: $V=\frac13S\cdot R$. This gives $S=4\pi R^2$, exactly **four** great circles.

**A cross-section by a plane** is always a circle. $r^2=R^2-d^2$, where $d$ is the distance from the center.
${fig.geo({ p: { O: [0, 0], K: [0, 1.2], A: [1.6, 1.2] }, c: [['O', 2]], e: [[0, 1.2, 1.6, .35, 'd'], [0, 0, 2, .45, 'd']], s: [], r: ['OA'], d: ['OK', 'KA'], q: ['OKA'], t: [[1.05, .35, 'R'], [-.22, .62, 'd'], [.7, 1.38, 'r']], hide: ['K', 'A'] })}
**A tangent plane** is perpendicular to the radius.

**Combined solids.** Don’t draw the solid. Draw its **axial cross-section**, and the problem becomes flat.
- A ball inscribed in a cube: the diameter equals the edge.
- A cube inscribed in a ball: the diameter equals the **diagonal** of the cube.
- A ball inscribed in a cylinder: $h=2R$, and the radii are equal. Archimedes discovered that the volume of the ball is $\frac23$ of the volume of the cylinder, and the surface area is $\frac23$ too.
- A ball in a cone: a circle inscribed in a triangle, $r=\frac Sp$, where $p$ is half the perimeter.
- A ball inscribed in a polyhedron, a cone, or a cylinder: $V=\frac13S_{\text{total}}r$.`,
    rule: R`$V=\frac43\pi R^3$, $S=4\pi R^2$, cross-section $r^2=R^2-d^2$. Inscribed ball: $r=\frac{3V}{S_{\text{total}}}$.`,
    ex: [{ q: 'Three copper balls with radii 3, 4, and 5 are melted down into one. Find its radius.', s: ['The volumes add up, and $\\frac43\\pi$ cancels.', '$R^3=27+64+125=216$.'], a: '6' }, { q: 'A cone has radius 6 and height 8. Find the radius of the inscribed ball.', s: ['The axial cross-section is a triangle with sides 12, 10, 10.', 'The area is 48, and half the perimeter is 16.', '$r=\\frac{48}{16}=3$.'], a: '3' }],
    oops: ['Mixing up $4\\pi R^2$ and $\\frac43\\pi R^3$. Surface area is in square units, volume is in cubic units.', 'For a cube inside a ball, thinking the diameter equals the edge.'],
    gen: [
      r => { const R0 = r.i(1, 12), w = r.i(0, 1); return { q: `The radius of a ball is ${R0}. Find its ${w ? 'surface area' : 'volume'}, with π.`, a: (w ? 4 * R0 ** 2 : 4 * R0 ** 3 / 3) * PI, h: w ? '$4\\pi R^2$' : '$\\frac43\\pi R^3$', s: `$${nice(w ? 4 * R0 ** 2 : 4 * R0 ** 3 / 3).replace(/^$/, '')}\\pi$.`, v: z => w ? Math.abs(z - V.d(q => 4 / 3 * PI * q ** 3, R0)) < 1e-4 : Math.abs(z - PI * V.int(x => R0 * R0 - x * x, -R0, R0)) < 1e-4 }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13]]); return { q: `A ball of radius ${c} is cut by a plane at distance ${a} from the center. Find the area of the cross-section, with π.`, a: b * b * PI, h: '$r^2=R^2-d^2$', s: `$${c * c}-${a * a}=${b * b}$.`, v: PI * (c * c - a * a) }; }
    ],
    tasks: [
      { q: 'A cube with edge 2 is inscribed in a ball. Find the square of the ball’s radius.', a: 3, h: 'The diameter equals the diagonal of the cube.', s: '$2R=2\\sqrt3$, $R^2=3$.', v: 1 + 1 + 1, l: 2 },
      { q: 'The radius of a ball is doubled. How many times larger does the volume get?', a: 8, h: '$k^3$', s: '$2^3$.', v: 2 ** 3 },
      { q: 'A ball is inscribed in a cylinder with volume 30. Find the volume of the ball.', a: 20, h: 'Two thirds.', s: '$30\\cdot\\frac23=20$.', v: 30 * (4 / 3) / 2 },
      { q: 'The surface area of a ball is $36\\pi$. Find its volume, with π.', a: 36 * PI, h: '$R=3$', s: '$\\frac43\\pi\\cdot27=36\\pi$.', v: 4 / 3 * PI * 27 },
      { q: 'A scoop of ice cream with radius 3 cm is melting into a cone with radius 3 cm. How tall does the cone have to be to hold it all?', a: 12, u: 'cm', h: '$\\frac43\\pi R^3=\\frac13\\pi R^2h$', s: '$h=4R=12$.', v: 4 * 27 / 9, l: 2 }
    ] });
})();
