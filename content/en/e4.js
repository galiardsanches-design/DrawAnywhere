(function () {
  const { num, gcd, lcm, fr, rawfr, rd, poly, sg, pr } = M;
  const st = 'e4', g = 7, s = 'Algebra', G = 'Geometry';
  const one = (f, e = 1e-9) => a => Math.abs(f(a)) < e;

  T({ id: 'stepen', st, s, g, t: 'Integer exponents', need: ['minusmul', 'drobmul'], goal: 'Work out all the exponent rules yourself instead of memorizing them.',
    say: R`
$a^4=a\cdot a\cdot a\cdot a$. The exponent tells you how many times the factor is taken. You can see every rule by writing things out in full.

**Multiplying:** $a^3\cdot a^2=(aaa)(aa)=a^5$. Add the exponents.

**Dividing:** $\frac{a^5}{a^2}=\frac{aaaaa}{aa}=a^3$. Subtract the exponents.

**A power of a power:** $(a^2)^3=a^2\cdot a^2\cdot a^2=a^6$. Multiply the exponents.

**Why $a^0=1$.** Continue the row downward. Each step divides by 2:
${fig.table({ h: ['$2^3$', '$2^2$', '$2^1$', '$2^0$', '$2^{-1}$', '$2^{-2}$'], r: [['8', '4', '2', '1', '$\\frac12$', '$\\frac14$']] })}
This is also where the **negative exponent** comes from: $a^{-n}=\frac1{a^n}$. A minus in the exponent doesn’t make the number negative, it flips it: $5^{-2}=\frac1{25}$, $\left(\frac23\right)^{-1}=\frac32$.

**Scientific notation** is for huge and tiny numbers: one nonzero digit before the decimal point, times a power of ten. $149\,600\,000=1.496\cdot 10^8$, $0.00032=3.2\cdot 10^{-4}$. The exponent is the number of places the decimal point moved.`,
    rule: R`$a^m a^n=a^{m+n}$, $\frac{a^m}{a^n}=a^{m-n}$, $(a^m)^n=a^{mn}$, $(ab)^n=a^nb^n$, $a^0=1$, $a^{-n}=\frac1{a^n}$ when $a\ne 0$.`,
    ex: [{ q: '$\\frac{3^7\\cdot 9^2}{27^3}$', s: ['Write everything with the same base: $9=3^2$, $27=3^3$.', '$9^2=3^4$, $27^3=3^9$.', '$\\frac{3^7\\cdot 3^4}{3^9}=3^{7+4-9}=3^2$.'], a: '9' }],
    oops: ['Adding the exponents when you add powers: $2^3+2^4\\ne 2^7$. It’s actually $8+16=24$.', '$3^{-2}=-9$. No, it’s $\\frac19$.'],
    gen: [
      r => { const a = r.p([2, 3, 5]), m = r.i(-3, 6), n = r.i(-3, 6), k = m + n; const K = Math.max(-3, Math.min(4, k)), d = k - K; return { q: d ? R`$\frac{${a}^{${m}}\cdot ${a}^{${n}}}{${a}^{${d}}}$` : R`$${a}^{${m}}\cdot ${a}^{${n}}$`, a: a ** K, h: 'Add exponents when you multiply, subtract them when you divide.', s: `The exponent: $${m}${sg(n)}${d ? sg(-d) : ''}=${K}$. $${a}^{${K}}=${fr(...(K < 0 ? [1, a ** -K] : [a ** K]))}$.`, v: a ** m * a ** n / a ** d }; },
      r => { const m = r.i(2, 5), n = r.i(2, 4), p = r.i(1, 9); return { q: R`Simplify: $(x^{${m}})^{${n}}\cdot x^{${p}}$. Enter the exponent.`, a: m * n + p, h: 'A power of a power: multiply the exponents.', s: R`$x^{${m * n}}\cdot x^{${p}}=x^{${m * n + p}}$.`, v: Math.round(Math.log2((2 ** m) ** n * 2 ** p)) }; },
      r => { const c = r.i(11, 99) / 10, e = r.p([-5, -4, -3, 4, 5, 6]); const v = c * 10 ** e; const t = e < 0 ? v.toFixed(-e + 1).replace(/0+$/, '') : String(Math.round(v)); return { q: `Write $${t}$ in scientific notation. What’s the exponent of ten?`, a: e, h: 'How many places do you need to move the decimal point to leave one digit before it?', s: R`$${t}=${num(c)}\cdot 10^{${e}}$.`, v: Math.floor(Math.log10(v) + 1e-9), l: 2 }; }
    ],
    tasks: [
      { q: '$\\left(\\frac25\\right)^{-2}$', a: 25 / 4, h: 'The minus flips the fraction.', s: '$\\left(\\frac52\\right)^2=\\frac{25}{4}$.', v: (2 / 5) ** -2 },
      { q: '$\\frac{4^5\\cdot 2^3}{8^4}$', a: 2, h: 'Write everything as powers of 2.', s: '$\\frac{2^{10}\\cdot 2^3}{2^{12}}=2^1$.', v: 4 ** 5 * 8 / 8 ** 4, l: 2 },
      { q: 'Light travels $3\\cdot 10^5$ km per second. The Sun is $1.5\\cdot 10^8$ km away. How many seconds does the light take to reach us?', a: 500, u: 's', h: 'Divide the numbers and the powers separately.', s: '$\\frac{1.5}{3}\\cdot 10^3=0.5\\cdot 1000=500$.', v: 1.5e8 / 3e5, l: 2 },
      { q: 'A sheet of paper 0.1 mm thick is folded in half 10 times. How thick is it in millimeters?', a: 102.4, u: 'mm', h: 'The thickness doubles each time.', s: '$0.1\\cdot 2^{10}=0.1\\cdot 1024=102.4$.', v: .1 * 1024, l: 2 },
      { q: 'Which is larger: $2^{30}$ or $3^{20}$?', opts: ['$3^{20}$', '$2^{30}$', 'they’re equal'], h: 'Write both with the exponent 10.', s: '$2^{30}=8^{10}$, $3^{20}=9^{10}$, and $9>8$.', v: 3 ** 20 > 2 ** 30, l: 3 }
    ] });

  T({ id: 'mnogochlen', st, s, g, t: 'Monomials and polynomials', need: ['stepen', 'bukvy'], goal: 'Add and multiply expressions with letters without losing anything.',
    say: R`
A **monomial** is a product of numbers and letters: $5x^2y$. A **polynomial** is a sum of monomials: $3x^2-5x+2$.

**You can only add** terms with identical letter parts. $3x^2$ and $5x$ are different things: the first is an area, the second is a length. $3x^2+4x^2=7x^2$, and the exponent doesn’t change.

**You can multiply** any terms. Numbers with numbers, letters with letters: $3x^2\cdot(-4x^3)=-12x^5$.

**A polynomial times a polynomial.** Multiply every term in the first parentheses by every term in the second. You can see why from the area of a rectangle with sides $x+3$ and $x+5$:
${fig.area({ cols: [[4, 'x'], [2, '5']], rows: [[4, 'x'], [1.6, '3']], in: [['x²', '5x'], ['3x', '15']], cap: '(x + 5)(x + 3) = x² + 8x + 15' })}
There are four pieces, and you can’t lose any of them. A quick check: the number of products equals the number of terms in the first parentheses times the number of terms in the second.

**Check by substituting.** Take $x=2$: $(2+5)(2+3)=35$ and $4+16+15=35$. They match. The number 1 isn’t as good for checking: every power of 1 is 1, so you won’t notice a mistake in an exponent.`,
    rule: R`$(a+b)(c+d)=ac+ad+bc+bd$`,
    ex: [{ q: '$(2x-3)(x+4)-x(x-1)$', s: ['First product: $2x^2+8x-3x-12=2x^2+5x-12$.', 'The second, with a minus: $-x^2+x$.', 'Like terms: $x^2+6x-12$.', 'Check with $x=1$: $(-1)\\cdot 5-0=-5$ and $1+6-12=-5$.'], a: '$x^2+6x-12$' }],
    oops: ['$x^2+x^2=x^4$. No, it’s $2x^2$: two identical areas.', 'Multiplying only the first terms and the last terms: $(x+3)(x+5)\\ne x^2+15$.'],
    gen: [
      r => { const a = r.nz(-9, 9), b = r.nz(-9, 9); return { q: `Expand: $(x${sg(a)})(x${sg(b)})$`, a: { e: `x^2+(${a + b})*x+(${a * b})`, f: 'sum' }, at: `$${poly([1, a + b, a * b])}$`, h: 'Four products, then like terms.', s: `$x^2${poly([b, 0]).replace(/^(?!-)/, '+')}${poly([a, 0]).replace(/^(?!-)/, '+')}${sg(a * b)}=${poly([1, a + b, a * b])}$.`, v: V.same(`(x+(${a}))*(x+(${b}))`) }; },
      r => { const p = r.i(2, 5), a = r.nz(-7, 7), q = r.i(1, 4), b = r.nz(-7, 7); return { q: `Expand: $(${poly([p, a])})(${poly([q, b])})$`, a: { e: `${p * q}*x^2+(${p * b + a * q})*x+(${a * b})`, f: 'sum' }, at: `$${poly([p * q, p * b + a * q, a * b])}$`, h: 'Keep an eye on the sign of every term.', s: `The square: $${p * q}x^2$. With x: $${p * b}x${sg(a * q)}x$. The number: $${a * b}$.`, v: V.same(`(${p}*x+(${a}))*(${q}*x+(${b}))`), l: 2 }; },
      r => { const a = r.nz(-6, 6), m = r.i(1, 4), b = r.nz(-6, 6), n = r.i(1, 4); return { q: R`$${a}x^{${m}}\cdot(${b}x^{${n}})$`.replace(/\^\{1\}/g, ''), a: { e: `(${a * b})*x^${m + n}` }, at: `$${a * b === 1 ? '' : a * b === -1 ? '-' : a * b}x^{${m + n}}$`, h: 'Multiply the numbers, add the exponents.', s: `$${pr(a)}\\cdot ${pr(b)}=${a * b}$, $x^{${m}+${n}}=x^{${m + n}}$.`, v: V.same(`(${a})*x^${m}*(${b})*x^${n}`) }; }
    ],
    tasks: [
      { q: 'Simplify: $(3x^2-2x+1)-(x^2-5x+4)$', a: { e: '2*x^2+3*x-3', f: 'sum' }, h: 'Change all three signs in the second parentheses.', s: '$3x^2-2x+1-x^2+5x-4=2x^2+3x-3$.', v: V.same('(3*x^2-2*x+1)-(x^2-5*x+4)') },
      { q: 'Solve: $(x+2)(x-3)=x^2-8$', a: 2, h: 'Expand the parentheses, and the squares will cancel.', s: '$x^2-x-6=x^2-8$, $-x=-2$, $x=2$.', v: one(x => (x + 2) * (x - 3) - x * x + 8), l: 2 },
      { q: 'A plot measuring $x$ by $x+10$ meters was extended by 5 m on every side, so both lengths grew by 10. How much did the area grow?', a: { e: '20*x+200', f: 'sum' }, h: '$(x+10)(x+20)-x(x+10)$', s: '$(x+10)(x+20)=x^2+30x+200$, and $x(x+10)=x^2+10x$. The difference is $20x+200$.', v: V.same('(x+10)*(x+20)-x*(x+10)'), l: 3 },
      { q: 'Simplify: $(x-1)(x^2+x+1)$', a: { e: 'x^3-1', f: 'sum' }, h: 'Six products, and almost all of them cancel.', s: '$x^3+x^2+x-x^2-x-1=x^3-1$.', v: V.same('(x-1)*(x*x+x+1)'), l: 2 },
      { q: 'If $n$ is an integer, what kind of number is $(n+1)^2-n^2$ always?', opts: ['odd', 'even', 'divisible by 3', 'it can be anything'], h: 'Expand the parentheses.', s: '$(n+1)(n+1)-n^2=2n+1$, and that’s always odd.', v: [1, 2, 3, 10, -4].every(n => Math.abs((n + 1) ** 2 - n * n) % 2 === 1), l: 3 }
    ] });

  T({ id: 'fsu', st, s, g, t: 'Special products', need: ['mnogochlen'], goal: 'See the formulas in a picture and recognize them in both directions.',
    say: R`
These formulas are here to save you time. You get them by expanding parentheses in the usual way.

**The square of a sum.** A square with side $a+b$ splits into four pieces:
${fig.area({ cols: [[4, 'a'], [2, 'b']], rows: [[4, 'a'], [2, 'b']], in: [['a²', 'ab'], ['ab', 'b²']], cap: '(a + b)² = a² + 2ab + b²' })}
That’s where $2ab$ comes from: two identical rectangles. Forgetting them is like cutting two pieces out of the square.

**The square of a difference:** $(a-b)^2=a^2-2ab+b^2$. The last sign is always a plus, because $(-b)^2=b^2$.

**The difference of squares:** $(a-b)(a+b)=a^2+ab-ab-b^2=a^2-b^2$. The middle terms cancel.

**Cubes** (expand them and check for yourself):
$$a^3-b^3=(a-b)(a^2+ab+b^2)$$
$$a^3+b^3=(a+b)(a^2-ab+b^2)$$
$$(a+b)^3=a^3+3a^2b+3ab^2+b^3$$

**Mental math:** $99^2=(100-1)^2=10000-200+1=9801$. $47\cdot 53=(50-3)(50+3)=2500-9=2491$.

**Recognize them in reverse.** Take $x^2-10x+25$: the outer terms are the squares of $x$ and 5, and the middle one is $2\cdot x\cdot 5$. So it’s $(x-5)^2$.`,
    rule: R`Where there are two signs, use either all the top ones or all the bottom ones. $(a\pm b)^2=a^2\pm 2ab+b^2$, $\quad a^2-b^2=(a-b)(a+b)$, $\quad a^3\pm b^3=(a\pm b)(a^2\mp ab+b^2)$`,
    ex: [{ q: '$(3x-4)^2-(3x+4)(3x-4)$', s: ['Square of a difference: $9x^2-24x+16$.', 'Difference of squares: $9x^2-16$, with a minus in front.', '$9x^2-24x+16-9x^2+16=-24x+32$.'], a: '$32-24x$' }],
    oops: ['$(a+b)^2=a^2+b^2$. Test it with numbers: $(2+3)^2=25$, but $4+9=13$.', 'Forgetting to square the 3 in $(3x)^2$. The correct result is $9x^2$.'],
    gen: [
      r => { const k = r.i(1, 5), b = r.nz(-9, 9); return { q: `Expand: $(${poly([k, b])})^2$`, a: { e: `${k * k}*x^2+(${2 * k * b})*x+${b * b}`, f: 'sum' }, at: `$${poly([k * k, 2 * k * b, b * b])}$`, h: 'The square of the first, twice the product, the square of the second.', s: R`$(${k === 1 ? '' : k}x)^2${b < 0 ? '-' : '+'}2\cdot ${k === 1 ? '' : k}x\cdot ${Math.abs(b)}+${Math.abs(b)}^2=${poly([k * k, 2 * k * b, b * b])}$.`, v: V.same(`(${k}*x+(${b}))*(${k}*x+(${b}))`) }; },
      r => { const k = r.i(1, 6), b = r.i(1, 10); return { q: `Expand: $(${poly([k, -b])})(${poly([k, b])})$`, a: { e: `${k * k}*x^2-${b * b}`, f: 'sum' }, at: `$${poly([k * k, 0, -b * b])}$`, h: 'It’s a difference of squares.', s: `$(${k === 1 ? '' : k}x)^2-${b}^2=${poly([k * k, 0, -b * b])}$.`, v: V.same(`(${k}*x-${b})*(${k}*x+${b})`) }; },
      r => { const c = r.p([30, 40, 50, 60, 70, 80, 100]), d = r.i(1, 4); return { q: R`Calculate without a calculator: $${c - d}\cdot ${c + d}$`, a: c * c - d * d, h: `It’s $(${c}-${d})(${c}+${d})$.`, s: `$${c}^2-${d}^2=${c * c}-${d * d}=${c * c - d * d}$.`, v: (c - d) * (c + d), l: 2 }; },
      r => { const b = r.nz(-9, 9); return { q: `Write as a square: $${poly([1, 2 * b, b * b])}$`, a: { e: `(x+(${b}))^2`, f: 'prod' }, at: `$(x${sg(b)})^2$`, h: `What number squared gives ${b * b}? Check that twice its product with $x$ gives the middle term.`, s: `The outer terms: $x^2$ and $${Math.abs(b)}^2$, the middle one: $2\\cdot x\\cdot ${pr(b)}$. The answer is $(x${sg(b)})^2$.`, v: V.same(`x^2+(${2 * b})*x+${b * b}`), l: 2 }; }
    ],
    tasks: [
      { q: 'Calculate: $101^2$', a: 10201, h: '$(100+1)^2$', s: '$10000+200+1$.', v: 101 * 101 },
      { q: 'Calculate: $76^2-24^2$', a: 5200, h: 'It’s a difference of squares.', s: '$(76-24)(76+24)=52\\cdot 100$.', v: 76 * 76 - 24 * 24, l: 2 },
      { q: 'You know that $a+b=7$ and $ab=10$. Find $a^2+b^2$.', a: 29, h: '$(a+b)^2=a^2+2ab+b^2$', s: '$49-20=29$.', v: 5 * 5 + 2 * 2, l: 3 },
      { q: 'What number should replace $c$ to make $x^2+14x+c$ a perfect square?', a: 49, h: 'Half of 14, squared.', s: '$(x+7)^2=x^2+14x+49$.', v: (14 / 2) ** 2, l: 2 },
      { q: 'What’s the smallest value of $x^2-6x+13$?', a: 4, h: 'Complete the square: $x^2-6x+9+4$.', s: '$(x-3)^2+4$. A square is at least 0, so the smallest value is 4, when $x=3$.', v: Math.min(...[...Array(61)].map((_, i) => { const x = i / 10; return x * x - 6 * x + 13; })), eps: 1e-6, l: 3 }
    ] });

  T({ id: 'mnozhiteli', st, s, g, t: 'Factoring', need: ['fsu', 'delimost'], goal: 'Turn a sum into a product: it’s the key move in algebra.',
    say: R`
Why factor? A product equals zero only when **at least one of its factors is zero**. So you can solve $(x-3)(x+5)=0$ at a glance: $3$ and $-5$. But looking at $x^2+2x-15=0$, you can’t see the answer. You also need factoring to simplify fractions.

Try these methods in order.

**1. Common factor.** $6x^3-9x^2=3x^2(2x-3)$. Take the GCD of the numbers and the lowest power of the letter.

**2. Formulas.** Two terms and a minus: check for a difference of squares. Three terms: it may be the square of a sum. $4x^2-25=(2x-5)(2x+5)$.

**3. Grouping.** Split four terms into pairs:
$$x^3+2x^2-9x-18=x^2(x+2)-9(x+2)=(x+2)(x^2-9)$$
and then use a formula: $(x+2)(x-3)(x+3)$.

**4. Finding two numbers for $x^2+px+q$.** They must multiply to $q$ and add up to $p$. For $x^2+2x-15$ the product is $-15$ and the sum is $2$, so they’re $5$ and $-3$. That gives $(x+5)(x-3)$.

**Factor completely.** $x^4-16=(x^2-4)(x^2+4)=(x-2)(x+2)(x^2+4)$. But $x^2+4$ can’t be factored any further: a sum of squares has no formula like the one for a difference.`,
    rule: R`Take out the common factor → look for a formula → group → find two numbers. $AB=0\Leftrightarrow A=0$ or $B=0$.`,
    ex: [{ q: 'Solve: $x^3-4x=0$', s: ['Common factor: $x(x^2-4)=0$.', 'Formula: $x(x-2)(x+2)=0$.', 'Set each factor equal to zero in turn.'], a: '$0;\\ 2;\\ -2$' }],
    oops: ['Dividing both sides by $x$ and losing the solution $x=0$. You can’t divide by a letter, because it might be zero.', 'Stopping halfway: $3x^2-12=3(x^2-4)$ can be factored further.'],
    gen: [
      r => { const k = r.i(2, 9), a = r.i(2, 5); let b; do b = r.nz(-7, 7); while (gcd(a, b) > 1); return { q: `Factor: $${poly([k * a, k * b, 0])}$`, a: { e: `${k}*x*(${a}*x+(${b}))`, f: 'prod', n: 2 }, at: `$${k}x(${poly([a, b])})$`, h: 'The numbers have a common factor, and so do the letters.', s: `The common factor is $${k}x$: $${k}x(${poly([a, b])})$.`, v: V.same(`${k * a}*x^2+(${k * b})*x`) }; },
      r => { const a = r.nz(-9, 9); let b; do b = r.nz(-9, 9); while (a + b === 0); return { q: `Factor: $${poly([1, a + b, a * b])}$`, a: { e: `(x+(${a}))*(x+(${b}))`, f: 'prod' }, at: a === b ? `$(x${sg(a)})^2$` : `$(x${sg(a)})(x${sg(b)})$`, h: `Find two numbers with a product of $${a * b}$ and a sum of $${a + b}$.`, s: `They’re $${a}$ and $${b}$. The answer is $(x${sg(a)})(x${sg(b)})$.`, v: V.same(`x^2+(${a + b})*x+(${a * b})`), l: 2 }; },
      r => { const k = r.i(1, 5), b = r.i(1, 9), m = r.i(1, 3); const d = gcd(k, b); return { q: `Factor: $${poly([m * (k / d) ** 2, 0, -m * (b / d) ** 2])}$`, a: { e: `${m}*(${k / d}*x-${b / d})*(${k / d}*x+${b / d})`, f: 'prod', n: 2 }, at: `$${m > 1 ? m : ''}(${poly([k / d, -b / d])})(${poly([k / d, b / d])})$`, h: m > 1 ? 'Take out the common number first.' : 'It’s a difference of squares.', s: `$${m > 1 ? m : ''}(${poly([k / d, -b / d])})(${poly([k / d, b / d])})$.`, v: V.same(`${m * (k / d) ** 2}*x^2-${m * (b / d) ** 2}`), l: 2 }; }
    ],
    tasks: [
      { q: 'Solve: $(x-4)(2x+3)=0$', a: [4, -1.5], h: 'One of the factors is zero.', s: '$x=4$ or $x=-1.5$.', v: V.root(x => (x - 4) * (2 * x + 3)) },
      { q: 'Solve: $5x^2=15x$', a: [0, 3], h: 'Don’t divide by $x$. Move everything to the left.', s: '$5x(x-3)=0$: 0 and 3.', v: V.root(x => 5 * x * x - 15 * x), l: 2 },
      { q: 'Factor: $x^3-3x^2+4x-12$', a: { e: '(x-3)*(x^2+4)', f: 'prod', n: 2 }, h: 'Group the first two terms and the last two.', s: '$x^2(x-3)+4(x-3)=(x-3)(x^2+4)$.', v: V.same('x^3-3*x^2+4*x-12'), l: 2 },
      { q: 'Solve: $x^3+2x^2-9x-18=0$', a: [-3, -2, 3], h: 'Grouping, then the difference of squares.', s: '$(x+2)(x-3)(x+3)=0$.', v: V.root(x => x ** 3 + 2 * x * x - 9 * x - 18), l: 3 },
      { q: 'Calculate: $\\frac{37^2-13^2}{24}$', a: 50, h: '$37-13$ is already 24.', s: '$\\frac{24\\cdot 50}{24}=50$.', v: (37 * 37 - 13 * 13) / 24, l: 2 }
    ] });

  T({ id: 'lin', st, s, g, t: 'Functions. Linear functions', need: ['koord', 'uravn'], goal: 'Look at a formula and see where the line will go.',
    say: R`
A **function** is a rule: you put in a number $x$ and get out exactly one number $y$. It’s like a gas pump: the number of liters sets the price. Writing $f(3)=7$ means “for $x=3$ we got 7.”

A **linear function** is $y=kx+b$. A real-life example: a taxi charges 500 to get in and 120 per kilometer, so $y=120x+500$.

- $b$ is the **start**, the value when $x=0$. On the graph, it’s where the line crosses the $y$-axis.
- $k$ is the **step**: how much $y$ changes when $x$ goes up by 1. It’s the slope of the line.
${fig.plot({ f: [x => 2 * x - 1, x => -0.5 * x + 3], x: [-4, 5], y: [-4, 6], p: [[0, -1, '−1', [8, 14]], [0, 3, '3', [-10, -6]]], lab: [[2.5, 5.6, 'y = 2x − 1', 'b1'], [1.9, 1.1, 'y = −½x + 3', 'b2']] })}
$k>0$: the line goes up. $k<0$: it goes down. $k=0$: it’s horizontal. The larger $|k|$ is, the steeper the line.

**To draw** a line, two points are enough. **To find the formula** from two points, use $k=\frac{y_2-y_1}{x_2-x_1}$. (The small digits tell you which point it is, and the whole fraction is the rise divided by the step to the right.) Then substitute one of the points and find $b$.

**Parallel** lines have the same $k$. Two lines **intersect** where their $y$ is the same, so set the formulas equal.`,
    rule: R`$y=kx+b$: $k=\frac{y_2-y_1}{x_2-x_1}$ is the slope, $b$ is the height at $x=0$. Parallel if $k_1=k_2$, $b_1\ne b_2$. Perpendicular if $k_1k_2=-1$.`,
    ex: [{ q: 'A line passes through $(1;5)$ and $(4;-1)$. Find its formula.', s: ['Slope: $k=\\frac{-1-5}{4-1}=\\frac{-6}{3}=-2$.', 'Substitute $(1;5)$: $5=-2\\cdot 1+b$, $b=7$.', 'Check with the second point: $-2\\cdot 4+7=-1$.'], a: '$y=-2x+7$' }],
    oops: ['Thinking that the slope of $y=5-3x$ is 5. The slope is the number in front of $x$: $-3$.', 'Mixing up $(0;b)$ with the point where the line crosses the $x$-axis. On the $x$-axis you need $y=0$.'],
    gen: [
      r => { const k = r.nz(-6, 6), b = r.nz(-9, 9), x = r.nz(-6, 6); return { q: `$f(x)=${poly([k, b])}$. Find $f(${x})$.`, a: k * x + b, h: `Put $${x}$ in place of $x$.`, s: R`$${k}\cdot ${pr(x)}${sg(b)}=${k * x + b}$.`, v: [...Array(Math.abs(x))].reduce(q => q + k * Math.sign(x), b) }; },
      r => { const k = r.nz(-5, 5), b = r.i(-8, 8), x1 = r.i(-4, 2), x2 = x1 + r.i(1, 5); return { q: `A line passes through $(${x1};${k * x1 + b})$ and $(${x2};${k * x2 + b})$. Find $k$.`, a: k, h: 'Divide the rise by the step to the right.', s: R`$k=\frac{${k * x2 + b}-${pr(k * x1 + b)}}{${x2}-${pr(x1)}}=\frac{${k * (x2 - x1)}}{${x2 - x1}}=${k}$.`, v: (k * x2 + b - k * x1 - b) / (x2 - x1) }; },
      r => { const x = r.i(-5, 5), a = r.nz(-4, 4); let c; do c = r.nz(-4, 4); while (c === a); const b = r.i(-6, 6), d = (a - c) * x + b; return { q: `At what point do $y=${poly([a, b])}$ and $y=${poly([c, d])}$ intersect?`, a: { p: [x, a * x + b] }, h: 'Set the right sides equal and find $x$, then $y$.', s: `$${poly([a - c, 0])}=${d - b}$, $x=${x}$, $y=${a * x + b}$.`, v: q => Math.abs(a * q.p[0] + b - q.p[1]) < 1e-9 && Math.abs(c * q.p[0] + d - q.p[1]) < 1e-9, l: 2 }; }
    ],
    tasks: [
      { q: 'Where does the line $y=3x-12$ cross the $x$-axis? Enter $x$.', a: 4, h: 'On the $x$-axis the height is $y=0$.', s: '$3x=12$.', v: one(x => 3 * x - 12) },
      { q: 'A tank holds 48 L, and 8 L are used every hour. Which formula shows how much is left after $t$ hours?', opts: ['$y=48-8t$', '$y=8t-48$', '$y=48+8t$', '$y=40t$'], h: 'Start with 48, then take away 8 every hour.', s: '$b=48$, $k=-8$.', v: 48 - 8 * 6 === 0 },
      { q: `What’s the formula of this line?${fig.plot({ f: [x => 1.5 * x - 2], x: [-2, 5], y: [-4, 5], p: [[0, -2, ''], [2, 1, ''], [4, 4, '']] })}`, opts: ['$y=1.5x-2$', '$y=-2x+1.5$', '$y=2x-1.5$', '$y=-1.5x-2$'], h: 'Where does it cross the $y$-axis? How far does it rise over 2 steps to the right?', s: 'It crosses the axis at $-2$. Over 2 steps to the right it rises by 3: $k=1.5$.', v: 1.5 * 2 - 2 === 1 && 1.5 * 4 - 2 === 4, l: 2 },
      { q: 'A line is parallel to $y=4x+1$ and passes through $(2;3)$. Find $b$.', a: -5, h: 'The slope is the same, $k=4$.', s: '$3=8+b$, $b=-5$.', v: 3 - 4 * 2, l: 2 },
      { q: 'Plan A: 2,000 ₸ plus 10 ₸ per minute. Plan B: 500 ₸ plus 25 ₸ per minute. For how many minutes do they cost the same?', a: 100, u: 'min', h: '$2000+10x=500+25x$', s: '$1500=15x$, $x=100$. Over 100 minutes, plan A is cheaper.', v: (2000 - 500) / (25 - 10), l: 2 }
    ] });

  T({ id: 'sistemy', st, s, g, t: 'Systems of linear equations', need: ['lin', 'neravn'], goal: 'Find two unknowns at once, in three ways.',
    say: R`
One equation, $x+y=10$, has infinitely many solutions. A second one, $x-y=2$, leaves just one pair: $(6;4)$. A system asks for **both** to be true at the same time.

**On a graph**, each equation is a line, and the solution is the point where they meet.
${fig.plot({ f: [x => 10 - x, x => x - 2], x: [0, 11], y: [-2, 10], p: [[6, 4, '(6; 4)', [10, 4]]] })}
**Substitution.** This works well when one letter is already on its own. For $y=2x-1$, $3x+y=14$: write $2x-1$ in place of $y$ and get $3x+2x-1=14$, $x=3$, $y=5$.

**Elimination.** Add the equations so that one letter disappears. That’s allowed, because you’re adding equal amounts to both sides.
$$\begin{cases}2x+3y=16\\5x-3y=5\end{cases}\Rightarrow 7x=21,\ x=3,\ y=\tfrac{10}{3}$$
If the coefficients don’t match, multiply an equation by a suitable number. For $3x+2y=12$ and $5x+y=13$, multiply the second by 2 and subtract.

**How many solutions.** The lines cross: one. They’re parallel: none. They’re the same line: infinitely many.`,
    rule: 'Solve for one letter and substitute, or match the coefficients and add. Once you have one letter, substitute it to find the other. Check in both equations.',
    ex: [{ q: R`$\begin{cases}3x+2y=12\\5x+y=13\end{cases}$`, s: ['Multiply the second by 2: $10x+2y=26$.', 'Subtract the first: $7x=14$, $x=2$.', 'Substitute into the second: $10+y=13$, $y=3$.', 'Check in the first: $3\\cdot 2+2\\cdot 3=12$.'], a: '$(2;3)$' }],
    oops: ['Multiplying only the left side by the number.', 'Finding $x$ and forgetting to find $y$.', 'Not changing the sign of every term when subtracting equations.'],
    gen: [
      r => { const x = r.i(-6, 8), y = r.i(-6, 8), a = r.i(1, 5), b = r.nz(-4, 5), c = r.i(1, 5); return { q: R`$\begin{cases}y=${poly([a, b])}\\ ${c === 1 ? '' : c}x+y=${(c + a) * x + b}\end{cases}$ Enter $x;y$.`, a: { p: [x, a * x + b] }, h: 'Substitute the right side of the first equation for $y$ in the second.', s: `$${poly([c, 0])}+${poly([a, b])}=${(c + a) * x + b}$, $${c + a}x=${(c + a) * x}$, $x=${x}$, $y=${a * x + b}$.`, v: q => Math.abs(q.p[1] - a * q.p[0] - b) < 1e-9 && Math.abs(c * q.p[0] + q.p[1] - (c + a) * x - b) < 1e-9 }; },
      r => { const x = r.nz(-6, 7), y = r.nz(-6, 7), a = r.i(1, 5), b = r.i(1, 5), c = r.i(1, 6); const T1 = (p, q) => `${p === 1 ? '' : p}x${q < 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}y`; return { q: R`$\begin{cases}${T1(a, b)}=${a * x + b * y}\\ ${T1(c, -b)}=${c * x - b * y}\end{cases}$ Enter $x;y$.`, a: { p: [x, y] }, h: 'Add the equations, and $y$ will disappear.', s: `$${a + c}x=${(a + c) * x}$, $x=${x}$. Substitute into the first: $${b === 1 ? '' : b}y=${b * y}$, $y=${y}$.`, v: q => Math.abs(a * q.p[0] + b * q.p[1] - a * x - b * y) < 1e-9 && Math.abs(c * q.p[0] - b * q.p[1] - c * x + b * y) < 1e-9 }; },
      r => { const x = r.nz(-5, 6), y = r.nz(-5, 6), a = r.i(2, 5), b = r.i(2, 5), c = r.i(2, 5); let d; do d = r.i(1, 5); while (a * d === b * c); return { q: R`$\begin{cases}${a}x+${b}y=${a * x + b * y}\\ ${c}x+${d === 1 ? '' : d}y=${c * x + d * y}\end{cases}$ Enter $x;y$.`, a: { p: [x, y] }, h: `Match the coefficients of $y$: multiply the first by ${lcm(b, d) / b} and the second by ${lcm(b, d) / d}.`, s: `Multiply the equations as in the hint and subtract the second from the first: $${a * lcm(b, d) / b - c * lcm(b, d) / d}x=${(a * lcm(b, d) / b - c * lcm(b, d) / d) * x}$, $x=${x}$. Substitute into either equation: $y=${y}$.`, v: q => Math.abs(a * q.p[0] + b * q.p[1] - a * x - b * y) < 1e-9 && Math.abs(c * q.p[0] + d * q.p[1] - c * x - d * y) < 1e-9, l: 2 }; }
    ],
    tasks: [
      { q: R`How many solutions does the system $\begin{cases}2x-y=3\\4x-2y=10\end{cases}$ have?`, opts: ['none', 'one', 'infinitely many'], h: 'Divide the second by 2 and compare it with the first.', s: 'The second is $2x-y=5$. The same thing can’t be both 3 and 5: the lines are parallel.', v: 2 * -2 - 4 * -1 === 0 && 3 * 2 !== 10, l: 2 },
      { q: '3 pens and 2 notebooks cost 850 ₸, and 1 pen and 2 notebooks cost 550 ₸. How much is a notebook?', a: 200, u: '₸', h: 'Subtract the second purchase from the first.', s: 'Two pens are 300, so one is 150. Two notebooks are 400, so one is 200.', v: (550 - (850 - 550) / 2) / 2 },
      { q: R`$\begin{cases}\frac x2+\frac y3=4\\x-y=3\end{cases}$ Enter $x;y$.`, a: { p: [6, 3] }, h: 'Multiply the first by 6.', s: '$3x+2y=24$, $x=y+3$: $3y+9+2y=24$, $y=3$, $x=6$.', v: q => Math.abs(q.p[0] / 2 + q.p[1] / 3 - 4) < 1e-9 && q.p[0] - q.p[1] === 3, l: 2 },
      { q: 'The line $y=kx+b$ passes through $(2;1)$ and $(-1;7)$. Enter $k;b$.', a: { p: [-2, 5] }, h: '$1=2k+b$, $7=-k+b$', s: 'Subtract: $-6=3k$, $k=-2$, $b=5$.', v: q => 2 * q.p[0] + q.p[1] === 1 && -q.p[0] + q.p[1] === 7, l: 2 }
    ] });

  T({ id: 'zadsist', st, s, g, t: 'Motion, work and mixture problems', need: ['sistemy', 'zaduravn'], goal: 'Solve three classic types of problem with confidence.',
    say: R`
**Motion on a river.** Going downstream, the river’s speed is added to the boat’s. Going upstream, it’s subtracted: $v+u$ and $v-u$. Here $v$ is the boat’s speed in still water (its **own** speed), and $u$ is the speed of the current. So the boat’s own speed is the **average** of the two, and the current is **half the difference**.

**Work.** The rate of work is the fraction of the job done per unit of time. If Asan does the whole job in 6 hours, he does $\frac16$ of it in an hour. Berik takes 3 hours, so in an hour it’s $\frac13$. Together that’s $\frac16+\frac13=\frac12$, so the whole job takes 2 hours.
${fig.bars({ rows: [[1, 6, 'Asan'], [2, 6, 'Berik'], [3, 6, 'both']] })}
You can’t add the **times** (6+3): two people are faster together, not slower.

**Mixtures.** Keep track of the pure substance, not the percentages. Make a table:
${fig.table({ h: ['', 'mass', 'share', 'pure'], r: [['first', '$x$', '10%', '$0.1x$'], ['second', '$y$', '40%', '$0.4y$'], ['mix', '$x+y$', '20%', '$0.2(x+y)$']] })}
That gives two equations: the masses add up, and so does the pure substance.

**A two-digit number** with digits $a$ and $b$ is $10a+b$, not $ab$.`,
    rule: R`Downstream $v+u$, upstream $v-u$. Rate of work $=\frac1{\text{time}}$, and rates add up. In a mixture, the masses of the pure substance add up.`,
    ex: [{ q: 'A motorboat covered 60 km downstream in 3 h and came back in 5 h. Find the speed of the boat and of the current.', s: ['Downstream: $60\\div 3=20$ km/h. Upstream: $60\\div 5=12$ km/h.', '$v+u=20$, $v-u=12$.', 'Add them: $2v=32$, $v=16$. Then $u=4$.'], a: 'boat 16 km/h, current 4 km/h' }, { q: 'One pipe fills a tank in 4 h, and another empties it in 6 h. How long will it take to fill with both open?', s: ['In an hour: $\\frac14-\\frac16=\\frac1{12}$ of the tank.', 'The whole tank: 12 hours.'], a: '12 hours' }],
    oops: ['Adding the times instead of the rates in work problems.', 'Averaging the percentages without looking at the masses.'],
    gen: [
      r => { const v = r.i(9, 25), u = r.i(1, 6); return { q: `A boat goes ${v + u} km/h downstream and ${v - u} km/h upstream. Find the speed of the current.`, a: u, u: 'km/h', h: 'The difference between them is twice the speed of the current.', s: `$(${v + u}-${v - u})\\div 2=${u}$.`, v: v + u - ((v + u) + (v - u)) / 2 }; },
      r => { const [a, b, t] = r.p([[3, 6, 2], [6, 12, 4], [4, 12, 3], [10, 15, 6], [12, 24, 8], [5, 20, 4], [9, 18, 6], [8, 24, 6], [20, 30, 12], [15, 30, 10], [7, 42, 6]]); const w = r.p(['painter can paint a room', 'worker can finish an order', 'pump can fill a pool', 'tractor can plow a field']); return { q: `The first ${w} in ${a} h, the second in ${b} h. How many hours will it take them together?`, a: t, u: 'h', h: 'What fraction of the job does each one do in an hour?', s: R`$\frac1{${a}}+\frac1{${b}}=\frac1{${t}}$, so it takes ${t} h.`, v: a * b / (a + b), l: 2 }; },
      r => { const p = r.i(1, 3) * 10, q = p + r.i(2, 5) * 10, n = r.i(1, 4), m = r.i(1, 4), k = r.i(1, 5) * 100; const c = (n * p + m * q) / (n + m); return { q: `You mix ${n * k} g of a ${p}% solution with ${m * k} g of a ${q}% solution. What’s the concentration, in percent?`, a: c, u: '%', h: 'Work out the grams of pure substance.', s: `Pure substance: $${n * k * p / 100}+${m * k * q / 100}=${(n * k * p + m * k * q) / 100}$ g in ${(n + m) * k} g of the mix: $${M.nice(c)}$%.`, v: (n * k * p + m * k * q) / ((n + m) * k), l: 2 }; }
    ],
    tasks: [
      { q: 'The digits of a two-digit number add up to 11. If you swap them, the number gets smaller by 27. Find the number.', a: 74, h: '$10a+b-(10b+a)=9(a-b)$', s: '$a-b=3$, $a+b=11$: $a=7$, $b=4$.', v: [...Array(90)].map((_, i) => i + 10).filter(n => { const a = n / 10 | 0, b = n % 10; return a + b === 11 && n - (10 * b + a) === 27; })[0], l: 2 },
      { q: 'Two trains left cities 650 km apart, heading toward each other, and met after 5 h. One is 10 km/h faster. What’s the speed of the faster one?', a: 70, u: 'km/h', h: 'Their closing speed is $650\\div 5$.', s: '$x+y=130$, $x-y=10$: $x=70$.', v: (650 / 5 + 10) / 2, l: 2 },
      { q: 'How many grams of a 10% solution do you need to mix with a 40% one to get 600 g of a 20% solution?', a: 400, u: 'g', h: '$x+y=600$, $0.1x+0.4y=120$', s: 'Multiply the second by 10: $x+4y=1200$. Subtract: $3y=600$, $y=200$, $x=400$.', v: x => Math.abs(.1 * x + .4 * (600 - x) - 120) < 1e-9, l: 3 },
      { q: 'Two crews together build a house in 12 days. The first crew alone would take 20. How many days would the second crew need alone?', a: 30, u: 'days', h: '$\\frac1{12}-\\frac1{20}$', s: '$\\frac5{60}-\\frac3{60}=\\frac1{30}$.', v: 1 / (1 / 12 - 1 / 20), l: 3 }
    ] });

  T({ id: 'funkcii7', st, s, g, t: 'Graphs of x², x³, k/x and |x|', need: ['lin', 'modul', 'fsu'], goal: 'Recognize the main curves at a glance.',
    say: R`
**The parabola $y=x^2$.** A number and its opposite have the same square: $3^2=(-3)^2$. So the graph is symmetric, like a bowl.
${fig.plot({ f: [x => x * x, x => Math.abs(x)], x: [-4, 4], y: [-1, 8], lab: [[1.4, 7, 'x²', 'b1'], [3, 2.3, '|x|', 'b2']] })}
**Absolute value $y=|x|$** is symmetric too, but it’s made of two straight rays: $y=x$ on the right and $y=-x$ on the left. You get a V with its vertex at zero.

**Shifts.** $y=(x-3)^2$ is the same parabola, but shifted 3 to the **right**. Why right, if there’s a minus? The vertex is where the expression in parentheses is zero, and that’s at $x=3$. $y=x^2+2$ is raised by 2. The same goes for absolute value: $y=|x+1|-4$ has its vertex at $(-1;-4)$.

**The cubic $y=x^3$:** cubing keeps the sign, so the graph is low on the left and high on the right.

**The hyperbola $y=\frac kx$** shows an inverse proportion. When $k>0$ and $x$ is positive, the larger $x$ is, the smaller $y$ is, but it never reaches zero. When $k<0$, the branches are at the top left and bottom right. There’s no value at $x=0$, so the graph is split into two branches.
${fig.plot({ f: [x => 4 / x, x => x ** 3 / 4], x: [-5, 5], y: [-5, 5], lab: [[2.2, 2.8, '4/x', 'b1'], [-3.9, -3.6, 'x³/4', 'b2']] })}
**Solving equations with a graph:** $x^2=x+2$. Draw the parabola and the line. The $x$-coordinates of the points where they meet (also called **abscissas**) are the solutions: $-1$ and $2$.`,
    rule: R`$y=f(x-a)+b$: the graph of $f$ shifted $a$ to the right and $b$ up. $y=|x-a|+b$ is a V with its vertex at $(a;b)$.`,
    ex: [{ q: 'Where’s the vertex of $y=|x-2|-3$, and how many times does the graph cross the $x$-axis?', s: ['The absolute value is zero when $x=2$, and then $y=-3$. The vertex is $(2;-3)$.', 'The $x$-axis: $|x-2|=3$, $x=5$ and $x=-1$.'], a: 'vertex $(2;-3)$, twice' }],
    oops: ['Shifting $(x-3)^2$ to the left because of the minus.', 'Thinking that $(-2)^2=-4$ and drawing the left branch downward.'],
    gen: [
      r => { const a = r.nz(-7, 7), b = r.nz(-9, 9), k = r.i(0, 1); return { q: k ? `Find the vertex of the graph $y=|x${sg(-a)}|${sg(b)}$.` : `Find the vertex of the parabola $y=(x${sg(-a)})^2${sg(b)}$.`, a: { p: [a, b] }, h: 'For what $x$ is the part in parentheses or the absolute value zero?', s: `It’s zero when $x=${a}$, and then $y=${b}$.`, v: q => q.p[0] + -a === 0 && q.p[1] === b }; },
      r => { const x = r.nz(-6, 6), y = r.nz(-6, 6); return { q: R`The hyperbola $y=\frac kx$ passes through $(${x};${y})$. Find $k$.`, a: x * y, h: '$k=x\\cdot y$', s: `$${pr(x)}\\cdot ${pr(y)}=${x * y}$.`, v: y / (1 / x) }; },
      r => { const [a, b] = r.two(-5, 5); return { q: `The line $y=${poly([a + b, -a * b])}$ and the parabola $y=x^2$ meet where $x^2=${poly([a + b, -a * b])}$. Find these values of $x$.`, a: [a, b], h: 'Move everything to the left and factor.', s: `$${poly([1, -a - b, a * b])}=0$, $${a ? `(x${sg(-a)})` : 'x'}${b ? `(x${sg(-b)})` : '\\cdot x'}=0$.`, v: V.root(x => x * x - (a + b) * x + a * b), l: 2 }; }
    ],
    tasks: [
      { q: 'What’s the value of $y$ on the parabola $y=x^2$ at $x=-1.5$?', a: 2.25, h: 'The square of a negative number is positive.', s: '$(-1.5)^2=2.25$.', v: 1.5 * 1.5 },
      { q: 'The graph of $y=x^2$ was shifted 4 to the left and 1 down. What’s the formula?', opts: ['$y=(x+4)^2-1$', '$y=(x-4)^2-1$', '$y=(x+4)^2+1$', '$y=x^2+3$'], h: 'The vertex is now $(-4;-1)$.', s: 'The expression in parentheses is zero when $x=-4$: $(x+4)^2$, and then minus 1.', v: (-4 + 4) ** 2 - 1 === -1, l: 2 },
      { q: 'How many solutions does $|x-1|=2x-5$ have?', a: 1, h: 'Draw the V and the line, or solve two cases and check.', s: '$x-1=2x-5$: $x=4$, the right side is 3, so it works. $x-1=5-2x$: $x=2$, the right side is $-1$, so it doesn’t. One solution.', v: V.find(x => Math.abs(x - 1) - 2 * x + 5, -50, 50).length, l: 3 },
      { q: 'At 60 km/h, a trip takes 3 h. Which formula connects the time $t$ and the speed $v$?', opts: ['$t=\\frac{180}{v}$', '$t=\\frac{v}{20}$', '$t=180v$', '$t=63-v$'], h: 'The distance stays the same.', s: 'The distance is $180$, so $t=\\frac{180}v$. That’s a hyperbola.', v: 180 / 60 === 3 && 180 / 90 === 2 },
      { q: 'For which $x$ is $x^2<x$ true? Write it as an interval.', a: { i: '(0;1)' }, h: 'Where is the parabola below the line $y=x$?', s: 'Between the points where they meet, 0 and 1. For example, $0.5^2=0.25<0.5$.', v: V.ineq(x => x * x < x - 1e-9), l: 3 }
    ] });

  T({ id: 'ugly', st, s: G, g, t: 'Angles and parallel lines', need: ['ugly5', 'uravn'], goal: 'Find any angle in a diagram with intersecting lines.',
    say: R`
**A linear pair** is two angles side by side on a straight line. Together they make a straight angle, so they add up to 180°.

**Vertical angles** are opposite each other where two lines cross, and they’re **equal**. Here’s why: each of them forms a 180° pair with the same angle.
${fig.geo({ p: { O: [0, 0], A: [-3, -1.2], B: [3, 1.2], C: [-2.2, 2], D: [2.2, -2] }, s: ['AB', 'CD'], hide: ['A', 'B', 'C', 'D', 'O'], ar: [['B', 'O', 'C', '1', 20], ['C', 'O', 'A', '2', 24], ['A', 'O', 'D', '1', 20], ['D', 'O', 'B', '2', 24]] })}
**Parallel lines** never meet, however far you extend them. A **transversal** is a line that crosses both. The top crossing is an exact copy of the bottom one, just shifted. So the eight angles have at most two different values.
${fig.geo({ p: { A: [-3, 0], B: [3, 0], C: [-3, 2], D: [3, 2], E: [-1.7, -1], F: [1.9, 3], P: [-0.8, 0], Q: [1, 2] }, s: ['AB', 'CD', 'EF'], hide: ['E', 'F', 'P', 'Q', 'A', 'B', 'C', 'D'], ar: [['B', 'P', 'F', 'α', 20], ['D', 'Q', 'F', 'α', 20], ['C', 'Q', 'E', 'α', 20], ['D', 'Q', 'E', 'β', 16]], t: [[-3.3, 2, 'a'], [-3.3, 0, 'b']] })}
- **corresponding** angles (the same spot at each crossing) are equal;
- **alternate interior** angles (a Z shape) are equal;
- **same-side interior** angles (a C shape) add up to 180°.

It works in reverse too: if alternate interior angles are equal, the lines are parallel. That’s how you prove that lines are parallel.`,
    rule: 'Linear pair: the sum is 180°. Vertical angles are equal. With parallel lines, alternate interior and corresponding angles are equal, and same-side interior angles add up to 180°.',
    ex: [{ q: 'One angle of a linear pair is 4 times as large as the other. Find both.', s: ['The smaller is $x$, the larger is $4x$.', '$x+4x=180$, $x=36$.'], a: '36° and 144°' }],
    oops: ['Treating alternate interior angles as equal when the lines aren’t parallel.'],
    gen: [
      r => { const a = r.i(20, 160); return { q: `One angle of a linear pair is ${a}°. Find the other.`, a: 180 - a, u: '°', h: 'Together they make 180°.', s: `$180-${a}=${180 - a}$.`, v: 180 - a }; },
      r => { const k = r.i(2, 8), d = r.p([1, 2]); const n = k + 1; if (180 % n) { const x = r.i(30, 80), m = 180 - 2 * x; return { q: `One angle of a linear pair is ${m}° larger than the other. Find the smaller one.`, a: x, u: '°', h: 'Call the smaller one $x$.', s: `$x+x+${m}=180$, $x=${x}$.`, v: (180 - m) / 2, l: 2 }; } return { q: `One angle of a linear pair is ${k} times as large as the other. Find the smaller one.`, a: 180 / n, u: '°', h: `There are $${n}$ equal parts in total.`, s: `$${n}x=180$, $x=${180 / n}$.`, v: 180 / (k + 1), l: 2 }; },
      r => { const a = r.i(25, 155), k = r.i(0, 2); return { q: `Lines $a$ and $b$ are parallel. One of a pair of ${['alternate interior', 'corresponding', 'same-side interior'][k]} angles is ${a}°. Find the other angle in the pair.`, a: k === 2 ? 180 - a : a, u: '°', h: ['A Z shape.', 'The same spot at each crossing.', 'A C shape, the sum is 180°.'][k], s: k === 2 ? `$180-${a}=${180 - a}$.` : `They’re equal: ${a}°.`, v: [a, a, 180 - a][k] }; }
    ],
    tasks: [
      { q: 'Two lines cross, and three of the angles add up to 310°. Find the smaller angle.', a: 50, u: '°', h: 'All four add up to 360°.', s: 'The fourth is $360-310=50$, and the angle next to it is 130.', v: 360 - 310, l: 2 },
      { q: 'A bisector is a ray that cuts an angle in half. The bisectors of both angles in a linear pair are drawn. What’s the angle between them?', a: 90, u: '°', h: 'Half of one plus half of the other.', s: '$\\frac{\\alpha}{2}+\\frac{180-\\alpha}{2}=90$.', v: 180 / 2, l: 2 },
      { q: 'With parallel lines, two same-side interior angles are in the ratio 4 : 5. Find the larger one.', a: 100, u: '°', h: 'Nine parts make 180°.', s: '$180\\div 9=20$, $20\\cdot 5=100$.', v: 180 / 9 * 5, l: 2 },
      { q: 'Two alternate interior angles are $3x+10$ and $5x-40$ degrees. For what $x$ are the lines parallel?', a: 25, h: 'Set them equal.', s: '$3x+10=5x-40$, $2x=50$, $x=25$.', v: one(x => 3 * x + 10 - 5 * x + 40), l: 2 }
    ] });

  T({ id: 'treug', st, s: G, g, t: 'Triangles: angle sum and types', need: ['ugly'], goal: 'See why the angles add up to 180°, and put it to use.',
    say: R`
**Why 180°.** Draw a line through vertex $B$ parallel to the base. Angles $A$ and $C$ form alternate interior pairs with the angles at the top, so they “move” up there. At the top, the three angles make a straight angle.
${fig.geo({ p: { A: [0, 0], C: [5, 0], B: [1.8, 2.6], M: [-0.6, 2.6], N: [5, 2.6] }, s: ['AB', 'BC', 'AC'], d: ['MN'], hide: ['M', 'N'], ar: [['C', 'A', 'B', 'α'], ['A', 'C', 'B', 'γ', 26], ['M', 'B', 'A', 'α', 18], ['N', 'B', 'C', 'γ', 22], ['A', 'B', 'C', 'β', 26]] })}
**An exterior angle** (extend one side) equals the sum of the two interior angles that aren’t next to it. That’s because both the exterior angle and this sum bring the third angle up to 180°.

**An isosceles** triangle has two equal sides, and the angles at its base are equal. Fold it in half and the halves match. The fold line is the altitude, the median and the angle bisector all at once.
${fig.geo({ p: { A: [0, 0], C: [4, 0], B: [2, 3.2], H: [2, 0] }, s: ['AB', 'BC', 'AC'], d: ['BH'], tick: [['AB', 1], ['BC', 1]], ar: [['C', 'A', 'B', 'α'], ['B', 'C', 'A', 'α']], q: ['BHC'], h: 170 })}
**Equilateral:** all the angles are 60°.

**The triangle inequality:** each side is shorter than the sum of the other two. Otherwise the ends won’t meet. There’s no triangle with sides 3, 4, 9.

The larger angle is opposite the longer side.

**In a right triangle**, the two acute angles add up to 90°. The side opposite the right angle is the **hypotenuse**, and the other two are the **legs**. The leg opposite a 30° angle is half the hypotenuse: put two of these triangles together and you get an equilateral one.`,
    rule: 'The angles add up to 180°. An exterior angle = the sum of the two remote interior angles. The leg opposite 30° = half the hypotenuse. A side is shorter than the sum of the other two.',
    ex: [{ q: 'One angle of an isosceles triangle is 100°. Find the others.', s: ['The 100° angle can’t be at the base: two of those would make 200°.', 'So it’s at the top. That leaves $180-100=80$ for two equal angles.', '$80\\div 2=40$.'], a: '40° each' }],
    oops: ['Giving only one answer for an isosceles triangle with a 50° angle. The angle can be at the top (65°, 65°) or at the base (50°, 80°).'],
    gen: [
      r => { const a = r.i(20, 90), b = r.i(20, 80); return { q: `Two angles of a triangle are ${a}° and ${b}°. Find the third.`, a: 180 - a - b, u: '°', h: 'The sum is 180°.', s: `$180-${a}-${b}=${180 - a - b}$.`, v: 180 - (a + b) }; },
      r => { const b = r.i(10, 80) * 2; return { q: `The top angle of an isosceles triangle, between the equal sides, is ${b}°. Find a base angle.`, a: (180 - b) / 2, u: '°', h: 'What’s left is split equally.', s: `$(180-${b})\\div 2=${(180 - b) / 2}$.`, v: 90 - b / 2 }; },
      r => { const a = r.i(20, 80), b = r.i(20, 80); return { q: `An exterior angle of a triangle is ${a + b}°, and one of the interior angles not next to it is ${a}°. Find the other one not next to it.`, a: b, u: '°', h: 'An exterior angle equals the sum of the two interior angles not next to it.', s: `$${a + b}-${a}=${b}$.`, v: a + b - a, l: 2 }; },
      r => { const c = r.i(3, 25); return { q: `A right triangle has a 30° angle and a hypotenuse of ${2 * c} cm. Find the leg opposite the 30° angle.`, a: c, u: 'cm', h: 'It’s half the hypotenuse.', s: `$${2 * c}\\div 2=${c}$.`, v: 2 * c * Math.sin(Math.PI / 6), l: 2 }; }
    ],
    tasks: [
      { q: 'The angles of a triangle are in the ratio 2 : 3 : 4. Find the largest.', a: 80, u: '°', h: 'Nine parts.', s: '$180\\div 9=20$, $20\\cdot 4=80$.', v: 180 / 9 * 4 },
      { q: 'Two sides of an isosceles triangle are 4 cm and 10 cm. Find the perimeter.', a: 24, u: 'cm', h: 'Check both options with the triangle inequality.', s: 'Sides 4, 4, 10 are impossible: $4+4<10$. So it’s 10, 10, 4, and the perimeter is 24.', v: 4 + 4 > 10 ? 18 : 10 + 10 + 4, l: 2 },
      { q: 'Which set could be the sides of a triangle?', opts: ['5, 7, 11', '3, 4, 8', '2, 6, 9', '5, 5, 10'], h: 'The longest side must be shorter than the sum of the other two.', s: '$5+7=12>11$. In the others, the sum of the two shorter sides is no more than the third.', v: 5 + 7 > 11 && 3 + 4 < 8 && 2 + 6 < 9 && 5 + 5 === 10 },
      { q: 'In triangle $ABC$, angle $A$ is 50° and angle $B$ is 70°. The bisector from $C$ cuts angle $C$ in half. How big is each half?', a: 30, u: '°', h: 'Find angle $C$ first.', s: '$180-120=60$, and half of that is 30.', v: (180 - 50 - 70) / 2 },
      { q: 'A 6 m ladder leans against a wall at 60° to the floor. How far from the wall is its foot?', a: 3, u: 'm', h: 'What’s the angle at the top, by the wall? What’s opposite it?', s: 'The top angle is 30°, and the distance we need is opposite it: $6\\div 2=3$.', v: 6 * Math.cos(Math.PI / 3), l: 2 }
    ] });

  T({ id: 'ravtreug', st, s: G, g, t: 'Congruent triangles, medians, altitudes', need: ['treug'], goal: 'Find out how much information is enough to pin down exactly one triangle.',
    say: R`
Two triangles are **congruent** if you can lay one exactly on top of the other. You don’t need to check all six sides and angles. Three are enough, but not just any three:

- **two sides and the angle between them:** open a compass to the given angle, and there’s only one way to join the ends;
- **a side and the two angles next to it:** the rays meet at a single point;
- **three sides:** three strips fastened at the ends are rigid. That’s why bridge trusses are made of triangles.

Three angles **aren’t enough**: you get triangles of the same shape but different sizes.

**Three important lines** from a vertex:
${fig.geo({ p: { A: [0, 0], C: [6, 0], B: [1.4, 3], H: [1.4, 0], L: [2.255, 0], M: [3, 0] }, s: ['AB', 'BC', 'AC'], r: ['BH', 'BL', 'BM'], q: ['BHA'], off: { H: [-6, 14], L: [0, 14], M: [8, 14] }, cap: 'BH altitude, BL bisector, BM median' })}
- the **median** goes to the midpoint of the side;
- the **bisector** cuts the angle in half;
- the **altitude** drops at a right angle.

The three medians meet at one point, which divides each of them 2:1, counting from the vertex. This is the center of mass: put a finger under it, and a cardboard triangle will balance.

**How to write a proof.** Find two triangles in the diagram, list three equal parts (a shared side, vertical angles, something given in the problem), and name the congruence test. Then the remaining parts are equal too.`,
    rule: 'Congruence tests: side–angle–side, angle–side–angle, side–side–side. The point where the medians meet divides them 2 : 1 from the vertex.',
    ex: [{ q: 'Segments $AB$ and $CD$ cross at $O$, the midpoint of both. Prove that $AC=BD$.', s: ['$AO=OB$ and $CO=OD$ are given.', 'Angles $AOC$ and $BOD$ are vertical, so they’re equal.', 'Triangles $AOC$ and $BOD$ are congruent by two sides and the angle between them.', 'So the third sides are equal too.'], a: '$AC=BD$' }],
    oops: ['Using an angle that isn’t between the two sides. With two sides and an angle that’s **not** between them, two different triangles may be possible.'],
    gen: [
      r => { const m = r.i(3, 20) * 3; return { q: `A median of a triangle is ${m} cm long. How far from the vertex is the point where the medians meet?`, a: m / 3 * 2, u: 'cm', h: 'It divides the median 2 : 1, counting from the vertex.', s: `$${m}\\div 3\\cdot 2=${m / 3 * 2}$.`, v: m * 2 / 3 }; },
      r => { const a = r.i(5, 15), b = r.i(5, 15), c = Math.max(a, b) - Math.min(a, b) + r.i(1, 4); return { q: `Triangles $ABC$ and $KLM$ are congruent, $AB=${a}$, $BC=${b}$, $KM=${c}$. Find the perimeter of $KLM$.`, a: a + b + c, h: 'The order of the letters shows what matches what: $AC=KM$.', s: `$${a}+${b}+${c}=${a + b + c}$.`, v: a + b + c }; },
      r => { const p = r.i(15, 30), m = r.i(3, 7), h = r.i(p - 4, p); const x = 2 * p; return { q: `An isosceles triangle has a perimeter of ${x} cm. The median to its base cuts it into two triangles, each with a perimeter of ${p + m} cm. Find the median.`, a: m, u: 'cm', h: 'Each one has half the big perimeter plus the median.', s: `$${p + m}-${x}\\div 2=${m}$.`, v: p + m - x / 2, l: 2 }; }
    ],
    tasks: [
      { q: 'Which set of measurements gives exactly one triangle?', opts: ['two sides and the angle between them', 'three angles', 'two sides', 'one side and the angle opposite it'], h: 'Try to draw two different ones.', s: 'It’s the first congruence test. Three angles don’t fix the size.' },
      { q: 'In an isosceles triangle $ABC$ with base $AC$, the altitude $BH$ is drawn. Angle $ABH$ is 25°. Find angle $C$.', a: 65, u: '°', h: 'Look at the right triangle $ABH$.', s: 'Angle $A$ is $90-25=65$, and angle $C$ is the same.', v: 90 - 25, l: 2 },
      { q: 'The bisector $BL$ meets side $AC$ so that angle $BLC=100°$. Angle $C=50°$. Find angle $A$.', a: 70, u: '°', h: 'Use triangle $BLC$ to find half of angle $B$.', s: 'Half of $B$: $180-100-50=30$, $B=60$, $A=180-60-50=70$.', v: 180 - 50 - 2 * (180 - 150), l: 3 },
      { q: 'You’re measuring the width of a river from one bank, using congruent triangles. What do you rely on?', opts: ['a side and the two angles next to it', 'three sides', 'two sides and the angle between them', 'three angles'], h: 'On your own bank you can measure a segment and angles.', s: 'You mark off a segment, copy the angles on your side, and get an identical triangle.', l: 2 },
      { q: 'A triangle has sides 7 and 10, and the third side is a whole number. What’s the largest it can be?', a: 16, h: 'It’s less than the sum of the other two.', s: '$7+10=17$, so it’s at most 16.', v: 7 + 10 - 1, l: 2 }
    ] });

  T({ id: 'okr7', st, s: G, g, t: 'Circles: chords, tangents, constructions', need: ['ravtreug', 'krug'], goal: 'See how a radius hides isosceles and right triangles.',
    say: R`
A **chord** joins two points on a circle. The longest chord goes through the center, and it’s called the **diameter**.

Draw radii to the ends of a chord. You get an isosceles triangle, because the radii are equal. So **a perpendicular from the center cuts the chord in half**.
${fig.geo({ p: { O: [0, 0], A: [-1.6, -1.2], B: [1.6, -1.2], H: [0, -1.2] }, c: [['O', 2]], s: ['AB', 'OA', 'OB'], d: ['OH'], q: ['OHB'], tick: [['AH', 1], ['HB', 1]] })}
A **tangent** shares exactly one point with the circle. It’s **perpendicular to the radius** at that point: the radius is the shortest path from the center to the line, and the shortest path always meets a line at a right angle.

**Two tangents from one point are equal.** Triangles $OAP$ and $OBP$ are right triangles, their legs $OA$ and $OB$ are radii, and they share $OP$. Put them together along the equal legs: the two right angles make a straight angle, and you get one big isosceles triangle. Its altitude cuts the base in half, so $AP=BP$.
${fig.geo({ p: { O: [0, 0], P: [4, 0], A: [1, 1.732], B: [1, -1.732] }, c: [['O', 2]], s: ['PA', 'PB'], d: ['OA', 'OB', 'OP'], q: ['OAP', 'OBP'], tick: [['PA', 1], ['PB', 1]] })}
**Compass constructions** rely on the same idea. To find the midpoint of a segment, draw two equal circles from its ends, with a radius larger than half the segment. The points where they cross are equally far from both ends, and the line through them passes through the midpoint.`,
    rule: 'The radius to the point of contact is perpendicular to the tangent. Tangent segments from one point are equal. A perpendicular from the center cuts a chord in half.',
    ex: [{ q: 'Tangents $PA$ and $PB$ are drawn to a circle from point $P$, and angle $APB=60°$. Find angle $AOB$.', s: ['In quadrilateral $OAPB$, angles $A$ and $B$ are right angles.', 'The angles of a quadrilateral add up to 360° (it’s two triangles).', '$360-90-90-60=120$.'], a: '120°' }],
    oops: ['Drawing the tangent at a random angle. It always makes a right angle with the radius, and that’s usually the key to the problem.'],
    gen: [
      r => { const a = r.i(10, 80); return { q: `$AB$ is a chord, $O$ is the center, and angle $AOB$ is ${2 * a}°. Find angle $OAB$.`, a: 90 - a, u: '°', h: 'Triangle $AOB$ is isosceles.', s: `$(180-${2 * a})\\div 2=${90 - a}$.`, v: (180 - 2 * a) / 2 }; },
      r => { const a = r.i(20, 140); return { q: `Tangents from point $P$ touch a circle at $A$ and $B$. Angle $APB=${a}°$. Find angle $AOB$.`, a: 180 - a, u: '°', h: 'Quadrilateral $OAPB$ has two right angles.', s: `$360-180-${a}=${180 - a}$.`, v: 360 - 90 - 90 - a, l: 2 }; },
      r => { const a = r.i(3, 12), b = r.i(3, 12), c = r.i(3, 12); return { q: `A circle is inscribed in a triangle. The segments from the vertices to the points of contact are ${a}, ${b} and ${c} cm. Find the perimeter.`, a: 2 * (a + b + c), u: 'cm', h: 'Two equal tangent segments come out of each vertex.', s: `$2\\cdot(${a}+${b}+${c})=${2 * (a + b + c)}$.`, v: a + b + b + c + c + a, l: 2 }; }
    ],
    tasks: [
      { q: 'A circle has radius 13, and a chord doesn’t pass through the center. The ends of the chord and the center form a triangle with perimeter 50. Find the chord.', a: 24, h: 'Two of the sides are radii.', s: '$50-13-13=24$.', v: 50 - 26 },
      { q: 'A line touches a circle of radius 5 at point $A$. Point $B$ is on the line, and angle $AOB=45°$. Find $AB$.', a: 5, h: 'Angle $OAB$ is a right angle. What’s the third angle?', s: 'The third angle is also 45°, so the triangle is isosceles: $AB=OA=5$.', v: 5 * Math.tan(Math.PI / 4), l: 2 },
      { q: 'Two circles with radii 7 and 3 touch on the outside. How far apart are their centers?', a: 10, h: 'The point of contact is on the segment between the centers.', s: '$7+3=10$. If one touched the other from the inside, it would be 4.', v: 7 + 3 },
      { q: 'The distance from the center of a circle to a line is 6, and the radius is 6. How many points do they share?', a: 1, h: 'Compare the distance with the radius.', s: 'The distance equals the radius, so the line touches the circle.', v: V.find(x => Math.sqrt(36 - x * x) - 6, -6, 6).length }
    ] });
})();
