// Turns React Icons into plain SVG for the browser. Run: npm run icons
const fs = require("fs");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const fa = require("react-icons/fa6");
const games = require("../lib/games");

const names = [
  ...games.map((g) => g.icon),
  "FaKeyboard",
  "FaTrophy",
  "FaTrash",
  "FaHeart",
  "FaCar",
  "FaRobot",
  "FaDragon",
  "FaFire",
  "FaCircle",
  "FaArrowLeft",
  "FaRotateRight",
  "FaPlay",
];
const icons = Object.fromEntries(
  names.map((n) => [n, renderToStaticMarkup(createElement(fa[n]))]),
);
fs.writeFileSync(
  "public/icons.js",
  `window.ICONS = ${JSON.stringify(icons)};\n`,
);
