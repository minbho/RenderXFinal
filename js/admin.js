const productForm = document.querySelector("#product-form");
const products = document.querySelector("#products");
const applications = document.querySelector("#applications");
const refreshButton = document.querySelector("#refresh");
const feedback = document.querySelector("#feedback");
const notice = document.querySelector("#notice");
const count = document.querySelector("#count");
const total = document.querySelector("#total");

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function statusMessage(node, text, error = false) {
  node.classList.toggle("error", error);
  node.textContent = text;
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
  } catch {
    throw new Error("Сервер не ответил. Обновите страницу, чтобы проверить данные.");
  }
  if (response.status === 204) return;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "Не удалось получить данные от сервера.");
  }
  return data;
}

function applicationRow(item) {
  const row = document.createElement("details");
  const date = new Date(item.created_at).toLocaleString("ru-RU");
  const title = element("summary", item.company + " · " + item.name);
  title.append(element("small", date + " · " + item.type + " · " + item.volume));
  row.append(title, element("div", item.phone + (item.email ? " · " + item.email : "")));
  if (item.message) row.append(element("div", item.message));
  return row;
}

async function loadApplications() {
  refreshButton.disabled = true;
  total.textContent = "";
  statusMessage(applications, "Загрузка заявок…");
  try {
    const rows = await request("/api/applications");
    applications.replaceChildren(...rows.map(applicationRow));
    total.textContent = rows.length;
    if (!rows.length) applications.textContent = "Заявок пока нет.";
  } catch (error) {
    statusMessage(applications, error.message, true);
  } finally {
    refreshButton.disabled = false;
  }
}

function productRow(item) {
  const row = document.createElement("article");
  row.className = "product";
  const image = document.createElement("img");
  image.alt = "";
  image.addEventListener("error", () => {
    image.src = "img/clb-hero.svg";
  }, { once: true });
  image.src = item.image;
  image.referrerPolicy = "no-referrer";
  const info = document.createElement("div");
  info.append(element("strong", item.name),
    element("small", item.memory + " · " + item.price.toLocaleString("ru-RU") + " ₸"));

  const button = element("button", "Удалить");
  button.type = "button";
  button.setAttribute("aria-label", "Удалить " + item.name);
  button.addEventListener("click", async () => {
    if (!confirm("Удалить «" + item.name + "» из каталога?")) return;
    button.disabled = true;
    statusMessage(notice, "Удаление…");
    try {
      await request("/api/products/" + item.id, { method: "DELETE" });
      row.remove();
      count.textContent = products.children.length;
      if (!products.children.length) products.textContent = "Каталог пуст.";
      statusMessage(notice, "Удалено: " + item.name);
    } catch (error) {
      statusMessage(notice, error.message, true);
      button.disabled = false;
    }
  });
  row.append(image, info, button);
  return row;
}

async function loadProducts() {
  statusMessage(products, "Загрузка каталога…");
  try {
    const rows = await request("/api/products");
    products.replaceChildren(...rows.map(productRow));
    count.textContent = rows.length;
    if (!rows.length) products.textContent = "Каталог пуст.";
    const images = document.querySelector("#images");
    for (const path of new Set(rows.map(item => item.image))) {
      images.append(new Option(path, path));
    }
  } catch (error) {
    statusMessage(products, error.message, true);
  } finally {
    productForm.inert = false;
  }
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (productForm.inert) return;
  const data = Object.fromEntries(new FormData(productForm));
  data.price = Number(data.price);
  data.power = Number(data.power);
  productForm.inert = true;
  statusMessage(feedback, "Сохранение…");
  try {
    const item = await request("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    productForm.reset();
    statusMessage(feedback, "Добавлено: " + item.name);
    statusMessage(notice, "");
    if (products.classList.contains("error")) {
      await loadProducts();
    } else {
      if (!products.children.length) products.textContent = "";
      products.prepend(productRow(item));
      products.scrollTop = 0;
      count.textContent = products.children.length;
    }
  } catch (error) {
    statusMessage(feedback, error.message, true);
  } finally {
    productForm.inert = false;
  }
});

refreshButton.addEventListener("click", loadApplications);
productForm.inert = true;
loadApplications();
loadProducts();
