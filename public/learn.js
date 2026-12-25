(() => {
  const $ = (id) => document.getElementById(id);
  const L = window.LESSONS;
  // [name, minutes in a 10 minute session]
  const PARTS = [
    ["Warm-up", 1.5],
    ["Key patterns", 2],
    ["Words", 2.5],
    ["Review", 2],
    ["Endurance", 2],
  ];
  let save = {},
    size = "1",
    ch = 0,
    part = 0,
    line = "",
    typed = "";
  let keys = 0,
    errors = 0,
    ms = 0,
    running = false,
    over = false,
    last = 0,
    tick = 0;
  try {
    save = JSON.parse(localStorage.getItem("training-timed")) || {};
    size = localStorage.getItem("training-length") || "1";
  } catch {}
  const store = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  };
  const passed = (c) => PARTS.filter((_, p) => save[`${c}-${p}`]).length;
  const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const total = () => PARTS[part][1] * 60000 * Number(size);
  const split = (s) => s.split(" ").filter(Boolean);

  function pool() {
    const [, , , a, b, c] = L[ch],
      words = split(window.WORDS[ch]);
    if (part === 0) return [...split(a), ...split(b)];
    if (part === 1) return [...split(b), ...split(c)];
    if (part === 2) return words;
    // Review mixes this chapter (twice as often) with earlier ones
    if (part === 3)
      return [...words, ...words, ...window.WORDS.slice(0, ch).flatMap(split)];
    return [...words, c, c];
  }

  function newLine() {
    const items = pool();
    let out = "",
      prev = "";
    while (out.length < 48) {
      const item = items[Math.floor(Math.random() * items.length)];
      if (item === prev && items.some((x) => x !== prev)) continue;
      out += (out ? " " : "") + item;
      prev = item;
    }
    line = out;
    typed = "";
    $("input").value = "";
  }

  function draw() {
    $("text").innerHTML = [...line]
      .map(
        (c, i) =>
          `<span class="${i < typed.length ? (typed[i] === c ? "ok" : "no") : i === typed.length ? "now" : ""}">${escape(c)}</span>`,
      )
      .join("");
    window.guide($("keys"), over ? undefined : line[typed.length]);
  }

  const accuracy = () => (keys ? Math.floor((1 - errors / keys) * 100) : 100);
  const wpm = () =>
    ms > 3000 ? Math.round((keys - errors) / 5 / (ms / 60000)) : 0;

  function status() {
    const left = Math.ceil(Math.max(total() - ms, 0) / 1000);
    $("clock").textContent =
      `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    $("stats").textContent = `${wpm()} WPM · ${accuracy()}% accuracy`;
    $("progress").style.width = `${Math.min(ms / total(), 1) * 100}%`;
    $("pause").textContent = running ? "Pause" : "Resume";
    $("pause").disabled = over || ms === 0;
  }

  function stop(message) {
    running = false;
    clearInterval(tick);
    if (message) $("message").textContent = message;
    status();
  }

  function run() {
    if (running || over) return;
    running = true;
    last = Date.now();
    $("message").textContent = "";
    let previous = Date.now();
    tick = setInterval(() => {
      const now = Date.now();
      // Stop counting if nobody has typed for 10 seconds
      if (now - last > 10000) return stop("Paused. Type to continue.");
      ms += now - previous;
      previous = now;
      if (ms >= total()) finish();
      else status();
    }, 200);
  }

  function finish() {
    over = true;
    $("input").readOnly = true;
    const ok = accuracy() >= 90 && keys >= 20;
    if (ok) {
      save[`${ch}-${part}`] = { wpm: wpm(), accuracy: accuracy() };
      store("training-timed", JSON.stringify(save));
    }
    stop(
      !ok
        ? "Not passed yet: reach 90% accuracy"
        : passed(ch) === PARTS.length
          ? "Chapter complete"
          : "Part passed",
    );
    tabs();
    draw();
  }

  function tabs() {
    $("drills").innerHTML = PARTS.map(
      ([name, min], p) =>
        `<button class="ghost ${p === part ? "on" : ""}" data-p="${p}">${name}, ${+(min * size * 60).toFixed() / 60} min${save[`${ch}-${p}`] ? " (passed)" : ""}</button>`,
    ).join("");
  }

  function start(p) {
    stop();
    part = p;
    keys = errors = ms = 0;
    over = false;
    $("input").readOnly = false;
    $("message").textContent = "The timer starts when you type";
    $("next").textContent =
      p < PARTS.length - 1
        ? "Next part"
        : ch < L.length - 1
          ? "Next chapter"
          : "All chapters";
    newLine();
    tabs();
    status();
    draw();
    $("input").focus();
  }

  function list() {
    $("done").innerHTML =
      `<strong>${L.filter((_, i) => passed(i) === PARTS.length).length} of ${L.length} chapters complete</strong>`;
    $("grid").innerHTML = L.map(
      ([title, about], i) =>
        `<a class="card" href="#chapter-${i + 1}"><h3>${i + 1}. ${title}</h3><p>${about}</p><div class="meta"><span>${passed(i)} of ${PARTS.length} parts passed</span><span>${10 * size} min</span></div></a>`,
    ).join("");
  }

  function route() {
    stop();
    const n = Number(location.hash.split("-")[1]);
    const open = n >= 1 && n <= L.length;
    $("list").hidden = open;
    $("play").hidden = !open;
    document.body.classList.toggle("playing", open);
    if (!open) return list();
    ch = n - 1;
    $("title").textContent = `${n}. ${L[ch][0]}`;
    $("desc").textContent = `${L[ch][1]} Tip: ${L[ch][2]}`;
    const next = PARTS.findIndex((_, p) => !save[`${ch}-${p}`]);
    start(Math.max(next, 0));
  }

  $("input").oninput = () => {
    if (over) return;
    if (!typed && $("input").value === " ") {
      $("input").value = "";
      return;
    }
    const value = $("input").value.slice(0, line.length);
    run();
    last = Date.now();
    for (let i = typed.length; i < value.length; i++) {
      keys++;
      if (value[i] !== line[i]) errors++;
    }
    typed = value;
    if (typed.length === line.length) newLine();
    status();
    draw();
  };
  $("input").onpaste = (e) => e.preventDefault();
  $("pause").onclick = () => {
    running ? stop("Paused") : run();
    status();
    $("input").focus();
  };
  $("again").onclick = () => start(part);
  $("next").onclick = () => {
    if (part < PARTS.length - 1) start(part + 1);
    else location.hash = ch < L.length - 1 ? `chapter-${ch + 2}` : "";
  };
  $("drills").onclick = (e) => {
    if (e.target.dataset.p) start(Number(e.target.dataset.p));
  };
  $("length").value = size;
  $("length").onchange = () => {
    size = $("length").value;
    store("training-length", size);
    list();
  };
  document.onkeydown = (e) => {
    if (e.key === "Escape" && !$("play").hidden) start(part);
  };
  window.onhashchange = route;
  route();
})();
