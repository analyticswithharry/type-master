const $ = (id) => document.getElementById(id);
const KEY = "typing-master-scores"; // the browser cache that holds your scores
let games = [],
  ws,
  text = "",
  current = null,
  hideTimer;
let loop,
  began = 0,
  combo = 0,
  lives = 3,
  wordIndex = -1,
  wordAt = 0,
  lastLength = 0;
let showGuide = true,
  filter = "all";
const BOT_CPS = 2.5; // robot racer: about 30 WPM
const PHOTOS = [
  5474294, 5385526, 7662061, 5474285, 5483149, 7793740, 7709123, 4174742,
];
const icon = (name) => window.ICONS[name] || "";
const note = (name, msg) => ($("message").innerHTML = `${icon(name)} ${msg}`);
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
const save = (data) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
};
const send = (data) => ws.readyState === 1 && ws.send(JSON.stringify(data));

function home() {
  const scores = load();
  $("grid").replaceChildren(
    ...games.map((g, i) => {
      const a = document.createElement("a");
      a.className = "card";
      a.href = `#game-${i}`;
      const best = scores[i]
        ? `${icon("FaTrophy")} ${scores[i].wpm} WPM · ${scores[i].accuracy}%`
        : "Not played yet";
      const id = PHOTOS[i % PHOTOS.length];
      const level = [14, 15, 16, 17, 18].includes(i)
        ? "Advanced"
        : [1, 3, 10, 12, 13].includes(i) || i === 0
          ? "Beginner"
          : "Intermediate";
      const mode =
        { race: "Race", boss: "Boss battle", fall: "Falling words" }[g.mode] ||
        "Classic";
      a.innerHTML = `<div class="cover"><img loading="lazy" alt="" onerror="this.remove()" src="https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=400"><span class="num">${String(i + 1).padStart(2, "0")}</span></div>
      <div class="body"><span class="chip">${level}</span><h3>${icon(g.icon)} ${g.name}</h3><p>${g.about}</p>
      <div class="meta"><strong>${best}</strong><span>${mode}</span></div></div>`;
      return a;
    }),
  );
  $("summary").textContent =
    `${Object.keys(scores).length} of ${games.length} games completed`;
  applyFilter();
}

function applyFilter() {
  [...$("grid").children].forEach(
    (card, i) =>
      (card.hidden =
        filter !== "all" && (games[i].mode || "classic") !== filter),
  );
  document
    .querySelectorAll("[data-filter]")
    .forEach((b) => b.classList.toggle("active", b.dataset.filter === filter));
}

function route() {
  const match = location.hash.match(/^#game-(\d+)$/);
  current = match && games[match[1]] ? Number(match[1]) : null;
  $("home").hidden = current !== null;
  $("play").hidden = current === null;
  document.body.classList.toggle("playing", current !== null);
  window.scrollTo(0, 0);
  if (current === null) return home();
  $("title").innerHTML = `${icon(games[current].icon)} ${games[current].name}`;
  $("desc").textContent = games[current].about;
  start();
}

function arena() {
  const mode = games[current].mode;
  $("arena").innerHTML =
    mode === "race"
      ? `<div class="lane"><span id="you" style="left:0;color:#16a34a">${icon("FaCar")}</span></div><div class="lane"><span id="bot" style="left:0">${icon("FaRobot")}</span></div>`
      : mode === "boss"
        ? `<div class="boss" id="boss">${icon("FaDragon")}</div><div class="health"><div id="hp" style="width:100%"></div></div>`
        : mode === "fall"
          ? `<div class="hearts" id="hearts">${icon("FaHeart").repeat(3)}</div><div class="sky" id="sky"></div>`
          : "";
}

function keyboard() {
  const g = games[current];
  const typed = $("input").value;
  const hidden = g.blind || g.hideAfter; // highlighting would give the text away
  $("progress").style.width =
    `${text ? (typed.length / text.length) * 100 : 0}%`;
  if (showGuide)
    window.guide($("keys"), hidden ? undefined : text[typed.length]);
  else $("keys").innerHTML = "";
}

function play() {
  const mode = games[current].mode,
    typed = $("input").value;
  const done = [...typed].filter((c, i) => c === text[i]).length / text.length;
  if (mode === "race") {
    const bot = Math.min(
      (((Date.now() - began) / 1000) * BOT_CPS) / text.length,
      1,
    );
    $("you").style.left = `${done * 100}%`;
    $("bot").style.left = `${bot * 100}%`;
  }
  if (mode === "boss") $("hp").style.width = `${100 - done * 100}%`;
  if (mode !== "fall") return;
  const index = typed.split(" ").length - 1;
  const missed = Date.now() - wordAt > 7000;
  if (index === wordIndex && !missed) return;
  if (index === wordIndex && missed) {
    lives--;
    $("hearts").innerHTML = icon("FaHeart").repeat(lives);
    if (!lives) {
      end();
      return note("FaSkull", "Out of hearts. Try a new round!");
    }
  }
  wordIndex = index;
  wordAt = Date.now();
  const drop = document.createElement("div");
  drop.className = "drop";
  drop.textContent = text.split(" ")[index] ?? "";
  $("sky").replaceChildren(drop);
}

function end() {
  clearInterval(loop);
  loop = null;
  $("input").disabled = true;
}

function start() {
  end();
  began = combo = lastLength = 0;
  lives = 3;
  wordIndex = -1;
  $("combo").textContent = "";
  $("keys").innerHTML = "";
  $("progress").style.width = "0";
  arena();
  clearTimeout(hideTimer);
  hideTimer = null;
  text = "";
  $("input").value = "";
  $("input").disabled = true;
  $("text").textContent = "Loading…";
  $("text").style.visibility = "visible";
  $("stats").textContent = "0 WPM · 100% · 0s";
  $("message").textContent = "";
  send({ type: "start", game: current });
}

function draw() {
  const typed = $("input").value,
    blind = games[current].blind;
  $("text").replaceChildren(
    ...[...text].map((ch, i) => {
      const span = document.createElement("span");
      span.textContent = ch;
      if (i < typed.length && !blind)
        span.className = typed[i] === ch ? "ok" : "no";
      if (i === typed.length) span.className = "now";
      return span;
    }),
  );
  $("text").querySelector(".now")?.scrollIntoView({ block: "nearest" });
}

const handlers = {
  games: (m) => {
    games = m.games;
    route();
  },
  online: (m) =>
    ($("status").innerHTML =
      `<span style="color:#16a34a">${icon("FaCircle")}</span> ${m.count} online`),
  feed: (m) => ($("feed").textContent = m.text),
  round: (m) => {
    if (m.game !== current) return;
    text = m.text;
    $("input").disabled = false;
    $("input").focus();
    draw();
    keyboard();
  },
  stats: (m) => {
    if (m.game === current)
      $("stats").textContent = `${m.wpm} WPM · ${m.accuracy}% · ${m.seconds}s`;
  },
  result: (m) => {
    if (m.game !== current) return;
    handlers.stats(m);
    if (games[current].mode && began) play();
    if (!loop && $("input").disabled) return; // already out of hearts
    end();
    if (m.failed) return note("FaSkull", "One mistake. Try a new round!");
    const scores = load();
    const best = !scores[m.game] || m.wpm > scores[m.game].wpm;
    if (best) {
      scores[m.game] = { wpm: m.wpm, accuracy: m.accuracy };
      save(scores);
    }
    const rival =
      games[current].mode === "race"
        ? ((Date.now() - began) / 1000) * BOT_CPS < text.length
          ? " You beat the robot!"
          : " The robot won this time."
        : "";
    note(
      "FaTrophy",
      (best
        ? "New best score saved!"
        : `Done! Your best is ${scores[m.game].wpm} WPM.`) + rival,
    );
  },
};

function connect() {
  const scheme = location.protocol === "https:" ? "wss" : "ws";
  ws = new WebSocket(`${scheme}://${location.host}/api/ws`);
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    handlers[m.type]?.(m);
  };
  ws.onclose = () => {
    $("status").textContent = "Reconnecting…";
    clearInterval(loop);
    $("input").disabled = true;
    setTimeout(connect, 2000);
  };
}

$("input").oninput = () => {
  const g = games[current];
  if (g.hideAfter && !hideTimer)
    hideTimer = setTimeout(
      () => ($("text").style.visibility = "hidden"),
      g.hideAfter * 1000,
    );
  const value = $("input").value,
    last = value.length - 1;
  if (value.length > lastLength)
    combo = value[last] === text[last] ? combo + 1 : 0;
  lastLength = value.length;
  $("combo").innerHTML =
    combo > 2 && !g.blind ? `${icon("FaFire")} ${combo} combo` : "";
  if (!began) {
    began = Date.now();
    loop = setInterval(play, 100);
  }
  if (g.mode === "boss") {
    $("boss").classList.remove("hit");
    void $("boss").offsetWidth; // restart the shake
    $("boss").classList.add("hit");
  }
  draw();
  keyboard();
  play();
  send({ type: "typed", value });
};
$("input").onpaste = (e) => e.preventDefault();
$("again").onclick = start;
$("clear").onclick = async () => {
  if (!confirm("Reset everything? All scores and saved data will be deleted."))
    return;
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {}
  try {
    await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
  } catch {}
  location.replace("/"); // fresh page: new connection, default settings
};
document.querySelectorAll("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.filter;
      applyFilter();
    }),
);
$("toggle").onclick = () => {
  showGuide = !showGuide;
  $("toggle").textContent = showGuide ? "Hide hand guide" : "Show hand guide";
  keyboard();
  $("input").focus();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && current !== null) start();
});
window.onhashchange = () => {
  clearTimeout(hideTimer);
  end();
  route();
};
connect();
