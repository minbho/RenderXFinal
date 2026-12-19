const express = require("express");
const path = require("node:path");

const app = express();
const port = 3000;

for (const folder of ["css", "js", "img"]) {
  app.use("/" + folder, express.static(path.join(__dirname, folder)));
}

app.get(["/", "/index.html", "/catalog.html"], (req, res) => {
  res.sendFile(path.join(__dirname, "catalog.html"));
});

app.get("/collaboration.html", (req, res) => {
  res.sendFile(path.join(__dirname, "collaboration.html"));
});

app.listen(port, "localhost", () => {
  console.log("RenderX: http://localhost:" + port);
});
