/* =========================================================
   contact.js — runs only on contact.html
   Demonstrates: form validation, a second/independent
   Fetch API + async-await call, DOM manipulation.
   ========================================================= */

function validateField(input, validatorFn, errorText) {
  const group = input.closest(".form-group");
  const errorEl = group.querySelector(".error-message");
  const isValid = validatorFn(input.value.trim());

  if (!isValid) {
    group.classList.add("has-error");
    if (errorEl) errorEl.textContent = errorText;
  } else {
    group.classList.remove("has-error");
  }
  return isValid;
}

const validators = {
  name: (val) => val.length >= 2,
  email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
  message: (val) => val.length >= 10,
};

function bindContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const nameInput = form.querySelector("#name");
  const emailInput = form.querySelector("#email");
  const messageInput = form.querySelector("#message");
  const successBox = document.querySelector(".form-success");

  // live validation as the user types/leaves a field
  nameInput.addEventListener("blur", () =>
    validateField(nameInput, validators.name, "Please enter at least 2 characters.")
  );
  emailInput.addEventListener("blur", () =>
    validateField(emailInput, validators.email, "Please enter a valid email address.")
  );
  messageInput.addEventListener("blur", () =>
    validateField(messageInput, validators.message, "Message must be at least 10 characters.")
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const validName = validateField(nameInput, validators.name, "Please enter at least 2 characters.");
    const validEmail = validateField(emailInput, validators.email, "Please enter a valid email address.");
    const validMessage = validateField(
      messageInput,
      validators.message,
      "Message must be at least 10 characters."
    );

    if (validName && validEmail && validMessage) {
      // No real backend — simulate a successful submission.
      successBox.textContent = `Thanks, ${nameInput.value.trim()}! Your message has been received.`;
      successBox.classList.add("show");
      form.reset();
      setTimeout(() => successBox.classList.remove("show"), 4000);
    } else {
      successBox.classList.remove("show");
    }
  });
}

/* ---------------------------------------------------------
   Bonus: a second, independent Fetch API + async/await demo.
   Pulls a random inspirational quote to show on the page —
   useful evidence of fetch/async usage beyond the product data.
--------------------------------------------------------- */
async function loadRandomQuote() {
  const statusEl = document.querySelector(".api-widget-status");
  if (!statusEl) return;

  statusEl.textContent = "Loading a quote…";

  try {
    const response = await fetch("https://api.quotable.io/random");
    if (!response.ok) throw new Error("Request failed");
    const data = await response.json();
    statusEl.textContent = `"${data.content}" — ${data.author}`;
  } catch (err) {
    statusEl.textContent = "Could not load a quote right now (network or API unavailable).";
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  bindContactForm();
  loadRandomQuote();

  const refreshBtn = document.querySelector("#refresh-quote-btn");
  if (refreshBtn) refreshBtn.addEventListener("click", loadRandomQuote);
});
