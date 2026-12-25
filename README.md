# Typing Master

**@analytics with harry™ 2026**

![Node.js 20+](https://img.shields.io/badge/Node.js%2020%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-b8860b?style=for-the-badge&logo=javascript&logoColor=white) ![WebSocket](https://img.shields.io/badge/WebSocket-c2410c?style=for-the-badge&logo=socketdotio&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

A typing practice web app with 20 games, live scoring over WebSocket and an on-screen guide that shows which finger to use.

## <img src="docs/icons/star.svg" alt=""> Features

- **20 games:** home, top and bottom rows, numbers, symbols, code, sentences and more
- **Interactive modes:** race a robot, battle a dragon or catch falling words
- **Hand guide:** finger-coloured keyboard with both hands (US QWERTY)
- **Live scoring:** words per minute, accuracy and time, calculated by the server
- **Saved best scores:** kept in your browser, with a one-click reset

## <img src="docs/icons/tools.svg" alt=""> Built with

HTML, CSS and JavaScript on the front end. Node.js and [ws](https://github.com/websockets/ws) on the back end. Icons come from React Icons and photos load from Pexels.

## <img src="docs/icons/terminal.svg" alt=""> Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm start
```

Open <http://localhost:3000>. Press `Ctrl+C` to stop the server.

## <img src="docs/icons/rocket.svg" alt=""> Deploy to Vercel

```bash
npx vercel          # preview
npx vercel --prod   # live site
```

## <img src="docs/icons/file-directory.svg" alt=""> Project structure

```
api/ws.js          WebSocket server and scoring
lib/games.js       The 20 games and their descriptions
public/index.html  Home and game screens
public/app.js      Game logic in the browser
public/guide.js    Keyboard and hand guide
public/style.css   Design
public/icons.js    Generated icons (do not edit by hand)
scripts/icons.js   Builds public/icons.js
local.js           Local web server
```

## <img src="docs/icons/sync.svg" alt=""> How it works

The browser connects to `/api/ws` and exchanges JSON messages.

| Direction | Type | Purpose |
|---|---|---|
| Server to browser | `games` | List of games |
| Browser to server | `start` | Ask for a new round |
| Server to browser | `round` | Text to type |
| Browser to server | `typed` | What you have typed so far |
| Server to browser | `stats` / `result` | Live and final score |
| Server to browser | `online` / `feed` | Player count and recent scores |

## <img src="docs/icons/gear.svg" alt=""> Controls

- `Esc` starts a new round.
- **Hide hand guide** removes the keyboard and hands.
- **Clear cache** (home page) deletes all saved data for this site and reloads it.

## <img src="docs/icons/plus-circle.svg" alt=""> Add a game

1. Add a `g(...)` line at the end of the list in `lib/games.js`.
2. Add its description at the end of the description list in the same file.
3. If you use a new icon name, run `npm run icons`.
4. Restart the server.

## <img src="docs/icons/info.svg" alt=""> Good to know

- Scores are stored per browser and per website address, so local and live scores are separate.
- There is no database or user login.
- On Vercel, a connection closes at the function time limit. The page reconnects and you start a new round.
- The player count and score feed only cover players on the same server instance.

## <img src="docs/icons/question.svg" alt=""> Troubleshooting

| Problem | Fix |
|---|---|
| `EADDRINUSE` on port 3000 | Stop the other server with `Ctrl+C`, or run `PORT=3001 npm start` |
| Page shows "Reconnecting…" | Check that the server is still running |
| Old design still appears | Hard refresh (`Cmd+Shift+R` on Mac) |
