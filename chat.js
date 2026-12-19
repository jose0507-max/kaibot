const question = document.getElementById("question");
const form = document.querySelector(".composer__form");
const sendButton = document.querySelector(".button--send");
const conversation = document.querySelector(".screen--conversation");
const conversationState = document.getElementById("state-conversation");
const loadingState = document.getElementById("state-loading");
const contactToggle = document.getElementById("contact-toggle");
const contactDialog = document.querySelector(".contact-modal__card");
const contactOpener = document.querySelector(".app-header__contact");
const history = [];
let hasStartedChat = false;
let isWaiting = false;

function syncControls() {
  question.disabled = isWaiting;
  sendButton.disabled = isWaiting || loadingState.checked;
}

function makeAvatar(expression) {
  const namespace = "http://www.w3.org/2000/svg";
  const avatar = document.createElementNS(namespace, "svg");
  avatar.setAttribute("class", `avatar avatar--message${expression === "thinking" ? " avatar--thinking" : ""}`);
  avatar.setAttribute("viewBox", "0 0 100 100");
  avatar.setAttribute("role", "img");
  const label = expression === "thinking" ? "Kaibot pensando" : expression === "sad" ? "Kaibot apenado" : "Kaibot contento";
  avatar.setAttribute("aria-label", label);

  const base = document.createElementNS(namespace, "use");
  base.setAttribute("href", "#owl-base");
  avatar.append(base);

  const details = expression === "thinking"
    ? [
        ["path", { class: "avatar__brow", d: "m35 40 7 2m23-2-7 2" }],
        ["path", { class: "avatar__mouth", d: "M46 60h8" }],
        ["circle", { class: "avatar__thought", cx: "73", cy: "33", r: "3" }],
        ["circle", { class: "avatar__thought", cx: "81", cy: "26", r: "4" }]
      ]
    : expression === "sad"
      ? [
          ["path", { class: "avatar__brow", d: "m35 40 7 2m23-2-7 2" }],
          ["path", { class: "avatar__mouth", d: "M43 63 Q50 56 57 63" }],
          ["path", { class: "avatar__tear", d: "M75 48c-4 5-5 7-5 9a5 5 0 0 0 10 0c0-2-1-4-5-9Z" }]
        ]
      : [
          ["path", { class: "avatar__mouth", d: "M42 57 Q50 69 58 57" }],
          ["path", { class: "avatar__cheek", d: "M26 54h5M69 54h5" }]
        ];
  for (const [tag, attributes] of details) {
    const detail = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) detail.setAttribute(name, value);
    avatar.append(detail);
  }
  return avatar;
}

function makeBubble() {
  const bubble = document.createElement("div");
  bubble.className = "message__bubble";
  const eyebrow = document.createElement("span");
  eyebrow.className = "message__eyebrow";
  eyebrow.textContent = "Kaibot";
  bubble.append(eyebrow);
  return bubble;
}

function makeUserMessage(text) {
  const message = document.createElement("div");
  message.className = "message message--user";
  const bubble = document.createElement("div");
  bubble.className = "message__bubble";
  const eyebrow = document.createElement("span");
  eyebrow.className = "message__eyebrow";
  eyebrow.textContent = "Tú";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  bubble.append(eyebrow, paragraph);

  const initials = document.createElement("span");
  initials.className = "message__initials";
  initials.setAttribute("aria-hidden", "true");
  initials.textContent = "TÚ";
  message.append(bubble, initials);
  return message;
}

function makeThinkingMessage() {
  const message = document.createElement("div");
  message.className = "message message--bot";
  const bubble = makeBubble();
  const paragraph = document.createElement("p");
  paragraph.textContent = "Estoy pensando una respuesta para ti";
  const hidden = document.createElement("span");
  hidden.className = "sr-only";
  hidden.textContent = "…";
  paragraph.append(hidden);

  const typing = document.createElement("div");
  typing.className = "typing";
  typing.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 3; index += 1) typing.append(document.createElement("span"));
  bubble.append(paragraph, typing);
  message.append(makeAvatar("thinking"), bubble);
  return message;
}

function appendFormattedText(parent, text) {
  const pattern = /\*\*(.+?)\*\*/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    parent.append(document.createTextNode(text.slice(cursor, match.index)));
    const strong = document.createElement("strong");
    strong.textContent = match[1];
    parent.append(strong);
    cursor = match.index + match[0].length;
  }
  parent.append(document.createTextNode(text.slice(cursor)));
}

function renderReply(parent, text) {
  const lines = text.trim().split(/\r?\n/);
  let paragraphLines = [];
  let list = null;

  function flushParagraph() {
    if (paragraphLines.length === 0) return;
    const paragraph = document.createElement("p");
    appendFormattedText(paragraph, paragraphLines.join(" "));
    parent.append(paragraph);
    paragraphLines = [];
  }

  for (const line of lines) {
    const item = line.match(/^\s*\d+\.\s+(.+)$/);
    if (item) {
      flushParagraph();
      if (!list) {
        list = document.createElement("ol");
        list.className = "step-list";
        parent.append(list);
      }
      const listItem = document.createElement("li");
      appendFormattedText(listItem, item[1]);
      list.append(listItem);
    } else {
      list = null;
      if (line.trim()) paragraphLines.push(line.trim());
      else flushParagraph();
    }
  }
  flushParagraph();
}

function makeFeedback(text) {
  const feedback = document.createElement("div");
  feedback.className = "feedback";
  feedback.setAttribute("aria-label", "Valorar respuesta");
  const prompt = document.createElement("span");
  prompt.className = "feedback__prompt";
  prompt.textContent = "¿Te resultó útil?";

  const useful = document.createElement("button");
  useful.className = "button button--small button--outline";
  useful.type = "button";
  useful.setAttribute("aria-pressed", "false");
  useful.setAttribute("aria-label", "Sí, esta respuesta fue útil");
  useful.append(document.createTextNode("Útil "));
  const thumbsUp = document.createElement("span");
  thumbsUp.setAttribute("aria-hidden", "true");
  thumbsUp.textContent = "👍";
  useful.append(thumbsUp);

  const notUseful = document.createElement("button");
  notUseful.className = "button button--small button--outline";
  notUseful.type = "button";
  notUseful.setAttribute("aria-pressed", "false");
  notUseful.setAttribute("aria-label", "No, esta respuesta no fue útil");
  notUseful.append(document.createTextNode("No útil "));
  const thumbsDown = document.createElement("span");
  thumbsDown.setAttribute("aria-hidden", "true");
  thumbsDown.textContent = "👎";
  notUseful.append(thumbsDown);

  const copy = document.createElement("button");
  copy.className = "button button--small button--outline";
  copy.type = "button";
  copy.setAttribute("aria-label", "Copiar respuesta");
  copy.textContent = "Copiar";

  for (const button of [useful, notUseful]) {
    button.addEventListener("click", () => {
      for (const choice of [useful, notUseful]) {
        const selected = choice === button;
        choice.setAttribute("aria-pressed", String(selected));
        choice.classList.toggle("button--primary", selected);
        choice.classList.toggle("button--outline", !selected);
      }
    });
  }

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copiado";
    } catch {
      copy.textContent = "No se pudo copiar";
    }
  });

  feedback.append(prompt, useful, notUseful, copy);
  return feedback;
}

function makeBotMessage(text) {
  const message = document.createElement("div");
  message.className = "message message--bot";
  const bubble = makeBubble();
  renderReply(bubble, text);
  bubble.append(makeFeedback(text));
  message.append(makeAvatar("happy"), bubble);
  return message;
}

function makeErrorMessage(messageText) {
  const message = document.createElement("div");
  message.className = "message message--bot message--error";
  const bubble = makeBubble();
  const paragraph = document.createElement("p");
  paragraph.textContent = messageText;

  const actions = document.createElement("div");
  actions.className = "message__actions";
  const retry = document.createElement("button");
  retry.className = "button button--small button--primary";
  retry.type = "button";
  retry.textContent = "Reintentar";
  retry.addEventListener("click", () => requestReply(message));
  const contact = document.createElement("button");
  contact.className = "button button--small button--quiet";
  contact.type = "button";
  contact.dataset.contactOpen = "";
  contact.textContent = "Hablar con una persona";
  actions.append(retry, contact);
  bubble.append(paragraph, actions);
  message.append(makeAvatar("sad"), bubble);
  return message;
}

async function requestReply(previousError = null) {
  const thinking = makeThinkingMessage();
  const note = document.createElement("p");
  note.className = "loading-note";
  note.textContent = "Esto puede tomar unos segundos.";
  if (previousError) previousError.replaceWith(thinking);
  else conversation.append(thinking);
  conversation.append(note);
  conversation.scrollIntoView({ behavior: "smooth", block: "end" });
  isWaiting = true;
  syncControls();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-10) })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.reply !== "string") {
      const error = new Error(data.error || "No pude responder ahora. Intenta de nuevo.");
      error.status = response.status;
      throw error;
    }

    history.push({ role: "assistant", content: data.reply });
    history.splice(0, Math.max(0, history.length - 10));
    thinking.replaceWith(makeBotMessage(data.reply));
  } catch (error) {
    const errorText = error.status === 429
      ? "Estoy recibiendo muchas consultas. Espera un momento e intenta de nuevo."
      : "No pude responder ahora. Intenta de nuevo.";
    thinking.replaceWith(makeErrorMessage(errorText));
  } finally {
    note.remove();
    isWaiting = false;
    syncControls();
    question.focus();
    conversation.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "end" });
  }
}

function submitQuestion(text) {
  const trimmed = text.trim();
  if (!trimmed || isWaiting) return;

  conversationState.checked = true;
  if (!hasStartedChat) {
    conversation.replaceChildren();
    hasStartedChat = true;
  }

  conversation.append(makeUserMessage(trimmed));
  history.push({ role: "user", content: trimmed });
  history.splice(0, Math.max(0, history.length - 10));
  question.value = "";
  requestReply();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitQuestion(question.value);
});

document.querySelectorAll("[data-prompt]").forEach((suggestion) => {
  suggestion.addEventListener("click", () => {
    question.value = suggestion.dataset.prompt;
    submitQuestion(question.value);
  });
});

document.querySelectorAll('input[name="screen"]').forEach((state) => {
  state.addEventListener("change", syncControls);
});
syncControls();

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-contact-open]")) {
    contactToggle.checked = true;
    contactDialog.focus();
  }
  if (event.target.closest("[data-contact-close]")) {
    contactToggle.checked = false;
    contactOpener.focus();
  }
});

contactDialog.tabIndex = -1;
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && contactToggle.checked) {
    contactToggle.checked = false;
    contactOpener.focus();
  }
});