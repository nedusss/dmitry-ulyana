const form = document.querySelector("form");
const attendingFields = document.querySelector("#attending-fields");
const companionField = document.querySelector("#companion-field");
const status = document.querySelector(".form-status");
const storageKey = "dmitry-ulyana-rsvp";
const responseKey = `${storageKey}:id`;
const sheetEndpoint = form.dataset.sheetEndpoint;
const submitButton = form.querySelector('button[type="submit"]');
let responseId;

if (sheetEndpoint) {
  document.querySelector("#demo-note").hidden = true;
  form.removeAttribute("aria-describedby");
  submitButton.firstChild.textContent = "Отправить ответ ";
}

function updateFields() {
  const attending = form.elements.attendance.value === "yes";
  attendingFields.hidden = !attending;
  for (const input of attendingFields.querySelectorAll("input")) {
    input.disabled = !attending;
  }
  const hasCompanion = attending && form.elements.plusOne.value === "yes";
  companionField.hidden = !hasCompanion;
  form.elements.companion.disabled = !hasCompanion;
  form.elements.companion.required = hasCompanion;
}

try {
  responseId = localStorage.getItem(responseKey);
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && typeof saved === "object") {
    for (const input of form.querySelectorAll("input")) {
      const value = saved[input.name];
      if (typeof value !== "string") continue;
      if (input.type === "radio") input.checked = value === input.value;
      else input.value = value;
    }
    status.textContent = "Ваш сохранённый ответ можно изменить.";
  }
} catch {
  status.textContent = "Не удалось загрузить сохранённый ответ.";
}
updateFields();

form.addEventListener("input", () => {
  form.elements.guest.setCustomValidity("");
  form.elements.companion.setCustomValidity("");
  status.textContent = "";
  updateFields();
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  for (const name of ["guest", "companion"]) {
    const input = form.elements[name];
    if (!input.disabled && !input.value.trim()) {
      input.setCustomValidity("Пожалуйста, введите имя и фамилию.");
      input.reportValidity();
      return;
    }
  }
  const reply = Object.fromEntries(new FormData(form));
  reply.guest = reply.guest.trim();
  if (reply.companion) reply.companion = reply.companion.trim();
  if (sheetEndpoint) {
    submitButton.disabled = true;
    status.textContent = "Отправляем ответ…";
    try {
      responseId ||= crypto.randomUUID();
      try {
        localStorage.setItem(responseKey, responseId);
      } catch {
        // The current page retains the ID for retries.
      }
      const response = await fetch(sheetEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({ ...reply, id: responseId }),
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error("Unconfirmed RSVP");
    } catch {
      status.textContent = "Не удалось подтвердить отправку. Попробуйте ещё раз.";
      return;
    } finally {
      submitButton.disabled = false;
    }
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(reply));
    status.textContent = sheetEndpoint
      ? "Спасибо! Ваш ответ отправлен."
      : "Спасибо! Ответ сохранён в этом браузере.";
  } catch {
    status.textContent = sheetEndpoint
      ? "Спасибо! Ваш ответ отправлен."
      : "Браузер заблокировал сохранение. Попробуйте открыть приглашение в обычном окне.";
  }
});
