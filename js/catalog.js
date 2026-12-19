// карточки

const cards = document.querySelector("#cards");
const emptyMessage = document.querySelector("#cards-empty");
const searchInput = document.querySelector("#search");
const filterButtons = document.querySelectorAll("[data-brand-filter]");

const catalogStatus = document.querySelector("#catalog-status");
let items = null;
let currentBrand = "all";

// создает одну карточку
function createCard(item) {
  const card = document.createElement("article");
  card.className = "card";

  const img = document.createElement("img");
  img.className = "card-img";
  img.addEventListener("error", () => {
    img.src = "img/clb-hero.svg";
  }, { once: true });
  img.src = item.image;
  img.alt = "Видеокарта " + item.name;

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = item.name;

  const text = document.createElement("p");
  text.className = "card-text";
  text.textContent = item.memory + ", " + item.power + " Вт. " + item.purpose;

  const price = document.createElement("p");
  price.className = "card-price";
  price.textContent = item.price.toLocaleString("ru-RU") + " ₸";

  body.append(title, text, price);
  card.append(img, body);
  return card;
}

// фильтр
function renderCards() {
  if (items === null) return;

  const search = searchInput.value.trim().toLowerCase();
  cards.textContent = "";
  let count = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const brandOk = currentBrand === "all" || item.brand === currentBrand;
    const nameOk = item.name.toLowerCase().includes(search);

    if (brandOk && nameOk) {
      cards.append(createCard(item));
      count++;
    }
  }

  emptyMessage.hidden = count > 0;
}

// кнопки фильтра
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", () => {
    currentBrand = filterButtons[i].dataset.brandFilter;

    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("active");
    }
    filterButtons[i].classList.add("active");

    renderCards();
  });
}

searchInput.addEventListener("input", renderCards);

async function loadProducts() {
  try {
    const response = await fetch("/api/products", {
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("HTTP " + response.status);

    const products = await response.json();
    if (!Array.isArray(products)) throw new Error("Invalid product list");

    if (products.length === 0) {
      catalogStatus.textContent = "В каталоге пока нет видеокарт.";
      return;
    }

    items = products;
    renderCards();
    catalogStatus.hidden = true;
  } catch (error) {
    items = null;
    cards.replaceChildren();
    catalogStatus.textContent = "Не удалось загрузить каталог. Обновите страницу, чтобы повторить попытку.";
  }
}

loadProducts();
