const path = require("node:path");
const { Pool } = require("pg");

process.loadEnvFile(path.join(__dirname, ".env"));

if (!process.env.PGPASSWORD || process.env.PGPASSWORD === "replace_me") {
  throw new Error("Set PGPASSWORD in .env before starting RenderX.");
}

const pool = new Pool({ connectionTimeoutMillis: 5000 });

pool.on("error", (error) => {
  console.error("PostgreSQL connection error:", error.message);
});

module.exports = pool;
