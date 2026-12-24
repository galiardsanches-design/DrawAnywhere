(function () {
  const { num, gcd, lcm, fr, rawfr, rd, poly, sg, pr, nice } = M;
  const st = 'e6', g = 9, s = 'Algebra', G = 'Geometry', PI = Math.PI;
  const one = (f, e = 1e-9) => a => Math.abs(f(a)) < e;
  const br = a => a ? `(x${sg(-a)})` : 'x';
  const E = 1e-9;

  T({ id: 'intervaly', st, s, g, t: 'Quadratic inequalities and sign charts', need: ['parabola', 'neravn'], goal: 'Solve any inequality with a product or a fraction using one method.',
    say: R`
$x^2-5x+4<0$. Picture the parabola: it opens up, and its roots are 1 and 4. It’s below the axis only **between** the roots. The answer is $(1;4)$.
${fig.plot({ f: [x => x * x - 5 * x + 4], x: [-1, 6], y: [-3, 5], p: [[1, 0, '1', [-10, 16]], [4, 0, '4', [6, 16]]] })}
**The sign chart method** doesn’t need a picture of a parabola, and it works for any number of factors. The idea: an expression can only change sign by passing through zero (or through a forbidden point). Between those points the sign stays the same.

- move everything to the left and factor;
- mark the zeros on a number line: filled in if the inequality includes “or equal to”; zeros of the **denominator** are always open;
- find the sign on one interval by substituting a number;
- from there, the signs alternate.

$(x+2)(x-1)(x-5)\ge 0$. When $x=10$, all the factors are positive: plus. Now move left:
${fig.line({ bare: 1, x: [-5, 8], p: [[-2, '−2'], [1, '1'], [5, '5']], signs: [[-3.7, '−', 'rt'], [-.5, '+'], [3, '−', 'rt'], [6.7, '+']] })}
The answer: $[-2;1]\cup[5;\infty)$.

**An even power doesn’t change the sign.** When you pass the root of the factor $(x-3)^2$, the sign stays the same, because a square is never negative.

**A fraction** behaves like a product: $\frac{x-1}{x+3}$ and $(x-1)(x+3)$ have the same sign. You can’t multiply the inequality by $x+3$, because you don’t know its sign.`,
    rule: 'Everything to the left → factors → zeros on the number line → the sign on one interval → alternate (except at even powers). Zeros of the denominator are always open.',
    ex: [{ q: '$\\frac{x^2-x-6}{x-1}\\le 0$', s: ['Factor: $\\frac{(x-3)(x+2)}{x-1}\\le 0$.', 'The points: $-2$ and 3 are filled in, 1 is open.', 'When $x=10$, it’s a plus. Moving left: $(1;3)$ minus, $(-2;1)$ plus, left of $-2$ minus.', 'We need minus or zero.'], a: '$(-\\infty;-2]\\cup(1;3]$' }],
    oops: ['Turning $x^2<9$ into $x<\\pm 3$. The correct answer is $-3<x<3$.', 'Multiplying both sides by the denominator without knowing its sign.', 'Including a zero of the denominator in the answer.'],
    gen: [
      r => { let a = r.i(-7, 5), b = a + r.i(1, 7); const k = r.i(0, 3), S = ['<', '>', '\\le', '\\ge'][k]; const i = [`(${a};${b})`, `(-∞;${a})∪(${b};∞)`, `[${a};${b}]`, `(-∞;${a}]∪[${b};∞)`][k]; const f = x => (x - a) * (x - b); return { q: `$${poly([1, -a - b, a * b])}${S}0$`, a: { i }, h: 'Find the roots. Where is the parabola below the axis, and where is it above?', s: `The roots are $${a}$ and $${b}$, and it opens up. ${k % 2 ? 'It’s above the axis outside the roots.' : 'It’s below the axis between the roots.'}`, v: V.ineq(x => [f(x) < -E, f(x) > E, f(x) <= E, f(x) >= -E][k]) }; },
      r => { const c = [r.i(-8, -3), r.i(-2, 2), r.i(3, 8)], k = r.i(0, 1); const f = x => (x - c[0]) * (x - c[1]) * (x - c[2]); return { q: `$${br(c[0])}${br(c[1])}${br(c[2])}${k ? '>' : '<'}0$`, a: { i: k ? `(${c[0]};${c[1]})∪(${c[2]};∞)` : `(-∞;${c[0]})∪(${c[1]};${c[2]})` }, h: 'To the right of all the roots it’s a plus, then alternate.', s: `The zeros are $${c.join(', ')}$. The signs from left to right: minus, plus, minus, plus.`, v: V.ineq(x => k ? f(x) > E : f(x) < -E), l: 2 }; },
      r => { const [a, b] = r.two(-7, 7), k = r.i(0, 1), lo = Math.min(a, b), hi = Math.max(a, b); const f = x => (x - a) / (x - b); const i = k ? `(-∞;${lo}${lo === a ? ']' : ')'}∪${hi === a ? '[' : '('}${hi};∞)` : `${lo === a ? '[' : '('}${lo};${hi}${hi === a ? ']' : ')'}`; return { q: R`$\frac{x${sg(-a)}}{x${sg(-b)}}${k ? '\\ge' : '\\le'} 0$`.replace('x+0', 'x').replace('x+0', 'x'), a: { i }, h: `The point $${b}$ is always open.`, s: `The zeros: $${a}$ (included) and $${b}$ (not included). To the right of both it’s a plus, and between them it’s a minus.`, v: V.ineq(x => Math.abs(x - b) < 1e-9 ? false : k ? f(x) >= -E : f(x) <= E), l: 2 }; }
    ],
    tasks: [
      { q: '$x^2\\ge 16$', a: { i: '(-∞;-4]∪[4;∞)' }, h: '$(x-4)(x+4)\\ge 0$', s: 'It’s outside the roots.', v: V.ineq(x => x * x >= 16 - E) },
      { q: '$x^2+2x+3>0$', opts: ['true for every $x$', 'no solutions', '$x>-1$', '$x>0$'], h: 'Find $D$ and remember which way the parabola opens.', s: '$D=4-12<0$ and it opens up, so the whole parabola is above the axis.', v: [-50, -1, 0, 3].every(x => x * x + 2 * x + 3 > 0), l: 2 },
      { q: '$(x-2)^2(x-5)\\le 0$', a: { i: '(-∞;5]' }, h: 'The sign doesn’t change at 2.', s: 'A square is never negative, so $x-5$ decides the sign. The number 2 works too.', v: V.ineq(x => (x - 2) ** 2 * (x - 5) <= E), l: 2 },
      { q: '$\\frac{3}{x}<1$', a: { i: '(-∞;0)∪(3;∞)' }, h: 'Move the 1 to the left and use a common denominator.', s: '$\\frac{3-x}x<0$, which means $\\frac{x-3}x>0$.', v: V.ineq(x => Math.abs(x) < 1e-9 ? false : 3 / x < 1 - E), l: 3 },
      { q: 'For which $x$ is $\\sqrt{6x-x^2}$ defined?', a: { i: '[0;6]' }, h: '$6x-x^2\\ge 0$', s: '$x(6-x)\\ge 0$: between the roots, endpoints included.', v: V.ineq(x => 6 * x - x * x >= -E), l: 2 }
    ] });

  T({ id: 'nermodul', st, s, g, t: 'Absolute value inequalities', need: ['intervaly', 'uravmodul'], goal: 'Turn absolute value into an interval without memorizing rules.',
    say: R`
Once again, read absolute value as a distance.

$|x-3|<5$: the points **closer** than five steps to 3. That’s everything between $-2$ and 8.
${fig.line({ x: [-4, 11], step: 2, seg: [[-2, 8, 0, 0]], p: [[3, '3']] })}
$|x-3|>5$: the points **farther** than five steps away. That gives two tails: $x<-2$ or $x>8$.
${fig.line({ x: [-6, 12], step: 2, seg: [[-99, -2, 0, 0], [8, 99, 0, 0]], p: [[3, '3']] })}
So when $b>0$:
- $|A|<b$ is a **compound** inequality, $-b<A<b$, one piece;
- $|A|>b$ is $A<-b$ **or** $A>b$, two pieces.

**If the number on the right is negative,** think instead of calculating. $|x+1|<-2$: a distance less than a negative number? No solutions. $|x+1|>-2$: always true.

**When there’s an expression with x on the right,** the rule is the same (if the right side isn’t positive, the compound inequality has no solutions anyway): $|2x-1|<x+4$ means $-(x+4)<2x-1<x+4$. That’s two inequalities at once: $x>-1$ and $x<5$.

**Two or more absolute values.** Mark the points where the absolute values become zero, and remove the bars on each piece separately. $|x-1|+|x+2|\le 5$ means that the distances to 1 and to $-2$ add up to at most 5. Between those points the sum is always 3, and each step outward adds 2. There’s $5-3=2$ to spare, which is one step on each side: $[-3;2]$.`,
    rule: R`$|A|<b\Leftrightarrow -b<A<b$. $\quad|A|>b\Leftrightarrow A<-b$ or $A>b$ (when $b>0$). $|A|<|B|\Leftrightarrow(A-B)(A+B)<0$.`,
    ex: [{ q: '$|2x+3|\\ge 7$', s: ['Seven or more away: two pieces.', '$2x+3\\le -7$, $x\\le -5$.', '$2x+3\\ge 7$, $x\\ge 2$.'], a: '$(-\\infty;-5]\\cup[2;\\infty)$' }],
    oops: ['Writing $|x|>3$ as $-3>x>3$. There’s no such number. These are two separate pieces.'],
    gen: [
      r => { const a = r.nz(-8, 8), d = r.i(1, 9), k = r.i(0, 3), S = ['<', '>', '\\le', '\\ge'][k], l = a - d, h = a + d; return { q: `$|x${sg(-a)}|${S}${d}$`, a: { i: [`(${l};${h})`, `(-∞;${l})∪(${h};∞)`, `[${l};${h}]`, `(-∞;${l}]∪[${h};∞)`][k] }, h: `The distance to $${a}$ is ${['less than', 'greater than', 'at most', 'at least'][k]} ${d}.`, s: `The boundaries are $${l}$ and $${h}$. ${k % 2 ? 'Take the outside.' : 'Take the inside.'}`, v: V.ineq(x => { const m = Math.abs(x - a); return [m < d - E, m > d + E, m <= d + E, m >= d - E][k]; }) }; },
      r => { const m = r.i(2, 4), l = r.i(-6, 3), h = l + r.i(1, 6), b = -m * (l + h) / 2, d = m * (h - l) / 2, k = r.i(0, 1); return { q: `$|${m}x${b ? sg(b) : ''}|${k ? '>' : '\\le'}${num(d)}$`, a: { i: k ? `(-∞;${l})∪(${h};∞)` : `[${l};${h}]` }, h: k ? 'Two separate inequalities.' : 'A compound inequality.', s: k ? `$${m}x${b ? sg(b) : ''}<-${num(d)}$ or $${m}x${b ? sg(b) : ''}>${num(d)}$: $x<${l}$ or $x>${h}$.` : `$${num(-d - b)}\\le ${m}x\\le ${num(d - b)}$, $${l}\\le x\\le ${h}$.`, v: V.ineq(x => k ? Math.abs(m * x + b) > d + E : Math.abs(m * x + b) <= d + E), l: 2 }; }
    ],
    tasks: [
      { q: '$|x-7|<-1$. If there are no solutions, enter “none”.', a: { i: 'нет' /*ru*/ }, h: 'Can a distance be less than a negative number?', s: 'No, it can’t.', v: V.ineq(x => Math.abs(x - 7) < -1) },
      { q: 'A package should weigh 500 g, and it can be off by up to 15 g. Which statement is correct?', opts: ['$|m-500|\\le 15$', '$|m-15|\\le 500$', '$|m|\\le 515$', '$|m-500|\\ge 15$'], h: 'The distance from 500 is at most 15.', s: 'From 485 to 515.', v: [485, 515].every(m => Math.abs(m - 500) <= 15) },
      { q: '$|2x-1|<x+4$', a: { i: '(-1;5)' }, h: '$-(x+4)<2x-1<x+4$', s: '$3x>-3$ and $x<5$.', v: V.ineq(x => Math.abs(2 * x - 1) < x + 4 - E), l: 2 },
      { q: '$|x-1|+|x+2|\\le 5$', a: { i: '[-3;2]' }, h: 'It’s the sum of the distances to 1 and to $-2$.', s: 'Between the points the sum is 3. You can go 1 step outward on each side.', v: V.ineq(x => Math.abs(x - 1) + Math.abs(x + 2) <= 5 + E), l: 3 },
      { q: '$|x+1|>|x-3|$', a: { i: '(1;∞)' }, h: 'Which points are farther from $-1$ than from 3?', s: 'Halfway between $-1$ and 3 is 1. To the right of it you’re closer to 3.', v: V.ineq(x => Math.abs(x + 1) > Math.abs(x - 3) + E), l: 3 },
      { q: '$x^2-5|x|+6<0$', a: { i: '(-3;-2)∪(2;3)' }, h: '$t=|x|$', s: '$2<|x|<3$.', v: V.ineq(x => x * x - 5 * Math.abs(x) + 6 < -E), l: 3 }
    ] });

  T({ id: 'nelsist', st, s, g, t: 'Nonlinear systems', need: ['sistemy', 'viet'], goal: 'Solve systems with squares and products.',
    say: R`
The equation $x^2+y^2=25$ is a **circle** with its center at the origin and a radius of 5. By the Pythagorean theorem, the point $(x;y)$ is exactly 5 away from the origin. A line can cross the circle twice, touch it or miss it.
${fig.plot({ f: [x => Math.sqrt(25 - x * x), x => -Math.sqrt(25 - x * x), x => x + 1], x: [-6.2, 6.2], y: [-5.8, 5.8], p: [[3, 4, '(3; 4)'], [-4, -3, '(−4; −3)', [10, 14]]] })}
**Substitution** is the most reliable method. Solve the linear equation for one letter and substitute it into the other: $y=x+1$, $x^2+(x+1)^2=25$, $2x^2+2x-24=0$, $x=3$ or $x=-4$. Then $y=4$ or $y=-3$. The answer: $(3;4)$ and $(-4;-3)$.

**Sum and product.** $\begin{cases}x+y=7\\xy=12\end{cases}$. By Vieta’s formulas, these are the roots of $t^2-7t+12=0$: the numbers 3 and 4. The answer: $(3;4)$ and $(4;3)$, two pairs.

**Adding.** $\begin{cases}x^2+y^2=13\\x^2-y^2=5\end{cases}$. Add them: $2x^2=18$, $x=\pm 3$, $y=\pm 2$. All four combinations work.

**Dividing the equations** or substituting a new variable helps when everything is built from the same pieces, like $x+y$ and $xy$.`,
    rule: R`$(x-a)^2+(y-b)^2=r^2$ is a circle with center $(a;b)$. $x+y=s$, $xy=p$: the roots of $t^2-st+p=0$. $x^2+y^2=(x+y)^2-2xy$.`,
    ex: [{ q: R`$\begin{cases}x-y=2\\x^2+y^2=20\end{cases}$`, s: ['$x=y+2$, substitute: $(y+2)^2+y^2=20$.', '$2y^2+4y-16=0$, $y^2+2y-8=0$: $y=2$ or $y=-4$.', '$x=4$ or $x=-2$.'], a: '$(4;2)$ and $(-2;-4)$' }],
    oops: ['Finding both $x$ values and both $y$ values and pairing them at random. Each $x$ has its own $y$.'],
    gen: [
      r => { const [a, b] = r.two(-7, 9); return { q: R`$\begin{cases}x+y=${a + b}\\xy=${a * b}\end{cases}$ Enter the pair where $x<y$.`, a: { p: [Math.min(a, b), Math.max(a, b)] }, h: `Find the roots of $t^2${sg(-a - b)}t${sg(a * b)}=0$.`, s: `The numbers are $${a}$ and $${b}$.`, v: q => q.p[0] + q.p[1] === a + b && q.p[0] * q.p[1] === a * b && q.p[0] < q.p[1] }; },
      r => { const x = r.nz(-6, 6), y = r.nz(-6, 6), d = x - y; const x2 = -y, y2 = -x; const big = Math.max(x, x2), pair = x >= x2 ? [x, y] : [x2, y2]; return { q: R`$\begin{cases}x-y=${d}\\x^2+y^2=${x * x + y * y}\end{cases}$ Enter the pair with the larger $x$.`, a: { p: pair }, h: `$x=y${d ? sg(d) : ''}$, substitute it.`, s: `Solutions: $(${x};${y})$${x === x2 ? '' : ` and $(${x2};${y2})$`}.`, v: q => q.p[0] - q.p[1] === d && q.p[0] ** 2 + q.p[1] ** 2 === x * x + y * y && V.find(z => z * z + (z - d) ** 2 - x * x - y * y, -20, 20).every(z => z <= q.p[0] + 1e-4), l: 2 }; }
    ],
    tasks: [
      { q: 'What’s the radius of the circle $(x-1)^2+(y+3)^2=36$?', a: 6, h: 'The right side is $r^2$.', s: '$\\sqrt{36}=6$, and the center is $(1;-3)$.', v: Math.sqrt(36) },
      { q: 'How many solutions does the system $x^2+y^2=4$, $y=x+5$ have?', a: 0, h: 'Substitute and find $D$.', s: '$2x^2+10x+21=0$, $D=100-168<0$.', v: V.find(x => x * x + (x + 5) ** 2 - 4, -20, 20).length, l: 2 },
      { q: 'A rectangle has a diagonal of 13 and a perimeter of 34. Find its area.', a: 60, h: '$x+y=17$, $x^2+y^2=169$', s: '$2xy=289-169=120$, $xy=60$.', v: 5 * 12, l: 2 },
      { q: R`$\begin{cases}x^2+xy=15\\y^2+xy=10\end{cases}$ Enter the pair of positive numbers.`, a: { p: [3, 2] }, h: 'Add the equations and you get $(x+y)^2$.', s: '$(x+y)^2=25$, $x+y=5$. The first one: $5x=15$, $x=3$, $y=2$.', v: q => q.p[0] ** 2 + q.p[0] * q.p[1] === 15 && q.p[1] ** 2 + q.p[0] * q.p[1] === 10, l: 3 }
    ] });

  T({ id: 'arifprog', st, s, g, t: 'Arithmetic sequences', need: ['lin', 'viet'], goal: 'Derive the formulas for the nth term and the sum yourself.',
    say: R`
**In an arithmetic sequence,** you get each term by adding the same number to the one before it: 5, 8, 11, 14… That number, the step $d=3$, is called the **common difference**. If $d$ is negative, the terms go down: 40, 37, 34…

**Why $a_n=a_1+(n-1)d$.** It takes no steps to get to the first term, one step to the second and nine to the tenth. The number of steps is always one less than the term’s number.

**The sum.** As a boy, Gauss added up the numbers from 1 to 100 in a minute: $1+100=101$, $2+99=101$… That’s 50 pairs of 101, or 5,050. Why are all the pairs the same? The left number goes up by $d$, and the right one goes down by $d$.
$$S_n=\frac{a_1+a_n}{2}\cdot n$$
Read it like this: **the mean of the first and the last, times how many there are**.

${fig.plot({ f: [], x: [0, 8], y: [0, 12], sq: false, dx: 1, dy: 2, xn: 'n', yn: 'aₙ', p: [1, 2, 3, 4, 5, 6, 7].map(i => [i, 1.5 * i + .5, '']), cap: 'The terms all lie on one straight line' })}
**The middle property:** every term except the first is the mean of its neighbors, $a_n=\frac{a_{n-1}+a_{n+1}}2$.

**Where you’ll see it:** a salary that grows by 10,000 every month, rows in a theater, a taxi meter. Any **steady** growth.`,
    rule: R`$a_n=a_1+(n-1)d$, $\quad S_n=\frac{a_1+a_n}2n=\frac{2a_1+(n-1)d}2n$`,
    ex: [{ q: '$a_3=11$, $a_8=31$. Find $a_1$ and $S_{20}$.', s: ['It’s five steps from the 3rd term to the 8th: $5d=20$, $d=4$.', '$a_1=11-2\\cdot 4=3$.', '$a_{20}=3+19\\cdot 4=79$.', '$S_{20}=\\frac{3+79}2\\cdot 20=820$.'], a: '$a_1=3$, $S_{20}=820$' }],
    oops: ['Adding $nd$ instead of $(n-1)d$.', 'Miscounting the terms: from 10 to 50 inclusive there are 41 numbers, not 40.'],
    gen: [
      r => { const a = r.i(-10, 15), d = r.nz(-6, 7), n = r.i(8, 40); return { q: `$a_1=${a}$, $d=${d}$. Find $a_{${n}}$.`, a: a + (n - 1) * d, h: `It takes ${n - 1} steps.`, s: R`$${a}+${n - 1}\cdot ${pr(d)}=${a + (n - 1) * d}$.`, v: (() => { let x = a; for (let i = 1; i < n; i++) x += d; return x; })() }; },
      r => { const a = r.i(1, 12), d = r.i(1, 6), n = r.i(10, 40); const L = a + (n - 1) * d; return { q: `Find the sum of the first ${n} terms: ${a}, ${a + d}, ${a + 2 * d}, …`, a: (a + L) * n / 2, h: 'Find the last term first.', s: R`$a_{${n}}=${L}$, $S=\frac{${a}+${L}}2\cdot ${n}=${(a + L) * n / 2}$.`, v: (() => { let q = 0; for (let i = 0; i < n; i++) q += a + i * d; return q; })(), l: 2 }; },
      r => { const a = r.i(-9, 12), d = r.nz(-5, 6), p = r.i(2, 6), q = p + r.i(2, 8); return { q: `$a_{${p}}=${a + (p - 1) * d}$, $a_{${q}}=${a + (q - 1) * d}$. Find the common difference $d$.`, a: d, h: `They’re ${q - p} steps apart.`, s: `$(${a + (q - 1) * d}-${pr(a + (p - 1) * d)})\\div ${q - p}=${d}$.`, v: ((q - 1) * d - (p - 1) * d) / (q - p) }; }
    ],
    tasks: [
      { q: 'Find the sum of all two-digit numbers.', a: 4905, h: 'From 10 to 99, so there are 90 of them.', s: '$\\frac{10+99}2\\cdot 90=4905$.', v: [...Array(90)].reduce((q, _, i) => q + i + 10, 0), l: 2 },
      { q: 'A student solved 5 problems on the first day and 2 more each day than the day before. How many will that be in 14 days?', a: 252, h: '$a_{14}=5+13\\cdot 2$', s: '$a_{14}=31$, $\\frac{5+31}2\\cdot 14=252$.', v: [...Array(14)].reduce((q, _, i) => q + 5 + 2 * i, 0) },
      { q: 'In the sequence 40, 37, 34, …, which term is the first negative one? Enter its number $n$.', a: 15, h: '$40-3(n-1)<0$', s: '$n-1>13.3$, $n=15$: $40-42=-2$.', v: (() => { let n = 1, x = 40; while (x >= 0) { x -= 3; n++; } return n; })(), l: 2 },
      { q: 'A pile of 120 logs has 1 log on top, and each row below has 1 more. How many rows are there?', a: 15, h: '$\\frac{n(n+1)}2=120$', s: '$n^2+n-240=0$, $n=15$.', v: V.find(n => n * (n + 1) / 2 - 120, 1, 60)[0], l: 2 },
      { q: 'The numbers $x-1$, $2x$, $4x-3$ are three terms in a row of an arithmetic sequence. Find $x$.', a: 4, h: 'The middle one is half the sum of the outer two.', s: '$4x=5x-4$, $x=4$: 3, 8, 13.', v: one(x => 4 * x - (x - 1) - (4 * x - 3)), l: 3 }
    ] });

  T({ id: 'geomprog', st, s, g, t: 'Geometric sequences', need: ['arifprog', 'stepen'], goal: 'Understand growth by a constant factor: interest, savings, loans.',
    say: R`
Now each new term is **multiplied** by the same number $q$, the common ratio: 3, 6, 12, 24… $b_n=b_1q^{n-1}$, for the same reason as before: there’s one step fewer than the term’s number.

**How fast it grows.** Put one grain on the first square of a chessboard, two on the second, four on the third. On square 64 you get $2^{63}$, more than nine quintillion.

**The sum.** Here’s the trick: multiply the sum by $q$ and subtract.
$$S=b_1+b_1q+\ldots+b_1q^{n-1}$$
$$qS=\phantom{b_1+{}}b_1q+\ldots+b_1q^{n-1}+b_1q^n$$
Almost everything matches. Subtract: $qS-S=b_1q^n-b_1$, so $S_n=\frac{b_1(q^n-1)}{q-1}$. If $q=1$, all the terms are the same, and $S_n=nb_1$.

**An infinite sum can be finite.** Walk half the way, then half of what’s left, and so on: $\frac12+\frac14+\frac18+\ldots=1$. If $|q|<1$, then $q^n$ gets closer and closer to zero as $n$ grows. That leaves $\frac{b_1(0-1)}{q-1}$, so $S=\frac{b_1}{1-q}$.
${fig.model({ rows: [['1', [4, '½', 1], [2, '¼'], [1, '⅛', 1], [1, '…']]] })}
In the same way, $0.333\ldots=\frac{3}{10}+\frac3{100}+\ldots=\frac{0.3}{1-0.1}=\frac13$.

**Compound interest** is a geometric sequence. If a deposit grows 12% a year, it’s multiplied by 1.12 every year: after $n$ years you have $A\cdot 1.12^n$. A debt nobody pays off grows by the same formula if interest is charged on the interest too.`,
    rule: R`$b_n=b_1q^{n-1}$, $S_n=\frac{b_1(q^n-1)}{q-1}$, when $|q|<1$: $S=\frac{b_1}{1-q}$. $b_n^2=b_{n-1}b_{n+1}$. Compound interest: $A(1+\frac p{100})^n$.`,
    ex: [{ q: 'You deposit 500,000 ₸ at 10% a year, compounded annually. How much will you have after 3 years?', s: ['Every year the amount is multiplied by 1.1.', '$1.1^3=1.331$.', '$500000\\cdot 1.331=665500$.', 'With simple interest, it would be 650,000. The difference is the “interest on interest.”'], a: '665,500 ₸' }],
    oops: ['Adding 10% of the starting amount every year. That’s an arithmetic sequence.', 'Using the infinite sum formula when $|q|\\ge 1$.'],
    gen: [
      r => { const b = r.p([1, 2, 3, 5, -2]), q = r.p([2, 3, -2, -3]), n = r.i(4, 7); return { q: `$b_1=${b}$, $q=${q}$. Find $b_{${n}}$.`, a: b * q ** (n - 1), h: `You need to multiply ${n - 1} ${n - 1 === 1 ? 'time' : 'times'}.`, s: R`$${b}\cdot ${pr(q)}^{${n - 1}}=${b}\cdot ${pr(q ** (n - 1))}=${b * q ** (n - 1)}$.`, v: (() => { let x = b; for (let i = 1; i < n; i++) x *= q; return x; })() }; },
      r => { const b = r.i(1, 5), q = r.p([2, 3]), n = r.i(4, 7); return { q: `Find the sum of the first ${n} terms: ${b}, ${b * q}, ${b * q * q}, …`, a: b * (q ** n - 1) / (q - 1), h: '$S_n=\\frac{b_1(q^n-1)}{q-1}$', s: R`$\frac{${b}(${q ** n}-1)}{${q - 1}}=${b * (q ** n - 1) / (q - 1)}$.`, v: (() => { let x = b, S = 0; for (let i = 0; i < n; i++) { S += x; x *= q; } return S; })(), l: 2 }; },
      r => { const [p, q] = r.p([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [-1, 2], [-1, 3]]), b = r.i(1, 12); return { q: R`Find the sum of the infinite geometric sequence: $b_1=${b}$, $q=${fr(p, q)}$.`, a: b * q / (q - p), h: '$\\frac{b_1}{1-q}$', s: R`$${b}\div ${rawfr(q - p, q)}=${fr(b * q, q - p)}$.`, v: (() => { let x = b, S = 0; for (let i = 0; i < 400; i++) { S += x; x *= p / q; } return S; })(), l: 2 }; }
    ],
    tasks: [
      { q: 'Write $0.272727\\ldots$ as a fraction.', a: 3 / 11, h: '$b_1=0.27$, $q=0.01$', s: '$\\frac{0.27}{0.99}=\\frac{27}{99}=\\frac3{11}$.', v: 27 / 99, l: 2 },
      { q: 'A car cost 8 million ₸ and loses 20% of its value every year. How many million is it worth after 2 years?', a: 5.12, u: 'million ₸', h: 'Multiply by 0.8 each time.', s: '$8\\cdot 0.64=5.12$.', v: 8 * .8 * .8 },
      { q: '$b_2=6$, $b_5=162$. Find $q$.', a: 3, h: 'They’re three multiplications apart.', s: '$q^3=27$.', v: Math.cbrt(162 / 6), l: 2 },
      { q: 'A 200,000 ₸ debt grows 5% a month if nothing is paid. By what percent will it grow in 2 months?', a: 10.25, u: '%', h: '$1.05^2$', s: '$1.1025$, which is 10.25% more.', v: (1.05 ** 2 - 1) * 100, l: 2 },
      { q: 'Put two numbers between 2 and 54 to make a geometric sequence. Enter their sum.', a: 24, h: '$54=2q^3$', s: '$q=3$: 2, 6, 18, 54.', v: 2 * 3 + 2 * 9, l: 3 }
    ] });

  T({ id: 'kombin', st, s: 'Probability', g, t: 'Combinatorics', need: ['umndel'], goal: 'Count the options without listing them.',
    say: R`
**The multiplication rule.** You have 3 shirts and 4 pairs of pants. There are 4 choices for each shirt, so $3\cdot 4=12$ in all. If you’re choosing “this **and** that,” multiply. If it’s “this **or** that,” add, as long as the options don’t overlap.

**Permutations.** In how many ways can 5 people line up? There are 5 choices for the first place, 4 for the second, then 3, 2, 1: $5!=120$. The $!$ sign (factorial) means the product of all natural numbers from 1 up to that number: $4!=1\cdot2\cdot3\cdot4=24$. $0!=1$: there’s one way to arrange an empty line.

**Arrangements** (order matters). From 10 runners, pick gold, silver and bronze: $10\cdot 9\cdot 8=720$.

**Combinations** (order doesn’t matter). From 10 people, choose three to be on duty. At first it’s 720, as with the medals, but every group of three has been counted $3!=6$ times. So it’s $720\div 6=120$.
$$C_n^k=\frac{n!}{k!(n-k)!}$$
**The key question:** if you swap the ones you’ve chosen, do you get a **different** option? If yes, it’s arrangements. If no, it’s combinations.

**The binomial theorem.** The coefficients in $(a+b)^n$ are combinations. To get $a^{n-k}b^k$, you have to choose which $k$ factors to take $b$ from, and there are $C_n^k$ ways to do it. They’re also the numbers in Pascal’s triangle, where each number is the sum of the two above it:
${fig.col('n=0          1\nn=1        1   1\nn=2      1   2   1\nn=3    1   3   3   1\nn=4  1   4   6   4   1')}
$(a+b)^4=a^4+4a^3b+6a^2b^2+4ab^3+b^4$`,
    rule: R`$P_n=n!$, $A_n^k=\frac{n!}{(n-k)!}$, $C_n^k=\frac{n!}{k!(n-k)!}$, $C_n^k=C_n^{n-k}$`,
    ex: [{ q: 'A group has 6 young men and 4 young women. In how many ways can you choose two men and one woman?', s: ['Men: $C_6^2=\\frac{6\\cdot 5}2=15$.', 'Woman: 4 ways.', 'Both this and that: $15\\cdot 4=60$.'], a: '60' }],
    oops: ['Counting arrangements for a team with no roles. The result is $k!$ times too large.'],
    gen: [
      r => { const n = r.i(5, 12), k = r.i(2, 3); let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return { q: `In how many ways can you choose ${k} people for duty out of ${n}?`, a: Math.round(c), h: 'Order doesn’t matter.', s: R`$C_{${n}}^{${k}}=\frac{${[...Array(k)].map((_, i) => n - i).join('\\cdot ')}}{${k === 2 ? '2' : '6'}}=${Math.round(c)}$.`, v: (() => { let q = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (k === 2) q++; else q += n - 1 - b; return q; })() }; },
      r => { const n = r.i(5, 12), k = r.i(2, 3); return { q: `There are ${n} candidates for ${k === 2 ? 'director and deputy director' : 'director, deputy director and secretary'}. How many ways are there to fill the positions?`, a: k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), h: 'The roles are different, so order matters.', s: `$${[...Array(k)].map((_, i) => n - i).join('\\cdot ')}=${k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2)}$.`, v: (() => { let q = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) q += k === 2 ? 1 : n - 2; return q; })() }; },
      r => { const n = r.i(5, 8), k = r.i(3, 4), L = [...Array(k)].map((_, i) => n - i), A = L.reduce((x, y) => x * y); return { q: `In how many ways can ${k} cars park in ${n} numbered spaces?`, a: A, h: 'The first car has the most choice, and each one after it has one space fewer.', s: `$${L.join('\\cdot ')}=${A}$.`, v: (() => { let f = 1, d = 1; for (let i = 1; i <= n; i++) f *= i; for (let i = 1; i <= n - k; i++) d *= i; return f / d; })() }; }
    ],
    tasks: [
      { q: 'A code has 4 digits, each from 0 to 9, and digits can repeat. How many codes are there?', a: 10000, h: 'There are 10 choices for each place.', s: '$10^4$.', v: 10 ** 4 },
      { q: 'How many three-digit numbers have all different digits?', a: 648, h: 'The first digit can’t be zero.', s: '$9\\cdot 9\\cdot 8=648$.', v: [...Array(900)].filter((_, i) => new Set(String(i + 100)).size === 3).length, l: 2 },
      { q: 'A tournament has 8 players, and everyone plays everyone else once. How many games are there?', a: 28, h: 'A game is a pair.', s: '$C_8^2=28$.', v: 7 + 6 + 5 + 4 + 3 + 2 + 1 },
      { q: 'How many different “words” can you make by rearranging the letters of ALMATY?', a: 360, h: 'There are 6 letters, but the two A’s are the same.', s: '$6!\\div 2!=360$.', v: 720 / 2, l: 3 },
      { q: 'Find the coefficient of $x^3$ in $(x+2)^5$.', a: 40, h: '$C_5^2\\cdot 2^2$', s: '$10\\cdot 4=40$.', v: (() => { let c = [1]; for (let i = 0; i < 5; i++) { const d = Array(c.length + 1).fill(0); c.forEach((k, j) => { d[j] += 2 * k; d[j + 1] += k; }); c = d; } return c[3]; })(), l: 3 }
    ] });

  T({ id: 'veroyat', st, s: 'Probability', g, t: 'Probability', need: ['kombin', 'procent'], goal: 'Turn “most likely” into a number.',
    say: R`
If all outcomes are equally likely, the probability is the fraction of them that you want:
$$P=\frac{\text{outcomes you want}}{\text{all outcomes}}$$
It’s always from 0 (impossible) to 1 (certain). Rolling an even number on a die: $\frac36=\frac12$.

**Two dice.** There are $6\cdot 6=36$ outcomes in all. A sum of 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1), which is 6 out of 36. There’s only one way to get 12. So 7 comes up six times as often as 12, even though it may seem that all sums are equally likely.
${fig.table({ h: ['Sum', '2', '3', '4', '5', '6', '7'], r: [['ways', 1, 2, 3, 4, 5, 6]], side: 1 })}

**The opposite event:** $P(\text{not }A)=1-P(A)$. “At least one” is almost always easier to calculate this way. Toss 3 coins: the probability of at least one head is $1-\frac18=\frac78$.

**Independent events** (one doesn’t affect the other): “and” means **multiply**. Hitting the target twice in a row with a probability of 0.9 each time: $0.9\cdot 0.9=0.81$.

**Mutually exclusive events** (they can’t both happen): “or” means **add**.

**Frequency and probability.** In 10 tosses you might get 8 heads. In 10,000 the share of heads will be close to a half. A coin doesn’t remember past tosses: after five heads in a row, the sixth is still $\frac12$.

**Geometric probability** is a fraction of a length or an area: the probability of hitting the right third of a target is $\frac13$.`,
    rule: R`$P=\frac mn$, $P(\bar A)=1-P(A)$. Independent “and”: $P(A)\cdot P(B)$. Mutually exclusive “or”: $P(A)+P(B)$.`,
    ex: [{ q: 'A box holds 7 white balls and 3 black ones. You take out two without putting any back. What’s the probability that both are white?', s: ['The first is white: $\\frac7{10}$.', 'Now there are 9 balls left, and 6 are white: $\\frac69$.', '$\\frac7{10}\\cdot\\frac69=\\frac{42}{90}=\\frac7{15}$.', 'Combinations give the same result: $\\frac{C_7^2}{C_{10}^2}=\\frac{21}{45}$.'], a: '$\\frac7{15}$' }],
    oops: ['Thinking, “I’ve been unlucky five times, so now I’m sure to win.”', 'Adding probabilities for “and.” The answer is wrong, and sometimes it’s even more than 1.'],
    gen: [
      r => { const a = r.i(2, 12), b = r.i(2, 12), c = r.i(1, 8); return { q: `A box holds these balls: red ${a}, blue ${b}, white ${c}. What’s the probability of taking out a blue one?`, a: b / (a + b + c), h: 'How many balls are there in all?', s: R`$\frac{${b}}{${a + b + c}}${gcd(b, a + b + c) > 1 ? '=' + fr(b, a + b + c) : ''}$.`, v: 1 - (a + c) / (a + b + c) }; },
      r => { const k = r.i(2, 12), w = 6 - Math.abs(k - 7); return { q: `You roll two dice. What’s the probability that the sum is ${k}?`, a: w / 36, h: 'List the pairs. There are 36 in all.', s: R`${w} of the 36 outcomes ${w === 1 ? 'works' : 'work'}: $${fr(w, 36)}$.`, v: (() => { let q = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b === k) q++; return q / 36; })(), l: 2 }; },
      r => { const p = r.i(5, 9) / 10, q = r.i(5, 9) / 10; return { q: `One shooter hits the target with probability ${num(p)}, another with probability ${num(q)}. Each fires once, independently of the other. What’s the probability that at least one of them hits?`, a: rd(1 - (1 - p) * (1 - q)), h: 'Find the probability that both miss.', s: R`$1-${num(1 - p)}\cdot ${num(1 - q)}=${num(1 - (1 - p) * (1 - q))}$.`, v: p * q + p * (1 - q) + (1 - p) * q, l: 2 }; }
    ],
    tasks: [
      { q: 'An exam has 25 question cards, and Yerlan didn’t study 4 of them. What’s the probability of drawing a card Yerlan studied?', a: .84, h: '21 cards are good.', s: '$\\frac{21}{25}=0.84$.', v: 1 - 4 / 25 },
      { q: 'Out of 500 light bulbs, 15 are defective. What’s the probability that the one you bought works?', a: .97, h: '$1-\\frac{15}{500}$', s: '$0.97$.', v: 485 / 500 },
      { q: 'A quiz has 3 questions with 4 answer choices each. You guess at random. What’s the probability of getting them all right?', a: 1 / 64, h: '$\\left(\\frac14\\right)^3$', s: '$\\frac1{64}$.', v: .25 ** 3, l: 2 },
      { q: 'A bus comes every 12 minutes, and you arrive at a random time. What’s the probability that you wait less than 3 minutes?', a: .25, h: 'It’s a fraction of a line segment.', s: '$\\frac3{12}=0.25$.', v: 3 / 12 },
      { q: 'Two people are chosen at random from 5 men and 5 women. What’s the probability that they’re a man and a woman?', a: 5 / 9, h: 'The first can be anyone. How many of the other 9 are of the opposite sex?', s: '$\\frac59$.', v: 25 / 45, l: 3 }
    ] });

  T({ id: 'krugtrig', st, s: 'Trigonometry', g, t: 'The unit circle and radians', need: ['trigostr', 'koord', 'krug'], goal: 'Extend sine and cosine to any angle.',
    say: R`
We defined sine for an acute angle of a right triangle, and that’s always less than 90°. So what is $\sin 150°$? We need a bigger picture.

Take a circle of radius 1. Start at the point $(1;0)$ and turn counterclockwise by an angle $\alpha$. At the point where you stop, **the x-coordinate is the cosine and the y-coordinate is the sine**. It’s just the address of the point.
${fig.circle({ proj: 40 })}
For acute angles, this is the same as in a triangle, because the hypotenuse is 1.

Now the angle can be anything: clockwise angles are negative, and more than 360° means extra turns. A full turn changes nothing: $\sin(\alpha+360°)=\sin\alpha$.

**Don’t memorize the signs in each quadrant.** Sine is height, so above the axis it’s positive. Cosine is left and right, so on the right it’s positive.

**Radians.** People invented degrees, but the radian is natural: it’s the angle whose arc is as long as the radius. The whole circle is $2\pi r$, so a full turn is $2\pi$ radians.
$$180°=\pi$$
Everything else follows: $90°=\frac\pi2$, $60°=\frac\pi3$, $45°=\frac\pi4$, $30°=\frac\pi6$.
${fig.circle({ a: [[0, '0'], [30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [180, 'π'], [270, '3π/2']] })}
**The points are symmetric.** For $\sin 150°$, the point at 150° is at the same height as the one at 30°. So it’s $\frac12$. The cosine has the same size, but it’s on the left: $-\frac{\sqrt3}2$.`,
    rule: R`$\cos\alpha=x$, $\sin\alpha=y$ on the unit circle. $180°=\pi$. To convert: $\alpha°=\alpha\cdot\frac{\pi}{180}$. $-1\le\sin\alpha,\cos\alpha\le 1$.`,
    ex: [{ q: '$\\cos\\frac{4\\pi}3$', s: ['$\\frac{4\\pi}3=240°$, which is $180°+60°$.', 'The point is at the lower left, directly across the center from 60°.', 'The cosine has size $\\frac12$, and on the left it’s negative.'], a: '$-\\frac12$' }],
    oops: ['Forgetting that sine is $y$. This helps: sine is height.', 'Leaving the calculator in degrees when the angle is in radians.'],
    gen: [
      r => { const [p, q] = r.p([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [3, 2], [5, 3], [7, 4], [11, 6], [1, 5], [1, 9], [2, 5], [1, 12]]); return { q: R`Convert to degrees: $${fr(p, q).replace(/\\frac\{(\d+)\}/, (m, n) => `\\frac{${n === '1' ? '' : n}\\pi}`)}$`, a: 180 * p / q, u: '°', h: '$\\pi=180°$', s: `$180\\div ${q}\\cdot ${p}=${180 * p / q}$.`, v: p * PI / q * 180 / PI }; },
      r => { const d = r.p([120, 135, 150, 210, 225, 240, 300, 315, 330, -30, -45, -60, 390, 405, 420]), w = r.i(0, 1); const f = w ? Math.cos : Math.sin, a = f(d * PI / 180); const base = Math.round(Math.asin(Math.abs(Math.sin(d * PI / 180))) * 180 / PI); return { q: `$\\${w ? 'cos' : 'sin'}(${d}°)$`.replace(/\((\d+°)\)/, ' $1'), a, h: `Compare the point with the one at ${base}°. ${w ? 'Is it on the right or on the left?' : 'Is it at the top or at the bottom?'}`, s: `The size is the same as $\\${w ? 'cos' : 'sin'} ${base}°$, and the sign is ${a < 0 ? 'minus' : 'plus'}: $${nice(a)}$.`, v: w ? Math.sin((90 - d) * PI / 180) : Math.cos((90 - d) * PI / 180), l: 2 }; }
    ],
    tasks: [
      { q: '$\\sin 270°+\\cos 180°$', a: -2, h: 'They’re the lowest point and the leftmost point.', s: '$-1-1=-2$.', v: Math.sin(1.5 * PI) + Math.cos(PI) },
      { q: 'What’s the sign of $\\sin 2\\cdot\\cos 2$ (the angle is in radians)?', opts: ['negative', 'positive', 'zero'], h: '2 radians is about 115°.', s: 'It’s the second quadrant: sine is positive, cosine is negative.', v: Math.sin(2) * Math.cos(2) < 0, l: 2 },
      { q: 'Can $\\sin\\alpha=\\frac{\\sqrt5}2$?', opts: ['no', 'yes, in the second quadrant', 'yes, if the angle is over 360°'], h: '$\\sqrt5\\approx 2.24$', s: '$\\frac{2.24}2>1$, but the point never leaves the circle.', v: Math.sqrt(5) / 2 > 1 },
      { q: 'A wheel with a radius of 30 cm turned 4 radians. How many centimeters did it roll?', a: 120, u: 'cm', h: 'One radian is an arc as long as one radius.', s: '$30\\cdot 4=120$.', v: 30 * 4 },
      { q: 'Find $\\cos\\alpha$ if $\\sin\\alpha=\\frac35$ and $90°<\\alpha<180°$.', a: -.8, h: 'The identity gives you the size, and the quadrant gives you the sign.', s: '$\\sqrt{1-\\frac9{25}}=\\frac45$, and on the left it’s negative.', v: Math.cos(PI - Math.asin(.6)), l: 2 }
    ] });

  T({ id: 'trigform', st, s: 'Trigonometry', g, t: 'Trigonometric identities', need: ['krugtrig', 'fsu'], goal: 'Derive almost everything from three formulas.',
    say: R`
A reference book lists a hundred formulas, but you only need to remember **three**. You can derive the rest.

**1.** $\sin^2\alpha+\cos^2\alpha=1$: the Pythagorean theorem on the unit circle.

**2.** $\cos(\alpha-\beta)=\cos\alpha\cos\beta+\sin\alpha\sin\beta$

**3.** $\sin(\alpha+\beta)=\sin\alpha\cos\beta+\cos\alpha\sin\beta$

**Deriving the double angle.** Put $\beta=\alpha$ in the third one: $\sin2\alpha=2\sin\alpha\cos\alpha$. In the second one, replace $\beta$ with $-\beta$. The cosine doesn’t change, and the sine changes sign: $\cos(\alpha+\beta)=\cos\alpha\cos\beta-\sin\alpha\sin\beta$. Now let $\beta=\alpha$: $\cos2\alpha=\cos^2\alpha-\sin^2\alpha$. Replace $\sin^2\alpha$ with $1-\cos^2\alpha$, or $\cos^2\alpha$ with $1-\sin^2\alpha$, and you get two more forms:
$$\cos2\alpha=2\cos^2\alpha-1=1-2\sin^2\alpha$$
**Reducing a power** is the same thing in reverse: $\sin^2\alpha=\frac{1-\cos2\alpha}2$.

**Divide the first one by $\cos^2\alpha$:** $1+\tan^2\alpha=\frac1{\cos^2\alpha}$.

**Reduction formulas without a table.** Say you need to simplify $\cos(\frac\pi2+\alpha)$.
- If the parentheses contain $\frac\pi2$ or $\frac{3\pi}2$, the name changes (sine to cosine and back). If they contain $\pi$ or $2\pi$, it doesn’t.
- The sign: imagine that $\alpha$ is small and look at the sign of the **original** function. $\frac\pi2+\alpha$ is a little to the left of the top, and cosine is negative there.

The answer is $-\sin\alpha$.

**Even and odd:** $\cos(-\alpha)=\cos\alpha$, $\sin(-\alpha)=-\sin\alpha$, because the point is reflected downward.`,
    rule: R`$\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta$; $\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta$; $\sin2\alpha=2\sin\alpha\cos\alpha$; $\cos2\alpha=\cos^2\alpha-\sin^2\alpha$; $\tan2\alpha=\frac{2\tan\alpha}{1-\tan^2\alpha}$; $\sin\alpha+\sin\beta=2\sin\frac{\alpha+\beta}2\cos\frac{\alpha-\beta}2$`,
    ex: [{ q: 'Find $\\sin 75°$', s: ['$75°=45°+30°$.', '$\\sin45°\\cos30°+\\cos45°\\sin30°=\\frac{\\sqrt2}2\\cdot\\frac{\\sqrt3}2+\\frac{\\sqrt2}2\\cdot\\frac12$.'], a: '$\\frac{\\sqrt6+\\sqrt2}4$' }, { q: 'Simplify: $\\frac{\\sin2\\alpha}{1+\\cos2\\alpha}$', s: ['At the bottom, use $\\cos2\\alpha=2\\cos^2\\alpha-1$, and the 1 will cancel.', '$\\frac{2\\sin\\alpha\\cos\\alpha}{2\\cos^2\\alpha}=\\frac{\\sin\\alpha}{\\cos\\alpha}$.'], a: '$\\tan\\alpha$' }],
    oops: ['$\\sin(\\alpha+\\beta)=\\sin\\alpha+\\sin\\beta$. Check it: $\\sin(30°+60°)=1$, but $\\frac12+\\frac{\\sqrt3}2\\approx 1.37$.', 'Writing $\\sin2\\alpha=2\\sin\\alpha$.'],
    gen: [
      r => { const [a, b, c] = r.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]), w = r.i(0, 1), II = r.i(0, 1); const co = II ? -b : b; const v = w ? (co * co - a * a) / c / c : 2 * a * co / c / c; return { q: `$\\sin\\alpha=\\frac{${a}}{${c}}$, and the angle is ${II ? 'in the second quadrant' : 'acute'}. Find $\\${w ? 'cos' : 'sin'} 2\\alpha$.`, a: v, h: w ? '$1-2\\sin^2\\alpha$' : 'First find the cosine with its sign.', s: w ? R`$1-2\cdot\frac{${a * a}}{${c * c}}=${fr(b * b - a * a, c * c)}$.` : R`$\cos\alpha=${fr(co, c)}$, $2\cdot\frac{${a}}{${c}}\cdot(${fr(co, c)})=${fr(2 * a * co, c * c)}$.`, v: (() => { const A = II ? PI - Math.asin(a / c) : Math.asin(a / c); return w ? Math.cos(2 * A) : Math.sin(2 * A); })(), l: 2 }; },
      r => { const L = [[R`\sin(\pi-\alpha)`, 's'], [R`\sin(\pi+\alpha)`, '-s'], [R`\cos(\pi-\alpha)`, '-c'], [R`\cos(\pi+\alpha)`, '-c'], [R`\sin(\frac\pi2-\alpha)`, 'c'], [R`\sin(\frac\pi2+\alpha)`, 'c'], [R`\cos(\frac\pi2-\alpha)`, 's'], [R`\cos(\frac\pi2+\alpha)`, '-s'], [R`\sin(\frac{3\pi}2-\alpha)`, '-c'], [R`\cos(\frac{3\pi}2+\alpha)`, 's'], [R`\sin(2\pi-\alpha)`, '-s'], [R`\cos(\frac{3\pi}2-\alpha)`, '-s']]; const N = { s: '$\\sin\\alpha$', '-s': '$-\\sin\\alpha$', c: '$\\cos\\alpha$', '-c': '$-\\cos\\alpha$' }; const [q, a] = r.p(L); const f = { s: Math.sin(.3), '-s': -Math.sin(.3), c: Math.cos(.3), '-c': -Math.cos(.3) }[a]; const m = q.match(/\\(sin|cos)\((.*?)([+-])\\alpha\)/); const B = { '\\pi': PI, '\\frac\\pi2': PI / 2, '\\frac{3\\pi}2': 1.5 * PI, '2\\pi': 2 * PI }[m[2]]; return { q: `Simplify: $${q}$`, opts: [N[a], ...Object.keys(N).filter(k => k !== a).map(k => N[k])], h: 'Does the name change? What’s the sign of the original function when $\\alpha$ is small?', s: `${/2[-+]|2\)/.test(m[2] + m[3]) && m[2] !== '2\\pi' ? 'The angle has π/2 or 3π/2, so the name changes.' : 'The name doesn’t change.'} The answer is ${N[a]}.`, v: Math.abs(Math[m[1]](B + (m[3] === '+' ? .3 : -.3)) - f) < 1e-9 }; }
    ],
    tasks: [
      { q: '$\\cos^2 15°-\\sin^2 15°$', a: Math.sqrt(3) / 2, h: 'It’s the cosine of a double angle.', s: '$\\cos30°=\\frac{\\sqrt3}2$.', v: Math.cos(PI / 12) ** 2 - Math.sin(PI / 12) ** 2 },
      { q: '$\\sin 20°\\cos 10°+\\cos 20°\\sin 10°$', a: .5, h: 'It’s the sine of a sum.', s: '$\\sin30°=\\frac12$.', v: Math.sin(PI / 9) * Math.cos(PI / 18) + Math.cos(PI / 9) * Math.sin(PI / 18) },
      { q: '$\\tan\\alpha=2$. Find $\\frac{\\sin\\alpha+3\\cos\\alpha}{2\\sin\\alpha-\\cos\\alpha}$', a: 5 / 3, h: 'Divide the top and bottom by $\\cos\\alpha$.', s: '$\\frac{2+3}{4-1}=\\frac53$.', v: (() => { const a = Math.atan(2); return (Math.sin(a) + 3 * Math.cos(a)) / (2 * Math.sin(a) - Math.cos(a)); })(), l: 2 },
      { q: '$\\sin\\alpha+\\cos\\alpha=\\frac12$. Find $\\sin2\\alpha$.', a: -.75, h: 'Square both sides.', s: '$1+\\sin2\\alpha=\\frac14$.', v: .25 - 1, l: 3 },
      { q: 'Simplify: $(\\sin\\alpha+\\cos\\alpha)^2-1$', opts: ['$\\sin2\\alpha$', '$\\cos2\\alpha$', '$0$', '$2\\sin\\alpha$'], h: 'Expand the square.', s: '$2\\sin\\alpha\\cos\\alpha=\\sin2\\alpha$.', v: Math.abs((Math.sin(.4) + Math.cos(.4)) ** 2 - 1 - Math.sin(.8)) < 1e-9, l: 2 }
    ] });

  T({ id: 'vektory', st, s: G, g, t: 'Vectors and coordinates', need: ['pifagor', 'trigostr'], goal: 'Work with direction using numbers.',
    say: R`
**A vector** is a shift: how far right and how far up. $\vec a(3;2)$ means “three right, two up,” and it doesn’t matter where you start.
${fig.plot({ x: [-1, 7], y: [-1, 5], s: [[0, 0, 3, 1], [3, 1, 5, 4], [0, 0, 5, 4, 'cv c1']], p: [[3, 1, ''], [5, 4, 'a + b', [-12, -10]]], lab: [[1.4, .1, 'a'], [4.4, 2.3, 'b']] })}
**From points:** end minus start. $A(1;2)$, $B(4;6)$: $\vec{AB}(3;4)$.

**Adding** means making two shifts in a row, so the coordinates add up. **Multiplying by a number** stretches the vector. A minus turns it around.

**The length** comes from the Pythagorean theorem: $|\vec a|=\sqrt{x^2+y^2}$.

**The dot product** of two vectors is a **number**:
$$\vec a\cdot\vec b=x_1x_2+y_1y_2=|\vec a||\vec b|\cos\varphi$$
It’s one quantity written in two ways. The coordinates give you the left side, and the right side lets you find the angle. The main use: **if the dot product of two nonzero vectors is zero, they’re perpendicular**, because $\cos90°=0$.

Vectors are **collinear** (parallel) if their coordinates are proportional: $(2;3)$ and $(4;6)$.

**The midpoint of a segment** is the mean of the coordinates of its endpoints.`,
    rule: R`$\vec{AB}(x_B-x_A;\,y_B-y_A)$, $|\vec a|=\sqrt{x^2+y^2}$, $\cos\varphi=\frac{x_1x_2+y_1y_2}{|\vec a||\vec b|}$, midpoint $\left(\frac{x_1+x_2}2;\frac{y_1+y_2}2\right)$`,
    ex: [{ q: 'Find angle $A$ of the triangle $A(1;1)$, $B(4;1)$, $C(3;3)$.', s: ['$\\vec{AB}(3;0)$, $\\vec{AC}(2;2)$.', 'The dot product: $3\\cdot 2+0\\cdot 2=6$.', 'The lengths: 3 and $2\\sqrt2$.', '$\\cos A=\\frac{6}{3\\cdot 2\\sqrt2}=\\frac{1}{\\sqrt2}=\\frac{\\sqrt2}2$.'], a: '45°' }],
    oops: ['Subtracting the end from the start.', 'Writing the dot product as a vector. It’s a number.'],
    gen: [
      r => { const a = r.i(-6, 6), b = r.i(-6, 6), [p, q, c] = r.p([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]); return { q: `$A(${a};${b})$, $B(${a + p};${b - q})$. Find the length of the vector $AB$.`, a: c, h: 'End minus start, then the Pythagorean theorem.', s: R`$(${p};${-q})$, $\sqrt{${p * p}+${q * q}}=${c}$.`, v: Math.hypot(p, q) }; },
      r => { const a = [r.nz(-6, 6), r.nz(-6, 6)], b = [r.nz(-6, 6), r.nz(-6, 6)]; return { q: `$\\vec a(${a.join(';')})$, $\\vec b(${b.join(';')})$. Find the dot product.`, a: a[0] * b[0] + a[1] * b[1], h: '$x_1x_2+y_1y_2$', s: R`$${pr(a[0])}\cdot ${pr(b[0])}+${pr(a[1])}\cdot ${pr(b[1])}=${a[0] * b[0] + a[1] * b[1]}$.`, v: (Math.hypot(a[0] + b[0], a[1] + b[1]) ** 2 - Math.hypot(a[0] - b[0], a[1] - b[1]) ** 2) / 4 }; },
      r => { const a = r.nz(-5, 5), b = r.nz(-5, 5), k = r.nz(-4, 4); return { q: `For which $m$ are the vectors $(${a};${b})$ and $(${b * k};m)$ perpendicular?`, a: -a * k, h: 'The dot product is zero.', s: `$${a * b * k}${sg(b)}m=0$, $m=${-a * k}$.`.replace(/([+-])1m/, '$1m'), v: m => a * b * k + b * m === 0, l: 2 }; }
    ],
    tasks: [
      { q: '$\\vec a(2;-1)$, $\\vec b(-3;4)$. Find the coordinates of $2\\vec a-\\vec b$.', a: { p: [7, -6] }, h: 'Handle each coordinate separately.', s: '$(4+3;-2-4)=(7;-6)$.', v: q => q.p[0] === 2 * 2 + 3 && q.p[1] === -2 - 4 },
      { q: '$M(1;5)$ is the midpoint of $AB$, and $A(-3;2)$. Find $B$.', a: { p: [5, 8] }, h: 'Go as far past $M$ as it is from $A$ to $M$.', s: 'The shift is $(4;3)$. Do it again: $(5;8)$.', v: q => (q.p[0] - 3) / 2 === 1 && (q.p[1] + 2) / 2 === 5 },
      { q: '$|\\vec a|=4$, $|\\vec b|=5$, and the angle between them is 60°. Find the dot product.', a: 10, h: '$|a||b|\\cos\\varphi$', s: '$20\\cdot\\frac12=10$.', v: 20 * Math.cos(PI / 3) },
      { q: 'For the same vectors ($4$, $5$, a 60° angle), find $|\\vec a+\\vec b|$. Write your answer with a root.', a: Math.sqrt(61), h: 'The length squared is $4^2+2\\vec a\\cdot\\vec b+5^2$, and you’ve already found the dot product: it’s 10.', s: '$16+2\\cdot 10+25=61$, so the length is $\\sqrt{61}\\approx 7.81$.', v: Math.hypot(4 + 5 * Math.cos(PI / 3), 5 * Math.sin(PI / 3)), l: 3, in: '√61' },
      { q: 'A boat heads straight across a river at 8 km/h, and the current is 6 km/h. How fast is it moving relative to the shore?', a: 10, u: 'km/h', h: 'Add the perpendicular vectors.', s: '$\\sqrt{64+36}=10$.', v: Math.hypot(8, 6) }
    ] });

  T({ id: 'podobie', st, s: G, g, t: 'Similar triangles', need: ['proporcii', 'ploshadi'], goal: 'Measure things you can’t reach.',
    say: R`
A photo and its enlargement are **similar**: the same shape, a different size. All the angles are equal, and all the sides are multiplied by the same number $k$. That number is the **scale factor**.

**How to tell.** It’s enough to have two equal angles (the third one follows), or two proportional sides with equal angles between them, or three proportional sides.

**Where to look.** A line parallel to a side cuts off a similar triangle:
${fig.geo({ p: { A: [0, 0], C: [6, 0], B: [2, 4], M: [1.2, 2.4], N: [3.6, 2.4] }, s: ['AB', 'BC', 'AC'], r: ['MN'], ar: [['C', 'A', 'B', ''], ['N', 'M', 'B', '']], off: { N: [14, -2] } })}
$\frac{BM}{BA}=\frac{BN}{BC}=\frac{MN}{AC}$. Careful: compare $BM$ with the whole of $BA$, not with the piece $MA$.

**Areas are in the ratio $k^2$.** If the sides are twice as long, the area is four times as large, because both the base and the height doubled. Volumes are in the ratio $k^3$.

**The height of a tree.** A person 1.8 m tall casts a shadow of 2.4 m, and the tree’s shadow is 12 m. The sun is at the same angle, so the triangles are similar: $\frac{h}{12}=\frac{1.8}{2.4}$, $h=9$ m.

**In a right triangle,** the height to the hypotenuse makes two triangles that are similar to the original and to each other. One has the legs $x$ and $h$, the other has $h$ and $y$, so $\frac xh=\frac hy$. That gives $h^2=xy$, where $x$ and $y$ are the pieces of the hypotenuse.

**An angle bisector** divides the opposite side in the same ratio as the other two sides: $\frac{x}{y}=\frac{a}{b}$.`,
    rule: R`Sides $\times k$, area $\times k^2$, volume $\times k^3$. The height to the hypotenuse: $h^2=xy$. A leg: $a^2=x\cdot c$, where $x$ is the piece of the hypotenuse next to it. Bisector: $\frac xy=\frac ab$.`,
    ex: [{ q: 'A trapezoid has bases of 6 and 10, and its diagonals meet at $O$. The triangle on the longer base has how many times the area of the triangle on the shorter base?', s: ['The triangles on the bases are similar, because they have two pairs of equal (alternate) angles.', '$k=\\frac{10}6=\\frac53$.', 'The areas: $k^2=\\frac{25}9$.'], a: '$\\frac{25}9$ times' }],
    oops: ['Using the ratio of the pieces, $\\frac{BM}{MA}$, instead of $\\frac{BM}{BA}$.', 'Making the area $k$ times larger instead of $k^2$ times.'],
    gen: [
      r => { const k = r.i(2, 5), a = r.i(3, 9), b = r.i(3, 9), c = r.i(Math.abs(a - b) + 1, a + b - 1); return { q: `The sides of a triangle are ${a}, ${b}, ${c}. In a similar triangle, the side of ${a} corresponds to a side of ${a * k}. Find the perimeter of that triangle.`, a: k * (a + b + c), h: 'Find the scale factor.', s: `$k=${k}$, so the perimeter is $${a + b + c}\\cdot ${k}=${k * (a + b + c)}$.`, v: a * k + b * k + c * k }; },
      r => { const h = r.p([1.6, 1.8, 1.5]), t = r.i(2, 5), H = t * r.i(3, 9); return { q: `A person ${num(h)} m tall casts a shadow of ${t} m, and a pole casts a shadow of ${H} m. Find the height of the pole.`, a: rd(h * H / t), u: 'm', h: 'The ratio of height to shadow is the same for both.', s: R`$\frac{${num(h)}}{${t}}\cdot ${H}=${num(h * H / t)}$.`, v: H / t * h }; },
      r => { const k = r.i(2, 6), S = r.i(2, 15); return { q: `Two triangles are similar, and the sides of one are ${k} times as long. The smaller one has an area of ${S}. Find the area of the larger one.`, a: S * k * k, h: '$k^2$', s: R`$${S}\cdot ${k * k}=${S * k * k}$.`, v: S * k ** 2, l: 2 }; }
    ],
    tasks: [
      { q: 'In triangle $ABC$, the line $MN$ is parallel to $AC$, $BM=4$, $MA=6$, $AC=15$. Find $MN$.', a: 6, h: '$\\frac{BM}{BA}$, where $BA=10$', s: '$15\\cdot\\frac4{10}=6$.', v: 15 * 4 / (4 + 6) },
      { q: 'The height of a right triangle divides the hypotenuse into 4 and 9. Find the height.', a: 6, h: '$h^2=xy$', s: '$\\sqrt{36}=6$.', v: Math.sqrt(4 * 9) },
      { q: 'Two sides are 6 and 9, and the bisector of the angle between them divides the third side, which is 10. Find the shorter piece.', a: 4, h: 'The ratio is 6 : 9 = 2 : 3', s: '$10\\div 5\\cdot 2=4$.', v: 10 * 6 / 15, l: 2 },
      { q: 'A house plan has a scale of 1 : 100. A room is 12 cm² on the plan. What’s its real area in m²?', a: 12, u: 'm²', h: 'The area is $100^2$ times larger.', s: '$12\\cdot 10000=120000$ cm² $=12$ m².', v: 12 * 1e4 / 1e4, l: 2 },
      { q: 'A midsegment cuts a small triangle off a triangle with area 40. What’s the area of the small one?', a: 10, h: '$k=\\frac12$', s: '$40\\cdot\\frac14=10$.', v: 40 * .5 ** 2 }
    ] });

  T({ id: 'sinkos', st, s: G, g, t: 'The laws of sines and cosines', need: ['krugtrig', 'ploshadi'], goal: 'Solve any triangle, not just a right one.',
    say: R`
**The law of cosines** is the Pythagorean theorem with a correction for the angle:
$$c^2=a^2+b^2-2ab\cos C$$
When $C=90°$, the cosine is 0 and the correction disappears. If the angle is acute, the side is shorter. If it’s obtuse, the cosine is negative, so the correction becomes a plus and the side is longer. It all matches common sense.
${fig.geo({ p: { A: [0, 0], B: [5, 0], C: [1.6, 3] }, s: ['AB', 'BC', 'CA'], l: { AB: 'c', BC: 'a', CA: 'b' }, ar: [['A', 'C', 'B', 'C', 20]] })}
**The law of sines.** You can find the height from vertex $C$ in two ways: $b\sin A$ and $a\sin B$. Set them equal and divide:
$$\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2R$$
$R$ is the radius of the circumscribed circle.

**Which one to use:**
- two sides and the angle **between** them, or three sides: cosines;
- a side and two angles: sines;
- two sides and an angle **not** between them: sines, but check whether two different triangles are possible.

**An angle from three sides:** $\cos C=\frac{a^2+b^2-c^2}{2ab}$. The sign tells you right away whether the angle is acute or obtuse.`,
    rule: R`$c^2=a^2+b^2-2ab\cos C$, $\quad\frac a{\sin A}=\frac b{\sin B}=\frac c{\sin C}=2R$`,
    ex: [{ q: 'Two sides are 5 and 8, and the angle between them is 60°. Find the third side.', s: ['$c^2=25+64-2\\cdot 5\\cdot 8\\cdot\\frac12=89-40=49$.'], a: '7' }, { q: '$a=6$, $A=30°$, $B=45°$. Find $b$.', s: ['$\\frac{6}{\\frac12}=\\frac{b}{\\frac{\\sqrt2}2}$.', '$b=12\\cdot\\frac{\\sqrt2}2=6\\sqrt2$.'], a: '$6\\sqrt2$' }],
    oops: ['Losing the minus with an obtuse angle: $-2ab\\cos120°=+ab$.', 'Using the wrong angle: it has to be opposite the side you’re looking for.'],
    gen: [
      r => { const [a, b, c] = r.p([[5, 8, 7], [3, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]]), k = r.i(1, 3); return { q: `Two sides are ${a * k} and ${b * k}, and the angle between them is 60°. Find the third side.`, a: c * k, h: '$\\cos60°=\\frac12$, so the correction is $-ab$.', s: R`$${(a * k) ** 2}+${(b * k) ** 2}-${a * b * k * k}=${(c * k) ** 2}$, and the root is ${c * k}.`, v: Math.sqrt((a * k) ** 2 + (b * k) ** 2 - 2 * a * b * k * k * Math.cos(PI / 3)) }; },
      r => { const [a, b, c] = r.p([[3, 5, 7], [7, 8, 13], [5, 16, 19]]), k = r.i(1, 4); return { q: `Two sides are ${a * k} and ${b * k}, and the angle between them is 120°. Find the third side.`, a: c * k, h: '$\\cos120°=-\\frac12$, so the correction is $+ab$.', s: R`$${(a * k) ** 2}+${(b * k) ** 2}+${a * b * k * k}=${(c * k) ** 2}$, and the root is ${c * k}.`, v: Math.sqrt((a * k) ** 2 + (b * k) ** 2 - 2 * a * b * k * k * Math.cos(2 * PI / 3)), l: 2 }; },
      r => { const a = r.i(2, 15); return { q: `A side is ${a}, and the angle opposite it is 30°. Find the radius of the circumscribed circle.`, a, h: '$2R=\\frac a{\\sin A}$', s: R`$2R=${a}\div\frac12=${2 * a}$, $R=${a}$.`, v: a / Math.sin(PI / 6) / 2, l: 2 }; }
    ],
    tasks: [
      { q: 'The sides are 4, 5 and 6. Find the cosine of the largest angle.', a: 1 / 8, h: 'It’s opposite the side of 6.', s: '$\\frac{16+25-36}{40}=\\frac18$.', v: (16 + 25 - 36) / 40 },
      { q: 'What kind of triangle has sides 5, 6 and 9?', opts: ['obtuse', 'right', 'acute'], h: 'Look at the sign of $a^2+b^2-c^2$ for the longest side.', s: '$25+36-81<0$.', v: 25 + 36 - 81 < 0 },
      { q: '$BC=10$, angle $A=45°$, $B=60°$. Find $AC$.', a: 5 * Math.sqrt(6), h: 'Use the law of sines.', s: '$\\frac{10\\cdot\\frac{\\sqrt3}2}{\\frac{\\sqrt2}2}=\\frac{10\\sqrt3}{\\sqrt2}=5\\sqrt6$.', v: 10 * Math.sin(PI / 3) / Math.sin(PI / 4), l: 2 },
      { q: 'Two ships left a port at an angle of 60° to each other and went 30 and 50 km. How far apart are they? Round to the nearest whole number.', a: 44, eps: .5, u: 'km', h: '$900+2500-1500$', s: '$\\sqrt{1900}\\approx 43.6$.', v: Math.sqrt(1900), l: 2 },
      { q: 'A parallelogram has sides of 3 and 5, and one diagonal is 4. Find the square of the other diagonal.', a: 52, h: 'The sum of the squares of the diagonals equals the sum of the squares of all four sides.', s: '$2(9+25)-16=52$.', v: 2 * (9 + 25) - 16, l: 3 }
    ] });

  T({ id: 'okr9', st, s: G, g, t: 'Inscribed angles and polygons', need: ['okr7', 'podobie'], goal: 'Spot equal angles that stand on the same arc.',
    say: R`
**A central angle** has its vertex at the center and equals its arc. **An inscribed angle** has its vertex on the circle and equals **half** of its arc.
${fig.geo({ p: { O: [0, 0], A: [-1.732, -1], B: [1.732, -1], C: [.35, 1.97] }, c: [['O', 2]], s: ['CA', 'CB'], d: ['OA', 'OB'], ar: [['A', 'C', 'B', 'α', 26], ['A', 'O', 'B', '2α', 18]] })}
Here’s why. Draw the radius $CO$ and extend it past the center. The triangles $OAC$ and $OBC$ are isosceles, so the exterior angle of each one at $O$ is twice its angle at $C$. Add them up: the central angle $AOB$ is twice the angle $ACB$.

**What follows from this:**
- all inscribed angles on the same arc are **equal**, wherever the vertex is;
- an angle standing on a **diameter is a right angle**. So the center of the circle circumscribed about a right triangle is at the midpoint of the hypotenuse, and $R=\frac c2$.

**The circumscribed circle** passes through all the vertices. Its center is where the **perpendicular bisectors** meet (the lines through the midpoints of the sides at right angles to them). $R=\frac{abc}{4S}$.

**The inscribed circle** touches all the sides. Its center is where the angle bisectors meet. The area is $S=pr$: cut the triangle into three from the center, and each piece has the height $r$.

**A quadrilateral** can be inscribed in a circle if its opposite angles add up to 180°. It can be drawn around a circle if the sums of its opposite sides are equal.

**A regular hexagon** has a side equal to the radius, and it’s made of six equilateral triangles.

**An arc and a sector** are fractions of a circle. An angle of 90° gives a quarter of the length and a quarter of the area.`,
    rule: R`Inscribed angle = half the arc. $R=\frac{abc}{4S}$, $r=\frac Sp$. Arc $l=\frac{\pi r\alpha°}{180°}$, sector $S=\frac{\pi r^2\alpha°}{360°}$.`,
    ex: [{ q: 'The legs of a right triangle are 6 and 8. Find the radii of the circumscribed and inscribed circles.', s: ['The hypotenuse is 10, so $R=5$.', 'The area is 24, $p=12$, $r=\\frac{24}{12}=2$.'], a: '$R=5$, $r=2$' }],
    oops: ['Setting an inscribed angle equal to the arc instead of half of it.', 'Using the perimeter in $S=pr$ instead of half the perimeter.'],
    gen: [
      r => { const a = r.i(10, 85); return { q: `An inscribed angle is ${a}°. Find the central angle on the same arc.`, a: 2 * a, u: '°', h: 'The central angle is twice as large.', s: `$${a}\\cdot 2=${2 * a}$.`, v: a / .5 }; },
      r => { const a = r.i(35, 145); return { q: `Quadrilateral $ABCD$ is inscribed in a circle, and angle $A=${a}°$. Find angle $C$.`, a: 180 - a, u: '°', h: 'Opposite angles add up to 180°.', s: `$180-${a}=${180 - a}$.`, v: (360 - 2 * a) / 2 }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = r.i(1, 3); return { q: `The legs of a right triangle are ${a * k} and ${b * k}. Find the radius of the inscribed circle.`, a: (a + b - c) * k / 2, h: '$r=\\frac Sp$ or $r=\\frac{a+b-c}2$', s: R`$\frac{${a * k}+${b * k}-${c * k}}2=${(a + b - c) * k / 2}$.`, v: a * b * k / (a + b + c), l: 2 }; },
      r => { const R0 = r.i(2, 12), d = r.p([30, 45, 60, 90, 120, 150]); return { q: `The radius is ${R0}, and the central angle is ${d}°. Find the length of the arc. Answer in terms of π.`, a: PI * R0 * d / 180, h: `What fraction of the circumference $${2 * R0}\\pi$ is it?`, s: R`$${2 * R0}\pi\cdot\frac{${d}}{360}=${nice(PI * R0 * d / 180)}$.`, v: 2 * PI * R0 * d / 360, l: 2 }; }
    ],
    tasks: [
      { q: '$AB$ is a diameter, $C$ is on the circle, and angle $A=35°$. Find angle $B$.', a: 55, u: '°', h: 'Angle $C$ is a right angle.', s: '$90-35=55$.', v: 180 - 90 - 35 },
      { q: 'A slice of pizza is a sector with a radius of 15 cm and an angle of 60°. What’s its area in terms of π?', a: 37.5 * PI, h: 'It’s a sixth of the circle.', s: '$\\frac{225\\pi}6=37.5\\pi$.', v: PI * 225 / 6, in: '37.5π' },
      { q: 'A quadrilateral is drawn around a circle, and three sides in a row are 5, 9 and 11. Find the fourth.', a: 7, h: 'The sums of opposite sides are equal.', s: '$5+11-9=7$.', v: 5 + 11 - 9, l: 2 },
      { q: 'A triangle has sides 13, 14 and 15 and an area of 84. Find $R$.', a: 8.125, h: '$\\frac{abc}{4S}$', s: '$\\frac{2730}{336}=8.125$.', v: 13 * 14 * 15 / (4 * 84), l: 2 },
      { q: 'Find the area of a regular hexagon with a side of 2.', a: 6 * Math.sqrt(3), h: 'It’s six equilateral triangles.', s: '$6\\cdot\\frac{4\\sqrt3}4=6\\sqrt3$.', v: 6 * .5 * 4 * Math.sin(PI / 3), l: 2 }
    ] });
})();
