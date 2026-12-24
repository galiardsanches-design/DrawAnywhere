(function () {
  const { num, gcd, lcm, fr, rawfr, rd, poly, sg, pr, nice } = M;
  const st = 'e7', g = 10, s = 'Algebra', G = 'Geometry', TR = 'Trigonometry', AN = 'Calculus', PI = Math.PI, E = 1e-9;
  const one = (f, e = 1e-9) => a => Math.abs(f(a)) < e;
  const dpoly = c => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
  const pv = (c, x) => c.reduce((q, k) => q * x + k, 0);

  T({ id: 'svfunk', st, s, g, t: 'Properties of functions', need: ['parabola', 'intervaly'], goal: 'Describe any function with the same list of questions.',
    say: R`
A function is a machine: $x$ goes in, $f(x)$ comes out. To understand an unfamiliar machine, ask it the same questions every time.

**What can go in?** That’s the domain, $D(f)$. At school there are three things you can’t do: divide by zero, take an even root of a negative number, or take the logarithm of a number that isn’t positive.

**What can come out?** That’s the range, $E(f)$. For $x^2+3$ it’s $[3;\infty)$.

**Is it symmetric?** **Even**: $f(-x)=f(x)$, the graph is symmetric about the $y$-axis ($x^2$, $|x|$, $\cos x$). **Odd**: $f(-x)=-f(x)$, the graph is symmetric about the origin ($x^3$, $\frac1x$, $\sin x$). Many functions are neither.

**Does it repeat?** A period $T$ means $f(x+T)=f(x)$.

**Is it increasing or decreasing?** Move from left to right: if the graph goes up, the function is increasing.

**Transforming the graph** of $y=f(x)$:
${fig.table({ h: ['Formula', 'What happens'], r: [['$f(x)+b$', 'up by $b$'], ['$f(x-a)$', 'right by $a$'], ['$kf(x)$', 'stretch vertically by a factor of $k$'], ['$f(kx)$', 'shrink horizontally by a factor of $k$'], ['$-f(x)$', 'flip upside down'], ['$|f(x)|$', 'flip the lower part up'], ['$f(|x|)$', 'copy the right half to the left']] })}
${fig.plot({ f: [x => x * x - 4, x => Math.abs(x * x - 4)], x: [-4, 4], y: [-5, 7], lab: [[2.6, 1.2, '|x² − 4|', 'b2'], [.3, -3.4, 'x² − 4', 'b1']] })}
**A composite function** $f(g(x))$: the inner machine works first, then the outer one. **An inverse** function takes you back: swap $x$ and $y$, then solve for $y$. It exists only if different values of $x$ give different values of $y$. On the whole number line $y=x^2$ has no inverse, but for $x\ge0$ the inverse is $\sqrt x$. The two graphs are symmetric about the line $y=x$.`,
    rule: R`Even: $f(-x)=f(x)$. Odd: $f(-x)=-f(x)$. $f(x-a)+b$: shift right by $a$ and up by $b$.`,
    ex: [{ q: 'Find the domain of $f(x)=\\frac{\\sqrt{x+3}}{x-2}$', s: ['The root: $x+3\\ge 0$, $x\\ge -3$.', 'The denominator: $x\\ne 2$.', 'Both conditions must hold.'], a: '$[-3;2)\\cup(2;\\infty)$' }, { q: 'Find the inverse of $y=\\frac{2x+1}{3}$', s: ['Swap the letters: $x=\\frac{2y+1}3$.', '$3x=2y+1$, $y=\\frac{3x-1}2$.'], a: '$y=\\frac{3x-1}2$' }],
    oops: ['If a function isn’t even, that doesn’t make it odd.', 'Thinking $f(2x)$ is a stretch. Everything happens twice as early, so it’s a shrink.'],
    gen: [
      r => { const a = r.i(-9, 9), b = a + r.i(1, 8), k = r.i(0, 2); const Q = [[R`\sqrt{x${a ? sg(-a) : ''}}+\sqrt{${b}-x}`, `[${a};${b}]`, x => x >= a - E && x <= b + E, 'Both expressions under the roots must be at least zero.'], [R`\frac{1}{\sqrt{x${a ? sg(-a) : ''}}}`, `(${a};∞)`, x => x > a + E, 'What’s under the root must be at least zero, but zero in the denominator isn’t allowed.'], [R`\frac{\sqrt{x${a ? sg(-a) : ''}}}{x${b ? sg(-b) : ''}}`, `[${a};${b})∪(${b};∞)`, x => x >= a - E && Math.abs(x - b) > E, 'There are two conditions: the root and the denominator.']][k]; return { q: `Find the domain: $f(x)=${Q[0]}$`, a: { i: Q[1] }, h: Q[3], s: `The answer is $${Q[1].replace(/∞/g, '\\infty').replace('∪', '\\cup')}$.`, v: V.ineq(Q[2]) }; },
      r => { const L = [['x^4-3x^2', 0], ['x^3+x', 1], ['x^2+x', 2], ['\\frac{1}{x^3}', 1], ['|x|+5', 0], ['x\\cdot|x|', 1], ['(x-1)^2', 2], ['x^5-2x^3', 1], ['\\frac{x^2}{x^2+1}', 0], ['x^3+1', 2], ['\\sqrt{x}', 2], ['x^6+7', 0]], F = [x => x ** 4 - 3 * x * x, x => x ** 3 + x, x => x * x + x, x => x ** -3, x => Math.abs(x) + 5, x => x * Math.abs(x), x => (x - 1) ** 2, x => x ** 5 - 2 * x ** 3, x => x * x / (x * x + 1), x => x ** 3 + 1, x => Math.sqrt(x), x => x ** 6 + 7]; const i = r.i(0, L.length - 1), N = ['even', 'odd', 'neither even nor odd'], k = L[i][1]; return { q: `What kind of function is $f(x)=${L[i][0]}$?`, opts: [N[k], ...N.filter((_, j) => j !== k)], h: 'Substitute $-x$ and compare.', s: k === 0 ? '$f(-x)=f(x)$.' : k === 1 ? '$f(-x)=-f(x)$.' : 'With $-x$ you get neither $f(x)$ nor $-f(x)$.', v: (() => { const a = F[i](1.3), b = F[i](-1.3); return (Math.abs(a - b) < E ? 0 : Math.abs(a + b) < E ? 1 : 2) === k; })() }; },
      r => { const a = r.i(2, 5), b = r.nz(-7, 7), c = r.nz(-6, 6), x = r.i(-4, 4); return { q: `$f(x)=${poly([a, b])}$, $g(x)=x^2${sg(c)}$. Find $f(g(${x}))$.`, a: a * (x * x + c) + b, h: `Start with $g(${x})$.`, s: R`$g(${x})=${x * x + c}$, $f(${x * x + c})=${a}\cdot ${pr(x * x + c)}${sg(b)}=${a * (x * x + c) + b}$.`, v: a * x * x + a * c + b, l: 2 }; }
    ],
    tasks: [
      { q: 'Find the range of $y=5-x^2$. Write it as an interval.', a: { i: '(-∞;5]' }, h: 'A square is never less than zero.', s: 'The largest value is 5, at $x=0$. Below that it goes down without limit.', v: V.ineq(y => 5 - y >= -E) },
      { q: 'A function is odd and $f(3)=7$. Find $f(-3)+f(0)$, given that $f(0)$ exists.', a: -7, h: '$f(-0)=-f(0)$', s: '$f(-3)=-7$, $f(0)=0$.', v: -7 + 0, l: 2 },
      { q: 'Find the inverse of $y=2x-6$ and work out its value at $x=4$.', a: 5, h: 'For which $x$ does the original function equal 4?', s: '$2x-6=4$, $x=5$.', v: one(x => 2 * x - 6 - 4) },
      { q: 'The graph of $y=\\sqrt x$ is shifted 3 to the left and 2 down. What’s the formula?', opts: ['$y=\\sqrt{x+3}-2$', '$y=\\sqrt{x-3}-2$', '$y=\\sqrt x-5$', '$y=\\sqrt{x+3}+2$'], h: 'The graph now starts at $(-3;-2)$.', s: 'The expression under the root is zero at $x=-3$.', v: Math.sqrt(-3 + 3) - 2 === -2 },
      { q: 'A function has period 5, and $f(2)=-1$. Find $f(17)$.', a: -1, h: '$17-2=15$', s: 'That’s exactly three periods.', v: (17 - 2) % 5 === 0 ? -1 : 0 }
    ] });

  T({ id: 'trigfunk', st, s: TR, g, t: 'Graphs of sine and cosine', need: ['trigform', 'svfunk'], goal: 'See sine as a wave and read its parameters.',
    say: R`
You’re riding a Ferris wheel and writing down your height every second. You get a wave. That’s the graph of sine: a circle, unrolled.
${fig.plot({ f: [Math.sin, Math.cos], x: [-PI, 2 * PI + .3], y: [-1.6, 1.8], pi: 1, sq: false, lab: [[1.7, 1.25, 'sin x', 'b1'], [5.1, 1.25, 'cos x', 'b2']] })}
- The values run from $-1$ to 1 and never go beyond that.
- The period is $2\pi$, one full turn.
- Sine is odd, cosine is even.
- Cosine is the same as sine, shifted left by $\frac\pi2$.

**The wave $y=A\sin(kx+b)+c$:**
- $|A|$ is the **amplitude**: how far the wave goes up and down from its middle;
- the period is $\frac{2\pi}{|k|}$: the larger $k$ is, the more often the wave repeats;
- $c$ lifts the whole wave, so the values run from $c-|A|$ to $c+|A|$.

For $y=3\sin2x-1$ the amplitude is 3, the period is $\pi$, and the values run from $-4$ to 2.

**Tangent** is slope, and a vertical line has no slope. That’s why the graph breaks at $x=\frac\pi2+\pi n$. The period is $\pi$, and tangent can take any value.
${fig.plot({ f: [Math.tan], x: [-PI / 2 - .4, 1.5 * PI + .2], y: [-4, 4], pi: 1, sq: false, v: [-PI / 2, PI / 2, 1.5 * PI], lab: [[.9, .4, 'tan x', 'b1']] })}`,
    rule: R`$\sin x,\cos x$: period $2\pi$, range $[-1;1]$. $\tan x,\cot x$: period $\pi$. $A\sin(kx+b)+c$: period $\frac{2\pi}{|k|}$, range $[c-|A|;\,c+|A|]$.`,
    ex: [{ q: 'Find the range of $y=\\sin^2x-2\\sin x$', s: ['Let $t=\\sin x$, $-1\\le t\\le 1$.', '$t^2-2t=(t-1)^2-1$. The vertex of the parabola is at $t=1$, the right-hand end, so the function decreases on $[-1;1]$.', 'At $t=-1$ it’s 3. At $t=1$ it’s $-1$.'], a: '$[-1;3]$' }],
    oops: ['Thinking the period of $\\sin 2x$ is $4\\pi$. The input runs twice as fast, so the period is half as long.'],
    gen: [
      r => { const A = r.i(2, 6), k = r.i(2, 6), c = r.nz(-5, 5), f = r.p(['\\sin', '\\cos']), w = r.i(0, 1); return w ? { q: `Find the maximum value of $y=${A}${f} ${k}x${sg(c)}$.`, a: A + c, h: 'Sine and cosine are never greater than 1.', s: `$${A}${sg(c)}=${A + c}$.`, v: Math.max(...[...Array(7201)].map((_, i) => A * Math.sin(k * i / 3600 * PI) + c)) } : { q: `Find the smallest positive period of $y=${A}${f} ${k}x${sg(c)}$. Give the answer with π.`, a: 2 * PI / k, h: '$\\frac{2\\pi}{k}$', s: `$\\frac{2\\pi}{${k}}=${nice(2 * PI / k)}$.`, v: T0 => Math.abs(Math.sin(k * (1.1 + T0)) - Math.sin(k * 1.1)) < 1e-9 && Math.abs(T0 * k / (2 * PI) - 1) < 1e-9 }; },
      r => { const A = r.nz(-5, 5), c = r.i(-6, 6), f = r.p(['\\sin', '\\cos']); return { q: `Find the range of $y=${poly([A, 0]).replace('x', f + ' x')}${c ? sg(c) : ''}$. Write it as an interval.`, a: { i: `[${c - Math.abs(A)};${c + Math.abs(A)}]` }, h: 'Substitute the extreme values, $-1$ and 1.', s: `From $${c - Math.abs(A)}$ to $${c + Math.abs(A)}$.`, v: V.ineq(y => Math.abs((y - c) / A) <= 1 + E) }; }
    ],
    tasks: [
      { q: `Which formula matches this graph?${fig.plot({ f: [x => 2 * Math.sin(2 * x)], x: [-.3, 2 * PI + .3], y: [-2.6, 2.8], pi: 1, sq: false })}`, opts: ['$y=2\\sin2x$', '$y=\\sin2x$', '$y=2\\sin\\frac x2$', '$y=2\\cos2x$'], h: 'How high is the wave? How often does it repeat?', s: 'The amplitude is 2, the period is $\\pi$, and the graph goes up through zero.', v: Math.abs(2 * Math.sin(2 * PI / 4) - 2) < E },
      { q: 'Which is larger, $\\sin 1$ or $\\cos 1$ (in radians)?', opts: ['$\\sin 1$', '$\\cos 1$', 'they’re equal'], h: 'One radian is about 57°, which is more than 45°.', s: 'Past 45°, sine is greater than cosine.', v: Math.sin(1) > Math.cos(1), l: 2 },
      { q: 'Find the maximum value of $3\\sin x+4\\cos x$.', a: 5, h: 'Factor out $\\sqrt{3^2+4^2}$ and turn the rest into the sine of a sum.', s: '$5\\left(\\frac35\\sin x+\\frac45\\cos x\\right)=5\\sin(x+\\varphi)$.', v: Math.max(...[...Array(62833)].map((_, i) => 3 * Math.sin(i / 1e4) + 4 * Math.cos(i / 1e4))), l: 3 },
      { q: 'The water depth at a pier is $h=5+2\\sin\\frac{\\pi t}6$ m, with $t$ in hours. Find the period of the changes in water level, in hours.', a: 12, u: 'h', h: 'The period is $\\frac{2\\pi}{\\pi/6}$', s: '$2\\pi\\cdot\\frac6\\pi=12$.', v: 2 * PI / (PI / 6), l: 2 }
    ] });

  T({ id: 'triguravn', st, s: TR, g, t: 'Inverse trig and basic equations', need: ['trigfunk'], goal: 'Write down all the solutions at once by looking at the circle.',
    say: R`
**Arcsine** answers the question: which angle has this sine? There are many such angles, so people agreed to take just one, from $[-\frac\pi2;\frac\pi2]$. Arccosine is taken from $[0;\pi]$, and arctangent from $(-\frac\pi2;\frac\pi2)$.

$\arcsin\frac12=\frac\pi6$, $\arccos(-\frac12)=\frac{2\pi}3$, $\arctan1=\frac\pi4$.

**The equation $\cos x=\frac12$.** Draw a vertical line through $\frac12$. It meets the circle at two points: $\frac\pi3$ and $-\frac\pi3$. You can add any number of full turns to each one:
$$x=\pm\frac\pi3+2\pi n$$
${fig.circle({ a: [[60, 'π/3'], [-60, '−π/3']], vl: [.5], ray: 1 })}
Here $n$ is any integer ($n\in\Z$).

**The equation $\sin x=\frac12$.** Draw a horizontal line at height $\frac12$. The points are $\frac\pi6$ and $\pi-\frac\pi6=\frac{5\pi}6$. There are two families of solutions: $\frac\pi6+2\pi n$ and $\frac{5\pi}6+2\pi n$. Textbooks often join them into one: $x=(-1)^n\frac\pi6+\pi n$. It’s the same thing: when $n$ is even, the sign is plus and you get the first family; when $n$ is odd, you get the second.
${fig.circle({ a: [[30, 'π/6'], [150, '5π/6']], hl: [.5], ray: 1 })}
**Tangent** is easier: $\tan x=a$, $x=\arctan a+\pi n$. There’s only one family.

**Special cases.** One point on the circle, repeating every $2\pi$:
- $\sin x=1$: $\frac\pi2+2\pi n$; $\sin x=-1$: $-\frac\pi2+2\pi n$;
- $\cos x=1$: $2\pi n$; $\cos x=-1$: $\pi+2\pi n$.

Two opposite points, repeating every $\pi$:
- $\sin x=0$: $\pi n$; $\cos x=0$: $\frac\pi2+\pi n$.

If $|a|>1$, the sine and cosine equations have no solutions.`,
    rule: R`$\cos x=a$: $x=\pm\arccos a+2\pi n$. $\sin x=a$: $x=(-1)^n\arcsin a+\pi n$. $\tan x=a$: $x=\arctan a+\pi n$. $\arcsin(-a)=-\arcsin a$, $\arccos(-a)=\pi-\arccos a$.`,
    ex: [{ q: 'Solve $2\\sin\\left(2x-\\frac\\pi3\\right)=\\sqrt3$ and find the roots on $[0;\\pi]$', s: ['$\\sin(2x-\\frac\\pi3)=\\frac{\\sqrt3}2$.', 'First family: $2x-\\frac\\pi3=\\frac\\pi3+2\\pi n$, $x=\\frac\\pi3+\\pi n$.', 'Second family: $2x-\\frac\\pi3=\\frac{2\\pi}3+2\\pi n$, $x=\\frac\\pi2+\\pi n$.', 'The roots on the interval come from $n=0$.'], a: '$\\frac\\pi3$ and $\\frac\\pi2$' }],
    oops: ['Writing only one point for sine and losing half the roots.', 'Dividing only the arcsine by 2 and forgetting the period: $2\\pi n$ becomes $\\pi n$ too.'],
    gen: [
      r => { const L = [['\\arcsin', 1, Math.asin], ['\\arccos', 1, Math.acos], ['\\arctan', 2, Math.atan]], [n, t, f] = r.p(L); const V0 = t === 1 ? [['\\frac12', .5], ['\\frac{\\sqrt2}2', Math.SQRT1_2], ['\\frac{\\sqrt3}2', Math.sqrt(3) / 2], ['1', 1], ['-\\frac12', -.5], ['-\\frac{\\sqrt2}2', -Math.SQRT1_2], ['-\\frac{\\sqrt3}2', -Math.sqrt(3) / 2], ['0', 0]] : [['1', 1], ['\\sqrt3', Math.sqrt(3)], ['-1', -1], ['-\\sqrt3', -Math.sqrt(3)], ['\\frac{\\sqrt3}3', 1 / Math.sqrt(3)]]; const [q, x] = r.p(V0); return { q: `$${n}\\left(${q}\\right)$. Give the answer in radians, with π.`, a: f(x) + 0, h: 'Which angle in the right interval has this value?', s: `$${nice(f(x))}$.`, v: a => Math.abs((n === '\\arcsin' ? Math.sin(a) : n === '\\arccos' ? Math.cos(a) : Math.tan(a)) - x) < 1e-9 && (n === '\\arccos' ? a >= 0 && a <= PI : Math.abs(a) <= PI / 2 + E) }; },
      r => { const L = [['\\sin x=\\frac12', x => Math.sin(x) - .5], ['\\sin x=\\frac{\\sqrt3}2', x => Math.sin(x) - Math.sqrt(3) / 2], ['\\sin x=-\\frac12', x => Math.sin(x) + .5], ['\\cos x=\\frac12', x => Math.cos(x) - .5], ['\\cos x=-\\frac{\\sqrt2}2', x => Math.cos(x) + Math.SQRT1_2], ['\\cos x=\\frac{\\sqrt3}2', x => Math.cos(x) - Math.sqrt(3) / 2], ['\\cos x=-\\frac12', x => Math.cos(x) + .5], ['\\sin x=-\\frac{\\sqrt2}2', x => Math.sin(x) + Math.SQRT1_2], ['\\sin x=\\frac{\\sqrt2}2', x => Math.sin(x) - Math.SQRT1_2], ['\\tan x=1', x => Math.sin(x) - Math.cos(x)], ['\\tan x=\\sqrt3', x => Math.sin(x) - Math.sqrt(3) * Math.cos(x)], ['\\sin x=1', x => Math.sin(x) - 1]]; const [q, f] = r.p(L); const rs = V.find(f, 0, 2 * PI - .01).map(x => Math.round(x / PI * 12) / 12 * PI); return { q: `Solve $${q}$ on the interval $[0;2\\pi)$. Enter the roots with π, separated by semicolons.`, a: rs, h: 'Sketch the circle and draw the line.', s: `$${rs.map(nice).join(';\\ ')}$.`, v: a => a.every(x => Math.abs(f(x)) < 1e-9) && a.length === V.find(f, -.005, 2 * PI - .01).length, l: 2 }; }
    ],
    tasks: [
      { q: 'What’s the solution of $\\cos x=0$?', opts: ['$\\frac\\pi2+\\pi n$', '$\\pi n$', '$2\\pi n$', '$\\frac\\pi2+2\\pi n$'], h: 'The very top and the very bottom of the circle.', s: 'They’re exactly half a turn apart, so we add $\\pi n$.', v: [0, 1, 2].every(n => Math.abs(Math.cos(PI / 2 + PI * n)) < E) },
      { q: '$\\sin x=2$. How many solutions are there?', a: 0, h: 'What’s the maximum value of sine?', s: 'Sine is never greater than 1.', v: V.find(x => Math.sin(x) - 2, -20, 20).length },
      { q: '$\\sin2x=0$. How many roots are there on $[0;\\pi]$?', a: 3, h: '$2x=\\pi n$', s: '$x=\\frac{\\pi n}2$: $0,\\frac\\pi2,\\pi$.', v: V.find(x => Math.sin(2 * x), 0, PI).length, l: 2 },
      { q: 'Evaluate $\\cos\\left(\\arcsin\\frac35\\right)$', a: .8, h: 'Draw a 3-4-5 triangle.', s: 'The angle whose sine is $\\frac35$ has a cosine of $\\frac45$.', v: Math.cos(Math.asin(.6)), l: 2 },
      { q: 'Find the smallest positive root of $\\cos\\left(3x\\right)=\\frac12$. Give the answer with π.', a: PI / 9, h: '$3x=\\frac\\pi3$', s: '$x=\\frac\\pi9$.', v: V.find(x => Math.cos(3 * x) - .5, .001, 3)[0], l: 2 }
    ] });

  T({ id: 'trigmetod', st, s: TR, g, t: 'Methods for solving trig equations', need: ['triguravn', 'drobrac'], goal: 'Reduce a hard equation to a basic one.',
    say: R`
Your goal is always to bring the equation to the form $\sin x=a$. There are only a few ways to do it.

**1. Substitution.** Write everything in terms of one function. $2\sin^2x+3\cos x-3=0$. Replace $\sin^2x$ with $1-\cos^2x$: $-2\cos^2x+3\cos x-1=0$. Let $t=\cos x$: $2t^2-3t+1=0$, so $t=1$ or $t=\frac12$. Now go back: $x=2\pi n$, $x=\pm\frac\pi3+2\pi n$.

After the substitution, **throw out any $|t|>1$**.

**2. Factoring.** $\sin2x=\cos x$. Don’t divide by $\cos x$! Expand the double angle: $2\sin x\cos x-\cos x=0$, $\cos x(2\sin x-1)=0$. Now you have two easy equations.

**3. Homogeneous equations.** All the terms have the same degree: $\sin^2x-3\sin x\cos x+2\cos^2x=0$. Divide by $\cos^2x$. Here you’re allowed to: if cosine were zero, sine would be zero too, and they can’t both be zero. You get $\tan^2x-3\tan x+2=0$, so $\tan x=1$ or 2.

**4. Auxiliary angle.** $\sin x+\cos x=1$. Divide by $\sqrt{1^2+1^2}=\sqrt2$:
$$\sin x\cos\tfrac\pi4+\cos x\sin\tfrac\pi4=\tfrac1{\sqrt2},\quad \sin\left(x+\tfrac\pi4\right)=\tfrac{\sqrt2}2$$

**5. Sum to product,** when the angles are different: $\sin3x+\sin x=2\sin2x\cos x$.

**Picking the roots.** Substitute $n=0,1,-1,\ldots$ and see which roots land in the interval.`,
    rule: 'One function: substitute. A common factor: factor it out, don’t divide by it. Equal degrees: divide by $\\cos^2x$ if there’s a $\\sin^2x$; if there isn’t, factor out $\\cos x$. $a\\sin x+b\\cos x=c$: divide by $\\sqrt{a^2+b^2}$.',
    ex: [{ q: '$\\cos2x+3\\sin x-2=0$', s: ['$\\cos2x=1-2\\sin^2x$: $-2t^2+3t-1=0$, where $t=\\sin x$.', '$2t^2-3t+1=0$: $t=1$, $t=\\frac12$.', '$x=\\frac\\pi2+2\\pi n$; $x=\\frac\\pi6+2\\pi n$; $x=\\frac{5\\pi}6+2\\pi n$.'], a: '$\\frac\\pi2+2\\pi n;\\ (-1)^n\\frac\\pi6+\\pi n$' }],
    oops: ['Dividing by $\\cos x$ and losing the roots of $\\cos x=0$.', 'Keeping values of $t$ with absolute value greater than 1.'],
    gen: [
      r => { const [t1, T1] = r.p([[1, '1'], [-1, '-1'], [.5, '\\frac12'], [-.5, '-\\frac12']]); const k = r.p([2, 3, -2, -3]), f = r.p(['\\sin', '\\cos']); const F = f === '\\sin' ? Math.sin : Math.cos; const m = Number.isInteger(t1) ? 1 : 2; const c = [m, -m * (t1 + k), m * t1 * k]; const q = `${poly(c).replace(/x\^\{2\}/, `${f}^2 x`).replace(/x(?=[+\-]|$)(?!.*\^2)/, '')}`; const tx = (a, b, d) => `${a === 1 ? '' : a}${f}^2 x${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : num(Math.abs(b))}${f} x${sg(d)}=0`; const G0 = x => c[0] * F(x) ** 2 + c[1] * F(x) + c[2]; const rs = V.find(G0, 0, 2 * PI - .01).map(x => Math.round(x / PI * 12) / 12 * PI); return { q: `$${tx(...c)}$. Find the roots on $[0;2\\pi)$, with π.`, a: rs, h: `Let $t=${f} x$. Which value of $t$ is impossible?`, s: `$t=${T1}$ or $t=${k}$ (impossible). $${f} x=${T1}$: $${rs.map(nice).join(';\\ ')}$.`, v: a => a.every(x => Math.abs(G0(x)) < 1e-9) && a.length === V.find(G0, -.005, 2 * PI - .01).length, l: 2 }; },
      r => { const [a, b, na, nb] = r.p([[1, Math.sqrt(3), '1', '\\sqrt3'], [1, 1 / Math.sqrt(3), '1', '\\frac{\\sqrt3}3'], [-1, Math.sqrt(3), '-1', '\\sqrt3'], [1, 0, '1', '0'], [-1, 0, '-1', '0'], [Math.sqrt(3), 0, '\\sqrt3', '0']]); const f = x => (Math.tan(x) - a) * (Math.tan(x) - b); const xs = [a, b].map(t => { let z = Math.atan(t); if (z < -E) z += PI; return z + 0; }); return { q: `$(\\tan x${na[0] === '-' ? '+' + na.slice(1) : '-' + na})${nb === '0' ? '\\cdot\\tan x' : `(\\tan x-${nb})`}=0$. Find the roots on $[0;\\pi)$, with π.`, a: xs, h: 'Take each factor separately.', s: `$${xs.map(nice).join(';\\ ')}$.`, v: q => q.every(x => Math.abs(f(x)) < 1e-9 && x >= 0 && x < PI) && q.length === 2 && Math.abs(q[0] - q[1]) > .01 }; }
    ],
    tasks: [
      { q: '$\\sin2x=\\sin x$. Find the roots on $[0;\\pi]$, with π.', a: [0, PI / 3, PI], h: 'Move everything to one side and factor out $\\sin x$.', s: '$\\sin x(2\\cos x-1)=0$: $0,\\pi,\\frac\\pi3$.', v: V.root(x => Math.sin(2 * x) - Math.sin(x), 0, PI), l: 2 },
      { q: '$\\sin x=\\cos x$. How many roots are there on $[0;2\\pi]$?', a: 2, h: 'Divide by $\\cos x$.', s: '$\\tan x=1$: $\\frac\\pi4,\\frac{5\\pi}4$.', v: V.find(x => Math.sin(x) - Math.cos(x), 0, 2 * PI).length },
      { q: '$\\sin x+\\cos x=1$. Find the roots on $[0;2\\pi)$, with π.', a: [0, PI / 2], h: '$\\sin(x+\\frac\\pi4)=\\frac{\\sqrt2}2$', s: '$x+\\frac\\pi4=\\frac\\pi4$ or $\\frac{3\\pi}4$, so $x$ is 0 or $\\frac\\pi2$.', v: V.root(x => Math.sin(x) + Math.cos(x) - 1, 0, 6.27), l: 3 },
      { q: '$\\sin^2x+\\sin x\\cos x-2\\cos^2x=0$. What can $\\tan x$ be equal to?', a: [1, -2], h: 'Divide by $\\cos^2x$.', s: '$t^2+t-2=0$.', v: V.root(t => t * t + t - 2), l: 2 },
      { q: '$4\\cos^2x=3$. How many roots are there on $[0;2\\pi)$?', a: 4, h: '$\\cos x=\\pm\\frac{\\sqrt3}2$', s: 'Two for each sign.', v: V.find(x => 4 * Math.cos(x) ** 2 - 3, 0, 6.27).length, l: 2 }
    ] });

  T({ id: 'trigneravn', st, s: TR, g, t: 'Trigonometric inequalities', need: ['triguravn', 'intervaly'], goal: 'See the solution as an arc of the circle.',
    say: R`
$\sin x>\frac12$: which points of the circle are **above** the line at height $\frac12$? The top arc, from $\frac\pi6$ to $\frac{5\pi}6$.
${fig.circle({ a: [[30, 'π/6'], [150, '5π/6']], hl: [.5], arc: [30, 150] })}
Add the full turns: $\left(\frac\pi6+2\pi n;\ \frac{5\pi}6+2\pi n\right)$.

$\cos x\ge\frac12$: the points **to the right** of the vertical line. That’s the arc from $-\frac\pi3$ to $\frac\pi3$.
${fig.circle({ a: [[-60, '−π/3'], [60, 'π/3']], vl: [.5], arc: [-60, 60] })}
**The main rule for writing it down.** You read an arc counterclockwise, so the first number must be **less** than the second. For $\sin x<\frac12$ the arc goes around the bottom, from $\frac{5\pi}6$ all the way to $\frac\pi6$. You have to add a full turn to the second number: $\frac\pi6+2\pi=\frac{13\pi}6$. Or you can start earlier: $\left(-\frac{7\pi}6;\frac\pi6\right)$.

**Tangent.** It increases on each piece from $-\frac\pi2$ to $\frac\pi2$. $\tan x<1$: from $-\frac\pi2$ to $\frac\pi4$, plus $\pi n$. The endpoint $-\frac\pi2$ is never included.

**A more complicated input.** $\sin2x>\frac12$: solve for $2x$ first, then divide everything by 2, including the period.`,
    rule: 'Sine: above or below a horizontal line. Cosine: to the right or left of a vertical line. Write the arc from the smaller angle to the larger one and add the period.',
    ex: [{ q: '$\\cos x<-\\frac{\\sqrt2}2$', s: ['Look to the left of the vertical line $-\\frac{\\sqrt2}2$.', 'The endpoints are $\\frac{3\\pi}4$ and $\\frac{5\\pi}4$.', 'The arc on the left lies between them.'], a: '$\\left(\\frac{3\\pi}4+2\\pi n;\\ \\frac{5\\pi}4+2\\pi n\\right)$' }],
    oops: ['Writing $\\left(\\frac{5\\pi}6;\\frac\\pi6\\right)$: the larger number is on the left.', 'Forgetting the period.'],
    gen: [
      r => { const L = [['\\frac12', 1 / 6], ['\\frac{\\sqrt2}2', 1 / 4], ['\\frac{\\sqrt3}2', 1 / 3], ['0', 0], ['-\\frac12', -1 / 6], ['-\\frac{\\sqrt2}2', -1 / 4]], [n, p] = r.p(L), w = r.i(0, 1); const P = x => nice(x * PI); const lo = w ? .5 - p : p, hi = w ? 1.5 + p : 1 - p; if (!w) return { q: `Solve $\\sin x>${n}$ on $${p < 0 ? '\\left[-\\frac\\pi2;\\frac{3\\pi}2\\right]' : '[0;2\\pi]'}$. Enter the start and end of the interval, with π.`, a: { p: [lo * PI, hi * PI] }, h: 'The points above the horizontal line.', s: `The arc from $${P(lo)}$ to $${P(hi)}$.`, v: q => { const s0 = Math.sin(p * PI), [a, b] = q.p; return Math.abs(Math.sin(a) - s0) < E && Math.abs(Math.sin(b) - s0) < E && a < b && b - a < 2 * PI && [.01, .3, .5, .7, .99].every(z => Math.sin(a + (b - a) * z) > s0); } }; return { q: `Solve $\\cos x<${n}$ on $[0;2\\pi]$. Enter the start and end of the interval, with π.`, a: { p: [lo * PI, hi * PI] }, h: 'The points to the left of the vertical line.', s: `The arc from $${P(lo)}$ to $${P(hi)}$.`, v: q => { const s0 = Math.sin(p * PI), [a, b] = q.p; return Math.abs(Math.cos(a) - s0) < E && Math.abs(Math.cos(b) - s0) < E && a < b && b < 2 * PI && [.01, .3, .5, .7, .99].every(z => Math.cos(a + (b - a) * z) < s0); } }; }
    ],
    tasks: [
      { q: 'What’s the solution of $\\sin x<-1$?', opts: ['no solutions', '$-\\frac\\pi2+2\\pi n$', 'any number', '$(\\pi;2\\pi)$'], h: 'What’s the minimum value of sine?', s: 'Sine is never less than $-1$.', v: Math.min(...[...Array(700)].map((_, i) => Math.sin(i / 100))) >= -1 },
      { q: '$\\cos x>-1$', opts: ['all numbers except $\\pi+2\\pi n$', 'any number', '$(-\\pi;0)$', 'no solutions'], h: 'Where is cosine equal to $-1$?', s: 'Everything works except the leftmost point.', v: Math.cos(PI) === -1 && Math.cos(3) > -1, l: 2 },
      { q: '$\\tan x\\ge\\sqrt3$. Which interval repeats with period $\\pi$?', opts: ['$\\left[\\frac\\pi3;\\frac\\pi2\\right)$', '$\\left[\\frac\\pi3;\\frac\\pi2\\right]$', '$\\left(-\\frac\\pi2;\\frac\\pi3\\right]$', '$\\left[\\frac\\pi6;\\frac\\pi2\\right)$'], h: 'Tangent increases until the break.', s: 'From $\\frac\\pi3$ to $\\frac\\pi2$, which isn’t included.', v: Math.tan(1.2) >= Math.sqrt(3) && Math.tan(1) < Math.sqrt(3), l: 2 },
      { q: '$\\sin2x>0$. Which interval repeats with period $\\pi$?', opts: ['$\\left(0;\\frac\\pi2\\right)$', '$(0;\\pi)$', '$(0;2\\pi)$', '$\\left(-\\frac\\pi2;0\\right)$'], h: '$0<2x<\\pi$', s: 'Divide by 2.', v: Math.sin(2) > 0 && Math.sin(2 * 1.6) < 0, l: 2 },
      { q: 'What fraction of the circle satisfies $\\sin x>\\frac12$?', a: 1 / 3, h: 'Compare the length of the arc with $2\\pi$.', s: '$\\frac{4\\pi}{6}\\div(2\\pi)=\\frac13$.', v: (5 / 6 - 1 / 6) / 2, l: 2 },
      { q: 'Solve $2\\cos x-1\\ge0$. Enter the endpoints of the arc on $[-\\pi;\\pi]$, with π.', a: { p: [-PI / 3, PI / 3] }, h: '$\\cos x\\ge\\frac12$, the points to the right of the vertical line.', s: 'The solution is $\\left[-\\frac\\pi3;\\frac\\pi3\\right]$, endpoints included. You only need to enter the two numbers.', v: q => q.p.every(x => Math.abs(2 * Math.cos(x) - 1) < E) && 2 * Math.cos(0) - 1 > 0 && q.p[0] < q.p[1], l: 2 }
    ] });

  T({ id: 'bezu', st, s, g, t: 'Polynomial division and Horner’s method', need: ['drobrac'], goal: 'Solve cubic and quartic equations.',
    say: R`
There’s no school formula for $x^3$, but you can often guess one root and lower the degree.

**Division with a remainder** works just as it does for numbers: $17=5\cdot 3+2$. For polynomials, $P(x)=(x-a)Q(x)+r$.

**The remainder theorem.** Substitute $x=a$: the first part vanishes, leaving $P(a)=r$. So the remainder when you divide by $x-a$ is $P(a)$. And if $P(a)=0$, the polynomial is **divisible** by $x-a$.

**Where to look for roots.** If the coefficients are integers, look for integer roots among the **divisors of the constant term**. For $x^3-4x^2+x+6$ we test $\pm1,\pm2,\pm3,\pm6$. $P(-1)=-1-4-1+6=0$. Found one.

**Horner’s method** divides quickly. Write out the coefficients and bring down the first one. Then keep going: “multiply by the root, add the next coefficient.”
${fig.table({ h: ['', '1', '−4', '1', '6'], r: [['$-1$', '1', '$-1-4=-5$', '$5+1=6$', '$-6+6=0$']], side: 1 })}
We get $x^2-5x+6$, remainder 0. The rest is an ordinary quadratic with roots 2 and 3. Answer: $-1;2;3$.

**Palindromic** equations have coefficients that read the same from both ends. To solve one, divide by $x^2$ and let $t=x+\frac1x$. Then $x^2+\frac1{x^2}=t^2-2$.`,
    rule: R`The remainder when $P(x)$ is divided by $x-a$ is $P(a)$. Look for integer roots among the divisors of the constant term.`,
    ex: [{ q: '$x^3-7x+6=0$', s: ['Try 1: $1-7+6=0$.', 'Use Horner’s method with the coefficients 1, 0, $-7$, 6 (don’t skip the zero for $x^2$): 1, 1, $-6$, 0.', '$x^2+x-6=0$: 2 and $-3$.'], a: '$1;\\ 2;\\ -3$' }],
    oops: ['Skipping the zero for a missing power in Horner’s method.'],
    gen: [
      r => { let a, b, c; do { a = r.nz(-3, 3); b = r.nz(-4, 4); c = r.nz(-5, 5); } while (a === b || b === c || a === c); const P = [1, -(a + b + c), a * b + b * c + a * c, -a * b * c]; return { q: `$${poly(P)}=0$`, a: [a, b, c], h: `Try the divisors of ${Math.abs(P[3])}: start with 1 and $-1$.`, s: `$${a}$ works. After dividing, $${poly([1, -(b + c), b * c])}=0$, with roots $${b}$ and $${c}$.`, v: V.root(x => pv(P, x)), l: 2 }; },
      r => { const P = [r.i(1, 3), r.i(-5, 5), r.i(-6, 6), r.i(-9, 9)], a = r.nz(-3, 3); return { q: `Find the remainder when $${poly(P)}$ is divided by $x${sg(-a)}$.`, a: pv(P, a), h: `Substitute $x=${a}$.`, s: `$P(${a})=${pv(P, a)}$.`, v: P[0] * a ** 3 + P[1] * a ** 2 + P[2] * a + P[3] }; }
    ],
    tasks: [
      { q: 'For which $k$ is the polynomial $x^3+kx-10$ divisible by $x-2$?', a: 1, h: '$P(2)=0$', s: '$8+2k-10=0$, $k=1$.', v: one(k => 8 + 2 * k - 10) },
      { q: '$x^4-2x^3-x^2+2x=0$', a: [-1, 0, 1, 2], h: 'Factor out $x$, then group the terms.', s: '$x(x-2)(x^2-1)=0$.', v: V.root(x => x ** 4 - 2 * x ** 3 - x * x + 2 * x), l: 2 },
      { q: '$2x^3-3x^2-3x+2=0$', a: [-1, .5, 2], h: 'Substitute $-1$.', s: 'Horner’s method gives $2x^2-5x+2=0$: 2 and $\\frac12$.', v: V.root(x => 2 * x ** 3 - 3 * x * x - 3 * x + 2), l: 2 },
      { q: 'Divide $x^3-8$ by $x-2$.', a: { e: 'x^2+2*x+4', f: 'sum' }, h: 'Use the difference of cubes or Horner’s method.', s: '$x^2+2x+4$.', v: V.same('(x^3-8)/(x-2)') },
      { q: '$x^4-5x^3+8x^2-5x+1=0$. Find the roots.', a: [1, (3 - Math.sqrt(5)) / 2, (3 + Math.sqrt(5)) / 2], at: '$1;\\ \\frac{3\\pm\\sqrt5}2$', in: '1; (3+√5)/2; (3-√5)/2', h: 'Divide by $x^2$ and let $t=x+\\frac1x$. Or notice that 1 is a root.', s: '$x^2+\\frac1{x^2}-5\\left(x+\\frac1x\\right)+8=0$, that is, $t^2-2-5t+8=0$, $t^2-5t+6=0$. $t=2$ gives $x=1$; $t=3$ gives $x^2-3x+1=0$.', v: V.root(x => x ** 4 - 5 * x ** 3 + 8 * x * x - 5 * x + 1), l: 3 }
    ] });

  T({ id: 'proizv', st, s: AN, g, t: 'Limits and derivatives: the idea', need: ['svfunk', 'lin'], goal: 'See the derivative as speed at a single instant.',
    say: R`
A car covers 60 km in an hour. Its average speed is 60 km/h. But what does the speedometer show **right now**? In zero seconds the car travels zero meters, and $\frac00$ tells you nothing.

The way out is to take a short time interval, then a shorter one, and see where the speed is heading. Say the distance is $s=t^2$ and we care about the moment $t=3$:
${fig.table({ h: ['from 3 to', 'distance', 'time', 'speed'], r: [['4', '16 − 9 = 7', '1', '7'], ['3.1', '0.61', '0.1', '6.1'], ['3.01', '0.0601', '0.01', '6.01'], ['3.001', '0.006001', '0.001', '6.001']] })}
The numbers are heading for 6. That’s a **limit**, and the result itself, 6, is the **derivative** at the point 3.
$$f'(x)=\lim_{\Delta x\to0}\frac{f(x+\Delta x)-f(x)}{\Delta x}$$
For short, we write $h$ instead of $\Delta x$. In general, $\frac{(x+h)^2-x^2}{h}=\frac{2xh+h^2}{h}=2x+h$. When $h$ vanishes, $2x$ is left. So $(x^2)'=2x$. At $x=3$ that’s exactly 6.

**On the graph.** The fraction is the slope of the line through two points. As the points move closer together, the line turns into the **tangent**. The derivative is its slope.
${fig.plot({ f: [x => x * x / 2, x => 2 * x - 2, x => 3 * x - 4], x: [-1.5, 5], y: [-2, 9], p: [[2, 2, '', [8, 10]], [4, 8, '']], cap: 'The red line is the tangent at 2, slope 2' })}
If the function is increasing, the slope is positive. If it’s decreasing, the slope is negative. At the top it’s zero.

**Limits.** Usually you can plug in the number. If you get $\frac00$, cancel first: $\lim_{x\to2}\frac{x^2-4}{x-2}=\lim_{x\to2}(x+2)=4$. At infinity, look at the highest powers: $\lim_{x\to\infty}\frac{3x^2+x}{x^2-5}=3$. A famous limit: $\lim_{x\to0}\frac{\sin x}x=1$.`,
    rule: R`The derivative is the instantaneous rate of change and the slope of the tangent. $(x^2)'=2x$, $(kx+b)'=k$, $C'=0$.`,
    ex: [{ q: 'Use the definition to find the derivative of $f(x)=3x^2+1$', s: ['$f(x+h)-f(x)=3(x+h)^2-3x^2=6xh+3h^2$. The ones canceled out.', 'Divide by $h$: $6x+3h$.', '$h\\to0$ leaves $6x$.'], a: '$6x$' }],
    oops: ['Thinking the derivative is the value of the function. The height of a mountain and the steepness of its slope are different things.', 'Writing $\\frac00=0$ or 1. It means “not known yet,” so you need to rewrite the expression.'],
    gen: [
      r => { const a = r.nz(-6, 6), b = r.nz(-6, 6); return { q: R`$\lim\limits_{x\to ${a}}\frac{${poly([1, -a - b, a * b])}}{x${sg(-a)}}$`, a: a - b, h: 'Plugging in gives $\\frac00$. Factor and cancel.', s: `$\\lim(x${sg(-b)})=${a - b}$.`, v: (() => { const x = a + 1e-6; return Math.round((x * x - (a + b) * x + a * b) / (x - a) * 1e4) / 1e4; })() }; },
      r => { const a = r.nz(-9, 9), c = r.nz(-5, 5), b = r.i(-9, 9), d = r.i(-9, 9); return { q: R`$\lim\limits_{x\to\infty}\frac{${poly([a, b, 1])}}{${poly([c, d, -3])}}$`, a: a / c, h: 'At infinity only the highest powers matter.', s: `$${fr(a, c)}$.`, v: q => Math.abs((a * 1e14 + b * 1e7 + 1) / (c * 1e14 + d * 1e7 - 3) - q) < 1e-5, l: 2 }; },
      r => { const x = r.i(1, 6), k = r.i(1, 4); return { q: `The distance is $s(t)=${k === 1 ? '' : k}t^2$ meters. Find the speed at $t=${x}$ s.`, a: 2 * k * x, u: 'm/s', h: `$(t^2)'=2t$`, s: `$s'=${2 * k}t$, and at $t=${x}$ that’s ${2 * k * x}.`, v: Math.round(V.d(t => k * t * t, x) * 1e5) / 1e5 }; }
    ],
    tasks: [
      { q: `What’s the sign of the derivative at $x=3$?${fig.plot({ f: [x => -.3 * (x - 1) ** 2 + 3], x: [-3, 5], y: [-3, 4], p: [[3, 1.8, '']] })}`, opts: ['negative', 'positive', 'zero'], h: 'Is the function increasing or decreasing there?', s: 'The graph goes down, so the slope is negative.', v: V.d(x => -.3 * (x - 1) ** 2 + 3, 3) < 0 },
      { q: '$\\lim\\limits_{x\\to0}\\frac{\\sin3x}{x}$', a: 3, h: 'Multiply and divide by 3.', s: '$3\\cdot\\frac{\\sin3x}{3x}\\to3$.', v: Math.round(Math.sin(3e-5) / 1e-5 * 1e6) / 1e6, l: 2 },
      { q: 'The tangent to a graph at $x=1$ passes through $(1;4)$ and $(3;0)$. Find $f\'(1)$.', a: -2, h: 'The slope of the line.', s: '$\\frac{0-4}{3-1}=-2$.', v: (0 - 4) / (3 - 1) },
      { q: '$\\lim\\limits_{x\\to\\infty}\\frac{5x+1}{x^2}$', a: 0, h: 'Which grows faster?', s: 'The denominator grows faster, so the fraction goes to zero.', v: Math.round((5e9 + 1) / 1e18) },
      { q: '$\\lim\\limits_{x\\to9}\\frac{\\sqrt x-3}{x-9}$', a: 1 / 6, h: '$x-9=(\\sqrt x-3)(\\sqrt x+3)$', s: '$\\frac1{\\sqrt x+3}\\to\\frac16$.', v: q => Math.abs((Math.sqrt(9.00001) - 3) / 1e-5 - q) < 1e-5, l: 3 }
    ] });

  T({ id: 'proizvprav', st, s: AN, g, t: 'Differentiation rules', need: ['proizv', 'stepen'], goal: 'Find the derivative of any function you meet at school.',
    say: R`
Working out a limit every time takes too long. People derived a table and a few rules once, and now we use them.

**Powers:** $(x^n)'=nx^{n-1}$. The exponent comes down to the front, and the power drops by 1. You can see it in $x^2\to2x$, $x^3\to3x^2$. It works for any $n$: $\sqrt x=x^{\frac12}$, so $(\sqrt x)'=\frac1{2\sqrt x}$; $\frac1x=x^{-1}$, so $\left(\frac1x\right)'=-\frac1{x^2}$.

**Sine and cosine:** $(\sin x)'=\cos x$, $(\cos x)'=-\sin x$. Look at the wave: sine climbs most steeply at zero, and that’s exactly where cosine is 1. At the crest sine isn’t climbing, and cosine is 0.

**Sums and constants:** $(u+v)'=u'+v'$, $(Cu)'=Cu'$. Take each term separately.

**Products:** $(uv)'=u'v+uv'$. Picture a $u\times v$ rectangle. When the width grows, you gain a strip $u'v$. When the height grows, you gain a strip $uv'$.
${fig.area({ cols: [[4, 'u'], [1, 'u′']], rows: [[3, 'v'], [1, 'v′']], in: [['uv', 'u′v'], ['uv′', '']] })}
**Quotients:** $\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$.

**Composite functions (the chain rule):** multiply the derivative of the outer function by the derivative of the inner one. $(\sin5x)'=\cos5x\cdot5$. $((2x+1)^7)'=7(2x+1)^6\cdot2$. It’s like gears: the inner one turns 5 times faster, so the whole rate is multiplied by 5.`,
    rule: R`$(x^n)'=nx^{n-1}$, $(\sin x)'=\cos x$, $(\cos x)'=-\sin x$, $(\tan x)'=\frac1{\cos^2x}$, $(uv)'=u'v+uv'$, $\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$, $f(g(x))'=f'(g)\cdot g'$`,
    ex: [{ q: '$f(x)=x^2\\sin x$', s: ['$u=x^2$, $v=\\sin x$.', '$u\'v+uv\'=2x\\sin x+x^2\\cos x$.'], a: '$2x\\sin x+x^2\\cos x$' }, { q: '$f(x)=\\sqrt{x^2+9}$, find $f\'(4)$', s: ['The outer function is the root, the inner one is $x^2+9$.', '$f\'=\\frac1{2\\sqrt{x^2+9}}\\cdot2x=\\frac{x}{\\sqrt{x^2+9}}$.', 'At $x=4$ it’s $\\frac45$.'], a: '$\\frac45$' }],
    oops: ['$(uv)\'=u\'v\'$ is wrong. Test it on $x\\cdot x$: $1\\cdot1\\ne2x$.', 'Forgetting to multiply by the derivative of the inner function.', 'Writing 1 as the derivative of a constant. $5\'=0$.'],
    gen: [
      r => { const c = [r.nz(-5, 5), r.nz(-6, 6), r.nz(-9, 9), r.nz(-9, 9)]; if (r.i(0, 1)) c.shift(); const d = dpoly(c); return { q: `Find the derivative: $f(x)=${poly(c)}$`, a: { e: d.map((k, i) => `(${k})*x^${d.length - 1 - i}`).join('+').replace(/\*x\^0/, ''), f: 'sum' }, at: `$${poly(d)}$`, h: 'Take each term separately. The constant disappears.', s: `$${poly(d)}$.`, v: a => [1.3, -.7, 2.2].every(x => Math.abs(V.d(z => pv(c, z), x) - M.ev(M.parse(a.e), { x })) < 1e-4) }; },
      r => { const k = r.i(2, 5), b = r.nz(-5, 5), n = r.i(2, 5), x = b < 0 ? Math.round(-b / k) + r.i(0, 1) : -Math.round(b / k); const v = n * k * (k * x + b) ** (n - 1); return { q: `$f(x)=(${poly([k, b])})^{${n}}$. Find $f'(${x})$.`, a: v, h: 'The outer function is the power, the inner one is in the parentheses.', s: R`$f'=${n}(${poly([k, b])})^{${n - 1}}\cdot ${k}$, and at $x=${x}$ that’s ${v < 0 ? `$${v}$` : v}.`, v: Math.round(V.d(z => (k * z + b) ** n, x, 1e-4) * 100) / 100, l: 2 }; },
      r => { const L = [['3\\sin x', '3\\cos x', x => 3 * Math.sin(x), x => 3 * Math.cos(x)], ['\\cos4x', '-4\\sin4x', x => Math.cos(4 * x), x => -4 * Math.sin(4 * x)], ['x\\cos x', '\\cos x-x\\sin x', x => x * Math.cos(x), x => Math.cos(x) - x * Math.sin(x)], ['\\sin^2x', '\\sin2x', x => Math.sin(x) ** 2, x => Math.sin(2 * x)], ['\\frac{1}{x^2}', '-\\frac{2}{x^3}', x => x ** -2, x => -2 * x ** -3], ['\\sqrt{3x+1}', '\\frac{3}{2\\sqrt{3x+1}}', x => Math.sqrt(3 * x + 1), x => 1.5 / Math.sqrt(3 * x + 1)], ['\\sin(x^2)', '2x\\cos(x^2)', x => Math.sin(x * x), x => 2 * x * Math.cos(x * x)], ['\\frac{x}{x+1}', '\\frac{1}{(x+1)^2}', x => x / (x + 1), x => (x + 1) ** -2]]; const i = r.i(0, L.length - 1), W = { 0: ['-3\\cos x', '3\\sin x', '\\cos3x'], 1: ['4\\sin4x', '-\\sin4x', '-4\\sin x'], 2: ['-\\sin x', '\\cos x+x\\sin x', 'x\\sin x'], 3: ['2\\cos x', '\\cos^2x', '2\\sin x'], 4: ['\\frac{1}{2x}', '-\\frac{2}{x}', '\\frac{2}{x^3}'], 5: ['\\frac{1}{2\\sqrt{3x+1}}', '\\frac{3}{\\sqrt{3x+1}}', '3\\sqrt{3x+1}'], 6: ['\\cos(x^2)', '\\cos(2x)', '2\\sin x\\cos x'], 7: ['1', '\\frac{x}{(x+1)^2}', '-\\frac{1}{(x+1)^2}'] }[i]; return { q: `Find the derivative: $f(x)=${L[i][0]}$`, opts: [`$${L[i][1]}$`, ...W.map(w => `$${w}$`)], h: ['The constant comes out in front.', 'Don’t forget the derivative of $4x$.', 'Use the product rule.', 'The outer function is the square.', '$x^{-2}$', '$\\sqrt u$ gives $\\frac{u\'}{2\\sqrt u}$', 'The inner function is $x^2$.', 'Use the quotient rule.'][i], s: `$${L[i][1]}$.`, v: [.4, 1.1].every(x => Math.abs(V.d(L[i][2], x) - L[i][3](x)) < 1e-6), l: 2 }; }
    ],
    tasks: [
      { q: '$f(x)=\\frac{2x-1}{x+3}$. Find $f\'(-2)$.', a: 7, h: 'The numerator of the derivative is $2(x+3)-(2x-1)$.', s: '$\\frac7{(x+3)^2}$, which is 7 at $-2$.', v: Math.round(V.d(x => (2 * x - 1) / (x + 3), -2) * 1e5) / 1e5, l: 2 },
      { q: '$f(x)=4\\sqrt x$. Find $f\'(4)$.', a: 1, h: '$\\frac4{2\\sqrt x}$', s: '$\\frac2{\\sqrt4}=1$.', v: Math.round(V.d(x => 4 * Math.sqrt(x), 4) * 1e6) / 1e6 },
      { q: '$f(x)=\\sin2x$. Find $f\'(0)$.', a: 2, h: '$2\\cos2x$', s: '$2\\cdot1=2$.', v: Math.round(V.d(x => Math.sin(2 * x), 0) * 1e6) / 1e6 },
      { q: 'For which $x$ is the derivative of $f(x)=x^3-12x$ equal to zero?', a: [-2, 2], h: '$3x^2-12=0$', s: '$x^2=4$.', v: V.root(x => 3 * x * x - 12) },
      { q: '$f(x)=(x-1)(x-2)(x-3)$. Find $f\'(2)$.', a: -1, h: 'You can expand the parentheses, or you can notice that one factor is zero at $x=2$.', s: 'Let $u=x-2$, $v=(x-1)(x-3)$. $f\'=u\'v+uv\'$, where $u\'=1$, and $u$ is zero at $x=2$. That leaves $(2-1)(2-3)=-1$.', v: Math.round(V.d(x => (x - 1) * (x - 2) * (x - 3), 2) * 1e6) / 1e6, l: 3 }
    ] });

  T({ id: 'kasat', st, s: AN, g, t: 'Tangents, velocity and acceleration', need: ['proizvprav'], goal: 'Write the equation of a tangent and solve motion problems.',
    say: R`
**A tangent** is a line that almost merges with the graph near a point. We know its slope: $f'(x_0)$. We also know the point: $(x_0;f(x_0))$. All that’s left is to write the line:
$$y=f(x_0)+f'(x_0)(x-x_0)$$
Here’s how to read it: “start at the height $f(x_0)$ and add the slope times how far you’ve moved.”

$f(x)=x^2-3x$, $x_0=4$. The height is $f(4)=4$. The slope is $f'(x)=2x-3$, $f'(4)=5$. The tangent is $y=4+5(x-4)=5x-16$.
${fig.plot({ f: [x => x * x - 3 * x, x => 5 * x - 16], x: [-1.5, 6], y: [-4, 9], p: [[4, 4, '(4; 4)', [-10, -8]]] })}
**The angle.** The slope is the tangent of the angle: $f'(x_0)=\tan\alpha$. A slope of 1 means an angle of 45°.

**Estimating.** The tangent line nearly matches the graph, so it’s easy to estimate the root of a number close to 25. Take $f(x)=\sqrt x$ at 25: the height is 5, the slope is $\frac1{2\sqrt{25}}=\frac1{10}$, and we’ve moved by 1. $\sqrt{26}\approx5+\frac1{10}\cdot1=5.1$. The actual value is 5.099.

**Motion.** Position is $s(t)$, velocity is $v=s'$, acceleration is $a=v'=s''$. The object stops where $v=0$. It speeds up when velocity and acceleration have the same sign, and slows down when the signs are different.`,
    rule: R`$y=f(x_0)+f'(x_0)(x-x_0)$, $f'(x_0)=\tan\alpha$. $v(t)=s'(t)$, $a(t)=v'(t)$.`,
    ex: [{ q: 'A car is braking: $s(t)=24t-3t^2$ m. How many seconds does it take to stop, and how far does it travel?', s: ['$v=24-6t$. It stops when $v=0$: $t=4$ s.', '$s(4)=96-48=48$ m.', 'The initial speed is $v(0)=24$ m/s, which is 86.4 km/h.'], a: '4 s, 48 m' }],
    oops: ['Substituting $x_0$ for the letter $x$ in the tangent equation.', 'Finding the stopping time from $s=0$. You need $v=0$.'],
    gen: [
      r => { const a = r.p([1, 1, 2, -1]), b = r.i(-6, 6), c = r.i(-6, 6), x = r.nz(-3, 4); const k = 2 * a * x + b, y = a * x * x + b * x + c; return { q: `The tangent to $y=${poly([a, b, c])}$ at $x_0=${x}$ has the form $y=kx+b$. Enter $k;b$.`, a: { p: [k, y - k * x] }, h: 'Find the height and the slope.', s: `$f(${x})=${y}$, $f'(${x})=${k}$, $y=${y}${sg(k)}(x${sg(-x)})=${poly([k, y - k * x])}$.`, v: q => { const f = z => a * z * z + b * z + c - q.p[0] * z - q.p[1]; return Math.abs(f(x)) < 1e-9 && Math.abs(f(x + .1) - f(x - .1)) < 1e-9; } }; },
      r => { const a = r.i(1, 4), b = r.i(1, 9), t = r.i(1, 5); return { q: `$s(t)=${a}t^3+${b}t$ (m, s). Find the acceleration at $t=${t}$.`, a: 6 * a * t, u: 'm/s²', h: 'Differentiate twice.', s: `$v=${3 * a}t^2+${b}$, $a=${6 * a}t=${6 * a * t}$.`, v: Math.round((a * ((t + .01) ** 3 + (t - .01) ** 3 - 2 * t ** 3)) / 1e-4 * 1e4) / 1e4, l: 2 }; }
    ],
    tasks: [
      { q: 'At which point is the tangent to $y=x^2-6x+1$ parallel to the $x$-axis? Enter $x$.', a: 3, h: 'The slope is 0.', s: '$2x-6=0$.', v: one(x => 2 * x - 6) },
      { q: 'What angle does the tangent to $y=\\frac{x^2}{2}$ at $x=1$ make with the $x$-axis?', a: 45, u: '°', h: '$\\tan\\alpha=f\'(1)$', s: '$f\'=x=1$.', v: Math.atan(1) * 180 / PI },
      { q: 'Use the tangent to estimate $\\sqrt{102}$', a: 10.1, h: '$10+\\frac{1}{20}\\cdot2$', s: '10.1. A more precise value is 10.0995.', v: 10 + 2 / 20, l: 2 },
      { q: 'The line $y=4x+a$ is tangent to the parabola $y=x^2$. Find $a$.', a: -4, h: '$2x=4$ gives the point of tangency.', s: '$x=2$, $y=4$: $4=8+a$.', v: a => Math.abs(16 + 4 * a) < 1e-9, l: 2 },
      { q: 'A stone is thrown upward: $h=15t-5t^2$. At what speed does it hit the ground? Ignore the sign.', a: 15, u: 'm/s', h: 'Find when it lands, then find $v$.', s: '$t=3$, $v=15-30=-15$.', v: Math.abs(15 - 10 * 3), l: 2 }
    ] });

  T({ id: 'issled', st, s: AN, g, t: 'Analyzing functions. Maximum and minimum', need: ['kasat', 'intervaly', 'bezu'], goal: 'Sketch a graph using the derivative and solve optimization problems.',
    say: R`
The derivative shows which way a function is going: $f'>0$ means up, $f'<0$ means down. Where the sign changes, there’s a peak or a valley.

**The plan:**
- find $f'(x)$ and the **critical points**: where the derivative is zero or doesn’t exist (like $|x|$ at zero);
- mark the signs of $f'$ on a number line, just as in a sign chart;
- from plus to minus: a **maximum**. From minus to plus: a **minimum**. Together they’re called **extrema**. If the sign doesn’t change, there’s no extremum, like $x^3$ at zero.

$f(x)=x^3-3x^2$. $f'=3x^2-6x=3x(x-2)$. The signs are plus, minus, plus.
${fig.line({ bare: 1, x: [-3, 5], p: [[0, '0'], [2, '2']], signs: [[-1.5, '↗'], [1, '↘', 'rt'], [3.5, '↗']] })}
The maximum is at 0: $f(0)=0$. The minimum is at 2: $f(2)=-4$.
${fig.plot({ f: [x => x ** 3 - 3 * x * x], x: [-2, 4], y: [-6, 5], p: [[0, 0, 'max', [-8, -8]], [2, -4, 'min', [8, 14]]] })}
**The maximum on an interval.** The candidates are the critical points inside and the **endpoints**. Work out $f$ at all of them and pick the largest. You don’t need the signs.

**Optimization problems:** write the quantity you want to maximize in terms of one variable. Find the derivative, set it equal to zero, and check that the answer makes sense.

**Concavity.** If the second derivative $f''>0$, the graph is shaped like a bowl. If $f''<0$, it’s shaped like a hill. Where the sign changes, there’s an inflection point.`,
    rule: R`$f'>0$: increasing. $f'$ changes from $+$ to $-$: maximum, from $-$ to $+$: minimum. On an interval, compare the values at the critical points and the endpoints.`,
    ex: [{ q: 'You cut squares out of the corners of a 12 × 12 cm sheet and fold it into an open box. What size cut gives the largest volume?', s: ['The cut is $x$, the base is $(12-2x)$, and the height is $x$.', '$V=x(12-2x)^2=4x^3-48x^2+144x$.', '$V\'=12x^2-96x+144=12(x-2)(x-6)$.', '$x=6$ is impossible (there’s no base left). At $x=2$ the sign goes from plus to minus, so it’s a maximum. $V=2\\cdot64=128$ cm³.'], a: 'a 2 cm cut, volume 128 cm³' }],
    oops: ['Forgetting to check the endpoints.', 'Thinking that every point with $f\'=0$ is an extremum. $x^3$ doesn’t have one at zero.', 'Mixing up where the maximum is ($x$) and the maximum itself ($y$).'],
    gen: [
      r => { const a = r.i(-4, 2), b = a + 2 * r.i(1, 2), k = r.i(0, 1); const F = x => 2 * x ** 3 - 3 * (a + b) * x * x + 6 * a * b * x; return { q: `For which $x$ does the function have a local ${k ? 'minimum' : 'maximum'}: $f(x)=${poly([2, -3 * (a + b), 6 * a * b, 0])}$?`, a: k ? b : a, h: `$f'=6x^2${-6 * (a + b) ? sg(-6 * (a + b)) + 'x' : ''}${a * b ? sg(6 * a * b) : ''}$`, s: `$f'=6(x${a ? sg(-a) : ''})(x${b ? sg(-b) : ''})$. The signs are plus, minus, plus. The maximum is at $${a}$, the minimum is at $${b}$.`, v: x => k ? F(x) < F(x - .01) && F(x) < F(x + .01) : F(x) > F(x - .01) && F(x) > F(x + .01) }; },
      r => { const p = r.i(1, 3), L = -r.i(1, 4), H = p + r.i(0, 3), c = r.i(-5, 9), w = r.i(0, 1); const F = x => x ** 3 - 3 * p * p * x + c; const cand = [L, H, p, -p].filter(x => x >= L && x <= H).map(F); const A = w ? Math.max(...cand) : Math.min(...cand); return { q: `Find the ${w ? 'maximum' : 'minimum'} value of $f(x)=${poly([1, 0, -3 * p * p, c])}$ on $[${L};${H}]$.`, a: A, h: `The critical points are $\\pm ${p}$. Which ones are inside? And don’t forget the endpoints.`, s: `The values: ${[...new Set([L, -p, p, H])].filter(x => x >= L && x <= H).map(x => `$f(${x})=${F(x)}$`).join(', ')}.`, v: (() => { let m = w ? -1e9 : 1e9; for (let i = 0; i <= 6e3; i++) { const z = F(L + (H - L) * i / 6e3); m = w ? Math.max(m, z) : Math.min(m, z); } for (let i = L; i <= H; i++) m = w ? Math.max(m, F(i)) : Math.min(m, F(i)); return m; })(), l: 2 }; }
    ],
    tasks: [
      { q: 'On which interval is $f(x)=x^3-27x$ decreasing?', a: { i: '[-3;3]' }, h: '$3x^2-27\\le0$', s: 'Between $-3$ and 3.', v: V.ineq(x => 3 * x * x - 27 <= E) },
      { q: 'Two positive numbers add up to 20. What’s the largest their product can be?', a: 100, h: '$x(20-x)$', s: '$20-2x=0$, $x=10$.', v: Math.max(...[...Array(201)].map((_, i) => i / 10 * (20 - i / 10))) },
      { q: 'Find the minimum value of $x+\\frac{16}{x}$ for $x>0$.', a: 8, h: '$1-\\frac{16}{x^2}=0$', s: '$x=4$, $4+4=8$.', v: Math.min(...[...Array(1000)].map((_, i) => (i + 1) / 10 + 160 / (i + 1))), l: 2 },
      { q: 'A can with no lid has a volume of $16\\pi$ cm³. Which base radius uses the least material? (You need the base and the side.)', a: Math.cbrt(16), at: '$\\sqrt[3]{16}=2\\sqrt[3]2$', in: '16^(1/3)', h: '$h=\\frac{16}{r^2}$, $S=\\pi r^2+2\\pi rh$. Enter a cube root like this: 16^(1/3)', s: '$S=\\pi r^2+\\frac{32\\pi}r$, $2r=\\frac{32}{r^2}$, $r^3=16$.', v: x => { const S = z => z * z + 32 / z; return S(x) < S(x + .01) && S(x) < S(x - .01) && Math.abs(2 * x - 32 / x / x) < 1e-9; }, l: 3 },
      { q: 'How many roots does $x^3-3x+1=0$ have?', a: 3, h: 'Find the maximum and the minimum and compare them with zero.', s: '$f(-2)=-1$, $f(-1)=3$, $f(1)=-1$, $f(2)=3$. The sign changes three times, and there are only three intervals where the function increases or decreases, so there are 3 roots.', v: V.find(x => x ** 3 - 3 * x + 1, -10, 10).length, l: 3 }
    ] });

  T({ id: 'usloveroyat', st, s: 'Probability', g, t: 'Conditional probability and Bernoulli', need: ['veroyat'], goal: 'Work out a probability when you already know something.',
    say: R`
**Conditional probability** $P(A|B)$ is the probability of $A$ **when you already know** that $B$ has happened. You look only at the cases where $B$ happened.

Someone rolled a die and told you, “It’s even.” The probability of a six is now $\frac13$, not $\frac16$: only 2, 4, and 6 are left.

$$P(A|B)=\frac{P(A\cap B)}{P(B)},\qquad P(A\cap B)=P(B)\cdot P(A|B)$$
**A tree** is a lifesaver in hard problems: multiply along a branch, add the branches together.
${fig.geo({ p: { S: [0, 0], A: [2.4, 1.2], B: [2.4, -1.2], C: [5, 1.9], D: [5, .6], E: [5, -.6], F: [5, -1.9] }, s: ['SA', 'SB', 'AC', 'AD', 'BE', 'BF'], hide: ['S', 'A', 'B', 'C', 'D', 'E', 'F'], t: [[1, .95, '0.6'], [1, -.95, '0.4'], [3.6, 1.85, '0.02'], [3.6, .62, '0.98'], [3.6, -.6, '0.05'], [3.6, -1.85, '0.95'], [2.4, 1.6, 'plant 1'], [2.4, -1.6, 'plant 2'], [5.7, 1.9, 'bad'], [5.7, -.6, 'bad']], w: 330 })}
**The total probability** of a defective part: $0.6\cdot0.02+0.4\cdot0.05=0.032$.

**Bayes: the problem in reverse.** You found a defective part. What’s the probability that it came from the second plant? Take that branch’s share: $\frac{0.4\cdot 0.05}{0.032}=0.625$. The second plant makes fewer parts, but it’s to blame more often.

**Bernoulli trials.** You repeat the same trial $n$ times, independently. To get the probability of exactly $k$ successes, choose which attempts succeed ($C_n^k$) and multiply the probabilities:
$$P=C_n^kp^k(1-p)^{n-k}$$

**The sum for events that can happen together:** $P(A\cup B)=P(A)+P(B)-P(A\cap B)$, so that you don’t count the shared part twice. Here $A\cap B$ means “both $A$ and $B$,” and $A\cup B$ means “at least one of them.”`,
    rule: R`$P(A|B)=\frac{P(A\cap B)}{P(B)}$. Total probability: add up the branches. Bernoulli: $C_n^kp^kq^{n-k}$. $P(A\cup B)=P(A)+P(B)-P(A\cap B)$.`,
    ex: [{ q: 'A shooter hits the target with probability 0.8. What’s the probability of exactly three hits in four shots?', s: ['The miss can be any of the four shots: $C_4^3=4$.', '$4\\cdot0.8^3\\cdot0.2=4\\cdot0.512\\cdot0.2=0.4096$.'], a: '0.4096' }],
    oops: ['Mixing up $P(A|B)$ and $P(B|A)$. “90% of sick people cough” doesn’t mean that 90% of people who cough are sick.'],
    gen: [
      r => { const a = r.i(2, 8) / 10, p = r.i(1, 9) / 100, q = r.i(1, 9) / 100; return { q: `The first plant makes ${num(a * 100)}% of the parts, and the second plant makes the rest. Their defect rates are ${num(p * 100)}% and ${num(q * 100)}%. What’s the probability of picking a defective part?`, a: rd(a * p + (1 - a) * q), h: 'Two branches. Add them.', s: R`$${num(a)}\cdot ${num(p)}+${num(1 - a)}\cdot ${num(q)}=${num(a * p + (1 - a) * q)}$.`, v: q + a * (p - q), l: 2 }; },
      r => { const n = r.i(3, 5), k = r.i(1, n - 1); let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return { q: `A coin is tossed ${n} times. What’s the probability of getting heads exactly ${k === 1 ? 'once' : `${k} times`}?`, a: c / 2 ** n, h: `$C_{${n}}^{${k}}$ ways out of $2^{${n}}$.`, s: `$\\frac{${c}}{${2 ** n}}${gcd(c, 2 ** n) > 1 ? '=' + fr(c, 2 ** n) : ''}$.`, v: [...Array(2 ** n)].filter((_, i) => i.toString(2).split('1').length - 1 === k).length / 2 ** n }; }
    ],
    tasks: [
      { q: 'The probability of passing the theory test is 0.8. The probability of then passing the road test is 0.5. What’s the probability of passing both?', a: .4, h: 'Multiply along the branch.', s: '$0.8\\cdot0.5=0.4$.', v: .8 * .5 },
      { q: 'Two dice add up to 8. What’s the probability that the first one shows 3?', a: .2, h: 'List the pairs that add up to 8.', s: '(2,6), (3,5), (4,4), (5,3), (6,2): one out of five.', v: 1 / 5 },
      { q: 'A disease affects 1% of people. A test detects it in 90% of those who are sick and gives a false alarm for 9% of those who are healthy. The test is positive. What’s the probability of having the disease? Round to the nearest hundredth.', a: .09, eps: .005, h: 'Take 1,000 people: 10 are sick and 990 are healthy.', s: 'Positive tests: 9 sick people and, on average, 89.1 healthy ones. $\\frac{9}{98.1}\\approx0.09$. That’s only 9%.', v: .01 * .9 / (.01 * .9 + .99 * .09), l: 3 },
      { q: 'In a group, 60% speak Kazakh, 70% speak Russian, and 40% speak both. What percentage speak at least one of them?', a: 90, u: '%', h: 'Subtract what was counted twice.', s: '$60+70-40=90$.', v: 60 + 70 - 40 }
    ] });

  T({ id: 'stereo1', st, s: G, g, t: 'Solid geometry: lines and planes', need: ['podobie', 'chetyr'], goal: 'Picture space and construct cross-sections.',
    say: R`
Look up from the page. A room is a ready-made textbook: a floor, walls, edges.

**A plane** is fixed by three points that aren’t on one line. That’s why a three-legged stool never wobbles, but a four-legged one can.

**Two lines** in space can:
- intersect;
- be parallel;
- be **skew**, which means they don’t lie in one plane. Think of the edge of the ceiling along one wall and the vertical corner of the room across from it. That never happens on a sheet of paper.
${fig.geo({ p: { A: [0, 0], B: [4, 0], C: [5.4, 1.3], D: [1.4, 1.3], K: [0, 3.4], L: [4, 3.4], M: [5.4, 4.7], N: [1.4, 4.7] }, s: ['AB', 'BC', 'AK', 'BL', 'LM', 'MN', 'NK'], r: ['KL', 'CM'], d: ['AD', 'DC', 'DN'], hide: ['K', 'L', 'M', 'N'], t: [[-.45, 3.5, 'A₁'], [3.6, 3.75, 'B₁'], [5.9, 4.8, 'C₁'], [1, 5, 'D₁']], h: 210, cap: 'The red lines A₁B₁ and CC₁ are skew' })}
**A line is parallel to a plane** if it doesn’t lie in the plane but is parallel to some line in it. A curtain rod is parallel to the baseboard below it, so it’s parallel to the floor.

**Two planes are parallel** if two intersecting lines in one are parallel to two lines in the other. One line isn’t enough: think of a half-open book.

**If a plane cuts two parallel planes**, the lines where it cuts them are parallel. That’s what constructing cross-sections relies on.

**To construct a cross-section,** go step by step. Connect points that lie **on the same face**. If you can’t, extend the lines until they meet the line of an edge. You can’t connect points through the air inside the solid.`,
    rule: 'A plane is fixed by three points not on one line, or a line and a point off it, or two intersecting (or parallel) lines. Skew lines don’t lie in one plane.',
    ex: [{ q: 'Cube $ABCDA_1B_1C_1D_1$. What shape is the cross-section through $A$, $B_1$, $D_1$? Find its area if the edge is 2.', s: ['$AB_1$, $B_1D_1$, and $AD_1$ are diagonals of faces, and each one lies on its own face.', 'They’re all equal to $2\\sqrt2$, so the triangle is equilateral.', '$S=\\frac{(2\\sqrt2)^2\\sqrt3}4=2\\sqrt3$.'], a: 'an equilateral triangle, $2\\sqrt3$' }],
    oops: ['Thinking that lines that don’t intersect must be parallel. They can be skew.', 'Connecting points that don’t share a face.'],
    gen: [
      r => { const a = r.i(2, 12), k = r.i(0, 1); return { q: k ? `The edge of a cube is $${a}\\sqrt3$. Find the space diagonal of the cube.` : `The edge of a cube is ${a}. Find the diagonal of a face.`, a: k ? 3 * a : a * Math.SQRT2, h: k ? 'The diagonal of a cube is $a\\sqrt3$.' : 'Use the Pythagorean theorem in the square.', s: k ? `$${a}\\sqrt3\\cdot\\sqrt3=${3 * a}$.` : `$${a}\\sqrt2$.`, v: k ? Math.hypot(a * Math.sqrt(3), a * Math.sqrt(3), a * Math.sqrt(3)) : Math.hypot(a, a) }; },
      r => { const L = [['AB', 'C_1D_1', 0], ['AA_1', 'CC_1', 0], ['AB', 'CC_1', 2], ['AD', 'B_1C_1', 0], ['AB', 'BC', 1], ['A_1D_1', 'CC_1', 2], ['BC', 'DD_1', 2], ['AC', 'BD', 1], ['AC', 'B_1D_1', 2], ['AC', 'A_1C_1', 0], ['AB_1', 'DC_1', 0], ['AB_1', 'BC', 2], ['AA_1', 'A_1B_1', 1]]; const P = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], A_1: [0, 0, 1], B_1: [1, 0, 1], C_1: [1, 1, 1], D_1: [0, 1, 1] }; const [a, b, k] = r.p(L), N = ['parallel', 'intersecting', 'skew']; return { q: `Cube $ABCDA_1B_1C_1D_1$. How are the lines $${a}$ and $${b}$ related?`, opts: [N[k], ...N.filter((_, i) => i !== k)], h: 'Picture a room: $ABCD$ is the floor, $A_1B_1C_1D_1$ is the ceiling.', s: `They’re ${N[k]}.`, v: (() => { const q = s => s.match(/[A-D](_1)?/g).map(z => P[z]); const [p1, p2] = q(a), [q1, q2] = q(b), u = p2.map((x, i) => x - p1[i]), w = q2.map((x, i) => x - q1[i]), d = q1.map((x, i) => x - p1[i]); const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const par = cr.every(x => !x), det = cr[0] * d[0] + cr[1] * d[1] + cr[2] * d[2]; return (par ? 0 : det ? 2 : 1) === k; })() }; }
    ],
    tasks: [
      { q: 'How many planes can you draw through three points that lie on one line?', opts: ['infinitely many', 'one', 'none', 'three'], h: 'A door swings around its hinges.', s: 'A line doesn’t hold a plane in place: the plane can turn around it.' },
      { q: 'In a tetrahedron $ABCD$ (a triangular pyramid), the midpoints of $AB$ and $AC$ are connected. $BC=10$. Find the length of the segment.', a: 5, h: 'It’s a midsegment of a face.', s: '$10\\div2=5$, and it’s parallel to the plane $BCD$.', v: 10 / 2 },
      { q: 'A plane is parallel to the base of a pyramid and cuts the height in half. The area of the base is 36. Find the area of the cross-section.', a: 9, h: 'Similar shapes, $k=\\frac12$.', s: '$36\\cdot\\frac14=9$.', v: 36 / 4, l: 2 },
      { q: 'Which polygon can’t be a cross-section of a cube?', opts: ['a heptagon', 'a hexagon', 'a pentagon', 'a triangle'], h: 'Each side of the cross-section lies on its own face.', s: 'A cube has 6 faces, so the cross-section has at most six sides.', v: 6 < 7, l: 2 }
    ] });

  T({ id: 'stereo2', st, s: G, g, t: 'Angles and distances in space', need: ['stereo1', 'pifagor'], goal: 'Find angles and distances by reducing them to a right triangle.',
    say: R`
**A line is perpendicular to a plane** if it’s perpendicular to **two intersecting** lines in it. That’s how you set up a post: you check it with a level from two sides.

**A slanted line and its projection.** $PH$ is a post, $PA$ is a cable, and $HA$ is the cable’s shadow. Together they make a right triangle. **The distance** from a point to a plane is the length of the perpendicular $PH$.
${fig.geo({ p: { K: [-1.5, 0], L: [5, 0], M: [6.6, 2], N: [.1, 2], H: [1.6, 1], P: [1.6, 4], A: [4.4, .6] }, s: ['KL', 'LM', 'MN', 'NK', 'PH', 'PA', 'HA'], hide: ['K', 'L', 'M', 'N'], q: ['PHA'], ar: [['P', 'A', 'H', 'φ', 26]] })}
**The angle between a line and a plane** is the angle between the line and its shadow (its projection): $\varphi$.

**The theorem of three perpendiculars.** A line on the floor is perpendicular to the cable’s shadow if and only if it’s perpendicular to the cable itself. This is your main tool: check it on the floor, and it holds up above.

**The angle between two planes** (a dihedral angle). Take the line where they meet. From one point on it, draw a perpendicular to it in each plane. The angle between these perpendiculars is the answer (if it’s obtuse, the angle between the planes is $180°$ minus it). It’s like an open book, measured straight across the spine.

**The angle between skew lines:** move one of them, keeping it parallel to itself, until they intersect.

**The diagonal of a box** $a\times b\times c$: use the Pythagorean theorem twice, $d^2=a^2+b^2+c^2$.`,
    rule: R`$d^2=a^2+b^2+c^2$. Angle with a plane = angle with the projection. Three perpendiculars: $a\perp$ projection $\Leftrightarrow a\perp$ slanted line.`,
    ex: [{ q: '$PA=8$ is perpendicular to the plane of the rectangle $ABCD$. $AB=6$, $BC=5$. Find $PB$ and the area of triangle $PBC$.', s: ['Triangle $PAB$ is a right triangle: $PB=\\sqrt{64+36}=10$.', '$BC\\perp AB$, and $AB$ is the projection of $PB$. By the theorem of three perpendiculars, $BC\\perp PB$.', '$S=\\frac12\\cdot10\\cdot5=25$.'], a: '$PB=10$, $S=25$' }],
    oops: ['Checking that a line is perpendicular to only one line in the plane.', 'Measuring a dihedral angle at a slant instead of perpendicular to the edge.'],
    gen: [
      r => { const [a, b, c, d] = r.p([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [8, 9, 12, 17]]), k = r.i(1, 2); return { q: `A rectangular box measures ${a * k} × ${b * k} × ${c * k}. Find its diagonal.`, a: d * k, h: '$d^2=a^2+b^2+c^2$', s: R`$\sqrt{${(a * k) ** 2}+${(b * k) ** 2}+${(c * k) ** 2}}=${d * k}$.`, v: Math.hypot(a * k, b * k, c * k) }; },
      r => { const [a, b, c] = r.p([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = r.i(1, 3); return { q: `A slanted segment from a point to a plane is ${c * k} long, and its projection is ${b * k}. Find the distance from the point to the plane.`, a: a * k, h: 'It’s a right triangle.', s: R`$\sqrt{${(c * k) ** 2}-${(b * k) ** 2}}=${a * k}$.`, v: Math.sqrt((c * k) ** 2 - (b * k) ** 2) }; },
      r => { const L = r.i(2, 12) * 2, d = r.p([30, 60]); return { q: `A slanted segment ${L} long makes an angle of ${d}° with a plane. Find its projection.`, a: L * Math.cos(d * PI / 180), h: 'The adjacent leg.', s: `$${L}\\cos ${d}°=${nice(L * Math.cos(d * PI / 180))}$.`, v: Math.sqrt(L * L - (L * Math.sin(d * PI / 180)) ** 2) }; }
    ],
    tasks: [
      { q: 'In the cube $ABCDA_1B_1C_1D_1$, find the angle between $AB$ and $CC_1$.', a: 90, u: '°', h: 'Move $CC_1$ to $BB_1$.', s: '$AB\\perp BB_1$.', v: 90 },
      { q: 'In a cube, find the angle between $AB_1$ and $BC_1$, the diagonals of neighboring faces.', a: 60, u: '°', h: '$BC_1\\parallel AD_1$. Look at triangle $AB_1D_1$.', s: 'It’s equilateral.', v: Math.acos(1 / 2) * 180 / PI, l: 2 },
      { q: 'A post is 6 m tall, and a point on the ground is 8 m from its base. A cable runs from that point to the top. How long is the cable?', a: 10, u: 'm', h: 'Use the Pythagorean theorem.', s: '$\\sqrt{36+64}=10$.', v: Math.hypot(6, 8) },
      { q: 'A point is 5 away from each vertex of a square with side $4\\sqrt2$. Find the distance from the point to the plane of the square.', a: 3, h: 'It’s right above the center. From the center to a vertex is half the diagonal.', s: 'The diagonal is 8, and half of it is 4. $\\sqrt{25-16}=3$.', v: Math.sqrt(25 - (4 * Math.SQRT2 * Math.SQRT2 / 2) ** 2), l: 2 },
      { q: 'Find the square of the tangent of the angle between the diagonal of a cube and its base.', a: .5, h: 'The height is $a$, the projection is $a\\sqrt2$.', s: '$\\tan^2\\varphi=\\frac{a^2}{2a^2}=\\frac12$.', v: 1 / 2, l: 3 }
    ] });

  T({ id: 'stereo3', st, s: G, g, t: 'Coordinates and vectors in space', need: ['stereo2', 'vektory'], goal: 'Solve solid geometry by calculation when a drawing doesn’t help.',
    say: R`
Let’s add a third axis, $z$, pointing up. A point now has three coordinates: $(x;y;z)$. The corner of a room is the origin, and the two baseboards and the vertical corner line are the axes.

**Everything works as it does on a plane, with one more coordinate:**
- a vector: the end minus the start;
- its length: $\sqrt{x^2+y^2+z^2}$;
- the dot product: $x_1x_2+y_1y_2+z_1z_2=|\vec a||\vec b|\cos\varphi$;
- a midpoint: the average of the coordinates.

**The power of this method.** Find the angle between $AB_1$ and $BC_1$ in a cube with edge 1. Place $A(0;0;0)$, $B(1;0;0)$, $D(0;1;0)$, $A_1(0;0;1)$. Then $\vec{AB_1}(1;0;1)$, $\vec{BC_1}(0;1;1)$. The dot product is 1. The lengths are $\sqrt2$. The cosine is $\frac12$, so the angle is 60°. No constructions at all.

**The equation of a plane:** $Ax+By+Cz+D=0$. The numbers $(A;B;C)$ are the **normal**, a vector perpendicular to the plane. For example, $z=3$ is a ceiling at height 3, with normal $(0;0;1)$.

**The distance from a point to a plane:**
$$d=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}$$
**A sphere:** $(x-a)^2+(y-b)^2+(z-c)^2=R^2$. That’s the Pythagorean theorem again.

**The angle between a line and a plane** using the normal: $\sin\varphi=\frac{|\vec a\cdot\vec n|}{|\vec a||\vec n|}$. It’s sine because the angle with the normal and the angle with the plane add up to 90°.`,
    rule: R`$|\vec a|=\sqrt{x^2+y^2+z^2}$, $\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a||\vec b|}$, $d=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}$, sphere $(x-a)^2+(y-b)^2+(z-c)^2=R^2$`,
    ex: [{ q: 'Find the distance from $M(3;-1;4)$ to the plane $2x-y+2z-6=0$.', s: ['Substitute: $6+1+8-6=9$.', 'The length of the normal: $\\sqrt{4+1+4}=3$.', '$9\\div3=3$.'], a: '3' }],
    oops: ['Using cosine instead of sine for the angle between a line and a plane.', 'Forgetting the absolute value and getting a negative distance.'],
    gen: [
      r => { const [a, b, c, d] = r.p([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 4, 4, 6]]), A = [r.i(-5, 5), r.i(-5, 5), r.i(-5, 5)], s3 = [r.p([1, -1]), r.p([1, -1]), r.p([1, -1])], B = [A[0] + a * s3[0], A[1] + b * s3[1], A[2] + c * s3[2]]; return { q: `Find the distance between $A(${A.join(';')})$ and $B(${B.join(';')})$.`, a: d, h: 'Subtract the coordinates, square, add, take the root.', s: R`$\sqrt{${a * a}+${b * b}+${c * c}}=${d}$.`, v: Math.hypot(...A.map((x, i) => x - B[i])) }; },
      r => { const a = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)], b = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)], d = a.reduce((q, x, i) => q + x * b[i], 0); return { q: `$\\vec a(${a.join(';')})$, $\\vec b(${b.join(';')})$. Find $\\vec a\\cdot\\vec b$.`, a: d, h: 'Add up three products.', s: `$${a.map((x, i) => x * b[i]).map((x, i) => i ? sg(x) : x).join('')}=${d}$.`, v: a[2] * b[2] + a[1] * b[1] + a[0] * b[0] }; },
      r => { const n = r.p([[1, 2, 2, 3], [2, -1, 2, 3], [2, 3, 6, 7], [2, -2, 1, 3], [4, 0, 3, 5]]), p = [r.i(-4, 4), r.i(-4, 4), r.i(-4, 4)], k = r.nz(-5, 5), D = k * n[3] - n[0] * p[0] - n[1] * p[1] - n[2] * p[2]; const t = (c, l) => c ? (c < 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + l : ''; return { q: `Find the distance from $(${p.join(';')})$ to the plane $${(t(n[0], 'x') + t(n[1], 'y') + t(n[2], 'z')).replace(/^\+/, '')}${D ? sg(D) : ''}=0$.`, a: Math.abs(k), h: `The length of the normal is ${n[3]}.`, s: `$\\frac{${Math.abs(k * n[3])}}{${n[3]}}=${Math.abs(k)}$.`, v: Math.abs(n[0] * p[0] + n[1] * p[1] + n[2] * p[2] + D) / Math.hypot(n[0], n[1], n[2]), l: 2 }; }
    ],
    tasks: [
      { q: 'For which $m$ are the vectors $(2;m;-1)$ and $(3;1;4)$ perpendicular?', a: -2, h: 'The dot product is zero.', s: '$6+m-4=0$.', v: one(m => 6 + m - 4) },
      { q: 'Find the radius of the sphere $x^2+y^2+z^2-4x+6z+4=0$', a: 3, h: 'Complete the squares.', s: '$(x-2)^2+y^2+(z+3)^2=9$.', v: Math.sqrt(4 + 9 - 4), l: 2 },
      { q: 'In a cube with edge 1, take the angle between the diagonal $AC_1$ and the edge $AB$. Find the square of its cosine.', a: 1 / 3, h: '$(1;1;1)$ and $(1;0;0)$', s: '$\\cos\\varphi=\\frac1{\\sqrt3}$, and its square is $\\frac13$.', v: 1 / 3, l: 2 },
      { q: 'Which point lies in the plane $x+2y-z=3$?', opts: ['$(1;2;2)$', '$(0;0;3)$', '$(1;1;1)$', '$(3;1;1)$'], h: 'Substitute.', s: '$1+4-2=3$.', v: 1 + 4 - 2 === 3 && 0 - 3 !== 3 && 1 + 2 - 1 !== 3 && 3 + 2 - 1 !== 3 }
    ] });
})();
