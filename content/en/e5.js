(function () {
  const { num, gcd, lcm, fr, rawfr, rd, poly, sg, pr, nice } = M;
  const st = 'e5', g = 8, s = 'Algebra', G = 'Geometry';
  const one = (f, e = 1e-9) => a => Math.abs(f(a)) < e;
  const br = (a, x = 'x') => `(${poly([1, a], x)})`;

  T({ id: 'algdrobi', st, s, g, t: 'Algebraic fractions', need: ['mnozhiteli', 'drobmul'], goal: 'Handle fractions made of letters just like ordinary ones.',
    say: R`
A fraction with letters follows the same rules as $\frac{6}{8}$. Think of the letter as a number nobody has named yet.

**The domain** (the allowed values). You can’t divide by zero, so in $\frac{x+1}{x-3}$ the value $x=3$ is forbidden. Write down what’s forbidden at the very start.

**Simplifying.** You can only cancel **factors**. So first factor the top and the bottom:
$$\frac{x^2-9}{x^2+3x}=\frac{(x-3)(x+3)}{x(x+3)}=\frac{x-3}{x}$$
Why can’t you cross out $x^2$ at the top and bottom? Because it’s a term, not a factor. You can see it with numbers: $\frac{4+3}{4+5}$ is not $\frac35$.

**Adding.** Build the common denominator from the factors:
$$\frac{2}{x}+\frac{3}{x+1}=\frac{2(x+1)+3x}{x(x+1)}=\frac{5x+2}{x(x+1)}$$

**Signs.** $3-x=-(x-3)$. So $\frac{x-3}{3-x}=-1$.

**Multiplying and dividing** work as usual: factor, cancel diagonally, and flip the second fraction when you divide.

**Check:** put any allowed number into the original expression and into the answer. When $x=1$: $\frac21+\frac32=\frac72$ and $\frac{7}{2}$. They match.`,
    rule: R`Factor → write down the forbidden values → cancel factors. $a-b=-(b-a)$.`,
    ex: [{ q: '$\\frac{x}{x-2}-\\frac{8}{x^2-4}\\cdot\\frac{x+2}{4}$', s: ['Multiply first: $x^2-4=(x-2)(x+2)$. Cancel $x+2$ and 4 to get $\\frac{2}{x-2}$.', '$\\frac{x}{x-2}-\\frac{2}{x-2}=\\frac{x-2}{x-2}=1$.', 'Forbidden values: $x\\ne 2$, $x\\ne -2$.'], a: '1' }],
    oops: ['Crossing out terms and writing 3 instead of $\\frac{x+3}{x}$. Check with $x=1$: the fraction equals 4.', 'When subtracting fractions, putting the minus only on the first term of the numerator.'],
    gen: [
      r => { const a = r.nz(-7, 7); let b; do b = r.nz(-7, 7); while (b === a); return { q: R`Simplify: $\frac{${poly([1, a + b, a * b])}}{x${sg(a)}}$`, a: { e: `x+(${b})`, f: 'short' }, at: `$x${sg(b)}$`, h: `Factor the numerator. One of the factors is $x${sg(a)}$.`, s: `$\\frac{${br(a)}${br(b)}}{x${sg(a)}}=x${sg(b)}$ when $x\\ne ${-a}$.`, v: V.same(`(x^2+(${a + b})*x+(${a * b}))/(x+(${a}))`) }; },
      r => { const a = r.i(1, 9), k = r.i(2, 6); return { q: R`Simplify: $\frac{x^2-${a * a}}{${k}x+${k * a}}$`, a: { e: `(x-${a})/${k}`, f: 'short' }, h: 'The top is a difference of squares. At the bottom, take out the number.', s: R`$\frac{(x-${a})(x+${a})}{${k}(x+${a})}=\frac{x-${a}}{${k}}$.`, v: V.same(`(x^2-${a * a})/(${k}*x+${k * a})`) }; },
      r => { const a = r.i(1, 7), b = r.i(1, 7), c = r.i(1, 6); return { q: R`Add and write as one fraction: $\frac{${a}}{x}+\frac{${b}}{x+${c}}$. Enter the numerator if the denominator is $x(x+${c})$.`, a: { e: `${a + b}*x+${a * c}`, f: 'sum' }, h: `Multiply the first fraction by $x+${c}$ and the second by $x$, top and bottom.`, s: `$${a}(x+${c})+${b}x=${a + b}x+${a * c}$.`, v: V.same(`${a}*(x+${c})+${b}*x`), l: 2 }; }
    ],
    tasks: [
      { q: 'Which values of $x$ are forbidden in the fraction $\\frac{x+4}{x^2-25}$?', a: [-5, 5], h: 'When is the denominator zero?', s: '$x^2=25$: 5 and $-5$.', v: V.root(x => x * x - 25) },
      { q: 'Simplify: $\\frac{3a-3b}{b-a}$', a: -3, h: '$b-a=-(a-b)$', s: '$\\frac{3(a-b)}{-(a-b)}=-3$.', v: (3 * 5 - 3 * 2) / (2 - 5) },
      { q: 'Simplify: $\\left(\\frac1x+\\frac1y\\right)\\div\\frac{x+y}{xy}$', a: 1, h: 'Add the fractions in the parentheses.', s: '$\\frac{x+y}{xy}\\div\\frac{x+y}{xy}=1$.', v: (1 / 3 + 1 / 7) / (10 / 21), l: 2 },
      { q: 'Simplify: $\\frac{x^2-6x+9}{x^2-9}$', a: { e: '(x-3)/(x+3)', f: 'short' }, h: 'The top is a perfect square.', s: '$\\frac{(x-3)^2}{(x-3)(x+3)}=\\frac{x-3}{x+3}$.', v: V.same('(x^2-6*x+9)/(x^2-9)'), l: 2 },
      { q: 'You know that $x+\\frac1x=5$. Find $x^2+\\frac1{x^2}$.', a: 23, h: 'Square both sides.', s: '$x^2+2+\\frac1{x^2}=25$, so the answer is 23.', v: (() => { const x = (5 + Math.sqrt(21)) / 2; return x * x + 1 / x / x; })(), l: 3 }
    ] });

  T({ id: 'koren', st, s, g, t: 'Square roots', need: ['stepen', 'modul'], goal: 'Learn what a square root is and why absolute value sometimes comes with it.',
    say: R`
A square has an area of 49. How long is its side? 7, because $7^2=49$. That’s what $\sqrt{49}=7$ means. Taking a square root undoes squaring.

**The exact definition:** $\sqrt a$ is the **nonnegative** number whose square is $a$. Even though $(-7)^2$ is also 49, we write $\sqrt{49}=7$, only one value.

**A negative number** has no square root here: no square ever comes out negative.

**An equation and a root are different things.** $x^2=49$ has two solutions, $7$ and $-7$. But $\sqrt{49}$ is a single number.

**Why $\sqrt{a^2}=|a|$.** Take $a=-5$: $\sqrt{(-5)^2}=\sqrt{25}=5$. Not $-5$, but 5. The root removed the minus, the way absolute value does.

**Not every root is “nice”.** $\sqrt2=1.41421\ldots$ never ends and never repeats. Numbers like this are called **irrational**. They’re perfectly normal numbers, and each one has its place on the number line. For example, $\sqrt2$ is the length of the diagonal of a square with side 1.
${fig.plot({ f: [x => Math.sqrt(x)], x: [-1, 10], y: [-1, 4], p: [[1, 1, '1'], [4, 2, '2'], [9, 3, '3']], cap: 'y = √x starts at zero and grows ever slower' })}
**Estimating.** $\sqrt{30}$ is between $\sqrt{25}=5$ and $\sqrt{36}=6$, close to the middle: about 5.5.`,
    rule: R`$\sqrt a\ge 0$, $(\sqrt a)^2=a$ when $a\ge 0$, $\sqrt{a^2}=|a|$. $x^2=a$: when $a>0$, the solutions are $\pm\sqrt a$.`,
    ex: [{ q: 'Solve: $3x^2-60=0$', s: ['$x^2=20$.', 'There are two solutions: $x=\\sqrt{20}$ and $x=-\\sqrt{20}$.', '$\\sqrt{20}=\\sqrt{4\\cdot 5}=2\\sqrt5$. Check by squaring: $(2\\sqrt5)^2=4\\cdot 5=20$. The next topic covers this in detail.'], a: '$\\pm 2\\sqrt5$' }],
    oops: ['$\\sqrt{49}=\\pm 7$. No, the root is only 7. It’s the equation that can have two answers.', '$\\sqrt{9+16}=3+4$. It’s actually $\\sqrt{25}=5$.'],
    gen: [
      r => { const a = r.i(2, 25), k = r.p([1, 1, 10]); return { q: R`$\sqrt{${num(a * a / k / k)}}$`, a: a / k, h: 'What number squared gives this?', s: `$${num(a / k)}^2=${num(a * a / k / k)}$.`, v: Math.sqrt(a * a / k / k) }; },
      r => { const a = r.i(2, 12), b = r.i(2, 12), c = r.i(2, 6); return { q: R`$${c}\sqrt{${a * a}}-\sqrt{${b * b}}$`, a: c * a - b, h: 'Roots first.', s: R`$${c}\cdot ${a}-${b}=${c * a - b}$.`, v: c * Math.sqrt(a * a) - Math.sqrt(b * b) }; },
      r => { const n = r.i(2, 15), d = r.i(1, 2 * n); return { q: R`Which two consecutive integers is $\sqrt{${n * n + d}}$ between? Enter the smaller one.`, a: n, h: 'Find the nearest perfect squares.', s: `$${n}^2=${n * n}$, $${n + 1}^2=${(n + 1) ** 2}$. The number ${n * n + d} is between them.`, v: Math.floor(Math.sqrt(n * n + d)), l: 2 }; },
      r => { const a = r.i(2, 12), k = r.i(2, 6); return { q: `Solve: $${k}x^2=${k * a * a}$`, a: [a, -a], h: 'Divide, and remember that there are two solutions.', s: `$x^2=${a * a}$, $x=${a}$ or $x=-${a}$.`, v: V.root(x => k * x * x - k * a * a) }; }
    ],
    tasks: [
      { q: '$\\sqrt{(-9)^2}$', a: 9, h: 'Square first.', s: '$\\sqrt{81}=9=|-9|$.', v: Math.sqrt(81) },
      { q: 'For which $x$ is $\\sqrt{2x-6}$ defined? Write your answer as an interval.', a: { i: '[3;∞)' }, h: 'What’s under the root must be at least zero.', s: '$2x\\ge 6$, $x\\ge 3$.', v: V.ineq(x => 2 * x - 6 >= -1e-9), l: 2 },
      { q: 'Simplify $\\sqrt{(x-5)^2}$ when $x<5$.', a: { e: '5-x' }, h: '$\\sqrt{a^2}=|a|$, and here the number inside is negative.', s: '$|x-5|=5-x$.', v: () => [1, 4, -3].every(x => Math.sqrt((x - 5) ** 2) === 5 - x), l: 3 },
      { q: 'Solve: $(x-3)^2=16$', a: [-1, 7], h: '$x-3=4$ or $x-3=-4$', s: '$x=7$, $x=-1$.', v: V.root(x => (x - 3) ** 2 - 16), l: 2 },
      { q: 'A square plot of land has an area of 6 ares (600 m²). How long is its side in meters? Round to the nearest tenth.', a: 24.5, eps: .05, u: 'm', h: '$24^2=576$, $25^2=625$', s: '$\\sqrt{600}\\approx 24.49\\approx 24.5$.', v: Math.sqrt(600), l: 2 }
    ] });

  T({ id: 'korni2', st, s, g, t: 'Working with square roots', need: ['koren', 'fsu'], goal: 'Simplify expressions with roots and clear roots from the denominator.',
    say: R`
**The root of a product:** $\sqrt{ab}=\sqrt a\cdot\sqrt b$. To check it, square the right side and you get $ab$. Here $a$ and $b$ aren’t negative. Division works the same way: $\sqrt{\frac ab}=\frac{\sqrt a}{\sqrt b}$, where $b>0$.

**You can’t do this with a sum!** $\sqrt{9+16}=5$, but $\sqrt9+\sqrt{16}=7$.

**Taking a factor out of the root.** Look for a perfect square inside: $\sqrt{72}=\sqrt{36\cdot 2}=6\sqrt2$. **Putting it back in** is the reverse: $3\sqrt5=\sqrt{9\cdot 5}=\sqrt{45}$. That makes comparing easy: $3\sqrt5=\sqrt{45}$ is less than $7=\sqrt{49}$.

**Like roots** add up just like letters: $5\sqrt2+3\sqrt2=8\sqrt2$. So $\sqrt{50}-\sqrt{8}=5\sqrt2-2\sqrt2=3\sqrt2$.

**Clearing a root from the denominator.** Multiply the top and bottom by that root: $\frac{6}{\sqrt3}=\frac{6\sqrt3}{3}=2\sqrt3$.

If the bottom is a sum or a difference with a root, multiply by the **conjugate**. That’s the same expression with the opposite sign in the middle, so you get a difference of squares:
$$\frac{4}{\sqrt5-1}=\frac{4(\sqrt5+1)}{(\sqrt5-1)(\sqrt5+1)}=\frac{4(\sqrt5+1)}{4}=\sqrt5+1$$`,
    rule: R`When $a\ge 0$, $b>0$: $\sqrt{ab}=\sqrt a\sqrt b$, $\sqrt{\frac ab}=\frac{\sqrt a}{\sqrt b}$, $\sqrt{a^2b}=|a|\sqrt b$. Conjugates: $(\sqrt a-\sqrt b)(\sqrt a+\sqrt b)=a-b$.`,
    ex: [{ q: '$(2\\sqrt3-1)^2+\\sqrt{48}$', s: ['Square of a difference: $4\\cdot 3-4\\sqrt3+1=13-4\\sqrt3$.', '$\\sqrt{48}=\\sqrt{16\\cdot 3}=4\\sqrt3$.', 'The roots cancel.'], a: '13' }],
    oops: ['$\\sqrt{a+b}=\\sqrt a+\\sqrt b$ is wrong.', 'Adding $\\sqrt2+\\sqrt3=\\sqrt5$. Check it: $1.41+1.73=3.14$, but $\\sqrt5\\approx 2.24$.'],
    gen: [
      r => { const b = r.p([2, 3, 5, 6, 7]), a = r.i(2, 9); return { q: R`Take a factor out of the root: $\sqrt{${a * a * b}}$. What number goes in front of the square root of ${b}?`, a, h: `Divide ${a * a * b} by ${b}.`, s: R`$\sqrt{${a * a}\cdot ${b}}=${a}\sqrt{${b}}$.`, v: Math.sqrt(a * a * b) / Math.sqrt(b) }; },
      r => { const b = r.p([2, 3, 5]), p = r.i(2, 7), q = r.i(2, 7), k = r.i(0, 1); return { q: R`$\sqrt{${p * p * b}}\cdot\sqrt{${q * q * b}}$`, a: p * q * b, h: 'Take the factors out, or multiply everything under one root.', s: R`$${p}\sqrt{${b}}\cdot ${q}\sqrt{${b}}=${p * q}\cdot ${b}=${p * q * b}$.`, v: Math.sqrt(p * p * b) * Math.sqrt(q * q * b) }; },
      r => { const b = r.p([2, 3, 5, 7]), p = r.i(3, 9), q = r.i(2, p - 1); return { q: R`$\sqrt{${p * p * b}}-\sqrt{${q * q * b}}$`, a: (p - q) * Math.sqrt(b), h: 'Take out the squares, then combine like terms.', s: R`$${p}\sqrt{${b}}-${q}\sqrt{${b}}=${p - q === 1 ? '' : p - q}\sqrt{${b}}$.`, v: Math.sqrt(p * p * b) - Math.sqrt(q * q * b), l: 2 }; },
      r => { const b = r.p([2, 3, 5, 6, 7]), k = r.i(2, 9); return { q: R`Clear the root from the denominator: $\frac{${k * b}}{\sqrt{${b}}}$`, a: k * Math.sqrt(b), h: `Multiply the top and bottom by $\\sqrt{${b}}$.`, s: R`$\frac{${k * b}\sqrt{${b}}}{${b}}=${k}\sqrt{${b}}$.`, v: k * b / Math.sqrt(b), l: 2 }; }
    ],
    tasks: [
      { q: '$\\sqrt{2}\\cdot\\sqrt{18}$', a: 6, h: 'Put it all under one root.', s: '$\\sqrt{36}=6$.', v: Math.sqrt(2) * Math.sqrt(18) },
      { q: 'Which is larger?', opts: ['$4\\sqrt3$', '$3\\sqrt5$'], h: 'Move the numbers under the root.', s: '$\\sqrt{48}>\\sqrt{45}$.', v: 4 * Math.sqrt(3) > 3 * Math.sqrt(5) },
      { q: '$(\\sqrt7-2)(\\sqrt7+2)$', a: 3, h: 'It’s a difference of squares.', s: '$7-4=3$.', v: 7 - 4 },
      { q: '$\\frac{1}{\\sqrt5-2}-\\sqrt5$', a: 2, h: 'Multiply by the conjugate, $\\sqrt5+2$.', s: '$\\frac{\\sqrt5+2}{5-4}-\\sqrt5=2$.', v: 1 / (Math.sqrt(5) - 2) - Math.sqrt(5), l: 2 },
      { q: '$\\sqrt{7+4\\sqrt3}-\\sqrt3$', a: 2, h: 'There’s a square hidden under the root: $4+4\\sqrt3+3$.', s: '$\\sqrt{(2+\\sqrt3)^2}-\\sqrt3=2$.', v: Math.sqrt(7 + 4 * Math.sqrt(3)) - Math.sqrt(3), l: 3 }
    ] });

  T({ id: 'kvur', st, s, g, t: 'Quadratic equations', need: ['mnozhiteli', 'korni2'], goal: 'Derive the quadratic formula and solve any quadratic equation.',
    say: R`
The general form is $ax^2+bx+c=0$, where $a\ne 0$.

**Incomplete** equations don’t need a formula:
- no $c$: $x^2-5x=0$, take out the common factor, $x(x-5)=0$, and the roots are 0 and 5;
- no $b$: $x^2-9=0$, the roots are $\pm 3$. But $x^2+9=0$ has no roots.

**Where the formula comes from.** The idea is to complete the square. Take $x^2+6x-7=0$. Half of 6 is 3, so $(x+3)^2=x^2+6x+9$. Add and subtract 9:
$$(x+3)^2-9-7=0,\quad (x+3)^2=16,\quad x+3=\pm 4$$
The roots are 1 and $-7$. Do the same with letters and you get
$$x=\frac{-b\pm\sqrt{D}}{2a},\qquad D=b^2-4ac$$
**The discriminant** $D$ is under the root, so it decides how many roots there are:
${fig.plot({ f: [x => (x + 2.6) ** 2 - 2 + .0, x => (x) ** 2, x => (x - 2.8) ** 2 + 1.2], x: [-5, 5], y: [-2.5, 6], lab: [[-4.4, -2.1, 'D > 0', 'b1'], [-.8, 5.4, 'D = 0', 'b2'], [2, .4, 'D < 0', 'b3']], cap: 'Roots: where the graph meets the x-axis' })}
- $D>0$: two roots;
- $D=0$: one root;
- $D<0$: no roots, because you can’t take the square root of a negative number.

**Steps:** move everything to the left → write down $a,b,c$ **with their signs** → $D$ → roots → check by substituting.`,
    rule: R`$D=b^2-4ac$, $\quad x_{1,2}=\frac{-b\pm\sqrt D}{2a}$. If $b=2k$ is even, it’s easier to use $x=\frac{-k\pm\sqrt{k^2-ac}}{a}$.`,
    ex: [{ q: '$2x^2-5x-3=0$', s: ['$a=2$, $b=-5$, $c=-3$.', '$D=(-5)^2-4\\cdot 2\\cdot(-3)=25+24=49$, $\\sqrt{49}=7$.', '$x=\\frac{5\\pm 7}{4}$: $x_1=3$, $x_2=-\\frac12$.', 'Check: $2\\cdot 9-15-3=0$.'], a: '$3$ and $-\\frac12$' }, { q: '$x^2-4x+1=0$', s: ['$D=16-4=12$, $\\sqrt{12}=2\\sqrt3$.', '$x=\\frac{4\\pm 2\\sqrt3}{2}=2\\pm\\sqrt3$. Roots don’t have to be integers.'], a: '$2\\pm\\sqrt3$' }],
    oops: ['Using $b=5$ instead of $-5$. The sign belongs to the coefficient.', 'Dividing only the root by $2a$ instead of the whole numerator.', 'Forgetting that $-4ac$ becomes a plus when $c$ is negative.'],
    gen: [
      r => { const [a, b] = r.two(-9, 9); return { q: `$${poly([1, -a - b, a * b])}=0$`, a: [a, b], h: `Write down $b=${-a - b}$, $c=${a * b}$. Find $D$.`, s: `$D=${(a + b) ** 2}${sg(-4 * a * b)}=${(a - b) ** 2}$, $\\sqrt D=${Math.abs(a - b)}$, $x=\\frac{${a + b}\\pm ${Math.abs(a - b)}}{2}$: $${a}$ and $${b}$.`, v: V.root(x => x * x - (a + b) * x + a * b) }; },
      r => { const k = r.i(2, 4), n = r.nz(-7, 7), m = r.nz(-6, 6); if (n === m * k) return { q: `$${poly([1, 0, -(m * m)])}=0$`, a: [m, -m], h: 'There’s no term with $x$. Move the number to the other side.', s: `$x^2=${m * m}$, $x=\\pm ${Math.abs(m)}$.`, v: V.root(x => x * x - m * m) }; const A = k, B = -(n + k * m), C = n * m; const D = B * B - 4 * A * C; return { q: `$${poly([A, B, C])}=0$`, a: [n / k, m], h: `$a=${A}$, $b=${B}$, $c=${C}$.`, s: `$D=${B * B}${sg(-4 * A * C)}=${D}$, $\\sqrt D=${Math.sqrt(D)}$, $x=\\frac{${-B}\\pm ${Math.sqrt(D)}}{${2 * A}}$: $${fr(n, k)}$ and $${m}$.`, v: V.root(x => A * x * x + B * x + C), l: 2 }; },
      r => { const a = r.i(1, 3), b = r.i(-8, 8), c = r.i(-6, 9), D = b * b - 4 * a * c; const o = D > 0 ? 0 : D === 0 ? 1 : 2; const L = ['two', 'one', 'none']; return { q: `How many real roots does $${poly([a, b, c])}=0$ have?`, opts: [L[o], ...L.filter((_, i) => i !== o)], h: 'Calculate the discriminant.', s: R`$D=${b * b}-4\cdot ${a}\cdot ${pr(c)}=${D}$.`, v: V.find(x => a * x * x + b * x + c, -30, 30).length === [2, 1, 0][o] }; }
    ],
    tasks: [
      { q: '$3x^2+7x=0$', a: [0, -7 / 3], h: 'Take out $x$.', s: '$x(3x+7)=0$: $0$ and $-\\frac73$.', v: V.root(x => 3 * x * x + 7 * x) },
      { q: '$x^2+2x+5=0$. If there are no roots, enter “none”.', a: [], h: 'Find $D$.', s: '$D=4-20=-16<0$.', v: V.root(x => x * x + 2 * x + 5) },
      { q: '$(x-1)(x+3)=5$', a: [2, -4], h: 'You can’t set each factor equal to 5. Expand and move everything to the left.', s: '$x^2+2x-8=0$, $D=36$, the roots are 2 and $-4$.', v: V.root(x => (x - 1) * (x + 3) - 5), l: 2 },
      { q: '$x^2-6x+7=0$', a: [3 - Math.SQRT2, 3 + Math.SQRT2], at: '$3\\pm\\sqrt2$', in: '3+√2; 3-√2', h: '$D=36-28=8$. Enter roots with a square root like this: 1+√5; 1-√5', s: '$x=\\frac{6\\pm 2\\sqrt2}{2}=3\\pm\\sqrt2$.', v: V.root(x => x * x - 6 * x + 7), l: 2 },
      { q: 'For which $k$ does the equation $x^2+kx+9=0$ have exactly one root?', a: [-6, 6], h: '$D=0$', s: '$k^2-36=0$, $k=\\pm 6$.', v: V.root(k => k * k - 36), l: 3 }
    ] });

  T({ id: 'viet', st, s, g, t: 'Vieta’s formulas and factoring', need: ['kvur'], goal: 'Find roots in your head and check answers fast.',
    say: R`
Expand the parentheses in $(x-x_1)(x-x_2)$:
$$x^2-(x_1+x_2)x+x_1x_2$$
Compare that with $x^2+px+q$. You can see that the **sum of the roots** is $-p$ and their **product** is $q$. That’s the whole theorem, and the proof fit on one line.

**Finding roots in your head.** $x^2-7x+12=0$: they add up to 7 and multiply to 12. So they’re 3 and 4.

**What the signs tell you:**
- $q>0$: the roots, **if there are any**, have the same sign, so look at the sum;
- $q<0$: the roots have different signs.

$x^2+2x-24=0$: the product is $-24$, the sum is $-2$. So they’re $-6$ and $4$.

**If the coefficient of $x^2$ isn’t 1,** divide by it first: $x_1+x_2=-\frac ba$, $x_1x_2=\frac ca$.

**Factoring:** if you know the roots, then $ax^2+bx+c=a(x-x_1)(x-x_2)$. Don’t forget the $a$! $2x^2-5x-3$ has the roots $3$ and $-\frac12$, so it’s $2(x-3)(x+\frac12)=(x-3)(2x+1)$.

**Quick roots.** If $a+b+c=0$, one root is 1 and the other is $\frac ca$. If $a-b+c=0$, one root is $-1$ and the other is $-\frac ca$. Substitute 1 and you’ll see why.`,
    rule: R`$x_1+x_2=-\frac ba$, $x_1x_2=\frac ca$, $ax^2+bx+c=a(x-x_1)(x-x_2)$`,
    ex: [{ q: 'Simplify $\\frac{3x^2-10x+3}{x^2-9}$', s: ['The roots of the numerator: $D=100-36=64$, $x=\\frac{10\\pm 8}{6}$: 3 and $\\frac13$.', '$3(x-3)(x-\\frac13)=(x-3)(3x-1)$.', '$\\frac{(x-3)(3x-1)}{(x-3)(x+3)}=\\frac{3x-1}{x+3}$.'], a: '$\\frac{3x-1}{x+3}$' }],
    oops: ['Losing the minus: the sum of the roots is $-p$, not $p$.', 'Forgetting the factor $a$ when factoring.'],
    gen: [
      r => { const [a, b] = r.two(-10, 10); return { q: `Solve in your head with Vieta’s formulas: $${poly([1, -a - b, a * b])}=0$`, a: [a, b], h: `The sum is $${a + b}$, the product is $${a * b}$.`, s: `$${a}$ and $${b}$.`, v: V.root(x => x * x - (a + b) * x + a * b) }; },
      r => { const a = r.i(2, 5), b = r.nz(-9, 9) * a, c = -r.i(1, 9) * a, k = r.i(0, 1); return { q: `Without solving, find the ${k ? 'product' : 'sum'} of the roots: $${poly([a, b, c])}=0$`, a: k ? c / a : -b / a, h: k ? '$\\frac ca$' : '$-\\frac ba$', s: k ? `$${c}\\div ${a}=${c / a}$.` : `$-${pr(b)}\\div ${a}=${-b / a}$.`, v: (() => { const rs = V.find(x => a * x * x + b * x + c, -100, 100); return Math.round((k ? rs[0] * rs[1] : rs[0] + rs[1]) * 1e4) / 1e4; })() }; },
      r => { const [m, n] = r.two(-7, 7), a = r.i(2, 4); return { q: `Factor: $${poly([a, -a * (m + n), a * m * n])}$`, a: { e: `${a}*(x-(${m}))*(x-(${n}))`, f: 'prod' }, at: `$${a}${m ? br(-m) : 'x'}${n ? br(-n) : 'x'}$`, h: `Take out ${a}, then find the roots.`, s: `The roots are $${m}$ and $${n}$.`, v: V.same(`${a}*x^2+(${-a * (m + n)})*x+(${a * m * n})`), l: 2 }; }
    ],
    tasks: [
      { q: 'One root of $x^2-11x+c=0$ is 4. Find $c$.', a: 28, h: 'The other root is $11-4$.', s: '$7\\cdot 4=28$.', v: one(c => 16 - 44 + c) },
      { q: 'Write an equation $x^2+px+q=0$ with the roots $-2$ and $9$. Enter $p;q$.', a: { p: [-7, -18] }, h: '$p=-(x_1+x_2)$', s: '$p=-7$, $q=-18$.', v: q => 4 - 2 * q.p[0] + q.p[1] === 0 && 81 + 9 * q.p[0] + q.p[1] === 0 },
      { q: 'The roots of $x^2-5x+3=0$ are $x_1$ and $x_2$. Find $x_1^2+x_2^2$.', a: 19, h: '$(x_1+x_2)^2-2x_1x_2$', s: '$25-6=19$.', v: V.find(x => x * x - 5 * x + 3, -10, 10).reduce((q, x) => q + x * x, 0), l: 3 },
      { q: '$2024x^2-2025x+1=0$', a: [1, 1 / 2024], h: 'Add up the coefficients.', s: '$2024-2025+1=0$, so one root is 1 and the other is $\\frac1{2024}$.', v: a => a.every(x => Math.abs(2024 * x * x - 2025 * x + 1) < 1e-9) && a.length === 2, l: 2 }
    ] });

  T({ id: 'drobrac', st, s, g, t: 'Rational and quadratic-type equations', need: ['viet', 'algdrobi'], goal: 'Solve equations with x in the denominator and equations that need a substitution.',
    say: R`
**When x is in the denominator,** follow these steps:
- write down the forbidden values: which $x$ make a denominator zero;
- multiply everything by the common denominator, and the fractions disappear;
- solve, then **throw out the forbidden** roots.

$\frac{x^2}{x-3}=\frac{9}{x-3}$. The forbidden value: $x\ne 3$. Multiply: $x^2=9$, $x=\pm 3$. Three is forbidden, so $-3$ is left. An extra root like this is called **extraneous**: it showed up because we multiplied by an expression that equals zero.

**Substitution.** Sometimes an equation is built like a quadratic, but with something more complicated in place of $x$.

*Biquadratic:* $x^4-5x^2+4=0$. Let $t=x^2$. Then $t^2-5t+4=0$, so $t=1$ or $t=4$. Go back to $x$: $x=\pm 1$, $x=\pm 2$. If $t$ comes out negative, throw it out: a square is never less than zero.

*With absolute value:* $x^2-3|x|-4=0$. Since $x^2=|x|^2$, let $t=|x|$: $t^2-3t-4=0$, so $t=4$ or $t=-1$. An absolute value is never negative, so $|x|=4$ and $x=\pm 4$.

*A repeating piece:* $(x^2+x)^2-8(x^2+x)+12=0$. Let $t=x^2+x$.`,
    rule: 'Forbidden values → multiply by the common denominator → solve → check against the forbidden values. After a substitution, always go back to x.',
    ex: [{ q: '$\\frac{x}{x-2}-\\frac{3}{x+2}=\\frac{8}{x^2-4}$', s: ['Forbidden values: $x\\ne 2$, $x\\ne -2$.', 'Multiply by $(x-2)(x+2)$: $x(x+2)-3(x-2)=8$.', '$x^2-x-2=0$, the roots are 2 and $-1$.', 'Two is forbidden.'], a: '$x=-1$' }],
    oops: ['Not checking the forbidden values and giving an extraneous root as an answer.', 'Giving $t$ instead of $x$ as the answer after a substitution.'],
    gen: [
      r => { const a = r.nz(-6, 6); let b; do b = r.nz(-6, 6); while (b === a); return { q: R`$\frac{${poly([1, -a - b, a * b])}}{x${sg(-a)}}=0$`, a: [b], h: 'The numerator is zero, but the denominator isn’t.', s: `The roots of the numerator are $${a}$ and $${b}$, but $x\\ne ${a}$. That leaves $${b}$.`, v: V.root(x => Math.abs(x - a) < 1e-9 ? NaN : (x * x - (a + b) * x + a * b) / (x - a)) }; },
      r => { const [a, b] = r.two(1, 5); return { q: `$${poly([1, 0, -a * a - b * b, 0, a * a * b * b])}=0$`, a: [a, -a, b, -b], h: 'Substitute $t=x^2$.', s: `$t=${a * a}$ or $t=${b * b}$, so $x=\\pm ${a}$, $x=\\pm ${b}$.`, v: V.root(x => (x * x - a * a) * (x * x - b * b)), l: 2 }; },
      r => { const a = r.i(1, 8), b = r.i(1, 8); return { q: `$x^2${sg(b - a)}|x|-${a * b}=0$`.replace(/\+0\|x\|/, '').replace(/([+-])1\|x\|/, '$1|x|'), a: [a, -a], h: 'Substitute $t=|x|$, $t\\ge 0$.', s: `$t=${a}$ or $t=-${b}$. The second one doesn’t work. $x=\\pm ${a}$.`, v: V.root(x => x * x + (b - a) * Math.abs(x) - a * b), l: 2 }; }
    ],
    tasks: [
      { q: '$\\frac{12}{x}=x-1$', a: [4, -3], h: 'Multiply by $x$.', s: '$x^2-x-12=0$: 4 and $-3$. Neither of them is zero.', v: V.root(x => 12 / x - x + 1) },
      { q: '$\\frac{x^2-x}{x-1}=1$. If there are no roots, enter “none”.', a: [], h: 'Simplify, but remember the forbidden value.', s: '$x=1$, but that’s forbidden.', v: V.root(x => Math.abs(x - 1) < 1e-3 ? NaN : (x * x - x) / (x - 1) - 1), l: 2 },
      { q: '$x^4-3x^2-4=0$', a: [-2, 2], h: '$t^2-3t-4=0$', s: '$t=4$ or $t=-1$. The second one is impossible.', v: V.root(x => x ** 4 - 3 * x * x - 4), l: 2 },
      { q: '$(x^2+x)^2-8(x^2+x)+12=0$', a: [-3, -2, 1, 2], h: '$t=x^2+x$', s: '$t=2$: $x=1,-2$. $t=6$: $x=2,-3$.', v: V.root(x => (x * x + x) ** 2 - 8 * (x * x + x) + 12), l: 3 },
      { q: '$\\frac1{x-1}+\\frac1{x+1}=\\frac{4}{3}$', a: [2, -.5], h: 'Multiply by $3(x^2-1)$.', s: '$6x=4x^2-4$, $2x^2-3x-2=0$: 2 and $-\\frac12$.', v: V.root(x => 1 / (x - 1) + 1 / (x + 1) - 4 / 3), l: 3 }
    ] });

  T({ id: 'zadkv', st, s, g, t: 'Quadratic word problems', need: ['drobrac', 'zadsist'], goal: 'Set up an equation when one quantity is divided by another.',
    say: R`
You get quadratic equations when a problem **multiplies** unknowns (area) or **divides** by an unknown (time = distance ÷ speed).

**The main pattern.** “Going 20 km/h faster got them there 1 hour sooner.”
${fig.table({ h: ['', 'distance', 'speed', 'time'], r: [['before', '240', '$x$', '$\\frac{240}{x}$'], ['after', '240', '$x+20$', '$\\frac{240}{x+20}$']] })}
The times differ by 1 hour. **Subtract the smaller time from the larger one**:
$$\frac{240}{x}-\frac{240}{x+20}=1$$
Multiply by $x(x+20)$: $240(x+20)-240x=x(x+20)$. On the left, $240x$ cancels: $4800=x^2+20x$, $x^2+20x-4800=0$, $D=400+19200=19600=140^2$, $x=60$. The other root is $-80$. A speed can’t be negative, so throw it out.

**Work problems** are exactly the same: the work rate plays the part of speed, and the amount of work plays the part of distance.

**Rivers:** if $x$ is the boat’s speed in still water and $u$ is the speed of the current, then it’s $x+u$ downstream and $x-u$ upstream. The times are added or subtracted.

**Choose $x$ wisely.** If the question asks for a speed, that’s usually what you call $x$.

In a word problem, you throw out an extra root because it **makes no sense**: a negative length, a speed slower than the current, a fraction of a person.`,
    rule: R`$t=\frac Sv$. The slower trip takes longer: $\frac S{\text{slower}}-\frac S{\text{faster}}=$ the difference. Check that the root makes sense.`,
    ex: [{ q: 'A motorboat went 24 km downstream and 24 km back in 7 h. The current is 1 km/h. Find the speed of the boat.', s: ['$\\frac{24}{x+1}+\\frac{24}{x-1}=7$.', '$24(x-1)+24(x+1)=7(x^2-1)$, $48x=7x^2-7$.', '$7x^2-48x-7=0$, $D=2304+196=2500$, $x=\\frac{48+50}{14}=7$. The other root is negative, so it doesn’t work.', 'Check: $\\frac{24}8+\\frac{24}6=3+4=7$.'], a: '7 km/h' }],
    oops: ['Subtracting the larger time from the smaller one. The difference comes out negative, and none of the equation’s roots make sense.', 'Not converting a difference in minutes to hours.'],
    gen: [
      r => { const a = r.i(3, 15), d = r.i(1, 9); return { q: `A rectangle has an area of ${a * (a + d)} cm², and one side is ${d} cm longer than the other. Find the shorter side.`, a, u: 'cm', h: `$x(x+${d})=${a * (a + d)}$`, s: `$${poly([1, d, -a * (a + d)])}=0$: $${a}$ and $${-a - d}$. The one that works is ${a}.`, v: V.find(x => x * (x + d) - a * (a + d), 0, 60)[0] }; },
      r => { const [v, d, S] = r.p([[60, 20, 240], [40, 10, 200], [60, 15, 300], [80, 20, 400], [50, 10, 300], [40, 20, 120], [70, 10, 560], [60, 30, 180], [45, 15, 180], [90, 10, 900]]); return { q: `A trip is ${S} km. Going ${d} km/h faster, the driver would have arrived 1 hour sooner. How fast was the driver going?`, a: v, u: 'km/h', h: R`$\frac{${S}}x-\frac{${S}}{x+${d}}=1$`, s: `$x^2+${d}x-${S * d}=0$, the positive root is ${v}.`, v: V.find(x => S / x - S / (x + d) - 1, 1, 300)[0], l: 2 }; },
      r => { const n = r.i(3, 20); return { q: `The product of two consecutive natural numbers is ${n * (n + 1)}. Find the smaller one.`, a: n, h: '$x(x+1)$', s: `$x^2+x-${n * (n + 1)}=0$, $x=${n}$.`, v: V.find(x => x * (x + 1) - n * (n + 1), 0, 60)[0] }; }
    ],
    tasks: [
      { q: 'Everyone at a meeting shook hands with everyone else. There were 45 handshakes in all. How many people were there?', a: 10, h: 'Each of the $x$ people shakes $x-1$ hands, but every handshake gets counted twice.', s: '$\\frac{x(x-1)}2=45$, $x^2-x-90=0$, $x=10$.', v: V.find(x => x * (x - 1) / 2 - 45, 1, 60)[0], l: 2 },
      { q: 'The first pipe fills a tank 5 h faster than the second. Together they take 6 h. How many hours does the first pipe take alone?', a: 10, u: 'h', h: '$\\frac1x+\\frac1{x+5}=\\frac16$', s: '$6(2x+5)=x^2+5x$, $x^2-7x-30=0$, $x=10$.', v: V.find(x => 1 / x + 1 / (x + 5) - 1 / 6, 1, 60)[0], l: 2 },
      { q: 'A path of constant width runs around a 10×15 m plot. The plot and the path together cover 300 m². How wide is the path?', a: 2.5, u: 'm', h: '$(10+2x)(15+2x)=300$', s: '$4x^2+50x-150=0$, $2x^2+25x-75=0$, $D=625+600=1225$, $x=\\frac{-25+35}{4}=2.5$.', v: V.find(x => (10 + 2 * x) * (15 + 2 * x) - 300, 0, 30)[0], l: 3 },
      { q: 'On a dry road the braking distance is about $\\frac{v^2}{200}$ meters, with $v$ in km/h. A car took 32 m to stop. How fast was it going?', a: 80, u: 'km/h', h: '$v^2=32\\cdot 200$', s: '$v^2=6400$, $v=80$. At half the speed, the distance would be four times shorter.', v: Math.sqrt(6400), l: 2 },
      { q: 'A motorcyclist and a cyclist each rode 90 km. The motorcyclist was 36 km/h faster and took 1 h 15 min less. How fast was the cyclist?', a: 36, u: 'km/h', h: '1 h 15 min = $\\frac54$ h', s: '$\\frac{90}x-\\frac{90}{x+36}=\\frac54$, $x^2+36x-2592=0$, $D=11664=108^2$, $x=36$.', v: V.find(x => 90 / x - 90 / (x + 36) - 1.25, 1, 200)[0], l: 3 }
    ] });

  T({ id: 'parabola', st, s, g, t: 'Quadratic functions', need: ['kvur', 'funkcii7'], goal: 'Sketch a parabola from its formula and find the maximum value.',
    say: R`
The graph of $y=ax^2+bx+c$ with $a\ne 0$ is always a parabola. You only need to know which way it opens, where its vertex is and where it crosses the axes.

**Which way it opens.** If $a>0$, it opens up, like a bowl. If $a<0$, it opens down, like a hill. The larger $|a|$ is, the narrower the parabola.

**The vertex.** A parabola is symmetric, so its axis runs exactly halfway between the roots. The roots are $\frac{-b\pm\sqrt D}{2a}$, and halfway between them is
$$x_0=-\frac{b}{2a},\qquad y_0=\text{substitute } x_0$$
**The $y$-axis:** when $x=0$, you get $y=c$. **The $x$-axis:** the roots of $ax^2+bx+c=0$.

Let’s graph $y=x^2-4x+3$. It opens up. $x_0=\frac42=2$, $y_0=4-8+3=-1$. The roots are 1 and 3. It crosses the $y$-axis at 3.
${fig.plot({ f: [x => x * x - 4 * x + 3], x: [-1.5, 5.5], y: [-2, 6], v: [2], p: [[2, -1, '(2; −1)', [8, 16]], [1, 0, '1', [-8, 16]], [3, 0, '3', [6, 16]], [0, 3, '3', [-9, -4]]] })}
**Maximum and minimum.** The vertex is the very lowest or the very highest point. So any “make it as large as possible” problem that gives you a parabola can be solved with the vertex formula.

**Completing the square** shows you the vertex right away: $y=(x-2)^2-1$.`,
    rule: R`$x_0=-\frac b{2a}$, $y_0=f(x_0)$. $y=a(x-x_0)^2+y_0$. If $a>0$, $y_0$ is the minimum. If $a<0$, $y_0$ is the maximum.`,
    ex: [{ q: 'You have 40 m of fencing. What shape of rectangular plot gives the largest area?', s: ['The perimeter is 40, so two adjacent sides add up to 20: $x$ and $20-x$. The area is $S=x(20-x)=-x^2+20x$.', 'The parabola opens down, so the maximum is at the vertex: $x_0=\\frac{-20}{-2}=10$.', 'The other side is 10 too. It’s a square, $S=100$.'], a: 'a 10 × 10 m square' }],
    oops: ['Losing the minus in $-\\frac b{2a}$.', 'Giving $x_0$ as the maximum value, when it’s really $y_0$.'],
    gen: [
      r => { const a = r.p([1, 1, 2, -1, -2, 3]), x = r.nz(-5, 5), y = r.i(-9, 9); return { q: `Find the vertex: $y=${poly([a, -2 * a * x, a * x * x + y])}$`, a: { p: [x, y] }, h: '$x_0=-\\frac b{2a}$, then substitute.', s: R`$x_0=\frac{${2 * a * x}}{${2 * a}}=${x}$, $y_0=${y}$.`, v: q => { const f = z => a * z * z - 2 * a * x * z + a * x * x + y; return Math.abs(f(q.p[0]) - q.p[1]) < 1e-9 && Math.abs(f(q.p[0] - 1) - f(q.p[0] + 1)) < 1e-9; } }; },
      r => { const a = r.p([1, 2, -1, -2, -3]), x = r.nz(-6, 6), y = r.i(-9, 20); return { q: `Find the ${a > 0 ? 'minimum' : 'maximum'} value of the function $y=${poly([a, -2 * a * x, a * x * x + y])}$.`, a: y, h: 'It’s the height of the vertex, $y_0$.', s: `$x_0=${x}$, $y_0=${y}$.`, v: (() => { let m = a > 0 ? 1e9 : -1e9; for (let z = -10; z <= 10; z++) { const f = a * z * z - 2 * a * x * z + a * x * x + y; m = a > 0 ? Math.min(m, f) : Math.max(m, f); } return m; })(), l: 2 }; },
      r => { const [p, q] = r.two(-6, 6); return { q: `At which points does the parabola $y=${poly([1, -p - q, p * q])}$ cross the $x$-axis? Enter both values of $x$.`, a: [p, q], h: 'Set it equal to zero.', s: `The roots are $${p}$ and $${q}$.`, v: V.root(x => x * x - (p + q) * x + p * q) }; }
    ],
    tasks: [
      { q: `What are the signs of $a$ and $c$?${fig.plot({ f: [x => -.5 * x * x + x + 3], x: [-4, 5], y: [-3, 5] })}`, opts: ['$a<0$, $c>0$', '$a>0$, $c>0$', '$a<0$, $c<0$', '$a>0$, $c<0$'], h: 'Look at which way it opens and where it meets the $y$-axis.', s: 'It opens down: $a<0$. It crosses the $y$-axis above zero: $c>0$.', v: true },
      { q: 'A ball is thrown upward: $h=20t-5t^2$ (meters, seconds). What’s the greatest height it reaches?', a: 20, u: 'm', h: 'The vertex is at $t=\\frac{20}{10}$.', s: '$t=2$, $h=40-20=20$.', v: Math.max(...[...Array(401)].map((_, i) => 20 * i / 100 - 5 * (i / 100) ** 2)), l: 2 },
      { q: 'And after how many seconds does the ball from the last problem land? $h=20t-5t^2$', a: 4, u: 's', h: '$h=0$', s: '$5t(4-t)=0$, $t=4$.', v: V.find(t => 20 * t - 5 * t * t, .5, 10)[0] },
      { q: 'When a ticket costs $p$ thousand tenge, $50-2p$ tickets are sold. Which price brings in the most money?', a: 12.5, u: 'thousand ₸', h: '$S=p(50-2p)$', s: '$S=-2p^2+50p$, $p_0=\\frac{50}{4}=12.5$.', v: (() => { let b = 0, m = 0; for (let p = 0; p <= 250; p++) { const z = p / 10 * (50 - p / 5); if (z > m + 1e-9) { m = z; b = p / 10; } } return b; })(), l: 3 },
      { q: 'For which values of $m$ does the parabola $y=x^2-4x+m$ lie entirely above the $x$-axis? Write your answer as an interval.', a: { i: '(4;∞)' }, h: 'There are no roots: $D<0$.', s: '$16-4m<0$, $m>4$.', v: V.ineq(m => 16 - 4 * m < -1e-9), l: 3 }
    ] });

  T({ id: 'stat', st, s: 'Probability', g, t: 'Statistics: median, range, variance', need: ['srednee', 'koren'], goal: 'Know when the average is misleading.',
    say: R`
Five people at a driving school earn 200, 210, 220, 230 and 1,140 thousand. The mean is 400, but nobody earns anything like that. One huge number dragged it up.

**The median** is the middle of the ordered list: 200, 210, **220**, 230, 1,140. Half the values are no larger, half are no smaller. Outliers don’t bother it. If there’s an even number of values, take the mean of the two in the middle.

**The mode** is the most common value. It helps where a mean makes no sense, as with shoe sizes.

**The range** is the maximum minus the minimum.

**The variance** shows how spread out the data is around the mean. Two drivers each use 8 liters on average:
${fig.table({ h: ['Driver', 'Fuel use', 'Deviations', 'Squares'], r: [['A', '7, 8, 9', '−1, 0, 1', '1, 0, 1'], ['B', '4, 8, 12', '−4, 0, 4', '16, 0, 16']] })}
You can’t just add up the deviations, because you’d get 0. So you square them and take the mean: $\frac{2}{3}$ for A, $\frac{32}{3}$ for B. The square root of the variance is the **standard deviation**, and it’s in the same units as the data.

**The frequency** is how many times a value appears. **The relative frequency** is its share of the total.`,
    rule: R`Variance: $D=\frac{(x_1-\bar x)^2+\ldots+(x_n-\bar x)^2}{n}$, $\sigma=\sqrt D$. Median: the middle of the ordered list. Here $\bar x$ is the mean, $\sigma$ (sigma) is the standard deviation, and $D$ is the variance, not the discriminant.`,
    ex: [{ q: 'Find the mean, median and variance: 3, 7, 5, 9.', s: ['Mean: $24\\div 4=6$.', 'In order: 3, 5, 7, 9. The median is $\\frac{5+7}2=6$.', 'Squared deviations: 9, 1, 1, 9. The variance is $20\\div 4=5$.'], a: 'mean 6, median 6, variance 5' }],
    oops: ['Taking the middle value without putting the list in order first.'],
    gen: [
      r => { const n = r.p([5, 6, 7]), a = [...Array(n)].map(() => r.i(1, 30)), b = a.slice().sort((x, y) => x - y), m = n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; return { q: `Find the median: ${a.join(', ')}.`, a: m, h: 'Put the numbers in order first.', s: `${b.join(', ')}. The middle is ${num(m)}.`, v: (() => { const c = a.slice(); while (c.length > 2) { c.splice(c.indexOf(Math.max(...c)), 1); c.splice(c.indexOf(Math.min(...c)), 1); } return c.reduce((x, y) => x + y) / c.length; })() }; },
      r => { const m = r.i(5, 20), d = r.i(1, 4), e = r.i(1, 4), a = r.sh([m - d, m + d, m - e, m + e]); return { q: `Find the variance: ${a.join(', ')}.`, a: (d * d + e * e) / 2, h: `The mean is ${m}. Now square the deviations.`, s: `The squares: ${a.map(x => (x - m) ** 2).join(', ')}. Their mean is ${num((d * d + e * e) / 2)}.`, v: a.reduce((q, x) => q + x * x, 0) / 4 - (a.reduce((q, x) => q + x) / 4) ** 2, l: 2 }; },
      r => { const n = r.i(3, 6), a = [...Array(n)].map(() => r.i(5, 60)); return { q: `Find the range: ${a.join(', ')}.`, a: Math.max(...a) - Math.min(...a), h: 'The largest minus the smallest.', s: `$${Math.max(...a)}-${Math.min(...a)}=${Math.max(...a) - Math.min(...a)}$.`, v: a.slice().sort((x, y) => y - x)[0] - a.slice().sort((x, y) => x - y)[0] }; }
    ],
    tasks: [
      { q: 'The number 100 was added to the list 4, 6, 8, 10. Which changes more?', opts: ['the mean', 'the median', 'both the same'], h: 'Calculate both.', s: 'The mean went from 7 to 25.6, the median went from 7 to 8.', v: 128 / 5 - 7 > 8 - 7 },
      { q: 'A student’s grades: 5 six times, 4 ten times and 3 four times. Find the mean grade.', a: 4.1, h: 'Multiply each grade by its frequency.', s: '$\\frac{30+40+12}{20}=4.1$.', v: (5 * 6 + 4 * 10 + 3 * 4) / 20, l: 2 },
      { q: 'Every number in a list was increased by 10. What happened to the variance?', opts: ['it didn’t change', 'it grew by 10', 'it became 10 times larger', 'it grew by 100'], h: 'Did the deviations from the mean change?', s: 'The mean grew by 10 too, so the deviations stayed the same.', v: true, l: 2 },
      { q: 'The median of the list 3, 5, $x$, 11 (in increasing order) is 7. Find $x$.', a: 9, h: '$\\frac{5+x}2=7$', s: '$x=9$.', v: 7 * 2 - 5, l: 2 }
    ] });

  T({ id: 'chetyr', st, s: G, g, t: 'Quadrilaterals', need: ['ravtreug'], goal: 'See how parallelograms, rhombuses, rectangles and squares are related.',
    say: R`
A diagonal splits any quadrilateral into two triangles, so its angles add up to $2\cdot 180=360°$.

**A parallelogram** has opposite sides that are parallel. A diagonal splits it into two congruent triangles (they share a side, and the alternate angles are equal). All its properties follow from that:
${fig.geo({ p: { A: [0, 0], D: [4.4, 0], C: [5.8, 2.4], B: [1.4, 2.4], O: [2.9, 1.2] }, s: ['AB', 'BC', 'CD', 'DA'], d: ['AC', 'BD'], tick: [['AO', 1], ['OC', 1], ['BO', 2], ['OD', 2]], off: { O: [0, -16] } })}
- opposite sides are equal;
- opposite angles are equal, and adjacent ones add up to 180°;
- the diagonals **cut each other in half**.

**Special parallelograms:**
- **rectangle:** all angles are right angles, and the diagonals are equal;
- **rhombus:** all sides are equal, and the diagonals are perpendicular and bisect the angles;
- **square:** both of these at once.

**A trapezoid** has only two parallel sides, called the bases. Its **midsegment** joins the midpoints of the legs and equals half the sum of the bases.

**The midsegment of a triangle** joins the midpoints of two sides. It’s parallel to the third side and half as long.`,
    rule: R`The midsegment of a triangle $=\frac a2$, of a trapezoid $=\frac{a+b}2$. The angles of an $n$-sided polygon add up to $180°(n-2)$.`,
    ex: [{ q: 'The bisector of angle $A$ of a parallelogram splits side $BC$ into segments $BK=5$ and $KC=3$. Find the perimeter.', s: ['Angle $BKA$ equals angle $KAD$ (alternate angles), which equals angle $BAK$ (bisector).', 'So triangle $ABK$ is isosceles: $AB=BK=5$.', '$BC=8$, and the perimeter is $2\\cdot(5+8)=26$.'], a: '26' }],
    oops: ['Thinking that the diagonals are equal in every parallelogram. That’s only true for a rectangle.'],
    gen: [
      r => { const a = r.i(25, 155); return { q: `One angle of a parallelogram is ${a}°. Find the angle next to it.`, a: 180 - a, u: '°', h: 'Adjacent angles add up to 180°, because the sides are parallel.', s: `$180-${a}=${180 - a}$.`, v: (360 - 2 * a) / 2 }; },
      r => { const a = r.i(3, 20), b = a + r.i(1, 10) * 2; return { q: `The bases of a trapezoid are ${a} and ${b} cm. Find the midsegment.`, a: (a + b) / 2, u: 'cm', h: 'Half the sum of the bases.', s: R`$\frac{${a}+${b}}2=${num((a + b) / 2)}$.`, v: a + (b - a) / 2 }; },
      r => { const n = r.i(5, 12); return { q: `Find the sum of the angles of a convex polygon with ${n} sides.`, a: 180 * (n - 2), u: '°', h: `The diagonals from one vertex cut it into ${n - 2} triangles.`, s: R`$180\cdot ${n - 2}=${180 * (n - 2)}$.`, v: 180 * n - 360 }; },
      r => { const a = r.i(4, 15), k = r.i(1, 8); return { q: `The perimeter of a parallelogram is ${2 * (2 * a + k)} cm, and one side is ${k} cm longer than the other. Find the shorter side.`, a, u: 'cm', h: 'Two adjacent sides add up to half the perimeter.', s: `$x+x+${k}=${2 * a + k}$, $x=${a}$.`, v: (2 * a + k - k) / 2, l: 2 }; }
    ],
    tasks: [
      { q: 'The diagonals of a quadrilateral are equal and cut each other in half. What must it be?', opts: ['a rectangle', 'a rhombus', 'a square', 'a trapezoid'], h: 'Cut in half means a parallelogram. What do equal diagonals tell you?', s: 'A parallelogram with equal diagonals is a rectangle. It doesn’t have to be a square.' },
      { q: 'The sides of a triangle are 8, 10 and 14. Find the perimeter of the triangle formed by its midsegments.', a: 16, h: 'Each midsegment is half as long as a side.', s: '$32\\div 2=16$.', v: 4 + 5 + 7 },
      { q: 'A rhombus has a 60° angle and a side of 9. Find the shorter diagonal.', a: 9, h: 'It cuts off a triangle with two equal sides and a 60° angle.', s: 'A triangle like that is equilateral: 9.', v: Math.sqrt(81 + 81 - 2 * 81 * .5), l: 2 },
      { q: 'In a rectangle, the angle between the diagonals is 60° and the shorter side is 7. Find the diagonal.', a: 14, h: 'The halves of the diagonals are equal.', s: 'The triangle on the shorter side is equilateral, so half the diagonal is 7.', v: 7 / Math.sin(Math.PI / 6), l: 2 },
      { q: 'Each angle of a regular polygon is 150°. How many sides does it have?', a: 12, h: 'Each exterior angle is 30°, and all the exterior angles add up to 360°.', s: '$360\\div 30=12$.', v: 360 / (180 - 150), l: 3 }
    ] });

  T({ id: 'pifagor', st, s: G, g, t: 'The Pythagorean theorem', need: ['korni2', 'treug'], goal: 'Prove the theorem with a picture and find any side.',
    say: R`
In a right triangle, the sides that form the right angle are the **legs**. The third side, the longest one, is the **hypotenuse**.
$$a^2+b^2=c^2$$
**Proof with a picture.** Take a square with side $a+b$ and put four identical triangles in its corners.
${fig.geo({ p: { A: [0, 0], B: [5, 0], C: [5, 5], D: [0, 5], K: [3, 0], L: [5, 3], M: [2, 5], N: [0, 2] }, s: ['AB', 'BC', 'CD', 'DA', 'KL', 'LM', 'MN', 'NK'], f: ['KLMN'], hide: ['A', 'B', 'C', 'D', 'K', 'L', 'M', 'N'], t: [[2.5, 2.5, 'c²'], [1.5, -.35, 'a'], [4, -.35, 'b'], [5.35, 1.5, 'a'], [5.35, 4, 'b']], h: 200 })}
The shape left inside has sides of length $c$. Its angles are right angles: the acute angles of the triangle add up to 90°, and a straight angle is 180°, which leaves 90°. So it’s a square with area $c^2$. The total area is $(a+b)^2=c^2+4\cdot\frac{ab}2$. Expand it: $a^2+2ab+b^2=c^2+2ab$. Take away $2ab$, and the theorem is proved.

**To find a leg,** subtract: $a^2=c^2-b^2$.

**It works in reverse too:** if $a^2+b^2=c^2$, the angle is a right angle. That’s how builders check corners with a 3, 4, 5 rope.

**Triples worth remembering:** 3-4-5, 5-12-13, 8-15-17, 7-24-25, and any multiple of them, like 6-8-10.

**The diagonal of a square** is $a\sqrt2$. **The height of an equilateral** triangle is $\frac{a\sqrt3}2$.

**The distance between two points** in the plane is a hypotenuse too: $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$.`,
    rule: R`$c=\sqrt{a^2+b^2}$, $a=\sqrt{c^2-b^2}$, $d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$`,
    ex: [{ q: 'An isosceles triangle has two sides of 13 and a base of 10. Find its area.', s: ['The height cuts the base in half: 5.', '$h=\\sqrt{13^2-5^2}=\\sqrt{144}=12$.', '$S=\\frac{10\\cdot 12}2=60$.'], a: '60' }],
    oops: ['Adding when you’re looking for a leg. First work out which side is the hypotenuse: it’s opposite the right angle.', 'Forgetting to take the square root at the end.'],
    gen: [
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), k = r.i(1, 4); return { q: `The legs are ${a * k} and ${b * k}. Find the hypotenuse.`, a: c * k, h: '$c^2=a^2+b^2$', s: R`$\sqrt{${(a * k) ** 2}+${(b * k) ** 2}}=\sqrt{${(c * k) ** 2}}=${c * k}$.`, v: Math.hypot(a * k, b * k) }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = r.i(1, 4), w = r.i(0, 1); return { q: `The hypotenuse is ${c * k} and one leg is ${(w ? a : b) * k}. Find the other leg.`, a: (w ? b : a) * k, h: 'Subtract the square of the leg from the square of the hypotenuse.', s: R`$\sqrt{${(c * k) ** 2}-${((w ? a : b) * k) ** 2}}=${(w ? b : a) * k}$.`, v: Math.sqrt((c * k) ** 2 - ((w ? a : b) * k) ** 2) }; },
      r => { const x = r.i(-5, 5), y = r.i(-5, 5), [a, b, c] = r.p([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 6, 10]]), p = r.p([1, -1]), q = r.p([1, -1]); return { q: `Find the distance between the points $(${x};${y})$ and $(${x + p * a};${y + q * b})$.`, a: c, h: 'How much do the $x$ values differ? And the $y$ values? Those are the legs.', s: R`$\sqrt{${a}^2+${b}^2}=${c}$.`, v: Math.hypot(a, b), l: 2 }; }
    ],
    tasks: [
      { q: 'A TV measures 48 cm by 64 cm. How long is its diagonal?', a: 80, u: 'cm', h: 'It’s 3-4-5, scaled up by a factor of 16.', s: '$\\sqrt{2304+4096}=80$.', v: Math.hypot(48, 64) },
      { q: 'The diagonal of a square is $6\\sqrt2$. Find the side.', a: 6, h: '$d=a\\sqrt2$', s: '$a=6$.', v: 6 * Math.SQRT2 / Math.SQRT2 },
      { q: 'The foot of a 5 m ladder is 3 m from a wall. It was pulled out 1 m farther. How many meters did the top slide down?', a: 1, u: 'm', h: 'Find the height before and after.', s: 'It was $\\sqrt{25-9}=4$, and now it’s $\\sqrt{25-16}=3$. That’s 1 m lower.', v: 4 - 3, l: 2 },
      { q: 'The legs are 6 and 8. Find the height drawn to the hypotenuse.', a: 4.8, h: 'Calculate the area in two ways.', s: 'The hypotenuse is 10. $\\frac{6\\cdot 8}2=\\frac{10h}2$, $h=4.8$.', v: 48 / 10, l: 2 },
      { q: 'A triangle has sides 10, 24 and 26. What kind of triangle is it?', opts: ['right', 'acute', 'obtuse'], h: 'Compare $26^2$ with the sum of the other two squares.', s: '$100+576=676=26^2$.', v: 100 + 576 === 676 }
    ] });

  T({ id: 'trigostr', st, s: G, g, t: 'Sine, cosine, tangent', need: ['pifagor', 'proporcii'], goal: 'See that sine is just a ratio of sides.',
    say: R`
Take two right triangles with the same acute angle, one small and one large. They have the same shape, and one is a scaled-up copy of the other. So **the ratios of their sides are the same** and depend only on the angle. These ratios have names.
${fig.geo({ p: { A: [0, 0], C: [4, 0], B: [4, 3] }, s: ['AB', 'BC', 'AC'], q: ['ACB'], ar: [['C', 'A', 'B', 'α', 30]], l: { AB: 'hypotenuse', BC: 'opposite', AC: 'adjacent' }, w: 330, m: 84 })}
$$\sin\alpha=\frac{\text{opposite}}{\text{hypotenuse}},\quad \cos\alpha=\frac{\text{adjacent}}{\text{hypotenuse}},\quad \tan \alpha=\frac{\text{opposite}}{\text{adjacent}}$$
A sine of 0.6 means that the opposite leg is 60% of the hypotenuse. **The tangent is the slope.** A road sign that says “12% grade” is telling you that $\tan \alpha=0.12$: for every 100 m forward, the road climbs 12 m.

**The main identity.** By the Pythagorean theorem, $a^2+b^2=c^2$. Divide by $c^2$: $\sin^2\alpha+\cos^2\alpha=1$. If you know one, you can find the other.

**The table** comes from two triangles: half of a square and half of an equilateral triangle.
${fig.table({ h: ['', '30°', '45°', '60°'], side: 1, r: [['sin', '$\\frac12$', '$\\frac{\\sqrt2}2$', '$\\frac{\\sqrt3}2$'], ['cos', '$\\frac{\\sqrt3}2$', '$\\frac{\\sqrt2}2$', '$\\frac12$'], ['tan', '$\\frac{\\sqrt3}3$', '$1$', '$\\sqrt3$']] })}
Notice that $\sin 30°=\cos 60°$. It’s always true that $\sin\alpha=\cos(90°-\alpha)$, because the leg opposite one acute angle is adjacent to the other.`,
    rule: R`$\sin^2\alpha+\cos^2\alpha=1$, $\tan\alpha=\frac{\sin\alpha}{\cos\alpha}$, $\cot\alpha=\frac1{\tan\alpha}$, $\sin(90°-\alpha)=\cos\alpha$`,
    ex: [{ q: 'A pole casts a 12 m shadow when the sun is 30° above the horizon. How tall is the pole?', s: ['The height is opposite the angle, and the shadow is adjacent to it: $\\tan 30°=\\frac h{12}$.', '$h=12\\cdot\\frac{\\sqrt3}3=4\\sqrt3\\approx 6.9$ m.'], a: '$4\\sqrt3$ m' }],
    oops: ['Mixing up the opposite and adjacent legs. Mark the angle you need on the picture first.'],
    gen: [
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13], [15, 8, 17]]), k = r.i(1, 3), w = r.i(0, 2); return { q: `In a right triangle, the leg opposite angle $\\alpha$ is ${a * k}, the adjacent leg is ${b * k} and the hypotenuse is ${c * k}. Find $${['\\sin', '\\cos', '\\tan'][w]}\\alpha$.`, a: [a / c, b / c, a / b][w], h: ['Opposite over hypotenuse.', 'Adjacent over hypotenuse.', 'Opposite over adjacent.'][w], s: `$${[rawfr(a, c), rawfr(b, c), rawfr(a, b)][w]}$.`, v: [k * a / Math.hypot(a * k, b * k), k * b / Math.hypot(a * k, b * k), Math.tan(Math.atan2(a, b))][w] }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [20, 21, 29], [12, 5, 13]]), w = r.i(0, 1); return { q: `$\\${w ? 'cos' : 'sin'}\\alpha=${rawfr(a, c)}$, and the angle is acute. Find $\\${w ? 'sin' : 'cos'}\\alpha$.`, a: b / c, h: 'Use the main identity.', s: R`$\sqrt{1-${rawfr(a * a, c * c)}}=\sqrt{${rawfr(b * b, c * c)}}=${rawfr(b, c)}$.`, v: Math.sqrt(1 - (a / c) ** 2), l: 2 }; },
      r => { const h = r.i(2, 15) * 2, w = r.p([[30, 'sin', .5, 'opposite'], [60, 'cos', .5, 'adjacent']]); return { q: `The hypotenuse is ${h}. Find the leg ${w[3] === 'opposite' ? `opposite the ${w[0]}° angle` : `adjacent to the ${w[0]}° angle`}.`, a: h / 2, h: `$\\${w[1]}${w[0]}°=\\frac12$`, s: R`$${h}\cdot\frac12=${h / 2}$.`, v: h * Math[w[1]](w[0] * Math.PI / 180) }; }
    ],
    tasks: [
      { q: '$2\\sin 30°+\\tan 45°$', a: 2, h: 'Use the table.', s: '$2\\cdot\\frac12+1=2$.', v: 2 * Math.sin(Math.PI / 6) + 1 },
      { q: 'A road climbs 60 m for every 1,500 m of horizontal distance. What’s its grade in percent?', a: 4, u: '%', h: 'It’s the tangent as a percent.', s: '$\\frac{60}{1500}=0.04=4\\%$.', v: 60 / 1500 * 100 },
      { q: 'The hypotenuse is 10 and an angle is 45°. Find a leg.', a: 5 * Math.SQRT2, h: '$10\\cdot\\sin 45°$', s: '$10\\cdot\\frac{\\sqrt2}2=5\\sqrt2$.', v: Math.sqrt(50), l: 2 },
      { q: 'Simplify: $\\frac{1-\\cos^2\\alpha}{\\sin\\alpha\\cos\\alpha}$', opts: ['$\\tan\\alpha$', '$\\cot\\alpha$', '$\\sin\\alpha$', '$1$'], h: 'Replace $1-\\cos^2\\alpha$.', s: '$\\frac{\\sin^2\\alpha}{\\sin\\alpha\\cos\\alpha}=\\tan\\alpha$.', v: Math.abs((1 - Math.cos(.7) ** 2) / Math.sin(.7) / Math.cos(.7) - Math.tan(.7)) < 1e-9, l: 2 },
      { q: 'An isosceles trapezoid has a height of 6 and bases of 4 and 16. Find the tangent of the angle at the longer base.', a: 1, h: 'Draw the heights. How long is the leg left over at the side?', s: '$(16-4)\\div 2=6$, $\\frac66=1$, so the angle is 45°.', v: 6 / ((16 - 4) / 2), l: 2 }
    ] });

  T({ id: 'ploshadi', st, s: G, g, t: 'Areas of shapes', need: ['trigostr', 'chetyr'], goal: 'Derive every area formula from a rectangle.',
    say: R`
It all starts with the rectangle: $S=ab$. You can turn the other shapes into one.

**Parallelogram.** Cut a triangle off the left and attach it on the right. You get a rectangle with the same height: $S=ah$.
${fig.geo({ p: { A: [0, 0], D: [5, 0], C: [6.5, 2.4], B: [1.5, 2.4], H: [1.5, 0], K: [6.5, 0] }, s: ['AB', 'BC', 'CD', 'DA'], d: ['BH', 'CK', 'DK'], f: ['ABH'], q: ['BHD'], hide: ['K'], l: { BH: 'h' } })}
**A triangle** is half a parallelogram: $S=\frac12ah$. The height can also land outside the triangle.

**Trapezoid.** A diagonal splits it into two triangles with the same height: $\frac12ah+\frac12bh=\frac{a+b}2h$.

**A rhombus** (or any quadrilateral with perpendicular diagonals) is half of a rectangle with sides $d_1$ and $d_2$.

**Using sine.** The height of a triangle is $b\sin C$, so $S=\frac12ab\sin C$.

**From three sides, Heron’s formula:** $p$ is half the perimeter, and $S=\sqrt{p(p-a)(p-b)(p-c)}$.

**Good to know:** when triangles have the same height, their areas are in the same ratio as their bases. So a median splits a triangle into two parts of equal area, even though the parts may look nothing alike.`,
    rule: R`$S_\triangle=\frac12ah=\frac12ab\sin C=\sqrt{p(p-a)(p-b)(p-c)}$; parallelogram $ah=ab\sin\alpha$; rhombus $\frac{d_1d_2}2$; trapezoid $\frac{a+b}2h$`,
    ex: [{ q: 'A triangle has sides 13, 14 and 15. Find its area and the height to the side of 14.', s: ['$p=\\frac{13+14+15}2=21$.', '$S=\\sqrt{21\\cdot 8\\cdot 7\\cdot 6}=\\sqrt{7056}=84$.', '$84=\\frac12\\cdot 14\\cdot h$, $h=12$.'], a: 'area 84, height 12' }],
    oops: ['Multiplying the base by the slanted side instead of the height.', 'Forgetting the half for a triangle.'],
    gen: [
      r => { const a = r.i(3, 20), h = r.i(2, 15); return { q: `A side of a triangle is ${a}, and the height to it is ${h}. Find the area.`, a: a * h / 2, h: 'Half the product.', s: R`$\frac12\cdot ${a}\cdot ${h}=${num(a * h / 2)}$.`, v: a * h - a * h / 2 }; },
      r => { const a = r.i(3, 15), b = a + r.i(1, 10), h = r.i(2, 12); return { q: `The bases of a trapezoid are ${a} and ${b}, and the height is ${h}. Find the area.`, a: (a + b) * h / 2, h: 'Half the sum of the bases times the height.', s: R`$\frac{${a}+${b}}2\cdot ${h}=${num((a + b) * h / 2)}$.`, v: a * h + (b - a) * h / 2 }; },
      r => { const a = r.i(2, 12) * 2, b = r.i(3, 15), c = r.p([[30, .5], [150, .5]]); return { q: `Two sides of a triangle are ${a} and ${b}, and the angle between them is ${c[0]}°. Find the area.`, a: a * b / 4, h: `$\\sin ${c[0]}°=\\frac12$`, s: R`$\frac12\cdot ${a}\cdot ${b}\cdot\frac12=${num(a * b / 4)}$.`, v: a * b * Math.sin(c[0] * Math.PI / 180) / 2, l: 2 }; },
      r => { const a = r.i(2, 12), b = r.i(2, 12); return { q: `The diagonals of a rhombus are ${2 * a} and ${2 * b}. Find the area.`, a: 2 * a * b, h: 'Half the product of the diagonals.', s: R`$\frac{${2 * a}\cdot ${2 * b}}2=${2 * a * b}$.`, v: 4 * (a * b / 2) }; }
    ],
    tasks: [
      { q: 'The area of a parallelogram is 48, and its heights are 4 and 6. Find the perimeter.', a: 40, h: 'Find each side.', s: '$48\\div 4=12$, $48\\div 6=8$, so the perimeter is 40.', v: 2 * (48 / 4 + 48 / 6), l: 2 },
      { q: 'The diagonals of a rhombus are 10 and 24. Find its side.', a: 13, h: 'The halves of the diagonals are the legs.', s: '$\\sqrt{5^2+12^2}=13$.', v: Math.hypot(5, 12), l: 2 },
      { q: 'All three medians are drawn in a triangle with area 36. They cut it into six small triangles. What’s the area of each one?', a: 6, h: 'Three medians make six parts of equal area.', s: '$36\\div 6=6$.', v: 36 / 6, l: 2 },
      { q: 'An equilateral triangle has a side of 4. Find its area.', a: 4 * Math.sqrt(3), h: '$\\frac12\\cdot 4\\cdot 4\\cdot\\sin 60°$', s: '$8\\cdot\\frac{\\sqrt3}2=4\\sqrt3$.', v: Math.sqrt(6 * 2 * 2 * 2), l: 2 },
      { q: 'What’s the area of an isosceles trapezoid with bases 6 and 14 and legs of 5?', a: 30, h: 'Draw the height. The leg of the right triangle at the side is 4.', s: '$h=\\sqrt{25-16}=3$, $S=10\\cdot 3=30$.', v: 10 * Math.sqrt(25 - 16), l: 3 }
    ] });
})();
