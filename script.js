const VERSION = "v2.5";
const LAST_UPDATED = "Dec 18, 2026 · 11:33 PM EST";
const MAX_LENGTH = 9;
const SOUND_KEY = "mayhem_sound_enabled";

const KEY = [
  { letter: "A", word: "Alpha", spoken: "Alpha", num: "0" },
  { letter: "B", word: "Bravo", spoken: "Bravo", num: "1" },
  { letter: "C", word: "Charlie", spoken: "Charlie", num: "2" },
  { letter: "D", word: "Delta", spoken: "Delta", num: "3" },
  { letter: "E", word: "Echo", spoken: "Echo", num: "4" },
  { letter: "F", word: "Foxtrot", spoken: "Foxtrot", num: "5" },
  { letter: "G", word: "Golf", spoken: "Golf", num: "6" },
  { letter: "H", word: "Hotel", spoken: "Hotel", num: "7" },
  { letter: "I", word: "Imminent", spoken: "Imminent", num: "8" },
  { letter: "J", word: "Juliett", spoken: "Juliet", num: "9" },
];

const LETTER_TO_NUM = Object.fromEntries(KEY.map((k) => [k.letter, k.num]));

const versionInfoEl = document.getElementById("version-info");
if (versionInfoEl) {
  versionInfoEl.textContent = `${VERSION} · Last updated ${LAST_UPDATED}`;
}

// Subtle falling snow background
function initSnow() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const flakes = [];
  const FLAKE_COUNT = 38;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < FLAKE_COUNT; i++) {
    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.7,
      speed: 0.25 + Math.random() * 0.55,
      drift: (Math.random() - 0.5) * 0.35,
      alpha: 0.14 + Math.random() * 0.26,
    });
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.y += f.speed;
      f.x += f.drift + Math.sin(f.y * 0.015) * 0.15;
      if (f.y > height + 4) {
        f.y = -4;
        f.x = Math.random() * width;
      }
      if (f.x < -4) f.x = width + 4;
      if (f.x > width + 4) f.x = -4;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(214, 234, 252, ${f.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

initSnow();

// Desktop app (pywebview) Always-on-Top button
const pinBtn = document.getElementById("pin-btn");
function initDesktopPin() {
  if (!pinBtn || !window.pywebview || !window.pywebview.api) return;
  pinBtn.hidden = false;

  const setPinState = (pinned) => {
    pinBtn.setAttribute("aria-pressed", String(Boolean(pinned)));
    pinBtn.textContent = pinned ? "Pin: On" : "Pin: Off";
  };

  window.pywebview.api.get_on_top().then(setPinState).catch(() => {});

  pinBtn.addEventListener("click", () => {
    window.pywebview.api.toggle_on_top().then(setPinState).catch(() => {});
  });
}

if (window.pywebview && window.pywebview.api) {
  initDesktopPin();
} else {
  window.addEventListener("pywebviewready", initDesktopPin, { once: true });
}

// Translator page logic (skipped on guide.html)
const inputEl = document.getElementById("code-input");
if (inputEl) {
  const counterEl = document.getElementById("counter");
  const slotsEl = document.getElementById("slots");
  const copyBtn = document.getElementById("copy-btn");
  const clearBtn = document.getElementById("clear-btn");
  const keyGridEl = document.getElementById("key-grid");
  const soundBtn = document.getElementById("sound-btn");

  let currentOutput = "";
  let soundEnabled = true;
  let preferredVoice = null;
  let speakTimer = null;

  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved !== null) soundEnabled = saved === "true";
  } catch {
    // Ignore storage access issues
  }

  function loadVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    preferredVoice =
      voices.find((v) => v.lang === "en-US" && v.localService) ||
      voices.find((v) => v.lang.startsWith("en-US")) ||
      voices.find((v) => v.lang.startsWith("en")) ||
      null;
  }

  if ("speechSynthesis" in window) {
    loadVoice();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoice);
  }

  function updateSoundButton() {
    if (!("speechSynthesis" in window)) {
      soundBtn.hidden = true;
      return;
    }
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  }

  function speakWord(word) {
    if (!soundEnabled || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const say = () => {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = "en-US";
      utterance.rate = 1.15;
      if (preferredVoice) utterance.voice = preferredVoice;
      synth.speak(utterance);
    };

    if (speakTimer) {
      clearTimeout(speakTimer);
      speakTimer = null;
    }

    if (synth.speaking || synth.pending) {
      synth.cancel();
      speakTimer = setTimeout(say, 15);
    } else {
      say();
    }
  }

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
        speakWord(item.spoken);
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

  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    if (!soundEnabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    try {
      localStorage.setItem(SOUND_KEY, String(soundEnabled));
    } catch {
      // Ignore storage access issues
    }
    updateSoundButton();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      inputEl.value = "";
      render();
      inputEl.focus();
    }
  });

  updateSoundButton();
  buildSlots();
  buildKeyGrid();
  render();
}
