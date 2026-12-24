{
  const { num, eq, sci } = M, st = 'f1', s = 'Tools';
  const same = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(Math.abs(a), Math.abs(b), 1e-300);

  F({ id: 'fvel', st, s, t: 'Physical quantities', need: ['desyat'], goal: 'Learn what physics measures and why a number without a unit means nothing.',
    say: R`
Imagine a friend texts you, “I’ll be there in 10.” Ten minutes? Hours? Days? A number without a unit is useless. All of physics rests on this simple idea.

**A physical quantity** is something you can measure: length, time, mass, speed, temperature. It always has two parts: a **number** and a **unit**.
$$\text{table length}=1.5\ \text{m}$$
A unit is a standard you compare things with. “1.5 m” means that one meter fits along the table one and a half times.

**To measure** something is to find out how many times the unit fits into it.

**Every quantity has its own letter.** It’s a shorthand that saves you from writing out words. The letter usually comes from a Latin or English word: $t$ for time, $v$ for velocity, $m$ for mass.
${fig.table({ h: ['Quantity', 'Letter', 'SI unit'], r: [['length, distance', '$l$, $s$', 'meter, m'], ['time', '$t$', 'second, s'], ['mass', '$m$', 'kilogram, kg'], ['speed', '$v$', 'meter per second, m/s'], ['force', '$F$', 'newton, N'], ['energy', '$E$', 'joule, J'], ['temperature', '$T$', 'kelvin, K']] })}
**What SI is.** Every country used to have its own cubits and pounds. Then people agreed on one set of units for everyone. It’s called **SI**, the International System of Units. The main ones are the meter, the kilogram, and the second.

**Why this matters to you.** Almost every formula in a textbook works when everything you plug in is in SI units. So the first step in any problem is to convert everything to meters, kilograms, and seconds.

**What you can add.** Only the same kind of quantity in the same units. $2\text{ m}+30\text{ cm}$ is not 32. First $2\text{ m}=200\text{ cm}$, then $200+30=230$ cm. And you can’t add meters to seconds at all: they’re different things.`,
    rule: R`Quantity = number + unit. SI: meter (m), kilogram (kg), second (s). You can only add values in the same units.`,
    ex: [
      { q: 'In $m=70$ kg, find the quantity, the number, and the unit.', s: ['The letter $m$ tells you **what** was measured: mass.', 'The number 70 tells you **how many** units there are.', '“kg” tells you **what it was measured in**: kilograms.', 'Read it all together: the mass is seventy kilograms.'], a: 'mass, 70, kilogram', v: true },
      { q: 'Add 2 m and 30 cm.', s: ['The units are different, so you can’t add the numbers right away.', 'Switch to one unit. There are 100 centimeters in a meter, so 2 m is 200 cm.', 'Now the units match: $200+30=230$ cm.', 'In meters that’s $230\\div 100=2.3$ m.'], a: '230 cm, or 2.3 m', v: 2 * 100 + 30 === 230 },
      { q: 'A lesson lasts 45 minutes. How many seconds is that?', d: ['$t=45$ min', 'find $t$ in seconds'], s: ['There are 60 seconds in one minute.', 'We have 45 minutes with 60 seconds in each, so we multiply.', '$t=45\\cdot 60=2700$ s.', 'Common sense check: a second is small, so there should be far more seconds than minutes. And there are.'], a: '2700 s', v: 45 * 60 === 2700 },
      { q: 'A sack of flour weighs 50 kg, and a bag weighs 2000 g. How many times heavier is the sack?', s: ['You can only compare in the same unit. Convert the bag to kilograms: $2000\\div 1000=2$ kg.', '“How many times heavier” means division: $50\\div 2=25$.', 'If we had forgotten to convert, we’d get $50\\div 2000=0.025$. That would make the sack lighter than the bag. Nonsense like that is a clear hint: check your units.'], a: '25 times', v: 50 / (2000 / 1000) === 25 },
      { q: 'A cyclist rides for 1.5 hours, then for another 20 minutes. How many seconds is the whole ride?', d: ['$t_1=1.5$ h', '$t_2=20$ min', 'find $t$ in seconds'], s: ['Convert each part to seconds separately.', 'An hour has $60\\cdot 60=3600$ seconds. So $t_1=1.5\\cdot 3600=5400$ s.', '$t_2=20\\cdot 60=1200$ s.', 'Now the units match and we can add: $t=5400+1200=6600$ s.'], a: '6600 s', v: 1.5 * 3600 + 20 * 60 === 6600 }
    ],
    tog: [{ q: 'A board is 3 m long. Someone saws off an 80 cm piece. How many meters are left?', st: [
      { q: 'Convert 80 cm to meters.', a: 0.8, u: 'm', h: 'There are 100 centimeters in a meter. A meter is bigger than a centimeter, so the number in meters will be smaller.', s: '$80\\div 100=0.8$ m.', v: 80 * 0.01 },
      { q: 'What do you need to do to find what’s left?', opts: ['Subtract 0.8 from 3', 'Add 3 and 0.8', 'Divide 3 by 0.8'], h: 'A piece was cut off, so the board got shorter.', s: 'Something was cut off, so we subtract.' },
      { q: 'Work out what’s left.', a: 2.2, u: 'm', h: '$3-0.8$', s: '$3-0.8=2.2$ m.', v: (300 - 80) / 100 }], end: 'The order is always the same: one unit, then the calculation, then a look at the answer. 2.2 m is less than three, so it all makes sense.' }],
    oops: ['Adding meters to centimeters: $2+30=32$. Get to one unit first, then calculate.', 'Writing an answer without a unit. “The speed is 20” isn’t an answer: 20 m/s and 20 km/h differ by a factor of 3.6.', 'Mixing up a letter and a unit. The $m$ in a formula is mass, but the “m” after a number is meters.'],
    gen: [
      r => { const a = r.i(2, 90); return { q: `How many seconds are in ${a} min?`, a: a * 60, u: 's', h: 'There are 60 seconds in a minute.', s: `$${a}\\cdot 60=${a * 60}$ s.`, v: a / (1 / 60) }; },
      r => { const a = r.i(1, 9), b = r.i(5, 95); return { q: `Add ${a} m and ${b} cm. Give the answer in meters.`, a: a + b / 100, u: 'm', h: 'Convert the centimeters to meters: divide by 100.', s: `$${b}\\div 100=${num(b / 100)}$ m, $${a}+${num(b / 100)}=${num(a + b / 100)}$ m.`, v: (a * 100 + b) / 100 }; },
      r => { const a = r.i(2, 9), b = r.p([100, 200, 250, 400, 500]); return { q: `How many times heavier is ${a} kg than ${b} g?`, a: a * 1000 / b, u: 'times', h: 'Convert to grams, then divide.', s: `${a} kg is ${a * 1000} g. $${a * 1000}\\div ${b}=${num(a * 1000 / b)}$.`, v: a / (b / 1000), l: 2 }; },
      r => { const h = r.i(1, 5), m = r.i(1, 11) * 5; return { q: `A train traveled for ${h} h ${m} min. How many seconds is that?`, a: h * 3600 + m * 60, u: 's', h: 'An hour is 3600 s, a minute is 60 s. Convert each part separately, then add.', s: `$${h}\\cdot 3600+${m}\\cdot 60=${h * 3600}+${m * 60}=${h * 3600 + m * 60}$ s.`, v: (h * 60 + m) * 60, l: 2 }; }
    ],
    tasks: [
      { q: 'Which of these is a physical quantity?', opts: ['Mass', 'Kilogram', 'Beauty', 'Scale'], h: 'A quantity is what you measure. A unit is what you measure it in.', s: 'Mass is what we measure, the kilogram is its unit, a scale is the instrument, and no instrument can measure beauty.' },
      { q: 'What is the SI unit of time?', opts: ['Second', 'Minute', 'Hour', 'Day'], h: 'SI is built on the meter, the kilogram, and the…', s: 'In SI, time is measured in seconds.' },
      { q: 'How many kilograms are in 4.5 metric tons?', a: 4500, u: 'kg', h: 'A metric ton is 1000 kg.', s: '$4.5\\cdot 1000=4500$ kg.', v: 4.5 / 0.001 },
      { q: 'A 6 m rope was cut into pieces 40 cm long. How many pieces are there?', a: 15, u: 'pcs', h: 'Convert 6 m to centimeters.', s: '6 m is 600 cm. $600\\div 40=15$.', v: 6 / 0.4, l: 2 },
      { q: 'How many seconds are in a day?', a: 86400, u: 's', h: '24 hours, with 3600 s in each.', s: '$24\\cdot 3600=86400$ s.', v: 24 * 60 * 60, l: 2 },
      { q: 'A tiler lays 30 cm tiles in a row 4.5 m long. How many tiles are in the row?', a: 15, u: 'pcs', h: 'Put both lengths in the same unit.', s: '4.5 m is 450 cm. $450\\div 30=15$ tiles.', v: 4.5 / 0.3, l: 2 },
      { q: 'A faucet drips one 0.05 g drop every second. How many kilograms of water leak out in a day?', a: 4.32, u: 'kg', h: 'First find how many seconds are in a day. Then convert grams to kilograms.', s: '$24\\cdot 3600=86400$ s. $86400\\cdot 0.05=4320$ g, which is 4.32 kg.', v: 24 * 3600 * 5e-5, l: 3 }
    ] });

  F({ id: 'fpristav', st, s, t: 'Prefixes: kilo, milli, micro', need: ['fvel', 'stepen'], goal: 'Convert kilometers, milligrams and microseconds without rote learning.',
    say: R`
Writing “it’s 1,200,000 m to Astana” is awkward. So we attach a prefix to the unit, and the prefix stands for a multiplier.

**Kilo** means “thousand.” A kilometer is a thousand meters, a kilogram is a thousand grams, a kilowatt is a thousand watts. Learn one prefix, and you get dozens of units at once.
${fig.table({ h: ['Prefix', 'Symbol', 'Meaning', 'Example'], r: [['mega', 'M', 'million, $10^6$', '1 MW = 1,000,000 W'], ['kilo', 'k', 'thousand, $10^3$', '1 km = 1000 m'], ['centi', 'c', 'hundredth, $10^{-2}$', '1 cm = 0.01 m'], ['milli', 'm', 'thousandth, $10^{-3}$', '1 mm = 0.001 m'], ['micro', 'µ', 'millionth, $10^{-6}$', '1 µs = 0.000001 s']] })}
**The main trick.** A prefix is a number. Take it away and write the multiplier in its place:
$$5\ \text{km}=5\cdot 1000\ \text{m}=5000\ \text{m}$$
$$3\ \text{mm}=3\cdot 0.001\ \text{m}=0.003\ \text{m}$$
It’s that direct, symbol for symbol. We replaced “k” with “times 1000,” and the first “m” in “mm” with “times 0.001.”

**Which way to move the decimal point.** Ask yourself: did the unit get bigger or smaller?
- You switched to a **smaller** unit (km → m): you need more of them, so the number **goes up**.
- You switched to a **bigger** unit (mm → m): you need fewer of them, so the number **goes down**.

**Test it on a tape measure.** A finger is 15 mm thick. In meters that’s 0.015. The number is small because a meter is huge next to a finger. If you got 15,000 m, your finger would be 15 kilometers thick. The mistake jumps right out.

**Careful with the kilogram.** The main SI unit of mass already has a prefix: it’s the kilogram itself. To convert grams to kilograms, divide by 1000.`,
    rule: R`Replace the prefix with a number: M $=10^6$, k $=10^3$, c $=10^{-2}$, m $=10^{-3}$, µ $=10^{-6}$. Going to a smaller unit, the number goes up. Going to a bigger one, it goes down.`,
    ex: [
      { q: 'Convert 3.2 km to meters.', s: ['The prefix “k” is 1000. Write it as a number: $3.2\\cdot 1000$.', 'Multiplying by 1000 moves the decimal point three places to the right: 3200.', 'A meter is smaller than a kilometer, and the number went up. All good.'], a: '3200 m', v: 3.2 * 1000 === 3200 },
      { q: 'Convert 250 mg to grams, then to kilograms.', s: ['“Milli” is 0.001. So $250\\cdot 0.001=0.25$ g.', 'In other words, we divide by 1000.', 'Now grams to kilograms, so divide by 1000 again: $0.25\\div 1000=0.00025$ kg.', 'This is what a 250 mg pill weighs. In kilograms that’s almost nothing, so the number is tiny too.'], a: '0.25 g; 0.00025 kg', v: same(250e-6, 0.00025) },
      { q: 'A power plant produces 1.5 MW. How many kilowatts is that?', s: ['Go through the base unit and you won’t get lost. “M” is a million: $1.5\\cdot 1\\,000\\,000=1\\,500\\,000$ W.', 'Now to kilowatts: divide by 1000. $1\\,500\\,000\\div 1000=1500$ kW.', 'The shortcut: mega is exactly 1000 times bigger than kilo.'], a: '1500 kW', v: 1.5e6 / 1e3 === 1500 },
      { q: 'A camera flash lasts 500 µs. How many seconds is that?', s: ['“µ” is micro, one millionth: 0.000001.', '$500\\cdot 0.000001=0.0005$ s.', 'How to keep track of the zeros: a millionth has six decimal places. Move the decimal point in 500 six places to the left: 500 → 0.0005.', 'That’s half a thousandth of a second. In that time a hand or a face barely moves, so a flash photo comes out sharp.'], a: '0.0005 s', v: same(500e-6, 0.0005) },
      { q: 'Which is longer: 0.004 km or 390 cm?', s: ['Convert both to meters.', '$0.004\\cdot 1000=4$ m.', '$390\\div 100=3.9$ m.', '4 is more than 3.9.'], a: '0.004 km is longer', v: 0.004 * 1000 > 390 / 100 },
      { q: 'Wire 0.2 mm thick is wound in a coil with 150 turns, each touching the next. How long is the coil in meters?', d: ['$d=0.2$ mm', '$n=150$', 'find $l$ in meters'], s: ['The turns sit right next to each other, so their thicknesses add up. 150 times 0.2 mm: $l=150\\cdot 0.2=30$ mm.', 'Convert to meters: $30\\cdot 0.001=0.03$ m.', 'We could have converted the thickness first: $0.2$ mm is $0.0002$ m, and $150\\cdot 0.0002=0.03$ m. Same result.'], a: '0.03 m, or 3 cm', v: same(150 * 0.0002, 0.03) }
    ],
    tog: [{ q: 'Hair grows 0.35 mm a day. How many meters will it grow in 200 days?', st: [
      { q: 'How many millimeters will it grow in 200 days?', a: 70, u: 'mm', h: 'Each day adds 0.35 mm.', s: '$0.35\\cdot 200=70$ mm.', v: 200 * 35 / 100 },
      { q: 'What number replaces the prefix “milli”?', opts: ['0.001', '1000', '0.01', '0.000001'], h: 'Milli is a thousandth.', s: 'Milli means a thousandth: 0.001.' },
      { q: 'Write the answer in meters.', a: 0.07, u: 'm', h: '$70\\cdot 0.001$', s: '$70\\cdot 0.001=0.07$ m, or 7 cm.', v: 70 / 1000 }], end: 'That’s 7 centimeters in a bit over half a year. Sounds right: hair grows about a centimeter a month.' }],
    oops: ['Mixing up “M” and “m.” 1 MW is a million watts, but 1 mW is a thousandth of a watt. They differ by a factor of a billion.', 'Moving the decimal point the wrong way: 5 mm = 5000 m. Ask yourself if that can be real.', 'Thinking micro is a thousandth. A thousandth is milli, and micro is a thousand times smaller still.'],
    gen: [
      r => { const a = r.i(11, 99) / 10; return { q: `Convert ${num(a)} km to meters.`, a: a * 1000, u: 'm', h: 'Kilo is 1000.', s: `$${num(a)}\\cdot 1000=${num(a * 1000)}$ m.`, v: a / 0.001 }; },
      r => { const a = r.i(2, 950); return { q: `Convert ${a} mm to meters.`, a: a / 1000, u: 'm', h: 'Milli is a thousandth. Divide by 1000.', s: `$${a}\\div 1000=${num(a / 1000)}$ m.`, v: a * 1e-3 }; },
      r => { const a = r.i(2, 99) * 10; return { q: `Convert ${a} g to kilograms.`, a: a / 1000, u: 'kg', h: 'A kilogram is 1000 g, so the number will go down.', s: `$${a}\\div 1000=${num(a / 1000)}$ kg.`, v: a * 1e-3 }; },
      r => { const a = r.i(2, 90) * 10; return { q: `Convert ${a} µs to milliseconds.`, a: a / 1000, u: 'ms', h: 'Micro is a thousand times smaller than milli.', s: `There are 1000 microseconds in one millisecond. $${a}\\div 1000=${num(a / 1000)}$ ms.`, v: a * 1e-6 / 1e-3, l: 2 }; }
    ],
    tasks: [
      { q: 'How many meters are in 45 cm?', a: 0.45, u: 'm', h: 'Centi is a hundredth.', s: '$45\\div 100=0.45$ m.', v: 45 * 0.01 },
      { q: 'An electric kettle uses 2.2 kW. How many watts is that?', a: 2200, u: 'W', h: 'Kilo is 1000.', s: '$2.2\\cdot 1000=2200$ W.', v: 2.2e3 },
      { q: 'Put these in order from smallest to largest: 1 mm, 1 µm, 1 cm. Which comes first?', opts: ['1 µm', '1 mm', '1 cm'], h: 'Micro is a millionth.', s: 'A micrometer is a thousand times smaller than a millimeter.' },
      { q: 'The current is 350 mA. How many amperes is that?', a: 0.35, u: 'A', h: 'It doesn’t matter what an ampere is. The “m” is a thousandth.', s: '$350\\cdot 0.001=0.35$ A.', v: 350 / 1000 },
      { q: 'A power line carries 220 kV. How many volts is that?', a: 220000, u: 'V', h: 'Look at the prefix “k.”', s: '$220\\cdot 1000=220\\,000$ V.', v: 220e3 },
      { q: 'A pack of 500 sheets of paper is 5 cm thick. How thick is one sheet in millimeters?', a: 0.1, u: 'mm', h: 'Convert 5 cm to millimeters and divide by the number of sheets.', s: '5 cm is 50 mm. $50\\div 500=0.1$ mm.', v: 0.05 / 500 / 1e-3, l: 2 },
      { q: 'A mosquito weighs 2.5 mg. How many kilograms do 10,000 mosquitoes weigh?', a: 0.025, u: 'kg', h: 'Milligrams to grams, then to kilograms.', s: '$2.5\\cdot 10\\,000=25\\,000$ mg. That’s 25 g, or 0.025 kg.', v: 2.5e-6 * 1e4, l: 3 }
    ] });

  F({ id: 'fperevod', st, s, t: 'Converting km/h, cm², g/cm³', need: ['fpristav', 'ploshad4'], goal: 'Convert compound units without memorizing tables.',
    say: R`
Length is easy. But some units are made of several parts: km/h, cm², g/cm³. There’s one secret: **replace each part separately**.

**Speed.** A car is going 72 km/h. What does that mean? It covers 72 kilometers in one hour. Let’s replace the kilometers and the hour:
$$72\ \frac{\text{km}}{\text{h}}=\frac{72\cdot 1000\ \text{m}}{3600\ \text{s}}=20\ \frac{\text{m}}{\text{s}}$$
The kilometer became a thousand meters, and the hour became 3600 seconds. That’s the whole conversion.

**The shortcut.** $\frac{1000}{3600}=\frac{1}{3.6}$. So:
- km/h → m/s: **divide** by 3.6;
- m/s → km/h: **multiply** by 3.6.

The direction is easy to remember: a person walks at 5 km/h but covers only a little over a meter each second. So the number in m/s is smaller.

**Area.** How many square centimeters are in a square meter? Not 100. A square meter is a square 100 cm by 100 cm:
$$1\ \text{m}^2=100\cdot 100\ \text{cm}^2=10\,000\ \text{cm}^2$$
${fig.scene({ h: 150, i: [['b', 62, 14, 110, 110, '1 m²', 'be'], ['b', 62, 113, 11, 11, '', 'bf'], ['t', 117, 143, '100 cm'], ['t', 56, 72, '100 cm', 'end', 'tk'], ['t', 186, 60, '100 rows', 'start'], ['t', 186, 82, '100 in each', 'start'], ['t', 186, 118, '■ is 1 cm²', 'start', 'tkb']], cap: 'A square meter has 100 rows of 100 little squares. The one shown isn’t to scale' })}
**Volume** has three sides: $1\ \text{m}^3=100\cdot 100\cdot 100\ \text{cm}^3=1\,000\,000\ \text{cm}^3$. A liter is a cube 10 cm by 10 cm by 10 cm, so there are 1000 liters in a cubic meter.

**Density.** We replace both parts. For water it’s 1 g/cm³:
$$1\ \frac{\text{g}}{\text{cm}^3}=\frac{0.001\ \text{kg}}{0.000001\ \text{m}^3}=1000\ \frac{\text{kg}}{\text{m}^3}$$
So for g/cm³ → kg/m³, **multiply by 1000**.`,
    rule: R`km/h ÷ 3.6 = m/s. m/s · 3.6 = km/h. 1 m² = 10,000 cm². 1 m³ = 1000 L = 1,000,000 cm³. g/cm³ · 1000 = kg/m³.`,
    ex: [
      { q: 'Convert 90 km/h to m/s.', s: ['Write out each part: 90 km is $90\\cdot 1000=90\\,000$ m, and 1 h is 3600 s.', 'Divide meters by seconds: $90\\,000\\div 3600=25$ m/s.', 'Check with the shortcut: $90\\div 3.6=25$. It matches.'], a: '25 m/s', v: same(90 / 3.6, 25) },
      { q: 'A cheetah runs at 30 m/s. What is that in km/h?', s: ['Now we go the other way and multiply by 3.6: $30\\cdot 3.6=108$ km/h.', 'Why it works: it covers 30 m in a second, and 3600 times more in an hour: $30\\cdot 3600=108\\,000$ m, which is 108 km.', 'Faster than a car in the city. For a cheetah, that’s true.'], a: '108 km/h', v: 30 * 3.6 === 108 },
      { q: 'The sole of a shoe has an area of 180 cm². What is that in m²?', s: ['One square meter is 10,000 cm², not 100.', 'The unit got bigger, so we divide: $180\\div 10\\,000=0.018$ m².', 'Check the size: 0.018 m² is about a 12 by 15 cm sheet of paper. That’s close to a shoe sole.'], a: '0.018 m²', v: same(180e-4, 0.018) },
      { q: 'A tank holds 60 L of gasoline. How many cubic meters is that?', s: ['There are 1000 liters in a cubic meter.', '$60\\div 1000=0.06$ m³.', 'To go from liters to cubic meters, always divide by 1000. You’ll need this in every problem about liquids.'], a: '0.06 m³', v: same(60 / 1000, 0.06) },
      { q: 'The density of aluminum is 2.7 g/cm³. Convert it to kg/m³.', s: ['What the number means: a 1 cm³ cube weighs 2.7 g.', 'A cubic meter holds a million of these cubes. Together they weigh $2.7\\cdot 1\\,000\\,000=2\\,700\\,000$ g.', 'In kilograms: $2\\,700\\,000\\div 1000=2700$ kg.', 'So the density is 2700 kg/m³. In short, we multiplied by 1000.'], a: '2700 kg/m³', v: 2.7e6 / 1000 === 2700 },
      { q: 'Who is faster: a cyclist at 27 km/h or a runner at 8 m/s?', s: ['Put both in the same unit. Let’s use m/s.', '$27\\div 3.6=7.5$ m/s.', '$8>7.5$, so the runner is faster. Not by much, but without converting it would look the other way around.'], a: 'the runner', v: 8 > 27 / 3.6 }
    ],
    tog: [{ q: 'A room is 4 m by 3.5 m. The tiles are squares with 20 cm sides. How many tiles do you need?', st: [
      { q: 'Find the area of the floor.', a: 14, u: 'm²', h: 'Multiply the length by the width.', s: '$4\\cdot 3.5=14$ m².', v: 400 * 350 / 1e4 },
      { q: 'Find the area of one tile in square centimeters.', a: 400, u: 'cm²', h: '$20\\cdot 20$', s: '$20\\cdot 20=400$ cm².', v: 0.2 * 0.2 * 1e4 },
      { q: 'Convert the area of the tile to m².', a: 0.04, u: 'm²', h: 'There are 10,000 cm² in a square meter.', s: '$400\\div 10\\,000=0.04$ m².', v: 0.2 * 0.2 },
      { q: 'How many tiles do you need?', a: 350, u: 'pcs', h: 'Divide the area of the floor by the area of one tile.', s: '$14\\div 0.04=350$.', v: (4 / 0.2) * (3.5 / 0.2) }], end: 'Check it another way: 20 tiles fit along the 4 m side, and there are 17.5 rows along the 3.5 m side. $20\\cdot 17.5=350$. It matches.' }],
    oops: ['Converting area like length: 1 m² = 100 cm². Draw the square and count the rows: there are 100 of them, with 100 squares in each.', 'Multiplying a speed in km/h by 3.6 instead of dividing. Check yourself with a walker: 5 km/h is about 1.4 m/s, so the number went down.', 'Dividing g/cm³ by 1000 instead of multiplying. A cubic meter of water weighs a metric ton, 1000 kg. Use that as your anchor.'],
    gen: [
      r => { const v = r.i(2, 40); return { q: `Convert ${num(v * 3.6)} km/h to m/s.`, a: v, u: 'm/s', h: 'Divide by 3.6.', s: `$${num(v * 3.6)}\\div 3.6=${v}$ m/s.`, v: v * 3.6 * 1000 / 3600 }; },
      r => { const v = r.i(2, 60); return { q: `Convert ${v} m/s to km/h.`, a: v * 3.6, u: 'km/h', h: 'Multiply by 3.6.', s: `$${v}\\cdot 3.6=${num(v * 3.6)}$ km/h.`, v: v * 3600 / 1000 }; },
      r => { const a = r.i(2, 90) * 10; return { q: `Convert ${a} cm² to m².`, a: a / 1e4, u: 'm²', h: 'There are 10,000 cm² in a square meter.', s: `$${a}\\div 10\\,000=${num(a / 1e4)}$ m².`, v: a * 0.01 * 0.01, l: 2 }; },
      r => { const a = r.i(5, 200) / 10; return { q: `The density is ${num(a)} g/cm³. What is that in kg/m³?`, a: a * 1000, u: 'kg/m³', h: 'Remember water: 1 g/cm³ is 1000 kg/m³.', s: `$${num(a)}\\cdot 1000=${sci(a * 1000)}$ kg/m³.`, v: a * 1e-3 / 1e-6, l: 2 }; },
      r => { const a = r.i(2, 95) * 10; return { q: `How many cubic meters are in ${a} L?`, a: a / 1000, u: 'm³', h: 'There are 1000 L in a cubic meter.', s: `$${a}\\div 1000=${num(a / 1000)}$ m³.`, v: a * 1e-3 }; }
    ],
    tasks: [
      { q: 'The speed on the highway is 108 km/h. What is that in m/s?', a: 30, u: 'm/s', h: 'Divide by 3.6.', s: '$108\\div 3.6=30$ m/s.', v: 108000 / 3600 },
      { q: 'How many cm² are in 0.5 m²?', a: 5000, u: 'cm²', h: '1 m² is 10,000 cm².', s: '$0.5\\cdot 10\\,000=5000$ cm².', v: 0.5 / 1e-4 },
      { q: 'How many liters are in 0.25 m³?', a: 250, u: 'L', h: 'There are 1000 L in a cubic meter.', s: '$0.25\\cdot 1000=250$ L.', v: 0.25 / 0.001 },
      { q: 'Which is greater: 800 kg/m³ or 0.9 g/cm³?', opts: ['0.9 g/cm³', '800 kg/m³', 'They’re equal'], h: 'Convert the second one to kg/m³.', s: '0.9 g/cm³ is 900 kg/m³.', v: 900 > 800 },
      { q: 'Sound travels at 340 m/s. What is that in km/h?', a: 1224, u: 'km/h', h: 'Multiply by 3.6.', s: '$340\\cdot 3.6=1224$ km/h.', v: 340 * 3600 / 1000 },
      { q: 'An aquarium measures 50 cm × 40 cm × 30 cm. How many liters does it hold?', a: 60, u: 'L', h: 'A liter is 1000 cm³.', s: '$50\\cdot 40\\cdot 30=60\\,000$ cm³. $60\\,000\\div 1000=60$ L.', v: 0.5 * 0.4 * 0.3 * 1000, l: 2 },
      { q: 'A hose lets out 0.4 L every second. How many cubic meters flow out in an hour?', a: 1.44, u: 'm³', h: 'An hour has 3600 seconds, and a cubic meter has 1000 liters.', s: '$0.4\\cdot 3600=1440$ L, which is $1440\\div 1000=1.44$ m³.', v: 0.0004 * 3600, l: 3 }
    ] });

  F({ id: 'fsten', st, s, t: 'Powers of ten', need: ['fpristav', 'stepen'], goal: 'Calculate easily with numbers that have two dozen zeros.',
    say: R`
The mass of the Earth: 6,000,000,000,000,000,000,000,000 kg. The mass of an electron: zero, a decimal point, and thirty more zeros. Nobody can write numbers like that all day, and it’s very easy to be off by one zero. So people count the zeros and write down **how many** there are.

$$1000=10\cdot 10\cdot 10=10^3$$
The number on top (the **exponent**) tells you how many zeros there are. $10^6$ is a one followed by six zeros, a million.

**Small numbers.** Go down the steps, dividing by 10 each time:
$$10^2=100,\quad 10^1=10,\quad 10^0=1,\quad 10^{-1}=0.1,\quad 10^{-2}=0.01$$
A minus sign in the exponent doesn’t make the number negative. It says “divide”: $10^{-3}=\frac{1}{1000}=0.001$.

**Scientific notation.** Take a number from 1 to 10 and multiply it by a power of ten:
$$340\,000=3.4\cdot 10^5\qquad 0.0052=5.2\cdot 10^{-3}$$
To find the exponent, count how many places the decimal point moved. A large number gives a plus, and a small one (less than one) gives a minus.

**Multiplying is easy.** Handle the numbers separately and **add** the exponents:
$$(2\cdot 10^3)\cdot(4\cdot 10^5)=2\cdot 4\cdot 10^{3+5}=8\cdot 10^8$$
Why add? Three zeros and five more zeros make eight.

**Dividing is just as easy.** **Subtract** the exponents:
$$\frac{6\cdot 10^8}{2\cdot 10^3}=3\cdot 10^{8-3}=3\cdot 10^5$$

**A negative exponent on the bottom.** $\frac{1}{10^{-6}}=10^6$. Dividing by a millionth is the same as multiplying by a million.

**Be careful when adding.** $2\cdot 10^3+3\cdot 10^2$ is not $5\cdot 10^5$. Get to the same power first: $2000+300=2300$.`,
    rule: R`$10^a\cdot 10^b=10^{a+b}$, $\frac{10^a}{10^b}=10^{a-b}$, $10^{-n}=\frac{1}{10^n}$. Scientific notation: a number from 1 to 10 multiplied by $10^n$.`,
    ex: [
      { q: 'Write 45,000,000 in scientific notation.', s: ['We need a number from 1 to 10. Put the decimal point after the first digit: 4.5.', 'Count the places between the old and new positions of the decimal point: 45,000,000 → 4.5. That’s 7 places.', 'The number is large, so the exponent is positive: $4.5\\cdot 10^7$.'], a: '$4.5\\cdot 10^7$', v: 4.5e7 === 45000000 },
      { q: 'Write 0.000032 in scientific notation.', s: ['The number from 1 to 10 here is 3.2.', 'The decimal point moved 5 places to the right: 0.000032 → 3.2.', 'The original number is less than one, so the exponent is negative: $3.2\\cdot 10^{-5}$.'], a: '$3.2\\cdot 10^{-5}$', v: same(3.2e-5, 0.000032) },
      { q: 'Calculate $(3\\cdot 10^4)\\cdot(2\\cdot 10^{-6})$', s: ['Multiply the ordinary numbers: $3\\cdot 2=6$.', 'Add the exponents: $4+(-6)=-2$.', 'We get $6\\cdot 10^{-2}=0.06$.', 'Check without powers: $30\\,000\\cdot 0.000002=0.06$.'], a: '0.06', v: same(3e4 * 2e-6, 0.06) },
      { q: 'Calculate $\\frac{8\\cdot 10^5}{4\\cdot 10^{-3}}$', s: ['The numbers: $8\\div 4=2$.', 'Subtract the exponents: $5-(-3)=5+3=8$. Two minuses in a row make a plus.', 'The answer is $2\\cdot 10^8$.', 'Why so big? We divided by a tiny number, 0.004, and that’s the same as multiplying by 250.'], a: '$2\\cdot 10^8$', v: same(8e5 / 4e-3, 2e8) },
      { q: 'Light travels at $3\\cdot 10^8$ m/s. The Sun is $1.5\\cdot 10^{11}$ m away. How many seconds does its light take to reach us?', d: ['$v=3\\cdot 10^8$ m/s', '$s=1.5\\cdot 10^{11}$ m', 'find $t$'], s: ['Time is distance divided by speed: $t=\\frac{s}{v}$.', 'The numbers: $1.5\\div 3=0.5$. The exponents: $11-8=3$.', '$t=0.5\\cdot 10^3=500$ s.', 'In minutes: $500\\div 60\\approx 8.3$. The sunlight you see left the Sun more than eight minutes ago.'], a: '500 s', v: same(1.5e11 / 3e8, 500) },
      { q: 'Write $25\\cdot 10^6$ in scientific notation', s: ['25 is more than ten, so that won’t do. $25=2.5\\cdot 10$.', '$25\\cdot 10^6=2.5\\cdot 10\\cdot 10^6=2.5\\cdot 10^7$.', 'The rule: the number got 10 times smaller, so the exponent goes up by 1.'], a: '$2.5\\cdot 10^7$', v: 25e6 === 2.5e7 }
    ],
    tog: [{ q: 'A drop of water has about $1.5\\cdot 10^{21}$ molecules. A faucet drips 2 times per second. How many molecules leak out in 100 seconds?', st: [
      { q: 'How many drops fall in 100 s?', a: 200, u: 'pcs', h: 'Two drops every second.', s: '$2\\cdot 100=200$ drops.', v: 100 / 0.5 },
      { q: 'Write 200 as $2\\cdot 10^n$. What is $n$?', a: 2, u: '', h: 'How many zeros are in a hundred?', s: '$200=2\\cdot 100=2\\cdot 10^2$.', v: Math.log10(100) },
      { q: 'Multiply: $1.5\\cdot 10^{21}\\cdot 2\\cdot 10^2$. Type your answer like this: 3·10^5', a: 3e23, u: 'pcs', h: 'Multiply the numbers and add the exponents.', s: '$1.5\\cdot 2=3$ and $21+2=23$. The answer is $3\\cdot 10^{23}$.', v: 1.5e21 * 200 }], end: 'Notice that you never had to write out 23 zeros. That’s exactly why powers were invented.' }],
    oops: ['Multiplying the exponents when multiplying: $10^3\\cdot 10^5=10^{15}$. In fact there are $3+5=8$ zeros.', 'Thinking that $10^{-3}$ is a negative number. It’s 0.001: small, but positive.', 'Adding the exponents when adding numbers. To add, you need the same power first.'],
    gen: [
      r => { const m = r.i(11, 99) / 10, n = r.i(3, 7); return { q: `Write $${sci(m)}\\cdot 10^${n}$ without a power.`, a: m * 10 ** n, u: '', h: `Move the decimal point ${n} places to the right.`, s: `$${num(m)}\\cdot 10^${n}=${(m * 10 ** n).toFixed(0).replace(/\B(?=(\d{3})+$)/g, '\\,')}$.`, v: m * Math.exp(n * Math.LN10) }; },
      r => { const a = r.i(1, 4), b = r.i(1, 2), n = r.i(2, 9), k = r.i(-9, 8); return { q: R`Calculate: $(${a}\cdot 10^{${n}})\cdot(${b}\cdot 10^{${k}})$. Type it like this: 3·10^5`, a: a * b * 10 ** (n + k), u: '', at: `$${a * b}\\cdot 10^{${n + k}}$`, h: 'Multiply the numbers and add the exponents.', s: `$${a}\\cdot ${b}=${a * b}$, $${n}+(${k})=${n + k}$. The answer is $${a * b}\\cdot 10^{${n + k}}$.`, v: a * 10 ** n * b * 10 ** k }; },
      r => { const b = r.i(2, 4), q = r.i(2, 4), n = r.i(3, 9), k = r.i(-6, 6); return { q: R`Calculate: $\frac{${b * q}\cdot 10^{${n}}}{${b}\cdot 10^{${k}}}$`, a: q * 10 ** (n - k), u: '', at: `$${q}\\cdot 10^{${n - k}}$`, h: 'Divide the numbers and subtract the exponents.', s: `$${b * q}\\div ${b}=${q}$, $${n}-(${k})=${n - k}$. The answer is $${q}\\cdot 10^{${n - k}}$.`, v: b * q * 10 ** n / b * 10 ** -k, l: 2 }; },
      r => { const m = r.i(11, 99), n = r.i(3, 6); const x = (m / 10 * 10 ** -n).toFixed(n + 1); return { q: `The number ${x} was written as $${num(m / 10)}\\cdot 10^n$. What is $n$?`, a: -n, u: '', h: 'Count how many places the decimal point moved. The number is less than one, so you need a minus.', s: `The decimal point moved ${n} places, so the exponent is $-${n}$.`, v: Math.round(Math.log10(+x / (m / 10))) }; }
    ],
    tasks: [
      { q: 'What is $10^0$?', a: 1, u: '', h: 'Take a step down from $10^1=10$: divide by 10.', s: '$10\\div 10=1$.', v: 10 ** 0 },
      { q: 'How much is $7\\cdot 10^{-3}$?', a: 0.007, u: '', h: 'Seven thousandths.', s: '$7\\cdot 0.001=0.007$.', v: 7 / 1000 },
      { q: 'Which one is in scientific notation?', opts: ['$6.1\\cdot 10^4$', '$61\\cdot 10^3$', '$0.61\\cdot 10^5$', '$610\\cdot 10^2$'], h: 'The first number is from 1 to 10.', s: 'All four numbers are equal, but only 6.1 is between 1 and 10.' },
      { q: 'Calculate $\\frac{1}{10^{-4}}$', a: 10000, u: '', h: 'You’re dividing by 0.0001.', s: '$\\frac{1}{10^{-4}}=10^4=10\\,000$.', v: 1 / 0.0001 },
      { q: 'Calculate $5\\cdot 10^3+2\\cdot 10^4$', a: 25000, u: '', h: 'Write them out as ordinary numbers.', s: '$5000+20\\,000=25\\,000$.', v: 5000 + 20000, l: 2 },
      { q: 'The mass of the Earth is $6\\cdot 10^{24}$ kg, and the mass of the Moon is $7.5\\cdot 10^{22}$ kg. How many times heavier is the Earth?', a: 80, u: 'times', h: 'Divide. Do the numbers and the exponents separately.', s: '$\\frac{6}{7.5}=0.8$, $10^{24-22}=10^2$. We get $0.8\\cdot 100=80$.', v: 600 / 7.5, l: 2 },
      { q: 'Calculate $\\frac{(4\\cdot 10^{-3})^2}{8\\cdot 10^{-9}}$', a: 2000, u: '', h: 'To square it, take $4^2$ and multiply the exponent by 2.', s: '$(4\\cdot 10^{-3})^2=16\\cdot 10^{-6}$. Now divide: $\\frac{16}{8}\\cdot 10^{-6+9}=2\\cdot 10^3=2000$.', v: 0.004 * 0.004 / 8e-9, l: 3 }
    ] });

  F({ id: 'fvyraz', st, s, t: 'Rearranging a formula', need: ['uravn', 'bukvy'], goal: 'Turn one formula into three without memorizing anything.',
    say: R`
Your textbook says $v=\frac{s}{t}$. But the problem asks for the distance. You don’t need to look for another formula: you can get it from this one in a second. This is the most useful skill in all of physics.

**The idea.** A formula is a balance scale. The left and right sides are equal. If you do the same thing to both sides, it stays balanced.

**The goal:** get the letter you need alone. To do that, remove everything attached to it with the **opposite operation**:
- it was multiplied, so divide;
- it was divided, so multiply;
- something was added, so subtract;
- it was squared, so take the square root.

**Example: find $s$ from $v=\frac{s}{t}$.** Here $s$ is divided by $t$. Undo that by multiplying both sides by $t$:
$$v\cdot t=\frac{s}{t}\cdot t\quad\Rightarrow\quad s=v\cdot t$$
**Now find $t$.** It’s on the bottom, which is awkward. Start from $s=v\cdot t$. Here $t$ is multiplied by $v$. Divide both sides by $v$:
$$t=\frac{s}{v}$$

**The number trick.** Forgot what to divide by what? Take a simple example of the same shape: $6=\frac{12}{2}$. How do you get 12 from 6 and 2? Multiply. How do you get 2? $12\div 6$. Letters work exactly the same way.

**When there are lots of letters,** don’t panic. Find $m$ from $Q=cm\Delta t$. Here $m$ is multiplied by both $c$ and $\Delta t$. Divide by both at once:
$$m=\frac{Q}{c\Delta t}$$

**The order when there’s a plus.** Find $a$ from $v=v_0+at$. First remove the term that’s added: $v-v_0=at$. Then the factor: $a=\frac{v-v_0}{t}$. It’s like getting undressed: take off the outer layer first.

**Check the units.** Speed is in m/s, time is in seconds. $v\cdot t$ gives meters, and distance should be in meters. If the units don’t match, you rearranged the formula wrong.`,
    rule: R`Free the letter you need by doing opposite operations on both sides: first plus and minus, then multiplication and division, and the root last. Check with simple numbers or units.`,
    ex: [
      { q: 'Find $V$ from $\\rho=\\frac{m}{V}$.', s: ['$V$ is on the bottom. First bring it up: multiply both sides by $V$. We get $\\rho\\cdot V=m$.', 'Now $V$ is multiplied by $\\rho$. Divide both sides by $\\rho$.', '$V=\\frac{m}{\\rho}$.', 'Check with numbers: if $m=12$ and $V=3$, then $\\rho=\\frac{12}{3}=4$. Our formula gives $V=\\frac{12}{4}=3$. Correct.'], a: '$V=\\frac{m}{\\rho}$', v: 12 / (12 / 3) === 3 },
      { q: 'Find $m$ from $F=mg$.', s: ['The mass is multiplied by $g$. The opposite operation is dividing by $g$.', '$\\frac{F}{g}=\\frac{mg}{g}=m$.', 'So $m=\\frac{F}{g}$.'], a: '$m=\\frac{F}{g}$', v: 50 / 10 === 5 },
      { q: 'Find $t$ from $v=v_0+at$.', s: ['On the outside, $v_0$ is added. Remove it first: $v-v_0=at$.', 'Now $t$ is multiplied by $a$. Divide the **whole** left side by $a$: $t=\\frac{v-v_0}{a}$.', 'Check: $v_0=2$, $a=3$, $t=4$. Then $v=2+3\\cdot 4=14$. Going back: $\\frac{14-2}{3}=4$. Correct.'], a: '$t=\\frac{v-v_0}{a}$', v: (14 - 2) / 3 === 4 },
      { q: 'Find $v$ from $E=\\frac{mv^2}{2}$.', s: ['Undo the division by 2: $2E=mv^2$.', 'Remove the mass: $\\frac{2E}{m}=v^2$.', 'Only the square is left. The opposite operation is the square root: $v=\\sqrt{\\frac{2E}{m}}$.', 'Check: $m=2$, $v=3$. $E=\\frac{2\\cdot 9}{2}=9$. Going back: $\\sqrt{\\frac{2\\cdot 9}{2}}=\\sqrt9=3$.'], a: '$v=\\sqrt{\\frac{2E}{m}}$', v: Math.sqrt(2 * 9 / 2) === 3 },
      { q: 'Find $l$ from $R=\\frac{\\rho l}{S}$.', s: ['There are four letters, but we do the same thing. Multiply by $S$: $RS=\\rho l$.', 'Divide by $\\rho$: $l=\\frac{RS}{\\rho}$.', 'A quick way to see it: what was on the bottom moved up next to $R$, and what sat next to $l$ on top went down.'], a: '$l=\\frac{RS}{\\rho}$', v: (0.5 * 6 / 2) * 2 / 0.5 === 6 },
      { q: 'A car drove 5 km at 20 m/s. How long did it take?', d: ['$v=20$ m/s', '$s=5$ km $=5000$ m', 'find $t$'], s: ['We know one formula: $v=\\frac{s}{t}$.', 'Solve it for time: $vt=s$, so $t=\\frac{s}{v}$.', 'Plug in SI units: $t=\\frac{5000}{20}=250$ s.', 'That’s a little over four minutes. For five kilometers on a highway, it sounds right.'], a: '250 s', v: 5000 / 20 === 250 }
    ],
    tog: [{ q: 'Find $t$ from $s=\\frac{at^2}{2}$ if $s=36$ m and $a=2$ m/s².', st: [
      { q: 'What do we do first?', opts: ['Multiply both sides by 2', 'Take the square root', 'Subtract 2', 'Divide both sides by 2'], h: 'The outermost operation is division by 2.', s: 'Multiply by 2: $2s=at^2$.' },
      { q: 'What does $t^2$ equal?', opts: ['$\\frac{2s}{a}$', '$\\frac{a}{2s}$', '$2sa$', '$\\frac{sa}{2}$'], h: '$t^2$ is multiplied by $a$.', s: 'Divide by $a$: $t^2=\\frac{2s}{a}$.' },
      { q: 'Calculate the value of $t^2$.', a: 36, u: 's²', h: '$\\frac{2\\cdot 36}{2}$', s: '$\\frac{2\\cdot 36}{2}=36$.', v: 2 * 36 / 2 },
      { q: 'What is $t$?', a: 6, u: 's', h: 'What positive number gives 36 when squared?', s: '$t=\\sqrt{36}=6$ s.', v: Math.sqrt(36) }], end: 'Plug it back in: $\\frac{2\\cdot 6^2}{2}=36$. It works. This check takes ten seconds and catches almost any mistake.' }],
    oops: ['Turning $v=\\frac{s}{t}$ into $t=\\frac{v}{s}$. Check with numbers: $6=\\frac{12}{2}$, but $\\frac{6}{12}$ isn’t 2.', 'In $v=v_0+at$, dividing only $v$ by $a$ and forgetting $v_0$. You have to divide the whole side.', 'Taking the root before removing the factors. The root always comes last.'],
    gen: [
      r => { const t = r.i(3, 40), v = r.i(2, 30); return { q: `$v=\\frac{s}{t}$. Find $s$ if $v=${v}$ m/s and $t=${t}$ s.`, a: v * t, u: 'm', h: 'Multiply both sides by $t$.', s: `$s=vt=${v}\\cdot ${t}=${v * t}$ m.`, v: x => same(x / t, v) }; },
      r => { const V = r.i(2, 9), ro = r.i(2, 12) * 100; return { q: `$\\rho=\\frac{m}{V}$. Find $V$ if $m=${ro * V}$ kg and $\\rho=${ro}$ kg/m³.`, a: V, u: 'm³', h: '$V=\\frac{m}{\\rho}$', s: `$V=\\frac{m}{\\rho}=\\frac{${ro * V}}{${ro}}=${V}$ m³.`, v: x => same(ro * V / x, ro) }; },
      r => { const v0 = r.i(1, 9), a = r.i(2, 6), t = r.i(2, 12), v = v0 + a * t; return { q: `$v=v_0+at$. Find $a$ if $v=${v}$ m/s, $v_0=${v0}$ m/s, and $t=${t}$ s.`, a, u: 'm/s²', h: 'First subtract $v_0$, then divide by $t$.', s: `$a=\\frac{v-v_0}{t}=\\frac{${v}-${v0}}{${t}}=${a}$ m/s².`, v: x => same(v0 + x * t, v), l: 2 }; },
      r => { const v = r.i(2, 12), m = r.i(1, 10) * 2; return { q: `$E=\\frac{mv^2}{2}$. Find $v$ if $E=${m * v * v / 2}$ J and $m=${m}$ kg.`, a: v, u: 'm/s', h: 'Double the energy, divide by the mass, take the square root.', s: `$v=\\sqrt{\\frac{2E}{m}}=\\sqrt{\\frac{${m * v * v}}{${m}}}=\\sqrt{${v * v}}=${v}$ m/s.`, v: x => same(m * x * x / 2, m * v * v / 2), l: 2 }; }
    ],
    tasks: [
      { q: 'Solve $p=\\frac{F}{S}$ for $F$.', opts: ['$F=pS$', '$F=\\frac{p}{S}$', '$F=\\frac{S}{p}$', '$F=p+S$'], h: 'Multiply both sides by $S$.', s: '$pS=F$.', v: 6 === 3 * 2 },
      { q: 'Solve $p=\\frac{F}{S}$ for $S$.', opts: ['$S=\\frac{F}{p}$', '$S=\\frac{p}{F}$', '$S=pF$', '$S=F-p$'], h: 'First get $pS=F$.', s: 'Divide by $p$: $S=\\frac{F}{p}$.', v: 6 / 3 === 2 },
      { q: '$A=Fs$. Find $F$ if $A=600$ J and $s=15$ m.', a: 40, u: 'N', h: 'Divide by $s$.', s: '$F=\\frac{A}{s}=\\frac{600}{15}=40$ N.', v: x => x * 15 === 600 },
      { q: '$Q=cm\\Delta t$. Find $m$ if $Q=84\\,000$ J, $c=4200$ J/(kg·°C), and $\\Delta t=10$ °C.', a: 2, u: 'kg', h: 'Divide by $c$ and by $\\Delta t$.', s: '$m=\\frac{Q}{c\\Delta t}=\\frac{84\\,000}{4200\\cdot 10}=2$ kg.', v: x => same(4200 * x * 10, 84000), l: 2 },
      { q: '$P=I^2R$. Find $I$ if $P=80$ W and $R=5$ Ω.', a: 4, u: 'A', h: 'First $I^2=\\frac{P}{R}$.', s: '$I=\\sqrt{\\frac{80}{5}}=\\sqrt{16}=4$ A.', v: x => x * x * 5 === 80, l: 2 },
      { q: '$\\frac1F=\\frac1d+\\frac1f$. Find $F$ if $d=30$ cm and $f=15$ cm.', a: 10, u: 'cm', h: 'Add the fractions on the right, then flip the result.', s: '$\\frac{1}{30}+\\frac{1}{15}=\\frac{3}{30}=\\frac{1}{10}$. Flip it: $F=10$ cm.', v: 1 / (1 / 30 + 1 / 15), l: 3 }
    ] });

  F({ id: 'fdano', st, s, t: 'How to solve a physics problem', need: ['fvyraz', 'fperevod'], goal: 'Master a routine that works for any problem.',
    say: R`
Good news: all physics problems are solved the same way. If you take the steps in order, you’ll almost never get stuck.

**Step 1. See the picture.** Read the problem and imagine what’s happening. Is a car moving? Is water heating up? Draw at least a circle with an arrow. Until you have a picture, formulas won’t help.

**Step 2. Given.** Write down all the numbers with their letters. On the last line, put what you need to find. Look for **hidden** data too: “started from rest” means $v_0=0$, “came to a stop” means $v=0$, and “water” means a density of 1000 kg/m³ from the table.

**Step 3. SI.** Convert everything to meters, kilograms, and seconds. Do it right away, before any formulas.

**Step 4. Formula.** Ask: what law connects what I’m given with what I’m looking for? If the formula has an extra unknown letter, find it with a second formula.

**Step 5. Rearrange.** Get the letter you need alone. Don’t plug in numbers yet.

**Step 6. Plug in and calculate.**

**Step 7. Check.** Are the units right? Could this really happen? A person moving at 500 m/s or a 3 kg mosquito is a signal to go back.

**If you’re stuck,** don’t guess. Ask yourself two questions: “What am I looking for, and which formulas have that letter?” and “What do I already know?” The bridge between them is usually short, one or two formulas.

In this app, worked examples have a **“Given”** block. And in the “Solve it together” section, you take the steps yourself and I check each one.`,
    rule: R`Picture → given → SI → formula → rearrange → calculate → check with common sense.`,
    ex: [
      { q: 'A person walked for 20 minutes at 5.4 km/h. How far did they go?', d: ['$t=20$ min $=1200$ s', '$v=5.4$ km/h $=1.5$ m/s', 'find $s$'], s: ['**Picture.** Someone walks at a steady pace without stopping.', '**SI.** $20\\cdot 60=1200$ s. $5.4\\div 3.6=1.5$ m/s.', '**Formula.** Speed, distance, and time are connected: $v=\\frac{s}{t}$.', '**Rearrange.** $s=vt$.', '**Calculate.** $s=1.5\\cdot 1200=1800$ m.', '**Check.** 1.8 km in 20 minutes on foot. Yes, that’s realistic.'], a: '1800 m', v: 5.4 / 3.6 * 1200 > 1799.99 },
      { q: 'A can full of milk has a mass of 47 kg, and the empty can is 7 kg. The density of milk is 1030 kg/m³. How many liters of milk are in the can?', d: ['$m_1=47$ kg', '$m_2=7$ kg', '$\\rho=1030$ kg/m³', 'find $V$'], s: ['**Picture.** The metal and the milk are on the scale together. We need the mass of the milk alone.', 'The hidden step: $m=47-7=40$ kg.', '**Formula.** Density: $\\rho=\\frac{m}{V}$. Rearrange it: $V=\\frac{m}{\\rho}$.', '**Calculate.** $V=\\frac{40}{1030}\\approx 0.0388$ m³.', 'The question asks for liters: $0.0388\\cdot 1000\\approx 38.8$ L.', '**Check.** A liter of milk weighs a little over a kilogram, so there should be a little under 40 liters. It fits.'], a: 'about 38.8 L', v: same(40 / 1030 * 1000, 38.835, 1e-3) },
      { q: 'Which law do you need? “A brick with a mass of 3.6 kg has a volume of 2 dm³. Find its density.”', d: ['$m=3.6$ kg', '$V=2$ dm³ $=0.002$ m³', 'find $\\rho$'], s: ['We’re looking for $\\rho$. We know $m$ and $V$. All three letters are in one formula: $\\rho=\\frac{m}{V}$.', 'A cubic decimeter is a liter, and there are 1000 liters in a cubic meter. $2\\div 1000=0.002$ m³.', '$\\rho=\\frac{3.6}{0.002}=1800$ kg/m³.', 'Look in the table: brick, 1800. A perfect match.'], a: '1800 kg/m³', v: same(3.6 / 0.002, 1800) },
      { q: 'A 500 kg elevator was raised 12 m in 20 s. What is the power of the motor? ($A=mgh$, $P=\\frac{A}{t}$)', d: ['$m=500$ kg', '$h=12$ m', '$t=20$ s', '$g=10$ m/s²', 'find $P$'], s: ['We’re looking for $P$. It’s in $P=\\frac{A}{t}$, but the work $A$ isn’t in the given data. It’s an **extra unknown**.', 'Find it with a second formula: $A=mgh=500\\cdot 10\\cdot 12=60\\,000$ J.', 'Go back: $P=\\frac{60\\,000}{20}=3000$ W.', 'That’s 3 kW, a bit more than an electric kettle. Normal for an elevator.', 'Remember this trick: if a letter is missing, it’s not a dead end but a bridge to another formula.'], a: '3000 W', v: 500 * 10 * 12 / 20 === 3000 },
      { q: 'Check someone else’s solution: “A plane flew for 2 hours at 250 m/s and covered 500 m.”', s: ['The answer is strange. A plane covered only half a kilometer in two hours? Walking is faster. That can’t be right.', 'Look for the cause. $250\\cdot 2=500$. The speed is in meters per **second**, but the time is in **hours**. The units don’t match.', 'Fix it: $2$ h is $2\\cdot 3600=7200$ s.', '$s=250\\cdot 7200=1\\,800\\,000$ m, or 1800 km. Now that sounds like a plane.'], a: '1800 km', v: 250 * 7200 === 1800000 }
    ],
    tog: [{ q: 'A train 150 m long is moving at 54 km/h. How long will it take to completely cross a bridge 300 m long?', st: [
      { q: 'Picture it: the train enters the bridge, and later its last car leaves. How far does the locomotive travel in that time?', opts: ['Bridge length plus train length', 'Only the bridge length', 'Only the train length', 'Bridge length minus train length'], h: 'The bridge is crossed when the tail leaves it. Where is the front at that moment?', s: 'The front has gone the length of the bridge plus the whole length of the train.' },
      { q: 'Find that distance.', a: 450, u: 'm', h: '$300+150$', s: '$300+150=450$ m.', v: 150 * 3 },
      { q: 'Convert the speed to m/s.', a: 15, u: 'm/s', h: 'Divide by 3.6.', s: '$54\\div 3.6=15$ m/s.', v: 54000 / 3600 },
      { q: 'Which formula gives the time?', opts: ['$t=\\frac{s}{v}$', '$t=sv$', '$t=\\frac{v}{s}$'], h: 'Rearrange $v=\\frac{s}{t}$.', s: '$vt=s$, so $t=\\frac{s}{v}$.', v: 12 / 6 === 2 },
      { q: 'Calculate the time.', a: 30, u: 's', h: '$450\\div 15$', s: '$t=\\frac{450}{15}=30$ s.', v: x => x * 15 === 450 }], end: 'The key here wasn’t the arithmetic but the first step, the picture. Anyone who skipped it divided 300 by 15 and got 20.' }],
    oops: ['Grabbing the numbers and dividing whatever comes to hand. Start with the picture and the given data.', 'Converting to SI at the very end. By then the mistake is already inside the calculation, where you can’t see it.', 'Not looking at the answer. One second of common sense saves you from half of all mistakes.'],
    gen: [
      r => { const v = r.i(2, 30), t = r.i(2, 30); return { q: `A car is going ${num(v * 3.6)} km/h. How many meters does it travel in ${t} min?`, a: v * t * 60, u: 'm', h: ['Convert the speed to m/s and the time to seconds.', '$s=vt$'], s: `$${num(v * 3.6)}\\div 3.6=${v}$ m/s, $${t}\\cdot 60=${t * 60}$ s. $s=${v}\\cdot ${t * 60}=${sci(v * t * 60)}$ m.`, v: v * 3.6 * 1000 * t / 60 }; },
      r => { const m = r.i(2, 30) * 100, h = r.i(3, 20), t = r.i(2, 6) * 5; return { q: `A crane lifted a ${m} kg load ${h} m in ${t} s. Find the power: $A=mgh$, $P=\\frac{A}{t}$.`, k: ['g'], a: m * 10 * h / t, u: 'W', h: ['First find the work $A$.', 'Divide the work by the time.'], s: `$A=${m}\\cdot 10\\cdot ${h}=${sci(m * 10 * h)}$ J. $P=\\frac{A}{t}${eq(m * 10 * h / t)}$ W.`, v: x => same(x * t, m * 10 * h), l: 2 }; },
      r => { const V = r.i(2, 40), ro = r.p([710, 800, 900, 1000]), b = r.i(1, 4); return { q: `A canister of liquid weighs ${num(ro * V / 1000 + b)} kg, and the empty canister weighs ${b} kg. The density of the liquid is ${ro} kg/m³. How many liters are in the canister?`, a: V, u: 'L', h: ['Find the mass of the liquid alone.', '$V=\\frac{m}{\\rho}$, then convert cubic meters to liters.'], s: `$m=${num(ro * V / 1000 + b)}-${b}=${num(ro * V / 1000)}$ kg. $V=\\frac{${num(ro * V / 1000)}}{${ro}}=${num(V / 1000)}$ m³, which is ${V} L.`, v: x => same(x / 1000 * ro + b, ro * V / 1000 + b), l: 2 }; }
    ],
    tasks: [
      { q: 'A problem says, “The car started from rest.” What information is hidden here?', opts: ['The initial speed is zero', 'The acceleration is zero', 'The final speed is zero', 'The distance is zero'], h: 'What was the car doing before that?', s: 'It was standing still, so $v_0=0$.' },
      { q: 'What do you do right after “Given”?', opts: ['Convert to SI', 'Calculate the answer', 'Check the answer', 'Rearrange the formula'], h: 'It keeps the units from ruining your calculation.', s: 'First get all the data into meters, kilograms, and seconds.' },
      { q: 'A runner covered 1.5 km in 5 minutes. Find the speed in m/s.', a: 5, u: 'm/s', h: ['That’s 1500 m and 300 s.', '$v=\\frac{s}{t}$'], s: '$v=\\frac{1500}{300}=5$ m/s.', v: x => x * 300 === 1500 },
      { q: 'Which answer is definitely wrong?', opts: ['A walker’s speed is 40 m/s', 'A bullet’s speed is 700 m/s', 'A snail’s speed is 0.001 m/s', 'A plane’s speed is 250 m/s'], h: 'Convert 40 m/s to km/h.', s: '$40\\cdot 3.6=144$ km/h, and nobody walks that fast.', v: 40 * 3.6 === 144 },
      { q: 'A rocket lifts off, and 8 minutes later it’s flying at 7.2 km/s. What is that in m/s?', a: 7200, u: 'm/s', h: 'You don’t need the time here. A kilometer is 1000 m.', s: '$7.2\\cdot 1000=7200$ m/s. Problems sometimes have extra data, so don’t let it scare you.', v: 7.2e3 },
      { q: 'A freight train 600 m long passes a pole in 40 s. How long will it take to cross a bridge 900 m long?', a: 100, u: 's', h: ['As it passes the pole, the train travels its own length. Find the speed.', 'The distance for the bridge is the bridge plus the train itself.'], s: '$v=\\frac{600}{40}=15$ m/s. The distance is $900+600=1500$ m. $t=\\frac{1500}{15}=100$ s.', v: (900 + 600) / (600 / 40), l: 3 },
      { q: 'A pump moves 2 L per second. How many minutes will it take to fill a pool 5 m × 3 m × 1.2 m?', a: 150, u: 'min', h: ['Find the volume of the pool in cubic meters, then in liters.', 'Convert the seconds to minutes.'], s: '$V=5\\cdot 3\\cdot 1.2=18$ m³, which is 18,000 L. $18\\,000\\div 2=9000$ s. $9000\\div 60=150$ min.', v: 18 / 0.002 / 60, l: 3 }
    ] });

  F({ id: 'fizmer', st, s, t: 'Measurement and uncertainty', need: ['fvel'], goal: 'Read an instrument and say honestly how far you can trust the reading.',
    say: R`
Hold a ruler against a pencil. It’s 14 cm and a tiny bit more. How much exactly is “a tiny bit”? Nobody can say for sure. **Every measurement is slightly inexact**, and that’s normal. What matters is knowing by how much.

**A scale division** is the value of one small space on the scale. It’s easy to find:
- take two neighboring labeled numbers;
- subtract the smaller from the larger;
- divide by the number of spaces between them.
${fig.scene({ h: 100, i: [['l', 20, 40, 310, 40], ...Array.from({ length: 21 }, (_, i) => ['l', 25 + i * 14, 40, 25 + i * 14, i % 10 === 0 ? 20 : i % 5 === 0 ? 26 : 31]), ['t', 25, 60, '20'], ['t', 165, 60, '30'], ['t', 305, 60, '40'], ['v', 207, 88, 207, 46, '', 2], ['t', 218, 86, 'pointer', 'start']], cap: 'Ten spaces from 20 to 30. One division: (30 − 20) ÷ 10 = 1' })}
In the picture, the pointer is three divisions past 30. The reading is $30+3\cdot 1=33$.

**Instrument uncertainty.** By eye, we can make out half a division. So the uncertainty is usually taken as **half of one scale division**. A school ruler has 1 mm divisions, so its uncertainty is 0.5 mm.

**Writing the result:**
$$l=(140\pm 0.5)\ \text{mm}$$
This means the true length is somewhere between 139.5 and 140.5 mm.

**Relative uncertainty** answers the question: is that a lot or a little? Being off by a centimeter is fine for a person’s height, but terrible for the thickness of a finger. So we compare the uncertainty with the quantity itself:
$$\varepsilon=\frac{\Delta x}{x}\cdot 100\%$$

**A trick for tiny things.** How do you measure the thickness of a sheet of paper with an ordinary ruler? Stack 100 sheets, measure the stack, and divide by 100. The uncertainty gets divided by 100 too. This is the **stacking method**.`,
    rule: R`Scale division = (larger − smaller) ÷ number of spaces. Instrument uncertainty = half a division. Relative uncertainty: $\varepsilon=\frac{\Delta x}{x}\cdot 100\%$.`,
    ex: [
      { q: 'A thermometer has labels at 10 and 20 with 5 spaces between them. What is the value of one scale division?', s: ['The difference between the labels: $20-10=10$ degrees.', 'It’s split into 5 equal spaces: $10\\div 5=2$.', 'Count the **spaces**, not the marks. There are four marks in between but five spaces.'], a: '2 °C', v: (20 - 10) / 5 === 2 },
      { q: 'On the same thermometer, the liquid stops at the third mark above 20. What is the temperature?', s: ['One division is 2 °C.', 'Three divisions are $3\\cdot 2=6$ °C.', '$20+6=26$ °C.'], a: '26 °C', v: 20 + 3 * 2 === 26 },
      { q: 'A graduated cylinder has ten spaces between 100 and 200 mL. The water is at the fourth mark above 100. Write the volume with its uncertainty.', s: ['One division: $(200-100)\\div 10=10$ mL.', 'The reading: $100+4\\cdot 10=140$ mL.', 'The uncertainty is half a division: $10\\div 2=5$ mL.', 'Write it down: $V=(140\\pm 5)$ mL. So there’s between 135 and 145 mL of water.'], a: '$(140\\pm 5)$ mL', v: 100 + 4 * 10 === 140 },
      { q: 'The length of a table is measured as 150 cm with an uncertainty of 0.5 cm. With the same ruler, a book is 2 cm thick, also with an uncertainty of 0.5 cm. Which measurement is better?', s: ['The uncertainty in centimeters is the same, but the quantities are different. Let’s find the relative uncertainty.', 'Table: $\\frac{0.5}{150}\\cdot 100\\%\\approx 0.33\\%$.', 'Book: $\\frac{0.5}{2}\\cdot 100\\%=25\\%$.', 'The table is measured very well, and the book very roughly. For the book you need a more precise instrument.'], a: 'the table', v: 0.5 / 150 < 0.5 / 2 },
      { q: 'A stack of 40 coins is 7.2 cm high. How thick is one coin in millimeters?', d: ['$n=40$', '$l=7.2$ cm $=72$ mm', 'find $d$'], s: ['The stacking method: measure many, then divide by how many there are.', '$d=\\frac{72}{40}=1.8$ mm.', 'The ruler can be off by 0.5 mm. For a single coin, that’s almost a third of its thickness. But here the uncertainty is divided by 40 too: $0.5\\div 40=0.0125$ mm.'], a: '1.8 mm', v: 72 / 40 === 1.8 }
    ],
    tog: [{ q: `Here’s a speedometer scale. What speed does it show, and with what uncertainty?${fig.scene({ h: 92, i: [['l', 20, 40, 310, 40], ...Array.from({ length: 9 }, (_, i) => ['l', 25 + i * 35, 40, 25 + i * 35, i % 4 === 0 ? 20 : 30]), ['t', 25, 60, '40'], ['t', 165, 60, '60'], ['t', 305, 60, '80'], ['v', 270, 84, 270, 46, '', 2]], cap: 'Speed in km/h' })}`, st: [
      { q: 'How many spaces are there between 40 and 60?', a: 4, u: 'pcs', h: 'Count the spaces, not the marks.', s: 'There are four spaces between the labels.', v: 140 / 35 },
      { q: 'Find the value of one division.', a: 5, u: 'km/h', h: '$(60-40)\\div 4$', s: '$20\\div 4=5$ km/h.', v: 20 / 4 },
      { q: 'What speed does the pointer show?', a: 75, u: 'km/h', h: 'The pointer is at the third mark after 60.', s: '$60+3\\cdot 5=75$ km/h.', v: 40 + (270 - 25) / 35 * 5 },
      { q: 'What is the uncertainty of the instrument?', a: 2.5, u: 'km/h', h: 'Half of one division.', s: '$5\\div 2=2.5$ km/h.', v: 5 * 0.5 }], end: 'The answer: $(75\\pm 2.5)$ km/h.' }],
    oops: ['Counting marks instead of spaces. Check: 10 spaces have 9 marks in between.', 'Writing extra digits: 14.3827 cm from a ruler. A ruler can’t see digits like that.', 'Thinking that uncertainty is the student’s mistake. Every instrument has it.'],
    gen: [
      r => { const c = r.p([0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50]), n = r.p([2, 4, 5, 10]), a = r.i(0, 6) * c * n; return { q: `A scale has labels at ${num(a)} and ${num(a + c * n)} with ${n} spaces between them. Find the value of one division.`, a: c, u: '', h: 'Divide the difference between the labels by the number of spaces.', s: `$(${num(a + c * n)}-${num(a)})\\div ${n}=${num(c)}$.`, v: x => same(x * n, c * n) }; },
      r => { const c = r.p([2, 5, 10, 20]), n = 5, a = r.i(1, 6) * c * n, k = r.i(1, 4); return { q: `A scale has labels at ${a} and ${a + c * n} with ${n} spaces between them. The pointer is ${k} ${k === 1 ? 'division' : 'divisions'} past ${a}. What does the instrument show?`, a: a + k * c, u: '', h: 'Find the value of one division first.', s: `One division is $${c * n}\\div ${n}=${c}$. The reading is $${a}+${k}\\cdot ${c}=${a + k * c}$.`, v: a + c * n * k / n, l: 2 }; },
      r => { const x = r.i(2, 20) * 10, d = r.p([0.5, 1, 2, 5]); return { q: `A measurement gave $(${x}\\pm ${num(d)})$ mm. Find the relative uncertainty in percent.`, a: d / x * 100, u: '%', h: 'Divide the uncertainty by the quantity and multiply by 100.', s: `$\\frac{${num(d)}}{${x}}\\cdot 100${eq(d / x * 100)}$, in percent.`, v: y => same(y * x / 100, d), l: 2 }; },
      r => { const n = r.p([20, 25, 40, 50]), d = r.i(2, 30) / 10; return { q: `A stack of ${n} identical washers is ${num(n * d / 10)} cm high. Find the thickness of one washer in millimeters.`, a: d, u: 'mm', h: 'Convert the height to millimeters, then divide by the number of washers.', s: `${num(n * d / 10)} cm is ${num(n * d)} mm. $${num(n * d)}\\div ${n}=${num(d)}$ mm.`, v: x => same(x * n, n * d) }; }
    ],
    tasks: [
      { q: 'A ruler has 1 mm divisions. What is its uncertainty?', a: 0.5, u: 'mm', h: 'Half a division.', s: '$1\\div 2=0.5$ mm.', v: 1 / 2 },
      { q: 'The length is $(20\\pm 1)$ cm. Which value is impossible?', opts: ['22 cm', '19.5 cm', '20.4 cm', '21 cm'], h: 'It’s from 19 to 21.', s: '$20+1=21$. The number 22 is already outside the range.', v: 22 > 21 },
      { q: 'Why do people time 50 swings of a pendulum at once instead of one?', opts: ['The error is divided by 50', 'The pendulum swings faster that way', 'You can’t time a single swing', 'It looks nicer'], h: 'Remember the stack of coins.', s: 'The stopwatch error is spread over all the swings.' },
      { q: '30 swings took 48 s. How long does one take?', a: 1.6, u: 's', h: 'Divide.', s: '$48\\div 30=1.6$ s.', v: x => same(x * 30, 48) },
      { q: 'An ammeter has 5 spaces between 0 and 1. The pointer is at the third mark after 0. How many amperes is that?', a: 0.6, u: 'A', h: 'One division is $1\\div 5$.', s: '$1\\div 5=0.2$ A, $3\\cdot 0.2=0.6$ A.', v: 3 / 5 },
      { q: 'A mass was measured as $(250\\pm 5)$ g. What is the relative uncertainty in percent?', a: 2, u: '%', h: '$\\frac{5}{250}\\cdot 100$', s: '$\\frac{5}{250}\\cdot 100=2$, so it’s 2%.', v: 5 / 250 * 100, l: 2 },
      { q: 'A graduated cylinder held 60 mL of water. A 65 g stone was lowered in, and the level rose to 85 mL. Find the density of the stone in g/cm³.', a: 2.6, u: 'g/cm³', h: ['The stone pushed the water up. Its volume is the increase.', '1 mL is 1 cm³. For density, divide the mass by the volume.'], s: '$V=85-60=25$ cm³. $\\rho=\\frac{65}{25}=2.6$ g/cm³.', v: x => same(x * 25, 65), l: 3 }
    ] });

  X('fvel', { cmp: 'A unit is like a spoon in a recipe. “Two of salt” makes no sense, but any cook in any country understands “two teaspoons of salt.” SI is an agreement that everyone on the planet uses the same spoons.',
    life: ['**The pharmacy.** A syrup label says “5 mL,” not “a spoonful.” Teaspoons hold anywhere from 3 to 7 mL, so a dose in spoons isn’t reliable. The measuring cup is your unit.', '**The store.** A 0.95 L carton of juice stands next to a 1 L one. Look at the price per liter at the bottom of the price tag. There, everything is already in the same unit.', '**The market.** “Three at two hundred” with no unit could mean tenge (Kazakhstan’s currency) or grams. We settle units with gestures all the time and don’t even notice.', '**A real disaster.** In 1999 a spacecraft was lost at Mars because one program worked in pound-force and another in newtons. The numbers were right, but the units were different.'],
    teach: { say: 'When someone asks “how much?”, you need to say two things: a number and what it counts. Five apples, five minutes, five steps. If you only say “five,” nobody will understand.', ask: ['I drank 2. Is that a lot or a little?', 'There’s no way to know. 2 sips is a little, 2 buckets is impossible. Without a unit there’s no answer.'], do: 'Measure a room in an adult’s steps and in a child’s steps. The numbers will be different, though the room is the same. That’s why people needed the meter.' } });
  X('fpristav', { cmp: 'A prefix is like the word “dozen” or “pair.” We say “three pairs” and think of six. We say “three kilo-meters” and think of three thousand meters.',
    life: ['**Your phone.** A 5000 mAh battery is 5 Ah. The prefix “milli” makes the number look better in ads.', '**The internet.** 100 megabits per second is a hundred million bits. But files are measured in megabytes, and a byte is 8 times bigger than a bit. So a 100 Mbit connection downloads about 12 megabytes per second.', '**The electric bill.** The label on your kettle says 2000 W, but the bill is in kWh. Convert it to 2 kW, and you see it right away: half an hour of use is 1 kWh.', '**A handy tip.** Forgot which way to move the decimal point? Say it out loud: “one kilometer is a thousand meters.” A familiar pair will point you the right way.'],
    teach: { say: '“Kilo” means “thousand.” A kilogram is a thousand grams, a kilometer is a thousand meters. “Milli” is the opposite: split something into a thousand tiny pieces and take one.', ask: ['Which is bigger, a millimeter or a kilometer? How many times bigger?', 'A kilometer. A million times: it has a thousand meters, and each meter has a thousand millimeters.'], do: 'Find all the prefixes on packages at home: mg, mL, kg, kW, mm. See who can collect the most in five minutes.' } });
  X('fperevod', { cmp: 'Converting units is like changing money. The amount is the same, only the bills are different. Break a large bill into small ones and you have more paper, but you’re no richer.',
    life: ['**Behind the wheel.** At 60 km/h, a car covers almost 17 meters every second. Look at your phone for 2 seconds, and you’ve driven 33 meters blind.', '**Quick mental math.** To convert km/h to m/s, divide by 4 and add a little. 80 ÷ 4 = 20, add a bit, and you get about 22. The exact answer is 22.2.', '**Home repairs.** The paint can says “150 g per m².” Did you measure the room in centimeters? Convert centimeters to meters first, then find the area. That way you won’t have to deal with ten thousands.', '**Pool and jerrycan.** A cube one meter on each side holds exactly 1000 liters of water, and that weighs a metric ton. That’s why a big aquarium can’t go on just any shelf.'],
    teach: { say: 'Cover a big square, one meter by one meter, with little squares, one centimeter by one centimeter. One row has a hundred of them, and there are a hundred rows too. So there are ten thousand of them, not a hundred.', ask: ['A square has 2 cm sides. How many times bigger is it than a square with 1 cm sides?', '4 times, not 2. Draw it and count the cells. A cube would be 8 times bigger.'], do: 'Draw a square one meter by one meter on the pavement with chalk, and one 10 by 10 cm square in the corner. Let your child guess how many of those will fit, then count.' } });
  X('fsten', { cmp: 'An exponent is like a floor in a building. Each floor up is ten times more. Go from the third floor to the fifth, and you’re two floors higher, so you have a hundred times more. The ground floor is one, and the basement levels are decimals: 0.1, 0.01.',
    life: ['**Money.** “Two million” is already scientific notation: $2\\cdot 10^6$. We say the number, then separately say how many zeros it has.', '**The calculator.** If your phone shows 3.2E8, don’t worry. E means “times ten to the power of,” so it’s $3.2\\cdot 10^8$.', '**Germs.** A single bacterium divides every 20 minutes. In 7 hours there will be two million, on the order of $10^6$. That’s why you don’t leave food on the table all day.', '**A handy tip.** Not sure about an answer? Compare only the powers. If you got $10^{15}$ kg for a car, you can see the mistake without redoing the math.'],
    teach: { say: 'When there are too many zeros, people get tired of writing them. So they count them and write a small number on top. Read $10^6$ as “a one and six zeros.”', ask: ['Which is bigger: $9\\cdot 10^3$ or $2\\cdot 10^4$?', '$2\\cdot 10^4$: it’s 20,000 against 9000. Look at the power first, and only then at the first digit.'], do: 'Take a sheet of paper and keep folding it in half. Each time you get twice as many layers. After 7 folds there are already 128 layers, and the paper won’t bend anymore. That’s how powers grow.' } });
  X('fvyraz', { cmp: 'Rearranging a formula is like unwrapping a gift. First you take off what’s on the outside: the ribbon, then the paper, then you open the box. It went on in one order and comes off in reverse.',
    life: ['**On the road.** The city is 240 km away, and you want to get there in 3 hours. You need a speed of 240 ÷ 3 = 80 km/h. And if you’re driving at 80 and want to know the time, 240 ÷ 80 = 3. You’ve been rearranging formulas all along, only without letters.', '**Shopping.** Meat costs 3000 tenge per kilo, and you have 4500 in your pocket. How much can you buy? 4500 ÷ 3000 = 1.5 kg. That’s $m=\\frac{\\text{money}}{\\text{price}}$.', '**The triangle trick.** Draw a triangle with $s$ on top and $v$ and $t$ on the bottom. Cover the one you’re looking for with your finger. If the other two are side by side, multiply. If one is above the other, divide. It works for any formula where one letter equals the product of two others.'],
    teach: { say: 'Mom bought 3 identical pastries for 600 tenge. How much is one? You divide. And if one costs 200, how much are three? You multiply. It’s the same formula, but the question is about a different part of it.', ask: ['$12=3\\cdot 4$. How do you get 4 from 12 and 3?', 'Divide: $12\\div 3=4$. Now replace the numbers with letters: $s=vt$ gives $t=\\frac{s}{v}$.'], do: 'Write the letters of the formula $s=vt$ on three cards. One person covers a card, and the other says what to do with the two that are left. Then switch.' } });
  X('fdano', { cmp: 'Solving a problem is like putting together a wardrobe from instructions. First lay out the parts (given), check that they’re from the same kit (SI), find the right diagram (formula), and only then turn the screws (calculate).',
    life: ['**Doctors do the same.** First they ask questions and take measurements, then they work out what’s going on, and only then do they prescribe treatment. Nobody starts with the prescription.', '**GPS navigation.** “Where am I,” “where am I going,” “which way.” Given, find, formula.', '**An exam tip.** Don’t know where to start? Write down the given data and convert it to SI. Your hand is busy, your mind calms down, and the right formula often comes up by itself.', '**A tip for multiple choice.** Check the units of the answer choices. The question asks for a force, but one choice is in joules? That one is definitely out.'],
    teach: { say: 'Read the problem and tell it in your own words, like a cartoon: who’s going, where, and what will happen to them. If you can tell it, half the problem is solved.', ask: ['I read the problem and didn’t understand a thing. What should I do first?', 'Draw it. Any drawing will do, even stick figures. Then label it with the numbers from the problem.'], do: 'Give your child a problem without numbers: “Grandpa is walking to the market. How long will it take him?” Let them tell you what information is missing. It teaches them to see what’s given.' } });
  X('fizmer', { cmp: 'Uncertainty is like saying “I’ll be there around six.” Your friend isn’t lying. They’re honestly telling you how far you can trust them. And $(18.00\\pm 0.15)$ h says the same thing in the language of physics.',
    life: ['**Kitchen scales.** They show weight in steps of 1 g. You can’t weigh a 2 g pinch of yeast on them: you could be off by half. Weigh out 20 g and divide it by eye into ten parts.', '**The thermometer.** For many thermometers, 36.6 and 36.7 °C are the same number. The difference is as small as the uncertainty of the instrument itself.', '**The speedometer.** It’s designed to read slightly high, usually by a few kilometers per hour. That’s why your GPS shows a lower speed.', '**A handy tip.** Want to know how much one drop weighs? Drip a hundred drops and weigh them. Then divide by a hundred.'],
    teach: { say: 'A ruler sees only whole marks, but the pencil ends between them. So we say: about fourteen, and we could be off by half a mark.', ask: ['How can you measure the thickness of one sheet in a notebook with an ordinary ruler?', 'Measure the thickness of the whole notebook and divide by the number of sheets.'], do: 'Have three people take turns measuring the same table without peeking at each other’s results. The answers will differ slightly. Talk about why, and find the average.' } });
}
