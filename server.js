const fs = require("node:fs/promises");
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

app.get("/admin.html", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

app.get("/collaboration.html", (req, res) => {
  res.sendFile(path.join(__dirname, "collaboration.html"));
});

app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, brand, price, memory, power, purpose, image FROM products ORDER BY id"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Failed to load products:", error.message);
    res.status(500).json({ error: "Не удалось загрузить каталог." });
  }
});

const businessTypes = [
  "Компьютерный клуб", "Студия 3D и монтажа", "Сборщик ПК", "IT-компания", "Другое"
];
const monthlyVolumes = [
  "5–9 видеокарт", "10–19 видеокарт", "20–34 видеокарты", "35–49 видеокарт", "50 и больше"
];

app.use(express.json());
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Некорректный формат JSON." });
  }
  if (error.status === 413) {
    return res.status(413).json({ error: "Слишком большой запрос." });
  }
  if (error.status === 415) {
    return res.status(415).json({ error: "Используйте JSON в кодировке UTF-8." });
  }
  next(error);
});

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0 && value <= 2147483647;
}

app.post("/api/products", async (req, res) => {
  const data = req.body;
  if (!data || Array.isArray(data)) {
    return res.status(400).json({ error: "Отправьте данные видеокарты в формате JSON." });
  }

  const fields = ["name", "brand", "memory", "purpose", "image"];
  for (const field of fields) {
    if (typeof data[field] !== "string" || !data[field].trim() || data[field].includes("\0")) {
      return res.status(400).json({ error: "Проверьте поле " + field + "." });
    }
  }

  const name = data.name.trim();
  const brand = data.brand.trim();
  const memory = data.memory.trim();
  const purpose = data.purpose.trim();
  const image = data.image.trim();
  const { price, power } = data;

  if (name.length > 150 || memory.length > 60) {
    return res.status(400).json({ error: "Название — до 150 символов, память — до 60." });
  }
  if (!["NVIDIA", "AMD", "Intel"].includes(brand)) {
    return res.status(400).json({ error: "Выберите NVIDIA, AMD или Intel." });
  }
  const localImage = /^\/?img\/[\w .-]+\.(svg|png|jpe?g|webp|avif)$/i.test(image);
  const webImage = /^https?:\/\//i.test(image) && URL.canParse(image);
  if (!localImage && !webImage) {
    return res.status(400).json({ error: "Укажите путь img/... или ссылку на изображение." });
  }
  if (localImage) {
    const file = path.join(__dirname, "img", path.basename(image));
    const info = await fs.stat(file).catch(() => null);
    if (!info?.isFile()) {
      return res.status(400).json({ error: "Изображение не найдено в папке img." });
    }
  }
  if (!isPositiveInteger(price) || !isPositiveInteger(power)) {
    return res.status(400).json({ error: "Цена и мощность должны быть положительными целыми числами." });
  }

  try {
    const result = await pool.query(
      "INSERT INTO products (name, brand, price, memory, power, purpose, image) " +
      "VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
      [name, brand, price, memory, power, purpose, image]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to add product:", error.message);
    res.status(500).json({ error: "Не удалось добавить видеокарту." });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!/^[1-9]\d*$/.test(req.params.id) || !isPositiveInteger(id)) {
    return res.status(404).json({ error: "Видеокарта не найдена." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Видеокарта не найдена." });
    }
    res.status(204).end();
  } catch (error) {
    console.error("Failed to delete product:", error.message);
    res.status(500).json({ error: "Не удалось удалить видеокарту." });
  }
});

app.get("/api/applications", async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    const result = await pool.query(
      "SELECT id, company, name, phone, email, type, volume, message, created_at " +
      "FROM applications ORDER BY created_at DESC, id DESC"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Failed to load applications:", error.message);
    res.status(500).json({ error: "Не удалось загрузить заявки." });
  }
});

app.post("/api/applications", async (req, res) => {
  const data = req.body;
  if (!data || Array.isArray(data)) {
    return res.status(400).json({ error: "Отправьте заявку в формате JSON." });
  }

  const fields = ["company", "name", "phone", "email", "type", "volume", "message"];
  for (const field of fields) {
    if (data[field] !== undefined && (typeof data[field] !== "string" || data[field].includes("\0"))) {
      return res.status(400).json({ error: "Поля заявки должны быть строками." });
    }
  }

  const company = data.company?.trim();
  const name = data.name?.trim();
  const phone = data.phone?.replace(/[\s()-]/g, "");
  const email = data.email?.trim() || null;
  const message = data.message?.trim() || null;

  if (!company || company.length > 150) {
    return res.status(400).json({ error: "Укажите компанию (до 150 символов)." });
  }
  if (!name || name.length > 100) {
    return res.status(400).json({ error: "Укажите имя (до 100 символов)." });
  }
  if (!phone || !/^(?:\+7|8)\d{10}$/.test(phone)) {
    return res.status(400).json({ error: "Введите телефон в формате +7 700 000 00 00." });
  }
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return res.status(400).json({ error: "Проверьте адрес электронной почты." });
  }
  if (!businessTypes.includes(data.type) || !monthlyVolumes.includes(data.volume)) {
    return res.status(400).json({ error: "Выберите тип бизнеса и объём в месяц." });
  }
  if (message && message.length > 300) {
    return res.status(400).json({ error: "Сообщение должно быть не длиннее 300 символов." });
  }

  try {
    const result = await pool.query(
      "INSERT INTO applications (company, name, phone, email, type, volume, message) " +
      "VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
      [company, name, phone, email, data.type, data.volume, message]
    );
    res.status(201).json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to save application:", error.message);
    res.status(500).json({ error: "Не удалось сохранить заявку." });
  }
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
