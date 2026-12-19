const VERSION = "v2.0";
const LAST_UPDATED = "Dec 18, 2026 · 8:40 PM EST";
const MAX_LENGTH = 9;

const KEY = [
  { letter: "A", word: "Alpha", num: "0" },
  { letter: "B", word: "Bravo", num: "1" },
  { letter: "C", word: "Charlie", num: "2" },
  { letter: "D", word: "Delta", num: "3" },
  { letter: "E", word: "Echo", num: "4" },
  { letter: "F", word: "Foxtrot", num: "5" },
  { letter: "G", word: "Golf", num: "6" },
  { letter: "H", word: "Hotel", num: "7" },
  { letter: "I", word: "Imminent", num: "8" },
  { letter: "J", word: "Juliett", num: "9" },
];

const LETTER_TO_NUM = Object.fromEntries(KEY.map((k) => [k.letter, k.num]));

const inputEl = document.getElementById("code-input");
const counterEl = document.getElementById("counter");
const slotsEl = document.getElementById("slots");
const copyBtn = document.getElementById("copy-btn");
const clearBtn = document.getElementById("clear-btn");
const keyGridEl = document.getElementById("key-grid");
const versionInfoEl = document.getElementById("version-info");

let currentOutput = "";

function sanitize(value) {
  return value.toUpperCase().replace(/[^A-J]/g, "").slice(0, MAX_LENGTH);
}

function buildSlots() {
  slotsEl.innerHTML = "";
  for (let i = 0; i < MAX_LENGTH; i++) {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.textContent = "·";
    slotsEl.appendChild(slot);
  }
}

function buildKeyGrid() {
  keyGridEl.innerHTML = "";
  for (const item of KEY) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key-btn";
    btn.innerHTML = `
      <span class="key-top">
        <span class="key-letter">${item.letter}</span>
        <span class="key-num">${item.num}</span>
      </span>
      <span class="key-word">${item.word}</span>
    `;
    btn.addEventListener("click", () => {
      if (inputEl.value.length >= MAX_LENGTH) return;
      inputEl.value = sanitize(inputEl.value + item.letter);
      render();
      inputEl.focus();
    });
    keyGridEl.appendChild(btn);
  }
}

function render() {
  const clean = sanitize(inputEl.value);
  if (inputEl.value !== clean) {
    inputEl.value = clean;
  }

  currentOutput = [...clean].map((ch) => LETTER_TO_NUM[ch]).join("");

  counterEl.textContent = `${clean.length} / ${MAX_LENGTH}`;
  counterEl.classList.toggle("full", clean.length === MAX_LENGTH);

  const slots = slotsEl.children;
  for (let i = 0; i < MAX_LENGTH; i++) {
    const digit = currentOutput[i];
    if (digit !== undefined) {
      slots[i].textContent = digit;
      slots[i].classList.add("filled");
    } else {
      slots[i].textContent = "·";
      slots[i].classList.remove("filled");
    }
  }

  slotsEl.classList.toggle("has-output", currentOutput.length > 0);
  copyBtn.disabled = currentOutput.length === 0;

  const atLimit = clean.length >= MAX_LENGTH;
  for (const btn of keyGridEl.querySelectorAll(".key-btn")) {
    btn.disabled = atLimit;
  }
}

async function copyOutput() {
  if (!currentOutput) return;
  try {
    await navigator.clipboard.writeText(currentOutput);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = currentOutput;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }
  copyBtn.textContent = "Copied";
  setTimeout(() => {
    copyBtn.textContent = "Copy";
  }, 1100);
}

inputEl.addEventListener("input", render);

clearBtn.addEventListener("click", () => {
  inputEl.value = "";
  render();
  inputEl.focus();
});

copyBtn.addEventListener("click", copyOutput);
slotsEl.addEventListener("click", copyOutput);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    inputEl.value = "";
    render();
    inputEl.focus();
  }
});

versionInfoEl.textContent = `${VERSION} · Last updated ${LAST_UPDATED}`;
buildSlots();
buildKeyGrid();
render();
