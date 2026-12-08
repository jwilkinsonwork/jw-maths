// U7-L4: similar questions for the practice questions the activity generators don't match well
const PSIM = (() => { const P = PG, S = {};
  // containers filled at a steady rate: shape -> height-time graph
  const CON = [["a cylinder", "A straight line", "it is the same width all the way up"], ["a cone with its point at the top", "Gets steeper and steeper", "it gets narrower going up, so the water rises faster"],
    ["a cone with its point at the bottom (a funnel shape)", "Gets flatter and flatter", "it gets wider going up, so the water rises more slowly"], ["a bowl, wide at the top", "Gets flatter and flatter", "it gets wider going up"],
    ["a bottle: wide at the bottom with a narrow neck", "Straight, then much steeper at the neck", "the narrow neck fills much faster"], ["a vase that is narrow in the middle", "Flatter, then steeper in the middle, then flatter again", "the narrow middle fills faster"],
    ["a cuboid tank", "A straight line", "it is the same width all the way up"], ["a glass that gets narrower towards the bottom", "Gets flatter and flatter", "it gets wider going up"]];
  const GR = ["A straight line", "Gets steeper and steeper", "Gets flatter and flatter", "Straight, then much steeper at the neck", "Flatter, then steeper in the middle, then flatter again"];
  S["gold-1"] = (v) => { const r = P.rng(v), [c, g, why] = CON[v % CON.length], opts = P.shuffle(r, [g, ...P.shuffle(r, GR.filter((x) => x !== g)).slice(0, 3)]);
    return { q: `Water is poured at a steady rate into ${c}. Sketch its height–time graph and explain the shape. Which describes your graph?`, a: `${g}: ${why}.`, parts: [P.choice(opts, g, "The graph")], hint: "Where the container is narrow, the same amount of water makes the level rise more: the graph is steeper there." }; };
  S["bronze-1"] = (v) => { const r = P.rng(v), f = r() < 0.5, [c] = P.pick(r, f ? [["gets flatter as time goes on"], ["curves, getting less steep"]] : [["gets steeper as time goes on"], ["curves, getting steeper"]]), what = P.pick(r, ["the water", "the juice", "the sand", "the oil"]);
    return { q: `A container is filled at a steady rate. The graph of the height of ${what} against time ${c}. Is ${what} rising faster or slower as time goes on? Is the container getting wider or narrower going up?`,
      a: `${f ? "Slower: the curve gets flatter, so the container gets wider going up" : "Faster: the curve gets steeper, so the container gets narrower going up"}`, parts: [P.choice(["Faster", "Slower"], f ? 1 : 0, "Rising"), P.choice(["Wider", "Narrower"], f ? 0 : 1, "Container going up")], hint: "Steeper means a bigger rise in the same time." }; };
  S["silver-1"] = S["bronze-1"];
  S["bronze-3"] = P.bank([
    { q: "Which word means a rate that stays the same?", a: "Constant", parts: [P.choice(["Constant", "Increasing", "Decreasing", "Average"], 0, "Word")] },
    { q: "Which word means a rate that is getting bigger?", a: "Increasing", parts: [P.choice(["Constant", "Increasing", "Decreasing", "Steady"], 1, "Word")] },
    { q: "A graph is a straight line. Is the rate constant, increasing or decreasing?", a: "Constant", parts: [P.choice(["Constant", "Increasing", "Decreasing"], 0, "The rate is")] },
    { q: "A height–time graph gets flatter and flatter. Is the rate constant, increasing or decreasing?", a: "Decreasing", parts: [P.choice(["Constant", "Increasing", "Decreasing"], 2, "The rate is")] },
    { q: "Which word means the same as a constant rate?", a: "Steady", parts: [P.choice(["Steady", "Curved", "Sudden", "Total"], 0, "Word")] },
    { q: "A height–time graph gets steeper and steeper. Is the rate constant, increasing or decreasing?", a: "Increasing", parts: [P.choice(["Constant", "Increasing", "Decreasing"], 1, "The rate is")] },
    { q: "A graph is flat (horizontal). What is the rate of change?", a: "0: nothing is changing", parts: [P.num(0, "Rate")] },
    { q: "Which word means a rate that is getting smaller?", a: "Decreasing", parts: [P.choice(["Constant", "Increasing", "Decreasing", "Steady"], 2, "Word")] },
  ]);
  const STORY = [["goes up steeply, then is flat, then goes down in a straight line", "A bath fills fast from the taps, is left for a while, then drains steadily"],
    ["goes up in a straight line, then goes up more slowly, then is flat", "A plant grows steadily, then more slowly, then stops growing"],
    ["is flat, then drops suddenly, then goes up slowly", "A full tank sits still, is suddenly half emptied, then is refilled slowly with a hose"],
    ["goes down steeply, then gets flatter and levels off", "A cup of hot tea cools quickly at first, then more slowly, then reaches room temperature"],
    ["goes up, then down, then up again", "A lift goes up to the 5th floor, down to the 2nd floor, then up to the 8th floor"],
    ["goes up slowly, then up steeply, then is flat", "A car pulls away slowly, speeds up on the motorway, then is parked"]];
  S["gold-2"] = (v) => { const r = P.rng(v), [g, st] = STORY[v % STORY.length], opts = P.shuffle(r, [st, ...P.shuffle(r, STORY.filter((x) => x[1] !== st).map((x) => x[1])).slice(0, 3)]);
    return { q: `Which story fits a graph that ${g}? Write your own story for it too.`, a: st + " (any story where each section matches is fine)", parts: [P.choice(opts, st, "The story")], hint: "Match each section in order: steep means a fast change, flat means no change." }; };
  S["gold-4"] = P.bank([
    { q: "Explain why the graph of a ball thrown up is a smooth arch, not a triangle.", a: "Its speed changes gradually: it slows to a stop at the top, then speeds up on the way down. A triangle would mean a sudden change of direction at full speed.", ms: ["The speed changes gradually", "It slows to 0 at the top, so the graph is flat at the top"] },
    { q: "Explain why the height–time graph for a cone (point at the top) filled at a steady rate is a curve, not a straight line.", a: "The cone gets narrower going up, so each litre raises the level more than the last: the graph gets steeper.", ms: ["The width changes as the level rises", "So the rate of rising changes: the graph gets steeper"] },
    { q: "Explain why a graph of distance against time can't go straight up (vertical).", a: "That would mean moving some distance in no time at all, which is impossible.", ms: ["Vertical means a change with no time passing", "Nothing can move a distance in zero time"] },
    { q: "Explain why the graph of a cooling cup of tea levels off.", a: "It cools until it reaches the temperature of the room, then stops changing.", ms: ["It stops cooling at room temperature", "No change gives a flat graph"] },
    { q: "Explain why a swing's height–time graph is a smooth wave and not a zigzag.", a: "The swing slows down to a stop at each end before turning, so the direction changes smoothly.", ms: ["It slows to a stop at the top of each swing", "So the turns are smooth, not sharp corners"] },
    { q: "A cyclist's speed–time graph is a straight line going up. Explain what is happening.", a: "The cyclist is speeding up at a steady rate: the same amount faster every second.", ms: ["Speeding up", "At a constant (steady) rate"] },
  ]);
  const TEMP = [["an ice lolly taken out of a freezer and left in a warm room", "Going up, getting flatter, levelling off at room temperature"], ["a cup of hot tea left on a table", "Going down, getting flatter, levelling off at room temperature"],
    ["an oven switched on and set to 200 °C", "Going up, getting flatter, levelling off at 200 °C"], ["a can of drink put in a fridge", "Going down, getting flatter, levelling off at the fridge's temperature"],
    ["a pan of water heated until it boils, then left boiling", "Going up steadily, then flat at 100 °C"], ["a jacket potato taken out of the oven", "Going down, getting flatter, levelling off at room temperature"]];
  const TW = ["Going up in a straight line forever", "Going down to 0 and staying there", "Going up, getting flatter, levelling off at room temperature", "Going down, getting flatter, levelling off at room temperature", "Going up steadily, then flat at 100 °C", "Flat all the time"];
  S["silver-2"] = (v) => { const r = P.rng(v), [s, g] = TEMP[v % TEMP.length], opts = P.shuffle(r, [g, ...P.shuffle(r, TW.filter((x) => x !== g)).slice(0, 3)]);
    return { q: `Sketch the temperature of ${s}. Which describes your graph?`, a: g, parts: [P.choice(opts, g, "The graph")], hint: "Things heat up or cool down fastest when they are furthest from the temperature around them." }; };
  const TANK = [["fills at a constant rate, stops, then empties slowly at first and then faster", "Straight up, flat, then down getting steeper"], ["fills slowly at first then faster, then empties at a constant rate", "Up getting steeper, then a straight line down"],
    ["empties at a constant rate, stops, then fills quickly", "Straight down, flat, then steeply up"], ["fills at a constant rate, then fills more slowly, then stops", "Straight up, then a less steep straight line, then flat"],
    ["fills quickly at first then more slowly, then empties fast", "Up getting flatter, then steeply down"], ["is full, empties at a constant rate, then is refilled at a constant rate", "Flat, straight down, then straight up"], ["empties slowly at first then faster, stops, then fills at a constant rate", "Down getting steeper, flat, then straight up"]];
  const TKW = TANK.map((x) => x[1]).concat(["Flat, then straight up", "Straight down, then straight up"]);
  S["silver-3"] = (v) => { const r = P.rng(v), [s, g] = TANK[v % TANK.length], opts = P.shuffle(r, [g, ...P.shuffle(r, TKW.filter((x) => x !== g)).slice(0, 3)]);
    return { q: `A tank ${s}. Sketch the graph of the water level. Which describes your graph?`, a: g, parts: [P.choice(opts, g, "The graph")], hint: "Constant rate means a straight section. Speeding up means getting steeper." }; };
  return S; })();
