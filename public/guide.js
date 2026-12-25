// Finger-coloured keyboard and two hands (US QWERTY). Fingers 0-3 left, 4 thumbs, 5-8 right.
(() => {
  const ROWS = [
    [..."`1234567890-="],
    [..."qwertyuiop[]"],
    [..."asdfghjkl;'"],
    ["ShiftL", ..."zxcvbnm,./", "ShiftR"],
    [" "],
  ];
  const ZONES = [
    "`1qaz",
    "2wsx",
    "3edc",
    "45rtfgvb",
    " ",
    "67yuhjnm",
    "8ik,",
    "9ol.",
    "0-=p[];'/",
  ];
  const SHIFTED = Object.fromEntries(
    [...'~!@#$%^&*()_+{}:"<>?'].map((c, i) => [c, "`1234567890-=[];',./"[i]]),
  );
  const NAMES = [
    "Left little",
    "Left ring",
    "Left middle",
    "Left index",
    "Either thumb",
    "Right index",
    "Right middle",
    "Right ring",
    "Right little",
  ];
  const COLORS = [
    "#f87171",
    "#fb923c",
    "#facc15",
    "#4ade80",
    "#cbd5e1",
    "#2dd4bf",
    "#60a5fa",
    "#a78bfa",
    "#f472b6",
  ];
  const fingerOf = (k) =>
    k === "ShiftL"
      ? 0
      : k === "ShiftR"
        ? 8
        : ZONES.findIndex((z) => z.includes(k));

  function hand(fingers, thumbLeft) {
    // [finger, x, y, height, rotation]
    const shapes = fingers
      .map(
        ([f, x, y, h, r = 0]) =>
          `<rect class="finger" data-f="${f}" x="${x}" y="${y}" width="28" height="${h}" rx="14" fill="${COLORS[f]}" transform="rotate(${r} ${x + 14} ${y + h})"/>`,
      )
      .join("");
    return `<svg class="hand" viewBox="0 0 200 180" aria-hidden="true"><rect x="${thumbLeft ? 56 : 14}" y="100" width="130" height="75" rx="34" fill="#f1d3bd"/>${shapes}</svg>`;
  }

  window.guide = (el, char) => {
    let key = char?.toLowerCase(),
      shift = false;
    if (char && SHIFTED[char]) {
      key = SHIFTED[char];
      shift = true;
    } else if (char && char !== key) shift = true;
    const finger = key ? fingerOf(key) : -1;
    const shiftKey = shift ? (finger < 4 ? "ShiftR" : "ShiftL") : null;
    const active = [finger, shiftKey ? fingerOf(shiftKey) : -1];
    const board = ROWS.map(
      (row) =>
        `<div class="row">${row
          .map((k) => {
            const cls = [
              k === " " ? "space" : "",
              k.startsWith("Shift") ? "shift" : "",
              k === "f" || k === "j" ? "bump" : "",
              k === key || k === shiftKey ? "next" : "",
            ].join(" ");
            const label =
              k === " "
                ? "space"
                : k.startsWith("Shift")
                  ? "shift"
                  : k.toUpperCase();
            return `<b class="${cls}" style="--c:${COLORS[fingerOf(k)]}">${label}</b>`;
          })
          .join("")}</div>`,
    ).join("");
    const left = hand(
      [
        [0, 16, 62, 70, -8],
        [1, 48, 30, 100],
        [2, 80, 16, 114],
        [3, 112, 32, 100, 6],
        [4, 132, 92, 62, 40],
      ],
      false,
    );
    const right = hand(
      [
        [4, 40, 92, 62, -40],
        [5, 60, 32, 100, -6],
        [6, 92, 16, 114],
        [7, 124, 30, 100],
        [8, 156, 62, 70, 8],
      ],
      true,
    );
    const hint =
      finger < 0
        ? "Rest your fingers on A S D F and J K L ;"
        : `<strong>${NAMES[finger]}${finger === 4 ? "" : " finger"}</strong> → ${key === " " ? "Space" : key.toUpperCase()}${shift ? ` + ${NAMES[active[1]]} finger on Shift` : ""}`;
    el.innerHTML = `<p class="hint">${hint}</p><div class="board">${board}</div><div class="hands">${left}${right}</div>`;
    el.querySelectorAll(".finger").forEach((r) =>
      r.classList.toggle("on", active.includes(Number(r.dataset.f))),
    );
  };
})();
