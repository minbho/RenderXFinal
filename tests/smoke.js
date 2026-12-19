const assert = require("node:assert/strict");

async function check() {
  const base = "http://localhost:3000";
  for (const page of ["/", "/catalog.html", "/collaboration.html", "/admin.html"]) {
    const response = await fetch(base + page, { signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, page);
    assert.match(response.headers.get("content-type"), /text\/html/);
    await response.text();
    console.log("OK", page);
  }

  for (const route of ["/api/products", "/api/applications"]) {
    const response = await fetch(base + route, { signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, route);
    const rows = await response.json();
    assert.ok(Array.isArray(rows), route + " must return a JSON array");
    console.log("OK", route, "rows:", rows.length);
    if (route === "/api/products" && rows.length < 10) {
      console.warn("Fewer than 10 products. Check the seed data before the demo.");
    }
  }
}

check().catch((error) => {
  console.error("Check failed:", error.message);
  process.exitCode = 1;
});
