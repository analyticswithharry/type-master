# Typing Master

## Run locally (Node.js 20+)
    npm install
    npm start
Open http://localhost:3000

## Deploy to Vercel
    npx vercel          # preview (log in when asked)
    npx vercel --prod   # live site
Keep Fluid compute on (default for new projects).

## How it works
- public/  frontend. Best scores are cached in your browser (localStorage).
- api/ws.js  WebSocket backend: sends text, times you, calculates WPM.
- local.js  runs both on your computer.

"Clear cache" deletes all saved data for this site and reloads it. On Vercel, a connection closes at the
function time limit; the page reconnects and you start a new round.
The online count and live feed only cover players on the same server instance.

Icons come from React Icons (npm run icons rebuilds public/icons.js).
Photos load from Pexels, so they need an internet connection.
