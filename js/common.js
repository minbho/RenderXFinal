const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav");
const themeButton = document.querySelector("#theme-toggle");

// бургер-меню
burger.addEventListener("click", () => {
  nav.classList.toggle("open");
  burger.classList.toggle("active");
});

const links = document.querySelectorAll(".nav-link");
for (let i = 0; i < links.length; i++) {
  links[i].addEventListener("click", () => {
    nav.classList.remove("open");
    burger.classList.remove("active");
  });
}

// смена темы
function setTheme(theme) {
  if (theme === "light") {
    document.body.classList.add("light");
    themeButton.textContent = "☾";
  } else {
    document.body.classList.remove("light");
    themeButton.textContent = "☀";
  }
}

let savedTheme = localStorage.getItem("theme");
if (savedTheme === null) {
  savedTheme = "dark";
}
setTheme(savedTheme);

themeButton.addEventListener("click", () => {
  let newTheme = "light";
  if (document.body.classList.contains("light")) {
    newTheme = "dark";
  }
  setTheme(newTheme);
  localStorage.setItem("theme", newTheme);
});
