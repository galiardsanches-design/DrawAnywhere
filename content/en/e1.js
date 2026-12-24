(function () {
  const { num, gcd, plural } = M;
  const st = 'e1', s = 'Arithmetic';

  T({ id: 'razryady', st, s, g: 1, t: 'Numbers and place value', goal: 'See why the same digit means different things in different places.',
    say: R`
Think of money: 1-tenge coins, then bills of 10, 100 and 1,000. The number 3,407 tells you how many of each to take: 3 thousands, 4 hundreds, 0 tens, 7 ones.

The position of a digit is called its **place**. Each place is worth exactly 10 times more than the one to its right.
${fig.table({ h: ['thousands', 'hundreds', 'tens', 'ones'], r: [[3, 4, 0, 7]] })}
$3407 = 3\cdot 1000 + 4\cdot 100 + 0\cdot 10 + 7$

**Why we need zero.** It holds a place. Take it out of 3,407 and you get 347: the hundreds turn into tens, and the number becomes almost 10 times smaller.

**Why multiplying by 10 adds a zero at the end.** Every digit moves one place to the left. The ones place is now empty, so a 0 goes there: $47\cdot 10=470$.

**How to compare two numbers.** First check which one has more digits. If they have the same number, go from left to right until the digits differ: $5\,832 > 5\,799$, because it has 8 hundreds against 7.`,
    rule: R`$\overline{abcd}=1000a+100b+10c+d$. To multiply a whole number by 10, 100 or 1,000, add one, two or three zeros at the end.`,
    ex: [{ q: 'How many tens are there altogether in 60,528?', s: ['Don’t confuse “the tens digit” with “how many tens there are altogether.”', 'The digit in the tens place is 2.', 'The total number of tens is how many times 10 fits into the number. Cover the last digit and read what’s left: 6,052.'], a: '6,052 tens' }],
    oops: ['Losing a zero: “five thousand forty” is 5,040, not 540.'],
    gen: [
      r => { const a = r.i(1, 9), b = r.i(0, 9), c = r.i(0, 9), d = r.i(0, 9), n = a * 1000 + b * 100 + c * 10 + d, k = r.i(0, 3); const nm = ['ones', 'tens', 'hundreds', 'thousands'][k]; return { q: `Which digit is in the ${nm} place of ${n}?`, a: [d, c, b, a][k], h: 'Count the places from right to left: ones, tens, hundreds, thousands.', s: `From right to left: ones ${d}, tens ${c}, hundreds ${b}, thousands ${a}.`, v: Math.floor(n / 10 ** k) % 10 }; },
      r => { const a = r.i(2, 9), b = r.i(1, 9), d = r.i(1, 9), z = r.p([[1000, 10], [1000, 100], [10000, 100]]); return { q: R`Put the number together: $${a}\cdot ${z[0]}+${b}\cdot ${z[1]}+${d}$`, a: a * z[0] + b * z[1] + d, h: 'If a place is missing from the sum, write 0 there.', s: `Fill the empty places with zeros: ${a * z[0] + b * z[1] + d}.`, v: Number(String(a * z[0]).slice(0)) + z[1] * b + d }; }
    ],
    tasks: [
      { q: 'Write in digits: two hundred seven thousand thirty.', a: 207030, h: 'Write the thousands first (207), then three digits for the rest.', s: 'There are 207 thousands, and the remaining “thirty” takes up three places: 030. Together that’s 207,030.', v: 207 * 1000 + 30 },
      { q: 'How many hundreds are there altogether in 48,300?', a: 483, h: 'How many times does 100 fit into this number?', s: '$48\\,300 \\div 100 = 483$.', v: 48300 / 100 },
      { q: 'What’s the largest three-digit number you can make from the digits 4, 0 and 9, using each one once?', a: 940, h: 'Put the biggest digit in the highest place.', s: 'Hundreds 9, tens 4, ones 0: that’s 940.', v: Math.max(409, 490, 904, 940), l: 2 },
      { q: 'A car’s odometer reads 99,998 km. What will it read after 5 more km?', a: 100003, u: 'km', h: 'First get to 100,000. How many kilometers is that?', s: 'It’s 2 km to 100,000, and then 3 more: 100,003.', v: 99998 + 5, l: 2 }
    ] });

  T({ id: 'plusminus', st, s, g: 1, t: 'Addition and subtraction', need: ['razryady'], goal: 'Add and subtract in your head and on paper, and understand carrying.',
    say: R`
To add means to put together. To subtract means to take away, or to find a difference. These operations undo each other: if $8+5=13$, then $13-5=8$ and $13-8=5$. So you can always **check your answer with the reverse operation**.

**A mental math trick: go through ten.** Take $8+7$. The 8 needs 2 more to reach 10, so borrow 2 from the 7, which leaves 5. You get $10+5=15$.
${fig.line({ x: [6, 17], arc: [[8, 10, '+2'], [10, 15, '+5']], p: [[8, ''], [15, '']] })}
**Column addition** is the same thing done place by place. When you have more than nine ones, you trade ten of them for one ten. That’s what “carry the one” means.
${fig.col('   ¹¹\n   587\n + 246\n ─────\n   833')}
$7+6=13$: write 3 and carry one ten. $8+4+1=13$: write 3 and carry one hundred. $5+2+1=8$.

**Borrowing in subtraction** works the other way: when you’re short of ones, you trade a ten for 10 ones. In $52-37$ you can’t take 7 from 2, so you do $12-7=5$. That leaves 4 tens: $4-3=1$. The answer is 15.`,
    rule: R`You can add numbers in any order: $a+b=b+a$. To check: if $a-b=c$, then $c+b=a$.`,
    ex: [{ q: 'Work out $403-198$ in your head.', s: ['198 is almost 200. Subtract 200: $403-200=203$.', 'We took away 2 too many, so give 2 back: $203+2=205$.', 'Check: $205+198=403$.'], a: '205' }],
    oops: ['Forgetting to add the one you carried.', 'Taking the smaller digit from the larger one without checking which number it belongs to. In $52-37$ you can’t do $7-2$.'],
    gen: [
      r => { const a = r.i(120, 890), b = r.i(110, 890); return { q: `$${a}+${b}$`, a: a + b, h: 'Add place by place, starting with the ones. Don’t forget to carry.', s: `Add the ones, tens and hundreds separately: $${a}+${b}=${a + b}$. Check: $${a + b}-${b}=${a}$.`, v: b - -a }; },
      r => { const c = r.i(105, 790), b = r.i(108, 790), a = b + c; return { q: `$${a}-${b}$`, a: c, h: 'Short of ones? Trade a ten for 10 ones.', s: `$${a}-${b}=${c}$. Check by adding: $${c}+${b}=${a}$.`, v: a - b }; }
    ],
    tasks: [
      { q: 'You had 5,000 tenge. You bought bread for 280 and milk for 645. How much is left?', a: 4075, u: '₸', h: 'First find how much you spent.', s: '$280+645=925$, then $5000-925=4075$.', v: 5000 - 280 - 645 },
      { q: 'You add 368 to a number and get 1,000. What was the number?', a: 632, h: 'Do the reverse operation.', s: '$1000-368=632$.', v: 1000 - 368 },
      { q: 'There were 27 students in the class in the morning. Then 8 more came, and later 11 left. How many are still there?', a: 24, h: 'Two operations in a row.', s: '$27+8=35$, $35-11=24$.', v: 27 + 8 - 11 },
      { q: 'Find an easy way to calculate: $37+48+63+52$', a: 200, h: 'Look for pairs that add up to round numbers.', s: '$37+63=100$, $48+52=100$, so the total is 200.', v: 37 + 48 + 63 + 52, l: 2 },
      { q: 'Aidar has 150 tenge more than Bolat, and together they have 950. How much does Bolat have?', a: 400, u: '₸', h: 'Set aside the extra 150. Then they both have the same amount.', s: '$950-150=800$ is twice what Bolat has. $800\\div 2=400$. Check: $400+550=950$.', v: (950 - 150) / 2, l: 3 }
    ] });

  T({ id: 'umndel', st, s, g: 2, t: 'Multiplication and division', need: ['plusminus'], goal: 'See multiplication as area and division as its reverse.',
    say: R`
$4\cdot 6$ means take 4 six times: $4+4+4+4+4+4=24$. It’s easy to picture as a rectangle: 6 columns of 4 squares.
${fig.grid({ a: 6, b: 4 })}
Turn the picture on its side and you get 4 columns of 6. The number of squares is the same, so **the order doesn’t matter**: $4\cdot 6=6\cdot 4$. That cuts the times table in half right away.

**If you forget an answer, cut the rectangle.** For $7\cdot 8$, take $7\cdot 5=35$ and $7\cdot 3=21$. Together that’s 56. This rule always works: $a(b+c)=ab+ac$.
${fig.area({ cols: [[5, '5'], [3, '3']], rows: [[3, '7']], in: [['35', '21']] })}
**Division** answers the question “how many times does it fit?” or “how much does each one get if we share equally?” $24\div 6=4$, because $4\cdot 6=24$.

**Why you can’t divide by zero.** $5\div 0$ would have to be a number that gives 5 when you multiply it by 0. But any number times 0 is 0. There’s no such number.

**Remainder.** $23\div 5$ is 4 with 3 left over: $23=5\cdot 4+3$. The remainder is always smaller than the number you divide by.`,
    rule: R`$a\cdot b=b\cdot a$, $a(b+c)=ab+ac$, $a\cdot 0=0$, $a\cdot 1=a$. Dividend = divisor · quotient + remainder.`,
    ex: [{ q: 'Work out $16\\cdot 25$ in your head.', s: ['Split 16 into $4\\cdot 4$, because $4\\cdot 25=100$.', '$16\\cdot 25=4\\cdot(4\\cdot 25)=4\\cdot 100$.'], a: '400' }, { q: '58 students sit 8 to a table. How many tables do they need?', s: ['$58\\div 8$: $8\\cdot 7=56$, remainder 2.', 'Seven tables are full, but the last two students need seats as well.', 'So we round up.'], a: '8 tables' }],
    oops: ['Treating $0\\div 5$ and $5\\div 0$ as the same thing. $0\\div 5=0$, but $5\\div 0$ doesn’t exist.', 'Forgetting to think about what to do with the remainder in word problems.'],
    gen: [
      r => { const a = r.i(3, 9), b = r.i(3, 9); return { q: R`$${a}\cdot ${b}$`, a: a * b, h: b === 5 ? `Take half of $${a}\\cdot 10$.` : `Cut it up: $${a}\\cdot ${b}=${a}\\cdot 5${b < 5 ? '-' : '+'}${a}\\cdot ${Math.abs(b - 5)}$.`, s: `$${a}\\cdot ${b}=${a * b}$.`, v: Array(b).fill(a).reduce((x, y) => x + y) }; },
      r => { const a = r.i(3, 9), b = r.i(4, 12); return { q: `$${a * b}\\div ${a}$`, a: b, h: `What number times ${a} gives ${a * b}?`, s: `$${a}\\cdot ${b}=${a * b}$, so the answer is ${b}.`, v: a * b / a }; },
      r => { const d = r.i(4, 9), k = r.i(3, 9), o = r.i(1, d - 1), n = d * k + o; return { q: `Find the remainder when ${n} is divided by ${d}.`, a: o, h: `Find the largest number up to ${n} that divides evenly by ${d}.`, s: `$${n}=${d}\\cdot ${k}+${o}$. The remainder is ${o}.`, v: n % d, l: 2 }; }
    ],
    tasks: [
      { q: 'There are 12 pencils in a box. How many pencils are in 9 boxes?', a: 108, h: '$12\\cdot 9=10\\cdot 9+2\\cdot 9$', s: '$90+18=108$.', v: 12 * 9 },
      { q: 'A lesson lasts 45 minutes, and there are 6 lessons a day. How many minutes is that?', a: 270, u: 'min', h: '$45\\cdot 6=40\\cdot 6+5\\cdot 6$', s: '$240+30=270$.', v: 45 * 6 },
      { q: '75 people are going on a trip in cars with 4 seats each. How many cars do they need?', a: 19, h: 'Divide, then think about the remainder.', s: '$75=4\\cdot 18+3$. Three people are left without a seat, so they need a 19th car.', v: Math.ceil(75 / 4), l: 2 },
      { q: 'Find an easy way to calculate: $4\\cdot 37\\cdot 25$', a: 3700, h: 'Which two numbers multiply to 100?', s: '$4\\cdot 25=100$, $100\\cdot 37=3700$.', v: 4 * 37 * 25, l: 2 },
      { q: 'Find an easy way to calculate: $68\\cdot 7+32\\cdot 7$', a: 700, h: 'You can factor out the 7: how many sevens are there in total?', s: '$(68+32)\\cdot 7=100\\cdot 7=700$.', v: 68 * 7 + 32 * 7, l: 2 }
    ] });

  T({ id: 'poryadok', st, s, g: 3, t: 'Order of operations and parentheses', need: ['umndel'], goal: 'Never get confused about what to work out first.',
    say: R`
What is $2+3\cdot 4$? If you go straight from left to right, you get 20. The correct answer is 14.

**Why multiplication comes first.** $3\cdot 4$ is the same as $4\cdot 3$, which is $4+4+4$. Write it out: $2+3\cdot 4=2+4+4+4=14$. You need to put the groups together first and only then add.

**Parentheses** are for when you want a different order. Two adults and three children bought tickets at 4 tenge each. There are $2+3$ people, so $(2+3)\cdot 4=20$.

Here’s the order:
- first, whatever is in parentheses;
- then powers ($3^2$ is $3\cdot 3=9$);
- then multiplication and division, **from left to right**;
- then addition and subtraction, **from left to right**.

Division doesn’t outrank multiplication; they’re equal. So $24\div 6\cdot 2=4\cdot 2=8$, not $24\div 12$. In the same way, $10-4+3=6+3=9$, not $10-7$.`,
    rule: R`Parentheses → powers → $\cdot$ and $\div$ from left to right → $+$ and $-$ from left to right.`,
    ex: [{ q: 'Calculate $60-(8+4)\\cdot 3+18\\div 6$.', s: ['Parentheses: $8+4=12$. Now we have $60-12\\cdot 3+18\\div 6$.', 'Multiplication and division: $12\\cdot 3=36$, $18\\div 6=3$. Now we have $60-36+3$.', 'Left to right: $60-36=24$, $24+3=27$.'], a: '27' }],
    oops: ['Reading $10-4+3$ as $10-7$. The minus sign belongs only to the 4.'],
    gen: [
      r => { const a = r.i(2, 30), b = r.i(2, 9), c = r.i(2, 9); return { q: R`$${a}+${b}\cdot ${c}$`, a: a + b * c, h: 'Multiplication first.', s: R`$${b}\cdot ${c}=${b * c}$, then $${a}+${b * c}=${a + b * c}$.`, v: eval(`${a}+${b}*${c}`) }; },
      r => { const b = r.i(2, 9), c = r.i(2, 9), d = r.i(2, 6), a = r.i((b + c) * d, 120); return { q: R`$${a}-(${b}+${c})\cdot ${d}$`, a: a - (b + c) * d, h: 'Parentheses, then multiplication, then subtraction.', s: R`$${b}+${c}=${b + c}$; $${b + c}\cdot ${d}=${(b + c) * d}$; $${a}-${(b + c) * d}=${a - (b + c) * d}$.`, v: eval(`${a}-(${b}+${c})*${d}`), l: 2 }; },
      r => { const c = r.i(2, 6), b = r.i(2, 6), k = r.i(2, 9), a = b * k; return { q: R`$${a}\div ${b}\cdot ${c}$`, a: k * c, h: 'Division and multiplication have equal rank. Go from left to right.', s: R`$${a}\div ${b}=${k}$, $${k}\cdot ${c}=${k * c}$.`, v: eval(`${a}/${b}*${c}`), l: 2 }; }
    ],
    tasks: [
      { q: '$(15+9)\\div(11-5)$', a: 4, h: 'Both parentheses first, then divide.', s: '$24\\div 6=4$.', v: (15 + 9) / (11 - 5) },
      { q: '$100-20\\cdot 3+8\\div 4$', a: 42, h: 'Start with $20\\cdot 3$ and $8\\div 4$.', s: '$100-60+2=42$.', v: 100 - 20 * 3 + 8 / 4, l: 2 },
      { q: 'Which expression matches? “You buy 3 notebooks at 120 tenge each and a pen for 200. How much change do you get from 1,000?”', opts: ['$1000-(3\\cdot 120+200)$', '$1000-3\\cdot 120+200$', '$(1000-3)\\cdot 120+200$', '$1000-3\\cdot(120+200)$'], h: 'Find the whole cost first. It goes in parentheses.', s: 'The purchase costs $3\\cdot 120+200=560$. All of it is subtracted from 1,000. Without parentheses, the price of the pen would be added to your change.', v: 1000 - (360 + 200) === 440, l: 2 },
      { q: '$((7+5)\\cdot 2-4)\\div 5$', a: 4, h: 'Start with the innermost parentheses.', s: '$12\\cdot 2=24$, $24-4=20$, $20\\div 5=4$.', v: ((7 + 5) * 2 - 4) / 5, l: 2 },
      { q: 'Adding just one pair of parentheses to $6+4\\cdot 5-2$ gives 48. Where do they go?', opts: ['$(6+4)\\cdot 5-2$', '$6+4\\cdot(5-2)$', '$6+(4\\cdot 5)-2$'], h: 'Check each option.', s: '$(6+4)\\cdot 5-2=50-2=48$.', v: (6 + 4) * 5 - 2 === 48, l: 3 }
    ] });

  T({ id: 'stolbik', st, s, g: 4, t: 'Long multiplication and division', need: ['poryadok'], goal: 'Multiply and divide big numbers without a calculator.',
    say: R`
Long multiplication is the distributive law in a compact form. $37\cdot 24$ is 37 taken 24 times, which is $37\cdot 20+37\cdot 4$.
${fig.area({ cols: [[4, '30'], [2, '7']], rows: [[2, '20'], [1, '4']], in: [['600', '140'], ['120', '28']], cap: '600 + 140 + 120 + 28 = 888' })}
${fig.col('     37\n   × 24\n   ────\n    148   ← 37 · 4\n   74     ← 37 · 20 (skip the zero)\n   ────\n    888')}
The second line is shifted to the left because it isn’t 74, it’s 740.

**Long division** is sharing things out, starting with the highest place and working down. $952\div 7$:
- 9 hundreds shared among seven: 1 hundred each, 2 hundreds left;
- 2 hundreds and 5 tens make 25 tens: 3 each, 4 left;
- 4 tens and 2 ones make 42: 6 each.

The answer is 136. Once you’ve written the first digit of the answer, there may be a step where the divisor doesn’t fit even once. In that case, write **0** in the answer. In $624\div 6$ you can’t share two tens among six, so you get 104.

**Estimating** saves you from big mistakes: $37\cdot 24$ is about $40\cdot 25=1000$. An answer of 888 looks right, and 8,880 doesn’t.`,
    rule: R`$a\cdot(10b+c)=a\cdot b\cdot 10+a\cdot c$. After dividing, check: quotient · divisor = dividend.`,
    ex: [{ q: '$4\\,235\\div 7$', s: ['42 hundreds divided by 7 is 6 each. Remainder 0.', '3 tens can’t be shared among 7, so write 0.', '35 ones divided by 7 is 5 each.', 'Check: $605\\cdot 7=4235$.'], a: '605' }],
    oops: ['Losing a zero in the middle of the answer: 65 instead of 605.', 'Forgetting to shift the second line when multiplying.'],
    gen: [
      r => { const a = r.i(23, 98), b = r.i(12, 89); return { q: R`$${a}\cdot ${b}$`, a: a * b, h: R`Work out $${a}\cdot ${b % 10}$ and $${a}\cdot ${b - b % 10}$, then add them.`, s: R`$${a}\cdot ${b % 10}=${a * (b % 10)}$, $${a}\cdot ${b - b % 10}=${a * (b - b % 10)}$. The sum is ${a * b}.`, v: b * a }; },
      r => { const d = r.i(3, 9), k = r.p([r.i(101, 109), r.i(112, 989)]), n = d * k; return { q: `$${n}\\div ${d}$`, a: k, h: 'Divide from left to right. If the divisor doesn’t fit at some step, write 0.', s: `$${n}\\div ${d}=${k}$. Check: $${k}\\cdot ${d}=${n}$.`, v: n / d }; },
      r => { const d = r.i(12, 35), k = r.i(21, 79), n = d * k; return { q: `$${n}\\div ${d}$`, a: k, h: `Find the first digit: how many times does ${d} go into ${String(n).slice(0, d > Math.floor(n / 10 ** (String(n).length - 2)) ? 3 : 2)}?`, s: `Tens: ${Math.floor(k / 10)}, ones: ${k % 10}, so the answer is ${k}. Check: $${k}\\cdot ${d}=${n}$.`, v: n / d, l: 2 }; }
    ],
    tasks: [
      { q: 'A driving course costs 85,000 tenge. A group of 24 people has paid. How much money is that in total?', a: 2040000, u: '₸', h: 'Work out $85\\cdot 24$, then add three zeros at the end.', s: '$85\\cdot 24=2040$, so the total is 2,040,000.', v: 85000 * 24 },
      { q: '1,344 sheets of paper were split equally into 32 folders. How many sheets are in each folder?', a: 42, h: 'Estimate: $32\\cdot 40=1280$.', s: '$1344-1280=64=32\\cdot 2$. So the answer is 42.', v: 1344 / 32 },
      { q: 'One person worked out $38\\cdot 52$ and got $1\\,776$. Another got $1\\,976$. Who is right?', opts: ['the second, $1\\,976$', 'the first, $1\\,776$', 'both are wrong'], h: 'Estimate: $40\\cdot 50=2000$. Then look at $38\\cdot 2=76$ and $38\\cdot 50=1900$.', s: '$1900+76=1976$.', v: 38 * 52 === 1976, l: 2 },
      { q: 'A store sold 3,080 bottles of water in 14 days, the same number every day. How many will it sell in 30 days at the same rate?', a: 6600, h: 'First find the sales for one day.', s: '$3080\\div 14=220$ per day, $220\\cdot 30=6600$.', v: 3080 / 14 * 30, l: 3 }
    ] });

  T({ id: 'edinicy', st, s, g: 3, t: 'Units of measurement and time', need: ['stolbik'], goal: 'Convert meters, kilograms, hours and minutes with ease.',
    say: R`
A prefix tells you how many times bigger or smaller the unit is: **kilo** means 1,000, **centi** means one hundredth, **milli** means one thousandth.
${fig.table({ h: ['Length', 'Mass', 'Time'], r: [['1 km = 1,000 m', '1 t = 1,000 kg', '1 h = 60 min'], ['1 m = 100 cm', '1 quintal = 100 kg', '1 min = 60 s'], ['1 cm = 10 mm', '1 kg = 1,000 g', '1 day = 24 h']] })}
**How to know whether to multiply or divide.** You always need more of the smaller units. Going to smaller units, multiply. Going to larger units, divide. $3$ km is $3\cdot 1000=3000$ m, and $450$ cm is $450\div 100$, which is 4 m 50 cm.

**Be careful with time.** It runs on 60, not 100. So 1 h 30 min is 90 minutes, not 130. And 2.5 hours is 2 h 30 min, not 2 h 50 min.

**How much time has passed.** To get from 9:40 to 11:15, it helps to go in jumps: twenty minutes to 10:00, another hour to 11:00, and 15 more minutes to 11:15. That’s 1 h 35 min in total.`,
    rule: 'Multiply to get to smaller units, divide to get to larger ones. An hour has 60 minutes, or 3,600 seconds.',
    ex: [{ q: 'Convert 3 h 25 min to minutes.', s: ['Three hours: $3\\cdot 60=180$ minutes.', 'Add 25: $180+25=205$.'], a: '205 min' }],
    oops: ['Thinking that 1 h 20 min is 1.2 hours. It’s actually $1\\frac{20}{60}=1\\frac13$ hours.'],
    gen: [
      r => { const h = r.i(2, 9), m = r.i(3, 57); return { q: `How many minutes are in ${h} h ${m} min?`, a: h * 60 + m, u: 'min', h: 'Every hour has 60 minutes.', s: `$${h}\\cdot 60+${m}=${h * 60 + m}$.`, v: (h + m / 60) * 60 }; },
      r => { const a = r.i(2, 40), k = r.p([['km', 'm', 1000], ['m', 'cm', 100], ['kg', 'g', 1000], ['cm', 'mm', 10], ['t', 'kg', 1000]]); return { q: `Convert ${a} ${k[0]} to ${k[1]}.`, a: a * k[2], u: k[1], h: `1 ${k[0]} = ${k[2]} ${k[1]}.`, s: `$${a}\\cdot ${k[2]}=${a * k[2]}$.`, v: a * k[2] / 1 }; },
      r => { const h = r.i(7, 15), m = r.i(1, 11) * 5, d = r.i(13, 40) * 5, e = h * 60 + m + d, p = x => String(x).padStart(2, '0'); return { q: `A trip started at ${h}:${p(m)} and ended at ${Math.floor(e / 60)}:${p(e % 60)}. How many minutes did it take?`, a: d, u: 'min', h: 'First get to the next full hour, then count the hours.', s: `It’s ${60 - m} min to ${h + 1}:00, and another ${e - (h + 1) * 60} from ${h + 1}:00 to the end. The total is ${d}.`, v: (Math.floor(e / 60) - h) * 60 + e % 60 - m, l: 2 }; }
    ],
    tasks: [
      { q: 'How many seconds are in 1 hour?', a: 3600, u: 's', h: '60 minutes of 60 seconds each.', s: '$60\\cdot 60=3600$.', v: 60 * 60 },
      { q: 'A board 2 m 40 cm long was cut into 8 equal pieces. How many centimeters long is each piece?', a: 30, u: 'cm', h: 'Convert everything to centimeters.', s: '2 m 40 cm = 240 cm, $240\\div 8=30$.', v: 240 / 8 },
      { q: 'A lesson started at 18:30 and lasted 1 h 50 min. How many minutes past 20:00 did it end?', a: 20, h: '18:30 plus 1 h 50 min.', s: '18:30 + 1 h = 19:30, plus 50 min = 20:20. That’s twenty minutes past.', v: (18 * 60 + 30 + 110) % 60, l: 2 },
      { q: 'How many minutes are in 0.75 of an hour?', a: 45, u: 'min', h: 'That’s three quarters of an hour.', s: '$60\\div 4\\cdot 3=45$.', v: .75 * 60, l: 2 }
    ] });

  T({ id: 'zadachi4', st, s, g: 4, t: 'Speed, time, distance, price', need: ['edinicy'], goal: 'See that all these problems work the same way.',
    say: R`
A speed of 60 km/h means 60 kilometers in **every** hour. In 3 hours you cover three of these chunks: $60\cdot 3=180$ km.
${fig.model({ rows: [['Trip', [1, '60 km', 1], [1, '60 km'], [1, '60 km', 1]]] })}
All three formulas come from this. Don’t memorize them separately: if you know one, you get the others by doing the reverse operation.

- distance: $S=v\cdot t$
- speed: $v=S\div t$
- time: $t=S\div v$

**Shopping** works in exactly the same way: cost = price · quantity. So does **work**: amount done = amount per hour · hours. There’s always “per unit,” “how many” and “total.”

**Toward each other and catching up.** If two cars drive toward each other at 60 and 80 km/h, the distance between them shrinks by $60+80=140$ km every hour. This is their closing speed. If one car is catching up with the other, the gap shrinks only by the difference: $80-60=20$ km per hour.`,
    rule: R`$S=v\cdot t$. Moving toward each other or apart: add the speeds. Catching up: subtract them.`,
    ex: [{ q: 'Two cities are 420 km apart. Two cars leave them at the same time and drive toward each other at 65 and 75 km/h. After how many hours will they meet?', s: ['Every hour they get $65+75=140$ km closer.', 'Together they have to cover 420 km: $420\\div 140=3$.', 'Check: $65\\cdot 3+75\\cdot 3=195+225=420$.'], a: '3 hours' }],
    oops: ['Adding the speeds when one car is catching up with the other.', 'Mixing minutes with km/h. Convert everything to hours first.'],
    gen: [
      r => { const v = r.i(5, 11) * 10, t = r.i(2, 7); return { q: `A car is going ${v} km/h. How far will it go in ${t} h?`, a: v * t, u: 'km', h: 'It covers the same distance every hour.', s: `$${v}\\cdot ${t}=${v * t}$.`, v: v * t }; },
      r => { const v = r.i(5, 11) * 10, t = r.i(2, 7); return { q: `A car covered ${v * t} km in ${t} h at a constant speed. What was the speed?`, a: v, u: 'km/h', h: 'How many kilometers did it cover in one hour?', s: `$${v * t}\\div ${t}=${v}$.`, v: v * t / t }; },
      r => { const a = r.i(5, 9) * 10, b = r.i(5, 9) * 10, t = r.i(2, 5); return { q: `Two cars drove toward each other at ${a} and ${b} km/h and met after ${t} h. How far apart were they at the start?`, a: (a + b) * t, u: 'km', h: 'How much closer did they get every hour?', s: `$${a}+${b}=${a + b}$ km per hour, $${a + b}\\cdot ${t}=${(a + b) * t}$.`, v: a * t + b * t, l: 2 }; },
      r => { const d = r.i(1, 4) * 10, b = r.i(5, 7) * 10, a = b + d, t = r.i(2, 5); return { q: `A bus (${b} km/h) is ${d * t} km ahead of a car (${a} km/h). In how many hours will the car catch up?`, a: t, u: 'h', h: 'How much does the gap shrink in an hour?', s: `$${a}-${b}=${d}$ km per hour, $${d * t}\\div ${d}=${t}$.`, v: d * t / (a - b), l: 3 }; }
    ],
    tasks: [
      { q: '6 liters of gas cost 1,230 tenge. How much do 40 liters cost?', a: 8200, u: '₸', h: 'Find the price of one liter.', s: '$1230\\div 6=205$, $205\\cdot 40=8200$.', v: 1230 / 6 * 40 },
      { q: 'Someone walked 3 km in 45 minutes. How many kilometers will they walk in 2 hours at the same speed?', a: 8, u: 'km', h: 'How far do they get in 15 minutes?', s: '1 km in 15 min, 4 km in an hour, 8 km in 2 hours.', v: 3 / 45 * 120, l: 2 },
      { q: 'A skilled worker makes 12 parts an hour, and a trainee makes 8. How many hours will it take them to make 100 parts together?', a: 5, u: 'h', h: 'How many do they make together in an hour?', s: '$12+8=20$, $100\\div 20=5$.', v: 100 / (12 + 8), l: 2 },
      { q: 'A car drove at 90 km/h for the first 2 hours and at 60 km/h for the next 3 hours. How far did it go?', a: 360, u: 'km', h: 'Work out the two parts separately.', s: '$180+180=360$.', v: 90 * 2 + 60 * 3, l: 2 }
    ] });

  T({ id: 'ploshad4', st, s: 'Geometry', g: 4, t: 'Perimeter and area of a rectangle', need: ['umndel'], goal: 'Stop mixing up the fence and the floor: perimeter and area.',
    say: R`
**Perimeter** is the length of a fence around a piece of land. It’s measured in meters. **Area** is how many 1-by-1 meter tiles it takes to cover a floor. It’s measured in square meters.
${fig.grid({ a: 7, b: 4, la: '7 m', lb: '4 m' })}
There are 7 tiles in a row and 4 rows. That’s $7\cdot 4=28$ tiles, or 28 m². And the fence is $7+4+7+4=22$ m.

**Why a square meter is 10,000 cm², not 100.** A meter is 100 cm. A square 100 by 100 centimeters contains $100\cdot 100=10\,000$ little squares.

**Cut complicated shapes into rectangles.** An L-shaped room is two rectangles: find the area of each and add them. Or complete it to one big rectangle and subtract the extra part.

The same perimeter doesn’t mean the same area. The 1×9 and 5×5 rectangles both have a perimeter of 20, but their areas are 9 and 25.`,
    rule: R`$P=2(a+b)$, $S=a\cdot b$. Square: $P=4a$, $S=a\cdot a$. 1 m² = 10,000 cm², 1 ha = 10,000 m².`,
    ex: [{ q: 'A room has an area of 24 m² and is 6 m long. How many meters of baseboard does it need (ignoring the door)?', s: ['Width: $24\\div 6=4$ m.', 'The baseboard runs along the perimeter: $2\\cdot(6+4)=20$ m.'], a: '20 m' }],
    oops: ['Using area for baseboards and perimeter for flooring.', 'Multiplying meters by centimeters without converting to the same unit.'],
    gen: [
      r => { const a = r.i(3, 15), b = r.i(2, 12); return { q: `A rectangle is ${a} m by ${b} m. Find its area.`, a: a * b, u: 'm²', h: 'How many squares are in a row, and how many rows are there?', s: `$${a}\\cdot ${b}=${a * b}$.`, v: a * b }; },
      r => { const a = r.i(3, 25), b = r.i(2, 20); return { q: `A rectangle is ${a} cm by ${b} cm. Find its perimeter.`, a: 2 * (a + b), u: 'cm', h: 'Walk around the edge: two lengths and two widths.', s: `$2\\cdot(${a}+${b})=${2 * (a + b)}$.`, v: a + b + a + b }; },
      r => { const a = r.i(4, 14), b = r.i(3, 12); return { q: `The perimeter of a rectangle is ${2 * (a + b)} m, and one side is ${a} m. Find the area.`, a: a * b, u: 'm²', h: 'Half the perimeter is the length plus the width.', s: `$${2 * (a + b)}\\div 2=${a + b}$, the other side is $${a + b}-${a}=${b}$, and the area is $${a}\\cdot ${b}=${a * b}$.`, v: ((2 * (a + b) - 2 * a) / 2) * a, l: 2 }; }
    ],
    tasks: [
      { q: 'A 2 m by 3 m rug lies in a 4 m by 5 m room. How many square meters of the floor are uncovered?', a: 14, u: 'm²', h: 'The whole area minus the rug.', s: '$20-6=14$.', v: 4 * 5 - 2 * 3 },
      { q: 'You’re painting a wall that’s 6 m by 3 m. Each square meter takes 200 g of paint. How many kilograms do you need?', a: 3.6, u: 'kg', h: 'Find the area, then the grams, then convert.', s: '$18\\cdot 200=3600$ g $=3.6$ kg.', v: 6 * 3 * .2, l: 2 },
      { q: 'The side of a square is made 3 times longer. How many times larger does the area get?', a: 9, h: 'Draw a 1×1 square and a 3×3 square.', s: 'The big square has 3 rows of 3 small ones, so its area is 9 times larger.', v: 3 * 3, l: 2 },
      { q: 'How many 20 cm × 20 cm tiles do you need for a 2 m × 3 m floor?', a: 150, h: 'How many tiles fit along each side?', s: '$200\\div 20=10$, $300\\div 20=15$, $10\\cdot 15=150$.', v: 200 * 300 / 400, l: 3 }
    ] });
})();
