const CIPHER_TABLE = [
  { letter: "A", word: "Alpha", digit: "0" },
  { letter: "B", word: "Bravo", digit: "1" },
  { letter: "C", word: "Charlie", digit: "2" },
  { letter: "D", word: "Delta", digit: "3" },
  { letter: "E", word: "Echo", digit: "4" },
  { letter: "F", word: "Foxtrot", digit: "5" },
  { letter: "G", word: "Golf", digit: "6" },
  { letter: "H", word: "Hotel", digit: "7" },
  { letter: "I", word: "Imminent", digit: "8" },
  { letter: "J", word: "Juliett", digit: "9" },
];

const BY_LETTER = Object.fromEntries(CIPHER_TABLE.map((entry) => [entry.letter, entry]));
const BY_DIGIT = Object.fromEntries(CIPHER_TABLE.map((entry) => [entry.digit, entry]));
const BY_WORD = {
  ALPHA: BY_LETTER.A,
  BRAVO: BY_LETTER.B,
  CHARLIE: BY_LETTER.C,
  DELTA: BY_LETTER.D,
  ECHO: BY_LETTER.E,
  FOXTROT: BY_LETTER.F,
  GOLF: BY_LETTER.G,
  HOTEL: BY_LETTER.H,
  IMMINENT: BY_LETTER.I,
  INDIA: BY_LETTER.I,
  JULIETT: BY_LETTER.J,
  JULIET: BY_LETTER.J,
};

const STORAGE_KEY = "scp_sl_decoder_log_v1";
const MAX_NUMBERS = 9;

let mode = "decode"; // "decode" (Letters -> Numbers) | "encode" (Numbers -> Letters)
let currentRawOutput = "";
let currentNormalizedInput = "";
let currentValidCount = 0;

const inputEl = document.getElementById("cipher-input");
const inputLabelEl = document.getElementById("input-label");
const outputLabelEl = document.getElementById("output-label");
const charCountEl = document.getElementById("char-count");
const warningBannerEl = document.getElementById("warning-banner");
const outputBoxEl = document.getElementById("output-box");
const outputValueEl = document.getElementById("output-value");
const breakdownEl = document.getElementById("breakdown");
const groupToggleEl = document.getElementById("group-toggle");
const copyBtn = document.getElementById("copy-btn");
const saveBtn = document.getElementById("save-btn");
const clearBtn = document.getElementById("clear-btn");
const exampleBtn = document.getElementById("example-btn");
const backspaceBtn = document.getElementById("backspace-btn");
const modeDecodeBtn = document.getElementById("mode-decode");
const modeEncodeBtn = document.getElementById("mode-encode");
const keypadEl = document.getElementById("keypad");
const logListEl = document.getElementById("log-list");
const clearLogBtn = document.getElementById("clear-log-btn");

function parseInput(rawText) {
  const results = [];
  const trimmed = rawText.trim();
  if (!trimmed) return results;

  if (mode === "decode") {
    const tokens = trimmed.split(/[\s,;-]+/).filter(Boolean);
    for (const token of tokens) {
      const upper = token.toUpperCase();
      if (BY_WORD[upper]) {
        const entry = BY_WORD[upper];
        results.push({ valid: true, from: entry.letter, to: entry.digit, word: entry.word });
      } else {
        for (const ch of upper) {
          if (BY_LETTER[ch]) {
            const entry = BY_LETTER[ch];
            results.push({ valid: true, from: entry.letter, to: entry.digit, word: entry.word });
          } else {
            results.push({ valid: false, raw: ch });
          }
        }
      }
    }
  } else {
    const cleaned = trimmed.replace(/[\s,;-]+/g, "");
    for (const ch of cleaned) {
      if (BY_DIGIT[ch]) {
        const entry = BY_DIGIT[ch];
        results.push({ valid: true, from: entry.digit, to: entry.letter, word: entry.word });
      } else {
        results.push({ valid: false, raw: ch });
      }
    }
  }

  return results;
}

function updateKeypadState() {
  const atLimit = currentValidCount >= MAX_NUMBERS;
  for (const btn of keypadEl.querySelectorAll(".key-card")) {
    btn.disabled = atLimit;
  }
}

function render() {
  let rawValue = inputEl.value;
  const isSimpleSingleChars =
    mode === "decode"
      ? /^[A-Ja-j]+$/.test(rawValue)
      : /^[0-9]+$/.test(rawValue);

  if (isSimpleSingleChars && rawValue.length > MAX_NUMBERS) {
    inputEl.value = rawValue.slice(0, MAX_NUMBERS);
    rawValue = inputEl.value;
  }

  const allItems = parseInput(rawValue);
  const allValidItems = allItems.filter((item) => item.valid);
  const wasTruncated = allValidItems.length > MAX_NUMBERS;

  const items = [];
  let validSeen = 0;
  for (const item of allItems) {
    if (item.valid) {
      if (validSeen < MAX_NUMBERS) {
        items.push(item);
        validSeen++;
      }
    } else {
      items.push(item);
    }
  }

  const validItems = items.filter((item) => item.valid);
  const invalidChars = [...new Set(items.filter((item) => !item.valid).map((item) => item.raw))];

  currentValidCount = validItems.length;
  currentRawOutput = validItems.map((item) => item.to).join("");
  currentNormalizedInput = validItems.map((item) => item.from).join("");

  charCountEl.textContent = `${currentValidCount} / ${MAX_NUMBERS}`;
  charCountEl.classList.toggle("complete", currentValidCount === MAX_NUMBERS);
  updateKeypadState();

  const warnings = [];
  if (wasTruncated) {
    warnings.push(`Maximum of ${MAX_NUMBERS} numbers reached — extra entries were ignored.`);
  }
  if (invalidChars.length > 0) {
    const expected = mode === "decode" ? "A–J (or Alpha–Juliett / Imminent)" : "digits 0–9";
    warnings.push(`Ignored unrecognized characters: ${invalidChars.join(", ")}. Expected ${expected}.`);
  }

  if (warnings.length > 0) {
    warningBannerEl.textContent = warnings.join(" ");
    warningBannerEl.classList.remove("hidden");
  } else {
    warningBannerEl.classList.add("hidden");
  }

  if (currentRawOutput) {
    outputBoxEl.classList.remove("empty");
    outputValueEl.textContent = groupToggleEl.checked
      ? currentRawOutput.split("").join(" ")
      : currentRawOutput;
    copyBtn.disabled = false;
    saveBtn.disabled = false;
  } else {
    outputBoxEl.classList.add("empty");
    outputValueEl.textContent = "---";
    copyBtn.disabled = true;
    saveBtn.disabled = true;
  }

  breakdownEl.innerHTML = "";
  for (const item of items) {
    const chip = document.createElement("span");
    if (item.valid) {
      chip.className = "chip";
      chip.innerHTML = `
        <span class="from">${item.from}</span>
        <span class="arrow">&rarr;</span>
        <span class="to">${item.to}</span>
        <span class="word">(${item.word})</span>
      `;
    } else {
      chip.className = "chip invalid";
      chip.textContent = `? "${item.raw}"`;
    }
    breakdownEl.appendChild(chip);
  }
}

function setMode(nextMode) {
  mode = nextMode;
  const isDecode = mode === "decode";

  modeDecodeBtn.classList.toggle("active", isDecode);
  modeDecodeBtn.setAttribute("aria-selected", String(isDecode));
  modeEncodeBtn.classList.toggle("active", !isDecode);
  modeEncodeBtn.setAttribute("aria-selected", String(!isDecode));

  inputLabelEl.textContent = isDecode ? "Intercepted Letters or Words" : "Numeric Code";
  outputLabelEl.textContent = isDecode ? "Decoded Number" : "Phonetic Letters";
  inputEl.placeholder = isDecode
    ? "Type letters (e.g. ABBJJIEDB) or words (e.g. alpha bravo imminent)..."
    : "Type digits (e.g. 011998431)...";

  render();
  inputEl.focus();
}

function buildKeypad() {
  keypadEl.innerHTML = "";
  for (const entry of CIPHER_TABLE) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key-card";
    btn.innerHTML = `
      <span class="key-card-top">
        <span class="key-letter">${entry.letter}</span>
        <span class="key-digit">${entry.digit}</span>
      </span>
      <span class="key-word">${entry.word}</span>
    `;
    btn.addEventListener("click", () => {
      if (currentValidCount >= MAX_NUMBERS) return;
      inputEl.value += mode === "decode" ? entry.letter : entry.digit;
      render();
      inputEl.focus();
    });
    keypadEl.appendChild(btn);
  }
}

async function copyOutput(text = currentRawOutput, buttonEl = copyBtn) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const original = buttonEl.textContent;
    buttonEl.textContent = "Copied!";
    setTimeout(() => {
      buttonEl.textContent = original;
    }, 1200);
  } catch {
    // Fallback for file:// contexts where clipboard API may be restricted
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
    const original = buttonEl.textContent;
    buttonEl.textContent = "Copied!";
    setTimeout(() => {
      buttonEl.textContent = original;
    }, 1200);
  }
}

function loadLog() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLog(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

function renderLog() {
  const entries = loadLog();
  logListEl.innerHTML = "";

  if (entries.length === 0) {
    const empty = document.createElement("li");
    empty.className = "log-empty";
    empty.textContent = "No codes logged yet.";
    logListEl.appendChild(empty);
    return;
  }

  for (const entry of entries) {
    const li = document.createElement("li");
    li.className = "log-item";

    const codes = document.createElement("div");
    codes.className = "log-codes";
    const inSpan = document.createElement("span");
    inSpan.className = "log-in";
    inSpan.textContent = entry.input;
    const arrowSpan = document.createElement("span");
    arrowSpan.textContent = "→";
    const outSpan = document.createElement("span");
    outSpan.className = "log-out";
    outSpan.textContent = entry.output;
    codes.append(inSpan, arrowSpan, outSpan);

    const meta = document.createElement("div");
    meta.className = "log-meta";

    const time = document.createElement("span");
    time.textContent = entry.time;

    const copyEntryBtn = document.createElement("button");
    copyEntryBtn.type = "button";
    copyEntryBtn.className = "ghost-btn";
    copyEntryBtn.textContent = "Copy";
    copyEntryBtn.addEventListener("click", () => copyOutput(entry.output, copyEntryBtn));

    meta.append(time, copyEntryBtn);
    li.append(codes, meta);
    logListEl.appendChild(li);
  }
}

inputEl.addEventListener("input", render);
groupToggleEl.addEventListener("change", render);

copyBtn.addEventListener("click", () => copyOutput());
outputBoxEl.addEventListener("click", () => copyOutput());

saveBtn.addEventListener("click", () => {
  if (!currentRawOutput) return;
  const entries = loadLog();
  entries.unshift({
    input: currentNormalizedInput,
    output: currentRawOutput,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
  });
  saveLog(entries.slice(0, 20));
  renderLog();
});

clearBtn.addEventListener("click", () => {
  inputEl.value = "";
  render();
  inputEl.focus();
});

exampleBtn.addEventListener("click", () => {
  inputEl.value = mode === "decode" ? "ABBJJIEDB" : "011998431";
  render();
  inputEl.focus();
});

backspaceBtn.addEventListener("click", () => {
  inputEl.value = inputEl.value.slice(0, -1);
  render();
  inputEl.focus();
});

modeDecodeBtn.addEventListener("click", () => setMode("decode"));
modeEncodeBtn.addEventListener("click", () => setMode("encode"));

clearLogBtn.addEventListener("click", () => {
  saveLog([]);
  renderLog();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    inputEl.value = "";
    render();
    inputEl.focus();
  }
});

buildKeypad();
render();
renderLog();
