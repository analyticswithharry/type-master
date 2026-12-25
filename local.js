// Local run: the same WebSocket backend, plus the static frontend.
const fs = require("fs");
const path = require("path");
const server = require("./api/ws");
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
};

server.handler = (req, res) => {
  const url = req.url.split("?")[0];
  const name = url === "/" ? "index.html" : path.basename(url);
  fs.readFile(path.join(__dirname, "public", name), (err, body) => {
    if (err) return res.writeHead(404).end("Not found");
    res
      .writeHead(200, {
        "Content-Type": `${types[path.extname(name)]}; charset=utf-8`,
      })
      .end(body);
  });
};
const port = process.env.PORT || 3000;
server.listen(port, () =>
  console.log(`Typing Master: http://localhost:${port}`),
);
