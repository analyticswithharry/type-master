const http = require("http");
const { WebSocketServer } = require("ws");
const games = require("../lib/games");

const server = http.createServer((req, res) => {
  if (server.handler) return server.handler(req, res);
  res.writeHead(426).end("WebSocket only");
});

// websites allowed to connect, besides this server itself
const allowed = [
  "https://www.analyticswithharry.com",
  "https://analyticswithharry.com",
  "null", // downloaded file or sandboxed frame
];

const wss = new WebSocketServer({
  server,
  maxPayload: 8192,
  verifyClient: ({ origin, req }) => {
    if (!origin || allowed.includes(origin)) return true;
    try { return new URL(origin).host === req.headers.host; } catch { return false; }
  },
});

const send = (ws, data) => ws.readyState === 1 && ws.send(JSON.stringify(data));
const broadcast = (data) => wss.clients.forEach((c) => send(c, data));
const online = () => broadcast({ type: "online", count: wss.clients.size });

const makeText = (game) => {
  const out = [];
  while (out.length < game.count) {
    const next = game.pool[Math.floor(Math.random() * game.pool.length)];
    if (next !== out.at(-1)) out.push(next);
  }
  return out.join(" ");
};

wss.on("connection", (ws) => {
  let round = null; // this player's current game, kept in server memory
  const stop = () => { clearTimeout(round?.timer); round = null; };

  const score = (done, failed = false) => {
    const { text, typed, began, id } = round;
    const ms = Math.max(Date.now() - began, 1000);
    const correct = [...typed].filter((ch, i) => ch === text[i]).length;
    const result = {
      type: done ? "result" : "stats", game: id, failed,
      wpm: Math.round(correct / 5 / (ms / 60000)),
      accuracy: typed.length ? Math.round((correct / typed.length) * 100) : 100,
      seconds: Math.round(ms / 1000),
    };
    send(ws, result);
    if (!done) return;
    if (!failed) broadcast({ type: "feed", text: `Someone scored ${result.wpm} WPM in ${games[id].name}` });
    stop();
  };

  ws.on("message", (data) => {
    let msg;
    try { msg = JSON.parse(data); } catch { return; }
    if (msg?.type === "start" && Number.isInteger(msg.game) && games[msg.game]) {
      stop();
      round = { id: msg.game, text: makeText(games[msg.game]), typed: "", began: 0 };
      return send(ws, { type: "round", game: round.id, text: round.text });
    }
    if (msg?.type !== "typed" || !round || typeof msg.value !== "string") return;
    const game = games[round.id];
    round.typed = msg.value.slice(0, round.text.length);
    if (!round.began) {
      round.began = Date.now();
      if (game.limit) round.timer = setTimeout(() => score(true), game.limit * 1000);
    }
    if (game.sudden && !round.text.startsWith(round.typed)) return score(true, true);
    score(round.typed.length >= round.text.length);
  });

  ws.on("close", () => { stop(); online(); });
  ws.on("error", () => ws.terminate());
  send(ws, { type: "games", games: games.map(({ pool, ...info }) => info) });
  online();
});

module.exports = server;
