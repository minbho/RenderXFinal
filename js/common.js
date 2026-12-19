const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav");
const themeButton = document.querySelector("#theme-toggle");

function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.classList.toggle("active", open);
  burger.setAttribute("aria-expanded", String(open));
}

burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

for (const link of nav.querySelectorAll("a")) {
  link.addEventListener("click", () => setMenu(false));
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    burger.focus();
  }
});

window.matchMedia("(min-width: 768px)").addEventListener("change", () => setMenu(false));

function setTheme(theme) {
  const light = theme === "light";
  document.body.classList.toggle("light", light);
  themeButton.textContent = light ? "☾" : "☀";
  themeButton.setAttribute("aria-label", light ? "Включить тёмную тему" : "Включить светлую тему");
}

setTheme(localStorage.getItem("theme") || "dark");

themeButton.addEventListener("click", () => {
  const theme = document.body.classList.contains("light") ? "dark" : "light";
  setTheme(theme);
  localStorage.setItem("theme", theme);
});
