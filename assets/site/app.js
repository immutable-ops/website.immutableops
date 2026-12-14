const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const menu = $("#menu"),
  nav = $("#links"),
  theme = $("#theme");
theme.hidden = menu.hidden = false;
function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", dark);
  theme.textContent = dark ? "☀" : "☾";
}
setTheme(root.dataset.theme === "dark");
theme.onclick = () => {
  setTheme(root.dataset.theme !== "dark");
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {}
};
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});
const filters = document.querySelectorAll("[data-topic]");
function topic(index) {
  filters.forEach((btn) =>
    btn.setAttribute("aria-pressed", btn.dataset.topic === index),
  );
  document
    .querySelectorAll("[data-panel]")
    .forEach((el) => (el.hidden = el.dataset.panel !== index));
}
filters.forEach((btn) => (btn.onclick = () => topic(btn.dataset.topic)));
topic("0");
if (
  "IntersectionObserver" in window &&
  matchMedia("(prefers-reduced-motion:no-preference)").matches
) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("arrive");
        observer.unobserve(entry.target);
      }
  });
  document
    .querySelectorAll("article,.flow")
    .forEach((el) => observer.observe(el));
}
function showQuiz() {
  const selected = document.getElementById(location.hash.slice(1));
  const active = selected?.matches(".quiz") ? selected : $(".quiz");
  document
    .querySelectorAll(".quiz")
    .forEach((form) => (form.hidden = form !== active));
  document
    .querySelectorAll(".filters a")
    .forEach((a) => a.setAttribute("aria-current", a.hash === "#" + active.id));
}
if ($(".quiz")) {
  showQuiz();
  addEventListener("hashchange", showQuiz);
}
for (const form of document.querySelectorAll(".quiz")) {
  const result = form.querySelector("[role=status]");
  form.querySelector("button").disabled = false;
  let download;
  function clear() {
    result.replaceChildren();
    if (download) URL.revokeObjectURL(download);
  }
  form.onreset = form.onchange = clear;
  form.onsubmit = (e) => {
    e.preventDefault();
    clear();
    const answers = [...new FormData(form).values()].map(Number);
    const score = answers.reduce((a, b) => a + b) * 10;
    const title = `${form.id} · ${score}% · ${score < 40 ? "Getting started" : score < 80 ? "Developing" : "Established"}`;
    const feedback = [...form.querySelectorAll("fieldset")].map((field, i) => ({
      question: field.querySelector("legend").textContent,
      answer: answers[i],
      tip: field.dataset.tip,
    }));
    const recommendations = feedback
      .filter((row) => row.answer < 2)
      .sort((a, b) => a.answer - b.answer)
      .map((row) => row.tip);
    if (!recommendations.length)
      recommendations.push(
        "Validate your answers with a sample of recent work and repeat the review next quarter.",
      );
    const note =
      "Self-reported planning guide only. This score does not certify compliance or security.";
    const report = [
      "ImmutableOps",
      title,
      new Date().toISOString().slice(0, 10),
      note,
      "",
      ...feedback.map(
        (row) =>
          row.question + " " + ["Missing", "Partial", "Consistent"][row.answer],
      ),
      "",
      "Recommended actions",
      ...recommendations,
    ].join("\n");
    download = URL.createObjectURL(
      new Blob([report], { type: "text/plain;charset=utf-8" }),
    );
    result.innerHTML = `<h3>${title}</h3><progress max="100" value="${score}" aria-label="Readiness score"></progress><ol></ol><p>${note}</p><a class="more" download="ImmutableOps-${form.id}.txt" href="${download}">Download report ↓</a> · <a href="consultation.html">Discuss results ↗</a>`;
    for (const tip of recommendations) {
      const li = document.createElement("li");
      li.textContent = tip;
      result.querySelector("ol").append(li);
    }
    result.focus();
  };
}
for (const walk of document.querySelectorAll(".walk")) {
  const buttons = walk.querySelectorAll("button");
  const notes = walk.querySelectorAll("p");
  function select(index) {
    buttons.forEach((button, i) =>
      button.setAttribute("aria-pressed", i === index),
    );
    notes.forEach((note, i) => (note.hidden = i !== index));
  }
  buttons.forEach((button, i) => (button.onclick = () => select(i)));
  select(0);
}
function referral() {
  if (!document.referrer) return "unknown";
  const host = new URL(document.referrer).hostname;
  if (host === location.hostname) return "internal";
  for (const [domain, category] of Object.entries({
    "chatgpt.com": "chatgpt",
    "chat.openai.com": "chatgpt",
    "claude.ai": "claude",
    "perplexity.ai": "perplexity",
    "gemini.google.com": "gemini",
    "copilot.microsoft.com": "copilot",
  })) {
    if (host === domain || host.endsWith("." + domain)) return category;
  }
  return "other";
}
const api = window.immutableApi;
async function request(path, data) {
  const res = await fetch(api + path, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(8000),
    ...(data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {}),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}
if (api && navigator.doNotTrack !== "1" && !navigator.globalPrivacyControl) {
  request("/view", {
    source: referral(),
    page: location.pathname.split("/").pop() || "index.html",
  }).catch(() => {});
}
async function consultation(form) {
  if (window.bookingURL) {
    const calendar = document.createElement("a");
    calendar.href = window.bookingURL;
    calendar.className = "button";
    calendar.rel = "noreferrer";
    calendar.textContent = "Choose a live calendar slot ↗";
    form.before(calendar);
  }
  const fields = form.elements;
  const submit = form.querySelector("button");
  const status = form.querySelector("[role=status]");
  const service = new URLSearchParams(location.search).get("service");
  if ([...fields.topic.options].some((o) => o.value === service))
    fields.topic.value = service;
  let online = false;
  const nowEAT = () =>
    new Date(Date.now() + 10800000).toISOString().slice(0, 16);
  fields.time.min = nowEAT();
  if (api)
    try {
      const { slots } = await request("/slots");
      const select = document.createElement("select");
      select.name = "time";
      select.add(new Option("General enquiry", ""));
      slots.forEach((slot) =>
        select.add(new Option(slot.replace("T", " ") + " EAT", slot)),
      );
      $("#when").replaceChildren("Consultation slot (EAT)", select);
      $("#mode").textContent =
        "Choose an available slot to reserve it or send a general enquiry. We will follow up by email.";
      submit.textContent = "Submit request";
      online = true;
    } catch {}
  submit.disabled = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return;
    if (data.time && data.time <= nowEAT()) {
      status.textContent = "Please choose a future time.";
      return;
    }
    if (!online) {
      const body = [
        data.name,
        data.email,
        data.time ? data.time + " EAT" : "",
        data.message,
      ].join("\n");
      const subject = fields.topic.selectedOptions[0].textContent;
      location.href =
        "mailto:info@immutableops.io?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
      status.textContent =
        "Send the draft in your mail app. If it did not open, email info@immutableops.io directly.";
      return;
    }
    submit.disabled = true;
    status.textContent = "Submitting…";
    try {
      const { reference } = await request("/enquiry", data);
      form.reset();
      status.textContent =
        (data.time
          ? "Reserved " + data.time.replace("T", " ") + " EAT. "
          : "Enquiry received. ") +
        "Reference " +
        reference +
        ".";
      submit.textContent = "Submitted";
    } catch (err) {
      status.textContent =
        err.message === "409"
          ? "Slot unavailable. Choose another time."
          : "Unable to confirm. Please contact info@immutableops.io before retrying.";
      submit.disabled = false;
    }
  };
}
if ($("#enquiry")) consultation($("#enquiry"));
