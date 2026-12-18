// форма

const form = document.querySelector("#clb-form-element");
const success = document.querySelector("#form-success");
const company = document.querySelector("#company");
const userName = document.querySelector("#name");
const phone = document.querySelector("#phone");
const email = document.querySelector("#email");
const type = document.querySelector("#type");
const message = document.querySelector("#message");
const counter = document.querySelector("#message-counter");


function showError(input, text) {
  document.querySelector("#" + input.id + "-error").textContent = text;
  input.classList.add("invalid");
}


function clearError(input) {
  document.querySelector("#" + input.id + "-error").textContent = "";
  input.classList.remove("invalid");
}


function validateForm() {
  let ok = true;

  if (company.value.trim() === "") {
    showError(company, "Пожалуйста, введите название компании.");
    ok = false;
  } else {
    clearError(company);
  }

  if (userName.value.trim() === "") {
    showError(userName, "Пожалуйста, введите ваше имя.");
    ok = false;
  } else {
    clearError(userName);
  }

  let phoneValue = phone.value
  if (phoneValue === "") {
    showError(phone, "Пожалуйста, введите телефон.");
    ok = false;
  } else if (
    !(phoneValue.startsWith("+7") && phoneValue.length === 12) &&
    !(phoneValue.startsWith("8") && phoneValue.length === 11)
  ) {
    showError(phone, "Введите телефон как +7 700 000 00 00.");
    ok = false;
  } else {
    clearError(phone);
  }

  const emailValue = email.value.trim();
  if (emailValue !== "" && (!emailValue.includes("@") || !emailValue.includes("."))) {
    showError(email, "Введите email вида name@mail.kz.");
    ok = false;
  } else {
    clearError(email);
  }

  if (type.value === "") {
    showError(type, "Выберите тип бизнеса.");
    ok = false;
  } else {
    clearError(type);
  }

  return ok;
}


form.addEventListener("submit", (event) => {
  event.preventDefault();
  success.hidden = true;

  if (validateForm()) {
    form.reset();
    updateCounter();
    success.hidden = false;
  }
});


form.addEventListener("input", (event) => {
  if (event.target.id !== "message" && event.target.id !== "volume") {
    clearError(event.target);
  }
  success.hidden = true;
});


function updateCounter() {
  const length = message.value.length;
  counter.textContent = length + " / 300";

  if (length >= 270) {
    counter.classList.add("warning");
  } else {
    counter.classList.remove("warning");
  }
}

message.addEventListener("input", updateCounter);
