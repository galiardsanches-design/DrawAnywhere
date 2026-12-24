{
  const st = 'p6', S1 = 'First steps', S2 = 'Data', S3 = 'The outside world', S4 = 'All together';
  const R = String.raw;
  const C = (t, c, o) => fig.code({ t, c }) + (o === undefined ? '' : fig.code({ t: t.endsWith('.py') ? 'Output' : t, c: o }));
  const row = (x, y, w, a, o = {}) => a.flatMap((s, i) => [['b', x + i * w, y, w, 32, s, (o.hot || []).includes(i) ? 'bf' : 'be'], ...(o.ix ? [['t', x + i * w + w / 2, y + 47, String(o.ix === true ? i : o.ix[i]), 'middle', 'tk']] : []), ...(o.up ? [['t', x + i * w + w / 2, y - 6, String(o.up[i]), 'middle', 'tk']] : [])]);

  T({ id: 'p6start', st, s: S1, t: 'Your first program and errors', need: ['ppython', 'pkirpich'], goal: 'Run your own program, understand every line, and learn to read the red error text instead of fearing it.',
    say: R`
You’re planning a drive out of town and want to know what the gas will cost. On a calculator that’s three steps. But tomorrow it’s a different road, the day after that a different price, and you’re doing the three steps again. A program is a calculator that remembers the steps. Change a number, get an answer.

**Where to write it.** There are two ways, and both are free.
- **In the browser.** Google Colab: sign in with a Google account, type code into a cell, and press the triangle. There’s nothing to install, and even a phone will do.
- **On your computer.** Get the installer from python.org. Save your code in a file that ends in [[.py]], then type [[python trip.py]] in the terminal (on a Mac, [[python3 trip.py]]). On Windows [[py trip.py]] works too.

Here’s the whole program:
${C('trip.py', R`distance = 360
usage = 8
price = 300

liters = distance / 100 * usage
cost = liters * price

print("Liters:", liters)
print("Gas:", cost, "tenge")`, R`Liters: 28.8
Gas: 8640.0 tenge`)}
**Let’s read it line by line.** The first three lines give names to numbers: a distance of 360 km, fuel usage of 8 liters per 100 km, and a price of 300 tenge per liter (an example). A name with a value inside is called a **variable**. The [[=]] sign here doesn’t mean “equals.” It means “put this in the box with that name.” Then we calculate: a slash divides, an asterisk multiplies. [[print]] shows things on the screen. Words in quotes are **text** and get printed as they are. Without quotes, Python looks for a box with that name.
${fig.scene({ h: 212, cap: 'Three numbers gave liters, and liters gave money', i: [['t', 60, 16, 'distance', 'middle', 'tk'], ['b', 22, 22, 76, 32, '360'], ['t', 165, 16, 'usage', 'middle', 'tk'], ['b', 127, 22, 76, 32, '8'], ['t', 270, 16, 'price', 'middle', 'tk'], ['b', 232, 22, 76, 32, '300'], ['v', 60, 54, 96, 90, '', 1], ['v', 165, 54, 130, 90, '', 1], ['b', 74, 92, 80, 32, '28.8', 'be'], ['t', 66, 113, 'liters', 'end', 'tk'], ['v', 122, 124, 170, 162, '', 1], ['v', 270, 54, 212, 162, '', 1], ['b', 144, 164, 96, 32, '8640.0', 'be'], ['t', 136, 185, 'cost', 'end', 'tk']] })}
Why 8640.0 and not 8640? Division in Python always gives a **decimal** number, even when it comes out even, and the [[.0]] tail carries through the rest of the math. If you want a whole number, write [[round(cost)]]. And one more thing: in code, decimals always use a point, never a comma.

**Now let’s break it.** Say a person typed in the amount. Everything typed on a keyboard arrives as text. Here we’ll use quotes to stand in for text made of digits.
${C('paid.py', R`paid = "5000"
bonus = 500
print("Starting the math")
print(paid + bonus)`, R`Starting the math
Traceback (most recent call last):
  File "paid.py", line 4, in <module>
    print(paid + bonus)
          ~~~~~^~~~~~~
TypeError: can only concatenate str (not "int") to str`)}
Your computer isn’t broken. This is a note to you, and you read it **from the bottom up**.
${fig.table({ h: ['What the note says', 'What it means'], r: [['TypeError', 'the kind of error: wrong type'], ['can only concatenate str…', 'you can only join text (str) to text, not a whole number (int)'], ['~~~~~^~~~~~~', 'a finger pointing at the exact spot'], ['line 4', 'the line number'], ['Traceback', 'the trail: how the program got here'] ] })}
The cure is to turn the text into a number: [[int(paid) + bonus]]. That gives 5500.

**Errors come in three kinds.**
- **It couldn’t read your code** (SyntaxError). A parenthesis or a colon is missing. The program won’t start at all.
- **It tripped along the way** (an exception). The beginning worked, then it stopped. That’s our case: “Starting the math” did get printed.
- **It silently calculated the wrong thing.** There’s no red text, but the answer is wrong. This is the most dangerous kind, and the only way to catch it is to test an example whose answer you already know.

**A 20-minute exercise.** Type [[trip.py]] out by hand, no pasting. Add the number of passengers and print how much each one pays. Check yourself: a distance of 250 km, usage of 10, a price of 300, three people in the car. You should get 25 liters, 7500 tenge, and 2500 per person. Then break the program in five ways: remove a quote, remove a parenthesis, change a letter in a name, divide by zero, add text to a number. Each time, read the last line out loud.`,
    rule: R`A program runs from top to bottom. The [[=]] sign puts a value into a variable. Text goes in quotes, numbers don’t, and whatever a person types is always text. Read an error from the bottom: kind, cause, line number. Only an example with a known answer catches a silent error.`,
    ex: [
      { q: 'Python is complaining, but the line it points to looks fine. Where do you look?', s: [`Here’s code with a missing parenthesis and Python’s reply:${C('bracket.py', R`total = (1200 + 800
print(total)`, R`  File "bracket.py", line 1
    total = (1200 + 800
            ^
SyntaxError: '(' was never closed`)}`, 'The word [[SyntaxError]] means the code couldn’t be read. The program never even started.', '“Was never closed” means exactly that. Newer versions of Python name the guilty parenthesis outright.', 'But you won’t always be this lucky. Sometimes Python notices a missing quote or parenthesis only on the **next** line, because that’s where it ran into something strange.'], a: 'The line with the error looks clean? Check the one above it' },
      { q: 'The program says [[NameError]]. What name is it talking about?', s: [`We called the price “price,” but in the calculation we typed “prise”:${C('name.py', R`price = 300
print(prise * 2)`, R`Traceback (most recent call last):
  File "name.py", line 2, in <module>
    print(prise * 2)
          ^^^^^
NameError: name 'prise' is not defined. Did you mean: 'price'?`)}`, '[[NameError]] means there’s no box with that name. To Python, [[price]], [[Price]], and [[prise]] are three different names.', 'With “Did you mean,” Python has found a similar name on its own. It’s usually right.', 'You’ll get the same error if you forget the quotes around text: [[print(Hello)]] looks for a box named Hello.'], a: 'A typo in the name, or missing quotes' },
      { q: 'The average of 4 and 5 came out as 6.5. There’s no red text. What happened?', s: [`Let’s see what’s written:${C('average.py', R`a = 4
b = 5
print(a + b / 2)
print((a + b) / 2)`, R`6.5
4.5`)}`, 'Division happens before addition, as in school math. First 5 was divided by 2, then 4 was added.', 'The parentheses say: add first.', 'Python did exactly what was written. It had no idea you wanted an average.', 'Common sense could have caught this: an average is never bigger than the biggest number.'], a: 'It’s a silent error. Before you run code, guess the answer, at least roughly' },
      { q: 'Someone typed “5 000” with a space, and the program crashed on [[int("5 000")]]. Why? It’s a number, isn’t it?', s: ['To your eye it’s a number. To [[int]] it isn’t, because there’s a space inside.', 'Python answers with [[ValueError]]. Compare: [[TypeError]] means “wrong type,” and [[ValueError]] means “the type is fine, but the content is no good.”', 'The word [[int]] comes from integer, a whole number. It forgives spaces at the edges, but not in the middle.', 'So remove the space first: [[int("5 000".replace(" ", ""))]] gives 5000. You’ll meet [[replace]] in the next lesson.'], a: 'The content doesn’t look like a number. Clean it first, then convert it' }
    ],
    tog: [{ q: 'Let’s write a program that says how many packs of laminate flooring to buy. A person types in the area of the room, and one pack covers 2.2 square meters.', st: [
      { q: 'The line [[area = input("Area: ")]] waits for input. The person types 14. What’s in area?', opts: ['The text "14"', 'The number 14', 'The number 14.0'], h: 'What arrives from the keyboard?', s: '[[input]] always gives you text, even if there’s nothing but digits on the screen.' },
      { q: 'An area can also be 14.5. What do you use to turn it into a number?', opts: ['[[float(area)]]', '[[int(area)]]', '[[print(area)]]'], h: '[[int]] is for whole numbers.', s: '[[float]] understands decimals. But [[int("14.5")]] stops with a [[ValueError]].' },
      { q: '14 divided by 2.2 is about 6.36. How many packs should you buy?', opts: ['7 packs', '6 packs', '6.36 packs'], v: Math.ceil(14 / 2.2) === 7, h: 'Six packs cover 13.2 square meters.', s: 'Stores don’t cut packs, so round up. [[round]] would go to the nearest whole number and give 6. The floor would be left unfinished, with no error on the screen.' },
      { q: '[[math.ceil]] rounds up. But Python says: NameError, name “math” is not defined. What’s missing?', opts: ['The line [[import math]] at the top', 'Quotes around the word math', 'A newer version of Python itself'], h: 'The toolbox is in the closet. You have to take it out.', s: '[[import]] brings in a set of ready-made tools, called a module. Python comes with dozens of them.' },
      { q: 'The program is ready. Which test is more useful?', opts: ['Area 2.2: it should say 1 pack', 'Area 14: it says 7 packs again', 'Area 14, but on another phone'], h: 'Where do you know the answer in advance?', s: 'Exactly one pack for exactly one pack’s area is a boundary, and that’s where errors live. Running the same number again tells you nothing new.' } ], end: `Let’s put it all together:${C('packs.py', R`import math

area = float(input("Area: "))
packs = math.ceil(area / 2.2)
print("Packs needed:", packs)`)}Four lines, and three places where you could have gone wrong without noticing.` }],
    oops: ['Reading an error from the top and getting scared. The important part is at the bottom: the kind of error and the cause.', 'Changing everything at once until it works. Fix one spot and run it right away, or you’ll never know what helped.', 'Copying code from a chat with curly quotes, like “these”. Python only understands straight ones.', '“No error, so it’s correct.” An average of 6.5 from four and five came out with no error too.'],
    cmp: 'A program is like a trip with a GPS that only knows “right” and “left.” It won’t ask why you’re driving into a lake. A syntax error is a route nobody can read, so the car never moves. An exception is a stop in the middle of the road. A silent error is arriving in the wrong city. Where the comparison breaks down: a GPS finds a new route by itself, and a program doesn’t.',
    life: ['**Asking AI.** Send the whole error, Traceback included, along with the line of code. “It doesn’t work” says nothing, and the last two lines say almost everything.', '**Small calculations.** Gas, home repairs, installments, interest. If you’re working out the same thing for the third time, it deserves a five-line program.', '**Labels for yourself.** Put the units in your variable names: [[price_tenge]], [[distance_km]]. You’ll thank yourself in a month.', '**Notes in code.** Python skips everything after a [[#]]. That’s where people write why something is done the way it is.'],
    teach: { say: 'A program is a note to a very obedient robot. It does everything in order and never fills in what you left out. If it doesn’t understand, it stops and points at the word that confused it.', ask: ['Why does [[print("5" + "5")]] print 55 and not 10?', 'What’s in quotes is text, not numbers. For text, plus means “join together.” Without the quotes it would be 10.'], do: 'Play robot. One person writes commands on a sheet of paper: “step forward,” “turn right,” “pick up the mug.” The other follows them literally, freezes at any unclear spot, and says the line number. Then swap. Ten minutes later it’s clear both what order means and what an error is.' },
    tasks: [
      { q: 'What does the line [[x = 5]] do?', opts: ['Puts 5 into the variable x', 'Checks whether x equals five', 'Prints x = 5 on the screen'], h: 'A box with a name.', s: 'A single [[=]] stores a value. To ask “is it equal?” use two: [[x == 5]]. And only [[print]] prints.' },
      { q: 'What does [[print("2 + 3")]] print?', opts: ['2 + 3', '5', '"2 + 3"', 'an error'], h: 'What’s inside the quotes?', s: 'Text in quotes doesn’t get calculated. The quotes themselves don’t show up on the screen.' },
      { q: 'The distance is 250 km, usage is 10 liters per 100 km, and a liter costs 300 tenge. How many tenge will the program show?', ph: 1, a: 7500, u: 'tenge', v: 250 * 10 * 3, h: 'Liters first: 250 / 100 * 10.', s: 'That’s 25 liters. Times 300 makes 7500. The screen will say 7500.0, because there was a division.' },
      { q: 'Which line of an error do you read first?', opts: ['The last: it has the kind and cause', 'The first: it has the word Traceback', 'The middle: it has a piece of code'], h: 'You read the note from the bottom up.', s: 'The bottom says what happened. The lines above say where. The word Traceback is the same for every error.' },
      { q: 'A program printed two lines out of three and stopped with red text. What kind of error is it?', opts: ['An exception while running', 'Unreadable code, a SyntaxError', 'A silent error in the math'], h: 'Did the program start working?', s: 'Something got printed, so the code was readable. With a SyntaxError you wouldn’t see a single line, and a silent error doesn’t stop anything.' },
      { q: 'A program has [[total = 100]], and below it [[print(Total)]]. What happens?', opts: ['NameError: there’s no such name', 'It prints 100, it’s the same name', 'It prints the word Total'], h: 'Capital and small letters.', s: 'To Python, total and Total are different names. It would print the word if there were quotes around it.' },
      { q: 'What is [[10 - 4 / 2]]?', ph: 1, a: 8, u: '', v: 10 - (4 / 2), h: 'Which comes first, division or subtraction?', s: 'First 4 / 2, which is 2. Then 10 minus 2, which is 8. If you want 3, write [[(10 - 4) / 2]].' },
      { q: 'How do you catch a silent error in a calculation?', opts: ['Test an example with a known answer', 'Run the same program five more times', 'Wait for Python to point it out itself'], h: 'Python doesn’t know what you wanted.', s: 'Python will run a wrong formula without a single comment. Repeating it gives the same wrong answer. You need an answer from outside.' },
      { q: 'What’s the difference between TypeError and ValueError?', opts: ['Wrong type versus bad content', 'Error in a number versus in text', 'Your mistake versus Python’s own'], l: 2, h: 'Compare [["5" + 1]] and [[int("five")]].', s: '[["5" + 1]] adds a number to text: the types don’t fit. In the other line, [[int]] got text, as it expected, but there’s no number in it.' }
    ],
    src: [['Python tutorial: errors and exceptions', 'https://docs.python.org/3/tutorial/errors.html'], ['Python: installing and running on Windows', 'https://docs.python.org/3/using/windows.html'], ['Real Python: what Google Colab is', 'https://realpython.com/ref/tools/google-colab/']] });

  T({ id: 'p6stroki', st, s: S1, t: 'Strings and text', need: ['p6start', 'p1bity'], goal: 'Pull what you need out of text, bring it to one format, and put together tidy messages.',
    say: R`
People write however they like. One person leaves a phone number as “8 701 111 22 33”, another as “+7(701)111-22-33”, and a third puts a space in front. (Inside Kazakhstan, people often dial 8 instead of +7.) Your eye sees one number. A program sees three different texts. You can clean that up by hand once. If there are two hundred entries, let Python do it.

A **string** is text: characters one after another, like beads on a thread. A space, a comma, and an emoji are beads too. Each one has a number, and counting starts **from zero**. You can also count from the end using minus signs: [[-1]] is the last one.
${fig.scene({ h: 92, cap: 'Top: numbers from the start. Bottom: from the end. Shaded: [0:3]', i: row(17, 24, 37, [...'SHYMKENT'], { up: [0, 1, 2, 3, 4, 5, 6, 7], ix: ['−8', '−7', '−6', '−5', '−4', '−3', '−2', '−1'], hot: [0, 1, 2] }) })}
${C('beads.py', R`word = "SHYMKENT"
print(word[0], word[-1], len(word))
print(word[0:3])
print(word[3:])`, R`S T 8
SHY
MKENT`)}
A piece like [[word[0:3]]] is called a **slice**. The start is included, the end isn’t: we took beads 0, 1, and 2. It helps to imagine that the numbers sit not on the beads but **between** them, and the scissors cut at marks 0 and 3. Nothing after the colon means “to the end.” [[len]] is short for length.

**The tools.** You write the text, a dot, and what to do. An action like this is called a **method**.
${fig.table({ h: ['Method', 'What it does'], r: [['.strip()', 'removes spaces at the edges'], ['.lower()', 'makes all letters small'], ['.replace(a, b)', 'swaps one thing for another'], ['.split()', 'cuts text into a list of words'], ['", ".join(list)', 'joins a list with commas'], ['.isdigit()', 'is it all digits?'], ['.startswith(a)', 'does it start with this?']] })}
**Cleaning a phone number.** We go through the characters and keep only the digits.
${C('phone.py', R`raw = " 8 (701) 111-22-33 "

digits = ""
for ch in raw:
    if ch.isdigit():
        digits = digits + ch

if len(digits) == 11 and digits[0] == "8":
    digits = "7" + digits[1:]

print("+" + digits)`, R`+77011112233`)}
The line [[for ch in raw:]] means “for each character in raw, let’s call it ch.” Loops get the whole next lesson. For now, this is enough. The plus sticks a character on the end.

Read the condition out loud: “if there are eleven digits **and** the first one is an eight, attach a seven to everything after the first digit.” All three entries from the start of the lesson give exactly the same number.

**Building a message.** You put the letter [[f]] before the quote and write a variable’s name in curly braces. This is an **f-string** (f for format).
${C('message.py', R`name = "Aigul"
total = 125000
print(f"{name}, you owe {total} tenge")
print(f"{name}, you owe {total:,} tenge".replace(",", " "))
print(f"You owe {total:,} tenge".replace(",", " "))`, R`Aigul, you owe 125000 tenge
Aigul  you owe 125 000 tenge
You owe 125 000 tenge`)}
A colon inside the braces starts the format settings. [[:,]] puts commas between thousands, as Americans do. In Kazakhstan people use a space there, so we swap the commas for spaces. Look at the second line: along with the comma in the number, the comma after the name disappeared too. [[replace]] changes **every** match. The third line has no other comma, so it comes out fine.

**You can’t fix a string, but you can make a new one.** The command [[word[0] = "C"]] gives an error. And [[word.lower()]] doesn’t touch word. It hands you a new text. If you don’t save it, it’s gone:
${fig.vs({ tb: 'Nothing changed', bad: { c: 'city = " Almaty "\ncity.strip()' }, to: 'The new text is saved', ok: { c: 'city = " Almaty "\ncity = city.strip()' } })}
**A 25-minute exercise.** You have the string [["24.12.2026 Coffee to go 900"]]. Write a program that prints the date, the name, and the amount separately, and then a phrase like “Coffee to go: 900 tenge (24.12.2026)”. Test it on [["1.12.2026 Taxi 1500"]] and on a name with four words: the code should work without changes. The solution is explained below in “Together,” but try it yourself first.`,
    rule: R`A string is characters numbered from zero. The slice [[s[a:b]]] includes a but not b. Methods don’t change a string, they give you a new one, so save it. Bring text to one format before you compare it. Build messages with f-strings.`,
    ex: [
      { q: 'Someone typed the city as “ALMATY ” with a space, and the program says there’s no such city. Why, and how do you fix it?', s: [`To a program these are different texts:${C('city.py', R`typed = "ALMATY "
print(typed == "Almaty")
print(typed.strip().lower() == "almaty")`, R`False
True`)}`, 'Two equals signs, [[==]], ask “are they equal?” The answer [[False]] means no, and [[True]] means yes.', 'You can chain methods: first we removed the space, then we made the letters small. They run from left to right.', 'We use small letters on the right side too, or it would never match.'], a: 'Compare what’s left after cleaning, not what was typed' },
      { q: 'We want to print a receipt in neat columns. Adding spaces by eye doesn’t work. What does?', s: [`In the format settings, the number is the width, and the arrow says which side to push toward:${C('receipt.py', R`print(f"{'Bread':<10}{180:>6}")
print(f"{'Milk':<10}{540:>6}")
print(f"{'Cheese':<10}{2350:>6}")`, R`Bread        180
Milk         540
Cheese      2350`)}`, '[[:<10]] means “take up 10 places, push left.” [[:>6]] means “6 places, push right.”', 'Inside the f-string we use the other kind of quotes, single ones. That way it’s clear where the whole string ends.', 'The columns line up only in a font where every character has the same width, as in a terminal. In a messaging app they’ll drift.'], a: 'Set the width and side inside the braces, don’t guess with spaces' },
      { q: 'AI pulls the number out of “Order #4512 ready” like this: [[text[7:11]]]. It works. What’s wrong with it?', s: ['The slice took characters 7 through 10, and that’s 4512. Today it’s correct.', 'When order #98 comes in, the slice will catch “98 r”. With #10250, the last digit will fall off. There’ll be no error on the screen.', `It’s better to look for a landmark, not a position:${C('order.py', R`for text in ["Order #4512 ready", "Order #98 ready"]:
    tail = text.split("#")[1]
    print(tail.split()[0])`, R`4512
98`)}`, '[[split("#")]] cuts at the number sign. [[[1]]] takes the second piece, since we count from zero. Then we cut at the spaces and take the first word.'], a: 'Slicing by position is good only when the length never changes. Otherwise cut at a landmark' },
      { q: 'You need to send almost the same message to twenty people. How do you avoid getting a name wrong?', s: [`Put the names in a list and write the phrase once:${C('greet.py', R`names = ["Aigul", "Oleg", "Dana"]
for name in names:
    print(f"Hello, {name}! See you at 6 PM.")`, R`Hello, Aigul! See you at 6 PM.
Hello, Oleg! See you at 6 PM.
Hello, Dana! See you at 6 PM.`)}`, 'You can’t mix up a name, because it fills itself in. A mistake in the text is easy to see, and you fix it in one place.', 'First print it and read it with your own eyes. Sending is a separate step, and it should wait for your “yes.”'], a: 'One template, a list of names, and a look before you send' }
    ],
    tog: [{ q: 'Let’s take the expense entry [["24.12.2026 Coffee to go 900"]] apart into a date, a name, and an amount.', st: [
      { q: 'We write [[parts = text.split()]]. How many pieces do we get?', ph: 1, a: 5, u: '', v: '24.12.2026 Coffee to go 900'.split(' ').length, h: 'We cut at the spaces. Count the words.', s: 'The date, Coffee, to, go, 900. Five pieces.' },
      { q: 'The amount always comes last. How do you get it no matter how long the name is?', opts: ['[[parts[-1]]]', '[[parts[4]]]', '[[parts[5]]]'], h: 'Count from the end.', s: '[[parts[4]]] works only here: “Taxi” would give only three pieces. And there’s no number 5 even here, since we count from zero.' },
      { q: 'The date is [[parts[0]]]. Which slice gives all the words of the name?', opts: ['[[parts[1:-1]]]', '[[parts[0:-1]]]', '[[parts[1:]]]'], h: 'Without the first and without the last.', s: 'Slices work on lists too. The end isn’t included, so the amount gets cut off. [[parts[0:-1]]] would grab the date too, and [[parts[1:]]] would grab the amount.' },
      { q: 'The name is now a list of three words. How do you turn it into one string?', opts: ['[[" ".join(parts[1:-1])]]', '[[parts[1:-1].strip()]]', '[["".join(parts[1:-1])]]'], h: 'The opposite of split.', s: '[[join]] glues things together, and whatever is before the dot is the glue. With empty quotes you’d get “Coffeetogo”.' },
      { q: 'We want to add this amount to others. What else do we need to do?', opts: ['Wrap it in [[int(...)]]', 'Wrap it in [[len(...)]]', 'Put quotes around it'], h: 'What type is a piece of a string?', s: 'A piece of text is still text. [[int]] makes a number out of it. [[len]] would return 3, the number of characters in “900”.' } ], end: `Done, and the length of the name doesn’t matter anymore:${C('parse.py', R`text = "24.12.2026 Coffee to go 900"
parts = text.split()
day = parts[0]
title = " ".join(parts[1:-1])
amount = int(parts[-1])
print(f"{title}: {amount} tenge ({day})")`, R`Coffee to go: 900 tenge (24.12.2026)`)}` }],
    oops: ['Calling a method and not saving the result. The line [[city.strip()]] changes nothing on its own.', 'Forgetting that counting starts at zero and the end of a slice isn’t included. The slice [[s[0:3]]] is three characters, not four.', 'Changing everything at once with replace. Swapping “8” for “7” in a phone number ruins every eight, not just the first one.', 'Storing a phone number or an ID number as a number. The leading zero or plus will vanish. It’s text made of digits.'],
    cmp: 'A string is a beaded necklace you can’t restring. You can only make a new one while looking at the old one. That’s why strip and replace both return new beads, and the old ones lie untouched. Where the comparison breaks down: Python makes new beads so fast that there’s no reason to save on them.',
    life: ['**A forgiving search.** Turn both the query and the title into small letters with no spaces at the edges. A good share of “search can’t find it” complaints will disappear.', '**Bulk messages.** Name, time, and amount go in through an f-string. But first print it and look it over, and send it later.', '**File names.** Put the date first, with the year in front: “2026-12-24 receipt”. Then sorting by name matches the order of the days.', '**Asking AI.** “Convert the phone numbers to the form +7XXXXXXXXXX. Don’t guess the ones that don’t fit, put them in a separate list.”'],
    teach: { say: 'A word is beads on a thread, and every bead has a number. A computer starts counting at zero, so its first bead is number zero. Say “from zero to three” and it gives you three beads: the one at number three isn’t included.', ask: ['In the word CAMEL, which letter is number 0, and which is number −1?', 'Number zero is C, the one we’d call first. Minus one is L, the last one.'], do: 'Write a long word with one letter per card and number the cards from zero. Take turns asking for slices: “give me [1:4]”. Whoever takes an extra letter asks next. A good word is NOTEBOOK: the slice [0:4] gives NOTE, and [4:8] gives BOOK.' },
    tasks: [
      { q: 'What is [["ALMATY"[0]]]?', opts: ['A', 'L', 'Y', 'an error'], v: 'ALMATY'[0] === 'A', h: 'Where does counting start?', s: 'At zero. L is number 1.' },
      { q: 'What does the slice [["MOTORCYCLE"[0:5]]] give?', opts: ['MOTOR', 'MOTORC', 'OTORC', 'MOTO'], v: 'MOTORCYCLE'.slice(0, 5) === 'MOTOR', h: 'The start is included, the end isn’t.', s: 'Characters 0, 1, 2, 3, 4. That’s five of them, exactly 5 minus 0.' },
      { q: 'How many characters are in the string [["8 701 111"]]? Enter a number.', ph: 1, a: 9, u: '', v: 1 + 1 + 3 + 1 + 3, h: 'A space is a character too.', s: 'Seven digits and two spaces, 9 in all.' },
      { q: 'The code: [[name = "oleg"]], then [[name.upper()]], then [[print(name)]]. What does it print?', opts: ['oleg', 'OLEG', 'Oleg', 'nothing'], h: 'Was the result saved?', s: '[[upper]] made a new string, but nobody put it anywhere. You need [[name = name.upper()]].' },
      { q: 'What does [["coffee, tea, juice".split(", ")]] do?', opts: ['A list of three words, no commas', 'One string with no commas inside', 'A list of three words with commas'], h: 'We cut at a comma plus a space.', s: 'Whatever you cut at disappears. The pieces go into a list: coffee, tea, juice.' },
      { q: 'Why can’t you fix a phone number with [[phone.replace("8", "7")]]?', opts: ['It will change every eight in it', 'It can only change letters', 'It will change only the last eight'], h: 'What if the number has two eights?', s: 'replace changes every match. The number 8 701 888 00 00 would turn into someone else’s. Change the first digit with a slice.' },
      { q: '[[price = 2500]]. How do you print “Price: 2500 tenge”?', opts: ['[[print(f"Price: {price} tenge")]]', '[[print("Price: {price} tenge")]]', '[[print(f"Price: price tenge")]]'], h: 'You need both the letter and the braces.', s: 'Without the [[f]], the braces get printed as they are. Without the braces, it prints the word price.' },
      { q: 'You need to pull the item code out of strings like “Item 77-A, color blue”, where codes vary in length. What’s more reliable?', opts: ['Cut at the comma and the space', 'Slice out characters 5 through 9', 'Take the first ten characters'], h: 'The position moves, but the landmark stays.', s: 'Before the comma there’s “Item 77-A”, and after the space comes the code itself. Slicing by position will break on a code of a different length, and it’ll break silently.' },
      { q: 'What is [["10" + "5"]]?', opts: ['The text 105', 'The number 15', 'An error'], v: '10' + '5' === '105', h: 'Quotes on both sides.', s: 'Plus joins texts together. You’d get an error if one of them were a number. To add them, write [[int("10") + int("5")]].' }
    ],
    src: [['Python tutorial: strings, indexes, and slices', 'https://docs.python.org/3/tutorial/introduction.html'], ['Python tutorial: f-strings and output', 'https://docs.python.org/3/tutorial/inputoutput.html']] });

  T({ id: 'p6spiski', st, s: S1, t: 'Lists and loops', need: ['p6stroki', 'p1massiv'], goal: 'Go through a list, pick out what you need, and avoid three traps that silently corrupt data.',
    say: R`
A week’s worth of receipts is sitting in a stack. You take the top one, write down the amount, set it aside, and take the next. Your hand keeps doing the same thing, only the receipt changes. The stack is a **list**, and the motion of your hand is a **loop**.

A **list** is values in order inside square brackets. As with a string, the numbers start at zero.
${C('week.py', R`week = [1200, 0, 4500, 900, 2300, 7800, 1500]
print(week[0], week[-1], len(week))
print("Total:", sum(week))
print("Most expensive day:", max(week))
print("Average:", sum(week) / len(week))`, R`1200 1500 7
Total: 18200
Most expensive day: 7800
Average: 2600.0`)}
[[sum]] adds everything up, [[max]] finds the biggest value, and [[min]] the smallest. You don’t need a loop for that.

**A for loop** is for when you have to do something with each item. We’ll number the days, and [[enumerate]] does exactly that.
${C('days.py', R`week = [1200, 0, 4500, 900, 2300, 7800, 1500]

for day, spent in enumerate(week, start=1):
    if spent > 2000:
        print(f"Day {day}: {spent}")
print("Done")`, R`Day 3: 4500
Day 5: 2300
Day 6: 7800
Done`)}
Read it as: “for each pair of **day number** and **amount** in the week, if the amount is more than 2000, print it.” Everything indented to the right repeats. The line with no indent runs once, at the end.
${fig.scene({ h: 112, cap: 'The loop goes left to right. Shaded: the condition is true', i: [...row(18, 34, 42, ['1200', '0', '4500', '900', '2300', '7800', '1500'], { ix: [1, 2, 3, 4, 5, 6, 7], hot: [2, 4, 5] }), ['v', 26, 18, 306, 18, '', 1], ['t', 165, 100, 'day number', 'middle', 'tk']] })}
**Building a new list.** Start with an empty one and add to its end with [[append]]. Python can also do the same thing in one line:
${C('pick.py', R`week = [1200, 0, 4500, 900, 2300, 7800, 1500]

big = []
for spent in week:
    if spent > 2000:
        big.append(spent)
print(big)

big2 = [spent for spent in week if spent > 2000]
print(big2)`, R`[4500, 2300, 7800]
[4500, 2300, 7800]`)}
The second version is called a **list comprehension**. Read it from the middle: “for each spent in week, if it’s more than 2000, take spent.” AI loves this form, so you need to recognize it.

**Three silent traps.**
${C('traps.py', R`a = [1, 2, 3]
b = a
b.append(4)
print(a)

prices = [900, 300, 600]
result = prices.sort()
print(result, prices)

for n in range(1, 4):
    print(n)`, R`[1, 2, 3, 4]
None [300, 600, 900]
1
2
3`)}
- **One box, two names.** [[b = a]] doesn’t make a copy. It’s a second label on the same list: we added through b, and a changed too. A copy is [[b = a.copy()]].
- **sort gives nothing back.** It sorts in place and returns [[None]], “nothing.” Want a new list and the old one left alone? Then use [[sorted(prices)]].
- **range leaves out the last number.** [[range(1, 4)]] is 1, 2, 3. It’s the same rule as with slices.

**A 25-minute exercise.** Write down your expenses for 10 days: 2100, 0, 3400, 800, 0, 12500, 1900, 2600, 0, 4700. Print the total, the number of days with no spending, the average over the days when you did spend, and the number of the most expensive day. Check yourself: 28000, 3, 4000.0, day 6. Write it with for first, then try to shorten it.`,
    rule: R`A list keeps values in order, numbered from zero. The loop [[for x in items:]] takes them one at a time, and whatever is indented repeats. [[b = a]] isn’t a copy. [[sort]] changes the list and returns None, [[sorted]] returns a new one. Don’t delete from a list while you’re looping over it.`,
    ex: [
      { q: 'You need to remove the zeros from a list. AI loops over the list and deletes them. One zero is left. Why?', s: [`Let’s repeat it:${C('remove.py', R`days = [0, 0, 500, 0, 700]
for d in days:
    if d == 0:
        days.remove(d)
print(days)

days = [0, 0, 500, 0, 700]
print([d for d in days if d != 0])`, R`[500, 0, 700]
[500, 700]`)}`, 'The loop remembers a position: “I’m at number zero.” We deleted item zero, everything shifted left, and the second zero became item zero.', 'But the loop doesn’t know that. It goes on to number 1. The second zero is now number 0, and nobody ever looked at it.', 'So why did the zero in the middle survive, and not that one? The loop did reach the last zero, but [[remove]] searches from the start and takes out the first match. The skipped one disappeared, and the last one stayed.', 'The second way deletes nothing. It builds a new list from the good items, so there’s nothing to skip over.', 'The [[!=]] sign means “not equal.”'], a: 'Don’t delete as you go. Build a new list' },
      { q: 'How many days in a row did you go without unnecessary spending? We need the longest streak.', s: ['We keep two boxes: the current streak and the best one.', `A day with no spending makes the current streak longer, and a day with spending resets it:${C('streak.py', R`week = [0, 0, 1500, 0, 0, 0, 900]

now = 0
best = 0
for spent in week:
    if spent == 0:
        now = now + 1
        best = max(best, now)
    else:
        now = 0
print(best)`, R`3`)}`, 'Go through it step by step: now goes 1, 2, 0, 1, 2, 3, 0. And best remembers the highest value: 3.', 'If you put [[best = max(best, now)]] only in the [[else]], a streak at the very end of the list gets lost. Test it on a list that ends in zeros.'], a: 'Two boxes: “now” and “best.” Winning streaks and habit days are counted the same way' },
      { q: 'You have two lists: names and grades. How do you print them in pairs?', s: [`For pairs there’s [[zip]], like the zipper on a jacket: tooth to tooth.${C('pairs.py', R`names = ["Ira", "Oleg", "Dana"]
marks = [5, 4]
for name, mark in zip(names, marks):
    print(name, mark)`, R`Ira 5
Oleg 4`)}`, 'Dana is gone. The zipper ends where the shorter list ends, and it does so silently.', 'If you want Python to shout, write [[zip(names, marks, strict=True)]]. Then different lengths give an error.', 'Better still, don’t keep a name and a grade in separate lists. That’s what the next lesson is about.'], a: 'zip makes pairs but silently cuts off the rest. Different lengths are a warning sign' },
      { q: 'A program works out the average expense and crashes on a new user. Why?', s: ['A new user has no expenses, so the list is empty.', 'The sum of nothing is 0, and the length is 0. Zero divided by zero gives a [[ZeroDivisionError]].', `So we ask about emptiness first:${C('empty.py', R`week = []
if week:
    print(sum(week) / len(week))
else:
    print("No expenses yet")`, R`No expenses yet`)}`, 'Writing [[if week:]] means “if the list isn’t empty.” [[max]] and [[min]] crash on an empty list too.'], a: 'An empty list is a normal day for a new user, not a rare case' }
    ],
    tog: [{ q: 'Steps for the week: 6100, 9800, 10400, 3000, 12000, 7700, 10000. The goal is 10,000 a day. Let’s count the days when the goal was met.', st: [
      { q: 'How should the counter start?', opts: ['[[count = 0]] before the loop', '[[count = 0]] inside the loop', '[[count = 1]] before the loop'], h: 'How many days have we counted before we begin?', s: 'Zero, and outside. If you reset it inside, the counter forgets everything on each pass.' },
      { q: 'Which condition is right if exactly 10,000 counts as success too?', opts: ['[[steps >= 10000]]', '[[steps > 10000]]', '[[steps == 10000]]'], h: 'The last day has exactly 10,000.', s: '[[>=]] means “greater than or equal to.” With [[>]] the last day would be lost, and nobody would notice.' },
      { q: 'How many days will the program count?', ph: 1, a: 3, u: '', v: [6100, 9800, 10400, 3000, 12000, 7700, 10000].filter(x => x >= 10000).length, h: 'Run your eyes along the list.', s: '10400, 12000, and 10000. Three days.' },
      { q: 'What does [[print(count)]] print if you indent it, so it’s inside the loop?', opts: ['Seven lines, one for each day', 'One line with the final count', 'Nothing, the loop will skip it'], h: 'Whatever is indented repeats.', s: 'The counter would be printed after every day. That’s useful for debugging, but not for a report.' } ], end: 'A counter before the loop, a condition with the right boundary, and a print after it. You’ll find this trio in almost every program.' }],
    oops: ['Deleting from a list while the loop is going over it. Some items will get skipped.', 'Writing [[prices = prices.sort()]]. The list gets sorted, but the name now holds None, and the data is lost.', 'Thinking [[b = a]] is a copy. Change one, and “both” change.', 'Forgetting the indent. A line with no indent runs once after the loop, not on every pass.'],
    cmp: 'A list is a train with numbered cars, and a loop is the conductor who walks from the first to the last and does the same thing in each. Uncouple a car while they’re walking, and they’ll miss one. Where the comparison breaks down: a train car is always a train car, but a list can hold a number, a text, or even another list.',
    life: ['**Files in bulk.** Two hundred photos are a list of names. One loop will rename them all, but first have it print what it’s about to do.', '**Habits and streaks.** Days in a row without sweets, with exercise, without spending. It’s the same pair of boxes, “now” and “best.”', '**Checking someone else’s code.** In AI-written code, look for remove and del inside a for loop. Data often gets lost there silently.', '**Asking AI.** “Show me what the code prints for an empty list, for a single item, and when all the items are the same.”'],
    teach: { say: 'A loop is when you say it once and it gets done many times. “For each plate on the table: wash it.” There’s one command, but any number of plates, even zero.', ask: ['What does the command “wash each plate” do if there are no plates?', 'Nothing, and that’s right. The loop makes zero passes and moves on.'], do: 'Lay out ten cards with numbers in a row. One person runs a finger along them and keeps two coins as counters: “in a row now” and “record.” An even number adds one, an odd number resets “now” to zero. Find the longest streak. Then compare it with what streak.py says, after changing its condition to [[spent % 2 == 0]]: the remainder of dividing by 2 is zero.' },
    tasks: [
      { q: '[[nums = [10, 20, 30]]]. What is [[nums[1]]]?', ph: 1, a: 20, u: '', v: [10, 20, 30][1], h: 'Counting starts at zero.', s: 'Number 0 is 10, and number 1 is 20.' },
      { q: 'What does the loop [[for n in range(2, 5): print(n)]] print?', opts: ['2, 3, 4', '2, 3, 4, 5', '3, 4, 5', '2, 5'], h: 'The end isn’t included.', s: 'range starts at the first number and stops just before the second.' },
      { q: 'You did [[b = a]], then [[b.append(9)]]. What about a?', opts: ['Now it has a 9 in it too', 'It stayed the way it was', 'It became an empty list'], h: 'How many lists are there really?', s: 'There’s one list with two names. To have two lists you need a copy: [[a.copy()]].' },
      { q: 'What ends up in x after [[x = [3, 1, 2].sort()]]?', opts: ['None', '[1, 2, 3]', '[3, 1, 2]'], h: 'sort works in place.', s: 'The sorting happened, but the method returns “nothing.” [[sorted([3, 1, 2])]] gives you a new list.' },
      { q: 'What is [[sum([x for x in [5, 12, 7, 20] if x > 10])]]?', ph: 1, a: 32, u: '', v: [5, 12, 7, 20].reduce((s, x) => x > 10 ? s + x : s, 0), h: 'Which ones are greater than ten?', s: '12 and 20 are left. Together they make 32.' },
      { q: 'A counter inside a loop is set to zero every time. What do you get at the end?', opts: ['Only the result of the last pass', 'The right total over all the passes', 'An error on the second pass'], h: 'What does a box remember if you keep emptying it?', s: 'Each pass wipes out what was counted before. There won’t be an error, there’ll be a wrong number.' },
      { q: 'What’s a safe way to remove unwanted items from a list?', opts: ['Build a new list of what you need', 'Delete one by one while looping over it', 'Replace the unwanted items with spaces'], h: 'Why did one zero survive?', s: 'When you delete on the go, the neighbors shift and the loop skips one. A new list doesn’t have this problem.' },
      { q: '[[zip]] joined 30 names and 28 grades. What do you get?', opts: ['28 pairs, two silently disappeared', '30 pairs, two with an empty grade', 'An error about different lengths'], l: 2, h: 'A zipper ends at its shorter side.', s: 'On its own, zip says nothing. To make it shout, write [[strict=True]].' },
      { q: 'You run [[if week:]] and week is an empty list. What happens?', opts: ['The block under if is skipped', 'The block under if runs once', 'Python stops with an error'], h: 'To Python, empty means “no.”', s: 'An empty list, an empty string, and zero all count as false. That makes it easy to ask “is there anything here?”' }
    ],
    src: [['Python tutorial: lists and their methods', 'https://docs.python.org/3/tutorial/datastructures.html'], ['Python tutorial: for, range, and functions', 'https://docs.python.org/3/tutorial/controlflow.html']] });

  T({ id: 'p6slovar', st, s: S2, t: 'Dictionaries and counting', need: ['p6spiski', 'p1hash'], goal: 'Store data under names, total up categories in one pass, and don’t crash when a key is missing.',
    say: R`
You’re going through a month’s receipts and want to know how much went to food and how much to taxis. You take some envelopes and label them: “Food,” “Taxi,” “Home.” Pick up a receipt, find its envelope, add the amount. A pharmacy receipt turns up, so you start a new envelope. Ten minutes later your report is ready. That’s exactly how a dictionary works.

A **dictionary** (dict) stores pairs: a **key** and a **value**. The key is the label on the envelope, and the value is what’s inside. You write it in curly braces, with a colon between the key and the value.
${C('prices.py', R`prices = {"bread": 180, "milk": 540}

prices["cheese"] = 2350
prices["bread"] = 200

print(prices["milk"])
print(prices)
print("tea" in prices, len(prices))`, R`540
{'bread': 200, 'milk': 540, 'cheese': 2350}
False 3`)}
The same line of code both adds and changes. There was no “cheese” key, so a new pair appeared. There was a “bread” key, so the old price is gone. A dictionary never has two identical keys. The word [[in]] asks: “is there a key like this?”

**The main trick: totals by category.**
${C('totals.py', R`expenses = [
    ("Food", 4200),
    ("Taxi", 1500),
    ("Food", 3100),
    ("Home", 9800),
    ("Taxi", 2200),
]

totals = {}
for category, amount in expenses:
    old = totals.get(category, 0)
    totals[category] = old + amount

print(totals)`, R`{'Food': 7300, 'Taxi': 3700, 'Home': 9800}`)}
A pair in parentheses is called a **tuple**. It’s like a list, except you can’t change it. The loop splits each pair into two names right away.

The heart of the program is [[totals.get(category, 0)]]. Read it as: “give me what’s in the envelope, and if there’s no envelope, count it as zero.” Without that zero, the very first receipt would crash the program.
${fig.scene({ h: 176, cap: 'In came the receipt “Food 3100”. We added it to one envelope only', i: [['b', 14, 58, 92, 34, 'Food 3100', 'be'], ['v', 108, 66, 176, 38, '', 2], ['b', 180, 20, 60, 32, 'Food', 'bf'], ['b', 240, 20, 76, 32, '7300', 'bf'], ['b', 180, 66, 60, 32, 'Taxi', 'be'], ['b', 240, 66, 76, 32, '1500', 'be'], ['b', 180, 112, 60, 32, 'Home', 'be'], ['b', 240, 112, 76, 32, 'not yet', 'be'], ['t', 210, 164, 'key', 'middle', 'tk'], ['t', 278, 164, 'value', 'middle', 'tk']] })}
**Reading a dictionary.** The method [[items]] gives you the pairs. Let’s sort by amount, with the most expensive on top:
${C('report.py', R`totals = {"Food": 7300, "Taxi": 3700, "Home": 9800}

def by_amount(pair):
    return pair[1]

pairs = sorted(totals.items(), key=by_amount, reverse=True)
for category, amount in pairs:
    print(f"{category:<7}{amount:>6}")`, R`Home     9800
Food     7300
Taxi     3700`)}
[[key]] answers the question “compare by what?” We gave it a small function: take the second thing in the pair, which is the amount. [[reverse=True]] means “from largest to smallest.” AI usually writes the same thing in one line: [[key=lambda pair: pair[1]]]. A lambda is a function without a name.

**When there’s no such key.** [[prices["coffee"]]] stops the program with [[KeyError: 'coffee']]. That’s fair: you asked for something that isn’t there. It’s up to you what to use:
${fig.table({ h: ['Code', 'When the key is missing'], r: [['d["coffee"]', 'a KeyError. Good if you can’t go on without the key'], ['d.get("coffee")', 'returns None, “nothing”'], ['d.get("coffee", 0)', 'returns whatever you named: zero'], ['"coffee" in d', 'answers False']] })}
**One thing, many fields.** A dictionary is also a handy record card: [[{"date": "24.12", "what": "Taxi", "amount": 1500}]]. A list of such cards is already a table. Data from websites comes in the same form.

**A 25-minute exercise.** Take any song or paragraph of 50–100 words and paste it into a string. Count how many times each word appears, and print the five most common ones. Hint: [[lower]], [[split]], a dictionary, sorting. Check yourself: all the counts together should equal the number of words from [[split]]. Then replace the loop with a ready-made tool: [[from collections import Counter]], followed by [[Counter(words).most_common(5)]]. The two top fives should match.`,
    rule: R`A dictionary is “key: value” pairs, and each key appears only once. To total by group: [[d[k] = d.get(k, 0) + x]]. If the key is missing, [[d[k]]] crashes and [[d.get(k, 0)]] returns zero. A list of dictionaries is a table. Bring keys to one format.`,
    ex: [
      { q: 'A report has three lines: “Taxi”, “taxi”, and “Taxi ”. The total is split three ways. What do you do?', s: ['To a dictionary these are three different keys. It compares them letter by letter.', `We clean the key before we store it:${C('clean.py', R`rows = [("Taxi", 1500), ("taxi", 900), ("Taxi ", 700)]

totals = {}
for name, amount in rows:
    key = name.strip().lower()
    totals[key] = totals.get(key, 0) + amount
print(totals)`, R`{'taxi': 3100}`)}`, 'The cleaning happens in one place, right before the key. If you do it only in the report, the totals will already be split.', '“Yandex Taxi” and “taxi” won’t merge this way. For that you need a second dictionary that says which word goes in which category.'], a: 'First a clean key, then the counting' },
      { q: 'Instead of adding up amounts, you need to collect the purchases themselves by category. How?', s: [`A value can be a list. No envelope yet? Put in an empty one:${C('group.py', R`rows = [("Food", "bread"), ("Home", "lamp"), ("Food", "tea")]

groups = {}
for category, item in rows:
    if category not in groups:
        groups[category] = []
    groups[category].append(item)
print(groups)`, R`{'Food': ['bread', 'tea'], 'Home': ['lamp']}`)}`, '[[not in]] means “not among the keys.” Once there’s an empty list, the next step is the same for everyone: add to the end.', 'AI may write [[defaultdict(list)]] from the collections module. That’s a dictionary that creates an empty list for a new key by itself.'], a: 'An envelope with a total and an envelope of receipts work the same way, only the value differs' },
      { q: 'A program worked for a month, and today it crashed: [[KeyError: \'discount\']]. Nobody touched the code. How come?', s: ['The code didn’t change, the data did.', 'Someone added a product without the “discount” field. Until now every product had one.', 'Decide what that means. Is a discount optional? Then use [[item.get("discount", 0)]].', 'But what if the **price** is missing? You can’t put zero there: the product would go out for free. An error or a “check by hand” list is better.', 'That’s why the request “get rid of the KeyError, use get everywhere” is dangerous. Each field needs its own decision.'], a: 'get with a zero is good where zero is the truth, not a patch' },
      { q: 'You have a list of purchases stored as dictionaries. How do you find the most expensive one as a whole, not just its amount?', s: [`Tell [[max]] what to compare by:${C('biggest.py', R`rows = [
    {"what": "bread", "amount": 200},
    {"what": "lamp", "amount": 6900},
    {"what": "cheese", "amount": 2350},
]

top = max(rows, key=lambda row: row["amount"])
print(top)
print(top["what"])`, R`{'what': 'lamp', 'amount': 6900}
lamp`)}`, 'Read the lambda like this: “from row, take the amount.” max compares the amounts but returns the whole card.', 'If two items tie for most expensive, you’ll get the first one. Keep ties in mind.'], a: 'The same sorted, max, and min can work with cards if you give them a key' }
    ],
    tog: [{ q: 'We’re tracking stock in a warehouse: [[stock = {"bolt": 40, "nut": 5}]]. Things get taken out and brought in.', st: [
      { q: '30 washers arrived, and there were none before. Which line works for both new and old products?', opts: ['[[stock[x] = stock.get(x, 0) + n]]', '[[stock[x] = stock[x] + n]]', '[[stock.get(x, 0) = n]]'], h: 'What happens when you read a key that isn’t there?', s: 'Reading [[stock[x]]] crashes with a KeyError on the washers. And you can’t assign to the result of get: that’s a SyntaxError.' },
      { q: 'Someone asks for 8 nuts, and there are 5. What should the program do?', opts: ['Refuse and say how many there are', 'Record the stock as minus 3', 'Silently hand out what it found'], h: 'Can minus three nuts lie on a shelf?', s: 'Negative stock is a lie in your data. And silently handing out five instead of eight will come to light at the customer’s end.' },
      { q: 'You need a list of everything with fewer than ten left. What do you loop over?', opts: ['[[stock.items()]]', '[[stock.values()]]', '[[len(stock)]]'], h: 'You need both the name and the number.', s: 'items gives pairs. values gives only numbers, so you won’t know what’s running low.' },
      { q: 'The bolts are down to 0. Delete the key or leave a zero?', opts: ['Leave it: we sell it, stock is zero', 'Delete it: why store emptiness', 'No difference, it’s all the same'], h: 'How is “sold out” different from “we don’t sell that”?', s: 'Zero means “we know this product, and it’s run out.” No key means “never heard of it.” When you order from a supplier, that’s a big difference.' } ], end: 'The key is the name of a thing, and the value is its state. Half the programs for stores are built on a dictionary like this.' }],
    oops: ['Asking for a key without thinking that it may not be there. Decide in advance: an error, a zero, or a question to a person.', 'Searching through the values one by one when that thing could have been the key. A dictionary is fast only by key.', 'Using a list as a key. Python answers with a TypeError: a key has to be unchangeable. Text, a number, or a tuple will do.', 'Putting zero in place of a missing price. The error is gone, and so is the money.'],
    cmp: 'A dictionary is a row of labeled envelopes: the name on the outside, the contents inside. You find the right one by its label at once. Where the comparison breaks down: you can have two envelopes labeled “Food,” but not two identical keys. The new one replaces the contents of the old one.',
    life: ['**Who owes what.** For a trip with friends, the key is a name and the value is a balance. They paid, you add. Someone spent money on them, you subtract. All the balances should add up to zero, and that’s your check.', '**A translator.** A dictionary of the form “code: the word in Kazakh, Russian, and English.” That’s how languages work in apps.', '**Finding duplicates.** Count phone numbers with a dictionary and print the ones with a count above one.', '**Reading replies from AI and websites.** Curly braces, keys in quotes, colons: it’s almost always a dictionary inside a dictionary. Walk through it key by key.'],
    teach: { say: 'A dictionary is a row of lockers with names on them. To find Timur’s sneakers, you don’t have to open every locker. You find the name and open one door.', ask: ['Can you put two “Timur” signs on different lockers?', 'Not in a dictionary. The computer won’t know which one to open. You’ll have to be more precise: “Timur A.” and “Timur B.”'], do: 'Take some cups labeled with colors and a handful of colored blocks or buttons. The rule: pick up a thing, find its cup, drop it in. No such cup? Label a new one. At the end, count what’s in each. That’s totals.py, only by hand. Then ask: why is it better to agree on writing “Blue” and “blue” the same way?' },
    tasks: [
      { q: '[[d = {"a": 1, "b": 2}]], then [[d["a"] = 5]]. How many pairs are in the dictionary?', ph: 1, a: 2, u: '', v: Object.keys({ a: 5, b: 2 }).length, h: 'The key “a” was already there.', s: 'The new value replaced the old one, and it’s still a single pair. There are two pairs in all: “a” and “b”.' },
      { q: 'What does [[d.get("c", 0)]] return if there’s no key “c”?', opts: ['0', 'None', 'an error', 'empty text'], h: 'The second value is the backup answer.', s: 'Without the second value you’d get None. [[d["c"]]] is what gives an error.' },
      { q: 'Receipts: Food 4200, Taxi 1500, Food 3100. What’s in [[totals["Food"]]] after counting?', ph: 1, a: 7300, u: 'tenge', v: [['Food', 4200], ['Taxi', 1500], ['Food', 3100]].reduce((s, [k, x]) => k === 'Food' ? s + x : s, 0), h: 'Add up only the food.', s: '4200 and 3100 make 7300 together.' },
      { q: 'Why does the counting use [[get(category, 0)]] and not [[totals[category]]]?', opts: ['The first time, the key isn’t there', 'The program runs faster that way', 'Otherwise the total becomes text'], h: 'What’s in the dictionary before the first receipt?', s: 'The dictionary starts out empty, so the very first read would give a KeyError. Zero is an honest starting point for a total.' },
      { q: 'What does [[for x in {"a": 1, "b": 2}: print(x)]] print?', opts: ['The keys: a, b', 'The values: 1, 2', 'The pairs: a 1, b 2'], h: 'It loops over the dictionary itself, without items.', s: 'Unless you say otherwise, a loop goes over the keys. For values there’s values, and for pairs there’s items.' },
      { q: 'Which of these won’t Python accept as a key?', opts: ['The list [[["Almaty", 2026]]]', 'The tuple [[("Almaty", 2026)]]', 'The string [["Almaty 2026"]]', 'The number [[2026]]'], h: 'Which of these can be changed after it’s created?', s: 'A list can change, and then the label on the envelope would change by itself. A tuple, a string, and a number are all unchangeable.' },
      { q: 'A product’s price has gone missing. AI suggests [[item.get("price", 0)]]. What do you say?', opts: ['No: the product would go out free', 'Yes: the program won’t crash', 'Yes: someone will fix the zero later'], h: 'Is it true that the price is zero?', s: 'Here zero isn’t the truth, it’s a patch. It’s better to stop, or to put the product on a list to check.' },
      { q: 'You need to find duplicates in a list of a thousand phone numbers. What makes more sense?', opts: ['Count each one in a dictionary', 'Compare each one with every other', 'Sort them and read through by eye'], h: 'One pass or a huge pile of comparisons?', s: 'With a dictionary it’s a thousand steps, and then you print the ones with a count above one. Comparing each with every other takes about half a million comparisons.' },
      { q: 'Five friends went to the mountains. Each has a balance: what they paid minus what was spent on them. All the balances add up to 1200. What does that tell you?', opts: ['There’s a mistake somewhere', 'The group is ahead by 1200', 'Each of them owes 240'], l: 2, h: 'Where could money go inside the group?', s: 'Everything someone paid was spent on someone. The sum has to be zero. A check like this is called a control total.' }
    ],
    src: [['Python tutorial: dictionaries and tuples', 'https://docs.python.org/3/tutorial/datastructures.html'], ['Python: Counter and defaultdict', 'https://docs.python.org/3/library/collections.html']] });

  T({ id: 'p6func', st, s: S2, t: 'Functions', need: ['p6slovar', 'p4chisto'], goal: 'Put a repeated calculation in one place, tell return from print, and test a function before it handles real money.',
    say: R`
A store delivers for free on orders of 10,000 tenge or more, otherwise it’s 1,000. That rule is written in the cart, in the email to the customer, and in the report. Then the rule changes: now the minimum is 15,000. Someone fixes the cart and forgets the email. The customer sees two different totals and calls. The problem isn’t AI and it isn’t carelessness. It’s that the rule lives in three places.

A **function** is a piece of a program with a name. You write it once and call it by name as often as you like.
${C('delivery.py', R`def delivery(total):
    """Delivery price for an order total."""
    if total >= 10000:
        return 0
    return 1000

print(delivery(4000))
print(delivery(10000))
print(4000 + delivery(4000))`, R`1000
0
5000`)}
**Word by word.**
- [[def]] (short for define) starts the description. Then come the name and the parentheses.
- [[total]] is a **parameter**: an empty box that gets filled when you call the function. Write [[delivery(4000)]], and inside, total is 4000.
- [[return]] hands back the answer **and exits right away**. That’s why there’s no need for else after the first if.
- The text in triple quotes is a description for people (a docstring). Your editor shows it in its hints.
${fig.scene({ h: 132, cap: 'A number went in, a number came out. What’s inside is hidden', i: [['b', 110, 38, 110, 56, 'delivery', 'bf'], ['v', 20, 66, 106, 66, '', 1], ['t', 56, 54, '4000'], ['v', 222, 66, 312, 66, '', 3], ['t', 270, 54, '1000'], ['t', 56, 92, 'parameter', 'middle', 'tk'], ['t', 268, 92, 'return', 'middle', 'tk']] })}
**return and print are different things.** print shows something to a person. return hands it to the program so the math can go on. A function that only prints is useless for calculations:
${C('noreturn.py', R`def bad_delivery(total):
    print(1000)

x = bad_delivery(4000)
print("x holds:", x)`, R`1000
x holds: None`)}
A number flashed on the screen, but x is empty. [[None]] means “nothing.” Add it to 4000 and you’ll get a TypeError.

**Default values.** You can give a parameter its usual value. And when you call the function, you can write the names so it’s clear what’s what:
${C('defaults.py', R`def price(base, discount=0, delivery=1000):
    return round(base * (100 - discount) / 100) + delivery

print(price(8000))
print(price(8000, discount=10))
print(price(8000, delivery=0))`, R`9000
8200
8000`)}
Compare that with [[price(8000, 10, 0)]]. It works the same way, but you have to remember what the 10 and the 0 stand for.

**What’s inside stays inside.** Boxes created in a function can’t be seen from outside, and they disappear when it exits. That’s good: you don’t have to worry about using a name that’s already taken. Pass everything it needs through the parentheses, and hand back everything that’s ready through return.

**A test in three lines.** The word [[assert]] means “I claim this is true.” If it is, the program quietly goes on. If it isn’t, the program stops.
${C('check.py', R`def delivery(total):
    if total >= 10000:
        return 0
    return 1000

assert delivery(9999) == 1000
assert delivery(10000) == 0
assert delivery(0) == 1000
print("All checks passed")`, R`All checks passed`)}
The most useful place to test is the **boundary**: 9,999 and 10,000. That’s where “greater than” gets mixed up with “greater than or equal to.”

**A 25-minute exercise.** Write a function [[fuel_cost(distance, usage, price, people=1)]] that says how much each person pays. Write three asserts first, then the body. Check yourself: [[fuel_cost(250, 10, 300)]] is 7500, and with [[people=3]] it’s 2500. Think it over and decide what to return if people is zero.`,
    rule: R`One rule lives in one function. Data goes in through parameters, and the answer comes out through return. print shows, return hands back. Test the boundaries with assert. Don’t use a list or a dictionary as a default value.`,
    ex: [
      { q: 'AI wrote a function with an empty list as a default. The second customer sees someone else’s item. Why?', s: [`Let’s look:${C('shared.py', R`def add(item, cart=[]):
    cart.append(item)
    return cart

print(add("tea"))
print(add("honey"))`, R`['tea']
['tea', 'honey']`)}`, 'The second call should have started with an empty cart, but it started with tea in it.', 'The empty list in the parentheses is created **once**, when Python reads the def. Every call without a cart puts things into that same list.', `The right way is to use None and create the list inside:${C('fixed.py', R`def add(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart

print(add("tea"))
print(add("honey"))`, R`['tea']
['honey']`)}`, 'Numbers and text are safe as defaults, because they can’t be changed. Lists and dictionaries are the dangerous ones.'], a: 'If you see [[=[]]] or [[={}]] in a def, ask for a fix' },
      { q: 'A function works out the average grade. What should it do with an empty list?', s: ['There are three options: zero, None, or an error.', 'Zero is a lie: someone with no grades isn’t failing.', `None means “there’s no answer,” and that’s honest:${C('avg.py', R`def average(marks):
    if not marks:
        return None
    return sum(marks) / len(marks)

print(average([5, 4, 3]))
print(average([]))`, R`4.0
None`)}`, 'Put the special case at the very top and exit right away. After that, the code is written for the normal case. This is called a guard clause.', 'Whoever calls the function has to remember about None. Put it in the function’s description.'], a: 'Agree on what empty input means before you write code, and put it in the description' },
      { q: 'A function changes a shared counter outside it, and Python complains: [[UnboundLocalError]]. What’s wrong?', s: ['Outside there’s [[count = 0]], and inside there’s [[count = count + 1]].', 'Since the inside has “put into count,” Python decided this is the function’s own box. Then it tries to read it right away, and it’s still empty.', 'AI may suggest the word global. It works, but now any part of the program can change the shared counter, and good luck finding out which one did.', 'It’s cleaner to pass it in and return it: [[def plus_one(count): return count + 1]], and outside, [[count = plus_one(count)]].'], a: 'In through the parentheses, out through return. No secret passages' },
      { q: 'AI gave you a 200-line program in one piece. How do you split it up?', s: ['Read it and label the parts in words. You’ll usually get: get the data, do the math, show the result.', 'Each label is a future function: [[read_rows]], [[count_totals]], [[print_report]].', 'The “do the math” function shouldn’t read files or print. Then you can test it with assert in a second.', 'Check the name: if it wants an “and,” as in “count and send,” there should be two functions.', 'Ask AI: “split this into reading, calculating, and output, don’t change the behavior, the checks before and after must match.”'], a: 'Get, calculate, show. Let money be handled by the part that’s easy to test' }
    ],
    tog: [{ q: 'Parking: the first 15 minutes are free, and after that it’s 200 tenge for every started hour since you drove in. We’re writing [[parking(minutes)]].', st: [
      { q: 'Which line goes at the very top as a guard?', opts: ['[[if minutes <= 15: return 0]]', '[[if minutes < 15: return 0]]', '[[if minutes <= 15: print(0)]]'], h: 'Exactly 15 minutes is still free.', s: 'With “less than,” exactly fifteen minutes would cost money. And print would show a zero, but the function would carry on without returning it.' },
      { q: '“Every started hour” means rounding up. What do we calculate?', opts: ['[[math.ceil(minutes / 60) * 200]]', '[[round(minutes / 60) * 200]]', '[[minutes / 60 * 200]]'], h: 'Remember the packs of laminate.', s: 'After 61 minutes you’ve started the second hour. round would give 1 hour and lose money, and with no rounding you’d get 203 tenge and some change.' },
      { q: 'What does the function return for 130 minutes?', ph: 1, a: 600, u: 'tenge', v: (() => { let h = 0, m = 130; while (m > 0) { m -= 60; h++; } return h * 200; })(), h: 'Two hours is 120 minutes.', s: 'The third hour has started. Three times 200 is 600.' },
      { q: 'Which tests matter most?', opts: ['15, 16, 60, and 61 minutes', '30, 90, 150, and 210 minutes', '100, 200, 300, and 400 minutes'], h: 'Where does the answer change?', s: 'At the boundaries: 0, 200, 200, and 400 tenge. Numbers from the middle pass even when the code is wrong.' } ], end: `The whole thing:${C('parking.py', R`import math

def parking(minutes):
    if minutes <= 15:
        return 0
    return math.ceil(minutes / 60) * 200

for m in (15, 16, 60, 61, 130):
    print(m, parking(m))`, R`15 0
16 200
60 200
61 400
130 600`)}The rule is in one place. If the price changes, you change one line.` }],
    oops: ['Printing instead of returning. The number is on the screen, but there’s nothing to calculate with.', 'Writing a function and never calling it. [[def]] only describes it. It runs when you call it with parentheses.', 'Using an empty list or dictionary as a default value. There’s one for all the calls.', 'Testing only the middle. The error is almost always sitting at the “greater than or equal to” boundary.'],
    cmp: 'A function is like a coffee machine: drop in a coin, press the button, get a cup. You don’t need to know how it heats the water. A function with print in place of return is a machine that showed coffee on its display but never poured it. Where the comparison breaks down: a machine may pour a stronger cup today, but a good function gives the same answer to the same input.',
    life: ['**Business rules.** Discount, delivery, commission, late fee. Each rule lives in one function with a clear name.', '**Talking to AI.** “Find every place where the discount is calculated and bring it all into one function. Show me tests at the boundaries.”', '**Your own toolkit.** A function that cleans phone numbers will come in handy in five projects. Put it in a file called [[tools.py]] and bring it in with import.', '**Reading someone else’s code.** Start with the function names, like a table of contents. Go inside only where something looks suspicious.'],
    teach: { say: 'A function is a recipe with a name. We wrote down “omelet” once, and now we say one word instead of ten. The number in parentheses is “for how many people.”', ask: ['What’s the difference between “tell me what it costs” and “put the price in my hand on a slip of paper”?', 'You say it, and the words are gone: that’s print. A slip of paper can be passed on and added to another one: that’s return.'], do: 'Make up three “house functions”: tea(spoons_of_sugar), bed(whose), bag(day_of_week). One person says a name and a value in parentheses. The other does it and **returns** the result into their hands. Then call a function that isn’t on the list, and talk about what the computer should answer. The right answer is NameError.' },
    tasks: [
      { q: 'What does [[return]] do?', opts: ['Hands back the answer and exits', 'Prints the answer and carries on', 'Runs the function one more time'], h: 'Think of returning a thing to its owner.', s: 'Lines after a return that fired don’t run. Only print prints.' },
      { q: 'A function: [[def f(x): return x * 2 + 1]]. What is [[f(5)]]?', ph: 1, a: 11, u: '', v: 5 + 5 + 1, h: 'Put 5 in place of x.', s: '5 * 2 is 10, plus 1 makes 11.' },
      { q: 'A file has only a def and no call. What will you see when you run it?', opts: ['Nothing', 'The function’s answer', 'An error in def'], h: 'The recipe is written down. Did anyone cook?', s: 'def only remembers the recipe. To see the answer you need a call with parentheses, and a print.' },
      { q: '[[def g(a): print(a)]], then [[y = g(7)]]. What’s in y?', opts: ['None', '7', '"7"', 'an error'], h: 'Does the function have a return?', s: 'The seven got printed, and that’s all. A function without return hands back None.' },
      { q: 'The rule: a discount for 5 items or more. Which tests are a must?', opts: ['For 4 and for 5 items', 'For 1 and for 100 items', 'For 10 and for 20 items'], h: 'Where does the rule switch?', s: 'At the boundary of 4 and 5 you can see the difference between “more than 5” and “5 or more.” Numbers far away won’t show it.' },
      { q: 'What is [[price(5000, discount=20)]] if [[def price(base, discount=0, delivery=1000)]] returns the discounted price plus delivery?', ph: 1, a: 5000, u: 'tenge', v: 5000 - 5000 / 5 + 1000, h: 'Delivery wasn’t mentioned, so it takes the usual value.', s: 'A 20% discount on 5000 is 1000, so 4000 is left. Plus 1000 for delivery makes 5000.' },
      { q: 'Why is [[def add(item, cart=[])]] dangerous?', opts: ['There’s one list for all the calls', 'You can’t pass a list to a function', 'An empty list will cause an error'], h: 'When is this list created?', s: 'The list is created once, when the def is read. From then on it piles up everything from every call. There’s no error, so it takes a while to notice.' },
      { q: 'Which function is the easiest to test?', opts: ['Takes numbers, returns a number', 'Reads a file and sends an email', 'Changes shared variables'], h: 'What do you have to prepare for the test?', s: 'If numbers go in and a number comes out, one line with assert is enough. A file and an email need preparation, and shared variables need all the rest of the code.' },
      { q: 'One commission rule is written in four places. The commission has changed. What’s the main risk?', opts: ['Three places out of four get fixed', 'The program will start running slower', 'Python won’t let you change it twice'], h: 'Remember the delivery story.', s: 'The forgotten place will go on calculating the old way, with no error. A single function removes the risk itself.' }
    ],
    src: [['Python tutorial: functions and default values', 'https://docs.python.org/3/tutorial/controlflow.html']] });

  T({ id: 'p6fail', st, s: S3, t: 'Files and CSV tables', need: ['p6func', 'p1bity'], goal: 'Read a table from a file, do the math, and save the result without overwriting anything, so Excel opens it with no garbled text.',
    say: R`
The program finished, and everything it remembered is gone. Variables live only while it runs, like chalk on a blackboard. If you want something to last until tomorrow, write it to a file.

**CSV** (comma-separated values) is the simplest table in the world: plain text, where each line is a row and a comma marks the edge of a column. Excel, Google Sheets, and a great many services can export it. Here’s our file. Put it next to your program (in Colab, you upload files with the folder icon on the left):
${C('expenses.csv', R`date,title,amount
2026-12-01,Groceries,8400
2026-12-02,Taxi,1500
2026-12-05,Groceries,6200
2026-12-09,Pharmacy,3900`)}
Now we read it:
${C('read.py', R`import csv

with open("expenses.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))

print(len(rows))
print(rows[0])

total = 0
for row in rows:
    total = total + int(row["amount"])
print("Total:", total)`, R`4
{'date': '2026-12-01', 'title': 'Groceries', 'amount': '8400'}
Total: 20000`)}
**Every word has a job.**
- [[import csv]] brings in a ready-made tool for tables. It comes with Python.
- [[open]] opens the file. [[with]] promises to close it, even if an error happens inside. It’s like a door that closes itself.
- [[encoding="utf-8"]] says which table to use for reading letters. From version 3.15 on it’s the default anyway, but before that it depended on the system. Always write it, and there won’t be any surprises.
- [[newline=""]] asks open to leave the line endings alone, because csv handles them itself. Write it whenever you use csv.
- [[DictReader]] takes the first line as headers and gives you every line after that as a dictionary.

Look at the output: [['8400']] is in quotes. **Everything from a CSV arrives as text.** That’s why there’s an int in the sum. If you forget it, you’ll get a TypeError, and that’s the lucky case. Comparing is worse: [["900" > "8400"]] is true, because nine comes after eight, and texts are compared character by character.

**Writing a file.** Now there’s a letter for the mode.
${fig.table({ h: ['Mode', 'What it does', 'Be careful'], r: [['"r"', 'reads (this is the default)', 'if there’s no file, you get an error'], ['"w"', 'writes on a blank page', 'the old content is erased at once'], ['"a"', 'adds to the end', 'run it twice, it writes twice']] })}
${C('write.py', R`import csv

totals = {"Groceries": 14600, "Taxi": 1500}

with open("report.csv", "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f, delimiter=";")
    writer.writerow(["Category", "Amount"])
    for name, amount in totals.items():
        writer.writerow([name, amount])

print(open("report.csv", encoding="utf-8-sig").read())`, R`Category;Amount
Groceries;14600
Taxi;1500`)}
Two things are different here, and both are for Excel. [[utf-8-sig]] puts an invisible mark at the start of the file that says “this is UTF-8.” Without it, Excel may garble any letter that isn’t plain English. And Excel takes the separator from the Windows settings. In countries where the comma is used for decimals, Kazakhstan included, it’s usually a semicolon. With US settings it’s a comma.

**Three rules for not losing data.**
${fig.flow({ s: [{ t: 'Copy: the original file is set aside in a “backup” folder', k: 'me' }, 'Read the original file without changing anything in it', 'Write the result to a different file', { t: 'Check: the row count and the total match', k: 'ok' }] })}
**A 30-minute exercise.** In Excel or Google Sheets, make a sheet with three columns: date, title, amount, and about fifteen rows, and download it as CSV. Read it, total each title with a dictionary, and write the result to report.csv. Check yourself twice: the totals add up to the sum of all the rows, and report.csv opens in Excel split into columns. If everything is stuck in one column, change the separator. And if you get a KeyError while still reading, open the file in a plain text editor: Excel may have saved it with semicolons. Then write [[csv.DictReader(f, delimiter=";")]].`,
    rule: R`Open files using with, and always write the encoding. A CSV gives you text, so convert it to numbers. The w mode erases the old content at once. Read from one file, write to another, then check the row count and the total.`,
    ex: [
      { q: 'The file is on your desktop, but Python says [[FileNotFoundError]]. Why?', s: ['A name without a path means “in the folder I was started from,” not “somewhere on this computer.”', 'Ask Python where it is: [[from pathlib import Path]], then [[print(Path.cwd())]]. cwd stands for “current working directory.”', 'The easiest fix is to put the file next to the program and run it from that same folder.', 'Another common case: Windows hides file endings, and the file is really called [[expenses.csv.txt]]. Turn on the option that shows file extensions.'], a: 'Python looks in the current folder. Find out which one with Path.cwd()' },
      { q: 'The file has a date column, but the program says [[KeyError: \'date\']]. How is that possible?', s: [`Let’s print the keys and see the invisible:${C('bom.py', R`import csv

with open("excel.csv", "w", encoding="utf-8-sig") as f:
    f.write("date,amount\n2026-12-01,500\n")

for enc in ("utf-8", "utf-8-sig"):
    with open("excel.csv", encoding=enc, newline="") as f:
        row = next(csv.DictReader(f))
    print(enc, list(row))`, R`utf-8 ['\ufeffdate', 'amount']
utf-8-sig ['date', 'amount']`)}`, 'The character [[\\ufeff]] is that same invisible mark at the start of the file, called a BOM. It got stuck to the first header.', 'Open the file with [[encoding="utf-8-sig"]], and the mark comes off. If there wasn’t one, this encoding reads the file as usual.', '[[next]] takes only one row, the first. That’s all we need.'], a: 'Read a file from Excel as utf-8-sig' },
      { q: 'AI splits the lines with [[line.split(",")]]. The product “Juice, 1 liter” messed everything up. Why?', s: ['There’s a comma inside the name. By CSV rules, a name like that goes in quotes.', `Let’s compare:${C('comma.py', R`import csv

line = '2026-12-10,"Juice, 1 liter",950'
print(line.split(","))
print(next(csv.reader([line])))`, R`['2026-12-10', '"Juice', ' 1 liter"', '950']
['2026-12-10', 'Juice, 1 liter', '950']`)}`, 'split doesn’t understand quotes and gave four pieces. csv does, and gave three.', 'The nasty part: split worked fine on the first hundred lines, which had no commas inside. It breaks on line one hundred and one.'], a: 'For CSV there’s csv. Don’t cut it up by hand' },
      { q: 'A script should add entries to a log, but the log only ever has the latest one. Where’s the mistake?', s: ['Most likely, the file is being opened in [["w"]] mode.', 'That erases the contents the moment the file opens, before anything is written. Even if the program crashes next, the old data is already gone.', 'A log needs [["a"]], for append.', 'It’s wise to rewrite important files another way: write the new one next to the old one, check it, then replace the old one.'], a: 'w starts with a blank page, a adds to the end' }
    ],
    tog: [{ q: 'You have [[clients.csv]] with 3,000 rows and the columns name, phone, debt. You need a file of everyone who owes more than 1,000.', st: [
      { q: 'What’s the first step?', opts: ['Make a copy of the file', 'Open the file in w mode', 'Delete the rows with no debt'], h: 'What happens if the script gets it wrong?', s: 'A copy is the only “undo” button files have. The w mode would erase everything the moment the file opened.' },
      { q: 'We write the condition [[if row["debt"] > 1000]]. What happens?', opts: ['TypeError: the types don’t fit', 'A correct list of everyone who owes', 'An empty list with no error at all'], h: 'How does everything from a CSV arrive?', s: 'debt holds text. You need [[int(row["debt"])]]. It’s a good thing Python didn’t try to guess.' },
      { q: 'In row 1,200 the debt is empty, and [[int("")]] fails with a ValueError. What do you do?', opts: ['Set rows like this aside in a “to check” list', 'Assume there’s no debt and carry on silently', 'Delete that row from the original file for good'], h: 'Does empty mean zero or “we don’t know”?', s: 'We don’t know whether someone forgot to fill it in or there’s no debt. The program writes down the names, and a person decides.' },
      { q: 'The program has finished. How do you know you haven’t lost anyone?', opts: ['Owing + the rest + to check = 3,000', 'Open the file and look at the first row', 'Run it once more and compare the sizes'], h: 'Every row has to end up somewhere.', s: 'Add up the three piles and compare with the number of rows. If they don’t match, someone dropped out silently.' } ], end: 'A copy, converting to numbers, a separate pile for the strange ones, and a count check. These four steps are the same for three rows and for three million.' }],
    oops: ['Opening a file you need in w mode “to take a look.” It’s already empty.', 'Naming your program csv.py. The command import csv will find it instead of the real tool, and the error will be very strange.', 'Forgetting int. Texts are compared character by character, so [["900" > "8400"]] is true.', 'Swallowing bad rows silently. The total will look nice and be wrong.', 'Giving a real table with phone numbers to an outside service “so it can sort it out.” Three made-up rows are enough for a question to AI.'],
    cmp: 'A file is a notebook, and a program is a person with a good but short memory. Mode r: they open it and read. Mode a: they write on a new line. Mode w: they rip out all the pages and start over, and they rip them out before even picking up a pen. Where the comparison breaks down: pages torn from a notebook can be seen in the trash, but erased contents don’t go to any trash can.',
    life: ['**A summary of several tables.** Three files for three months can be joined with one loop over the file names.', '**Cleaning up contacts.** Read the CSV, bring the phone numbers to one format, find duplicates with a dictionary, and write a new file.', '**Phone and ID numbers.** csv gives them to you as text, so leading zeros are safe. Excel does the damage when it opens the file, if the column isn’t marked as text.', '**Asking AI.** “Here are the headers and two made-up rows. Write the reading part with csv, collect strange rows separately, and print a count check at the end.”'],
    teach: { say: 'When you turn off a game without saving, everything is lost. A file is a save. The program wrote it down, and tomorrow you can carry on from the same place.', ask: ['Why is it better not to write a table to the same file you’re reading from?', 'If something goes wrong halfway, the old one is already gone and the new one isn’t there yet. With two files, there’s nothing to lose.'], do: 'Make a paper CSV: on a sheet, write lines like “name,favorite food,age” with commas. A second person uses the sheet to draw a real table. Now add the food “plov, but no carrots” (plov is a rice and meat dish). Where did the age go? Make up a rule that saves the comma. Almost everyone arrives at quotes on their own, just like the creators of CSV.' },
    tasks: [
      { q: 'How does the number 8400 arrive from a CSV?', opts: ['As the text "8400"', 'As the number 8400', 'As the number 8400.0'], h: 'Look at the quotes in the output.', s: 'csv doesn’t guess types. Turning it into a number is your job: int or float.' },
      { q: 'What happens to an existing file right after [[open("a.csv", "w")]]?', opts: ['Its contents are erased', 'It opens for reading', 'A copy of it appears', 'Nothing until you write'], h: 'When do the pages get ripped out?', s: 'The old content is erased the moment the file opens, even if you never write anything. That’s why w mode is dangerous for files you need.' },
      { q: 'What is [[with]] before open for?', opts: ['To close the file no matter what', 'To open the file much faster', 'To protect the file from changes'], h: 'A door that closes itself.', s: 'Even if an error happens inside, the file gets closed properly. It doesn’t protect against changes.' },
      { q: 'A script in [["a"]] mode writes 20 lines each time. It was run three times. How many lines are in the new file?', ph: 1, a: 60, u: '', v: 20 + 20 + 20, h: 'a adds to the end.', s: 'Each run added another 20. With w mode there would be 20 left.' },
      { q: 'Excel shows all of report.csv in one column. What’s most likely?', opts: ['The separator isn’t the one Excel expects', 'The file was saved in the wrong encoding', 'Python forgot to write the columns'], h: 'Where’s the edge between columns?', s: 'Excel expected a semicolon and got a comma, or the other way around. With the wrong encoding you’d see garbled text.' },
      { q: 'And what if Excel shows garbled symbols where letters like é should be?', opts: ['Save it in the utf-8-sig encoding', 'Change the comma to a semicolon', 'Write every name without accents'], h: 'The invisible mark at the start.', s: 'The mark tells Excel there’s UTF-8 inside. The separator has no effect on letters, and dropping the accents only dodges the problem.' },
      { q: 'Why can’t you take a CSV apart by splitting at commas?', opts: ['A value can have a comma inside', 'split can only cut at spaces', 'split will ruin letters like é'], h: '“Juice, 1 liter.”', s: 'Values like that go in quotes, and split doesn’t understand them. It does cut at commas, just a bit too eagerly.' },
      { q: 'A file has 500 rows. 470 were counted, and 18 more were set aside to check. How many got lost?', ph: 1, a: 12, u: '', v: 500 - 470 - 18, h: 'Every row has to end up somewhere.', s: '470 and 18 make 488. That’s 12 short of 500. Find out where the program skipped them.' },
      { q: 'Which order is safer?', opts: ['Read a.csv, write to b.csv', 'Read a.csv and write back to it', 'Erase a.csv and create it again'], h: 'What will be left if the power goes out halfway?', s: 'With two files, the original is safe whatever goes wrong. With one, you could end up with nothing.' }
    ],
    src: [['Python: the csv module', 'https://docs.python.org/3/library/csv.html'], ['Python tutorial: reading and writing files', 'https://docs.python.org/3/tutorial/inputoutput.html'], ['What’s new in Python 3.15: UTF-8 by default', 'https://docs.python.org/3.15/whatsnew/3.15.html'], ['Microsoft: CSV in Excel and the separator', 'https://support.microsoft.com/office/import-or-export-text-txt-or-csv-files-5250ac4c-663c-47ce-937b-339e391393ba']] });

  T({ id: 'p6data', st, s: S3, t: 'Dates and money', need: ['p6func', 'p1bity'], goal: 'Calculate days, deadlines, and amounts without losing a single day or a single tiyn.',
    say: R`
How many days until June 1? A person counts on their fingers: 31 in January, 28 in February… Python does it with one subtraction. Dates and money have something in common: they look like plain numbers, but inside they’re full of exceptions. That’s why there are ready-made tools for them.

**A date isn’t text.** To a program, [["24.12.2026"]] is just ten characters. Let’s make a real date:
${C('days.py', R`from datetime import date, timedelta

today = date(2026, 12, 24)
summer = date(2027, 6, 1)

left = summer - today
print(left.days)

print(today + timedelta(days=10))
print(today < summer)`, R`159
2027-01-03
True`)}
The order in the parentheses is year, month, day. The difference between two dates is a **time span** ([[timedelta]]), and we take [[.days]] from it. You can add a span to a date, and Python will get past New Year’s on its own. In a real program, write [[date.today()]] in place of the first date.

**There and back.** From text to a date: strptime. From a date to text: strftime. Remember them by the letter right before time: **p** is for parse, **f** is for format. Here the text puts the day first, as people do in Kazakhstan: 05.01.2027 is January 5.
${C('format.py', R`from datetime import datetime

d = datetime.strptime("05.01.2027", "%d.%m.%Y").date()
print(d)
print(d.strftime("%d.%m.%Y"))

names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
print(names[d.weekday()])`, R`2027-01-05
05.01.2027
Tue`)}
[[%d]] is the day, [[%m]] the month, [[%Y]] the four-digit year. Capital and small letters mean different things here: [[%M]] is minutes. [[weekday]] gives the number of the day of the week, and Monday is 0.

**Money.** You already know that decimals in a computer aren’t exact. The way out is easy: store money in its smallest unit as a **whole number**. In Kazakhstan that’s the tiyn, and 100 tiyn make a tenge. Two operators help you divide whole numbers: [[//]] gives the whole part, and [[%]] gives the remainder.
${C('split.py', R`total = 100000
people = 3

part = total // people
rest = total % people
print(part, rest)

parts = [part] * people
for i in range(rest):
    parts[i] = parts[i] + 1
print(parts, sum(parts))`, R`33333 1
[33334, 33333, 33333] 100000`)}
A hundred thousand doesn’t split evenly between three people. One tenge is left over, and who gets it should be up to the code, not to chance. The check: the parts add up to the whole. [[[part] * people]] makes a list of three identical numbers.
${fig.vs({ tb: 'Everyone gets round(100000 / 3)', bad: '33333 + 33333 + 33333 = 99999. A tenge vanished', to: 'Whole part and remainder', ok: '33334 + 33333 + 33333 = 100000' })}
**Rounding with a surprise.** The regular round takes a half to the nearest **even** number, not up:
${C('round.py', R`from decimal import Decimal, ROUND_HALF_UP

print(round(2.5), round(3.5))
print(0.1 + 0.2 == 0.3)

x = Decimal("2.5")
print(x.quantize(Decimal("1"), rounding=ROUND_HALF_UP))
print(Decimal("0.1") + Decimal("0.2"))`, R`2 4
False
3
0.3`)}
A [[Decimal]] is a number that calculates the way we do on paper, with no binary tails. Create it from text, in quotes. [[quantize]] rounds to the place you need, and [[ROUND_HALF_UP]] is the school rule: a half goes up.

**One time for everyone.** Since March 1, 2024, all of Kazakhstan has been on UTC+5. UTC is the world time that time zones are counted from. Servers usually store time in UTC, so there’s a five-hour gap between the clock on the wall and the record in the database. In the examples you’ll see how a day gets lost because of it.

**A 25-minute exercise.** Write a function [[plan(total, months, start)]] for interest-free installments with a payment every 30 days. It prints the number, the date, and the amount. Test it on [[plan(100000, 3, date(2026, 12, 24))]]: the dates are 24.12.2026, 23.01.2027, 22.02.2027, and the payments add up to exactly 100000. Then test 7 months and 100001 tenge: does it still match to the last tenge?`,
    rule: R`A date is an object, not text. The difference between dates is a time span. strptime parses, strftime formats. Store money as a whole number of the smallest units, divide with [[//]] and [[%]], then check the sum. Store time in UTC, show it in local time.`,
    ex: [
      { q: 'A subscription renews “for a month” from January 31. What date will it be in February?', s: ['There’s no February 31. [[date(2027, 1, 31).replace(month=2)]] stops with a ValueError.', 'Add 30 days? You get March 2, and you’ve jumped over February.', `The usual agreement is to take the last day of the month. Let’s ask the calendar how many days it has:${C('month.py', R`import calendar
from datetime import date

def next_month(d):
    if d.month == 12:
        year, month = d.year + 1, 1
    else:
        year, month = d.year, d.month + 1
    last = calendar.monthrange(year, month)[1]
    return date(year, month, min(d.day, last))

print(next_month(date(2027, 1, 31)))
print(next_month(date(2028, 1, 31)))
print(next_month(date(2026, 12, 24)))`, R`2027-02-28
2028-02-29
2027-01-24`)}`, 'In 2028 it came out as 29, a leap year. We didn’t think of that, but the calendar did.', 'But if you renew again from February 28, you’ll get March 28, not 31. That’s why the original day is stored next to the date.'], a: '“A month” isn’t 30 days. Agree on a rule and test January 31' },
      { q: 'A program sorts dates like “15.01.2026”, but the order is strange. Why?', s: [`These are texts, and they’re compared character by character from left to right:${C('sortdates.py', R`days = ["15.01.2026", "02.12.2026", "20.03.2025"]
print(sorted(days))

iso = ["2026-01-15", "2026-12-02", "2025-03-20"]
print(sorted(iso))`, R`['02.12.2026', '15.01.2026', '20.03.2025']
['2025-03-20', '2026-01-15', '2026-12-02']`)}`, 'In the first list, the days got compared: 02, 15, 20. Nobody looked at the year.', 'In the second, the year comes first, then the month, then the day. Here comparing characters matches the order of time.', 'This format is called ISO 8601. It’s good for files and tables. Show people the format they’re used to.'], a: 'Store year-month-day, show whatever is convenient' },
      { q: 'An order was placed on December 25 at 1:30 in the morning, but the report has it on the 24th. Who got it wrong?', s: [`The server stored the time in UTC. Let’s convert it:${C('zone.py', R`from datetime import datetime, timedelta, timezone

saved = datetime(2026, 12, 24, 20, 30, tzinfo=timezone.utc)
almaty = timezone(timedelta(hours=5))
local = saved.astimezone(almaty)

print(saved.date())
print(local.date(), local.strftime("%H:%M"))`, R`2026-12-24
2026-12-25 01:30`)}`, 'It’s one and the same moment, but two calendar days. From midnight to five in the morning in Almaty, it’s still yesterday in UTC.', 'So “orders for the day” should be grouped by local days: convert first, then take the date.', 'For countries that change their clocks, use [[ZoneInfo("Asia/Almaty")]] with the right city from the zoneinfo module in place of [[timedelta(hours=5)]]. It knows the history of time zones. On Windows it needs the tzdata package.'], a: 'Store UTC, but decide which day it is by local time' },
      { q: 'A 1.5% fee on 3333 tenge. In one place it came out as 50, in another as 49.995. How do you make them match?', s: ['3333 times 1.5 divided by 100 is exactly 49.995.', 'One place rounded and the other didn’t. Each is right in its own way, but over a month the totals will drift apart.', 'Our decision: round **once**, in one function, right after calculating the fee, and from then on use only the rounded number.', `With whole numbers it looks like this:${C('fee.py', R`def fee(amount, tenths):
    """Fee in tenge. tenths: tenths of a percent."""
    return (amount * tenths + 500) // 1000

print(fee(3333, 15))
print(fee(1000, 15), fee(100, 15))`, R`50
15 2`)}`, 'Adding half of the divisor and taking the whole part is “half up” rounding. 1.5% is written as 15 tenths so that there are no decimals at all.'], a: 'Rounding is a rule. One place, one method, one time' }
    ],
    tog: [{ q: 'Let’s calculate a late fee: a bill of 40,000 tenge was due by December 10, 2026, inclusive, and it was paid on December 24. By contract the late fee is 0.1% a day.', st: [
      { q: 'How many days late does [[(paid - due).days]] give?', ph: 1, a: 14, u: 'days', v: (Date.UTC(2026, 11, 24) - Date.UTC(2026, 11, 10)) / 864e5, h: '24 minus 10.', s: 'The 10th is still on time, the 11th is the first day late, and the 24th is the fourteenth. The difference between dates leaves out the first day, which is just what we need.' },
      { q: 'How many tenge is the late fee for one day?', ph: 1, a: 40, u: 'tenge', v: 40000 / 1000, h: 'A tenth of a percent is one thousandth.', s: '40,000 divided by 1000 is 40.' },
      { q: 'Which line calculates the whole late fee without decimals?', opts: ['[[bill * days // 1000]]', '[[bill * 0.001 * days]]', '[[bill // 1000.0 * days]]'], h: 'Where are there only whole numbers?', s: '40000 * 14 // 1000 is 560. The other two have a number with a decimal point, and the tails come along with it.' },
      { q: 'Someone paid early, on December 5. What does the difference between dates return?', opts: ['Minus 5 days, and you have to catch it', 'Zero days, there won’t be a late fee', 'An error: the date is before the due date'], h: '5 minus 10.', s: 'Without a check the late fee becomes negative, and you’ll end up owing them money. One word cures it: [[max(0, days)]].' } ], end: `Let’s put it together:${C('penalty.py', R`from datetime import date

def penalty(bill, due, paid):
    days = max(0, (paid - due).days)
    return bill * days // 1000

due = date(2026, 12, 10)
print(penalty(40000, due, date(2026, 12, 24)))
print(penalty(40000, due, date(2026, 12, 10)))
print(penalty(40000, due, date(2026, 12, 5)))`, R`560
0
0`)}Late, on time, and early: three tests, three correct answers.` }],
    oops: ['Storing a date as the text “24.12.2026” and sorting it. The order will go by day, not by time.', 'Adding 30 days in place of a month. Over a year you’ll be five days off.', 'Rounding each share and not checking the sum. A tenge gets lost or comes out of thin air.', 'Creating [[Decimal(0.1)]] without quotes. The number that goes in is already spoiled.'],
    cmp: 'Splitting money with a program is like cutting a cake for three: first equal slices, then gather the crumbs and give them to someone by a rule. A bad program sweeps the crumbs under the table. Where the comparison breaks down: nobody misses a cake crumb, but accounting will spend half a day looking for one missing tenge.',
    life: ['**File names.** “2026-12-24 report” always falls into the right order. “December 24 report” doesn’t.', '**Reminders.** The event date minus [[timedelta(days=7)]] gives you the day to send a reminder.', '**Age.** Subtracting years doesn’t give an age yet: has the birthday come this year? Test it on someone whose birthday is tomorrow.', '**A phrase for AI.** “Amounts as a whole number of tiyn, time in UTC, the report day in Asia/Almaty, rounding in one function.” You can put it right in your project’s rules file.'],
    teach: { say: 'The calendar is tricky: months have different lengths. So we don’t count days on our fingers, we ask the computer to subtract one date from another. And we split money so that all the parts always add up to what we had.', ask: ['How do you split 100 candies fairly between three people?', 'Each gets 33, and one is left over. The main thing is not to pretend it isn’t there, but to agree who gets it: the youngest, the one who counted, or the shared bowl.'], do: 'Take 20 coins or beans and split them between 3, 6, and 7 people. Each time, write down how many each gets and how many are left. Check by multiplying that it all adds up. Then compare with Python: [[print(20 // 3, 20 % 3)]]. And count together how many days are left until the next birthday, first with a calendar, then with a program.' },
    tasks: [
      { q: 'What is [[(date(2027, 1, 10) - date(2026, 12, 24)).days]]?', ph: 1, a: 17, u: '', v: (Date.UTC(2027, 0, 10) - Date.UTC(2026, 11, 24)) / 864e5, h: 'It’s seven days to December 31.', s: 'Seven days to the end of December and ten more in January. That’s 17 in all.' },
      { q: 'What is [[17 % 5]]?', ph: 1, a: 2, u: '', v: 17 - 5 * 3, h: 'The remainder of a division.', s: 'Three fives fit into 17, which makes 15. That leaves 2. And [[17 // 5]] is 3.' },
      { q: 'What’s the difference between strptime and strftime?', opts: ['The first reads text, the second writes it', 'The first is for dates, the second for times', 'The first is new, the second is outdated'], h: 'The letter p is parse, f is format.', s: 'Both work with dates and with times. The difference is the direction: from text or into text.' },
      { q: 'What’s the best way to write a date in a file name so that files line up by time?', opts: ['2026-12-24', '24-12-2026', '24 Dec 2026', '12-24-2026'], h: 'Sorting goes from left to right.', s: 'First the year, then the month, then the day: from the biggest to the smallest. In the other formats the day or the month gets compared before the year.' },
      { q: 'What does [[print(round(4.5))]] print?', opts: ['4', '5', '4.5'], h: 'A half goes to the even one.', s: 'In Python, round takes a half to its even neighbor. For the school rule, use Decimal with ROUND_HALF_UP.' },
      { q: 'A bill of 10,000 tenge is split between 7 people. Everyone pays [[10000 // 7]]. How many tenge are left over?', ph: 1, a: 4, u: 'tenge', v: 10000 % 7, h: '7 times 1428.', s: '1428 times 7 is 9996. That leaves 4 tenge. Hand them out one by one to the first four people.' },
      { q: 'The database says 21:00 UTC, May 9. What are the date and time in Astana?', opts: ['May 10, 02:00', 'May 9, 16:00', 'May 10, 03:00', 'May 9, 21:00'], v: (() => { const d = new Date(Date.UTC(2026, 4, 9, 21) + 5 * 36e5); return d.getUTCDate() === 10 && d.getUTCHours() === 2; })(), h: 'UTC+5, so we add.', s: '21 plus 5 is 26, which means 2:00 the next day. Adding 6 was right until March 2024.' },
      { q: 'Why isn’t money stored as a decimal number like 1250.5?', opts: ['Decimals are inexact, and errors add up', 'A decimal number takes up little space', 'Python doesn’t know how to add decimals'], h: '0.1 + 0.2.', s: 'It does know how to add them, but with a tiny error. After thousands of operations the error will show, and a comparison like “exactly this much” will let you down right away.' },
      { q: 'A subscription is renewed “for a month” from January 31. What do you need to do before writing code?', opts: ['Agree on what counts as a month', 'Add 30 days and check the result', 'Ban purchases on the 31st'], l: 2, h: 'There’s no February 31.', s: 'It’s a question of rules, not of the language: the last day of the month, 30 days, or the first of the month. Python will do any of them, but a person has to choose.' }
    ],
    src: [['Python: the datetime module', 'https://docs.python.org/3/library/datetime.html'], ['Python: the decimal module', 'https://docs.python.org/3/library/decimal.html'], ['Python: zoneinfo and tzdata on Windows', 'https://docs.python.org/3/library/zoneinfo.html'], ['Tengrinews: a single UTC+5 time zone since March 1, 2024', 'https://tengrinews.kz/kazakhstan_news/pozitivnyie-posledstviya-vvedeniya-edinogo-chasovogo-poyasa-581890/']] });

  T({ id: 'p6api', st, s: S3, t: 'Ask a website for data', need: ['p6fail', 'p2api'], goal: 'Get live data from the internet with your own program, survive a bad connection, and keep your key out of public view.',
    say: R`
You call an information line: “What’s the weather in Almaty right now?” They don’t show you a picture of a little cloud, they tell you a number. Many websites have an information line like that for programs, and it’s called an **API**. The lesson “APIs and JSON” covered how requests, responses, and JSON work. Now we’ll make the call ourselves.

We’ll use Open-Meteo, which gives the weather by coordinates. For personal and educational use you don’t need a key. They only ask you to stay within 10,000 requests a day (as of December 2026).
${C('weather.py', R`import json
from urllib.parse import urlencode
from urllib.request import urlopen

params = {
    "latitude": 43.25,
    "longitude": 76.95,
    "current": "temperature_2m,wind_speed_10m",
    "timezone": "auto",
}
base = "https://api.open-meteo.com/v1/forecast"
url = base + "?" + urlencode(params)

with urlopen(url, timeout=10) as answer:
    data = json.load(answer)

now = data["current"]
print(now["time"])
print("Temperature:", now["temperature_2m"])
print("Wind, km/h:", now["wind_speed_10m"])`, R`2026-12-24T12:00
Temperature: -3.4
Wind, km/h: 5.2`)}
The weather numbers here and below are made up for the example. Yours will be real.

**Step by step.**
- **The address.** Before the question mark is who we’re calling, and after it is what we’re asking. [[urlencode]] turns a dictionary into the tail of the address and takes care of spaces and non-English letters, which break in an address.
- **The call.** [[urlopen]] sends the request and waits. [[timeout=10]] means “put up with silence for no more than 10 seconds.” Without it, the program could hang for a long time.
- **The answer.** What arrives is text in JSON form. [[json.load]] turns it into dictionaries and lists, and you already know how to work with those.

Here’s what a piece of the answer looks like. It’s a dictionary with another dictionary inside:
${C('answer.json', R`{
  "timezone": "Asia/Almaty",
  "current": {
    "time": "2026-12-24T12:00",
    "temperature_2m": -3.4,
    "wind_speed_10m": 5.2
  }
}`)}
We go key by key: first [[data["current"]]], then [["temperature_2m"]]. The number inside is already a number, not text. JSON, unlike CSV, tells numbers from text.

**The internet breaks.** The connection drops, the site is down for maintenance, there’s a typo in the address. A good program tells you about it in plain words. That’s what [[try]] and [[except]] are for: “try this, and if it doesn’t work, do that.”
${C('safe.py', R`import json
from urllib.error import HTTPError
from urllib.request import urlopen

def ask(url):
    try:
        with urlopen(url, timeout=10) as answer:
            return json.load(answer)
    except HTTPError as error:
        print("The site said no, code", error.code)
    except OSError:
        print("Couldn't reach the site")
    return None

base = "https://api.open-meteo.com/v1/forecast"
ask(base + "?latitude=43.25&longitude=76.95&current=temp")
ask("https://no-such-site.example/")`, R`The site said no, code 400
Couldn't reach the site`)}
These are two different problems. **HTTPError**: the site picked up the phone and said no. **OSError**: nobody picked up, or the other end stayed silent for longer than our timeout. HTTPError is a special case of OSError, so it comes first. Otherwise its turn would never come.
${fig.table({ h: ['Code', 'What the site said', 'What to do'], r: [['200', 'all good', 'read the answer'], ['400', 'I didn’t get the question', 'look for a typo on your side'], ['401, 403', 'who are you? not allowed', 'check your key and access'], ['404', 'there’s no such address', 'compare with the docs'], ['429', 'too often', 'pause, save the answer'], ['500, 503', 'something broke on my side', 'wait and try again later']] })}
**Good manners.** The weather doesn’t change every second. Ask once, save the answer to a file, and use the file for the next hour. Also read the service’s rules: how many requests you’re allowed, and whether you have to name the source.

**A 25-minute exercise.** Get your city’s coordinates from a map app (press and hold a spot) and print the temperature. Then make a list of three cities (name, latitude, longitude), a loop over it, and the function [[ask]] from [[safe.py]]. Check yourself: compare with the weather on your phone. A difference of a couple of degrees is normal. Then turn off the internet (or in Colab, misspell one letter in the site’s name) and run it again: you should get one clear line, not a wall of red text.`,
    rule: R`Address, parameters, timeout, json.load, then go key by key. HTTPError: the site refused, look at the code. OSError: you couldn’t get through. Save the answer and don’t ask more often than you need to. The key lives outside the code.`,
    ex: [
      { q: 'You need a three-day forecast, night and day. The answer came as three lists. How do you put them together?', s: ['In the answer, [[daily]] holds dates, minimums, and maximums, each in its own list. The position in the list is the number of the day.', `Three lists side by side means zip:${C('daily.py', R`import json
from urllib.request import urlopen

url = ("https://api.open-meteo.com/v1/forecast"
       "?latitude=43.25&longitude=76.95&timezone=auto"
       "&daily=temperature_2m_min,temperature_2m_max"
       "&forecast_days=3")

with urlopen(url, timeout=10) as answer:
    daily = json.load(answer)["daily"]

for day, low, high in zip(daily["time"],
                          daily["temperature_2m_min"],
                          daily["temperature_2m_max"]):
    print(day, "night", low, "day", high)`, R`2026-12-24 night -9.1 day -1.8
2026-12-25 night -12.6 day -4.0
2026-12-26 night -7.3 day 1.2`)}`, 'The long address is cut into pieces. When strings stand next to each other in parentheses, Python joins them by itself.', 'The field names come from the service’s documentation. You can’t guess them, you have to read them.'], a: 'First look at the shape of the answer, then write the loop' },
      { q: 'The program crashes: [[KeyError: \'temp\']]. AI was sure that was the field’s name. How do you sort it out?', s: ['AI guessed the name out of habit: another service may well call it that.', `Don’t argue. Look at what really arrived:${C('look.py', R`import json

text = '{"timezone": "Asia/Almaty", "current": {"temperature_2m": -3.4}}'
data = json.loads(text)

print(list(data))
print(json.dumps(data, indent=2, ensure_ascii=False))`, R`['timezone', 'current']
{
  "timezone": "Asia/Almaty",
  "current": {
    "temperature_2m": -3.4
  }
}`)}`, '[[list(data)]] gives the keys on the top floor. [[dumps]] with [[indent=2]] prints it as a staircase.', '[[ensure_ascii=False]] keeps letters like é readable. [[loads]] with an s reads from a string, and [[load]] reads from a file or a site’s answer.', 'Show AI a piece of the real answer, and it’ll stop guessing.'], a: 'Print the answer as a staircase and read the names off the screen' },
      { q: 'A program asks for the weather every time it runs, and it runs a hundred times an hour. How do you stop bothering the site?', s: [`We keep the answer in a file and look at how old it is:${C('cache.py', R`import json
import time
from pathlib import Path
from urllib.request import urlopen

url = ("https://api.open-meteo.com/v1/forecast"
       "?latitude=43.25&longitude=76.95&current=temperature_2m")
box = Path("weather.json")

def weather():
    if box.exists():
        age = time.time() - box.stat().st_mtime
        if age < 3600:
            return json.loads(box.read_text("utf-8")), "from file"
    with urlopen(url, timeout=10) as answer:
        text = answer.read().decode("utf-8")
    box.write_text(text, "utf-8")
    return json.loads(text), "from site"

for i in range(2):
    data, where = weather()
    print(data["current"]["temperature_2m"], where)`, R`-3.4 from site
-3.4 from file`)}`, '[[time.time()]] is the time now in seconds, and [[st_mtime]] is when the file was last changed. If the difference is less than 3600, an hour hasn’t passed yet.', 'This is a **cache**, and there’s a separate lesson on it, “Caching.” The price you pay is that the data can be up to an hour old. That’s fine for the weather, but not for the exchange rate on a deal.'], a: 'If it’s fresh, take it from the file. If it’s old, update it' },
      { q: 'A service needs a key. AI wrote it right in the code: [[key = "abc123"]]. What’s bad about that, and what’s the right way?', s: ['Code goes to GitHub, into a chat, to a friend. The key goes with it, and someone will use it to spend your money or your limit.', `You put the key in the computer’s settings, and the code gets it from there:${C('key.py', R`import os

key = os.environ.get("WEATHER_KEY")
if key is None:
    print("No key. Set the variable WEATHER_KEY")
else:
    print("The key is there, length", len(key))`, R`No key. Set the variable WEATHER_KEY`)}`, 'Settings like this are called environment variables. They’re often kept in a [[.env]] file, and that file is listed in [[.gitignore]] so it doesn’t end up in the repository.', 'Notice that we print the length, not the key itself. Other people read logs too.', 'If a key has already leaked, you don’t hide it, you **replace** it.'], a: 'The key lives next to the program, but not inside it' }
    ],
    tog: [{ q: 'Let’s build a morning tip: every day at 7:00 AM a program checks the weather and sends “High of −4 today, wear a hat.”', st: [
      { q: 'At 7:00 the weather site didn’t answer. What’s sensible?', opts: ['Wait a minute and retry about three times', 'Retry with no pauses until it answers', 'Send yesterday’s weather without a note'], h: 'A counter that runs down, and a pause.', s: 'With no pauses and no counter, the program itself becomes a nuisance for the site. And yesterday’s weather without a note is a lie.' },
      { q: 'All three attempts failed. What should it send?', opts: ['“Couldn’t get the weather”', 'Nothing, let the person guess', '“High of 0, no hat needed”'], h: 'How is silence different from an honest answer?', s: 'People will take silence for a broken tip, and they’ll take the zero for the truth. One honest line is better than either.' },
      { q: 'The answer arrived with code 200. What should you check before saying “wear a hat”?', opts: ['Is there a temperature, and is it plausible?', 'How many letters and signs are in the answer?', 'Did the person forget yesterday’s hat?'], h: 'Code 200 only says “I answered.”', s: 'The field may be empty or hold nonsense like 999. Limits from −60 to 60 catch almost all the garbage.' },
      { q: 'Where do you keep the chat address and the bot’s key for sending?', opts: ['In server environment variables', 'At the top of the program’s file', 'In a comment next to the function'], h: 'What will anyone you show the code to see?', s: 'A comment is part of the code too. A secret doesn’t belong anywhere in the program’s file.' } ], end: 'Most of the work wasn’t about the weather. It was about what to do when there isn’t any. That’s how all programs that talk to the outside world are built.' }],
    oops: ['Leaving out the timeout. The site gets lost in thought, and the program hangs along with it.', 'Catching everything with a bare except and staying silent. There’s an error, and nobody to tell you about it.', 'Trusting field names from AI without checking. Print the answer and read it yourself.', 'Knocking in a loop with no pause. First you’ll get code 429, then they’ll block you completely.'],
    cmp: 'An API is an information desk with a form. Fill in the form as shown, and you get an answer in a set format. Write nonsense in a field, and it comes back with code 400. Show up for the tenth time in a minute, and they’ll ask you to wait: that’s 429. Where the comparison breaks down: the person at the desk will figure out that “wether” means “weather,” and a program won’t.',
    life: ['**Exchange rates from the source.** The National Bank of Kazakhstan gives programs its official rates for any date you need. But the answer isn’t JSON, it’s XML: the same data, but in tags that look like HTML.', '**Your own site asks the same way.** When a page loads a list of products, it makes a request just like this one. You can see it in F12, on the Network tab.', '**The requests library.** AI often uses it: it’s shorter, but you have to install it with the command pip install requests. urllib already comes with Python.', '**Asking AI.** “Here’s a sample answer. Write a request with a timeout, handle a refusal from the site and a lost connection separately, and take the key from an environment variable.”'],
    teach: { say: 'A program can call another program and ask it a question. The other one doesn’t answer in words, it answers with a box that has labeled slots: “temperature: minus three.” We open the slot we need.', ask: ['Why should a program be ready to get no answer?', 'The internet can go down, and a site can break. If you don’t think about it ahead of time, the program will freeze or crash. It’s better to say politely: “I couldn’t get through, I’ll try again later.”'], do: 'Play information desk. One person sits with a sheet that has slots for city, temperature, and wind. The other hands over notes in a strict format: “city=Almaty, field=wind”. Get a word wrong, and it comes back with “400, I don’t understand.” A third note in a row without a pause gets “429, wait.” In five minutes kids start checking their notes before they hand them in.' },
    tasks: [
      { q: 'What does [[json.load(answer)]] do?', opts: ['Turns the answer into dicts and lists', 'Sends a request to the right website', 'Saves the answer to a file on disk'], h: 'The text arrived. What happens to it next?', s: 'urlopen sent the request. load takes the JSON text apart into things Python is used to.' },
      { q: 'A program got code 400. Where is the mistake most likely?', opts: ['In my request', 'In the site’s server', 'In my internet'], h: '“I didn’t get the question.”', s: 'Codes that start with four are about the request, and those with five mean something broke on the server. With no internet there wouldn’t be any code at all.' },
      { q: 'How do you get the wind if [[data = {"current": {"wind": 5}}]]?', opts: ['[[data["current"]["wind"]]]', '[[data["wind"]["current"]]]', '[[data["wind"]]]'], h: 'The outer box first.', s: 'There’s one key on the top floor, current. wind is inside it. The other options give a KeyError.' },
      { q: 'What is [[timeout]] for?', opts: ['So you don’t wait forever', 'To make the site answer faster', 'To ask the site every 10 seconds'], h: 'What if the other end is silent?', s: 'It won’t make the site any faster. After the set time of silence, the program stops waiting and tells you about it.' },
      { q: 'A site allows 10,000 requests a day. A program asks every 15 minutes for 20 cities. How many requests is that per day?', ph: 1, a: 1920, u: '', v: 24 * 60 / 15 * 20, h: 'How many times does 15 minutes fit into a day?', s: '4 times an hour, 96 times a day. For 20 cities that’s 1,920. We’re within the limit.' },
      { q: 'Why does [[except HTTPError]] go above [[except OSError]]?', opts: ['It’s a special case, OSError would grab it', 'The words are listed in alphabetical order', 'Refusals happen more often than lost links'], l: 2, h: 'Python goes through the excepts from top to bottom.', s: 'HTTPError is an OSError too. If the general one came first, it would take everything, and we’d never see the refusal code.' },
      { q: 'A service key accidentally ended up in a public repository. What do you do first?', opts: ['Revoke it and issue a new one', 'Delete the file and make a new commit', 'Make the repository private'], h: 'Could someone have copied it already?', s: 'The key may already be copied: bots scan places like this all the time. And git history remembers even a deleted file. Only replacing the key helps.' },
      { q: 'You got code 429. What should the program do?', opts: ['Wait, then ask less often', 'Repeat the same request at once', 'Change the key and carry on'], h: '“Too often.”', s: 'Repeating only makes it worse. And getting a new key to dodge the limit breaks the service’s rules. Add a pause and save the answers.' },
      { q: 'How are numbers from JSON different from numbers from a CSV?', opts: ['JSON gives numbers, CSV gives text', 'JSON gives text, CSV gives numbers', 'They aren’t: both give text'], h: 'Remember the quotes around 8400.', s: 'In JSON a number is written without quotes, and Python makes a number out of it. But if the site itself sent "5" in quotes, it’ll be text.' }
    ],
    src: [['Open-Meteo: requests and responses', 'https://open-meteo.com/en/docs'], ['Open-Meteo: terms and limits', 'https://open-meteo.com/en/terms'], ['Python: how to fetch data with urllib', 'https://docs.python.org/3/howto/urllib2.html'], ['National Bank of Kazakhstan: rates for programs', 'https://nationalbank.kz/ru/news/tehnicheskie-resursy/7469']] });

  T({ id: 'p6klass', st, s: S4, t: 'Classes with a simple example', need: ['p6func', 'p6slovar'], goal: 'Learn what a class, an object, and self are, read other people’s classes, and know when you don’t need one.',
    say: R`
You have two savings jars: one for a bike, one for a trip. Each has its own goal and its own amount inside. The rules are the same for both: you can only put in more than zero, and “how much is left” uses the same formula. The numbers differ, the behavior is shared. That’s exactly what a class was invented for.

A **class** is a blueprint: what a thing remembers and what it can do. An **object** is the thing itself, made from the blueprint. There’s one blueprint, and as many things as you like.
${C('jar.py', R`class Jar:
    def __init__(self, goal):
        self.goal = goal
        self.saved = 0

    def add(self, amount):
        if amount <= 0:
            raise ValueError("Must be above zero")
        self.saved = self.saved + amount

    def left(self):
        return max(0, self.goal - self.saved)

bike = Jar(120000)
trip = Jar(300000)

bike.add(20000)
bike.add(5000)
print(bike.saved, bike.left())
print(trip.saved, trip.left())`, R`25000 95000
0 300000`)}
We put money in one, and the other didn’t change. Now let’s go through it word by word.
- [[class Jar:]] starts the blueprint. Class names start with a capital letter, so they stand out in code.
- [[__init__]] (short for initialize) runs by itself when a thing is created. [[Jar(120000)]] means “make a jar with a goal of 120000.”
- [[self]] means “me,” the very thing you’re working with now. Read [[self.saved]] as “my amount.” Without self, the program couldn’t answer the question “whose?”
- [[add]] and [[left]] are **methods**: functions that live inside a thing. You’ve already used them: [[word.lower()]], [[prices.append()]]. A string and a list are objects too.
- [[raise]] means “raise the alarm”: stop and report an error. The jar protects its own rule.
${fig.scene({ h: 190, cap: 'One blueprint, separate memory for each', i: [['t', 165, 15, 'class Jar (blueprint)'], ['b', 95, 24, 140, 50, '', 'be'], ['t', 165, 44, 'goal, saved'], ['t', 165, 64, 'add(), left()'], ['v', 130, 74, 84, 108, '', 1], ['v', 200, 74, 246, 108, '', 1], ['b', 20, 110, 126, 54, '', 'bf'], ['t', 83, 132, 'goal 120000'], ['t', 83, 152, 'saved 25000'], ['b', 184, 110, 126, 54, '', 'bf'], ['t', 247, 132, 'goal 300000'], ['t', 247, 152, 'saved 0'], ['t', 83, 182, 'bike', 'middle', 'tk'], ['t', 247, 182, 'trip', 'middle', 'tk']] })}
**Where self goes.** You write [[bike.add(5000)]], with one number. But in the blueprint, add has two parameters. Python itself puts the thing before the dot in the place of self. So it’s the same as [[Jar.add(bike, 5000)]].

**When you only need a card.** Often a thing can’t do anything, it just stores fields. For that there’s a short form, a **dataclass**:
${C('expense.py', R`from dataclasses import dataclass

@dataclass
class Expense:
    title: str
    amount: int
    category: str = "Other"

a = Expense("Taxi", 1500, "Transport")
b = Expense("Gift", 7000)
print(a)
print(b.category, a.amount + b.amount)`, R`Expense(title='Taxi', amount=1500, category='Transport')
Other 8500`)}
The line with [[@]] says: “write the [[__init__]] and a nice printout for me.” Why is this better than a dictionary? A typo like [[a.amuont]] gives an error right away, and your editor will suggest the fields. The words [[str]] and [[int]] are hints for people and the editor. Python itself **doesn’t check** them when it runs: it’ll take [[Expense("Taxi", "1500")]] without a sound.

**When you don’t need a class.** One function, one calculation, nothing to remember between calls? Then a function is enough. A class pays off when you have memory, rules, and several things all at once.
${fig.table({ h: ['What you have', 'What to use'], r: [['calculate and forget', 'a function'], ['a card with fields', 'a dataclass'], ['fields and rules together', 'a regular class'], ['fields not known in advance', 'a dictionary']] })}
**A 30-minute exercise.** Give the jar a method [[take(amount)]] for taking money out. You can’t take more than there is, and you can’t take zero or a negative amount. Check yourself: after 20000 and 5000 we take 10000, so saved is 15000 and left is 105000. Trying to take 99999 gives a ValueError, and saved doesn’t change after that. Be sure to check that last part: a common mistake is to subtract first and check later.`,
    rule: R`A class is a blueprint, an object is a thing. [[__init__]] sets the thing up, self means “me,” and a method is a function inside. Use a dataclass for a card and a function for a calculation. A list in the class body is shared by everyone.`,
    ex: [
      { q: 'I call [[jar.add(500)]], and Python says I gave 2 arguments but it takes 1. I only gave one!', s: [`Let’s repeat it:${C('noself.py', R`class Jar:
    def add(amount):
        print("Adding", amount)

jar = Jar()
jar.add(500)`, R`Traceback (most recent call last):
  File "noself.py", line 6, in <module>
    jar.add(500)
    ~~~~~~~^^^^^
TypeError: Jar.add() takes 1 positional argument but 2 were given`)}`, 'The first argument is the thing itself, jar. Python slipped it in quietly. The second is 500.', 'There’s only one spot in the blueprint. Someone forgot self.', 'The cure: [[def add(self, amount):]].'], a: 'One more than you gave? Check whether self is there' },
      { q: 'You made a list of purchases in a class, and two people ended up sharing it. Why?', s: [`Look at where the list is:${C('sharedlist.py', R`class Person:
    items = []

    def __init__(self, name):
        self.name = name

ira = Person("Ira")
oleg = Person("Oleg")
ira.items.append("tea")
print(oleg.items)`, R`['tea']`)}`, 'It’s written on the blueprint itself, outside [[__init__]]. One blueprint, one list.', 'What belongs to each one is created inside [[__init__]]: [[self.items = []]]. It runs for every new thing.', 'It’s a cousin of the mistake with an empty default list in functions. The idea is the same: when and how many times is the list created?', 'A dataclass helps here: it complains about [[items: list = []]] right away and asks you to write it differently.'], a: 'Create what’s personal in __init__, leave only what’s shared on the blueprint' },
      { q: 'You came across [[class BonusJar(Jar):]] in AI-written code. What do the parentheses mean?', s: ['“Take everything from Jar and change what’s below.” This is called **inheritance**.', `A jar that adds an extra tenth to every deposit:${C('bonus.py', R`class Jar:
    def __init__(self):
        self.saved = 0

    def add(self, amount):
        self.saved = self.saved + amount

class BonusJar(Jar):
    def add(self, amount):
        super().add(amount + amount // 10)

jar = BonusJar()
jar.add(5000)
print(jar.saved)`, R`5500`)}`, 'BonusJar has no [[__init__]] of its own, so it uses the one from Jar. But add is its own.', '[[super()]] means “the way the parent does it”: put the money in as usual, only we’ve made the amount bigger.', 'You need to be able to read this, because many libraries are built on inheritance. Don’t stack three or more levels of classes yourself, though. You’ll be the first to get lost.'], a: 'The parentheses after a class name say what it’s based on' },
      { q: 'I asked AI for a discount calculation and got a class DiscountCalculator with a single method, calculate. Should I keep it?', s: ['Ask: what does it remember between calls? Nothing.', 'How many of these things exist at once? One.', 'Are there rules to protect? No, just one formula.', 'Three times “no” means it’s the function [[discount(price, percent)]] in fancy packaging. Two lines in place of ten, and it’s easier to test.', 'Say just that: “rewrite this as a regular function, the class doesn’t store anything here.”'], a: 'No memory, no class' }
    ],
    tog: [{ q: 'A library lends out books. One book must never be lent to two people. Let’s design a class called Book.', st: [
      { q: 'What should each book remember?', opts: ['Its title and who has it now', 'A list of all the city’s readers', 'Only its own title, and that’s it'], h: 'How do you tell whether it’s free?', s: 'A field [[holder]]: a name, or None if it’s on the shelf. Without it there’s nothing to check the rule against, and a book has no use for all the city’s readers.' },
      { q: 'Where should the “already lent out” check go?', opts: ['Inside the method [[give]]', 'In every place that lends books', 'In the text on the lend button'], h: 'Remember delivery written in three places?', s: 'The book protects its own rule. No matter how many buttons and bots lend it out, there’s no way around the check.' },
      { q: 'What’s the right order inside [[give(self, name)]]?', opts: ['Check, then write the name down', 'Write the name down, then check', 'Order doesn’t matter, same result'], h: 'What’s left in the field if the check fails?', s: 'Write first, and you’ll overwrite the real holder, with the error coming only after that. Doubt first, change later.' },
      { q: 'There’s [[a = Book("The Path of Abai")]] and [[b = Book("The Path of Abai")]]. We lent out a. What about b?', opts: ['It’s free: that’s another copy', 'Lent out too: the title is the same', 'An error: that book already exists'], h: 'How many things were made from the blueprint?', s: 'There are two books, and each has its own memory. It’s like real life: two copies on the shelf, and someone took one.' } ], end: `It came out short:${C('book.py', R`class Book:
    def __init__(self, title):
        self.title = title
        self.holder = None

    def give(self, name):
        if self.holder is not None:
            raise ValueError(f"Already lent to {self.holder}")
        self.holder = name

a = Book("The Path of Abai")
a.give("Ira")
try:
    a.give("Oleg")
except ValueError as error:
    print(error)
print(a.holder)`, R`Already lent to Ira
Ira`)}Oleg was turned down, and the book is still in Ira’s name.` }],
    oops: ['Forgetting self in a method’s description or before a field. Without self, [[saved = 5]] is a temporary box that will disappear.', 'Putting an empty list right in the class body. Everyone will end up sharing it.', 'Changing fields from outside and bypassing the rules: [[bike.saved = -100]]. Python will let you. Agree to make changes only through methods.', 'Building a class where a function would do. More lines doesn’t mean more order.'],
    cmp: 'A class and an object are a cookie cutter and a cookie. There’s one cutter and many cookies, and biting one doesn’t mean biting them all. Methods are what each one can do. Where the comparison breaks down: a cookie has nothing to do with the cutter anymore, but an object remembers its class, and a fixed method starts working for all the objects at once.',
    life: ['**You’re already surrounded by objects.** A date, a file, a string, a site’s answer. A dot after a name almost always means “ask this thing to do something.”', '**A Telegram bot, a game, a button.** Libraries give you a ready blueprint, and you create your own things from it.', '**Editor hints.** Type a name and a dot, and wait: a list of what the thing can do will drop down.', '**Asking AI.** “Put the ‘can’t go below zero’ rule inside the class, not in the places that call it. Show me a test that tries to break it.”'],
    teach: { say: 'There’s one blueprint for a robot, and three robots were built from it. All of them can walk and talk, but each has its own name and its own battery level. One runs out, and the others go on walking.', ask: ['What is self if a robot says “my battery is at 40”?', 'It’s the word “my.” All the robots say the same phrase from the blueprint, but each one is talking about itself.'], do: 'Draw a blueprint for a pet: the fields “name” and “fullness,” and the methods “feed” and “play.” The rule: fullness goes from 0 to 10. Everyone takes a card and makes their own pet from the blueprint. Give commands like “Rex.feed(3)”. Anyone who goes over ten says “error” and changes nothing. Then give a command without a name, just “feed(3)”: you’ll see right away what self is for.' },
    tasks: [
      { q: 'How is an object different from a class?', opts: ['A class is a blueprint, an object is built from it', 'A class stores numbers, an object stores text', 'A person writes a class, Python writes an object'], h: 'The cutter and the cookie.', s: 'One class can make many objects, and each has its own memory. Both can store anything at all.' },
      { q: 'When does [[__init__]] run?', opts: ['Every time an object is created', 'Once, when the program starts', 'When someone calls it by name'], h: '[[Jar(120000)]].', s: 'You wrote Jar with parentheses, and Python called it by itself. For the second jar it’ll call it again.' },
      { q: '[[bike.add(5000)]]. What ends up in self?', opts: ['bike', '5000', 'Jar', 'None'], h: 'What’s before the dot?', s: 'Python puts the thing before the dot there. 5000 goes into amount.' },
      { q: 'The goal is 50,000. We put in 20,000 and then 35,000. What does [[left()]] from the lesson return?', ph: 1, a: 0, u: 'tenge', v: Math.max(0, 50000 - 20000 - 35000), h: 'It has [[max(0, …)]] in it.', s: 'We’ve saved 55,000, more than the goal. The difference is minus 5,000, but max won’t let it go below zero.' },
      { q: 'The class body says [[tags = []]]. What will two objects have?', opts: ['One list shared by both of them', 'A separate list for each of them', 'An error when creating the second'], h: 'How many times was the list created?', s: 'The list was created once, along with the blueprint. What’s personal is created in [[__init__]] through self.' },
      { q: 'You need to store cards: name, price, quantity. There are no rules. What do you use?', opts: ['A dataclass', 'A class with inheritance', 'Three separate lists'], h: 'Only fields.', s: 'A dataclass is shorter and catches typos in field names. Three lists will end up with different lengths one day. Remember zip?' },
      { q: '[[Expense("Taxi", "1500")]], while the description says [[amount: int]]. What will Python do?', opts: ['Accept the text and say nothing', 'Stop with an error about the type', 'Turn the text into a number itself'], l: 2, h: 'Who are those words written for?', s: 'The words str and int are written for people, the editor, and separate checking programs. Python doesn’t check them when it runs, so you have to convert to a number on the way in.' },
      { q: 'Which of these is better solved with a function, without a class?', opts: ['Converting kilometers to miles', 'Keeping score in a two-player game', 'Remembering who took which book'], h: 'Where is there nothing to remember?', s: 'Converting: a number goes in, a number comes out. A score and books remember a state, so a class fits there.' },
      { q: 'Why does the “can’t go below zero” check go inside the method and not before each call?', opts: ['So nobody can forget it', 'So the program runs faster', 'So you don’t have to write self'], h: 'The delivery rule in three places.', s: 'Inside, there’s one check for everyone. If it goes before the calls, someone will skip it one day, and a negative number will get into the data.' }
    ],
    src: [['Python tutorial: classes', 'https://docs.python.org/3/tutorial/classes.html']] });

  T({ id: 'p6proekt', st, s: S4, t: 'Mini project: expense breakdown', need: ['p6fail', 'p6data', 'p6klass'], goal: 'Build a real program from the whole section: a table in, a clear report out, and proof that not a single row got lost.',
    say: R`
“Where did the money go?” It’s a simple question, but the answer is spread over a hundred rows. Today we’re building a program that answers it in a second. You’ve already held all the parts in your hands: a dictionary, functions, CSV, dates, a dataclass. All that’s left is to put them together.

**First, a plan in words.**
${fig.flow({ s: ['Get: read the table, turn text into dates and numbers', { t: 'Don’t throw strange rows away, write down their numbers', k: 'me' }, 'Calculate: pick a month, add up by category', 'Show: a table, shares, bars', { t: 'Check: good plus strange equals everything', k: 'ok' }] })}
Each step gets its own file. That makes it easier to find things and to test. Put them all in one folder. (In Colab it’s easier to paste everything into one cell in order and remove the import lines for your own files.)

**The data.** It has two spoiled rows on purpose:
${C('expenses.csv', R`date,title,category,amount
2026-11-28,Groceries,Food,9200
2026-12-01,Groceries,food,8400
2026-12-02,Taxi,Transport,1500
2026-12-05,Cafe,Food,3600
2026-12-06,Taxi,Transport,
2026-12-09,Lamp,Home,6900
2026-12-12,Movies,Leisure,2000
2026-12-15,Groceries,Food ,11200
2026-12-40,Bus,Transport,120`)}
**File 1. Get.**
${C('load.py', R`import csv
from dataclasses import dataclass
from datetime import date

@dataclass
class Expense:
    day: date
    title: str
    category: str
    amount: int

def make(row):
    return Expense(
        day=date.fromisoformat(row["date"]),
        title=row["title"].strip(),
        category=row["category"].strip().capitalize(),
        amount=int(row["amount"]),
    )

def load(path):
    good, bad = [], []
    with open(path, encoding="utf-8-sig", newline="") as f:
        for number, row in enumerate(csv.DictReader(f), 2):
            try:
                good.append(make(row))
            except ValueError:
                bad.append(number)
    return good, bad`)}
[[make]] turns one row of the table into a card. [[fromisoformat]] reads a date written as year-month-day. [[capitalize]] makes the first letter big and the rest small, so “food” and “Food ” merge into “Food”. If the conversion fails, [[except]] catches the ValueError and writes down the **line number**. We count from 2 because the first line of the file is the headers. If a row is missing not just the amount but a whole column, you’ll get None, and then the error is a TypeError. For tables like that, catch both: [[except (ValueError, TypeError)]].

**File 2. Calculate.**
${C('count.py', R`def in_month(rows, year, month):
    return [r for r in rows
            if (r.day.year, r.day.month) == (year, month)]

def by_category(rows):
    totals = {}
    for r in rows:
        totals[r.category] = totals.get(r.category, 0) + r.amount
    return totals`)}
[[in_month]] keeps the rows whose year and month match the ones you want. [[by_category]] is the familiar counting with envelopes.

**File 3. Show and run.** The line [[from load import load]] means “from the file load.py next to me, take the function load.”
${C('main.py', R`from count import by_category, in_month
from load import load

def show(totals):
    whole = sum(totals.values())
    pairs = sorted(totals.items(),
                   key=lambda p: p[1], reverse=True)
    for name, amount in pairs:
        share = round(amount * 100 / whole)
        bar = "#" * (share // 5)
        print(f"{name:<10}{amount:>7}{share:>4}% {bar}")
    print(f"{'Total':<10}{whole:>7}")

good, bad = load("expenses.csv")
december = in_month(good, 2026, 12)
show(by_category(december))

print("Rows read:", len(good) + len(bad))
print("Check these lines by hand:", bad)`, R`Food        23200  69% #############
Home         6900  21% ####
Leisure      2000   6% #
Transport    1500   4%
Total       33600
Rows read: 9
Check these lines by hand: [6, 10]`)}
Text multiplied by a number repeats. That’s where the bars come from: one hash sign for every 5 percent. But the most important line here is the last one. The program honestly tells you what it did **not** count. Open the file at lines 6 and 10: a missing amount, and December 40.

**The test.** The calculating functions don’t read files, so you can test them with three asserts:
${C('check.py', R`from datetime import date
from count import by_category, in_month
from load import Expense

rows = [
    Expense(date(2026, 12, 1), "a", "Food", 100),
    Expense(date(2026, 12, 31), "b", "Food", 50),
    Expense(date(2027, 1, 1), "c", "Home", 7),
]
assert by_category(rows) == {"Food": 150, "Home": 7}
assert len(in_month(rows, 2026, 12)) == 2
assert by_category([]) == {}
print("The math is right")`, R`The math is right`)}
**A 30-minute exercise.** Run the project as it is and compare the output. Fix the two spoiled rows in the CSV: make the amount 1800 and the date December 14. Check yourself: “Total” becomes 35520, and the list of strange lines is empty. Then add one more thing on top, your choice: the most expensive purchase, totals by month, or saving the report to report.csv.`,
    rule: R`Get, calculate, show, check: each step has its own function. Clean and convert on the way in. Don’t hide strange rows, name them by number. Keep the math separate from files, and it’ll be easy to test.`,
    ex: [
      { q: 'The percentages in the report add up to 101. Is that a mistake?', s: [`Let’s look at two small sets of purchases:${C('percent.py', R`for parts in ([1, 1, 1], [2, 2, 3]):
    whole = sum(parts)
    shares = [round(p * 100 / whole) for p in parts]
    print(shares, sum(shares))`, R`[33, 33, 33] 99
[29, 29, 43] 101`)}`, 'Each share was rounded separately, and the sum slid by one, now down, now up. The money itself is all there.', 'You see this under charts in the news too. The usual note is “may not add up to 100% due to rounding.”', 'For further math, use the amounts, not the rounded percentages.'], a: 'Fine for showing, not for calculating' },
      { q: 'I want to compare this month with the last one: what went up? How do I add that?', s: [`You already have by_category, so call it twice. Then all that’s left is to compare two dictionaries:${C('compare.py', R`old = {"Food": 21000, "Transport": 5200}
new = {"Food": 23200, "Transport": 1500, "Home": 6900}

for name in sorted(set(old) | set(new)):
    diff = new.get(name, 0) - old.get(name, 0)
    print(f"{name:<10}{diff:>+7}")`, R`Food        +2200
Home        +6900
Transport   -3700`)}`, 'A [[set]] is a collection of keys with no repeats, and the bar [[|]] combines two sets. That way you don’t lose a category that’s there in only one of the months.', 'The plus in [[:>+7]] asks for the sign to be shown.', 'The old functions weren’t touched. That’s your reward for keeping the math separate.'], a: 'A new question for the data is a new function, not a change to an old one' },
      { q: 'A service gave you the table in another form: amounts like “1 500,00”, dates like “05.12.2026”, a semicolon as the separator. Do you rewrite everything?', s: ['Only the input changes. The math and the display work with cards and don’t care where those came from.', `You need two small translator functions:${C('foreign.py', R`from datetime import datetime

def to_tenge(text):
    clean = text.replace("\u00a0", "").replace(" ", "")
    return round(float(clean.replace(",", ".")))

def to_day(text):
    return datetime.strptime(text.strip(), "%d.%m.%Y").date()

print(to_tenge("1 500,00"), to_tenge("-12 000,50"))
print(to_day("05.12.2026"))`, R`1500 -12000
2026-12-05`)}`, 'The character [[\\u00a0]] is a non-breaking space. It looks like an ordinary one, but to a program it’s different, and it often turns up in amounts.', 'Here rounding throws away the tiyn, which is good enough for a report at home. For real accounting, keep tiyn as a whole number.', 'In [[DictReader]], add [[delimiter=";"]] and your own column names.'], a: 'Translate a foreign format into your own on the way in. Inside the program there’s only one' },
      { q: 'I want AI to help me improve the program. Should I send it my expense table?', s: ['To change the code, it doesn’t need real data. It needs its **shape**: the headers and two or three made-up rows.', 'A real table shows where you go, what you’re being treated for, and who you send money to. Sometimes it has other people’s names too.', 'Describe the task like this: “here are the headers and an example, here’s the code, here’s the output. Add limits by category. Don’t touch the reading part. The tests in check.py must pass.”', 'When you get the code, first run check.py, then main.py on the practice file, and only then on your own.'], a: 'The shape and made-up rows are enough for AI. Keep the contents to yourself' }
    ],
    tog: [{ q: 'Let’s add limits: no more than 20,000 a month on food, and 5,000 on transport. The program should warn you.', st: [
      { q: 'How should we store the limits?', opts: ['A dictionary: category and amount', 'A list of two numbers in a row', 'Two if conditions inside show'], h: 'A name and a value.', s: '[[limits = {"Food": 20000, "Transport": 5000}]]. To add a third limit you add a pair, and the code doesn’t change. With two ifs you’d have to edit the function.' },
      { q: 'Where do we calculate the overspending?', opts: ['In a new function next to by_category', 'Inside load while it’s reading the file', 'Inside make for every single row'], h: 'Get, calculate, show.', s: 'It’s a calculation. While reading, the total isn’t known yet: a limit applies to the whole month, not to one row.' },
      { q: 'You spent 23,200 on food. How far over the limit is that?', ph: 1, a: 3200, u: 'tenge', v: 8400 + 3600 + 11200 - 20000, h: 'Subtract the limit.', s: '23,200 minus 20,000 is 3,200.' },
      { q: 'The “Home” category has no limit. How do we avoid a crash?', opts: ['Loop over the limits, not over the totals', 'Give “Home” a limit that’s equal to zero', 'Delete the “Home” category from all expenses'], h: 'Which categories do we care about at all?', s: 'We go over the limits and take [[totals.get(name, 0)]]. A zero limit would shout about every light bulb.' } ], end: `And here’s the whole addition:${C('limits.py', R`def over(totals, limits):
    result = {}
    for name, limit in limits.items():
        extra = totals.get(name, 0) - limit
        if extra > 0:
            result[name] = extra
    return result

limits = {"Food": 20000, "Transport": 5000}
totals = {"Food": 23200, "Transport": 1500, "Home": 6900}
print(over(totals, limits))
assert over({"Food": 20000}, limits) == {}`, R`{'Food': 3200}`)}The last line tests the boundary: hitting the limit exactly isn’t overspending yet.` }],
    oops: ['Writing everything in one piece. In a week you won’t be able to tell the reading from the math.', 'Skipping spoiled rows silently. The report looks nice, but the taxi isn’t in it.', 'Testing the program on your own big file. Start with nine rows where you know the answer.', 'Putting your real expenses in the code folder and publishing it on GitHub. Keep data separate, or list the file in .gitignore.'],
    cmp: 'A project is like a kitchen: bring in the food, wash and chop it, cook it, serve it. A rotten tomato gets set aside and mentioned, not chopped into the salad. Where the comparison breaks down: a dish is cooked from scratch every time, but a program, once built, will cook the same thing a thousand times, along with the mistake, if there’s one in it.',
    life: ['**The same plan for everything.** Orders, attendance, meter readings, a car’s mileage. The column names change, but “get, calculate, show, check” stays.', '**Once a month.** Download the table, run the program, look at the strange lines. Five minutes instead of a whole evening.', '**Next, if you like.** Saving the report as CSV for Excel, a chart, sending it to your own chat on a schedule. Each one is a new small function.', '**Your portfolio.** A project like this, with made-up data, tests, and half a page of description, says more about you than a course certificate.'],
    teach: { say: 'A big program isn’t written all at once. It’s put together from small ones, like an assembly line: one brings things in, another calculates, a third shows the result. If something breaks, you can see right away at which station.', ask: ['Why should a program tell you about the rows it didn’t understand, and not just skip them?', 'Otherwise we’d trust the total, and something’s missing from it. An honest “I didn’t understand two rows” is better than a pretty but wrong number.'], do: 'Play assembly line with three people. The first reads cards that say “purchase, amount” and sets the unclear ones aside. The second sorts them into categories and adds them up. The third draws bars: one square for every thousand. Before you start, slip in a card with no amount and a card with the price “a lot.” At the end, count the cards: are they all there?' },
    tasks: [
      { q: 'Why split a program into “get,” “calculate,” and “show”?', opts: ['Each part is easier to test and swap', 'Python reads small files much faster', 'Otherwise the program won’t even run'], h: 'What did we have to change when the table’s format changed?', s: 'If the table’s format changes, you fix only the reading part. And the math, with no files in it, can be tested with three asserts. It has no effect on starting or on speed.' },
      { q: 'The program found a row with no amount. What’s better?', opts: ['Write down its number and show a person', 'Put a zero there and go on counting', 'Skip it, since there’s only one of them'], h: 'Who knows how much that taxi cost?', s: 'Only a person knows how much that taxi cost. A zero and a skip both give a wrong total, and nobody will find out.' },
      { q: 'A file has a header line and 9 lines of data. 7 are good. How many numbers should be in the bad list?', ph: 1, a: 2, u: '', v: 9 - 7, h: 'Don’t count the header.', s: 'Good and strange together make 9. So there are two strange ones.' },
      { q: 'Why does the line numbering in [[load]] start at 2?', opts: ['The first line of the file has the headers', 'Python starts counting lines from two', 'The first line of data is always spoiled'], h: 'Open the CSV in an editor that shows line numbers.', s: 'This way the number in the report matches the number in the file and in Excel, and you’ll find the line right away.' },
      { q: 'Food is 23,200 out of 33,600 for the month. What percentage is that, to the nearest whole number?', ph: 1, a: 23200 * 100 / 33600, eps: 0.6, u: '%', v: 23200 / 336, h: '23200 * 100 / 33600.', s: 'It’s a little over 69. Compare it with the report in the lesson.' },
      { q: 'What does [["#" * 4]] make?', opts: ['The string ####', 'The number 4', 'A type error', 'A list of 4 hash signs'], v: '#'.repeat(4) === '####', h: 'Multiplying text.', s: 'The text gets repeated four times. That’s how the bars are drawn.' },
      { q: 'A refund was added to the table: minus 33,600. The month’s total became zero. What happens in [[show]]?', opts: ['It crashes: dividing by zero', 'It shows 0 percent for all', 'It shows 100 percent for all'], l: 2, h: 'What does whole equal?', s: 'A ZeroDivisionError. Count refunds separately, or check whole before you divide. Ask yourself this before life asks you.' },
      { q: 'You want to count “Cafe” and “Food” together. Where does that rule go?', opts: ['In make, where categories get cleaned', 'In show, where the bars get printed', 'In the table, by hand every month'], h: 'Where does the data take on our own format?', s: 'On the way in: a dictionary of replacements, and from then on it’s “Food” everywhere. In show it’s too late, the totals are already separate. By hand, you’ll forget.' },
      { q: 'What should you show AI so it can extend the program?', opts: ['The code, headers, and made-up rows', 'The full expense table for a year', 'Only the words “make it better”'], h: 'The contents or the shape?', s: 'For code, what matters is the shape of the data. Your real expenses say too much about you, and without the code and a goal, AI will have to guess.' }
    ],
    src: [['Python: the csv module', 'https://docs.python.org/3/library/csv.html'], ['Python: the datetime module', 'https://docs.python.org/3/library/datetime.html'], ['Python tutorial: classes and dataclasses', 'https://docs.python.org/3/tutorial/classes.html']] });
}
