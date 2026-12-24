(function () {
  const { num, gcd, lcm, fr, rawfr, rd, poly, sg, pr } = M;
  const st = 'e3', g = 6; let s = 'Algebra';
  const mod = x => `|${x}|`;

  T({ id: 'minus', st, s, g, t: 'Adding and subtracting negatives', need: ['plusminus'], goal: 'Stop guessing the signs.',
    say: R`
Negative numbers are debts, temperatures below zero, floors below ground. On the number line they sit to the left of zero.
${fig.line({ x: [-7, 6], arc: [[3, -4, '−7']], p: [[3, ''], [-4, '']], cap: '3 − 7 = −4: start at 3, go 7 left' })}
**Adding a number** means walking along the line: plus goes right, minus goes left. That’s enough to solve any problem:

- $-3+8$: start at $-3$, go 8 to the right, and you land on 5;
- $-3-8$: start at $-3$, go 8 to the left, and you land on $-11$;
- $3-8$: start at 3, go 8 to the left, and you land on $-5$.

**It helps to think about money.** A debt of 3 and another debt of 8 make a debt of 11. If you owe 8 and have 3, you still owe 5.

**Why subtracting a negative gives a plus.** If someone **takes away your debt** of 500 tenge, you’re 500 richer. So $a-(-b)=a+b$. For example, $4-(-6)=4+6=10$.

And the other way around: adding a debt makes you poorer: $4+(-6)=4-6=-2$.

**Comparing.** Farther right means larger: $-3>-8$. Three degrees below zero is warmer than eight below.`,
    rule: R`$a-(-b)=a+b$, $a+(-b)=a-b$. Same signs: add and keep that sign. Different signs: ignore the signs, subtract the smaller from the larger, and use the sign of the number that’s farther from zero.`,
    ex: [{ q: '$-7-(-12)+(-9)$', s: ['Get rid of the double signs: $-7+12-9$.', '$-7+12=5$.', '$5-9=-4$.'], a: '$-4$' }, { q: 'It was $-14°$ in the morning. By noon it was 9° warmer, and then by night it dropped 6°. What’s the temperature now?', s: ['$-14+9=-5$.', '$-5-6=-11$.'], a: '$-11°$' }],
    oops: ['Using “two minuses make a plus” on $-3-8$. Here you have two debts in a row, so the answer is $-11$. The rule only works when two signs stand next to each other: $-(-8)$.'],
    gen: [
      r => { const a = r.nz(-20, 20), b = r.i(1, 25), m = r.i(0, 1); return { q: `$${a}${m ? '-' : '+'}${b}$`, a: m ? a - b : a + b, h: `Start at $${a}$ and go ${b} to the ${m ? 'left' : 'right'}.`, s: `From $${a}$, go ${b} to the ${m ? 'left' : 'right'}: $${m ? a - b : a + b}$.`, v: m ? -(b - a) : b - -a }; },
      r => { const a = r.nz(-15, 15), b = r.i(2, 18), m = r.i(0, 1); return { q: `$${a}${m ? '-' : '+'}(-${b})$`, a: m ? a + b : a - b, h: m ? 'Taking away a debt means adding.' : 'Adding a debt means subtracting.', s: `$${a}${m ? '+' : '-'}${b}=${m ? a + b : a - b}$.`, v: m ? a - -b : a + -b }; },
      r => { const a = r.nz(-15, 15), b = r.nz(-12, 12), c = r.nz(-12, 12); return { q: `$${a}-${pr(b)}+${pr(c)}$`, a: a - b + c, h: 'Get rid of the double signs first.', s: `$${a}${sg(-b)}${sg(c)}=${a - b + c}$.`, v: a + -1 * b + c, l: 2 }; }
    ],
    tasks: [
      { q: 'A submarine was at a depth of 120 m. It rose 45 m, then went down 80 m. What’s its height relative to sea level now? (Depth has a minus sign.)', a: -155, u: 'm', h: 'The start is $-120$.', s: '$-120+45-80=-155$.', v: -120 + 45 - 80 },
      { q: 'Find $x$: $x+17=5$', a: -12, h: 'Subtract 17 from 5.', s: '$5-17=-12$. Check: $-12+17=5$.', v: 5 - 17 },
      { q: 'Which number is the smallest?', opts: ['$-2.5$', '$-2\\frac14$', '$-\\frac94-(-1)$', '$-2$'], h: 'The one farthest left on the number line.', s: '$-2.5<-2.25<-2<-1.25$.', v: Math.min(-2.5, -2.25, -9 / 4 + 1, -2) === -2.5, l: 2 },
      { q: '$-1+2-3+4-5+\\ldots+20$', a: 10, h: 'Split it into pairs: $(-1+2)$, $(-3+4)$…', s: 'Each pair gives 1, and there are 10 pairs.', v: [...Array(20)].reduce((x, _, i) => x + (i % 2 ? i + 1 : -i - 1), 0), l: 3 },
      { q: '$-\\frac23+\\frac14$', a: -5 / 12, h: 'The common denominator is 12.', s: '$-\\frac8{12}+\\frac3{12}=-\\frac5{12}$.', v: -2 / 3 + 1 / 4, l: 2 }
    ] });

  T({ id: 'minusmul', st, s, g, t: 'Multiplying and dividing negatives', need: ['minus', 'poryadok'], goal: 'See why a minus times a minus makes a plus.',
    say: R`
$3\cdot(-4)$ is three debts of 4: $-4-4-4=-12$. The order doesn’t matter, so $(-4)\cdot 3=-12$ too. A plus times a minus gives a minus.

**Why a minus times a minus gives a plus.** Look at the pattern:
${fig.table({ r: [['$(-4)\\cdot 2$', '$-8$'], ['$(-4)\\cdot 1$', '$-4$'], ['$(-4)\\cdot 0$', '$0$'], ['$(-4)\\cdot(-1)$', '?'], ['$(-4)\\cdot(-2)$', '?']] })}
The second factor goes down by 1 each time, and the result goes up by 4. To keep the pattern going, the next results have to be $4$ and $8$.

Here’s another way to see it: multiplying by $-1$ means **turning around on the number line** to face the opposite side of zero. Turn around twice and you’re facing the way you started.

**Division** follows the same sign rules, because it undoes multiplication: $-12\div(-4)=3$, since $3\cdot(-4)=-12$.

**Many factors.** Count the minus signs: an even number of them gives a plus, an odd number gives a minus.

**Powers and parentheses.** $(-3)^2=(-3)(-3)=9$, but $-3^2=-(3\cdot 3)=-9$. In the second case only the 3 is squared. This is the most common mistake in high school math.`,
    rule: R`Same signs: plus. Different signs: minus. $(-a)^2=a^2$, but $-a^2$ keeps its minus.`,
    ex: [{ q: '$-2^2-(-5)\\cdot(-3)+(-8)\\div(-2)$', s: ['$-2^2=-4$: the square applies only to the 2.', '$(-5)\\cdot(-3)=15$ with a minus in front: $-15$.', '$(-8)\\div(-2)=4$.', '$-4-15+4=-15$.'], a: '$-15$' }],
    oops: ['$-3^2=9$. No: without parentheses the minus stays outside, so you get $-9$.'],
    gen: [
      r => { const a = r.nz(-12, 12), b = r.i(-12, -2); return { q: R`$${a}\cdot(${b})$`, a: a * b, h: 'First work out the sign, then multiply the numbers.', s: `The signs are ${a < 0 ? 'the same, so it’s a plus' : 'different, so it’s a minus'}: $${a * b}$.`, v: -a * -b }; },
      r => { const b = r.nz(-9, 9), k = r.nz(-12, 12); return { q: `$${b * k}\\div ${pr(b)}$`, a: k, h: 'The sign follows the same rule as in multiplication.', s: `$${pr(k)}\\cdot ${pr(b)}=${b * k}$, so the answer is $${k}$.`, v: b * k / b }; },
      r => { const a = r.i(2, 9), b = r.i(-9, -2), c = r.i(-6, -2), d = r.i(2, 15); return { q: R`$-${a}^2+${pr(b)}\cdot(${c})-${d}$`, a: -a * a + b * c - d, h: R`$-${a}^2$ is $-${a * a}$.`, s: R`$-${a * a}+${b * c}-${d}=${-a * a + b * c - d}$.`, v: -(a ** 2) + b * c - d, l: 2 }; }
    ],
    tasks: [
      { q: '$(-1)^{15}+(-1)^{20}$', a: 0, h: 'An even power gives a plus, an odd power gives a minus.', s: '$-1+1=0$.', v: (-1) ** 15 + (-1) ** 20 },
      { q: '$\\left(-\\frac23\\right)\\cdot\\frac{9}{10}$', a: -3 / 5, h: 'Cancel 3 with 9 and 2 with 10.', s: '$-\\frac{2\\cdot 9}{3\\cdot 10}=-\\frac35$.', v: -2 / 3 * .9 },
      { q: 'Find the value of $-x^2+3x$ when $x=-2$', a: -10, h: 'Put the number in parentheses when you substitute: $-(-2)^2$.', s: '$-(-2)^2+3\\cdot(-2)=-4-6=-10$.', v: (x => -(x ** 2) + 3 * x)(-2), l: 2 },
      { q: 'The product of five numbers is negative. How many of them can be negative?', opts: ['1, 3 or 5', 'only 1', '2 or 4', 'any number'], h: 'You get a minus when the number of minus signs is odd.', s: 'The odd numbers up to five are 1, 3 and 5.', v: [1, 3, 5].every(k => (-1) ** k < 0) && [0, 2, 4].every(k => (-1) ** k > 0), l: 2 },
      { q: '$(-0.5)^3$', a: -.125, h: 'Three minus signs.', s: '$-0.125$.', v: -.5 * .5 * .5, l: 2 }
    ] });

  T({ id: 'modul', st, s, g, t: 'Absolute value', need: ['minusmul'], goal: 'See absolute value as distance. Every later topic with absolute value builds on this.',
    say: R`
**The absolute value of a number is its distance from zero.** Distance is never negative, so an absolute value is always 0 or more.
${fig.line({ x: [-6, 6], arc: [[0, -5, '5'], [0, 5, '5']], p: [[-5, ''], [5, ''], [0, '']], cap: '−5 and 5 are both 5 steps from zero' })}
$|5|=5$, $|-5|=5$, $|0|=0$.

**The rule without a picture.** If a number is positive or zero, absolute value leaves it alone. If it’s negative, absolute value flips its sign:
$$|a|=\begin{cases}a, & a\ge 0\\ -a, & a<0\end{cases}$$
The $-a$ here scares a lot of people. But when $a=-5$, it’s $-(-5)=5$, a positive number. A minus in front of a letter doesn’t mean the result is negative.

**The distance between two numbers** on the line is $|a-b|$. Between $-3$ and $4$: $|-3-4|=|-7|=7$. The order doesn’t matter: $|4-(-3)|=7$.
${fig.line({ x: [-5, 6], arc: [[-3, 4, '7']], p: [[-3, ''], [4, '']] })}
**So read $|x-2|$ as “the distance from $x$ to 2,”** and $|x+3|=|x-(-3)|$ as “the distance from $x$ to $-3$.” Remember this translation: it will solve half of your future problems.

**Your first equation.** $|x|=4$: which numbers are at a distance of 4 from zero? There are two: $4$ and $-4$. But $|x|=-4$ has no solutions, because distance is never negative.`,
    rule: R`$|a|\ge 0$, $|-a|=|a|$, $|a-b|$ is the distance between $a$ and $b$. $|ab|=|a|\cdot|b|$.`,
    ex: [{ q: '$|{-7}|-|3-8|\\cdot 2$', s: ['Absolute value works like parentheses: do what’s inside first.', '$|-7|=7$, $|3-8|=|-5|=5$.', '$7-5\\cdot 2=-3$. The whole answer can be negative, even though the absolute values themselves can’t.'], a: '$-3$' }, { q: 'Solve $|x-2|=5$', s: ['Read it as: the distance from $x$ to 2 is 5.', 'Go 5 steps right from 2: 7. Go left: $-3$.', 'Check: $|7-2|=5$, $|-3-2|=|-5|=5$.'], a: '$x=7$ or $x=-3$' }],
    oops: ['Calculating $|3-8|$ as $3+8$. Absolute value doesn’t turn the minus inside into a plus. It acts on the final result.', 'Losing the second solution: $|x|=4$ gives both 4 and $-4$.'],
    gen: [
      r => { const a = r.nz(-15, 15), b = r.nz(-15, 15); return { q: `$|${a}${sg(b)}|$`, a: Math.abs(a + b), h: 'First calculate what’s inside.', s: `$|${a + b}|=${Math.abs(a + b)}$.`, v: Math.max(a + b, -a - b) }; },
      r => { const a = r.i(2, 12), b = r.i(2, 9), c = r.i(2, 9), d = r.i(2, 5); return { q: R`$|-${a}|-|${b}-${b + c}|\cdot ${d}$`, a: a - c * d, h: 'Absolute values are like parentheses, so do them first.', s: R`$${a}-${c}\cdot ${d}=${a - c * d}$.`, v: Math.abs(-a) - Math.abs(b - b - c) * d, l: 2 }; },
      r => { const a = r.nz(-9, 9), d = r.i(1, 12); return { q: `Solve: $|x${sg(-a)}|=${d}$. Enter both solutions, separated by a semicolon.`, a: [a + d, a - d], h: `How far is $x$ from $${a}$?`, s: `From $${a}$, go ${d} to the right: $${a + d}$, and to the left: $${a - d}$.`, v: V.root(x => Math.abs(x - a) - d), l: 2 }; }
    ],
    tasks: [
      { q: 'Find the distance between $-14$ and $-5$ on the number line.', a: 9, h: '$|a-b|$', s: '$|-14-(-5)|=|-9|=9$.', v: Math.abs(-14 + 5) },
      { q: 'What does $|x|$ equal if $x<0$?', opts: ['$-x$', '$x$', '$0$', 'that can’t happen'], h: 'Try $x=-5$.', s: 'When $x=-5$, the absolute value is 5, which is $-x$.', v: [-5, -.1, -40].every(x => Math.abs(x) === -x), l: 2 },
      { q: 'Solve: $|x|=0$', a: [0], h: 'Which number is at zero distance from zero?', s: 'Only zero itself.', v: V.root(x => Math.abs(x)) },
      { q: 'Solve: $|x+4|=-2$. If there are no solutions, enter “none”.', a: [], h: 'Can a distance be negative?', s: 'An absolute value is never less than zero, so there are no solutions.', v: V.root(x => Math.abs(x + 4) + 2), l: 2 },
      { q: 'How many integers $x$ satisfy $|x|<4$?', a: 7, h: 'They’re less than 4 steps from zero.', s: '$-3,-2,-1,0,1,2,3$: seven numbers.', v: [...Array(41)].map((_, i) => i - 20).filter(x => Math.abs(x) < 4).length, l: 2 },
      { q: 'A GPS is off by no more than 5 m, and it shows the 120-meter mark. Which statement describes this?', opts: ['$|x-120|\\le 5$', '$|x-5|\\le 120$', '$|x+120|\\le 5$', '$|x|\\le 125$'], h: 'The distance from $x$ to 120.', s: 'The distance from the real position $x$ to 120 is at most 5: $|x-120|\\le 5$.', v: [115, 118, 125].every(x => Math.abs(x - 120) <= 5) && Math.abs(114 - 120) > 5, l: 3 }
    ] });

  T({ id: 'proporcii', st, s: 'Arithmetic', g, t: 'Ratios and proportions', need: ['drobmul', 'procent'], goal: 'Solve every “if this many, then how many” problem with one method.',
    say: R`
A **ratio** tells you how many times bigger one thing is than another: $12:8=\frac{12}{8}=\frac32$. For every 3 parts of the first there are 2 parts of the second.

A **proportion** says that two ratios are equal: $\frac ab=\frac cd$. Multiply both sides by $bd$ and the fractions disappear: $ad=bc$. That’s “cross-multiplying,” and now you know where it comes from.

**Direct proportion:** when one doubles, so does the other. If 5 kg cost 2,000, then 8 kg cost $x$:
$$\frac{5}{8}=\frac{2000}{x},\qquad x=\frac{8\cdot 2000}{5}=3200$$
**Inverse proportion:** when one doubles, the other halves. 4 workers finish in 6 days, 8 workers in 3. What stays the same here is the **product**: $4\cdot 6=8\cdot 3=24$ worker-days.

So before you calculate, ask yourself: if the first quantity doubles, will the second double, halve, or do neither? If it’s neither, a proportion won’t work.

**Splitting in a ratio.** Splitting 60,000 in the ratio 2:3 means making $2+3=5$ parts. One part is 12,000, so the shares are 24,000 and 36,000.
${fig.model({ rows: [['60,000', [1, '12', 1], [1, '12', 1], [1, '12'], [1, '12'], [1, '12']]] })}
**Scale.** A map scale of 1 : 100,000 means that 1 cm on the map is 100,000 cm, or 1 km.`,
    rule: R`$\frac ab=\frac cd$ and $ad=bc$ mean the same thing (as long as the denominators aren’t zero). Direct: the quotient stays the same. Inverse: the product stays the same.`,
    ex: [{ q: '6 pumps can pump out the water in 10 hours. How many hours will 4 pumps need?', s: ['Fewer pumps, more time: it’s an inverse proportion.', 'The whole job: $6\\cdot 10=60$ pump-hours.', '$60\\div 4=15$.'], a: '15 hours' }],
    oops: ['Setting up a direct proportion where it should be inverse. Then 4 pumps come out faster than six.'],
    gen: [
      r => { const a = r.i(2, 9), k = r.i(2, 7), c = r.i(2, 9); return { q: `Find $x$: $${rawfr(a, a * k)}=${rawfr('x', c * k)}$`, a: c, h: 'Cross-multiply, or see how many times bigger the bottom is than the top.', s: R`$x=\frac{${a}\cdot ${c * k}}{${a * k}}=${c}$.`, v: a * c * k / (a * k) }; },
      r => { const p = r.i(2, 9), q = p + r.i(1, 9), u = r.i(3, 30) * 50; return { q: `${p} kg cost ${p * u} ₸. How much do ${q} kg cost?`, a: q * u, u: '₸', h: 'It’s a direct proportion. You can use the price of one kilogram.', s: `$${p * u}\\div ${p}=${u}$, $${u}\\cdot ${q}=${q * u}$.`, v: p * u * q / p }; },
      r => { const a = r.i(1, 5), b = r.i(2, 7), k = r.i(3, 20) * 1000; return { q: `Split ${k * (a + b)} ₸ in the ratio ${a}:${b}. How much is the second share?`, a: k * b, u: '₸', h: `There are ${a + b} parts in total.`, s: `One part is $${k * (a + b)}\\div ${a + b}=${k}$, and the second share is $${k}\\cdot ${b}=${k * b}$.`, v: k * (a + b) * b / (a + b), l: 2 }; },
      r => { const n = r.p([[4, 6, 3], [6, 8, 4], [5, 12, 10], [3, 20, 5], [8, 9, 12], [6, 10, 15], [9, 4, 6], [10, 6, 4], [12, 5, 6]]); return { q: `${n[0]} workers can finish an order in ${n[1]} ${n[1] === 1 ? 'day' : 'days'}. How many days will ${n[2]} workers need?`, a: n[0] * n[1] / n[2], u: 'days', h: 'More workers, fewer days. The product stays the same.', s: `$${n[0]}\\cdot ${n[1]}=${n[0] * n[1]}$, $${n[0] * n[1]}\\div ${n[2]}=${n[0] * n[1] / n[2]}$.`, v: n[1] * (n[0] / n[2]), l: 2 }; }
    ],
    tasks: [
      { q: 'A map has a scale of 1 : 200,000. Two cities are 7.5 cm apart on it. How many kilometers is that?', a: 15, u: 'km', h: '1 cm is 200,000 cm, which is 2 km.', s: '$7.5\\cdot 2=15$.', v: 7.5 * 200000 / 100000 },
      { q: 'Concrete is made from cement, sand and gravel in the ratio 1 : 3 : 5 by mass. How many kilograms of sand are in 180 kg of the mix?', a: 60, u: 'kg', h: 'There are 9 parts in total.', s: '$180\\div 9=20$, sand: $20\\cdot 3=60$.', v: 180 / 9 * 3, l: 2 },
      { q: 'A trip took 4 hours at 60 km/h. How fast do you need to go to make it in 3 hours?', a: 80, u: 'km/h', h: 'The distance is the same.', s: '$60\\cdot 4=240$, $240\\div 3=80$.', v: 60 * 4 / 3, l: 2 },
      { q: 'The ratio of women to men in a class is 3 : 5, and there are 8 more men than women. How many students are there altogether?', a: 32, h: 'The difference in parts: $5-3=2$.', s: 'Two parts are 8, so one part is 4. There are 8 parts in total: 32.', v: 8 / (5 - 3) * 8, l: 3 }
    ] });

  T({ id: 'bukvy', st, s, g, t: 'Letters instead of numbers', need: ['minusmul'], goal: 'Expand parentheses and combine like terms with ease.',
    say: R`
A letter is a number that hasn’t been named yet. $5x$ means “five times $x$.” You don’t write the multiplication sign before a letter.

**Like terms.** $5x+3x$ is five of something plus three more of the same thing: $8x$. But you can’t combine $5x+3$: that’s five boxes of unknown weight and three separate kilograms. So you leave it as it is.

**Expanding parentheses** is the distributive law. $3(x+4)$ is three sets of “x and four”: $3x+12$.
${fig.area({ cols: [[3, 'x'], [2, '4']], rows: [[2, '3']], in: [['3x', '12']] })}
**A minus in front of parentheses.** $-(x-4)$ is $(-1)\cdot(x-4)=-x+4$. Every sign inside changes. It’s like real life: taking away “a paycheck minus a fine” means taking away the paycheck and giving back the fine.

**Factoring out** is the same thing in reverse: $6x+15=3(2x+5)$. Look for something that divides every term.

**Substituting a number** means replacing the letter with it. If the number is negative, always put it in parentheses. $2x^2-x$ when $x=-3$: $2\cdot(-3)^2-(-3)=18+3=21$.`,
    rule: R`$a(b+c)=ab+ac$, $-(a-b)=-a+b$. You can only add terms with identical letter parts.`,
    ex: [{ q: 'Simplify: $4(2x-3)-(5x-7)$', s: ['First parentheses: $8x-12$.', 'Second one, with the minus: $-5x+7$.', 'Like terms: $8x-5x=3x$ and $-12+7=-5$.'], a: '$3x-5$' }],
    oops: ['Changing the sign of the first term only: $-(5x-7)\\ne -5x-7$.', 'Writing $5x+3=8x$. Try $x=1$: you get 8 on the left and 8 on the right. But with $x=2$ it’s 13 and 16.'],
    gen: [
      r => { const a = r.i(2, 9), b = r.nz(-9, 9), c = r.nz(-9, 9), d = r.nz(-9, 9); return { q: `Simplify: $${a}x${sg(b)}${sg(c)}x${sg(d)}$`, a: { e: `${a + c}*x+(${b + d})`, f: 'sum' }, at: `$${poly([a + c, b + d])}$`, h: 'Add up everything with x, then add up the numbers separately.', s: `$${a}x${sg(c)}x=${poly([a + c, 0])}$, $${b}${sg(d)}=${b + d}$. The answer is $${poly([a + c, b + d])}$.`, v: V.same(`${a}*x+(${b})+(${c})*x+(${d})`) }; },
      r => { const k = r.i(2, 8), a = r.i(1, 6), b = r.nz(-9, 9); return { q: `Expand: $${k}(${poly([a, b])})$`, a: { e: `${k * a}*x+(${k * b})`, f: 'sum' }, at: `$${poly([k * a, k * b])}$`, h: 'Multiply each term in the parentheses.', s: `$${k}\\cdot ${a === 1 ? '' : a}x=${k * a}x$, $${k}\\cdot ${pr(b)}=${k * b}$.`, v: V.same(`${k}*(${a}*x+(${b}))`) }; },
      r => { const k = r.i(2, 6), a = r.i(2, 5), b = r.nz(-7, 7), m = r.i(2, 5), c = r.nz(-7, 7); return { q: `Simplify: $${k}(${poly([a, b])})-${m}(${poly([1, c])})$`, a: { e: `${k * a - m}*x+(${k * b - m * c})`, f: 'sum' }, at: `$${poly([k * a - m, k * b - m * c])}$`, h: `The second set of parentheses is multiplied by $-${m}$, so both of its signs change.`, s: `$${poly([k * a, k * b])}${poly([-m, -m * c])}=${poly([k * a - m, k * b - m * c])}$.`, v: V.same(`${k}*(${a}*x+(${b}))-${m}*(x+(${c}))`), l: 2 }; },
      r => { const a = r.i(2, 5), b = r.nz(-6, 6), c = r.nz(-9, 9), x = r.i(-5, -1); return { q: `Find the value of $${poly([a, b, c])}$ when $x=${x}$.`, a: a * x * x + b * x + c, h: 'Put the negative number in parentheses when you substitute.', s: `$${a}\\cdot ${x * x}${sg(b)}\\cdot(${x})${sg(c)}=${a * x * x}${sg(b * x)}${sg(c)}=${a * x * x + b * x + c}$.`, v: (a * x + b) * x + c, l: 2 }; }
    ],
    tasks: [
      { q: 'A ride costs $a$ tenge, and Madi gets 50 tenge off every ride. How much will 6 rides cost Madi?', opts: ['$6(a-50)$', '$6a-50$', '$a-50\\cdot 6$', '$6a+300$'], h: 'The discount applies to every ride.', s: 'One ride is $a-50$, so six rides are $6(a-50)=6a-300$.', v: 6 * (120 - 50) === 420, l: 1 },
      { q: 'Factor out the greatest common factor: $12x-18$', a: { e: '6*(2*x-3)', f: 'prod', n: 1 }, h: 'What’s the largest number that divides both 12 and 18?', s: '$6(2x-3)$.', v: V.same('12*x-18'), l: 2 },
      { q: 'Simplify: $5a-2b-(3a-4b)$', a: { e: '2*a+2*b' }, h: 'Change both signs in the second parentheses.', s: '$5a-2b-3a+4b=2a+2b$.', v: V.same('5*a-2*b-(3*a-4*b)'), l: 2 },
      { q: 'One side of a rectangle is $x$ cm, and the other is 5 cm longer. Write its perimeter.', a: { e: '4*x+10', f: 'sum' }, h: 'The other side is $x+5$.', s: '$2(x+x+5)=4x+10$.', v: V.same('x+x+x+5+x+5'), l: 2 }
    ] });

  T({ id: 'uravn', st, s, g, t: 'Linear equations', need: ['bukvy'], goal: 'Solve any equation where x is to the first power.',
    say: R`
An equation is a balanced scale. You can do **the same thing** to both sides, and it stays balanced. The goal is to get $x$ on its own.
$$2x+3=11$$
Take 3 off each side: $2x=8$. Halve both sides: $x=4$.

**Why the sign changes when you move a term.** There’s no magic here. We subtracted 3 from both sides: the $+3$ disappeared on the left, and a $-3$ appeared on the right. For short, people say “move it over and change the sign.”

**x on both sides.** $5x-7=2x+8$. Collect the x’s on the left and the numbers on the right: $5x-2x=8+7$, $3x=15$, $x=5$.

**Fractions:** get rid of them right away by multiplying the whole equation by the common denominator. For $\frac x3+\frac x2=5$, multiply by 6: $2x+3x=30$, $x=6$.

**Checking** takes 10 seconds and catches almost every mistake: put your answer into the **original** equation. $5\cdot 5-7=18$ and $2\cdot 5+8=18$. They match.

**Special cases.** If you end up with $0\cdot x=5$, there are no solutions: zero can’t turn into five. If you get $0\cdot x=0$, any number works.`,
    rule: R`Clear the fractions → expand the parentheses → x’s to the left, numbers to the right (changing signs) → combine like terms → divide by the number in front of $x$.`,
    ex: [{ q: '$3(x-2)-4=2(5-x)$', s: ['Parentheses: $3x-6-4=10-2x$, so $3x-10=10-2x$.', 'Move the terms: $3x+2x=10+10$.', '$5x=20$, $x=4$.', 'Check: $3\\cdot 2-4=2$ and $2\\cdot 1=2$.'], a: '$x=4$' }, { q: '$\\frac{x+1}{4}-\\frac{x-2}{6}=1$', s: ['Multiply everything by 12. $12\\div 4=3$ and $12\\div 6=2$, so $3(x+1)-2(x-2)=12$.', 'Watch the minus: $3x+3-2x+4=12$.', '$x+7=12$, $x=5$.'], a: '$x=5$' }],
    oops: ['Adding 3 in $-3x=12$ instead of dividing by $-3$. The answer is $x=-4$.', 'Multiplying by the denominator but forgetting the number that has no fraction.'],
    gen: [
      r => { const a = r.nz(-9, 9) || 2, x = r.nz(-9, 9), b = r.nz(-15, 15); const A = Math.abs(a) < 2 ? 3 : a; return { q: `$${poly([A, b])}=${A * x + b}$`, a: x, h: 'First move the number without x.', s: `$${poly([A, 0])}=${A * x + b}${sg(-b)}=${A * x}$, divide by $${A}$: $x=${x}$.`, v: a => Math.abs(A * a + b - (A * x + b)) < 1e-9 }; },
      r => { const x = r.nz(-9, 9), c = r.i(1, 5), a = c + r.i(2, 6), b = r.nz(-15, 15), d = (a - c) * x + b; return { q: `$${poly([a, b])}=${poly([c, d])}$`, a: x, h: 'x’s on one side, numbers on the other.', s: `$${poly([a - c, 0])}=${d}${sg(-b)}=${d - b}$, $x=${x}$.`, v: q => Math.abs(a * q + b - c * q - d) < 1e-9, l: 2 }; },
      r => { const x = r.nz(-8, 8), m = r.i(1, 4), k = m + r.i(1, 3), a = r.nz(-6, 6), c = k * (x + a) - m * x; return { q: `$${k}(${poly([1, a])})-${m === 1 ? '' : m}x=${c}$`, a: x, h: 'Expand the parentheses and combine like terms.', s: `$${poly([k, k * a])}${poly([-m, 0])}=${c}$, ${k - m > 1 ? `$${k - m}x=${c - k * a}$, ` : ''}$x=${x}$.`, v: q => Math.abs(k * (q + a) - m * q - c) < 1e-9, l: 2 }; },
      r => { const [p, q] = r.p([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [2, 4]]), L = lcm(p, q), x = L * r.nz(-3, 3); const S = x / p + x / q; return { q: `$${rawfr('x', p)}+${rawfr('x', q)}=${S}$`, a: x, h: `Multiply both sides by ${L}.`, s: `$${L / p}x+${L / q}x=${S * L}$, $${L / p + L / q}x=${S * L}$, $x=${x}$.`, v: z => Math.abs(z / p + z / q - S) < 1e-9, l: 2 }; }
    ],
    tasks: [
      { q: '$0.4x-1.2=0.8$', a: 5, h: 'Multiply everything by 10 to get rid of the decimals.', s: '$4x-12=8$, $4x=20$, $x=5$.', v: V1(x => .4 * x - 2) },
      { q: '$2(3x-1)=6x+5$. If there are no solutions, enter “none”.', a: [], h: 'Expand the parentheses and see what happens to the x’s.', s: '$6x-2=6x+5$, which means $0\\cdot x=7$. That’s impossible.', v: V.root(x => 2 * (3 * x - 1) - 6 * x - 5), l: 2 },
      { q: '$\\frac{2x-1}{3}-\\frac{x+2}{5}=2$', a: 41 / 7, h: 'Multiply by 15. The minus applies to the whole second fraction.', s: '$5(2x-1)-3(x+2)=30$, $10x-5-3x-6=30$, $7x=41$, $x=\\frac{41}{7}$.', v: V1(x => (2 * x - 1) / 3 - (x + 2) / 5 - 2), l: 3 },
      { q: '$7-(3x-2)=-2(x+4)$', a: 17, h: 'Both parentheses have a minus in front.', s: '$7-3x+2=-2x-8$, $9-3x=-2x-8$, $-x=-17$, $x=17$.', v: V1(x => 7 - (3 * x - 2) + 2 * (x + 4)), l: 2 },
      { q: 'For what $x$ are $5x-3$ and $2x+9$ equal?', a: 4, h: 'Set them equal to each other.', s: '$3x=12$, $x=4$.', v: V1(x => 5 * x - 3 - 2 * x - 9) }
    ] });
  function V1(f) { return a => Math.abs(f(a)) < 1e-9; }

  T({ id: 'uravmodul', st, s, g, t: 'Absolute value equations', need: ['modul', 'uravn'], goal: 'Solve absolute value equations using distance and using two cases.',
    say: R`
**Method 1: distance.** $|x-3|=5$ means “$x$ is at a distance of 5 from 3.” That gives you $8$ and $-2$ right away.

**Method 2: two cases.** An absolute value is 5 when what’s inside is $5$ or $-5$, and never otherwise. So
$$|2x-1|=7\quad\Rightarrow\quad 2x-1=7\ \text{ or }\ 2x-1=-7$$
These are two ordinary equations: $x=4$ or $x=-3$.
${fig.plot({ f: [x => Math.abs(2 * x - 1), () => 7], x: [-5, 6], y: [-1, 9], p: [[-3, 7, '−3', [-8, -8]], [4, 7, '4']], cap: 'The graph of |2x − 1| is a V. It reaches height 7 twice' })}
**How many solutions there can be.** Look at the V: a horizontal line above its vertex crosses it twice, a line level with the vertex touches it once, and a line below it never meets it. So:

- a positive number on the right: two solutions (if there’s something ordinary inside, like $x-3$ or $2x+1$, and not another absolute value);
- 0 on the right: one solution;
- a negative number on the right: no solutions.

**Get the absolute value on its own first.** $3|x+1|-4=8$: move the 4 and divide, $|x+1|=4$, and the solutions are $3$ and $-5$.

**If there’s an x on the right too**, like $|x-4|=2x+1$, solve both cases, but then **always check**. The right side has to be at least zero, and you don’t know that in advance. $x-4=2x+1$ gives $x=-5$, but then the right side is $-9$, so it doesn’t work. $x-4=-2x-1$ gives $x=1$: the right side is 3, the left is $|-3|=3$, so it works.`,
    rule: R`$|A|=b$: if $b>0$, then $A=b$ or $A=-b$; if $b=0$, then $A=0$; if $b<0$, there are no solutions. $|A|=|B|$: $A=B$ or $A=-B$.`,
    ex: [{ q: '$2|3x+1|-5=9$', s: ['Get the absolute value on its own: $2|3x+1|=14$, $|3x+1|=7$.', 'First case: $3x+1=7$, $x=2$.', 'Second case: $3x+1=-7$, $x=-\\frac83$.', 'Check the second one: $3\\cdot(-\\frac83)+1=-7$, and its absolute value is 7.'], a: '$x=2$ or $x=-\\frac83$' }, { q: '$|x-1|=|x+5|$', s: ['Think about the meaning: $x$ is equally far from $1$ and from $-5$. So it’s in the middle: $-2$.', 'Check: $|-3|=3$ and $|3|=3$.'], a: '$x=-2$' }],
    oops: ['Writing two cases before the absolute value is on its own: from $3|x|-4=8$ you can’t go straight to $3x-4=-8$.', 'Not checking the solutions when there’s an expression with x on the right.'],
    gen: [
      r => { const a = r.nz(-9, 9), d = r.i(1, 12); return { q: `$|x${sg(a)}|=${d}$`, a: [d - a, -d - a], h: `The distance from $x$ to $${-a}$ is ${d}.`, s: `$x${sg(a)}=${d}$ or $x${sg(a)}=-${d}$, so $x=${d - a}$ or $x=${-d - a}$.`, v: V.root(x => Math.abs(x + a) - d) }; },
      r => { const k = r.i(2, 5), b = r.nz(-9, 9), d = r.i(1, 14); return { q: `$|${poly([k, b])}|=${d}$`, a: [(d - b) / k, (-d - b) / k], h: `What’s inside can be $${d}$ or $-${d}$.`, s: `$${k}x=${d - b}$ or $${k}x=${-d - b}$. The answer is $${fr(d - b, k)}$ and $${fr(-d - b, k)}$.`, v: V.root(x => Math.abs(k * x + b) - d), l: 2 }; },
      r => { const k = r.i(2, 5), a = r.nz(-7, 7), d = r.i(0, 6), c = r.nz(-9, 9); return { q: `$${k}|x${sg(a)}|${sg(c)}=${k * d + c}$`, a: d ? [d - a, -d - a] : [-a], h: 'Get the absolute value on its own first.', s: `$|x${sg(a)}|=${d}$. ${d ? `The solutions are $${d - a}$ and $${-d - a}$.` : `An absolute value is zero in just one case: $x=${-a}$.`}`, v: V.root(x => k * Math.abs(x + a) - k * d), l: 2 }; }
    ],
    tasks: [
      { q: '$|5-2x|=3$', a: [1, 4], h: '$5-2x=3$ or $5-2x=-3$', s: '$2x=2$ or $2x=8$: $x=1$, $x=4$.', v: V.root(x => Math.abs(5 - 2 * x) - 3) },
      { q: '$|x+6|+4=1$. If there are no solutions, enter “none”.', a: [], h: 'Get the absolute value on its own and look at the right side.', s: '$|x+6|=-3$, which is impossible.', v: V.root(x => Math.abs(x + 6) + 3), l: 2 },
      { q: '$|x-3|=2x$', a: [1], h: 'Two cases, then a check: $2x$ can’t be negative.', s: '$x-3=2x$ gives $x=-3$; the right side is $-6$, so it doesn’t work. $x-3=-2x$ gives $x=1$: $|-2|=2$, so it works.', v: V.root(x => Math.abs(x - 3) - 2 * x), l: 3 },
      { q: '$|2x+1|=|x-4|$', a: [-5, 1], h: '$2x+1=x-4$ or $2x+1=-(x-4)$', s: '$x=-5$, or $3x=3$ and $x=1$.', v: V.root(x => Math.abs(2 * x + 1) - Math.abs(x - 4)), l: 3 },
      { q: '$||x|-2|=1$', a: [-3, -1, 1, 3], h: 'Start with the outer absolute value: $|x|-2=1$ or $-1$.', s: '$|x|=3$ or $|x|=1$. The solutions are $\\pm 3$ and $\\pm 1$.', v: V.root(x => Math.abs(Math.abs(x) - 2) - 1), l: 3 },
      { q: 'Two houses stand along a road. A store is at the 12 km mark, and both houses are 5 km from it. At which kilometer marks are the houses?', a: [7, 17], h: '$|x-12|=5$', s: '$x=17$ or $x=7$.', v: V.root(x => Math.abs(x - 12) - 5) }
    ] });

  T({ id: 'zaduravn', st, s, g, t: 'Word problems with equations', need: ['uravn', 'zadachi4', 'procent'], goal: 'Turn words into an equation step by step.',
    say: R`
The hard part of a word problem isn’t the arithmetic. It’s translating from everyday language into equations. Do it one phrase at a time.

- **What to call $x$.** Pick the quantity that makes the others easiest to write. It’s usually the smaller one.
- **Write the rest in terms of $x$.** “5 more” is $x+5$. “3 times as many” is $3x$. “20% of” is $0.2x$. If there are 40 in total and the first is $x$, then the second is $40-x$.
- **Find what’s equal.** Look for words like “in total,” “together,” “the same,” “became equal,” “this many more than.” They’re your $=$ sign.
- **Solve it and answer the question.** The question may not be about $x$.

Example. *Two groups have 58 students, and the first has 6 more than the second. How many are in each?* The second is $x$, the first is $x+6$. Together: $x+x+6=58$, $x=26$. The answer: 32 and 26.
${fig.model({ rows: [['second', [5, 'x']], ['first', [5, 'x'], [1.3, '6', 1]]] })}
**A table helps** with motion, shopping, work and mixtures. It has three columns: “per unit,” “how many” and “total.” You fill in two of them and get the third by multiplying.

**Ages.** In 5 years **both** the father and the son will be 5 years older.`,
    rule: 'Name the unknown → write the rest → find what equals what → solve → check against the story, not against the equation.',
    ex: [{ q: 'A father is 41 and his son is 9. In how many years will the father be three times as old as his son?', s: ['Say $x$ years pass: the father is $41+x$, the son is $9+x$.', 'Three times as old: $41+x=3(9+x)$.', '$41+x=27+3x$, $14=2x$, $x=7$.', 'Check: 48 and 16, $48=3\\cdot 16$.'], a: 'in 7 years' }, { q: 'How much water should you add to 200 g of a 15% salt solution to make it 10%?', s: ['The amount of salt doesn’t change: $200\\cdot 0.15=30$ g.', 'Add $x$ g of water. Now there are $200+x$ g of solution, and 10% of that is salt.', '$0.1(200+x)=30$, $200+x=300$, $x=100$.'], a: '100 g' }],
    oops: ['Giving “6 more” to the wrong one. Read the phrase again with numbers in it: 32 is 6 more than 26.', 'Finding $x$ and forgetting that the question was about something else.'],
    gen: [
      r => { const d = r.i(2, 20), x = r.i(10, 50); return { q: `Two numbers add up to ${2 * x + d}, and one is ${d} more than the other. Find the smaller one.`, a: x, h: `The smaller is $x$, the larger is $x+${d}$.`, s: `$2x+${d}=${2 * x + d}$, $2x=${2 * x}$, $x=${x}$.`, v: (2 * x + d - d) / 2 }; },
      r => { const k = r.i(2, 5), x = r.i(4, 15), m = r.i(1, 4), T0 = x + k * x + m; return { q: `The first crate holds ${k} times as many kilograms of apples as the second, and the third holds ${m} kg. In total there are ${T0} kg. How many kilograms are in the second crate?`, a: x, u: 'kg', h: `The second is $x$, the first is $${k}x$.`, s: `$x+${k}x+${m}=${T0}$, $${k + 1}x=${T0 - m}$, $x=${x}$.`, v: (T0 - m) / (k + 1), l: 2 }; },
      r => { const c = r.i(4, 12), m = r.i(3, 10), p = r.p([100, 200, 500]), q = r.p([20, 50]); return { q: `A wallet holds ${c + m} coins and bills, some worth ${p} tenge and the rest worth ${q}. That’s ${c * p + m * q} ₸ in total. How many are worth ${p}?`, a: c, h: `Say there are $x$ of them. Then there are $${c + m}-x$ worth ${q}.`, s: `$${p}x+${q}(${c + m}-x)=${c * p + m * q}$, $${p - q}x=${c * (p - q)}$, $x=${c}$.`, v: (c * p + m * q - q * (c + m)) / (p - q), l: 2 }; },
      r => { const v1 = r.i(5, 8) * 10, d = r.i(1, 3) * 10, t = r.i(2, 5); return { q: `A bus took ${t + 1} h for a trip. A car covered the same distance in ${t} h because it was ${d} km/h faster. Find the speed of the bus.`, a: d * t, u: 'km/h', h: 'The distances are equal.', s: `$${t + 1}x=${t}(x+${d})$, $x=${d * t}$.`, v: z => Math.abs((t + 1) * z - t * (z + d)) < 1e-9, l: 3 }; }
    ],
    tasks: [
      { q: 'Three consecutive numbers add up to 87. Find the largest.', a: 30, h: 'Call the middle one $x$.', s: '$(x-1)+x+(x+1)=3x=87$, $x=29$, so the largest is 30.', v: 87 / 3 + 1, l: 2 },
      { q: 'A test has 40 questions. A right answer is worth +3, a wrong one −1. A student answered every question and scored 84. How many answers were right?', a: 31, h: '$x$ right, $40-x$ wrong.', s: '$3x-(40-x)=84$, $4x=124$, $x=31$.', v: (84 + 40) / 4, l: 2 },
      { q: 'After a 12% raise, a salary is 336,000 ₸. What was it before?', a: 300000, u: '₸', h: '$1.12x$', s: '$1.12x=336000$, $x=300000$.', v: 336000 / 1.12, l: 2 },
      { q: 'A group was going to travel in several 30-seat buses, but 12 people didn’t fit. They took the same number of 34-seat buses instead: everyone got a seat, and 4 seats stayed empty. How many people are in the group?', a: 132, h: 'The number of buses is $x$. Write the number of people in two ways.', s: '$30x+12=34x-4$, $x=4$, so there are $30\\cdot 4+12=132$ people.', v: 30 * 4 + 12 === 34 * 4 - 4 ? 132 : 0, l: 3 },
      { q: 'How many grams of a 40% solution should you add to 300 g of a 10% solution to get a 20% one?', a: 150, u: 'g', h: 'Count the pure substance before and after.', s: '$30+0.4x=0.2(300+x)$, $0.2x=30$, $x=150$.', v: z => Math.abs((30 + .4 * z) / (300 + z) - .2) < 1e-9, l: 3 }
    ] });

  T({ id: 'neravn', st, s, g, t: 'Linear inequalities and intervals', need: ['uravn'], goal: 'Solve inequalities and write the answer correctly in interval notation.',
    say: R`
Solving an inequality means finding **all** the numbers that work. There are usually infinitely many, so the answer is an interval.

You solve it almost like an equation: $2x+3<11$, $2x<8$, $x<4$.
${fig.line({ x: [-3, 8], seg: [[-99, 4, 0, 0]], cap: 'x < 4: an open circle, 4 isn’t included' })}
**There’s one difference.** If you multiply or divide by a **negative** number, the sign flips. Here’s why: $2<5$, but $-2>-5$. Multiplying by a negative is a mirror: left becomes right.

For $-3x\ge 12$, divide by $-3$ and flip the sign: $x\le -4$.

**How to write intervals:**
${fig.table({ h: ['Inequality', 'Interval', 'Endpoints'], r: [['$x>2$', '$(2;\\infty)$', '2 not included'], ['$x\\ge 2$', '$[2;\\infty)$', '2 included'], ['$-1<x\\le 5$', '$(-1;5]$', 'left no, right yes'], ['$x<3$', '$(-\\infty;3)$', '3 not included']] })}
Square bracket: the number is included. Round bracket: it isn’t. Infinity always gets a round bracket, because you can never reach it.

**A system** of two inequalities asks for numbers that satisfy **both**. Draw both on one number line and take the overlap. $x>1$ and $x\le 6$ together give $(1;6]$.`,
    rule: R`When you divide by a negative number, flip the sign. A system (“and”) is an intersection. An “or” is a union, $\cup$.`,
    ex: [{ q: '$5-2(x-1)\\le 13$', s: ['Parentheses: $5-2x+2\\le 13$, so $7-2x\\le 13$.', '$-2x\\le 6$.', 'Divide by $-2$ and flip the sign: $x\\ge -3$.', 'Check with 0: $5+2=7\\le 13$ is true, and 0 really is greater than $-3$.'], a: '$[-3;\\infty)$' }, { q: 'Solve the system: $2x-1>3$ and $10-x\\ge 4$', s: ['First: $x>2$.', 'Second: $-x\\ge -6$, $x\\le 6$.', 'The overlap: greater than 2 and at most 6.'], a: '$(2;6]$' }],
    oops: ['Forgetting to flip the sign when dividing by a negative.', 'Flipping the inequality when moving a term. Moving a term changes that term’s sign, not the inequality sign.'],
    gen: [
      r => { const a = r.i(2, 7), x = r.i(-8, 8), b = r.nz(-12, 12), k = r.i(0, 3), S = ['<', '>', '\\le', '\\ge'][k]; const i = [`(-∞;${x})`, `(${x};∞)`, `(-∞;${x}]`, `[${x};∞)`][k]; const F = [(p, q) => p < q - 1e-9, (p, q) => p > q + 1e-9, (p, q) => p <= q + 1e-9, (p, q) => p >= q - 1e-9][k]; return { q: `$${poly([a, b])}${S}${a * x + b}$`, a: { i }, h: 'Solve it like an equation, then write the interval.', s: `$${a}x${S}${a * x}$, $x${S}${x}$.`, v: V.ineq(z => F(a * z + b, a * x + b)) }; },
      r => { const a = r.i(2, 7), x = r.i(-8, 8), b = r.nz(-12, 12), k = r.i(0, 3), S = ['<', '>', '\\le', '\\ge'], F = [(p, q) => p < q - 1e-9, (p, q) => p > q + 1e-9, (p, q) => p <= q + 1e-9, (p, q) => p >= q - 1e-9][k]; const j = [1, 0, 3, 2][k]; return { q: `$${b}-${a}x${S[k]}${b - a * x}$`, a: { i: [`(-∞;${x})`, `(${x};∞)`, `(-∞;${x}]`, `[${x};∞)`][j] }, h: 'At the end you divide by a negative number. What happens to the sign?', s: `$-${a}x${S[k]}${-a * x}$, divide by $-${a}$ and flip the sign: $x${S[j]}${x}$.`, v: V.ineq(z => F(b - a * z, b - a * x)), l: 2 }; },
      r => { const p = r.i(-7, 3), q = p + r.i(2, 8), a = r.i(2, 4), b = r.nz(-6, 6), c = r.i(1, 9); return { q: R`Solve the system: $\begin{cases}${poly([a, b])}>${a * p + b}\\ ${c}-x\ge ${c - q}\end{cases}$`, a: { i: `(${p};${q}]` }, h: 'Solve each one separately and find the overlap.', s: `First: $x>${p}$. Second: $x\\le ${q}$. Together: $(${p};\\ ${q}]$.`, v: V.ineq(z => a * z + b > a * p + b + 1e-9 && c - z >= c - q - 1e-9), l: 2 }; }
    ],
    tasks: [
      { q: 'How many integer solutions does $-3\\le x<4$ have?', a: 7, h: '$-3$ is included, 4 isn’t.', s: '$-3,-2,-1,0,1,2,3$.', v: [-3, -2, -1, 0, 1, 2, 3].length },
      { q: 'A taxi charges 500 ₸ to get in and 120 ₸ per kilometer. You have 2,000 ₸. How many full kilometers can you go?', a: 12, u: 'km', h: '$500+120x\\le 2000$', s: '$120x\\le 1500$, $x\\le 12.5$, so 12 full kilometers.', v: Math.floor((2000 - 500) / 120), l: 2 },
      { q: '$\\frac{x-1}{2}-\\frac{x}{3}>1$', a: { i: '(9;∞)' }, h: 'Multiply by 6. It’s a positive number.', s: '$3x-3-2x>6$, $x>9$.', v: V.ineq(x => (x - 1) / 2 - x / 3 > 1 + 1e-9), l: 2 },
      { q: 'Solve: $-5<2x+1\\le 7$', a: { i: '(-3;3]' }, h: 'Do the same thing to all three parts at once.', s: '$-6<2x\\le 6$, $-3<x\\le 3$.', v: V.ineq(x => 2 * x + 1 > -5 + 1e-9 && 2 * x + 1 <= 7 + 1e-9), l: 2 },
      { q: '$|x|\\le 3$. Write it as an interval.', a: { i: '[-3;3]' }, h: 'The distance to zero is at most 3.', s: 'From $-3$ to 3, endpoints included.', v: V.ineq(x => Math.abs(x) <= 3 + 1e-9), l: 2 }
    ] });

  T({ id: 'koord', st, s, g, t: 'The coordinate plane and graphs', need: ['minus'], goal: 'Read and draw graphs like a map.',
    say: R`
Two number lines crossing each other give every point an address. First go along the horizontal ($x$), then along the vertical ($y$). The point $(3;-2)$ is three to the right and two down.
${fig.plot({ x: [-5, 5], y: [-4, 4], p: [[3, -2, 'A(3; −2)', [-6, 18]], [-2, 3, 'B(−2; 3)'], [0, 2, 'C(0; 2)'], [-4, -1, 'D(−4; −1)', [2, 18]]] })}
The order matters: $(3;-2)$ and $(-2;3)$ are different places. Points on the $x$-axis have $y=0$, and points on the $y$-axis have $x=0$.

**A graph** shows how one thing depends on another, like distance from home over time. You can read everything from it without formulas:
${fig.plot({ f: [], s: [[0, 0, 2, 120], [2, 120, 3, 120], [3, 120, 5, 0]], x: [0, 5.4], y: [0, 140], sq: false, dy: 40, dx: 1, xn: 'h', yn: 'km', p: [[2, 120, 'arrived', [-8, -4]], [3, 120, 'heads back', [8, -4]]] })}
- going up: moving away from home;
- flat: not moving;
- going down: coming back;
- **the steeper, the faster**. On the way there $120\div 2=60$ km/h, and on the way back it’s also $120\div 2=60$ km/h.`,
    rule: 'Point (x; y): first right or left, then up or down. The steepness of a distance graph is the speed.',
    ex: [{ q: 'Reflect the point $M(-3;4)$ across the $y$-axis. What point do you get?', s: ['The mirror is vertical, so the height stays the same: $y=4$.', 'Right and left swap: $x=3$.'], a: '$(3;4)$' }],
    oops: ['Mixing up the order of the coordinates.', 'Reading a flat part of a distance graph as “driving steadily.” It actually means standing still.'],
    gen: [
      r => { const a = r.nz(-7, 7), b = r.nz(-7, 7), k = r.i(0, 2); return { q: `Reflect the point $A(${a};${b})$ ${['across the $x$-axis', 'across the $y$-axis', 'through the origin'][k]}. What point do you get? Enter both coordinates.`, a: { p: [[a, -b], [-a, b], [-a, -b]][k] }, h: ['The height changes.', 'Right and left swap.', 'The point goes to the other side of the origin, the same distance away. What happens to the sign of each coordinate?'][k], s: `$(${[[a, -b], [-a, b], [-a, -b]][k].join(';\\ ')})$.`, v: q => k === 0 ? q.p[0] === a && q.p[1] + b === 0 : k === 1 ? q.p[1] === b && q.p[0] + a === 0 : q.p[0] + a === 0 && q.p[1] + b === 0 }; },
      r => { const a = r.i(-6, 0), b = r.i(1, 7), c = r.i(-5, 5), h = r.i(0, 1); return { q: `Find the length of the segment between $(${h ? c : a};${h ? a : c})$ and $(${h ? c : b};${h ? b : c})$.`, a: b - a, h: 'One coordinate is the same, so the segment runs along an axis.', s: `$|${b}-${pr(a)}|=${b - a}$.`, v: Math.hypot(b - a, 0) }; }
    ],
    tasks: [
      { q: 'Which quadrant is the point $(-5;-1)$ in?', opts: ['the third, bottom left', 'the first, top right', 'the second, top left', 'the fourth, bottom right'], h: 'Left and down.', s: 'Quadrants are counted counterclockwise from the top right. Bottom left is the third.', v: -5 < 0 && -1 < 0 },
      { q: `Look at the graph: for how many minutes did the car stand still?${fig.plot({ s: [[0, 0, 30, 30], [30, 30, 50, 30], [50, 30, 80, 80]], x: [0, 90], y: [0, 88], sq: false, dx: 10, dy: 20, xn: 't', yn: 'km' })}`, a: 20, u: 'min', h: 'Find the flat part.', s: 'From minute 30 to minute 50: 20 minutes.', v: 50 - 30 },
      { q: `Same graph: what’s the speed on the last part, in km/h?${fig.plot({ s: [[0, 0, 30, 30], [30, 30, 50, 30], [50, 30, 80, 80]], x: [0, 90], y: [0, 88], sq: false, dx: 10, dy: 20, xn: 't', yn: 'km' })}`, a: 100, u: 'km/h', h: 'How many kilometers did the car cover in those 30 minutes?', s: 'It went from 30 to 80 km, which is 50 km in 30 minutes. In an hour that’s 100 km.', v: (80 - 30) / (80 - 50) * 60, l: 2 },
      { q: 'Three vertices of a rectangle are $(1;1)$, $(6;1)$, $(6;4)$. Find the fourth.', a: { p: [1, 4] }, h: 'Draw it. The sides run along the axes.', s: 'It’s above $(1;1)$ at height 4: $(1;4)$.', v: q => 1 + 6 === 6 + q.p[0] && 1 + 4 === 1 + q.p[1], l: 2 },
      { q: 'Find the area of the rectangle with vertices $(-2;-1)$, $(4;-1)$, $(4;3)$, $(-2;3)$', a: 24, h: 'Find the lengths of the sides.', s: '$4-(-2)=6$, $3-(-1)=4$, $6\\cdot 4=24$.', v: 6 * 4, l: 2 }
    ] });

  T({ id: 'krug', st, s: 'Geometry', g, t: 'Circles', need: ['desyat', 'ploshad4'], goal: 'Find out where the number π comes from.',
    say: R`
Wrap a string around any wheel and lay it along the diameter. The diameter fits a little more than three times. **Always**, for a coin and for a Ferris wheel. That number is $\pi\approx 3.14$.

So the circumference is $C=\pi d$, and since $d=2r$, we get $C=2\pi r$.
${fig.geo({ p: { O: [0, 0], A: [2, 0], B: [-2, 0] }, c: [['O', 2]], s: ['AB'], t: [[1, .28, 'r'], [-1, .28, 'r']], hide: ['A', 'B'] })}
**Why the area is $\pi r^2$.** Cut the circle into thin slices, like a pizza, and lay them side by side, pointing up and down in turn. You get almost a rectangle: its height is $r$, and its width is half the circumference, $\pi r$. The area is $r\cdot\pi r=\pi r^2$.

**Don’t mix them up:** length is measured in centimeters, so it has $r$ to the first power. Area is measured in square centimeters, so it has $r^2$.

Double the radius, and the circumference doubles, but the area becomes **four times** larger. That’s why one 40 cm pizza is bigger than two 25 cm pizzas: $20^2=400$ against $2\cdot 12.5^2=312.5$.

The decimal digits of $\pi$ never end, so an exact answer keeps the letter: $C=6\pi$. Round only if you’re asked to.`,
    rule: R`$C=2\pi r=\pi d$, $\quad S=\pi r^2$, $\quad\pi\approx 3.14$`,
    ex: [{ q: 'A wheel has a diameter of 60 cm. How many meters will a car travel in 100 turns of the wheel? Use $\\pi\\approx 3.14$.', s: ['In one turn, the wheel covers its circumference: $3.14\\cdot 60=188.4$ cm.', 'In 100 turns: 18,840 cm, which is 188.4 m.'], a: '188.4 m' }],
    oops: ['Using the diameter instead of the radius in $\\pi r^2$.', 'Calculating $\\pi r^2$ as $(\\pi r)^2$. Only the radius is squared.'],
    gen: [
      r => { const a = r.i(2, 15); return { q: `The radius of a circle is ${a} cm. Find its circumference. Write the answer with π.`, a: 2 * a * Math.PI, h: '$C=2\\pi r$', s: `$2\\pi\\cdot ${a}=${2 * a}\\pi$.`, v: Math.PI * (a + a) }; },
      r => { const a = r.i(2, 15); return { q: `The diameter of a circle is ${2 * a} cm. Find its area. Write the answer with π.`, a: a * a * Math.PI, h: 'Find the radius first.', s: `$r=${a}$, $S=\\pi\\cdot ${a}^2=${a * a}\\pi$.`, v: Math.PI * (2 * a) ** 2 / 4, l: 2 }; }
    ],
    tasks: [
      { q: 'The circumference of a circle is $18\\pi$ cm. Find its radius.', a: 9, u: 'cm', h: '$2\\pi r=18\\pi$', s: '$r=9$.', v: 18 / 2 },
      { q: 'The area of a circle is $49\\pi$. Find its circumference.', a: 14 * Math.PI, h: 'Radius first.', s: '$r^2=49$, $r=7$, $C=14\\pi$.', v: 2 * Math.PI * Math.sqrt(49), l: 2 },
      { q: 'A round flower bed has a radius of 3 m, with a path 1 m wide around it. What’s the area of the path, written with π?', a: 7 * Math.PI, h: 'The big circle minus the small one.', s: '$16\\pi-9\\pi=7\\pi$.', v: Math.PI * (4 * 4 - 3 * 3), l: 2 },
      { q: 'The radius is made 3 times longer. How many times larger does the area of the circle get?', a: 9, h: 'The area depends on the square of the radius.', s: '$3^2=9$.', v: 3 ** 2, l: 2 },
      { q: 'A wheel makes 500 turns over 1 km. Find its diameter in centimeters, using $\\pi\\approx 3.14$. Round to a whole number.', a: 64, eps: .5, u: 'cm', h: 'How many centimeters does it cover in one turn?', s: '$100\\,000\\div 500=200$ cm, $200\\div 3.14\\approx 63.7\\approx 64$.', v: 200 / 3.14, l: 3 }
    ] });
})();
