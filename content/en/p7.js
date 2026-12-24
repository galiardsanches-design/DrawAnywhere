{
  const { num, eq, sci } = M;
  const st = 'p7', S1 = 'Data', S2 = 'The page', S3 = 'Reliability', S4 = 'Project';
  const J = String.raw;
  const orElse = (x, y) => x === null || x === undefined ? y : x;
  const C = (t, c, out, ot) => fig.code({ t, c }) + (out === undefined ? '' : '\n' + fig.code({ t: ot || 'Output', c: out }));

  T({ id: 'p7start', st, s: S1, t: 'Browser console and values', need: ['pkirpich', 'pjs'], goal: 'Open the console, test any line of code in it, and don’t mix up numbers and text.',
    say: R`
A shopkeeper keeps a calculator under the counter. You have one like that in every browser on your computer, except yours can also remember things, compare them, and change a page. It’s called the **console**, and there’s nothing to install.

**Opening it.** Open a new tab and type [[about:blank]] in the address bar. That’s a clean sheet. Press F12 and pick the Console tab. Chrome has a shortcut: Ctrl + Shift + J, or Cmd + Option + J on a Mac. Type [[2 + 2]] and press Enter.
${fig.flow({ s: ['You type a line and press Enter', 'The browser runs it', 'It shows what the line equals'], ret: 'and waits for the next line' })}
Now type [[const price = 240]]. Back comes a gray word, [[undefined]]. It’s not an error: the command put a number in a box, and there’s nothing to report back. Type [[price]] and you’ll see 240. The box lives as long as the page is open. From here on, you’ll see an “Output” block under the code: that’s what the program prints. Your console may draw lists a little differently, but the meaning is the same.

**Why Chrome won’t let you paste code.** It shows newcomers a warning and asks them to type “allow pasting” by hand. There’s a scam behind this: someone sends you a line of code and promises a gift, and the line hands your login to the scammer. So there’s one rule: paste into the console only what you understand, and never what a stranger sent you.

**What kinds of values there are.** The kind of a value is called its **type**. You can ask about it with the word [[typeof]].
${fig.table({ h: ['Value', 'What it is', 'Type'], r: [['[[240]], [[2.5]]', 'a number, with a decimal point', 'number'], ['[["Almaty"]]', 'text, always in quotes', 'string'], ['[[true]], [[false]]', 'yes, no', 'boolean'], ['[[[4, 5]]]', 'a list', 'object'], ['[[{ a: 1 }]]', 'a card with fields', 'object']] })}
There are also two kinds of emptiness. [[undefined]]: nobody put anything there. [[null]]: it’s empty, and that’s on purpose. Ask [[typeof null]] and the language answers object. It’s an old quirk that was left in for good.

**The main trap: digits in quotes.** The number 40 and the text “40” look the same on screen, but they behave differently. When a plus sees text, it glues. Multiplication turns text into a number by itself.
${fig.scene({ h: 176, cap: 'A page field always gives you text. Turn it into a number right at the door', i: [['b', 8, 66, 84, 34, '"40"', 'be'], ['t', 50, 56, 'from field'], ['v', 94, 76, 142, 38, '', 3], ['v', 94, 92, 142, 134, '', 2], ['b', 146, 18, 76, 34, '40', 'bf'], ['t', 184, 12, 'Number', 'middle', 'tkb'], ['v', 224, 35, 252, 35, '', 3], ['b', 256, 18, 66, 34, '45', 'be'], ['t', 238, 70, '40 + 5'], ['b', 146, 118, 76, 34, '"40"', 'be'], ['v', 224, 135, 252, 135, '', 2], ['b', 256, 118, 66, 34, '"405"', 'be'], ['t', 238, 170, '"40" + 5']] })}
${C('glue.js', J`const liters = "40";   // a field sends text
const price = 240;

console.log(liters + price);
console.log(liters * price);
console.log(Number(liters) + price);`, J`40240
9600
280`)}
The multiplication worked, and that’s why people often find this bug only when they add delivery to the total.

**Number is strict.** People type into a field the way they’re used to. In Kazakhstan that’s “5 000” and “2,5”. But Number expects digits and a point, with no spaces inside.
${C('number.js', J`console.log(Number("2.5"));
console.log(Number("2,5"));
console.log(Number("5 000"));
console.log(parseInt("5 000"));
console.log(Number(""));`, J`2.5
NaN
NaN
5
0`)}
[[NaN]] stands for “not a number”: the conversion failed. That’s at least an honest answer. The last two lines are more dangerous: [[parseInt]] silently took 5 out of five thousand, and the empty field became zero. So first you clean the text, then you check it.
${C('to-number.js', J`function toNumber(text) {
  const clean = text
    .replace(/\s/g, "")    // remove all spaces
    .replace(",", ".");    // comma to point
  if (clean === "") return NaN;
  return Number(clean);
}

console.log(toNumber("5 000"));
console.log(toNumber("2,5"));
console.log(toNumber("forty"));
console.log(Number.isNaN(toNumber("")));`, J`5000
2.5
NaN
true`)}
You check with the question [[Number.isNaN(x)]], not with the comparison [[x === NaN]]: [[NaN]] isn’t equal even to itself.

**Putting a value inside text** is easiest with backticks, the key to the left of 1. Inside them, a dollar sign with curly braces means “insert it here.”
${C('template.js', 'const liters = 40;\nconst price = 240;\nconst sum = liters * price;\nconsole.log(`${liters} L, total ${sum} tenge`);', '40 L, total 9600 tenge')}
**What counts as “no.”** You can put any value into the condition [[if (x)]], and JavaScript decides for itself whether it looks like a “yes.” The six common “no” values: [[false]], [[0]], [[""]], [[null]], [[undefined]], [[NaN]]. Everything else is a “yes,” even the text [["0"]] and an empty list. That zero on the list will cause us trouble later.`,
    rule: R`Not sure about a line of code? Test it in the console. A field gives you text: turn it into a number right away and ask [[Number.isNaN]]. A plus next to text glues. [[undefined]] after a command isn’t an error. Never paste a stranger’s code into the console.`,
    ex: [
      { q: 'A construction calculator. Someone entered a height of “2,5”, and the page showed [[NaN]]. The code: [[const h = Number(field.value)]]. Where should you fix it?', s: ['[[NaN]] means that a conversion to a number failed somewhere. From there it infects everything: [[NaN]] plus 100 is also [[NaN]].', 'Go to the very beginning, to the field. Test it in the console: [[Number("2,5")]] gives [[NaN]].', 'You could ask people to type a point. But in Kazakhstan people write a comma, and tomorrow they’ll slip again.', 'Fix it at the entrance: replace the comma with a point, remove the spaces, then convert.', 'If it’s still [[NaN]] after that, show a hint next to the field: “enter a number, for example 2,5.”'], a: 'Fix the entrance, not the place where you saw [[NaN]]. The person is right, and the code has to understand them' },
      { q: 'The page has [[if (seats) show("Seats left: " + seats)]]. When the seats dropped to 0, the message vanished completely. Why?', s: ['The [[if]] holds the number itself, not a comparison.', 'Zero is one of the values that count as “no.”', 'With five seats the condition is “yes,” with zero it’s “no,” and the message isn’t shown.', 'The author meant to ask “do we know the number of seats?” but asked “is it not zero?”', 'Write the whole question: [[if (seats !== undefined)]]. And give zero its own message: “no seats left.”'], a: 'Zero is an answer too. With numbers, write the full comparison' },
      { q: 'A price was rounded to two decimals: [[const p = (1250).toFixed(2)]]. Then delivery was added: [[p + 100]]. What came out?', s: ['Test it in the console: [[typeof (1250).toFixed(2)]] answers string. The rounding gave back **text**, [["1250.00"]], ready to be displayed.', 'The plus sees text and glues: [["1250.00100"]].', 'The order is wrong: first you calculate with numbers, then you turn the result into text for the screen, once.', 'Correct: [[(1250 + 100).toFixed(2)]], which is [["1350.00"]].'], a: 'toFixed goes last, right before you show the value', v: (1250).toFixed(2) + 100 === '1250.00100' && (1250 + 100).toFixed(2) === '1350.00' }
    ],
    tog: [{ q: 'A page calculates the cost of a trip. The fields: liters [["40"]], price [["240"]], toll road [["1 000"]]. The code: [[const total = liters * price + road]]. Let’s catch every bug before a person sees it.', st: [
      { q: 'What does [["40" * "240"]] give?', ph: 1, a: 9600, u: 'tenge', v: '40' * '240', h: 'Multiplication turns text into a number by itself.', s: R`$40\cdot240=9600$. We got lucky here: multiplication has no second meaning, so the text became a number.` },
      { q: 'What happens when [["1 000"]] is added to 9600?', opts: ['The text “96001 000”', 'The number 10,600', 'The number 9601', 'The answer [[NaN]]'], v: 9600 + '1 000' === '96001 000', h: 'There’s text to the right of the plus.', s: 'One of the two is text, so the plus glues. The space inside stayed too.' },
      { q: 'The programmer added Number: [[Number("1 000")]]. What will it return?', opts: ['[[NaN]], because of the space', 'The number 1000', 'The number 1, up to the space'], v: Number.isNaN(Number('1 000')), h: 'Number takes the whole string or nothing.', s: 'parseInt would return 1, because it reads up to the first character it doesn’t understand. Number is stricter: either the whole string is a number, or you get [[NaN]].' },
      { q: 'We use our [[toNumber]] for all three fields. What’s the total?', ph: 1, a: 10600, u: 'tenge', v: (() => { const t = x => Number(x.replace(/\s/g, '').replace(',', '.')); return t('40') * t('240') + t('1 000'); })(), h: '9600 plus the road.', s: R`$40\cdot240+1000=10\,600$ tenge.` } ], end: 'All three fields go through one door at the entrance, and past it only numbers live in the code. This rule will save you more often than any clever trick.' }],
    oops: ['Being scared of [[undefined]] after a command. The command ran, it has no answer to give.', 'Checking [[x === NaN]]. That’s always “no.” Ask [[Number.isNaN(x)]].', 'Converting everything with [[parseInt]]. It will silently turn “5 000” into 5 and “2,5” into 2.', 'Pasting a line from a chat or a video into the console. It will run in your name on the site where you’re logged in.'],
    cmp: 'Text made of digits is a price tag, and a number is money. You can tape two price tags together, 40 and 240, and get a price tag that says 40240. To add them, you have to read them and do the math. Where the comparison breaks down: a cashier won’t tape tags together instead of adding, because they know why they’re there. JavaScript doesn’t know and won’t ask.',
    life: ['**Checking what AI says.** Did it write a line with a tricky condition? Copy it, put in your own value, and look at the answer. Ten seconds instead of an argument.', '**Any site under a microscope.** On your own page, type [[document.title]] and you’ll see its title. That’s how the console talks to a live page.', '**A calculator with memory.** Put the exchange rate in a box and convert prices: [[const rate = 520]], then [[15 * rate]]. The up arrow brings back the previous line.', '**A number field.** Even [[<input type="number">]] gives you text in [[value]]. You need to convert it there too.'],
    teach: { say: 'A computer sees a difference between digits on a slip of paper and a real amount. Two slips, “2” and “3”, side by side make “23”. To get five, you have to tell it: these are numbers.', ask: ['Why does [["2" + 3]] give 23, while [["2" * 3]] gives 6?', 'A plus can do two jobs: add and glue. It saw text, so it glued. Multiplication has only one job, so it turns the text into a number.'], do: 'The game “guess first, then press,” 15 minutes. Open the console on [[about:blank]]. Write your answers on paper, then type: 1) [["7" + 1]]; 2) [["7" - 1]]; 3) [[Number("7,5")]]; 4) [[typeof null]]; 5) [["10" > "9"]]; 6) [[10 > 9]]; 7) [[Boolean("0")]]; 8) [[0.1 + 0.2 === 0.3]]. Check yourself: "71", 6, [[NaN]], "object", false (texts are compared by the first character, and “1” comes before “9”), true, true, false. Where you slipped, make up two more examples of your own.' },
    tasks: [
      { q: 'You typed [[const a = 5]] and the console answered [[undefined]]. What does that mean?', opts: ['The command ran, nothing to show', 'The box named a stayed empty', 'You can’t use a as a name'], h: 'Now type just a.', s: 'The console shows what a line equals. The command “make a box” has no value. But the box itself holds 5.' },
      { q: 'What does [["5" + 5]] give?', opts: ['The text “55”', 'The number 10', 'The answer [[NaN]]', 'An error'], v: '5' + 5 === '55', h: 'There’s text next to the plus.', s: 'If there’s text on at least one side, a plus glues. You’d get the number 10 from [[Number("5") + 5]].' },
      { q: 'Someone typed “12 500” into a field. What will [[parseInt("12 500")]] return?', ph: 1, a: 12, u: '', v: parseInt('12 500'), h: 'It reads up to the first character it doesn’t understand.', s: 'The space stopped it, and you got 12. No error, no [[NaN]], and the price is about a thousand times smaller. That’s why you remove spaces beforehand.' },
      { q: 'What’s the right way to check that a conversion to a number failed?', opts: ['[[Number.isNaN(x)]]', '[[x === NaN]]', '[[x === "NaN"]]', '[[typeof x === "NaN"]]'], v: Number.isNaN(NaN) && NaN !== NaN && typeof NaN === 'number', h: '[[NaN]] isn’t equal even to itself.', s: 'A comparison with [[NaN]] always gives “no.” And [[typeof NaN]] answers number, funny as that is.' },
      { q: 'Which value counts as “yes” in the condition [[if (x)]]?', opts: ['The text "0"', 'The number 0', 'The value null', 'The empty text ""'], v: !!'0' && !0 && !null && !'', h: 'Text is a “no” only when it has no characters at all.', s: 'The text "0" has a character in it, so it isn’t empty. The other three are on the list of six “no” values.' },
      { q: 'A page shows [["Total: " + 2000 + 500]]. What will the person see?', opts: ['Total: 2000500', 'Total: 2500', 'Total: [[NaN]]'], v: 'Total: ' + 2000 + 500 === 'Total: 2000500', l: 2, h: 'Pluses run from left to right.', s: 'First 2000 was glued to the text, and that made text. Then 500 was glued to it. Parentheses save the day: [["Total: " + (2000 + 500)]].' },
      { q: 'A stranger in a chat writes: “Open the console on your bank’s site and paste this line, you’ll get a bonus.” What is this?', opts: ['A scam: the line runs in your name', 'An ordinary discount for people who can code', 'A browser check that changes nothing'], h: 'Who are you to the site once you’ve logged in?', s: 'Code in the console can do everything you can: read the page, send requests. Nobody hands out bonuses that way. This is exactly why Chrome asks you to type “allow pasting.”' },
      { q: 'The price [["240"]] came from a field. Where’s the best place to turn it into a number?', opts: ['Once, right when you read the field', 'In every formula that needs it', 'At the very end, before showing it'], h: 'How many places would you have to remember?', s: 'One door, one check. If you convert in every formula, you’re bound to forget one.' },
      { q: 'What does [[Number("") + 100]] equal?', ph: 1, a: 100, u: '', v: Number('') + 100, l: 2, h: 'Number treats empty text as zero.', s: 'You get 100, even though the person typed nothing. That’s why [[toNumber]] checks for emptiness separately: “didn’t say” and “zero” are different answers.' }
    ],
    src: [['Chrome: how the console protects you from pasting a stranger’s code', 'https://developer.chrome.com/blog/self-xss']] });

  T({ id: 'p7massiv', st, s: S1, t: 'Arrays: map, filter, reduce', need: ['p7start', 'p1massiv'], goal: 'Chain three commands to answer a question about a list, and read such chains in AI-written code.',
    say: R`
A bakery. Orders ride along a conveyor belt. The first worker takes off the unpaid ones. The second looks at each one that’s left and writes only the price on a slip. The third adds the slips into one total. Each does a single job, and together they answer the question “how much money came in?”

In JavaScript, these three are called [[filter]], [[map]], and [[reduce]]. In AI-written code they’re everywhere. Once you learn to read them aloud, a lot of code stops being a riddle.
${fig.scene({ h: 208, cap: 'filter kept three of four, map took prices, reduce added them', i: [['t', 6, 34, 'orders', 'start', 'tkb'], ['b', 66, 14, 60, 30, 'cake', 'bf'], ['b', 130, 14, 60, 30, 'bread', 'bf'], ['b', 194, 14, 60, 30, 'pie', 'be'], ['b', 258, 14, 60, 30, 'bun', 'bf'], ['v', 96, 48, 96, 66, '', 1], ['v', 160, 48, 160, 66, '', 1], ['v', 288, 48, 288, 66, '', 1], ['t', 6, 90, 'filter', 'start', 'tkb'], ['b', 66, 70, 60, 30, 'cake', 'bf'], ['b', 130, 70, 60, 30, 'bread', 'bf'], ['b', 258, 70, 60, 30, 'bun', 'bf'], ['v', 96, 104, 96, 122, '', 1], ['v', 160, 104, 160, 122, '', 1], ['v', 288, 104, 288, 122, '', 1], ['t', 6, 146, 'map', 'start', 'tkb'], ['b', 66, 126, 60, 30, '9000', 'be'], ['b', 130, 126, 60, 30, '400', 'be'], ['b', 258, 126, 60, 30, '600', 'be'], ['v', 96, 160, 150, 178, '', 3], ['v', 160, 160, 178, 176, '', 3], ['v', 288, 160, 232, 178, '', 3], ['t', 6, 198, 'reduce', 'start', 'tkb'], ['b', 156, 178, 74, 28, '10000', 'bf']] })}
**First, the arrow notation.** The line [[(o) => o.paid]] is a tiny function. On the left is what it was given, on the right is what it returns. Read it aloud: “take the order o, return its paid field.” The letter can be anything, it’s a nickname for one item.
${C('bakery.js', J`const orders = [
  { name: "cake", price: 9000, paid: true },
  { name: "bread", price: 400, paid: true },
  { name: "pie", price: 2500, paid: false },
  { name: "bun", price: 600, paid: true },
];

const paid = orders.filter((o) => o.paid);
const prices = paid.map((o) => o.price);
const total = prices.reduce((sum, p) => sum + p, 0);

console.log(paid.length);
console.log(prices);
console.log(total);`, J`3
[ 9000, 400, 600 ]
10000`)}
- [[filter]] asks each item a yes-or-no question and **keeps** the ones that answered “yes.” The items themselves don’t change.
- [[map]] **transforms** each item into exactly one thing. Three went in, exactly three come out.
- [[reduce]] **folds** the whole list into one value. It works with two things: what’s been collected so far and the next item. The 0 at the end is where to start.

All three give you something new and don’t touch the original list. That’s why you can put them one after another with dots. This is called a **chain**.

**Reduce in slow motion.** It scares everyone until you write out the rounds.
${fig.table({ h: ['Round', 'sum before', 'p', 'sum after'], r: [['1', '0', '9000', '9000'], ['2', '9000', '400', '9400'], ['3', '9400', '600', '**10000**']] })}
**What that zero is for.** Leave it out, and on an ordinary list everything works. But on a day with no orders, the page will crash. In the example, [[try]] means just that, “try this,” and [[catch]] means “catch the error.” The lesson “fetch, async, and await” covers them in detail.
${C('empty.js', J`const none = [];

console.log(none.reduce((sum, p) => sum + p, 0));

try {
  none.reduce((sum, p) => sum + p);
} catch (e) {
  console.log(e.message);
}`, J`0
Reduce of empty array with no initial value`)}
**Braces that swallow the answer.** If there’s a curly brace after the arrow, the function no longer returns anything by itself. You need the word [[return]].
${C('braces.js', J`const nums = [1, 2, 3];

console.log(nums.map((n) => n * 10));
console.log(nums.map((n) => { n * 10; }));
console.log(nums.map((n) => { return n * 10; }));`, J`[ 10, 20, 30 ]
[ undefined, undefined, undefined ]
[ 10, 20, 30 ]`)}
**Sorting with a surprise.** Without a hint, [[sort]] compares numbers as words, by the first character. The rule [[(a, b) => a - b]] says: calculate the difference. If it’s negative, a goes first.
${C('sort.js', J`const km = [9, 100, 25];

console.log(km.toSorted());
console.log(km.toSorted((a, b) => a - b));
console.log(km);`, J`[ 100, 25, 9 ]
[ 9, 25, 100 ]
[ 9, 100, 25 ]`)}
The method [[toSorted]] gives you a new list, while the older [[sort]] rearranges yours right in place. The last line shows that the original order is intact.

**Four more you’ll meet every day.**
${fig.table({ h: ['Command', 'Question', 'Answer'], r: [['[[find]]', 'who’s the first match?', 'one item or nothing'], ['[[some]]', 'is there at least one?', 'true or false'], ['[[every]]', 'are they all like that?', 'true or false'], ['[[forEach]]', 'do something with each', 'returns nothing']] })}`,
    rule: R`[[filter]] keeps, [[map]] transforms, [[reduce]] folds. All three give you something new, and the original list stays intact. Always give reduce a starting value. After [[=> {]] you need return. Sort numbers with the rule [[(a, b) => a - b]].`,
    ex: [
      { q: 'You need a list of names of everyone who owes more than 5000, from the biggest debt to the smallest. How do you build the chain?', s: ['Break the request into command words. “Who owes more than” is selection: [[filter]].', '“From the biggest to the smallest” is sorting: [[toSorted((a, b) => b.debt - a.debt)]]. The letters are swapped so that the big ones go first.', '“Names” is a transformation: take one field from each card, [[map((c) => c.name)]].', 'Order matters: take the names last. Take them earlier, and there’s nothing left to sort by, because the debts are gone.', 'Put it together: [[clients.filter(...).toSorted(...).map(...)]].'], a: 'Select, sort, transform. Throw away the extra data at the very end' },
      { q: 'AI wrote: [[orders.map((o) => { sendMessage(o.phone); })]]. It works. What’s wrong with it?', s: ['[[map]] promises a new list, but here the list is nothing but [[undefined]], and nobody uses it.', 'Whoever reads this will look for where the result went. The code lies about its intention.', 'For “do this with each one,” there’s [[forEach]] or an ordinary [[for]].', 'But there’s a more important question: sending goes over the network. Neither map nor forEach will wait for it.', 'So here you use [[for (const o of orders) { await sendMessage(o.phone); }]].'], a: 'map is only for transforming. For jobs that involve waiting, use an ordinary for loop' },
      { q: 'A check before printing a receipt: [[const allPaid = orders.every((o) => o.paid)]]. There isn’t a single order, yet the page says “Everything is paid!” Why?', s: ['[[every]] looks for someone who breaks the rule. If it doesn’t find one, it answers “yes.”', 'An empty list has no rule breakers, so the answer is [[true]]. Logically correct, strange for a human.', '[[some]] is the other way around: in an empty list it finds nobody, so the answer is [[false]].', 'One question up front fixes it: [[orders.length > 0 && orders.every(...)]]. And emptiness gets its own message: “no orders yet.”'], a: 'An empty list is a separate case. You have to spell it out yourself', v: [].every(x => x) === true && [].some(x => x) === false },
      { q: 'You need the highest price among the orders. AI suggested [[Math.max(...orders.map((o) => o.price))]]. Let’s check it.', s: ['map pulled out the prices: 9000, 400, 2500, 600.', 'The three dots poured them out of the list, and [[Math.max]] got four numbers. The answer is 9000, correct.', 'The second question is always about emptiness. Ask the console: [[Math.max()]] with no numbers answers [[-Infinity]], “minus infinity.”', 'The page would say “Most expensive order: [[-Infinity]].”', 'So before calculating, check [[orders.length === 0]] and show a dash.'], a: 'The ordinary case is right, the empty one isn’t. One run caught it', v: Math.max(9000, 400, 2500, 600) === 9000 && Math.max() === -Infinity }
    ],
    tog: [{ q: 'Fill-ups for the month: [[[{ l: 40, p: 240 }, { l: 10, p: 250 }, { l: 30, p: 240 }]]], where l is liters and p is the price per liter. How much was spent on the fill-ups of at least 20 liters?', st: [
      { q: 'Which command comes first?', opts: ['filter: select by liters', 'map: take the prices per liter', 'reduce: add up the liters'], h: 'Which words in the question say “not all of them”?', s: '“Of at least 20 liters” is selection: [[filter((f) => f.l >= 20)]]. The first and the third stay.' },
      { q: 'Next comes [[map((f) => f.l * f.p)]]. What does the second remaining one turn into, 30 liters at 240 each?', ph: 1, a: 7200, u: 'tenge', v: 30 * 240, h: 'Liters times price.', s: R`$30\cdot240=7200$. And the first one gives $40\cdot240=9600$. The list is now 9600, 7200.` },
      { q: 'Now [[reduce((sum, x) => sum + x, 0)]]. What’s the answer?', ph: 1, a: 16800, u: 'tenge', v: [{ l: 40, p: 240 }, { l: 10, p: 250 }, { l: 30, p: 240 }].filter(f => f.l >= 20).map(f => f.l * f.p).reduce((s, x) => s + x, 0), h: '0, then 9600, then 7200 more.', s: R`$0+9600+7200=16\,800$ tenge.` },
      { q: 'It’s a new month with no fill-ups yet. What will the whole chain return?', opts: ['0, the starting value saves it', 'An error, the list is empty', '[[undefined]], nothing to count'], v: [].filter(f => f.l >= 20).map(f => f.l * f.p).reduce((s, x) => s + x, 0) === 0, h: 'What does reduce have at the very end?', s: 'On an empty list, filter and map give an empty list. reduce takes its zero and returns it. Without the zero you’d get an error.' } ], end: 'The question itself told you the commands: “which ones” is filter, “how much was each” is map, “in total” is reduce. You can break down almost any request about a list this way.' }],
    oops: ['Forgetting the starting value in [[reduce]]. The bug will wait for the first empty day.', 'Adding curly braces and forgetting [[return]]. The list fills up with [[undefined]], and there’s no error.', 'Sorting numbers without a rule. 100 ends up before 25, and 25 before 9.', 'Thinking [[filter]] removed something from your list. It returned a new one. If you didn’t take the result, nothing changed.'],
    cmp: 'It’s a recipe for potatoes: pick out the good ones, peel each one, put them all in one pot. Picking changes how many there are, peeling changes how they look, the pot gathers them into one. Where the comparison breaks down: in a kitchen, there are no unpeeled potatoes left afterward, but here the original list lies untouched, and you’re working with a copy.',
    life: ['**A spreadsheet in Excel.** A column filter is filter, a new column with a formula is map, the total at the bottom is reduce. You’ve already used all of this.', '**Reading other people’s code.** When you see a chain, say it aloud in plain words: “keep the ones that…, turn them into…, add them up.” If the sentence doesn’t come together, ask the author or AI.', '**Checking a chain.** Cut it off after the first command and print the result. Then after the second. You’ll see right away at which step people went missing.', '**A request to AI.** “Write it as a chain and show the answer for three records and for an empty list.” The second half of the request matters more than the first.'],
    teach: { say: 'We have a box of blocks. Filter: keep only the red ones. Map: put a number sticker on each. Reduce: build one tower out of all of them.', ask: ['There were 10 blocks. How many can there be after map? And after filter?', 'After map, exactly 10: each one was transformed, none got lost. After filter, anywhere from 0 to 10, depending on which ones fit.'], do: 'Takes 20 minutes. In the console, make a list of five things you bought, with the fields name, price, food (true or false). Get each of these with a single chain: 1) the total spent on food; 2) the names of everything over 1000, in alphabetical order; 3) whether there’s at least one purchase over 10,000. To check, work out the same things on paper. Then replace the list with an empty one, [[[]]], and run all three lines again: you should get 0, an empty list, and false, with no errors.' },
    tasks: [
      { q: 'There were 8 items and you applied [[map]]. How many are there now?', opts: ['Exactly 8', 'From 0 to 8', 'Only 1', 'More than 8'], h: 'Peeling potatoes.', s: 'map turns each one into one new item. filter changes how many there are, and reduce folds them into one value.' },
      { q: 'What does [[[3, 8, 5].filter((n) => n > 4)]] return?', opts: ['[8, 5]', '[false, true, true]', '8', '[3]'], v: JSON.stringify([3, 8, 5].filter(n => n > 4)) === '[8,5]', h: 'Whoever answered “yes” stays as is.', s: 'map with the same question would give a list of true and false. [[find]] would give the single number 8, the first match.' },
      { q: 'What does [[[2, 3, 4].reduce((a, n) => a * n, 1)]] equal?', ph: 1, a: 24, u: '', v: [2, 3, 4].reduce((a, n) => a * n, 1), h: 'Start with 1 and multiply on every round.', s: R`$1\cdot2\cdot3\cdot4=24$. For multiplication you start with one. With zero, the answer would always be zero.` },
      { q: 'After [[list.map((x) => { x.name })]] the page is empty. Why?', opts: ['There are braces but no return', 'map is missing a starting value', 'map can’t work with objects'], h: 'What comes after the arrow?', s: 'With a curly brace, the function returns only what follows return. It’s reduce that needs a starting value, not map.' },
      { q: 'What does [[[10, 9, 1].toSorted()]] give without a rule?', opts: ['[1, 10, 9]', '[1, 9, 10]', '[10, 9, 1]'], v: JSON.stringify([10, 9, 1].sort()) === '[1,10,9]', h: 'It compares them as words: by the first character.', s: 'The first character of “10” is 1, which comes before 9. To get 1, 9, 10, you need [[(a, b) => a - b]].' },
      { q: 'You need to know whether at least one order is unpaid. What’s the best fit?', opts: ['orders.some((o) => !o.paid)', 'orders.every((o) => !o.paid)', 'orders.map((o) => !o.paid)'], h: 'The ! sign means “not.”', s: '[[some]] looks for the first match and stops. [[every]] would ask whether all of them are unpaid. map would return a whole list of answers.' },
      { q: 'The line [[orders.filter((o) => o.paid);]] stands on its own, and the unpaid orders are still on the screen. Why?', opts: ['The new list wasn’t put anywhere', 'filter only removes from the end', 'You can’t check the paid field this way'], h: 'Does filter change the original list?', s: 'It returned a new list, and that list was lost. You need [[const paid = orders.filter(...)]] and then show paid.' },
      { q: 'You need the phone numbers of clients from Almaty. Which order is right?', opts: ['filter by city, then map', 'map the phones, then filter', 'reduce the cities, then filter'], h: 'What’s left after map?', s: 'After map, only phone numbers are left, and you can’t check the cities anymore. Select first, drop the extra data at the end.' },
      { q: 'A chain calculates the average order: the sum divided by [[orders.length]]. What will the page show if there are no orders?', opts: ['[[NaN]]', '0', '[[Infinity]]', '[[undefined]]'], v: Number.isNaN([].reduce((a, b) => a + b, 0) / [].length), l: 2, h: 'The sum is zero, and so is the count.', s: 'In JavaScript, 0 divided by 0 is [[NaN]]. You’d get [[Infinity]] by dividing something other than zero by zero. Check for emptiness before you divide.' }
    ],
    src: [['MDN: arrays in JavaScript', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array']] });

  T({ id: 'p7obekt', st, s: S1, t: 'Objects and copies', need: ['p7massiv', 'p1hash'], goal: 'Read and change a data profile, safely check empty fields, and make a real copy.',
    say: R`
A client card in a repair shop: name, phone, car, address. Every line has a label. An **object** is a card like that inside a program: pairs of “field name and value.” Almost everything that comes from a server or sits in a database is objects and lists of them.

**Two ways to read a field.**
${C('read.js', J`const client = {
  name: "Asan",
  visits: 0,
  car: { model: "Niva", year: 2015 },
};

console.log(client.name);      // known name
const field = "visits";
console.log(client[field]);    // name in a box
console.log(client.car.year);  // one step inside
console.log(client.phone);     // no such field`, J`Asan
0
2015
undefined`)}
Use a dot for a name you know, and square brackets for a name you’ll only learn along the way. A missing field isn’t an error, it’s [[undefined]]. The error comes on the next step, when you ask **emptiness** for a field.

**Two signs for empty spots.**
- [[?.]] “if it’s there, go on; if not, stop.” Instead of a crash you get [[undefined]].
- [[??]] “and if it’s empty, take this instead.” Only [[null]] and [[undefined]] count as empty.
${C('safe.js', J`const client = { name: "Dana", visits: 0 };

console.log(client.car?.model);
console.log(client.car?.model ?? "no car");
console.log(client.visits ?? "unknown");
console.log(client.visits || "unknown");`, J`undefined
no car
0
unknown`)}
Look at the last two lines. Dana has zero visits, and that’s honest data. The older sign [[||]], “or,” decided that zero means “no” and replaced it. The sign [[??]] leaves zero alone. AI writes it both ways, so check with your own eyes.

**Changing a field without ruining the original.** Three dots pour the contents of a card into a new one. Then you add what changed. The last one wins, so the new field goes **after** the dots.
${C('change.js', J`const order = { id: 7, status: "new", sum: 3000 };

const paid = { ...order, status: "paid" };
const wrong = { status: "paid", ...order };

console.log(paid.status);
console.log(wrong.status);
console.log(order.status);`, J`paid
new
new`)}
The old card is intact. You need that for an undo button, for a history, and for React, which notices a change because the card is new.

**Shallow copy.** Now for the trap. Three dots copy only the top layer. A nested card isn’t rewritten. What gets copied is the **tag** with its address.
${fig.scene({ h: 190, cap: 'Each has its own name, but the two share one car', i: [['t', 60, 16, 'original', 'middle', 'tkb'], ['b', 10, 24, 100, 30, 'name: Asan', 'be'], ['b', 10, 54, 100, 30, 'car', 'be'], ['t', 270, 16, 'copy', 'middle', 'tkb'], ['b', 220, 24, 100, 30, 'name: Yerlan', 'bf'], ['b', 220, 54, 100, 30, 'car', 'be'], ['v', 60, 88, 128, 132, '', 2], ['v', 270, 88, 202, 132, '', 2], ['b', 105, 136, 120, 34, 'Niva, 2015', 'bf']] })}
${C('shallow.js', J`const a = { name: "Asan", car: { year: 2015 } };

const b = { ...a };          // the top layer
b.name = "Yerlan";
b.car.year = 2020;
console.log(a.name, a.car.year);

const c = structuredClone(a); // all of it
c.car.year = 1999;
console.log(a.car.year);`, J`Asan 2020
2020`)}
The original’s name survived, but the car’s year got ruined. [[structuredClone]] copies a card all the way to the bottom. It can’t copy functions, but it works fine for ordinary data.

**Changing something deep without a full copy** is possible too: pour out every layer you reach into. That’s how it’s done in React.
${C('deep.js', J`const a = { id: 3, car: { model: "Niva", year: 2015 } };
const b = { ...a, car: { ...a.car, year: 2020 } };

console.log(a.car.year, b.car.year, b.car.model);`, '2015 2020 Niva')}
**Comparing.** Two identical cards aren’t equal: [[({ a: 1 }) === ({ a: 1 })]] is [[false]]. The sign [[===]] doesn’t compare contents, it asks “is this the very same card?” You compare field to field, most often the [[id]].

**Quick unpacking.** The line [[const { name, visits } = client]] pulls two fields into boxes with the same names. AI writes this all the time, especially at the start of functions.`,
    rule: R`If a field is missing, you get [[undefined]]; go deeper with [[?.]] and supply a fallback with [[??]]. Make a new card like this: [[{ ...old, field: newValue }]]. Three dots copy one layer, structuredClone copies to the bottom. Compare cards by id.`,
    ex: [
      { q: 'The page crashed: [[Cannot read properties of undefined (reading \'year\')]]. The code has [[client.car.year]]. What happened, and how do you fix it?', s: ['Read it: “I can’t read year from [[undefined]].” So what’s empty isn’t year but the thing to the **left** of it: [[client.car]].', 'Nobody recorded a car for this client. For everyone else it works.', 'A quick fix: [[client.car?.year]]. No crash, just a blank on the screen.', 'But is a blank honest? Decide what the person sees: [[client.car?.year ?? "not specified"]].', 'And look at the root: if there has to be a car, then the hole is in the form that let a card through without one.'], a: 'What’s empty is to the left of the dot. ?. removes the crash, but you still have to find the cause' },
      { q: 'A “Repeat order” button: [[const again = { ...order }; again.items.push("tea");]]. The tea showed up in the old order too. Why?', s: ['The three dots made a new card, but [[items]] is a list inside it. Only the tag pointing to it was copied.', 'There’s one list for both orders. You added tea, and both saw it.', 'First cure: [[structuredClone(order)]], a full copy.', 'Second cure: don’t push, make a new list instead: [[{ ...order, items: [...order.items, "tea"] }]].', 'One more question: the copy still has the same [[id]]. Save it to the database, and the new order will overwrite the old one.'], a: 'Copy nested things separately, and give the copy a new id' },
      { q: 'AI copied a card like this: [[JSON.parse(JSON.stringify(lesson))]]. That’s a full copy, right?', s: ['It’s an old trick: turn it into text and back. Nested cards really do become new.', 'But JSON has no dates. The field [[start]] was a date and becomes text, and [[start.getHours()]] will crash.', 'Fields with [[undefined]] silently disappear.', '[[structuredClone]] keeps dates, it was made for exactly this.', 'The old trick is fine when there’s only text, numbers, yes and no inside.'], a: 'You get a copy, but the date turns into text. structuredClone is better', v: typeof JSON.parse(JSON.stringify({ d: new Date(0) })).d === 'string' },
      { q: 'You need to count how many clients there are in each city. The list: Almaty, Taraz, Almaty. How can objects help?', s: ['Start with an empty card, [[const count = {}]]. The cities will become the field names.', 'For each city: [[count[city] = (count[city] ?? 0) + 1]]. Here you have both the square brackets and the fallback zero.', 'The first time there’s no field, so you take 0 and add 1. The second time you take 1 and get 2.', 'The result is [[{ Almaty: 2, Taraz: 1 }]].', 'To go through the totals, [[Object.entries(count)]] gives a list of “city, count” pairs, and after that it’s the map you already know.'], a: 'An object works like a notebook with labeled lines', v: (() => { const c = {}; for (const x of ['A', 'T', 'A']) c[x] = orElse(c[x], 0) + 1; return c['A'] === 2 && c['T'] === 1; })() }
    ],
    tog: [{ q: 'Page settings. The defaults: [[const base = { theme: "light", size: 16, sound: true }]]. The person saved their own: [[const mine = { size: 20, sound: false }]]. Let’s put together the result.', st: [
      { q: 'Which version is right?', opts: ['{ ...base, ...mine }', '{ ...mine, ...base }', 'base + mine'], v: JSON.stringify({ ...{ theme: 'l', size: 16, sound: true }, ...{ size: 20, sound: false } }) === '{"theme":"l","size":20,"sound":false}', h: 'The last one wins.', s: 'First the shared settings, then the personal ones on top. The other way around, the shared ones would wipe out the personal ones. A plus would glue two objects into meaningless text.' },
      { q: 'What letter size do you get?', ph: 1, a: 20, u: '', v: ({ ...{ size: 16 }, ...{ size: 20 } }).size, h: 'Whose size comes later?', s: 'Both have a size field, and it came from mine: 20. But theme exists only in base, so it stayed light.' },
      { q: 'The programmer wrote the sound like this: [[mine.sound || base.sound]]. The person turned the sound off. What happens?', opts: ['Sound turns on: false counts as empty', 'No sound: the value came from mine', 'An error: you can’t compare false'], v: (false || true) === true && orElse(false, true) === false, h: 'What does || do with a “no”?', s: '[[||]] skips any “no” and takes the next value. The person presses “off,” and the sound is still there. You need [[??]].' },
      { q: 'The person never changed the settings, so [[mine]] is null. What does [[{ ...base, ...null }]] give?', opts: ['An ordinary copy of base', 'An error: null isn’t a card', 'An empty card'], v: JSON.stringify({ ...{ a: 1 }, ...null }) === '{"a":1}', h: 'Try it in the console, it’s safe.', s: 'There’s nothing to pour out of emptiness, and JavaScript doesn’t complain about it. Handy: you don’t need a check for the first visit.' } ], end: 'Shared settings first, personal ones on top. Almost every project has this line, and now you know why the order matters.' }],
    oops: ['Putting [[?.]] everywhere something crashed. The crash goes away, but the empty card travels on and surfaces in a report.', 'Writing the new field before the three dots. The old value lands on top, and “nothing changes.”', 'Taking [[{ ...a }]] for a full copy. The nested list or card is still shared.', 'Supplying a fallback with [[||]] where zero, empty text, or false is a normal answer.'],
    cmp: 'A shallow copy is a photocopy of a card that says “details in folder 5.” There are two copies but one folder: fix a sheet in the folder, and both cards now say something new. structuredClone photocopies the card and the folder too. Where the comparison breaks down: on paper you can see that it’s a reference to a folder, but in code the field looks as if the contents were right there.',
    life: ['**A document in a database.** A Firestore document arrives in your code as an object like this. If old records didn’t have some field, they still won’t have it. That’s where crashes come from after “I added a new field.”', '**An undo button.** You keep the previous card and show the new one. It only works if nobody has ruined the old one.', '**What the word [[undefined]] on the screen means.** It’s a field that doesn’t exist. Look for a typo in the name: [[client.fone]] instead of [[client.phone]].', '**A request to AI.** “Show me where this code changes an object in place instead of making a new one.” It will find the spots quickly, and you’ll avoid strange things on the screen.'],
    teach: { say: 'An object is a card with labeled lines. Copy the card and you have a second one. But if it says “backpack on hook 5,” there’s still one backpack for both cards.', ask: ['You gave a friend a copy of the card and put a rock in the backpack. Will your friend feel it?', 'Yes, if the backpack is shared. No, if you copied the backpack too. That’s the difference between three dots and structuredClone.'], do: 'Takes 20 minutes. In the console, make a card for a book: title, author (a nested card with a name and a year), a list of tags. Make a copy with three dots. In the copy, change the title and the author’s year, and add a tag. Print both. Check: the original’s title is the same, but the year and the tags have changed. Now make the original stay intact in two ways: with structuredClone and with dots in every layer. You’re done when, after both ways, the original prints exactly as it did at the start.' },
    tasks: [
      { q: 'A card has no [[phone]] field. What does [[client.phone]] give?', opts: ['The value [[undefined]]', 'An error, the page crashes', 'The empty text ""', 'The number 0'], v: ({}).phone === undefined, h: 'You get an error when you ask emptiness for a field.', s: 'A missing field isn’t an error by itself. But [[client.phone.length]] will crash: what’s to the left of the dot is empty.' },
      { q: 'The name of a field is in the box [[key]]. How do you read that field?', opts: ['card[key]', 'card.key', 'card."key"'], h: 'A dot looks for a field named exactly “key”.', s: 'A dot takes the word literally. Square brackets look inside the box first. And [[card."key"]] isn’t code at all.' },
      { q: 'What does [[({ n: 0 }).n ?? 5]] equal?', ph: 1, a: 0, u: '', v: orElse(({ n: 0 }).n, 5), eps: 1e-9, h: 'For ??, only null and [[undefined]] are empty.', s: 'Zero is a value, so it stays. With [[||]] you’d get 5.' },
      { q: 'What’s in [[x.color]] after [[const x = { color: "blue", ...{ color: "red" } }]]?', opts: ['"red"', '"blue"', 'both at once', '[[undefined]]'], v: ({ color: 'b', ...{ color: 'r' } }).color === 'r', h: 'Which one was written later?', s: 'There can be only one field with a given name. The last one written wins.' },
      { q: 'A copy was made with three dots. Which change to it will ruin the original?', opts: ['copy.tags.push("new")', 'copy.title = "Other"', 'copy.tags = ["new"]'], h: 'Where do you reach into something shared, and where do you put in your own?', s: 'push changes the shared list. But [[copy.tags = ...]] hangs a new tag in the copy, and the old list is intact.' },
      { q: 'Why does [[a === b]] give false when the fields are the same?', opts: ['It compares tags, not contents', 'Cards need the double = sign', 'The fields are in a different order'], v: (() => { const a = { x: 1 }, b = { x: 1 }; return a !== b && !(a == b); })(), h: 'Two identical books: are they one book?', s: 'The double equals sign would answer the same. Compare by a field, usually by id.' },
      { q: 'After [[{ ...form, city }]] the card has a field [[city]]. Where did its value come from?', opts: ['From the box named city', 'From the old card, form', 'From quotes: the word "city"'], l: 2, h: 'It’s shorthand.', s: 'When the field and the box have the same name, you write [[city]] instead of [[city: city]]. AI loves this shorthand.' },
      { q: 'You need a copy of a lesson that has a start date. What’s the best way to copy it?', opts: ['structuredClone(lesson)', 'JSON.parse(JSON.stringify(lesson))', 'const copy = lesson'], h: 'Does JSON have dates?', s: 'Through JSON, the date becomes text. And the = sign doesn’t copy anything, it’s a second tag on the same card.' },
      { q: 'The screen says “Year: [[undefined]].” Where do you start looking?', opts: ['Check the field name and the data', 'Put a question mark and dot everywhere', 'Refresh the page and wait'], h: '[[undefined]] means “there’s no field with that name.”', s: 'Most often it’s a typo in the name or an old record without that field. [[?.]] won’t help here: there wasn’t any crash.' }
    ],
    src: [['MDN: three dots (spread) and shallow copies', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax']] });

  T({ id: 'p7dom', st, s: S2, t: 'The page comes alive', need: ['p7obekt', 'p2dom'], goal: 'Build a page with your own hands where the screen always shows what’s in the data.',
    say: R`
There’s a shopping list on the fridge door. Someone crossed out the milk, someone added tea. Let’s make one like that in the browser, in a single file, without installing anything. Along the way you’ll see what work React takes over later.

**The main idea.** You could update the screen by hand in every button: add a line here, change a counter there. Five buttons later you’ll forget one update, and the counter will start lying. So we split the job in two. **The data** is the truth. **The screen** gets redrawn from the data every time.
${fig.scene({ h: 172, cap: 'Around the circle, one way only. Never read the screen to learn the truth', i: [['b', 14, 20, 96, 40, 'click', 'be'], ['v', 112, 40, 214, 40, '', 1], ['t', 163, 32, 'changes'], ['b', 218, 20, 98, 40, 'data', 'bf'], ['v', 268, 62, 268, 108, '', 1], ['t', 258, 90, 'draw()', 'end'], ['b', 218, 112, 98, 40, 'screen', 'be'], ['v', 216, 132, 114, 132, '', 4], ['t', 163, 124, 'looks at'], ['b', 14, 112, 96, 40, 'person', 'be'], ['v', 62, 110, 62, 64, '', 4]] })}
**Step one: markup.** Create a file called list.html on your desktop. Notepad will do, but VS Code is more comfortable. Save it in UTF-8 encoding, or letters outside the English alphabet may come out garbled.
${fig.code({ t: 'list.html, top of the file', c: J`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Shopping</title>
<style>.done { text-decoration: line-through; }</style>

<h1>To buy</h1>
<form id="form">
  <input id="text" required>
  <button>Add</button>
</form>
<p id="left"></p>
<ul id="list"></ul>` })}
**Step two: data and drawing.** Keep going in the same file. Everything between the script tags is JavaScript.
${fig.code({ t: 'list.html, continued', c: J`<script>
const form = document.querySelector("#form");
const text = document.querySelector("#text");
const left = document.querySelector("#left");
const list = document.querySelector("#list");

let items = [];   // the whole truth is here

function draw() {
  const need = items.filter((i) => !i.done);
  left.textContent = "Left: " + need.length;

  list.replaceChildren();   // wipe the old
  for (const item of items) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = item.text;
    btn.dataset.id = item.id;
    btn.className = item.done ? "done" : "";
    li.append(btn);
    list.append(li);
  }
}` })}
Here’s what’s new.
- [[createElement]] creates a block in memory, [[append]] puts it on the page. Until you do that, nobody sees it.
- [[dataset.id]] is a tag on the button. In the markup it becomes [[data-id]]. It tells us which line was clicked. A tag always holds text.
- [[condition ? one : other]] is a short if: if it’s done, use the style done, otherwise nothing.
- [[textContent]] puts words in as words. If someone types [[<b>]] into the field, you’ll see exactly those three characters, not bold text.

**Step three: events.** A handler does only two things: it changes the data and calls [[draw]].
${fig.code({ t: 'list.html, end of the file', c: J`form.addEventListener("submit", (event) => {
  event.preventDefault();   // don't reload
  const name = text.value.trim();
  if (name === "") return;
  const item = { id: Date.now(), text: name, done: false };
  items = [...items, item];
  text.value = "";
  draw();
});

list.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  items = items.map((i) =>
    i.id === id ? { ...i, done: !i.done } : i
  );
  draw();
});

draw();   // the first time, to show zero
</script>` })}
[[Date.now()]] is the number of milliseconds since 1970, and here it works as an ID number. [[trim]] cuts off the spaces at the ends. And [[!i.done]] means “the opposite”: no becomes yes. There’s one handler for the whole list, as in the lesson “The DOM and events.”

Double-click the file to open it. Add three items and click one. It gets crossed out, and the counter goes down **by itself**: the handler doesn’t say a word about it, it came out of the data.
${fig.vs({ tb: 'Patching the screen', bad: { c: 'btn.className = "done";\nn = n - 1;\nleft.textContent =\n  "Left: " + n;\n// and “undo”? and delete?' }, to: 'Change data, then draw', ok: { c: 'items = items.map(...);\ndraw();\n// the counter follows' } })}
**Isn’t it slow to redraw everything?** With a hundred lines, you won’t notice. Another cost is easier to spot: an input field inside the redrawn part loses its cursor and the text you typed. That’s why our form sits **outside** the list. React handles this in a smarter way: it changes only the differences.

**You refreshed the page and the list is empty.** That’s how it should be: [[items]] lives in the tab’s memory. We’ll get to saving it soon.`,
    rule: R`The data is the truth, and the screen is drawn from it. A handler changes the data and calls [[draw]], nothing more. Put other people’s text in with [[textContent]]. With a form, don’t forget [[preventDefault]]. Keep input fields outside the part you redraw.`,
    ex: [
      { q: 'You need a way to delete: a button next to each item. Where do you start?', s: ['Start with the data. Deleting means keeping everyone except this one: [[items = items.filter((i) => i.id !== id)]].', 'Then [[draw()]]. The line disappears and the counter is recalculated.', 'Now the screen: in [[draw]], next to the button, create a second one with the text “Remove.”', 'The list has one handler, but now there are two kinds of buttons. You need a second tag that says what to do: [[btn.dataset.act = "del"]].', 'In the handler there’s a fork: if [[act]] equals "del", filter, otherwise cross out.'], a: 'First the change to the data, then the drawing, then the event' },
      { q: 'The file opened and the button is there, but nothing gets added. The console says: [[Cannot read properties of null (reading \'addEventListener\')]]. Where do you look?', s: ['What’s to the left of [[addEventListener]] is empty: [[null]]. So [[querySelector]] didn’t find anything.', 'Reason one: a typo. The markup has [[id="form"]], but the code looks for [["#forma"]].', 'Reason two: the script stands above the form. The browser reads a file from top to bottom, and at that moment the form doesn’t exist yet.', 'Test it in the console: [[document.querySelector("#form")]]. If it’s found, the problem was timing.', 'Move the script to the very bottom, like in our file.'], a: 'null means “didn’t find it”: either the name is wrong or it’s too early' },
      { q: 'You click an item and it doesn’t get crossed out. No errors. The code has: [[i.id === btn.dataset.id]]. What’s wrong?', s: ['Add a print: [[console.log(typeof btn.dataset.id)]]. The answer is string.', 'But [[i.id]] is a number from [[Date.now()]].', 'The sign [[===]] compares strictly: a number and a text with the same digits are different things to it.', 'So no line ever matches, and map returned everything as it was. A silent bug.', 'The cure: [[Number(btn.dataset.id)]], convert at the entrance, as with fields.'], a: 'A tag on an element is always text. Turn it into a number' },
      { q: 'AI did it like this: [[list.innerHTML += "<li>" + name + "</li>"]]. It’s shorter and it works. Why don’t we write it that way?', s: ['The person’s words became part of the markup. If they type “cable <usb>”, the end disappears: the browser takes [[<usb>]] for a tag it doesn’t know.', 'And if the text comes from someone else, it can carry code. That hole is called XSS, and it has its own lesson, “Cross-site scripting (XSS).”', 'One more problem: [[+=]] parses the whole list all over again, and anything typed or selected inside gets reset.', 'And the data isn’t saved: now the truth is on the screen, not in [[items]].'], a: 'It’s shorter, but words turn into markup. Other people’s text goes in only through textContent' }
    ],
    tog: [{ q: 'Let’s add a “Show only what’s needed” button to the list, one that hides the items already bought. We’ll think in order.', st: [
      { q: 'What new thing do we need to remember?', opts: ['Whether the filter is on: yes or no', 'A second list without bought items', 'Nothing, we’ll hide them with a style'], h: 'You’d have to keep a second list in agreement with the first.', s: 'One box: [[let onlyNeed = false]]. A second list is a copy of the truth, and sooner or later it will drift away from the first.' },
      { q: 'Where do we decide which lines are visible?', opts: ['In draw, before the loop', 'In the button’s handler', 'In the items list itself'], h: 'Who’s in charge of the screen here?', s: 'In draw: [[const shown = onlyNeed ? need : items]], and the loop goes over [[shown]]. If you throw the bought items out of items, you can’t bring them back.' },
      { q: 'What do we write in the new button’s handler?', opts: ['onlyNeed = !onlyNeed; draw();', 'list.replaceChildren(); draw();', 'items = need; draw();'], h: 'Change the data, then draw.', s: 'The ! sign flips it: no becomes yes. You don’t have to clear the list separately, draw does that itself.' },
      { q: 'There are 5 items, 2 are bought, and “only what’s needed” is on. What will the “Left” counter show?', ph: 1, a: 3, u: '', v: [1, 1, 0, 0, 0].filter(d => !d).length, h: 'It counts from items, not from the visible lines.', s: R`$5-2=3$. And it’s the same in both modes: the counter takes the truth, not the picture.` } ], end: 'We added one box and two lines. That’s how a good page grows: a new feature is new data and a tiny bit of drawing.' }],
    oops: ['Reading the truth off the screen: counting the lines in the list to find out how many items there are. Hide some of the lines, and the count will lie.', 'Forgetting [[preventDefault]] on the form. The page reloads, and the list vanishes before your eyes.', 'Changing the data and not calling [[draw]]. Everything’s right in the console, but the screen shows the old state.', 'Attaching handlers inside [[draw]] to something that stands outside the list. Every redraw adds more of them, and one click fires three times.'],
    cmp: 'It works like the scoreboard at a stadium. The referee writes a goal in the official record, and the scoreboard shows the record. Nobody climbs up to the scoreboard with paint, and nobody asks the scoreboard what the real score is. Where the comparison breaks down: a scoreboard changes one digit, while our [[draw]] wipes everything and draws from scratch. That’s fine for a small page, and for a big one people invented React.',
    life: ['**One page, one file.** A calculator, a to-do list, a random question picker for class: each is a single HTML file that opens with a double click and can be sent in a chat.', '**A task for AI.** “Make it one file, no libraries. The data lives in one variable, the function draw draws the screen, handlers don’t touch the screen.” Code like that is easy to read and fix.', '**Cutting the search in half.** Is the screen lying? Print [[items]] in the console. If the data is right, the problem is in draw. If it’s wrong, it’s in a handler.', '**Spot a hole in a second.** Type [[<b>test</b>]] into a field. If you see those characters, good. If you see a bold word, there’s an innerHTML somewhere.'],
    teach: { say: 'We have a notebook with a list and a whiteboard. When something changes, we write it in the notebook, wipe the board, and copy everything from the notebook again. That way the board never lies.', ask: ['Why can’t we just fix it on the board? It’s faster.', 'Once, you can. But then you’ll forget to fix the notebook, and nobody will know which one is true.'], do: 'Takes 30 minutes. Put together list.html from the three pieces in the lesson and open it. Then add the “Remove” button from the first example. You can use AI, but ask it to explain every line. Check: 1) add three items, the counter says 3; 2) cross one out, it’s 2, click again, it’s 3; 3) an empty line or only spaces don’t get added; 4) [[<b>test</b>]] shows up as characters; 5) remove a crossed-out item, and the counter doesn’t change. If all five work, the page is yours.' },
    tasks: [
      { q: 'Where does the truth about the shopping live on our page?', opts: ['In the variable items', 'In the list on the screen', 'In the file’s markup'], h: 'What does draw draw from?', s: 'The screen is a picture of items. The file with the markup doesn’t know about a single item.' },
      { q: 'What should a click handler do?', opts: ['Change the data and call draw', 'Find the line and restyle it', 'Wipe the list and make a new one'], h: 'Two things, no more.', s: 'draw knows how to wipe and draw. If a handler restyles the line itself, sooner or later the counter or another screen won’t hear about it.' },
      { q: 'The tag [[btn.dataset.id]] holds the number 15. What type is it?', opts: ['Text', 'Number', 'Yes or no', 'Object'], h: 'Same as a value from an input field.', s: 'Everything written in the markup is text. Before you compare it with a number, convert it with Number.' },
      { q: 'You pressed “Add,” the page blinked, and the list is empty. What did you forget?', opts: ['event.preventDefault()', 'list.replaceChildren()', 'text.value.trim()'], h: 'What does a form do out of habit?', s: 'An ordinary form sends the data and loads the page again. The tab’s memory starts clean, and items is empty again.' },
      { q: 'Someone typed [[<i>tea</i>]], and the code puts it in with [[textContent]]. What’s on the screen?', opts: ['Exactly the characters they typed', 'The word “tea” in italics', 'A blank line instead of the item'], h: 'textContent doesn’t read markup.', s: 'Words stayed words. You’d get italics with innerHTML, along with the danger of someone else’s code.' },
      { q: 'The list has 4 items, two of them crossed out. One crossed-out item was removed. What will “Left” show?', ph: 1, a: 2, u: '', v: [{ d: 1 }, { d: 0 }, { d: 0 }].filter(i => !i.d).length, h: 'Only items that aren’t crossed out are counted.', s: 'There were two items not crossed out, and nobody touched them. The counter stays at 2.' },
      { q: 'Why does the input field sit outside the list?', opts: ['Otherwise draw wipes the typed text', 'Otherwise the form can’t see the button', 'Otherwise the list can never be empty'], l: 2, h: 'What does replaceChildren do?', s: 'Everything inside the list is created anew. A field sitting there would be new and empty every time.' },
      { q: 'In the console, items is right, but the screen shows the old state. Where do you look?', opts: ['draw wasn’t called after the change', 'The item’s number was miscalculated', 'The input field gave the wrong text'], h: 'The data is already correct.', s: 'If the data is right, the handler did half its job: it made the change and didn’t draw. A wrong number or text would have ruined the data itself.' },
      { q: 'What does [[document.querySelector("#nope")]] return if there’s no such element?', opts: ['[[null]]', 'An empty element', 'An error right away'], h: 'The error comes on the next step.', s: 'The search honestly says “didn’t find it.” The error appears when you ask that null for, say, addEventListener.' }
    ],
    src: [['Chrome: the console and working with the page', 'https://developer.chrome.com/docs/devtools/console']] });

  T({ id: 'p7async', st, s: S2, t: 'fetch, async, and await', need: ['p7dom', 'p4async'], goal: 'Get live data from the network and show the user one of four states: loading, ready, empty, or failed.',
    say: R`
You call a pharmacy: “Do you have this medicine?” They say “just a minute” and put the phone down on the counter. What comes next varies. They come back with an answer. They come back and say “we don’t have it.” The line drops. Or there’s silence, and you can’t tell whether to keep waiting. A page that asks a server lives in exactly this story.

What a promise is, and why [[await]] doesn’t freeze the page, was in the lesson “Async code and race conditions.” Here we write a real page: the weather in three cities of Kazakhstan, with data from the open service Open-Meteo. It needs no key and no sign-up, and it’s free for noncommercial use.

**Four states.** Any spot on the screen where data arrives is in one of them. AI often draws only the second.
${fig.table({ h: ['State', 'What the person sees'], r: [['Loading', '“Checking the weather…”'], ['Ready', '−4 °C'], ['Empty', '“No data for this city”'], ['Failed', '“No connection. Try again” and a button']] })}
**The words.** [[fetch(address)]] sends a request and immediately hands you a promise. [[await]] says “wait for it.” The word [[async]] before a function lets you use await inside. It also has a side effect: such a function **always** returns a promise, even if there’s nothing but a number inside.
${C('promise.js', J`async function getPrice() {
  return 240;
}

const a = getPrice();
const b = await getPrice();
console.log(a);
console.log(b);`, J`Promise { 240 }
240`)}
In the browser console and in modules, await works even without a function around it. In an ordinary [[<script>]] you need a function with the word async.

**The page.** The markup is short.
${fig.code({ t: 'weather.html, top of the file', c: J`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Weather</title>

<select id="city">
  <option value="43.25,76.92">Almaty</option>
  <option value="51.17,71.43">Astana</option>
  <option value="43.65,51.17">Aktau</option>
</select>
<button id="ask">Check</button>
<p id="out"></p>
<small>Weather: Open-Meteo.com</small>` })}
The numbers are latitude and longitude. Three states are enough for weather, but “empty” is waiting for you in any list. The line at the bottom isn’t decoration: the data comes on the condition that you name the source.

**The heart of the page.** One function can do exactly one thing: return the temperature or honestly fail.
${fig.code({ t: 'weather.html, continued', c: J`<script>
const API = "https://api.open-meteo.com/v1/forecast";

async function getTemp(place) {
  const [lat, lon] = place.split(",");
  const url = API + "?latitude=" + lat
    + "&longitude=" + lon
    + "&current=temperature_2m";

  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("Code " + res.status);

  const data = await res.json();
  const t = data.current?.temperature_2m;
  if (typeof t !== "number") throw new Error("No number");
  return t;
}` })}
The command [[split(",")]] cuts the text “43.25,76.92” at the comma, and the two parts go into the boxes lat and lon. You already know [[current?.]]: if it’s empty, don’t crash. Next come three guards in a row.
- [[AbortSignal.timeout(8000)]] cuts off the request after 8 seconds. Without it, you could be staring at “Checking…” for a very long time.
- [[res.ok]] catches answers like 404 and 500. fetch itself considers them a success: the letter did arrive.
- The [[typeof]] check catches the case where an answer came, but in a different shape.

[[throw]] means “throw an error.” It flies up through the calls until a [[catch]] catches it.

**The screen.** This is where the states live.
${fig.code({ t: 'weather.html, end of the file', c: J`const city = document.querySelector("#city");
const ask = document.querySelector("#ask");
const out = document.querySelector("#out");

ask.addEventListener("click", async () => {
  const name = city.selectedOptions[0].text;
  ask.disabled = true;
  out.textContent = "Checking the weather…";
  try {
    const t = await getTemp(city.value);
    out.textContent = name + ": " + t + " °C";
  } catch (e) {
    console.error(e);
    out.textContent = "Failed. Please try again";
  } finally {
    ask.disabled = false;
  }
});
</script>` })}
${fig.flow({ s: ['**try**: we try, and any await can fail', { t: '**catch**: it failed. Details go to the console for you, clear words to the person', k: 'bad' }, { t: '**finally**: either way. Bring the button back', k: 'ok' }], cap: 'finally always runs, so the button won’t stay dead' })}
The button goes dark during the request, and that solves two problems at once: double clicks and racing answers. And we remembered the city’s name before the request: while we wait, the person could pick another one in the list.

**The forEach trap.** [[forEach]] doesn’t know how to wait. It hands out the jobs and leaves.
${C('foreach.js', J`const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function bad() {
  [1, 2].forEach(async (n) => {
    await wait(10);
    console.log("sent", n);
  });
  console.log("bad: done!");
}

async function good() {
  for (const n of [3, 4]) {
    await wait(10);
    console.log("sent", n);
  }
  console.log("good: done!");
}

await bad();
await wait(50);
await good();`, J`bad: done!
sent 1
sent 2
sent 3
sent 4
good: done!`)}
In the bad version, “done” is printed before the work happens. On the screen this looks like “Everything sent,” and then it turns out half the emails never went out.`,
    rule: R`Four states: loading, ready, empty, failed. After fetch, check [[res.ok]] and the shape of the data, and set a time limit. try tries, catch tells the person, finally brings the button back. An async function always returns a promise. A for loop can wait, forEach can’t.`,
    ex: [
      { q: 'You opened weather.html without internet and pressed “Check.” What happens, step by step?', s: ['The button went dark, and the screen says “Checking the weather…”', '[[fetch]] couldn’t connect. The promise broke, and [[await]] turned that into an error.', 'The lines below, up to the end of try, don’t run. Control jumps to [[catch]].', 'The details went to the console, and the person got clear words.', 'Then [[finally]] turned the button back on. Once the internet’s back, you press again.', 'You can test this without disconnecting: in the dev tools, on the Network tab, choose Offline.'], a: 'The bad day went according to plan too. You need to see it with your own eyes' },
      { q: 'AI wrote a request for the exchange rate: [[const data = fetch(url).json();]]. The console says: fetch(...).json is not a function. What’s wrong?', s: ['[[fetch]] returned not an answer but the promise of one. A promise has no json command.', 'First wait for the answer: [[const res = await fetch(url)]].', 'Unpacking takes time too, that’s the second wait: [[const data = await res.json()]].', 'Between them there’s a spot for the guard, [[res.ok]].', 'In total: two awaits and one check. It pays to recognize this trio at a glance.'], a: 'Two waits: first the answer, then its contents' },
      { q: 'The request returned a list of classes, and it’s empty: [[[]]]. The page stayed blank. Is that an error?', s: ['The server answered correctly: there are no classes. [[res.ok]] says yes, the shape is right, catch didn’t fire.', 'But the person sees a blank and thinks something broke.', 'This is the third state, “empty.” After you get the data, ask: [[if (list.length === 0)]].', 'And write not only the fact but also what to do: “No classes this week. Choose another one.”'], a: 'Not an error but a forgotten state. Emptiness needs its own words' },
      { q: 'You need the prices of three products. AI wrote three awaits in a row, 400 milliseconds each. How do you make it faster?', s: [R`In a row: $3\cdot400=1200$ milliseconds. The second request waits for the first, even though it doesn’t depend on it.`, 'Start them together: [[await Promise.all(ids.map(getPrice))]]. Here map hands out promises, and Promise.all waits for all of them.', 'The time drops to about 400, the same as the slowest one.', 'There’s a downside: if one breaks, Promise.all breaks as a whole.', 'If you want at least the ones that arrived, use [[Promise.allSettled]]: it waits for all of them and tells you, for each, whether it worked.'], a: 'Start independent things together, but decide what to do if one doesn’t answer', v: 3 * 400 === 1200 }
    ],
    tog: [{ q: 'A review form. The code: [[async () => { await fetch("/api/review", { method: "POST", body: text }); show("Thank you!"); }]]. The person sees “Thank you!” but there are no reviews in the database. Let’s investigate.', st: [
      { q: 'Network shows that the request went out and the answer was 500. Why does it still say “Thank you!”?', opts: ['fetch doesn’t treat 500 as an error', 'await didn’t wait for the answer', 'show ran before the request'], h: 'Did the letter arrive?', s: 'The server answered, so as far as fetch is concerned, all is well. The wait did end, but nobody read the number on the answer.' },
      { q: 'Which line should you add right after fetch?', opts: ['if (!res.ok) throw new Error(...)', 'if (res === null) return', 'await res.json()'], h: 'First put the answer in the box res.', s: 'The answer is never null: it’s there, and it says 500. Unpacking the json won’t notice trouble either if the server sent json with an error in it.' },
      { q: 'You threw an error. What will the person see now if there’s no catch anywhere?', opts: ['Nothing, not even an explanation', 'A red message from the browser', 'The page will reload by itself'], h: 'Where does the browser write about unhandled errors?', s: 'Only to the console, which the person never opens. To them, the button is silent. You need a catch with clear words.' },
      { q: 'The person spent ten minutes writing the review. What do you do with the text if sending failed?', opts: ['Leave it in the field and offer a retry', 'Clear the field so they can start over', 'Show the text inside the error window'], h: 'Whose work is it, those ten minutes?', s: 'You clear the field only after success. AI breaks this rule often: it puts the clearing before the check of the answer.' } ], end: 'Three things: a check, a catch, and clearing only after success. They separate a form that looks like it works from one that does.' }],
    oops: ['Testing only on good internet. Open Network, turn on Offline and Slow, and look at your page through the eyes of someone on the road.', 'Clearing the field or writing “Done” before you’ve checked [[res.ok]].', 'Putting await inside [[forEach]]. It doesn’t wait. Use [[for]] or Promise.all.', 'Hiding the error with an empty [[catch]]. The person won’t find out that it failed, and you won’t find out why.'],
    cmp: 'await is like ordering at a cafe and getting a numbered ticket. You stand at the counter with your ticket, waiting for your order, while the cafe serves other people. The ticket isn’t food: you can’t eat a promise. Where the comparison breaks down: in a cafe you’ll notice that they forgot about you, but code without a time limit will stand there in silence.',
    life: ['**A hundred requests at once.** Promise.all over a hundred addresses can run into the limit of someone else’s service. Ask in batches of five or ten.', '**The address right in the browser.** Open the request’s address in a tab and you’ll see the whole answer. Half the arguments about “what are we getting?” end in ten seconds.', '**A request to AI.** “Show four states: loading, ready, empty, error. And tell me how I can see each of them myself.”', '**Another site may not let you in.** If you see the word CORS in the console, that server doesn’t allow requests from other people’s pages. You can’t fix that in your page’s code, you need a server of your own in the middle.'],
    teach: { say: 'You asked your brother to bring you some water and went on playing. He may bring it, he may say “there’s no water,” or he may start playing himself. So someone who asks well decides in advance what to do in each case.', ask: ['Why can’t you write “Thanks, your review was sent” right after the click?', 'Because we don’t know yet whether it arrived. First wait for the answer, read whether it’s a good one, and only then say thank you.'], do: 'Takes 30 minutes. Put together weather.html from the three pieces, open it, and check the weather in three cities. Compare with any weather app: a difference of a couple of degrees is normal. Then arrange some bad days. 1) F12, Network, Offline: you should see “Failed,” and the button works again. 2) Break the address: write [[forecas]] instead of [[forecast]]. Same result, and the reason shows in the console. 3) Replace [[temperature_2m]] with another word only in the line with [[data.current]]: the “No number” guard goes off. If you put everything back and it works, you’re done.' },
    tasks: [
      { q: 'Instead of a price, the screen shows [[[object Promise]]]. What’s missing?', opts: ['The word await before the call', 'The res.ok check after the answer', 'Quotes around the address'], h: 'You showed the ticket instead of the order.', s: 'An async function hands you a promise. To get the value out of it, you need await.' },
      { q: 'The server answered 404. Where will code without a [[res.ok]] check go?', opts: ['On through try, as if it worked', 'Straight to catch, as with a lost line', 'Straight to finally, skipping it all'], h: 'fetch breaks only when there’s no answer at all.', s: 'There is an answer, so the promise was kept. That’s why you check the number yourself and throw the error yourself.' },
      { q: 'Why do you turn the button on in [[finally]] and not at the end of [[try]]?', opts: ['So it works after an error too', 'So it works before the answer comes', 'So the error stays out of the console'], h: 'What happens to the end of try if something failed in the middle?', s: 'After an error, the rest of try is skipped. finally runs in both cases.' },
      { q: 'Five independent requests of 300 milliseconds each were started with [[Promise.all]]. Roughly how long will you wait?', ph: 1, a: 300, u: 'ms', v: Math.max(300, 300, 300, 300, 300), h: 'They all travel at the same time.', s: 'You wait for the slowest one, about 300. One after another, it would be 1500.' },
      { q: 'Emails are sent with [[list.forEach(async (x) => { await send(x); })]], followed by “All sent.” When will the message appear?', opts: ['Before the emails go out', 'After the last email', 'After the first email'], h: 'Does forEach wait?', s: 'It handed out the jobs and moved right on. To wait, you need a for with await or Promise.all with map.' },
      { q: 'The answer came, and the list is empty. What do you show?', opts: ['“No records yet” and what to do next', '“Loading error, please try again”', 'Nothing, since there’s no data'], h: 'Nothing is broken.', s: 'Empty is a state of its own. The word “error” would scare people for no reason, and a blank screen looks like a breakdown.' },
      { q: 'What does [[AbortSignal.timeout(8000)]] do?', opts: ['Cuts off the request after 8 seconds', 'Repeats the request every 8 seconds', 'Delays the request by 8 seconds'], h: 'Abort means “break off.”', s: 'If the answer doesn’t come in time, fetch breaks and we land in catch. Whether to retry is up to your code.' },
      { q: 'Why do error details go to the console while the person gets different words?', opts: ['They need to know what to do next', 'Error messages must never be shown', 'The console has room for more text'], h: 'What will a customer make of “Failed to fetch”?', s: 'For the person, “no connection, please try again” is useful. The cause matters to whoever fixes it, and it’s in the console or in a log.' },
      { q: 'A function: [[async function f() { return 5; }]]. What does [[f() + 1]] give?', opts: ['A promise glued to a one', 'The number 6, it all adds up', 'The number 5, the one gets lost'], v: (() => { const f = async () => 5; return typeof (f() + 1) === 'string'; })(), l: 2, h: 'f() doesn’t return 5.', s: 'On the left there’s a promise. The plus turns it into text and glues on the 1: you get [[[object Promise]1]]. Correct: [[(await f()) + 1]].' }
    ],
    src: [['MDN: how to use fetch', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch'], ['Open-Meteo: the request address and terms', 'https://open-meteo.com/']] });

  T({ id: 'p7local', st, s: S2, t: 'Browser storage', need: ['p7dom', 'p7obekt'], goal: 'Save data in the browser so it survives a refresh, and know what must never go there.',
    say: R`
Your hotel room has a desk drawer. You put a notebook in it, go out, come back, and it’s still there. But another hotel doesn’t have that notebook. And once the room is cleaned after you check out, the drawer is empty. A browser has a drawer like that for every site, and it’s called **localStorage**.

The shopping list from the lesson “The page comes alive” vanished on refresh, because a variable lives only while the page is open. The drawer survives both a refresh and closing the browser.

**Four commands.**
${C('box.js', J`localStorage.setItem("city", "Taraz");  // put in
console.log(localStorage.getItem("city"));
console.log(localStorage.getItem("car"));

localStorage.removeItem("city");        // take out
console.log(localStorage.getItem("city"));`, J`Taraz
null
null`)}
The fourth command, [[localStorage.clear()]], empties this site’s whole drawer. Whatever isn’t there is [[null]]. Try it in the console of any ordinary site: the blank tab [[about:blank]] has no drawer and will answer with an error.

**The drawer takes only text.** It silently turns everything else into text, and that’s where the wonders begin.
${C('text-only.js', J`localStorage.setItem("visits", 5);
console.log(localStorage.getItem("visits") + 1);

localStorage.setItem("dark", false);
if (localStorage.getItem("dark")) {
  console.log("dark theme is on!");
}

localStorage.setItem("user", { name: "Dana" });
console.log(localStorage.getItem("user"));`, J`51
dark theme is on!
[object Object]`)}
Five plus one gave 51. The word “false” is non-empty text, so it counts as a “yes.” And all that’s left of the card is a label. The data is gone.

**The cure: pack it in JSON.** [[JSON.stringify]] turns a list or a card into neat text, and [[JSON.parse]] unfolds it back.
${fig.scene({ h: 104, cap: 'Pack on the way in, unpack on the way out. The types survive', i: [['b', 6, 34, 92, 38, 'items', 'bf'], ['v', 100, 44, 126, 44, '', 3], ['v', 126, 62, 100, 62, '', 1], ['b', 130, 34, 74, 38, 'text', 'be'], ['v', 206, 44, 232, 44, '', 3], ['v', 232, 62, 206, 62, '', 1], ['b', 236, 34, 88, 38, 'drawer', 'be'], ['t', 113, 22, 'stringify', 'middle', 'tk'], ['t', 113, 92, 'parse', 'middle', 'tk'], ['t', 219, 22, 'setItem', 'middle', 'tk'], ['t', 219, 92, 'getItem', 'middle', 'tk']] })}
**Two functions for the whole page.** Nothing else ever touches the drawer.
${C('store.js', J`const KEY = "shop-list-v1";

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

console.log(load());                 // first visit
save([{ id: 1, text: "tea", done: false }]);
console.log(load()[0].text, load()[0].done);

localStorage.setItem(KEY, "{broken");
console.log(load());`, J`[]
tea false
[]`)}
Here’s what’s been thought through.
- **The first visit.** The drawer has [[null]], and [[JSON.parse(null)]] gives null too. That’s not a list, so we return an empty one.
- **Broken text.** parse throws an error, and without [[try]] the code stops right there: no list, no buttons. Tomorrow it’ll be the same, because the text will still be sitting there.
- **The drawer is full or locked.** The limit is 5 mebibytes per site, and with some settings storing is forbidden altogether. So writing goes in a try too, and [[save]] honestly answers whether it worked.
- **A name with a version number.** When you change the shape of the data, you’ll use [[v2]] and won’t trip over the old kind.

**Connecting it to the shopping list.** Two edits: [[let items = load()]] instead of an empty list, and [[save(items)]] as the first line in [[draw]].

**What the drawer can’t do.**
${fig.table({ h: ['Where to store', 'Survives a refresh', 'Visible on another phone', 'What for'], r: [['a variable', 'no', 'no', 'what’s on the screen now'], ['sessionStorage', 'yes, while the tab lives', 'no', 'a form draft'], ['localStorage', 'yes', 'no', 'settings, your own list'], ['a database on a server', 'yes', '**yes**', 'anything you’d hate to lose']] })}
The drawer can be emptied without you. Someone cleared the site’s data. Someone closed the last incognito tab. Safari, with its tracking protection on, deletes this data by itself if nobody has interacted with the site over seven days of using the browser.

**And what not to put there.** Any script on the page can read the whole drawer, and so can anyone who sits down at this computer: F12, the Application tab, Local storage. So no passwords, no keys, no ID numbers, and no other people’s data.`,
    rule: R`localStorage keeps only text, and only in this browser. Put things in with [[JSON.stringify]], take them out with [[JSON.parse]] inside a try. If there’s no value, you get null. Passwords, keys, and other people’s data don’t belong there. Keep anything you’d hate to lose on a server.`,
    ex: [
      { q: 'A visit counter. The code: [[let n = localStorage.getItem("n") || 0; n = n + 1; localStorage.setItem("n", n);]]. The first time it’s 1, then 11, then 111. Why?', s: ['First visit: the drawer has null, so it took the fallback 0, added one, and got 1. A number.', 'The drawer turned it into the text "1".', 'Second visit: it took out "1" and did "1" + 1. The plus saw text and glued: "11".', 'Third: "111". Every visit tacks on another one.', 'The cure: [[Number(localStorage.getItem("n") ?? 0)]]. Convert right as it leaves the drawer.'], a: 'A drawer, like a field, always gives you text', v: (() => { let s = null; for (let i = 0; i < 3; i++) { let n = s || 0; n = n + 1; s = String(n); } return s === '111'; })() },
      { q: 'After a site update, some people get a blank screen. For you everything works. A customer’s console says: [[Cannot read properties of undefined]]. The name used to be in [[name]], now it’s in [[user.name]].', s: ['The code is new, but people’s drawers hold old cards without the [[user]] field.', 'Yours is clean: you wiped everything long ago, or you’re using incognito. That’s why you can’t reproduce it.', 'A quick test on your side: put an old card in the drawer by hand and refresh the page.', 'First cure: a new key name, [[settings-v2]]. You don’t read the old data, and the settings get reset.', 'Second cure, the gentle one: read the old data, move it into the new shape, save it under the new name.'], a: 'People’s browsers hold what yesterday’s code saved. A version in the key name saves you' },
      { q: 'Someone made a list on their computer, opened the site on their phone, and it’s empty. Is that a bug?', s: ['No. Every browser has its own drawer, and it doesn’t travel over the network.', 'Even on one computer, Chrome and Firefox can’t see each other’s.', 'To have the list everywhere, you need two things: a login (who are you?) and a database on a server.', 'The drawer is still useful then: it instantly shows yesterday’s data while the server is thinking.', 'Until you have a database, write honestly under the list: “Stored only on this device.”'], a: 'Not a bug but a limit. What devices share is kept on a server' }
    ],
    tog: [{ q: 'AI made a dark theme switch: [[localStorage.setItem("dark", isDark)]], and on load [[if (localStorage.getItem("dark")) turnDark();]]. People complain: you can turn it on but not off.', st: [
      { q: 'The person turned the theme off. What went into the drawer?', opts: ['The text “false”', 'The value [[false]]', 'Nothing, the key was erased'], h: 'What can the drawer hold?', s: 'Only text. Five letters, a non-empty string.' },
      { q: 'How will [[if]] behave with this text?', opts: ['Decide “yes”: the theme turns on', 'Decide “no,” just as it should', 'Crash with an error message'], v: !!'false', h: 'Which text counts as a “no”?', s: 'Only empty text is a “no.” Any letters are a “yes,” even the word false.' },
      { q: 'Which check is right with this way of saving?', opts: ['getItem("dark") === "true"', 'getItem("dark") === true', 'Boolean(getItem("dark"))'], v: String(true) === 'true' && Boolean('false') === true, h: 'There’s text on the left. So you need text on the right too.', s: 'Comparing text with the value [[true]] always gives “no.” And [[Boolean]] repeats the same mistake as the if.' },
      { q: 'A new person came for the first time. What will [[getItem("dark") === "true"]] return?', opts: ['[[false]], the theme is light', '[[null]], the theme is unknown', 'An error, there’s no key yet'], v: (null === 'true') === false, h: 'The drawer has null. Is it equal to the text "true"?', s: 'It isn’t, so the answer is “no” and the theme is light. The first visit took care of itself.' } ], end: 'One line with a comparison instead of a bare if. It’s a typical bug: they tested turning it on, and nobody tried turning it off.' }],
    oops: ['Testing only the “on” switch. Turn it off, refresh the page, and see what came back.', 'Reading without [[try]]. One piece of broken text, and the page never opens again until the person clears their browser.', 'Keeping the only copy of something important in the drawer. Clearing the browser will erase it without asking.', 'Putting a role there: [[isAdmin = true]]. Anyone can change it in the dev tools in ten seconds. The server decides who has rights.'],
    cmp: 'A desk drawer in a hotel: handy and close by, but not a safe and not your home. You can put in a note saying “breakfast at 8,” but not your passport. Where the comparison breaks down: in a hotel the housekeeper sees the drawer, but here it’s read by every script you put on the page yourself, including third-party ads and widgets.',
    life: ['**A draft of a long form.** Save on every change, erase after it’s sent successfully. The internet went down, but the text is safe.', '**Look in someone else’s drawer.** On any site: F12, Application, Local storage. You’ll see what the site remembers about you. Check your own site the same way.', '**The newcomer test.** Open your page in an incognito window: the drawer there is empty, as it is for someone who came for the first time.', '**A question for AI.** “What happens if localStorage holds data from the previous version?” Often it finds the hole itself at that very moment.'],
    teach: { say: 'Every site in the browser has a little drawer. Only notes go in there. You can’t put a toy block in, but you can write down on paper how to build it and then build it again.', ask: ['We saved a high score in a game on the tablet. Will we see it on the phone?', 'No. The drawer is in the browser where you put it. For the score to be everywhere, a server has to keep it.'], do: 'Takes 25 minutes. Take list.html, paste in the functions load and save, and make the two edits from the lesson. Check: 1) add three items, cross one out, refresh the page: everything’s in place, including the crossed-out one; 2) open Application, Local storage, find your key, and read the text; 3) break that text by hand, delete the last square bracket, and refresh the page: it should open with an empty list instead of breaking; 4) open the file in another browser and make sure it’s empty there. If the list isn’t saved when you open the file with a double click, it’s not the page’s fault: browsers have different rules for files on disk, and at a real site address it works.' },
    tasks: [
      { q: 'What does [[localStorage.getItem("x")]] return if there’s no such key?', opts: ['[[null]]', 'The empty text ""', 'The number 0', 'An error'], h: 'Empty, and on purpose.', s: 'That’s why you need a fallback after getItem, for example with [[??]].' },
      { q: 'You saved [[setItem("n", 7)]]. What does [[Number(localStorage.getItem("n")) + 3]] give?', ph: 1, a: 10, u: '', v: Number(String(7)) + 3, h: 'Number turned the text back into a number.', s: R`Text came out of the drawer, and Number made it a number: $7+3=10$. Without Number you’d get 73.` },
      { q: 'How do you put a shopping list in the drawer?', opts: ['With JSON.stringify(items)', 'Directly: setItem("a", items)', 'With items.toString()'], h: 'You need text that can be unfolded back.', s: 'Written directly, the cards turn into [[[object Object]]]. toString does the same, and there’s no way back.' },
      { q: 'Why do you read from the drawer inside a [[try]]?', opts: ['Broken text will crash parse', 'The drawer answers with a delay', 'The data is read faster that way'], h: 'What will JSON.parse do with a fragment?', s: 'It’ll throw an error, and the page won’t go any further. Reading from the drawer is instant, and try won’t make it faster.' },
      { q: 'What’s safe to keep in localStorage?', opts: ['The chosen page language', 'The key to a paid service', 'A password, to skip typing it', 'The phone numbers of all clients'], h: 'What wouldn’t you mind showing to someone who shares your computer?', s: 'The drawer is open to any script on the page and to anyone at the computer. A language gives nothing away, the rest does.' },
      { q: 'The drawer holds [["false"]]. What will [[if (localStorage.getItem("ok"))]] do?', opts: ['Go inside: the text isn’t empty', 'Skip it: it says “no” in there', 'Stop with an error'], v: !!'false', h: 'Five letters.', s: 'What matters to the condition is whether the text is empty, not what it means. Compare: [[=== "true"]].' },
      { q: 'Someone chose a theme on their work computer. Will they see it at home?', opts: ['No, each browser has its own drawer', 'Yes, if they use the same password', 'Yes, if it’s the same site'], h: 'Does the drawer travel over the network?', s: 'Logging in doesn’t move anything by itself. For the setting to come home, the site has to save it on a server.' },
      { q: 'A site hides the “Delete everyone” button unless the drawer holds [[role = admin]]. Is that protection?', opts: ['No, anyone can change that role', 'Yes, only the site sees the drawer', 'Yes, if the key has a trickier name'], h: 'Who owns the browser?', s: 'A person can open the dev tools and type in admin. The server checks the right, and hiding a button is only for convenience.' },
      { q: 'Why put a version in the key name: [[list-v2]]?', opts: ['So you don’t read data in an old shape', 'So the drawer can hold more data', 'So you have two copies just in case'], l: 2, h: 'What does someone who was here a month ago have?', s: 'They have data in the shape the old code wrote. A new name separates the new shape from the old one. It doesn’t affect the limit.' }
    ],
    src: [['MDN: localStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'], ['MDN: how much you can store and when it gets deleted', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria']] });

  T({ id: 'p7ts', st, s: S3, t: 'Types: where TypeScript saves you', need: ['p7obekt', 'pjs'], goal: 'Describe data with types so the machine finds typos and forgotten cases for you, and remember what it can’t see.',
    say: R`
There’s a packing slip at a warehouse: “crate 7, weight as a number, condition is one of three, the phone may be missing.” The clerk checks every crate against the slip before it ships. Mistakes get caught at the warehouse, not at the customer’s door. TypeScript is a clerk like that for your data. What the language is, and how it peels off the labels before the program runs, was in the lesson “JavaScript and TypeScript.” Here we look at where it’s truly useful.

**Writing the slip.** The word [[type]] gives a name to a shape of data.
${fig.code({ t: 'order.ts', c: J`type Order = {
  id: number;
  sum: number;
  status: "new" | "paid" | "canceled";
  phone?: string;
};` })}
- [[sum: number]]: only a number goes here.
- The bar [[|]] means “or.” The status isn’t just any text but exactly one of three words. This is called a **union**.
- The question mark in [[phone?]] means “this field may be missing.”

**Now let the code make mistakes.** Here are four ordinary ones. The line numbers count from the start of the file.
${fig.code({ t: 'order.ts, continued', c: J`
const order: Order = { id: 7, sum: "3000", status: "new" };

function isPaid(order: Order) {
  return order.status === "payed";
}

function dial(order: Order) {
  return "tel:" + order.phone.trim();
}

console.log(order.summ);` })}
The code hasn’t run yet, and the check found all four. Its messages sound technical, so here they are in plain words.
${fig.table({ h: ['Line', 'What the check said'], r: [['8', 'a number is expected here, but text arrived'], ['11', '"payed" isn’t one of the three words, so this comparison is always false'], ['15', 'the phone may be missing, yet you’re asking it for something'], ['18', 'there’s no field summ. Did you mean sum?']] })}
In plain JavaScript, the second mistake is the nastiest. The page doesn’t crash, but nobody ever counts as having paid. You could look for it for half a day.

**The best trick: describe the states.** Remember the four states of a page that’s waiting for data? Let’s write them down as a type. All of them share the field [[kind]], and beyond that each has fields of its own.
${fig.vs({ tb: 'All mixed together', bad: { c: 'type State = {\n  loading: boolean;\n  temp?: number;\n  error?: string;\n};\n// loading and error?\n// neither one?' }, to: 'Each state is complete', ok: { c: 'type State =\n  | { kind: "wait" }\n  | { kind: "done"; temp: number }\n  | { kind: "fail"; why: string };' }, cap: 'On top you can build nonsense. Below there’s no place for it' })}
${C('show.ts', J`type State =
  | { kind: "wait" }
  | { kind: "done"; temp: number }
  | { kind: "fail"; why: string };

function show(s: State): string {
  if (s.kind === "wait") return "Checking…";
  if (s.kind === "done") return s.temp + " °C";
  return s.why;
}

console.log(show({ kind: "wait" }));
console.log(show({ kind: "done", temp: -4 }));
console.log(show({ kind: "fail", why: "No signal" }));`, J`Checking…
-4 °C
No signal`)}
After the check of [[kind]], TypeScript works out for itself which fields are available now. This is called **narrowing**. But the best part comes tomorrow. You’ll add a fourth state, [[{ kind: "empty" }]], and forget about it in [[show]]. The check will turn red on the last line: “empty” has no why field. The machine itself showed you the place you forgot.

**Where the clerk is blind.** They compare slips, but they don’t open packages that came from outside. Writing [[as Order]] means “trust me, it’s an order.” The clerk takes your word for it.
${C('trust.ts', J`type Order = { id: number; sum: number };

const text = '{"id":7,"sum":"3000"}';  // from server
const order = JSON.parse(text) as Order;

console.log(order.sum + 500);`, '3000500')}
The check is silent, and the bug is an old friend: text arrived, and the plus glued. So at the entrance you post a real guard, one that works while the program runs.
${C('guard.ts', J`type Order = { id: number; sum: number };

function isOrder(x: unknown): x is Order {
  return typeof x === "object" && x !== null
    && "id" in x && typeof x.id === "number"
    && "sum" in x && typeof x.sum === "number";
}

const raw: unknown = JSON.parse('{"id":7,"sum":"3000"}');
console.log(isOrder(raw));`, 'false')}
The type [[unknown]] means “I don’t know what this is, check it first.” It’s the honest brother of the word [[any]], which means “don’t check at all.”

**Trying it without installing anything:** the site typescriptlang.org has a Playground right in the browser. And in an ordinary .js file, one first line is enough, [[// @ts-check]]: VS Code will start underlining obvious mistakes.`,
    rule: R`Describe your data with a type, list the allowed words with [[|]], mark an optional field with [[?]]. Describe states one by one, with a shared field called kind. Anything from outside is [[unknown]] until you’ve checked it. The words [[any]] and [[as]] switch the guard off.`,
    ex: [
      { q: 'AI renamed the field [[phone]] to [[tel]] in one file. The project is in JavaScript, 40 files. What’s the risk, and what would TypeScript give you?', s: ['In JavaScript, using the old name isn’t an error, it’s emptiness. Somewhere on the screen, phone numbers will vanish.', 'You’ll hear about it from a customer.', 'With a type, you rename in one place, in [[type]]. The check immediately shows a list of every line where the old name is left.', 'That list is a ready-made task for AI: “fix everything the check found.”', 'It fixes them, runs the check again, and sees for itself whether it’s finished.'], a: 'Types pay off most not on day one but on the day of a big change' },
      { q: 'The check complains that the phone may be missing. AI suggested writing [[order.phone!.trim()]]. The error went away. Is that good?', s: ['An exclamation mark after a name means “I swear it’s not empty.”', 'The code itself didn’t change at all. The mark gets peeled off along with the types.', 'An order without a phone will come, and the page will crash exactly where it would have without TypeScript.', 'The honest answer is a decision about what to do without a phone: [[if (!order.phone) return "no phone"]].', 'After a line like that, the check understands by itself that below it the phone is definitely there.'], a: 'An oath removes the warning, not the bug. Look for ! and as in the code' },
      { q: 'The type says [[status: string]]. The check is clean, but half the payments don’t show up. Why didn’t the type help?', s: ['Open the data: some orders have "paid", some have "Paid" and "PAID".', 'To the type [[string]], all of these are normal text. The slip said “any words,” and the clerk let them through.', 'Narrow it down: [[status: "new" | "paid" | "canceled"]].', 'The check finds two places in the code that write a different word.', 'It won’t fix the old records in the database, you repair those separately.'], a: 'A type catches exactly as much as you wrote into it' },
      { q: 'The function [[cost(liters, price)]] lives in an ordinary .js file. How do you get checking without converting the project?', s: ['On the first line of the file, write [[// @ts-check]].', 'Above the function, add a note: [[/** @param {number} liters @param {number} price */]]. To the browser it’s a comment.', 'Now the call [[cost("40", 240)]] is underlined: text instead of a number.', 'So is [[cost(40)]]: two values were expected, one was given.', 'That way you can start with a single file, the one that calculates money.'], a: 'Start with the file where a mistake costs the most' }
    ],
    tog: [{ q: 'Let’s describe an appointment with a barber: the day, the time, and what’s going on with it now. An appointment can be new, confirmed (with the barber’s name), or canceled (with a reason).', st: [
      { q: 'How do you describe the barber’s name?', opts: ['Only on a confirmed appointment', 'On all of them, with a question mark', 'On all of them, as empty text'], h: 'Can a new appointment have a barber?', s: 'With a question mark, you could build “confirmed, but there’s no barber.” When the field lives only in its own state, there’s nowhere to create such an appointment.' },
      { q: 'What does a confirmed appointment look like?', opts: ['{ kind: "ok"; barber: string }', '{ kind: string; barber: string }', '{ ok: boolean; barber?: string }'], h: 'kind has to be an exact word.', s: 'From the exact word "ok" the check knows there’s a barber. If kind is any text, there’s nothing to tell them apart by.' },
      { q: 'A function says [[if (r.kind === "ok") return r.reason]]. What will the check say?', opts: ['A confirmed one has no reason', 'Nothing, all of them have a reason', 'The reason must be compared with null'], h: 'Which one has the field reason?', s: 'Only a canceled appointment has a reason. After the check of kind, TypeScript narrowed the type and sees that the field isn’t there.' },
      { q: 'An appointment arrived from the server. Which type do you receive it as?', opts: ['unknown, then check it', 'any, so it won’t get in the way', 'our type right away, with as'], h: 'Has the package been opened?', s: 'unknown won’t let you use the data until you’ve checked it. The other two options take it on faith.' } ], end: 'The description got three lines longer, but now there’s nowhere to even write an absurd appointment. Good types remove mistakes before any checks.' }],
    oops: ['Writing [[any]] to make the check go quiet. It’ll go quiet about everything else connected to that value too.', 'Trusting [[as Order]] on data from a server. It’s a promise, not a check.', 'Describing a status with the word [[string]]. A typo in the word will go unnoticed.', 'Believing that a clean check means a correct program. Types won’t see a discount applied in the wrong direction: the number is where it should be.'],
    cmp: 'Types are the shape of a key. Wrong shape, and it won’t go in. But the right shape doesn’t yet mean the key is for your door. Where the comparison breaks down: a lock checks the key every time, but TypeScript checked once, at build time, and went home.',
    life: ['**A contract with AI.** First ask it to write only the types: what data and states there are. Read them aloud in plain English. A misunderstanding shows up in ten lines, not in a thousand.', '**An automatic check.** The command [[npx tsc --noEmit]] means “check and don’t create anything.” It’s for a project that already has TypeScript: without it, npx will download someone else’s package with a similar name. Put it in the project rules so the agent runs it after every change.', '**Inspecting someone else’s project.** Search the project for [[any]], [[as]], and [[@ts-ignore]]. Lots of hits near money and login means the guard has been switched off there.', '**Strict mode.** The settings should have [[strict: true]]. Since version 6 it’s on by default, and in July 2026 version seven already came out.'],
    teach: { say: 'It’s like a toy box with holes for different shapes. A round block won’t fit through a square hole, and you find out about the mistake right away, not when the house has already fallen down.', ask: ['Will a round stone fit through the round hole instead of a round block?', 'It will: the shape is the same. The box checks only the shape. In the same way, a type won’t notice a wrong number, it’ll only notice something that isn’t a number.'], do: 'Takes 25 minutes. Open the Playground on typescriptlang.org. Type in the type [[Order]] and the four mistakes from the lesson. Check: exactly four places are underlined; hover over them and compare with the table. Fix them one at a time until no red is left. Then type in [[State]] with the function [[show]], make sure everything is clean, and add a fourth state, [[{ kind: "empty" }]]. You’re done when you’ve seen red on the last line, understood why, and added a branch for emptiness.' },
    tasks: [
      { q: 'What does [[status: "new" | "paid"]] mean?', opts: ['One of the two words is allowed', 'Any text is allowed', 'Both words are needed at once'], h: 'Read the bar as “or.”', s: 'The check won’t let any other word through, even with a one-letter typo.' },
      { q: 'The type has [[phone?: string]]. What will the check demand before [[phone.trim()]]?', opts: ['Make sure there is a phone', 'Turn the phone into a number', 'Declare the phone once more'], h: 'A question mark means “may be missing.”', s: '[[if (order.phone)]] or [[order.phone?.trim()]] is enough. Then you’ve thought about the case with no phone.' },
      { q: 'The server sent [["sum": "3000"]], and the code has [[as Order]] with a number. What will TypeScript say?', opts: ['Nothing: it took your word for it', 'An error: text instead of a number', 'It’ll turn the text into a number'], h: 'When does the check run, and when does the answer arrive?', s: 'The check runs before the program starts and doesn’t see the answer. There’s no conversion either: the labels have been peeled off, and what’s left is ordinary JavaScript.' },
      { q: 'How is [[unknown]] better than [[any]]?', opts: ['It makes you check before using it', 'It runs much faster in the browser', 'It’s suited only to lists of data'], h: 'One says “I don’t know,” the other says “don’t check.”', s: 'Both accept anything. But unknown won’t let you do anything until you find out what’s inside. Neither one affects speed.' },
      { q: 'Why do the states need a shared field [[kind]]?', opts: ['It tells which fields there are', 'It sorts the records in the database', 'You can’t declare a type without it'], h: 'What do you know after if (s.kind === "done")?', s: 'After the check of kind, TypeScript narrows the type and opens up only the right fields. You can declare a type without it, but then there’s nothing to tell the states apart by.' },
      { q: 'Which mistake will a type check NOT find?', opts: ['A discount was added, not subtracted', 'A field name has an extra letter', 'A function got two values out of three'], h: 'The shape is right, the meaning isn’t.', s: 'A number plus a number is a number, so the shape is fine. Meaning is checked with a test. Types are excellent at catching names and the number of values.' },
      { q: 'You added a fourth state, and five places turned red. What is this?', opts: ['A list of places that forgot it', 'A sign that the type is wrong', 'A reason to undo everything'], h: 'Who did the searching for you?', s: 'It’s the best gift types give you: a complete to-do list. Without them, you’d have found three places, and customers would have found the other two.' },
      { q: 'The agent “fixed” the check by adding [[// @ts-ignore]] above the line. What do you answer?', opts: ['Remove it and fix the cause', 'Accept it, since the check is green', 'Add the same above the other ones'], h: 'ignore means “pay no attention.”', s: 'That line asks the clerk to look away. The bug travels on. The green color proves nothing here.' },
      { q: 'In a JavaScript project, you want to try type checking in five minutes. Where do you start?', opts: ['The line // @ts-check in one file', 'Convert all the files in one go', 'Delete the project and start over'], h: 'One line at the top of a file.', s: 'VS Code will start giving hints right away without breaking anything. A big conversion goes file by file, starting with the money.' }
    ],
    src: [['Microsoft: TypeScript 7.0 is out', 'https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/']] });

  T({ id: 'p7react', st, s: S3, t: 'Components and state', need: ['p7dom', 'p2react'], goal: 'Move your page to React, decide where each piece of state lives, and see why React’s rules forbid what they do.',
    say: R`
There are two cooks. Before every dish, the first one scrubs the whole kitchen and starts over. That’s how our [[draw]] worked: it wiped and drew. The second one looks at what changed and swaps a single plate. The second one is React. You write the order for the kitchen the same way: “here’s the data, here’s how it should look.”

What a component, props, and a state snapshot are was in the lesson “React.” Here we take the shopping list from the lesson “The page comes alive” and move it over. Compare as you go: the logic is the same, the manual work is gone.

**A line of the list.** A small component. It remembers nothing itself: it receives an item and reports clicks upward.
${fig.code({ t: 'ShopList.jsx, beginning', c: J`import { useState } from "react";

function Row({ item, onToggle }) {
  return (
    <li>
      <button onClick={() => onToggle(item.id)}>
        {item.done ? "got it: " : ""}{item.text}
      </button>
    </li>
  );
}` })}
**The main component.** All the memory is here.
${fig.code({ t: 'ShopList.jsx, continued', c: J`export default function ShopList() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");

  const left = items.filter((i) => !i.done).length;

  function add(event) {
    event.preventDefault();
    const name = text.trim();
    if (name === "") return;
    setItems([
      ...items,
      { id: Date.now(), text: name, done: false },
    ]);
    setText("");
  }

  function toggle(id) {
    setItems(items.map((i) =>
      i.id === id ? { ...i, done: !i.done } : i
    ));
  }` })}
${fig.code({ t: 'ShopList.jsx, end', c: J`  return (
    <section>
      <form onSubmit={add}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button>Add</button>
      </form>
      <p>Left: {left}</p>
      <ul>
        {items.map((i) => (
          <Row key={i.id} item={i} onToggle={toggle} />
        ))}
      </ul>
    </section>
  );
}` })}
**What turned into what.**
${fig.table({ h: ['By hand', 'In React'], r: [['[[let items = []]]', '[[useState([])]]'], ['[[items = ...; draw()]]', '[[setItems(...)]], it draws by itself'], ['[[createElement]], [[append]]', 'markup in return'], ['[[dataset.id]] and [[closest]]', 'the ID sits right in the function'], ['[[text.value = ""]]', '[[setText("")]]']] })}
**A field under control.** The field has two wires: [[value]] shows what’s in the state, and [[onChange]] puts what was typed into the state. Forget the second one and the field turns to stone: you type, but no letters appear. A field like this is called **controlled**.

**What’s missing from the state?** The number “left.” It’s calculated from [[items]] on every render. Ask three questions about every candidate for state:
${fig.flow({ s: ['Does it change over time? No: it’s an ordinary constant', 'Does it come down from the parent? Yes: it’s a prop', 'Can you calculate it from what’s already there? Yes: calculate it', { t: 'It passed all three: make it state', k: 'ok' }], cap: 'Less state means fewer places that can drift apart' })}
**Where state should live.** In the closest common parent of everyone who needs it. The counter and the list look at the same items, so [[items]] lives above them both. And two identical [[ShopList]] components on a page will each remember their own.

**A look under the hood.** Why can’t you put hooks inside an if? Here’s a toy [[useState]] in a few lines. It remembers values not by name but **by the number of the call**.
${C('mini-react.js', J`let cells = [];   // the component's memory
let at = 0;       // which call this is

function useState(start) {
  const i = at++;
  if (!(i in cells)) cells[i] = start;
  const set = (v) => { cells[i] = v; render(); };
  return [cells[i], set];
}

function Tea() {
  const [cups, setCups] = useState(0);
  if (cups < 1) useState("lemon");      // don't do it
  const [name] = useState("tea");
  return { text: name + ": " + cups, setCups };
}

let ui;
function render() {
  at = 0;
  ui = Tea();
  console.log(ui.text);
}

render();
ui.setCups(2);`, J`tea: 0
lemon: 2`)}
There were now two cups, so the call inside the [[if]] was skipped, and the name was read from someone else’s cell. Real React is more complicated and complains about this, but that’s where the rule comes from: always call hooks in the same order, at the very top of the component.

**Saving.** We connect the drawer from the lesson “Browser storage” with two lines. Notice [[useState(load)]] without parentheses after load. We hand over the function itself, and React will call it once, at the start.
${fig.code({ t: 'two replacements in ShopList.jsx', c: J`const [items, setItems] = useState(load);

useEffect(() => { save(items); }, [items]);` })}
Read [[useEffect]] with [[[items]]] at the end like this: “after rendering, if items changed, save.” The drawer lives outside React, and that’s exactly what an effect is for.`,
    rule: R`Create state if the value changes, doesn’t come from above, and can’t be calculated. It lives in the common parent. Change it only through set, and only with a new copy. A field needs both value and onChange. Hooks go at the top, not in an if and not in a loop.`,
    ex: [
      { q: 'The page has an input field and the cursor blinks, but no letters appear. The code has [[<input value={name} />]]. What happened?', s: ['[[value]] says: “always show what’s in the state name.”', 'The person pressed a letter. React looks: the state is empty, so the screen is empty too.', 'The second wire isn’t there, so nobody told the state about the letter.', 'Add [[onChange={(e) => setName(e.target.value)}]].', 'In development mode, React itself warns about this in the console. So look there first.'], a: 'A field needs both wires: show and report' },
      { q: 'An “only what’s needed” filter and a search over the list. AI created these states: [[items]], [[onlyNeed]], [[query]], [[visible]]. Which one is extra?', s: ['Run each through the three questions.', '[[items]] changes, doesn’t come from above, and there’s nothing to calculate it from. State.', '[[onlyNeed]] and [[query]] are chosen by the person. State.', '[[visible]] is the items that passed both conditions. It’s calculated from the first three. Extra.', 'Write [[const visible = items.filter(...)]] right in the body of the component. Now it can never fall behind.'], a: 'You calculate visible, you don’t store it' },
      { q: 'You want to show “Left: 3” in the page header too. But [[items]] lives inside [[ShopList]]. What do you do?', s: ['In React, data flows down. The header stands next to the list, not under it, and knows nothing about it.', 'The bad way: give the header its own number and keep updating it. Two truths.', 'Lift [[items]] up to the common parent, for example [[App]].', 'App passes things down: ShopList gets the items themselves and the functions, Header gets a ready number.', 'This move is called lifting state up. You’ll need it more often than any other.'], a: 'Lift the state up to the closest common parent' },
      { q: 'A “+3” button: [[onClick={() => { add(); add(); add(); }}]], where add does [[setN(n + 1)]]. It adds only one. You saw this in the lesson “React.” How do you explain it with our toy useState?', s: ['Inside the component, [[n]] is an ordinary constant, a snapshot for the duration of one render.', 'All three calls see the same n, say 0, and ask three times to “put in 1.”', 'The new value appears only in the next render.', 'The form [[setN((x) => x + 1)]] says something else: “take what’s there now and add one.” Three requests make three.'], a: 'n is a photograph. If you need the latest value, pass a function' }
    ],
    tog: [{ q: 'A class page: a timer, a list of questions, the number of the current question, the text “Question 3 of 10,” and a color that depends on whether the answer is right. Let’s decide what to store.', st: [
      { q: 'Is the number of the current question state?', opts: ['Yes, it changes and isn’t derived', 'No, the parent passes it down', 'No, it’s calculated from the list'], h: 'The three questions, in order.', s: 'The person presses “Next,” and the number grows. You can’t tell from the list alone where they are now.' },
      { q: 'And the text “Question 3 of 10”?', opts: ['Build it from number and length', 'Keep the text as separate state', 'Use an effect to keep it updated'], h: 'What is it made of?', s: 'You have the number and you have the length of the list. Store the finished text, and one day you’ll see “Question 3” on the fourth question.' },
      { q: 'The header shows the number, and the “Next” button is at the bottom. Where do you keep the number?', opts: ['In the common parent of both', 'In the button, since it changes it', 'In the header, since it shows it'], h: 'Data flows only down.', s: 'The parent stores it, gives the header the number, and gives the button an “add one” function. Neighbors can’t see each other.' },
      { q: 'There are 10 questions, and the number in the state counts from zero. It’s 9 now. What do you show the person?', ph: 1, a: 10, u: '', v: 9 + 1, h: 'People count from one.', s: 'For display, you add one: “Question 10 of 10.” And it’s time to hide the “Next” button: the list has no item with the next index, 10.' } ], end: 'You store the question number, the person’s answer, and the time if the timer is ticking. The text and the color are calculated along the way, and the list of questions itself doesn’t change, so it’s an ordinary constant.' }],
    oops: ['Creating state for something you can calculate. Sooner or later it’ll fall behind.', 'Writing [[useState(load())]]. It works, but the drawer gets read again on every render. You need [[useState(load)]].', 'Changing the list in place: [[items.push(...)]]. React compares the tag, sees the same one, and doesn’t redraw.', 'Reaching into the page with [[querySelector]] inside a component. The next render will wipe out your change.'],
    cmp: 'A component is a blank form, and state is what’s been written on it. You can print ten forms, and each has its own entry. Change an entry, and the whole form is printed again, but only the new line gets pasted on. Where the comparison breaks down: a form doesn’t remember the order it was filled in, but for React, the order of the hook calls is all it knows.',
    life: ['**When you don’t need React.** One page with one list lives happily in a single HTML file. React pays off when there are many screens and the data shows up in several places.', '**A map of the state.** Ask AI: “List every useState in this component, and for each one say whether it can be calculated.” Usually two or three go away at once.', '**A tool.** The React Developer Tools extension adds a tab to F12 with the component tree. You can see what each one has in its state right now.', '**Reading someone else’s component.** Read from the top: props, state, what’s calculated, functions, markup. Five shelves, usually in this order.'],
    teach: { say: 'There’s a sheet with data and a magic painter. You don’t tell the painter “erase here, add something there.” You change the sheet, and the painter works out what to fix in the picture.', ask: ['The picture says “3 apples” and has apples drawn on it. One got eaten. What do you fix on the sheet: the drawing, the number, or the list of apples?', 'Only the list of apples. The painter will work out both the number and the drawing from it.'], do: 'Takes 30 minutes, nothing to install. On react.dev, open the page “State: A Component’s Memory.” It has examples you can edit right in the browser. Take the first one, delete everything in the file App.js, and paste in ShopList from the lesson. Check: 1) items get added, the counter is right; 2) remove [[onChange]] and see the field turn to stone, then put it back; 3) place two [[<ShopList />]] side by side in a new shared component (move the words export default to it) and make sure the lists are separate; 4) add a “Remove” button yourself. If there’s a red screen on the right, read the first line: most often a parenthesis or a curly brace got lost.' },
    tasks: [
      { q: 'You need to show the cart total. The products are in the state. What do you do with the total?', opts: ['Calculate it when rendering', 'Create a new useState for it', 'Update it in a useEffect'], h: 'The third question of the three.', s: 'If it can be calculated from what’s there, you don’t store it. An effect works, but it’s one render late and gives you a second truth.' },
      { q: 'A field won’t let you type. Which wire is missing?', opts: ['onChange', 'value', 'key', 'onSubmit'], h: 'It can show, but there’s nobody to report.', s: 'value keeps the state on the screen, onChange changes it. Without the second one, the field shows the old value.' },
      { q: 'Why can’t you call hooks inside an if?', opts: ['React knows them by call order', 'You can’t call functions inside an if', 'It makes the component draw slower'], h: 'Remember “lemon: 2.”', s: 'Skip one call, and all the ones after it shift by a cell. You can call ordinary functions inside an if as much as you like.' },
      { q: 'There are two [[<Counter />]] on the page. The first was clicked 3 times. What does the second show?', ph: 1, a: 0, u: '', v: (() => { const mk = () => { let n = 0; return { add: () => ++n, get: () => n }; }; const a = mk(), b = mk(); a.add(); a.add(); a.add(); return b.get(); })(), eps: 1e-9, h: 'Each has its own memory.', s: 'It’s one component but two places on the screen, and each has its own state. To share the number, you lift it up to the parent.' },
      { q: 'How is [[useState(load)]] better than [[useState(load())]]?', opts: ['load runs once, at the start', 'load runs only after rendering', 'load will be able to return a promise'], h: 'Who calls the function: you or React?', s: 'With parentheses, you call it yourself on every render, and the result gets thrown away. Without them, React calls it itself at the very start.' },
      { q: 'You’re changing a field of one item in a list. Which way is right?', opts: ['items.map with a copy of that item', 'items[2].done = true and setItems(items)', 'items.push with a new item'], h: 'You need a new list and a new card.', s: 'With [[items[2].done = true]] the list keeps the same tag, so React won’t notice a thing. push also changes the old list, and it adds an extra item as well.' },
      { q: 'A button in [[Row]] has to change the shared list. How can it do that?', opts: ['Call a function from its props', 'Change item right where it is', 'Keep its own copy in Row'], h: 'Requests go up.', s: 'The parent gave it [[onToggle]], and Row calls it with the ID. Its own copy in Row would drift away from the shared one at once.' },
      { q: 'What does [[[items]]] at the end of [[useEffect]] mean?', opts: ['Run when items has changed', 'Pass items into the effect', 'Keep the effect from changing items'], l: 2, h: 'It’s a list of what to watch.', s: 'React compares items with last time. If the tag is the same, the effect rests. items is visible inside the effect even without this.' },
      { q: 'One page, one list, no login and no database. What do you use?', opts: ['One HTML file with a draw function', 'React with a router and a build', 'React and a server, just in case'], h: 'How many screens and places show the data?', s: 'Pick a tool that fits the size of the job. If it grows, you’ll move it in an evening: the logic is the same, you’ve just seen it.' }
    ],
    src: [['React: state, a component’s memory', 'https://react.dev/learn/state-a-components-memory'], ['React: useState reference', 'https://react.dev/reference/react/useState']] });

  T({ id: 'p7oshib', st, s: S4, t: 'Ten mistakes in AI-written code', need: ['p7async', 'p7react', 'aproverka'], goal: 'Go through AI-written code with a list of ten spots to check, and prove every finding by running it.',
    say: R`
You’ve got your license and you’re buying a used car. An experienced buyer doesn’t take the engine apart. They know ten places where rust usually starts, and they look there. It’s the same with code from AI: it’s smooth, the names are good, the example works. And it rusts in the same places every time.

How serious is it? In December 2025, the company CodeRabbit published a comparison of 470 changes in open-source projects. For every hundred changes made with AI’s help there were about 1,083 issues, against 645 for every hundred ordinary ones, which is roughly 1.7 times more. Readability did worst, with a gap of more than three times. Error handling suffered almost twice as often, logic about 75% more often. Two caveats: whether someone used AI was judged from traces, and the study was done by a company that sells code review itself. But the direction is useful: look where **something could go wrong**, not where it’s pretty.

Here’s the list. You’ve already met half of it in this section, and here we put it all into one inspection.
${fig.table({ h: ['#', 'Mistake', 'What to look for'], r: [['1', 'Text instead of a number', '[[.value]], [[getItem]] next to a plus'], ['2', 'Zero taken for emptiness', '[[|| 10]], [[if (count)]]'], ['3', 'Didn’t wait', 'a call without [[await]], [[forEach(async]]'], ['4', 'Didn’t check the answer', '[[fetch]] without [[res.ok]]'], ['5', 'Swallowed the error', 'an empty [[catch]]'], ['6', 'Ruined a shared list', '[[.sort(]], [[.push(]], [[.reverse(]]'], ['7', 'The wrong day', '[[toISOString().slice(0, 10)]]'], ['8', 'Text became markup', '[[innerHTML]]'], ['9', 'Forgot the empty list', 'dividing by [[length]], reduce without a start'], ['10', 'Checked only on screen', 'the button is hidden, the server doesn’t check']] })}
Numbers 1, 2, 4, 5, 8, and 9 were covered in earlier lessons. Let’s look at the four sneaky ones.

**Number 3. A forgotten await in a condition.** A promise is an object, and any object in a condition means “yes.” So the check lets everyone through.
${C('door.js', J`async function isPaid(id) {
  return false;            // nobody has paid
}

if (isPaid(7)) console.log("door is open");
if (await isPaid(7)) console.log("never gets here");`, 'door is open')}
There’s no error in the console. The same thing happens in [[filter]]: it can’t wait, and [[users.filter(async (u) => ...)]] keeps every single one.

**Number 6. Sorting in place.** You wanted to find the lowest price, but you rearranged the list on the screen.
${C('sort-place.js', J`const prices = [300, 100, 200];

const low = prices.sort((a, b) => a - b)[0];
console.log(low, prices);

const list = [300, 100, 200];
const top = list.toSorted((a, b) => b - a)[0];
console.log(top, list);`, J`100 [ 100, 200, 300 ]
300 [ 300, 100, 200 ]`)}
The answer is right, so it passes the “is the result correct” check. The trouble shows up next door: the lines moved around, and in React the screen won’t even update on time.

**Number 7. Yesterday’s date.** The computer gives [[toISOString]] in the zero time zone, UTC. Kazakhstan is five hours ahead of it. From midnight to five in the morning in Kazakhstan, it’s still yesterday in UTC.
${fig.scene({ h: 122, cap: 'Five hours every night, this line of code lives in yesterday', i: [['t', 8, 26, 'Almaty', 'start', 'tkb'], ['b', 74, 8, 96, 30, 'Dec 24', 'bf'], ['b', 170, 8, 150, 30, 'Dec 24', 'bf'], ['t', 8, 68, 'UTC', 'start', 'tkb'], ['b', 74, 50, 96, 30, 'Dec 23', 'be'], ['b', 170, 50, 150, 30, 'Dec 24', 'bf'], ['t', 74, 104, '0:00', 'middle', 'tk'], ['t', 170, 104, '5:00', 'middle', 'tk'], ['t', 312, 104, 'day', 'middle', 'tk'], ['l', 74, 86, 74, 92], ['l', 170, 86, 170, 92]] })}
${C('day.js', J`// Dec 24, 2026, 3 a.m. Months start at 0: 11 is December
const now = new Date(2026, 11, 24, 3, 0);

function dayKey(d) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

console.log(now.toISOString().slice(0, 10));
console.log(dayKey(now));`, J`2026-12-23
2026-12-24`)}
In the daytime, when you’re testing, both lines are the same. [[padStart(2, "0")]] adds a zero in front: it turns 5 into 05.

**Number 10. Hidden but not locked.** The page has [[{user.isAdmin && <DeleteButton />}]], which means “if this is an admin, show the button,” and an ordinary person doesn’t see it. But they can send a delete request without the button too. The screen is a courtesy. The right is checked by the server or by the database rules.

**How to use the list.** A finding isn’t a bug yet. It becomes a bug when you’ve shown the data it breaks on.
${fig.flow({ s: ['Found a suspicious spot', 'Came up with data: zero, empty, night, no network, someone else’s ID', { t: 'Ran it and saw it break. Now it’s a bug', k: 'bad' }, 'Asked to fix exactly that', { t: 'Ran the same data again', k: 'ok' }] })}
And one finding on top of the list: a command or a package that **doesn’t exist**. AI can confidently name something that sounds real. A made-up command gives itself away on the first run or in a type check. Look up a package yourself in the official catalog before you install it: a stranger’s code may be waiting under an invented name.`,
    rule: R`Look where the rust is: input, emptiness, waiting, the server’s answer, catch, changes in place, dates, other people’s text, rights. Prove every finding with data it breaks on. An ordinary example tests almost nothing.`,
    ex: [
      { q: 'A “visits today” report. In the daytime it’s right, but records made after midnight land in yesterday. The code has [[const day = now.toISOString().slice(0, 10)]]. How do you prove it and fix it?', s: ['The suspect is number 7, the day in UTC.', 'You don’t have to wait for night. Put your own time into the console: [[new Date(2026, 11, 24, 3, 0)]].', 'The code answers 2026-12-23. The bug is proven.', 'Fix it by building the day from local parts: [[getFullYear]], [[getMonth() + 1]], [[getDate]].', 'Test three different times: 3 a.m., noon, 23:59. All of them give December 24.', 'Old records from the night hours are already stored with the wrong day, so you repair them separately.'], a: 'Your own time in the console replaces a night shift' },
      { q: 'AI wrote a discount: [[const percent = discount || 10]], “if no discount is given, use 10 percent.” What do you test first?', s: ['The sign [[||]] next to a number: that’s number 2.', 'The data to test with: a discount of 0. The owner set “no discount” on purpose.', 'Run it: [[0 || 10]] gives 10. The customer got a discount nobody gave them.', 'Change it to [[discount ?? 10]]. Zero stays zero, and emptiness becomes ten.', 'But if the discount came from a field and the field is empty, there’s [[""]] in it, which ?? doesn’t count as empty. So you still need the conversion to a number and the check.'], a: 'Test with zero. Around money, || is almost always suspicious', v: (0 || 10) === 10 && orElse(0, 10) === 0 && orElse('', 10) === '' },
      { q: 'You asked AI to “check your code for bugs.” The answer: “The code is correct and ready to use.” What next?', s: ['The question was general, and so was the answer. There’s no way to verify it.', 'Give it the list and demand proof: “Go through the ten points. For each one: the line, the data it breaks on, what comes out. If you didn’t find anything, say so.”', 'It’s better in a new conversation: fresh eyes don’t defend their own solution.', 'Run the findings yourself. Some will turn out false, and that’s normal.', 'And look at the points where it wrote “didn’t find anything.” Test one or two of them by hand.'], a: 'Don’t ask for an opinion, ask for a line, the data, and the result' }
    ],
    tog: [{ q: 'Let’s inspect a function for an evening report. It passed a test on three orders in the daytime and went to work. We’re looking for the rusty parts.', st: [
      { q: 'Here’s the code. [[checkPaid]] goes to the database, so it’s an async function.\n\n' + fig.code({ t: 'report.js', c: J`async function report(orders) {
  const paid = orders.filter((o) => checkPaid(o.id));
  const sum = paid.reduce((s, o) => s + o.sum);
  const day = new Date().toISOString().slice(0, 10);
  try {
    await send({ day, sum });
  } catch (e) {}
  return "Report sent";
}` }) + '\n\nWhat’s wrong with the second line?', opts: ['filter takes a promise for a “yes”', 'filter can’t be called without return', 'filter will ruin the orders list'], h: 'What does checkPaid return?', s: 'A promise. And an object in a condition is a “yes.” Everyone ends up in paid, the unpaid ones too. An arrow without braces returns by itself, and filter doesn’t touch the original list.' },
      { q: 'The third line: [[paid.reduce((s, o) => s + o.sum)]]. What will [[s]] start with?', opts: ['The first order, a whole card', 'Zero, just as a sum needs', 'The sum of the first order'], v: (() => { const r = [{ sum: 1 }, { sum: 2 }].reduce((s, o) => s + o.sum); return r === '[object Object]2'; })(), h: 'There’s no starting value.', s: 'Without a start, reduce takes the whole first item. A card plus a number gets glued into [[[object Object]2]]. And on an empty list the function crashes.' },
      { q: 'The report goes out at one in the morning, Kazakhstan time. What day will be on it?', opts: ['Yesterday', 'Today', 'Tomorrow'], h: 'It’s 1 a.m. in Kazakhstan. What time is it in UTC?', s: 'In UTC it’s 20:00 of the previous day. For a report about the day that just ended, this even happens to match what people expect, until someone runs it in the morning.' },
      { q: 'The mail server was down, and the email didn’t go out. What will the function return?', opts: ['“Report sent”', 'The error text', 'It won’t return anything'], h: 'Where does return stand, and what does catch do?', s: 'catch swallowed the error, and the code calmly reached the cheerful phrase. This is the worst spot of the four: a lie instead of a breakdown.' } ], end: 'Nine lines, four bugs, and not one of them shows on an ordinary example in the daytime. The fixed version: wait for the checks with Promise.all, start from zero, use the local day, and say out loud when there’s an error.' }],
    oops: ['Testing with the example AI came up with itself. It works, or you wouldn’t have been shown it.', 'Calling everything a finding. Without data it breaks on, it’s an argument about taste.', 'Asking to “fix all the problems.” You’ll get a big change that brings new ones. Go one at a time, with a test after each.', 'Looking only at the new code. AI often repeats a mistake that was already nearby: it learns from your project.'],
    cmp: 'It’s a vehicle inspection. The mechanic doesn’t guess whether the car is good. They go down a sheet: brakes, lights, steering. The sheet is boring, but it catches what the eye would miss. Where the comparison breaks down: the inspection sheet is the same for everyone, but your project has its own sore spots. If you’ve found the same mistake twice, add it to your sheet.',
    life: ['**Searching the project.** In VS Code it’s Ctrl + Shift + F. Type [[catch {}]], [[catch (e) {}]], [[innerHTML]], [[toISOString]]. Four searches, five minutes, and you can see where to dig.', '**A project rule.** Put the list in the rules file for the agent: “Get days with dayKey. An empty catch is forbidden. After fetch, check res.ok.” Mistakes will get rarer even before any review.', '**Five nasty values.** Keep them handy: zero, an empty field, an empty list, “5 000” with a space, no network. They test almost everything.', '**Splitting the roles.** One conversation writes, another checks against the list. That has its own lesson, “How to check AI’s work.”'],
    teach: { say: 'When a friend has solved a problem, don’t ask “is it right?” Ask: “What if it’s zero? What if nobody’s there? What if it’s night?” A good solution can handle strange questions.', ask: ['A robot shares candy equally among children. What strange question would you ask it?', 'What if there are no children at all? You can’t divide by zero, and the robot should say so instead of breaking.'], do: 'Takes 30 minutes. Take one file from your project that has money, dates, or requests in it. Go through the ten rows of the table by eye or with a search, and write down the suspicious spots. For each one, come up with data and run it in the console. Then give the same file to AI in a new conversation and ask it to go through the same ten points. Check: every entry on your list has three things, the line, the data, and what came out. Cross out entries without the third one, or prove them. Compare the two lists: what did you find that it didn’t?' },
    tasks: [
      { q: 'The code has [[if (isAdmin(user)) openPanel();]], and isAdmin goes to the database and is marked async. Who will see the panel?', opts: ['Everyone, a promise counts as “yes”', 'Nobody, a promise counts as “no”', 'Only admins, as intended'], v: (() => { const f = async () => false; return !!f(); })(), h: 'What is the result of an async function?', s: 'It’s a promise object, and an object in a condition is always a “yes.” One word is missing: await.' },
      { q: 'It’s 2 a.m. on January 1 in Kazakhstan. What day will [[toISOString().slice(0, 10)]] give?', opts: ['December 31', 'January 1', 'January 2'], v: new Date(Date.UTC(2027, 0, 1, 2 - 5)).toISOString().slice(0, 10) === '2026-12-31', h: 'Subtract five hours.', s: 'In UTC it’s still 21:00 on December 31. The year will be last year’s too, and that gets noticed in reports.' },
      { q: 'Which data tests the line [[const n = qty || 1]] best?', opts: ['A quantity of 0', 'A quantity of 1', 'A quantity of 5'], h: 'What does || behave strangely with?', s: '5 and 1 will go through correctly. Zero turns into one: the person removed the product, and it’s back in the cart.' },
      { q: 'After [[const best = list.sort(byPrice)[0]]] the order of the lines on the screen changed. Why?', opts: ['sort rearranged the list itself', 'sort deleted the first line', 'best changed along with the screen'], h: 'Did it make a copy or not?', s: 'sort works in place. You need a copy: [[list.toSorted(byPrice)[0]]].' },
      { q: 'Which of these is a proven bug and not a suspicion?', opts: ['A 0 discount became 10%, here’s the run', 'The function is too long and confusing', 'I think they forgot the empty list here'], h: 'Where do you see data and a result?', s: 'The other two are worth checking, but for now they’re impressions. Supply the data, run it, and it’ll be clear.' },
      { q: 'A search found [[catch (e) {}]] in the project. What do you do first?', opts: ['Find out what can go wrong there', 'Delete the whole function around it', 'Leave it: it catches, so it’s reliable'], h: 'Who needs to be told, and what?', s: 'Sometimes the emptiness is deliberate, but that’s rare. Usually you need a log entry and words for the person. First understand what kind of trouble lands here.' },
      { q: 'The “Delete” button is shown only to the owner. The server checks nothing. What can happen?', opts: ['A stranger sends the request anyway', 'The owner can’t delete their own things', 'The button appears for everyone at once'], h: 'Do you need the button to send a request?', s: 'You can send a request from the console too. The server or the database rules check the right to delete, and the button is there only for convenience.' },
      { q: 'AI suggested installing a package you’ve never heard of. What do you do before installing it?', opts: ['Look it up: who made it, and when', 'Install it and see what happens', 'Ask AI whether it’s reliable'], h: 'The installation itself can run a stranger’s code.', s: 'See whether it exists, how many people use it, whether the source code is available. The same AI will confirm the name it gave you, and that’s not a check.' },
      { q: 'The average order is calculated as [[sum / orders.length]]. Which data will break the page?', opts: ['An empty list of orders', 'A list with a single order', 'A list where all sums are equal'], v: Number.isNaN(0 / 0), h: 'What can’t you divide by?', s: 'Zero divided by zero gives [[NaN]], and the person will see that word. One order and equal sums are calculated correctly.' }
    ],
    src: [['CodeRabbit: changes with and without AI compared, 2025', 'https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report'], ['MDN: toISOString always answers in UTC', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString'], ['Kazakhstan’s Ministry of Trade and Integration: a single UTC+5 time zone', 'https://www.gov.kz/memleket/entities/mti/press/news/details/885829']] });

  T({ id: 'p7proekt', st, s: S4, t: 'Mini project: habit tracker', need: ['p7dom', 'p7local', 'p7oshib'], goal: 'Build something useful for yourself in a single file: check off habits by day, see your streak, and lose nothing.',
    say: R`
There’s an old way to stick with something: hang a calendar on the wall, and every day you practice, put an X on it. After a week the X’s form a chain, and you don’t want to break it. Let’s make a calendar like that in the browser. One file, no internet, no login. The whole section comes together in it: lists, copies, a page, browser storage, and the date trap.

**First words, then code.** What it can do: add a habit, check off today, take the mark back, show the streak of days in a row, remove a habit. What it **can’t** do: reminders, charts, login. The “can’t” list matters just as much, or the project will never end.

**The data.** The most important choice. You could store the number “streak 5” and keep adding to it. But take back a mark, skip a day, change the clock, and the number lies. So we store **only facts**: the days when it was done. The streak we calculate.
${fig.code({ t: 'what the data looks like', c: J`[
  {
    "id": 1797897600000,
    "name": "10 pages of a book",
    "days": ["2026-12-22", "2026-12-23"]
  }
]` })}
**The file, part one: the look.** The [[viewport]] line is there so that the letters are a normal size on a phone.
${fig.code({ t: 'habits.html, part 1', c: J`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Habits</title>
<style>
  body { font: 18px sans-serif; max-width: 480px;
         margin: auto; padding: 16px; }
  li { display: flex; gap: 8px; margin: 8px 0; }
  li span { flex: 1; }
  .on { background: #2e7d32; color: white; }
</style>

<h1>Habits</h1>
<form id="form">
  <input id="text" required>
  <button>Add</button>
</form>
<ul id="list"></ul>
<p id="note"></p>` })}
**Part two: storage and days.** Pure calculation, not a word about the screen. That’s why it’s easy to test on its own.
${fig.code({ t: 'habits.html, part 2', c: J`<script>
const KEY = "habits-v1";

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

function save(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    return true;
  } catch { return false; }
}

function dayKey(d) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

function streak(days, today) {
  const done = new Set(days);
  const day = new Date(today);
  if (!done.has(dayKey(day))) day.setDate(day.getDate() - 1);
  let n = 0;
  while (done.has(dayKey(day))) {
    n++;
    day.setDate(day.getDate() - 1);
  }
  return n;
}` })}
Let’s go through [[streak]]. We stand on today. If today isn’t marked yet, we step back to yesterday: the day isn’t over, so the chain is still whole. Then comes [[while]], “repeat as long as”: we walk back while there are marks and count the steps. Writing [[n++]] means “add one.” [[setDate]] with zero or a negative number moves into the previous month and year by itself. A [[Set]] is a collection without repeats that quickly answers the question “is it there?”
${fig.scene({ h: 104, cap: 'Today isn’t marked yet, but the streak lives: 2 days. The 20th stopped it', i: [...[['19', 1], ['20', 0], ['21', 1], ['22', 1], ['23', 0]].map(([d, k], i) => ['b', 20 + i * 60, 38, 50, 34, d, k ? 'bf' : 'be']), ['t', 285, 28, 'today', 'middle', 'tkb'], ['t', 105, 28, 'missed', 'middle', 'tkb'], ['v', 250, 86, 144, 86, '', 1]] })}
**Part three: the screen and events.** The same circle: data, drawing, event.
${fig.code({ t: 'habits.html, part 3', c: J`const form = document.querySelector("#form");
const text = document.querySelector("#text");
const list = document.querySelector("#list");
const note = document.querySelector("#note");

let items = load();

function button(label, act, id) {
  const b = document.createElement("button");
  b.textContent = label;
  b.dataset.act = act;
  b.dataset.id = id;
  return b;
}

function draw() {
  const now = new Date();
  list.replaceChildren();
  for (const h of items) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = h.name + ", streak: " + streak(h.days, now);
    const on = h.days.includes(dayKey(now));
    const mark = button(on ? "Done" : "Mark", "mark", h.id);
    if (on) mark.className = "on";
    li.append(name, mark, button("Remove", "del", h.id));
    list.append(li);
  }
}

function change(next) {
  items = next;
  note.textContent = save(items) ? "" : "Could not save";
  draw();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = text.value.trim();
  if (name === "") return;
  text.value = "";
  change([...items, { id: Date.now(), name, days: [] }]);
});

list.addEventListener("click", (event) => {
  const b = event.target.closest("button");
  if (!b) return;
  const id = Number(b.dataset.id);
  if (b.dataset.act === "del") {
    if (!confirm("Remove the habit and its marks?")) return;
    change(items.filter((h) => h.id !== id));
    return;
  }
  const day = dayKey(new Date());
  change(items.map((h) => {
    if (h.id !== id) return h;
    const days = h.days.includes(day)
      ? h.days.filter((d) => d !== day)
      : [...h.days, day];
    return { ...h, days };
  }));
});

draw();
</script>` })}
All changes go through one door, [[change]]: change, save, draw. Now there’s no place where you could forget to save. And if the browser didn’t let you save, the person sees it at the bottom right away, not tomorrow morning.

**Testing the calculation.** Copy [[dayKey]] and [[streak]] into the console and ask them awkward questions without waiting for New Year’s.
${C('check.js', J`function dayKey(d) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}
function streak(days, today) {
  const done = new Set(days);
  const day = new Date(today);
  if (!done.has(dayKey(day))) day.setDate(day.getDate() - 1);
  let n = 0;
  while (done.has(dayKey(day))) {
    n++;
    day.setDate(day.getDate() - 1);
  }
  return n;
}

const d24 = new Date(2026, 11, 24);   // 11 is December
const jan1 = new Date(2027, 0, 1);

console.log(streak([], d24));
console.log(streak(["2026-12-23", "2026-12-24"], d24));
console.log(streak(["2026-12-22", "2026-12-23"], d24));
console.log(streak(["2026-12-22"], d24));
console.log(streak(["2026-12-31", "2027-01-01"], jan1));`, J`0
2
2
0
2`)}
Empty, an ordinary day, today not marked yet, a gap, the turn of the year. Five questions, and you can check every answer against a calendar with your own eyes.`,
    rule: R`First the lists of what it can and can’t do, then the data, then the code. Store facts, and calculate streaks and totals. Keep the calculation separate from the screen, so it’s easy to test. Send every change through one function: change, save, draw.`,
    ex: [
      { q: 'AI suggested storing [[{ streak: 5, last: "2026-12-23" }]] for a habit: “it’s faster, nothing to calculate.” Should you agree?', s: ['Try it on real life. The person marked today: it became 6. It was a mistake, they take it back. It’s 5 again, but what do you set last back to? You’ve already overwritten yesterday.', 'They forgot to mark yesterday and want to add it. There’s nowhere to put it: the data has no days.', 'Now they want to see the month on a calendar. There’s nothing to build it from either.', 'Facts let you calculate all of this, and a finished number doesn’t let you do anything.', 'Speed is no argument here: a year of marks is 365 short strings, and you won’t notice a recount like that.'], a: 'Facts give you the streak, but a streak won’t give you back the facts' },
      { q: 'The page has been open since yesterday. In the morning the button still says yesterday’s “Done.” The person pressed it to take the mark back, but instead a new day got marked. What happened?', s: ['The page was drawn yesterday at 23:00. The screen shows yesterday, with the mark on.', 'Nobody called [[draw]] during the night, so the screen stayed in yesterday.', 'The click asked the clock for the new day. There’s no mark for today yet, so it adds one.', 'The data is right, it’s the old screen that lied.', 'The cure: redraw when someone comes back to the tab: [[document.addEventListener("visibilitychange", draw)]].'], a: 'The screen went stale while you slept. Redraw when the person returns to the tab' },
      { q: 'You’d hate to lose the habits, but the browser’s drawer can be emptied. It’s too early for a database. What’s a cheap way out?', s: ['You need a copy outside the browser. The simplest one is a “Download a copy” button.', 'The data is already text: [[JSON.stringify(items)]]. You can make a file out of it right in the browser, in about ten lines.', 'A copy is useless without a way back. A second button reads the file.', 'On the way back you need the same guards: did the text parse, is it a list, does every habit have a name and days?', 'And a real test: download it, erase the drawer, restore it, compare.'], a: 'Download and restore. A copy you’ve never restored from is only a hope' },
      { q: 'You’d like to mark yesterday: you did it but forgot. What needs to change?', s: ['Nothing in the data: it’s a list of days, and yesterday goes in the same way.', 'Nothing in the calculation: [[streak]] will see the new day by itself.', 'You only need a second button and a second tag: [[act = "yesterday"]].', 'In the handler, you get the day like this: [[const d = new Date(); d.setDate(d.getDate() - 1); dayKey(d)]].', 'Notice how small the change turned out. That’s the reward for choosing the right data.'], a: 'One button and two lines. Good data can handle new wishes' }
    ],
    tog: [{ q: 'Let’s run [[streak]] in our heads. The marks: December 20, 21, 23, and 24. Today is December 25, and it isn’t marked yet.', st: [
      { q: 'The function is standing on the 25th. There’s no mark. What does it do?', opts: ['Steps back once, to the 24th', 'Answers zero right away', 'Looks back for the nearest mark'], h: 'That’s an if, not a while.', s: 'It steps back exactly one day: today isn’t over yet. If it kept looking further, gaps would no longer break the streak.' },
      { q: 'What will it count?', ph: 1, a: 2, u: 'days', v: (() => { const D = new Set([20, 21, 23, 24]); let d = 25, n = 0; if (!D.has(d)) d--; while (D.has(d)) { n++; d--; } return n; })(), h: '24, 23, and then?', s: 'Marks on the 24th and 23rd, a gap on the 22nd, stop. The 20th and 21st are left behind the gap.' },
      { q: 'The person didn’t mark the 25th either. Now it’s the 26th. What’s the streak?', ph: 1, a: 0, u: 'days', v: (() => { const D = new Set([20, 21, 23, 24]); let d = 26, n = 0; if (!D.has(d)) d--; while (D.has(d)) { n++; d--; } return n; })(), eps: 1e-9, h: 'It stepped back to the 25th, and what’s there?', s: 'There’s no mark on the 25th, so while didn’t make a single round. The streak ended fair and square.' },
      { q: 'They went back and filled in the 22nd and the 25th. Today is still the 26th. How many now?', ph: 1, a: 6, u: 'days', v: (() => { const D = new Set([20, 21, 22, 23, 24, 25]); let d = 26, n = 0; if (!D.has(d)) d--; while (D.has(d)) { n++; d--; } return n; })(), h: 'From the 25th back to the 20th with no gaps.', s: 'The 25th, 24th, 23rd, 22nd, 21st, 20th. Six in a row. The number recalculated itself because we stored facts.' } ], end: 'You went through the function faster than you’d have hunted for a bug on the screen. That’s how you test any calculation: your own data, your own answer, then a run.' }],
    oops: ['Getting the day with [[toISOString]]. In Kazakhstan, a mark made at one in the morning goes to yesterday, and the streak breaks in a strange way.', 'Storing the streak as a number. The very first mark taken back will ruin it.', 'Adding reminders, charts, and login before the first version has lived for a week. Most of the wishes fall away in that week.', 'Giving people the page without telling them that the data lives only on this device.'],
    cmp: 'It’s a calendar with X’s on the wall. The X’s are facts, and you count the length of the chain by eye every time. Nobody writes it on the calendar in pen, since it’ll change tomorrow. Where the comparison breaks down: everyone at home sees a paper calendar, but ours lives in one browser on one device.',
    life: ['**The same form for something else.** Change the words, and it tracks watering the plants, days without sweets, lessons with your child. The data is the same: a name and a list of days.', '**Onto your phone.** Opening a file from storage on a phone is awkward. Put it on any free hosting, open the address, and add it to the home screen. The lesson “Domains, DNS, and hosting” showed how to publish it.', '**The whole task for AI.** “One HTML file, no libraries. The data: a name and a list of days as YYYY-MM-DD in local time. Calculate the streak, don’t store it. All changes go through one function.” Compare its answer with this file.', '**The next step.** If you need a login and several devices, you swap the drawer for a database. You’ll only have to change [[load]] and [[save]], if the screen doesn’t know about them. They’ll become asynchronous, though.'],
    teach: { say: 'We write down only what happened: on this day, it was done. How many days in a row, we count anew every time. So if you remember a day you forgot, put an X there, and the count fixes itself.', ask: ['Why not write “five days in a row” and add one every day?', 'Because you’ll slip once, and the number will lie forever. With X’s, you can recount even a year later.'], do: 'Takes 30 minutes. Put together habits.html from the three parts and open it. Check: 1) add two habits, mark one, the streak is 1; 2) refresh the page, everything’s in place; 3) take the mark back, the streak is 0; 4) in F12, Application, Local storage, find the key habits-v1 and add yesterday’s date in quotes to days by hand, then refresh: the streak should grow by itself; 5) add a habit named [[<b>test</b>]], and the characters show as they are. Then make one of these changes yourself: a “Yesterday” button, or a redraw when you return to the tab. And use it for a week before you add a third.' },
    tasks: [
      { q: 'Why is the streak calculated and not stored?', opts: ['It can be derived from the days', 'Numbers take more room in the drawer', 'The drawer can’t hold numbers'], h: 'The third question from the lesson “Components and state.”', s: 'It’s dangerous to store something that follows from the facts: they’ll drift apart. Space and types have nothing to do with it.' },
      { q: 'The marks: December 21, 22, 23. Today is the 24th, not marked yet. What’s the streak?', ph: 1, a: 3, u: 'days', v: (() => { const D = new Set([21, 22, 23]); let d = 24, n = 0; if (!D.has(d)) d--; while (D.has(d)) { n++; d--; } return n; })(), h: 'Today isn’t over yet.', s: 'It stepped back to the 23rd and counted the 23rd, 22nd, 21st. Showing zero in the morning would upset the person for nothing.' },
      { q: 'Why [[dayKey]] instead of [[toISOString().slice(0, 10)]]?', opts: ['So the day follows the local clock', 'So the string comes out shorter', 'So the month is written as a word'], h: 'What happens in Kazakhstan from midnight to five in the morning?', s: 'toISOString answers in UTC, and at night it says “yesterday.” Both strings have the same length, and the month is a number in both.' },
      { q: 'In JavaScript, [[new Date(2026, 1, 10)]]. Which month is it?', opts: ['February', 'January', 'December'], v: new Date(2026, 1, 10).getMonth() === 1 && new Date(2026, 1, 10).toLocaleString('en', { month: 'long' }) === 'February', h: 'Months are counted from zero.', s: 'January is 0, February is 1. Days, though, are counted from one. That’s why dayKey has [[getMonth() + 1]].' },
      { q: 'What does the function [[change]] do?', opts: ['Changes, saves, and draws', 'Only draws the list again', 'Asks whether to really remove it'], h: 'One door for all changes.', s: 'That’s why no handler can forget to save. The “are you sure?” question is asked by confirm in the handler.' },
      { q: 'Why do [[streak]] and [[dayKey]] know nothing about the page?', opts: ['So you can test them in the console', 'So the browser reads them faster', 'So localStorage is able to see them'], h: 'How did we test the turn of the year in December?', s: 'You give it days and a date, you get a number. You don’t need buttons or a wait until midnight. That’s why today is passed in from outside.' },
      { q: 'The person pressed “Done” again. What will happen?', opts: ['Today’s mark will be removed', 'The day will be recorded twice', 'Nothing, it’s already pressed'], h: 'What does includes do, and then filter?', s: 'The day is already on the list, so filter throws it out. It won’t be recorded twice, and an accidental click can be undone.' },
      { q: 'You need to show “days done in total.” What do you change in the data?', opts: ['Nothing, it’s the length of days', 'Add a total field and increase it', 'Create a second key in the drawer'], h: 'The facts are already there.', s: '[[h.days.length]] is enough. A total field would be a second truth: you take back a mark and forget to subtract.' },
      { q: 'The first version passed its test. What’s the most useful thing to do next?', opts: ['Use it for a week and take notes', 'Add charts and a login right away', 'Rewrite the whole thing in React'], l: 2, h: 'How do you find out what’s missing?', s: 'A week will show what truly gets in the way. You may need React and a login, but let life tell you that, not a wish.' }
    ],
    src: [['MDN: localStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'], ['MDN: toISOString and time zones', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString']] });
}
