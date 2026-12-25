const w = (s) => s.split(" ");
const common = w(
  "the and you that was for are with his they this have from one had word but not what all were when your can said there use each which she how their will other about out many then them these some her would make like him into time look two more write see number way could people",
);
const g = (name, icon, desc, pool, extra = {}) => ({
  name,
  icon,
  desc,
  pool,
  count: 20,
  ...extra,
});

module.exports = [
  g("Word Sprint", "FaBolt", "Common words, fast", common),
  g(
    "Home Row",
    "FaHouse",
    "asdf jkl;",
    w("sad lad ask dad fall flask salad glass half dash gas hall shall flash"),
  ),
  g(
    "Top Row",
    "FaArrowUp",
    "qwerty uiop",
    w(
      "quit type power tower write query pretty route quiet report poetry trip",
    ),
  ),
  g(
    "Bottom Row",
    "FaArrowDown",
    "Practise zxcv bnm",
    w("zinc vex cab man van ban nab mix bin zoom box calm cave name"),
    { count: 18 },
  ),
  g(
    "Number Pad",
    "FaHashtag",
    "Digits only",
    w("10 25 307 4821 99 1234 5600 78 2026 451 63 8090"),
    { count: 14 },
  ),
  g(
    "Symbol Storm",
    "FaAsterisk",
    "Punctuation keys",
    w("{} [] () <> && || => != += ?: ;; ## @@ $$"),
    { count: 18 },
  ),
  g(
    "Sentences",
    "FaBookOpen",
    "Real sentences",
    [
      "Practice a little every day.",
      "Good posture helps you type well.",
      "Accuracy comes first, speed follows.",
      "The server answers without a refresh.",
    ],
    { count: 4 },
  ),
  g(
    "Capital Case",
    "FaFont",
    "Use the Shift key",
    w("London Paris Tokyo Delhi Kathmandu Berlin Monday Friday April June"),
  ),
  g(
    "Code Lines",
    "FaCode",
    "JavaScript snippets",
    [
      "const ws = new WebSocket(url);",
      "ws.send(JSON.stringify(data));",
      "if (!user) return null;",
      "items.map((x) => x.id);",
    ],
    { count: 3 },
  ),
  g(
    "Long Words",
    "FaTextWidth",
    "Stay focused",
    w(
      "keyboard development connection database information practice experience technology performance",
    ),
    { count: 12 },
  ),
  g(
    "Tiny Words",
    "FaBug",
    "Short bursts",
    w("a an at be by do go he if in is it me my no of on or so to up us we"),
    { count: 30 },
  ),
  g(
    "Double Letters",
    "FaClone",
    "Repeated letters",
    w(
      "letter coffee balloon success committee bubble little happy summer yellow",
    ),
    { count: 15 },
  ),
  g(
    "Left Hand",
    "FaHandPointLeft",
    "Left side only",
    w("was far set red tree draft great water serve cares vast sweet"),
  ),
  g(
    "Right Hand",
    "FaHandPointRight",
    "Right side only",
    w("you him join pool milk only upon hill look noon jolly pumpkin"),
  ),
  g("Sudden Death", "FaSkull", "One mistake ends it", common, { sudden: true }),
  g(
    "Memory Master",
    "FaBrain",
    "Text hides after 6 seconds of typing",
    common,
    { count: 8, hideAfter: 6 },
  ),
  g("Blind Typing", "FaEyeSlash", "No colour hints", common, { blind: true }),
  g(
    "Mirror Words",
    "FaRightLeft",
    "Type backwards words",
    common.map((x) => [...x].reverse().join("")),
    { count: 15 },
  ),
  g("60s Marathon", "FaStopwatch", "Go as far as you can", common, {
    count: 150,
    limit: 60,
  }),
  g(
    "Web & Email",
    "FaEnvelope",
    "Addresses and links",
    w(
      "hello@mail.com https://example.com user_01@test.org /api/ws www.site.net localhost:3000",
    ),
    { count: 8 },
  ),
];

// Interactive modes, by position in the list
const modes = {
  race: [0, 6, 12, 13],
  boss: [5, 7, 8, 14],
  fall: [1, 9, 10, 11],
};
for (const [mode, ids] of Object.entries(modes))
  ids.forEach((i) => (module.exports[i].mode = mode)); // Longer card descriptions, in the same order as the games

[
  "Warm up with everyday words and race the robot to the finish. Keep a steady rhythm instead of rushing each word.",
  "Train the keys your fingers rest on. Catch each falling word without looking down at your hands.",
  "Reach upwards for the letters above the home row, then bring each finger straight back to its place.",
  "Practise the lower row, where curling your fingers feels awkward at first. Take it slowly and stay accurate.",
  "Build confidence with digits. Every correct number strikes the dragon, so aim carefully before you press.",
  "Brackets, operators and punctuation slow most people down. Face the dragon and learn where each symbol lives.",
  "Type complete sentences with capitals and full stops while the robot tries to beat you to the end.",
  "Practise holding Shift with the little finger of the opposite hand, using names of places and months.",
  "Copy short lines of JavaScript exactly, including every bracket and semicolon, to defeat the dragon.",
  "Longer words test your focus. Read ahead a few letters and finish each one before it reaches the ground.",
  "Short words arrive one after another. They are easy to read, so work on smooth and quick spacing.",
  "Repeated letters need a clean double tap. Keep your finger light and catch every word as it falls.",
  "Use only the left side of the keyboard. Your right hand rests while the left one gains strength.",
  "Use mostly the right side of the keyboard. A focused drill for evening out the weaker hand.",
  "A single wrong key ends the round. Slow down, breathe and see how far pure accuracy can take you.",
  "Read the words first, because they vanish after six seconds of typing. Then finish from memory.",
  "No colours will tell you when you slip. Trust your hands and check your score at the end.",
  "Every word is spelled backwards, so habit cannot help you. Read each letter before you type it.",
  "One full minute of continuous typing. Pace yourself and hold your accuracy until the clock stops.",
  "Practise the awkward mix of dots, slashes and symbols found in email and web addresses.",
].forEach((text, i) => (module.exports[i].about = text));
