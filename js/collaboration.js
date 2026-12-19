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

  const phoneValue = phone.value.replace(/[\s()-]/g, "");
  if (!phoneValue) {
    showError(phone, "Пожалуйста, введите телефон.");
    ok = false;
  } else if (!/^(?:\+7|8)\d{10}$/.test(phoneValue)) {
    showError(phone, "Введите телефон как +7 700 000 00 00.");
    ok = false;
  } else {
    clearError(phone);
  }

  const emailValue = email.value.trim();
  if (emailValue !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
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


const submitButton = form.querySelector('button[type="submit"]');
const submitError = document.createElement("p");
submitError.className = "clb-error";
submitError.setAttribute("role", "alert");
success.before(submitError);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  success.hidden = true;
  submitError.textContent = "";
  if (!validateForm()) return;

  const application = Object.fromEntries(new FormData(form));
  const originalText = submitButton.textContent;
  form.inert = true;
  submitButton.disabled = true;
  submitButton.textContent = "Отправляем…";

  try {
    const response = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(application),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!response.ok) {
      submitError.textContent = result.error || "Не удалось отправить заявку.";
      return;
    }

    form.reset();
    updateCounter();
    success.hidden = false;
  } catch (error) {
    submitError.textContent = "Не удалось подтвердить отправку. Проверьте соединение с сервером.";
  } finally {
    form.inert = false;
    submitButton.disabled = false;
    submitButton.textContent = originalText;
  }
});


form.addEventListener("input", (event) => {
  submitError.textContent = "";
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
