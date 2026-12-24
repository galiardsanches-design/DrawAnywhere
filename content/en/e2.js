(function () {
  const { num, gcd, lcm, fr, rawfr, rd } = M;
  const st = 'e2', s = 'Arithmetic', g = 5;
  const cop = (r, lo, hi) => { let q = r.i(lo, hi), p; do p = r.i(1, q - 1); while (gcd(p, q) > 1); return [p, q]; };

  T({ id: 'delimost', st, s, g, t: 'Divisibility, GCD and LCM', need: ['stolbik'], goal: 'Quickly spot what a number divides by. Without this, simplifying fractions is hard.',
    say: R`
One number is divisible by another if there’s no remainder. You can check without actually dividing:

- by **2**: the last digit is even;
- by **5**: the last digit is 0 or 5; by **10**: the last digit is 0;
- by **3**: the sum of the digits is divisible by 3; by **9**: the sum of the digits is divisible by 9;
- by **4**: the last two digits form a number divisible by 4.

**Why the digit sum works.** $100=99+1$, $10=9+1$. So $471=4\cdot 99+7\cdot 9+(4+7+1)$. The first two pieces are always divisible by 9, so everything depends on the sum of the digits: 12. It’s divisible by 3 but not by 9.

A **prime number** is greater than 1 and is divisible only by 1 and itself: 2, 3, 5, 7, 11, 13… Every other number greater than 1 is built from primes, like bricks: $60=2\cdot 2\cdot 3\cdot 5$. A number always has the same set of bricks.

The **GCD** (greatest common divisor) is the product of all the bricks two numbers share. If they share none, the GCD is 1. The **LCM** (least common multiple) is the smallest number divisible by both: multiply together a set with enough bricks to build either one.
${fig.table({ h: ['', '24', '60'], r: [['bricks', '$2\\cdot2\\cdot2\\cdot3$', '$2\\cdot2\\cdot3\\cdot5$'], ['GCD, shared', '$2\\cdot2\\cdot3=12$', ''], ['LCM, enough for both', '$2\\cdot2\\cdot2\\cdot3\\cdot5=120$', '']] })}
You need the GCD to **simplify fractions** and the LCM to **add fractions**.`,
    rule: R`GCD$(a,b)\cdot$LCM$(a,b)=a\cdot b$. To check for 3 or 9, use the sum of the digits.`,
    ex: [{ q: 'Find the GCD and LCM of 18 and 30.', s: ['$18=2\\cdot 3\\cdot 3$, $30=2\\cdot 3\\cdot 5$.', 'Shared bricks: $2\\cdot 3=6$. That’s the GCD.', 'LCM: take 18 and add what’s missing for 30, which is 5: $18\\cdot 5=90$.', 'Check: $6\\cdot 90=540=18\\cdot 30$.'], a: 'GCD = 6, LCM = 90' }],
    oops: ['Calling 1 a prime number. A prime has exactly two divisors, and 1 has only one.', 'Mixing up GCD and LCM. The GCD is never bigger than the smaller number, and the LCM is never smaller than the larger one.'],
    gen: [
      r => { const d = r.i(2, 12), [p, q] = cop(r, 3, 9); return { q: `Find the GCD of ${d * p} and ${d * q}.`, a: d, h: 'Break both numbers into prime factors and take the shared ones.', s: `$${d * p}=${d}\\cdot ${p}$, $${d * q}=${d}\\cdot ${q}$, and ${p} and ${q} have no factors in common. The GCD is ${d}.`, v: (() => { let m = 1; for (let i = 1; i <= d * p; i++) if (d * p % i === 0 && d * q % i === 0) m = i; return m; })() }; },
      r => { const d = r.i(1, 6), [p, q] = cop(r, 3, 9); return { q: `Find the LCM of ${d * p} and ${d * q}.`, a: d * p * q, h: `Go through the multiples of the larger number: ${d * q}, ${d * q * 2}, … until one is divisible by ${d * p}.`, s: `$${d * q}\\cdot ${p}=${d * p * q}$ is divisible by both ${d * p} and ${d * q}. No smaller number works.`, v: (() => { let m = d * q; while (m % (d * p)) m += d * q; return m; })() }; },
      r => { const k = r.p([3, 9]), a = r.i(100, 999), o = a % k; return { q: `What’s the smallest digit you can write at the right end of ${a} to make a number divisible by ${k}?`, a: (k - [...String(a)].reduce((x, y) => x + +y, 0) % k) % k, h: 'Find the sum of the digits. How much more do you need to reach a multiple?', s: `The digits of ${a} add up to ${[...String(a)].reduce((x, y) => x + +y, 0)}. Bring that up to the nearest multiple of ${k}.`, v: (() => { for (let i = 0; i < 10; i++) if ((a * 10 + i) % k === 0) return i; })(), l: 2 }; }
    ],
    tasks: [
      { q: 'Which of these numbers is divisible by both 2 and 9?', opts: ['$4\\,518$', '$4\\,517$', '$2\\,348$', '$6\\,302$'], h: 'The number must be even, and its digit sum must be a multiple of 9.', s: '$4+5+1+8=18$, and the last digit is even.', v: 4518 % 18 === 0 && 4517 % 18 > 0 && 2348 % 18 > 0 && 6302 % 18 > 0 },
      { q: 'You have 48 pens and 36 notebooks. What’s the largest number of identical sets you can make with nothing left over?', a: 12, h: 'The number of sets has to divide both 48 and 36.', s: 'GCD(48, 36) = 12. Each set has 4 pens and 3 notebooks.', v: gcd(48, 36), l: 2 },
      { q: 'One bus comes every 12 minutes, another every 18. They’ve both just arrived together. In how many minutes will that happen again?', a: 36, u: 'min', h: 'You need a time that’s a multiple of both 12 and 18.', s: 'LCM(12, 18) = 36.', v: lcm(12, 18), l: 2 },
      { q: 'How many prime numbers are there between 20 and 40?', a: 4, h: 'Write out the odd numbers and cross out the multiples of 3, 5 and 7.', s: '23, 29, 31, 37.', v: [...Array(19)].map((_, i) => 21 + i).filter(n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }).length, l: 2 }
    ] });

  T({ id: 'drobi', st, s, g, t: 'What a fraction is. Simplifying', need: ['delimost'], goal: 'See a fraction as a number, not as two numbers with a line between them.',
    say: R`
$\frac34$ means a whole was cut into 4 equal parts and you took 3. The bottom number (the **denominator**) tells you how many parts to cut it into. The top number (the **numerator**) tells you how many you took.

There’s a second meaning: a fraction is a division. $\frac34=3\div 4$. Three pizzas shared among four people gives $\frac34$ each.

**Why you can simplify a fraction.** Look at the bars. The same amount is shaded, it’s just cut into smaller pieces.
${fig.bars({ rows: [[3, 4], [6, 8], [9, 12]] })}
Cut every piece in two: now there are twice as many parts, and you’ve taken twice as many too. The amount hasn’t changed. So you can multiply or divide the top and bottom by the same number: $\frac{6}{8}=\frac{6\div 2}{8\div 2}=\frac34$.

**Comparing.** If the denominators are the same, the fraction with the larger numerator is larger: $\frac58>\frac38$. If the numerators are the same, it’s the other way around: $\frac35>\frac37$, because a fifth is bigger than a seventh. Otherwise, use a common denominator.

**Improper fractions and mixed numbers.** Take $\frac{17}{5}$: 17 holds 3 full fives with 2 left over, so it’s $3\frac25$. To go back: $3\cdot 5+2=17$.`,
    rule: R`$\frac ab=\frac{a\cdot k}{b\cdot k}$ if $k\ne 0$. To simplify completely, divide the top and bottom by their GCD.`,
    ex: [{ q: 'Which is larger: $\\frac58$ or $\\frac7{12}$?', s: ['Common denominator: LCM(8, 12) = 24.', '$\\frac58=\\frac{15}{24}$, $\\frac7{12}=\\frac{14}{24}$.', '$15>14$.'], a: '$\\frac58>\\frac7{12}$' }],
    oops: ['Canceling terms of a sum: in $\\frac{3+5}{3}$ you can’t cancel the 3s. You can only cancel factors.', 'Thinking that $\\frac18>\\frac15$ because 8 is bigger than 5.'],
    gen: [
      r => { const [p, q] = cop(r, 3, 12), k = r.i(2, 9); return { q: `Simplify $${rawfr(p * k, q * k)}$ completely.`, a: p / q, h: 'What number divides both the top and the bottom? Start with 2, 3, 5.', s: `Divide both numbers by ${k}: $${rawfr(p * k, q * k)}=${rawfr(p, q)}$.`, v: (p * k) / (q * k) }; },
      r => { const q = r.i(3, 9), w = r.i(2, 9), p = r.i(1, q - 1); return { q: `Write $${w}${rawfr(p, q)}$ as an improper fraction. Enter the numerator if the denominator is ${q}.`, a: w * q + p, h: `How many parts of size $\\frac1{${q}}$ are in ${w} wholes?`, s: `$${w}\\cdot ${q}+${p}=${w * q + p}$.`, v: Math.round((w + p / q) * q) }; },
      r => { const [a, b] = cop(r, 3, 11); let c, d; do[c, d] = cop(r, 3, 11); while (a * d === b * c); const big = a * d > b * c; return { q: 'Which fraction is larger?', opts: big ? [`$${rawfr(a, b)}$`, `$${rawfr(c, d)}$`] : [`$${rawfr(c, d)}$`, `$${rawfr(a, b)}$`], h: 'Use a common denominator, or compare each one with a half.', s: `$${rawfr(a, b)}=${rawfr(a * d, b * d)}$, $${rawfr(c, d)}=${rawfr(c * b, b * d)}$.`, v: (big ? a / b > c / d : c / d > a / b), l: 2 }; }
    ],
    tasks: [
      { q: 'What fraction of an hour is 25 minutes? Simplify your answer.', a: 5 / 12, h: 'An hour has 60 minutes.', s: '$\\frac{25}{60}=\\frac{5}{12}$.', v: 25 / 60 },
      { q: 'A class has 28 students, and 12 of them are women. What fraction of the class are men?', a: 4 / 7, h: 'First find the number of men.', s: 'There are 16 men. $\\frac{16}{28}=\\frac47$.', v: (28 - 12) / 28 },
      { q: 'Write $\\frac{47}{6}$ as a mixed number. Type it like this: 2 1/3.', a: 47 / 6, h: 'How many times does 6 fit into 47?', s: '$47=6\\cdot 7+5$, so it’s $7\\frac56$.', v: 7 + 5 / 6 },
      { q: 'Which fraction is exactly halfway between $\\frac13$ and $\\frac12$ on the number line?', a: 5 / 12, h: 'Write both with a denominator of 12.', s: '$\\frac13=\\frac4{12}$, $\\frac12=\\frac6{12}$. Halfway between them is $\\frac5{12}$.', v: (1 / 3 + 1 / 2) / 2, l: 3 }
    ] });

  T({ id: 'drobplus', st, s, g, t: 'Adding and subtracting fractions', need: ['drobi'], goal: 'See why you need a common denominator, and add without mistakes.',
    say: R`
$\frac27+\frac37=\frac57$. It’s like “two apples plus three apples”: the parts are the same size, so you add how many there are. The denominator doesn’t change, because the size of a part is still the same.

But you can’t add $\frac12+\frac13$ this way: halves and thirds are different sizes. You need to cut both into pieces of the same size.
${fig.bars({ rows: [[1, 2, '1/2 = 3/6'], [1, 3, '1/3 = 2/6'], [5, 6, '5/6']] })}
The pieces that fit into both a half and a third are sixths: 6 is divisible by 2 and by 3. So the common denominator is the LCM of the denominators.

Here’s what to do:
- find a common denominator;
- see how many times larger each denominator became, and multiply its numerator by the same number;
- add or subtract the numerators;
- simplify if you can.

**Mixed numbers:** handle the parts separately, wholes with wholes and fractions with fractions. If the fraction part is too small to subtract from, trade in a whole: $5\frac14-2\frac34=4\frac54-2\frac34=2\frac24=2\frac12$.`,
    rule: R`$\frac ac+\frac bc=\frac{a+b}{c}$. If the denominators are different, find a common one first.`,
    ex: [{ q: '$\\frac56-\\frac38$', s: ['LCM(6, 8) = 24.', '$\\frac56=\\frac{20}{24}$ (multiplied by 4), $\\frac38=\\frac9{24}$ (multiplied by 3).', '$\\frac{20}{24}-\\frac9{24}=\\frac{11}{24}$. It can’t be simplified.'], a: '$\\frac{11}{24}$' }, { q: '$2\\frac13+1\\frac56$', s: ['Wholes: $2+1=3$.', 'Fractions: $\\frac13+\\frac56=\\frac26+\\frac56=\\frac76=1\\frac16$.', 'Together: $3+1\\frac16=4\\frac16$.'], a: '$4\\frac16$' }],
    oops: ['Adding top to top and bottom to bottom: $\\frac12+\\frac13\\ne\\frac25$. Check it: $\\frac25$ is less than a half, but the sum has to be more than a half.'],
    gen: [
      r => { const q = r.i(5, 15), a = r.i(1, q - 2), b = r.i(1, q - 1 - a); return { q: `$${rawfr(a, q)}+${rawfr(b, q)}$`, a: (a + b) / q, h: 'The parts are the same size. Add the numerators and check whether you can simplify.', s: `$${rawfr(a + b, q)}${gcd(a + b, q) > 1 ? '=' + fr(a + b, q) : ''}$.`, v: a / q + b / q }; },
      r => { const [a, b] = cop(r, 2, 9); let c, d; do[c, d] = cop(r, 2, 9); while (d === b); const L = lcm(b, d); return { q: `$${rawfr(a, b)}+${rawfr(c, d)}$`, a: (a * L / b + c * L / d) / L, h: `The common denominator is ${L}.`, s: `$${rawfr(a * L / b, L)}+${rawfr(c * L / d, L)}=${rawfr(a * L / b + c * L / d, L)}${gcd(a * L / b + c * L / d, L) > 1 ? '=' + fr(a * L / b + c * L / d, L) : ''}$.`, v: a / b + c / d, l: 2 }; },
      r => { let a, b, c, d; do { [a, b] = cop(r, 3, 10); [c, d] = cop(r, 3, 10); } while (d === b || c / d >= a / b); const L = lcm(b, d), n = a * L / b - c * L / d; return { q: `$${rawfr(a, b)}-${rawfr(c, d)}$`, a: n / L, h: `Write both with a denominator of ${L}.`, s: `$${rawfr(a * L / b, L)}-${rawfr(c * L / d, L)}=${rawfr(n, L)}${gcd(n, L) > 1 ? '=' + fr(n, L) : ''}$.`, v: a / b - c / d, l: 2 }; }
    ],
    tasks: [
      { q: 'You used $\\frac14$ of a full tank of gas in the morning and another $\\frac25$ of a full tank in the afternoon. What fraction of the tank is left?', a: 7 / 20, h: 'Add up what you used and subtract it from the whole tank, which is 1.', s: '$\\frac14+\\frac25=\\frac5{20}+\\frac8{20}=\\frac{13}{20}$, so $\\frac7{20}$ is left.', v: 1 - 1 / 4 - 2 / 5, l: 2 },
      { q: '$6-2\\frac37$', a: 25 / 7, h: 'Think of 6 as $5\\frac77$.', s: '$5\\frac77-2\\frac37=3\\frac47=\\frac{25}{7}$.', v: 6 - 2 - 3 / 7, l: 2 },
      { q: 'Find $x$: $x+\\frac16=\\frac34$', a: 7 / 12, h: 'Subtract $\\frac16$ from the right side.', s: '$\\frac34-\\frac16=\\frac9{12}-\\frac2{12}=\\frac7{12}$.', v: 3 / 4 - 1 / 6, l: 2 },
      { q: 'Find an easy way to calculate: $\\frac38+\\frac5{11}+\\frac58+\\frac6{11}$', a: 2, h: 'Group the fractions with the same denominator.', s: '$\\frac38+\\frac58=1$, $\\frac5{11}+\\frac6{11}=1$. The total is 2.', v: 3 / 8 + 5 / 11 + 5 / 8 + 6 / 11, l: 2 }
    ] });

  T({ id: 'drobmul', st, s, g, t: 'Multiplying and dividing fractions', need: ['drobplus'], goal: 'Find out why you flip the fraction when you divide.',
    say: R`
Read $\frac23\cdot\frac45$ as “two thirds **of** four fifths.” Let’s draw a rectangle: take 4 of the 5 vertical strips and 2 of the 3 horizontal ones.
${fig.grid({ a: 5, b: 3, hl: [4, 2], la: '4 of 5', lb: '2 of 3' })}
$4\cdot 2=8$ squares are shaded out of $5\cdot 3=15$. So you multiply top by top and bottom by bottom: $\frac23\cdot\frac45=\frac8{15}$.

**Cancel before you multiply.** In $\frac{7}{12}\cdot\frac{8}{21}$, 7 and 21 are divisible by 7, and 8 and 12 are divisible by 4. That leaves $\frac13\cdot\frac23=\frac29$.

**Division.** $3\div\frac12$ asks “how many halves are in three wholes?” There are 6, which is $3\cdot 2$. Dividing by a half is the same as multiplying by 2.

In general: how many times does $\frac25$ fit into a number? First find how many fifths there are (multiply by 5), then group them in twos (divide by 2). Together, that’s multiplying by $\frac52$. And that’s all “flipping” is.

The numbers $\frac25$ and $\frac52$ are called **reciprocals**, and their product is 1.

Convert mixed numbers to improper fractions first: $2\frac12\cdot\frac45=\frac52\cdot\frac45=2$.`,
    rule: R`$\frac ab\cdot\frac cd=\frac{ac}{bd}$, $\quad\frac ab\div\frac cd=\frac ab\cdot\frac dc$`,
    ex: [{ q: '$\\frac{9}{10}\\div\\frac{3}{5}$', s: ['Flip the second fraction: $\\frac9{10}\\cdot\\frac53$.', 'Divide 9 and 3 by 3, and 5 and 10 by 5: $\\frac32\\cdot\\frac11$.', 'Check: $\\frac32\\cdot\\frac35=\\frac9{10}$.'], a: '$\\frac32=1\\frac12$' }],
    oops: ['Flipping the first fraction instead of the second.', 'Looking for a common denominator to multiply. You don’t need one.', 'Thinking that division always makes a number smaller. When you divide by a fraction less than 1, it gets bigger.'],
    gen: [
      r => { const [a, b] = cop(r, 3, 12), [c, d] = cop(r, 3, 12); return { q: R`$${rawfr(a, b)}\cdot ${rawfr(c, d)}$`, a: a * c / (b * d), h: 'Top times top, bottom times bottom. Cancel diagonally first.', s: R`$${rawfr(a, b)}\cdot ${rawfr(c, d)}=${rawfr(a * c, b * d)}${gcd(a * c, b * d) > 1 ? '=' + fr(a * c, b * d) : ''}$.`, v: (a / b) * (c / d) }; },
      r => { const [a, b] = cop(r, 3, 10), [c, d] = cop(r, 3, 10); return { q: `$${rawfr(a, b)}\\div ${rawfr(c, d)}$`, a: a * d / (b * c), h: 'Flip the second fraction and multiply.', s: R`$${rawfr(a, b)}\cdot ${rawfr(d, c)}=${rawfr(a * d, b * c)}${gcd(a * d, b * c) > 1 ? '=' + fr(a * d, b * c) : ''}$.`, v: (a / b) / (c / d) }; },
      r => { const w = r.i(1, 4), [a, b] = cop(r, 2, 6), n = r.i(2, 9); return { q: R`$${w}${rawfr(a, b)}\cdot ${n}$`, a: (w * b + a) * n / b, h: 'Convert the mixed number to an improper fraction.', s: R`$${w}${rawfr(a, b)}=${rawfr(w * b + a, b)}$, multiply by ${n}: $${fr((w * b + a) * n, b)}$.`, v: w * n + a * n / b, l: 2 }; }
    ],
    tasks: [
      { q: 'How many $\\frac15$-liter glasses can you fill from a 1.5 L bottle? Use $1.5=\\frac32$.', a: 7.5, h: 'Divide $\\frac32$ by $\\frac15$.', s: '$\\frac32\\cdot 5=\\frac{15}2=7.5$.', v: 1.5 / .2 },
      { q: 'A car has covered $\\frac34$ of its route, and that’s 90 km. How long is the whole route?', a: 120, u: 'km', h: 'How many kilometers are in one quarter?', s: '$90\\div\\frac34=90\\cdot\\frac43=120$.', v: 90 / .75, l: 2 },
      { q: '$\\left(\\frac12+\\frac13\\right)\\div\\frac56$', a: 1, h: 'Brackets first.', s: '$\\frac56\\div\\frac56=1$.', v: (1 / 2 + 1 / 3) / (5 / 6), l: 2 },
      { q: 'Find $x$: $\\frac25\\cdot x=\\frac{6}{25}$', a: 3 / 5, h: 'Divide both sides by $\\frac25$.', s: '$\\frac6{25}\\cdot\\frac52=\\frac{30}{50}=\\frac35$.', v: 6 / 25 / (2 / 5), l: 2 }
    ] });

  T({ id: 'chast', st, s, g, t: 'Finding a part and finding the whole', need: ['drobmul'], goal: 'Stop guessing whether to multiply or divide.',
    say: R`
There are two questions that people mix up all the time. (A third one is easy. What fraction of 28 is 12? It’s $\frac{12}{28}$.)

**1. You know the whole and want a part.** Find $\frac35$ of 40 students. Divide into 5 parts: $40\div 5=8$. Take 3: $8\cdot 3=24$. That’s the same as $40\cdot\frac35$.
${fig.model({ rows: [['40', [1, '8', 1], [1, '8', 1], [1, '8', 1], [1, '8'], [1, '8']]] })}
**2. You know a part and want the whole.** 24 students are $\frac35$ of the group. Three parts are 24, one part is $24\div 3=8$, and all five parts are 40. That’s the same as $24\div\frac35$.

**How to tell them apart.** Find what comes after “of”. That’s the whole. If its number is **given**, multiply. If you’re **looking for** it, divide.

Draw a bar and write what you know under it. After that, the answer is easy to see.

**The remainder trap.** “They spent a third, then half of what was left.” The half is now taken not from all the money but from two thirds of it: $\frac12\cdot\frac23=\frac13$. Every time, ask yourself: a part **of what**?`,
    rule: R`A part of a number: number $\cdot\frac mn$. The whole from a part: part $\div\frac mn$.`,
    ex: [{ q: 'You’ve read $\\frac27$ of a book and have 150 pages left. How many pages are in the book?', s: ['$1-\\frac27=\\frac57$ of the book is left, and that’s 150 pages.', 'One seventh: $150\\div 5=30$.', 'The whole book: $30\\cdot 7=210$.'], a: '210 pages' }],
    oops: ['Taking the fraction of the wrong number: of the total instead of what’s left.'],
    gen: [
      r => { const [m, n] = cop(r, 3, 9), k = r.i(3, 15); return { q: R`Find $${rawfr(m, n)}$ of ${k * n}.`, a: k * m, h: `First find one part: divide by ${n}.`, s: R`$${k * n}\div ${n}=${k}$, $${k}\cdot ${m}=${k * m}$.`, v: k * n * m / n }; },
      r => { const [m, n] = cop(r, 3, 9), k = r.i(3, 15); return { q: R`$${rawfr(m, n)}$ of a number is ${k * m}. Find the number.`, a: k * n, h: `${m} ${m === 1 ? 'part is' : 'parts are'} ${k * m}. How much is in one part?`, s: R`$${k * m}\div ${m}=${k}$, $${k}\cdot ${n}=${k * n}$.`, v: k * m / (m / n) }; },
      r => { const n = r.i(3, 6), k = r.i(2, 9) * 2, tot = n * k; return { q: R`You had ${tot * 100} tenge. You spent $\frac1{${n}}$ of all the money, then half of what was left. How much do you have now?`, a: (tot - k) * 100 / 2, u: '₸', h: 'Take half of what was left after the first purchase.', s: `After the first purchase there’s ${(tot - k) * 100}, and half of that is ${(tot - k) * 50}.`, v: tot * 100 * (1 - 1 / n) / 2, l: 2 }; }
    ],
    tasks: [
      { q: '36 people passed the exam, which is $\\frac34$ of the group. How many didn’t pass?', a: 12, h: 'Find the size of the whole group.', s: 'The group: $36\\div 3\\cdot 4=48$. The number who didn’t pass: $48-36=12$.', v: 36 / .75 - 36, l: 2 },
      { q: 'There were 60 L in a tank. You used $\\frac25$ of it, then added $\\frac13$ of what was left. How many liters are in the tank now?', a: 48, u: 'L', h: 'First find how much was left.', s: '$60\\cdot\\frac35=36$ was left. Then 12 was added. Now there’s 48.', v: 60 * .6 * (4 / 3), l: 2 },
      { q: 'The first person took $\\frac14$ of all the apples, the second took $\\frac13$ of all the apples, and the third took the last 10. How many apples were there?', a: 24, h: 'What fraction did the third person get?', s: '$1-\\frac14-\\frac13=\\frac5{12}$ is 10 apples. One twelfth is 2, so there were 24.', v: 10 / (1 - 1 / 4 - 1 / 3), l: 3 },
      { q: 'A paycheck was split like this: $\\frac25$ for housing, $\\frac12$ of the rest for food, and 90,000 ₸ was left. How big was the paycheck?', a: 300000, u: '₸', h: 'What’s left is half of $\\frac35$.', s: '$\\frac12\\cdot\\frac35=\\frac3{10}$ was left, and that’s 90,000. One tenth is 30,000, so the whole is 300,000.', v: 90000 / (.6 * .5), l: 3 }
    ] });

  T({ id: 'desyat', st, s, g, t: 'Decimals', need: ['drobmul', 'razryady'], goal: 'Handle the decimal point with confidence and know why it moves.',
    say: R`
Place value continues to the right of the decimal point. Each place is 10 times smaller than the one before it: tenths, hundredths, thousandths.
${fig.table({ h: ['ones', 'tenths', 'hundredths'], r: [['3.', 0, 7]] })}
$3.07$ is $3$ wholes and $7$ hundredths: $3\frac7{100}$. Zeros at the right end change nothing: $0.5=0.50$. But $0.5>0.35$, because five tenths is fifty hundredths.

**Addition and subtraction.** Line up the decimal points so that tenths are added to tenths. For $2.4+0.35$, add a zero at the end: $2.40+0.35=2.75$.

**Multiplication.** Multiply as if the decimal points weren’t there, then count how many digits come after the point in both numbers together, and mark off that many in the answer. Here’s why: $0.3\cdot 0.04=\frac3{10}\cdot\frac4{100}=\frac{12}{1000}=0.012$.

**Division.** Dividing by 0.2 is awkward, but you can multiply both numbers by 10: $1.4\div 0.2=14\div 2=7$. The answer stays the same, because it’s the same fraction: $\frac{1.4}{0.2}=\frac{14}{2}$.

**Rounding.** Look at the first digit you’re dropping. If it’s 0 to 4, just drop it. If it’s 5 to 9, add 1 to the digit before it. $3.476\approx 3.48$.

**Good to remember:** $\frac12=0.5$, $\frac14=0.25$, $\frac34=0.75$, $\frac15=0.2$, $\frac18=0.125$. But $\frac13=0.333\ldots$ never ends.`,
    rule: 'To multiply by 10 or 100, move the point 1 or 2 places to the right. To divide, move it to the left. When you divide by a decimal, move the point in both numbers at once.',
    ex: [{ q: '$4.2\\div 0.35$', s: ['Move the point two places in both numbers: $420\\div 35$.', '$35\\cdot 12=420$.'], a: '12' }],
    oops: ['Thinking that $0.12>0.9$ because 12 is bigger than 9. Add a zero: $0.90$.', 'Lining up the decimal points when multiplying. You only need that for addition and subtraction.'],
    gen: [
      r => { const a = r.i(11, 99) / 10, b = r.i(101, 899) / 100; return { q: `$${num(a)}+${num(b)}$`, a: rd(a + b), h: 'Line up the decimal points. Add a zero so both numbers have the same number of decimal places.', s: `$${a.toFixed(2)}+${b.toFixed(2)}=${num(a + b)}$.`, v: (a * 100 + b * 100) / 100 }; },
      r => { const a = r.i(2, 99) / 10, b = r.i(2, 9) / r.p([10, 100]); return { q: R`$${num(a)}\cdot ${num(b)}$`, a: rd(a * b), h: 'Multiply them as whole numbers, then count the decimal places in both numbers.', s: `$${num(a)}\\cdot ${num(b)}=${num(a * b)}$.`, v: a * b }; },
      r => { const b = r.i(2, 9) / 10, k = r.i(3, 25); return { q: `$${num(rd(k * b))}\\div ${num(b)}$`, a: k, h: 'Move the decimal point one place to the right in both numbers.', s: `$${num(k * b * 10)}\\div ${num(b * 10)}=${k}$.`, v: rd(k * b) / b, l: 2 }; }
    ],
    tasks: [
      { q: 'Round 7.8463 to the nearest hundredth.', a: 7.85, h: 'The third digit after the decimal point decides.', s: 'There are 6 thousandths, which is 5 or more, so the 4 becomes a 5: $7.85$.', v: Math.round(784.63) / 100 },
      { q: 'A liter of gas costs 239.5 ₸. How much do 40 liters cost?', a: 9580, u: '₸', h: '$239.5\\cdot 4\\cdot 10$', s: '$239.5\\cdot 4=958$, times 10 is 9,580.', v: 239.5 * 40 },
      { q: 'Write $\\frac{7}{8}$ as a decimal.', a: .875, h: '$\\frac18=0.125$', s: '$0.125\\cdot 7=0.875$.', v: 7 / 8, l: 2 },
      { q: 'A car uses 7.5 L per 100 km. How many liters does it need for 260 km?', a: 19.5, u: 'L', h: '260 km is 2.6 times 100 km.', s: '$7.5\\cdot 2.6=19.5$.', v: 7.5 * 2.6, l: 2 },
      { q: '$0.6\\cdot(1.25-0.75)+3\\div 0.5$', a: 6.3, h: 'Brackets, then multiplication and division.', s: '$0.6\\cdot 0.5=0.3$; $3\\div 0.5=6$; together that’s 6.3.', v: .6 * .5 + 6, l: 3 }
    ] });

  T({ id: 'procent', st, s, g, t: 'Percentages', need: ['chast', 'desyat'], goal: 'Work out percentages in your head and know what they are a percentage of.',
    say: R`
**A percent is one hundredth.** $1\%=\frac1{100}=0.01$. That’s it. There’s nothing else new here: 30% of a number is $\frac{30}{100}$ of it, so you multiply by 0.3.

**The fastest way in your head: go through 10%.** 10% of 8,400 is 840 (move the decimal point). Then 5% is half of that: 420. 20% is twice as much: 1,680. And 15% is $840+420=1260$.
${fig.model({ rows: [['8,400', [1.6, '10%', 1], [1.1, '5%', 1], [7, '85%']]] })}
**The three types of problems** are the same as with fractions:

- what is 15% of 8,400: $8400\cdot 0.15=1260$;
- 1,260 is 15% of what number: $1260\div 0.15=8400$;
- what percent of 8,400 is 1,260: $\frac{1260}{8400}=0.15=15\%$.

**Discounts and markups.** After a 20% discount, 80% is left, so multiply by 0.8 right away. After a 20% increase you have 120%, so multiply by 1.2.

**Why “+10%, then −10%” doesn’t bring you back to the start.** The second percentage is taken of a larger amount: $1000\cdot 1.1\cdot 0.9=990$.`,
    rule: R`$p\%$ of $A$: $A\cdot\frac{p}{100}$. Increase by $p\%$: multiply by $1+\frac p{100}$. Decrease: by $1-\frac p{100}$.`,
    ex: [{ q: 'After a 25% discount, a jacket costs 18,000 ₸. How much did it cost before?', s: ['After the discount, 75% of the old price is left.', '75% is 18,000, so 25% is $18000\\div 3=6000$.', '100% is $6000\\cdot 4=24000$.', 'Check: $24000\\cdot 0.75=18000$.'], a: '24,000 ₸' }],
    oops: ['Adding 25% to the new price to find the old one. But the discount was taken from the old price.', 'Adding discounts together: 20% and then 10% more isn’t 30% but 28%, because $0.8\\cdot 0.9=0.72$.'],
    gen: [
      r => { const p = r.p([5, 10, 15, 20, 25, 30, 40, 60, 75]), A = r.i(2, 45) * 20; return { q: R`Find ${p}% of ${A}.`, a: A * p / 100, h: p === 10 ? 'Divide the number by 10.' : `10% of ${A} is ${num(A / 10)}.`, s: R`$${A}\cdot ${num(p / 100)}=${num(A * p / 100)}$.`, v: A / 100 * p }; },
      r => { const p = r.p([5, 10, 20, 25, 40, 50, 80]), A = r.i(2, 40) * 20; return { q: R`${p}% of a number is ${num(A * p / 100)}. Find the number.`, a: A, h: 'How much is 1%? Or another handy chunk, like 10%?', s: R`$${num(A * p / 100)}\div ${num(p / 100)}=${A}$.`, v: A * p / 100 / (p / 100), l: 2 }; },
      r => { const p = r.p([5, 10, 15, 20, 25, 30, 40]), A = r.i(4, 60) * 500, up = r.i(0, 1); return { q: `A price of ${A} ₸ ${up ? 'went up' : 'went down'} by ${p}%. What is it now?`, a: rd(A * (1 + (up ? p : -p) / 100)), u: '₸', h: `The new price is ${up ? 100 + p : 100 - p}% of the old one.`, s: R`$${A}\cdot ${num(1 + (up ? p : -p) / 100)}=${num(A * (1 + (up ? p : -p) / 100))}$.`, v: up ? A + A * p / 100 : A - A * p / 100, l: 2 }; },
      r => { const n = r.p([20, 25, 40, 50]), k = r.i(3, n - 2); return { q: `You got ${k} out of ${n} questions right. What percent is that?`, a: k / n * 100, u: '%', h: 'Divide the part by the whole and multiply by 100.', s: R`$\frac{${k}}{${n}}=${num(k / n)}$, which is ${num(k / n * 100)}%.`, v: k * 100 / n }; }
    ],
    tasks: [
      { q: 'A test has 40 questions, and you need 80% to pass. How many mistakes can you make?', a: 8, h: 'What percentage can you afford to lose?', s: '20% of 40 is 8.', v: 40 * .2 },
      { q: 'A price went up by 20% and then down by 20%. Now it’s 960 ₸. What was it at the start?', a: 1000, u: '₸', h: 'Multiplied by 1.2, then by 0.8.', s: '$1.2\\cdot 0.8=0.96$, $960\\div 0.96=1000$.', v: 960 / 1.2 / .8, l: 3 },
      { q: 'Two discounts in a row: 30%, then another 10%. What single discount gives the same result?', a: 37, u: '%', h: 'What part of the price is left after each one?', s: '$0.7\\cdot 0.9=0.63$, so 63% is left and the discount is 37%.', v: 100 * (1 - .7 * .9), l: 3 },
      { q: 'The number of students grew from 160 to 200. By what percent?', a: 25, u: '%', h: 'Compare the increase with the starting number.', s: 'The increase is 40, $\\frac{40}{160}=0.25$.', v: 40 / 160 * 100, l: 2 }
    ] });

  T({ id: 'srednee', st, s: 'Arithmetic', g, t: 'The mean (average)', need: ['desyat'], goal: 'See the mean as “sharing everything out equally.”',
    say: R`
The mean answers this question: if you put everything together and share it out **equally**, how much does each one get? Three people have 2, 7 and 9 apples. Together that’s 18, so an equal share is 6 each.
${fig.model({ rows: [['had', [2, '2', 1], [7, '7'], [9, '9', 1]], ['equal', [6, '6', 1], [6, '6'], [6, '6', 1]]] })}
This gives us something important: **sum = mean · count**. If your mean score over 5 tests is 32 points, you’ve scored $32\cdot 5=160$ in total. Almost every problem about the mean can be solved by finding the sum.

**Average speed isn’t the average of the speeds.** You drive there at 60 km/h and back at 40 km/h along the same 120 km road. It takes 2 hours there and 3 hours back. That’s 240 km in 5 hours: $240\div 5=48$ km/h, not 50. You spent more time on the slow part, so it counts for more.

There’s one rule: average speed is **the total distance divided by the total time**.`,
    rule: R`Mean $=\frac{\text{sum}}{\text{count}}$. Average speed $=\frac{\text{total distance}}{\text{total time}}$.`,
    ex: [{ q: 'The mean of four numbers is 15. A fifth number was added, and the mean became 17. What number was added?', s: ['The sum of the four: $15\\cdot 4=60$.', 'The sum of the five: $17\\cdot 5=85$.', 'The number added: $85-60=25$.'], a: '25' }],
    oops: ['Averaging the averages: a group of 10 has a mean score of 30, and a group of 30 has 38. The overall mean isn’t 34 but 36.'],
    gen: [
      r => { const n = r.i(3, 5), m = r.i(5, 40), a = []; let sum = 0; for (let i = 0; i < n - 1; i++) { const x = m + r.i(-4, 4); a.push(x); sum += x; } a.push(m * n - sum); return { q: `Find the mean of these numbers: ${a.join(', ')}.`, a: m, h: 'Add them up and divide by how many there are.', s: `The sum is ${m * n}, and there are ${n} numbers: $${m * n}\\div ${n}=${m}$.`, v: a.reduce((x, y) => x + y) / a.length }; },
      r => { const n = r.i(3, 6), m = r.i(10, 40), d = r.i(1, 5), x = (m + d) * (n + 1) - m * n; return { q: `The mean of ${n} numbers is ${m}. One more number was added, and the mean became ${m + d}. What number was added?`, a: x, h: 'Find the sum before and the sum after.', s: R`$${m + d}\cdot ${n + 1}-${m}\cdot ${n}=${(m + d) * (n + 1)}-${m * n}=${x}$.`, v: m + d * (n + 1), l: 2 }; }
    ],
    tasks: [
      { q: 'A student scored 28, 31, 35 and 30 points on four tests. What score on the fifth test would make the mean 32?', a: 36, h: 'What total do five tests need?', s: '$32\\cdot 5=160$, the student has 124 so far and needs 36 more.', v: 32 * 5 - 28 - 31 - 35 - 30, l: 2 },
      { q: 'You drove the first 90 km at 90 km/h and the next 90 km at 45 km/h. What was your average speed?', a: 60, u: 'km/h', h: 'Find the time for each part.', s: '1 hour and 2 hours. $180\\div 3=60$.', v: 180 / (90 / 90 + 90 / 45), l: 2 },
      { q: 'A group of 10 people has a mean score of 30, and another group of 30 people has a mean of 38. What’s the mean for everyone together?', a: 36, h: 'Add up all the points.', s: '$300+1140=1440$, $1440\\div 40=36$.', v: (300 + 1140) / 40, l: 3 },
      { q: 'The mean of two numbers is 24, and one of them is 17. Find the other.', a: 31, h: 'The sum is twice the mean.', s: '$48-17=31$.', v: 24 * 2 - 17 }
    ] });

  T({ id: 'ugly5', st, s: 'Geometry', g, t: 'Angles, volume, units', need: ['ploshad4'], goal: 'Get to grips with degrees and cubic meters.',
    say: R`
An **angle** shows how far something has turned. A full turn is 360°. Half a turn is a **straight** angle, 180°. A quarter turn, like the corner of a sheet of paper, is a **right** angle, 90°. An angle less than 90° is **acute**. An angle more than 90° but less than 180° is **obtuse**.
${fig.geo({ p: { O: [0, 0], A: [4, 0], B: [2.6, 3], C: [-4, 0] }, s: ['CA', 'OB'], ar: [['A', 'O', 'B', '50°'], ['B', 'O', 'C', '130°', 16]], cap: 'Two angles on one line add up to 180°' })}
The size of an angle doesn’t depend on how long its sides are: the corner of a small ruler and the corner of a big one are the same right angle.

**Volume** tells you how many $1\times 1\times 1$ cubes fit inside. Take a $5\times 3\times 2$ box: one layer has $5\cdot 3=15$ cubes, and there are 2 layers, so 30 in total.
${fig.geo({ p: { A: [0, 0], B: [5, 0], C: [6.3, 1.1], D: [1.3, 1.1], E: [0, 2], F: [5, 2], G: [6.3, 3.1], H: [1.3, 3.1] }, s: ['AB', 'BC', 'AE', 'BF', 'CG', 'EF', 'FG', 'GH', 'HE'], d: ['AD', 'DC', 'DH'], hide: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], l: { AB: '5', AE: '2' }, t: [[6.1, .35, '3']] })}
So $V=a\cdot b\cdot c$, or the area of the base times the height.

**A liter is a cube 10 by 10 by 10 cm.** That means 1 L = 1,000 cm³, and a cubic meter holds 1,000 liters.`,
    rule: R`$V=abc$, cube: $V=a^3$. 1 L = 1 dm³ = 1,000 cm³, 1 m³ = 1,000 L. A straight angle is 180°.`,
    ex: [{ q: 'A fish tank is 50 cm × 30 cm × 40 cm. How many liters of water does it hold?', s: ['Volume: $50\\cdot 30\\cdot 40=60\\,000$ cm³.', 'A liter is 1,000 cm³: $60\\,000\\div 1000=60$.'], a: '60 L' }],
    oops: ['Writing that 1 m³ is 100 cm³. It’s actually $100\\cdot 100\\cdot 100=1\\,000\\,000$.'],
    gen: [
      r => { const a = r.i(15, 165); return { q: `A ray drawn from a point on a line makes two angles. One is ${a}°. How many degrees is the other?`, a: 180 - a, u: '°', h: 'Together they make a straight angle.', s: `$180-${a}=${180 - a}$.`, v: 360 / 2 - a }; },
      r => { const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 9); return { q: R`A box measures $${a}\times ${b}\times ${c}$ dm. Find its volume in liters.`, a: a * b * c, u: 'L', h: 'A cubic decimeter is a liter.', s: R`$${a}\cdot ${b}\cdot ${c}=${a * b * c}$ dm³.`, v: a * 10 * b * 10 * c * 10 / 1000 }; }
    ],
    tasks: [
      { q: 'What angle does a clock’s minute hand turn through in 20 minutes?', a: 120, u: '°', h: 'It makes a full turn in 60 minutes.', s: '20 minutes is a third of an hour, $360\\div 3=120$.', v: 360 * 20 / 60 },
      { q: 'What’s the angle between the hands of a clock at 5:00?', a: 150, u: '°', h: 'Between neighboring numbers there are $360\\div 12$ degrees.', s: '$30\\cdot 5=150$.', v: 5 * 30, l: 2 },
      { q: 'A 4 m × 2 m truck bed is filled with sand to a height of 0.5 m. A cubic meter of sand weighs 1.6 t. How many metric tons are in the truck?', a: 6.4, u: 't', h: 'Volume first.', s: '$4\\cdot 2\\cdot 0.5=4$ m³, $4\\cdot 1.6=6.4$.', v: 4 * 2 * .5 * 1.6, l: 2 },
      { q: 'The edge of a cube is made 2 times longer. How many times larger does the volume get?', a: 8, h: 'Compare a $1\\times1\\times1$ cube with a $2\\times2\\times2$ cube.', s: '$2\\cdot 2\\cdot 2=8$.', v: 2 ** 3, l: 2 },
      { q: 'A straight angle is split into two angles, and one is 40° larger than the other. Find the larger one.', a: 110, u: '°', h: 'Take away the extra 40° and split the rest equally.', s: '$(180-40)\\div 2=70$, so the larger one is $70+40=110$.', v: (180 + 40) / 2, l: 3 }
    ] });
})();
