const express = require("express");
const path = require("node:path");

const pool = require("./db");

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

async function start() {
  try {
    const result = await pool.query("SELECT COUNT(*) AS total FROM products");
    console.log("PostgreSQL connected. Products:", result.rows[0].total);
  } catch (error) {
    console.error("Database startup check failed:", error.message);
    await pool.end();
    process.exitCode = 1;
    return;
  }

  app.listen(port, "localhost", () => {
    console.log("RenderX: http://localhost:" + port);
  });
}

start();
