const VERSION = "v2.13";
const LAST_UPDATED = "Dec 21, 2026 · 10:56 PM EST";
const MAX_LENGTH = 9;
const SOUND_KEY = "mayhem_sound_enabled";
const SNOW_KEY = "mayhem_snow_enabled";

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

const LETTER_MAP = Object.fromEntries(KEY.map((k) => [k.letter, k]));

const versionInfoEl = document.getElementById("version-info");
if (versionInfoEl) {
  versionInfoEl.textContent = `${VERSION} · Last updated ${LAST_UPDATED}`;
}

// Toast helper
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 1500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }
}

// Copyable Discord handle on disclaimer.html
const copyHandleBtn = document.getElementById("copy-handle-btn");
if (copyHandleBtn) {
  copyHandleBtn.addEventListener("click", async () => {
    await copyText("@1nter");
    showToast("Copied @1nter");
  });
}

// 3-layer parallax winter snow with gentle wind sway
const snowBtn = document.getElementById("snow-btn");
const snowCanvas = document.getElementById("snow-canvas");
let snowEnabled = true;
let blizzardMode = false;
let breachMode = false;
let rebuildSnowFlakes = null;
try {
  const savedSnow = localStorage.getItem(SNOW_KEY);
  if (savedSnow !== null) snowEnabled = savedSnow === "true";
} catch {
  // Ignore storage issues
}

function updateSnowUi() {
  if (snowBtn) {
    snowBtn.setAttribute("aria-pressed", String(snowEnabled));
    snowBtn.textContent = snowEnabled ? "Snow: On" : "Snow: Off";
  }
  if (snowCanvas) {
    snowCanvas.classList.toggle("off", !snowEnabled);
  }
}

function initSnow() {
  updateSnowUi();
  if (!snowCanvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = snowCanvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let windTarget = 0;
  let windCurrent = 0;
  const flakes = [];
  function buildFlakes() {
    flakes.length = 0;
    const layers = blizzardMode
      ? [
          { count: 50, rMin: 0.9, rMax: 1.6, sMin: 0.85, sMax: 1.55, aMin: 0.30, aMax: 0.55, depth: 0.65 },
          { count: 40, rMin: 1.6, rMax: 2.5, sMin: 1.55, sMax: 2.40, aMin: 0.42, aMax: 0.70, depth: 1.35 },
          { count: 26, rMin: 2.5, rMax: 3.8, sMin: 2.30, sMax: 3.40, aMin: 0.32, aMax: 0.56, depth: 2.35 },
        ]
      : [
          { count: 24, rMin: 0.9, rMax: 1.5, sMin: 0.28, sMax: 0.52, aMin: 0.24, aMax: 0.42, depth: 0.45 },
          { count: 20, rMin: 1.5, rMax: 2.3, sMin: 0.55, sMax: 0.92, aMin: 0.34, aMax: 0.56, depth: 1.0 },
          { count: 14, rMin: 2.3, rMax: 3.4, sMin: 0.95, sMax: 1.40, aMin: 0.28, aMax: 0.48, depth: 1.85 },
        ];

    for (const layer of layers) {
      for (let i = 0; i < layer.count; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: layer.rMin + Math.random() * (layer.rMax - layer.rMin),
          speed: layer.sMin + Math.random() * (layer.sMax - layer.sMin),
          drift: (Math.random() - 0.5) * 0.38,
          alpha: layer.aMin + Math.random() * (layer.aMax - layer.aMin),
          depth: layer.depth,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  resize();
  buildFlakes();
  rebuildSnowFlakes = buildFlakes;
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    windTarget = ((e.clientX / Math.max(width, 1)) - 0.5) * 2.0;
  });

  let tick = 0;
  function step() {
    tick += 0.016;
    windCurrent += (windTarget - windCurrent) * 0.05;

    if (snowEnabled) {
      const gust = blizzardMode ? (1.8 + Math.sin(tick * 2.5) * 0.9) : 0;
      const rgb = breachMode ? "252, 165, 165" : "207, 250, 254";
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed;
        f.x += f.drift + (windCurrent + gust) * f.depth + Math.sin(tick * 1.4 + f.phase) * (0.24 * f.depth);

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -8) f.x = width + 8;
        if (f.x > width + 8) f.x = -8;

        const twinkle = f.alpha * (0.8 + 0.2 * Math.sin(tick * 2.2 + f.phase));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${twinkle.toFixed(3)})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

if (snowBtn) {
  snowBtn.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    try {
      localStorage.setItem(SNOW_KEY, String(snowEnabled));
    } catch {
      // Ignore storage issues
    }
    updateSnowUi();
  });
}

initSnow();

// Translator page logic (skipped on guide.html / disclaimer.html)
const inputEl = document.getElementById("code-input");
if (inputEl) {
  const translatorPanel = document.querySelector(".translator");
  const counterEl = document.getElementById("counter");
  const slotsEl = document.getElementById("slots");
  const phoneticStripEl = document.getElementById("phonetic-strip");
  const copyBtn = document.getElementById("copy-btn");
  const speakBtn = document.getElementById("speak-btn");
  const backBtn = document.getElementById("back-btn");
  const clearBtn = document.getElementById("clear-btn");
  const keyGridEl = document.getElementById("key-grid");
  const soundBtn = document.getElementById("sound-btn");

  const keyBtnByLetter = {};
  let currentOutput = "";
  let prevClean = "";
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
      speakBtn.hidden = true;
      return;
    }
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  }

  function speakText(text, force = false, rate = 1.15) {
    if ((!soundEnabled && !force) || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const say = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = rate;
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

  function flashKeyCard(letter) {
    const btn = keyBtnByLetter[letter];
    if (!btn) return;
    btn.classList.remove("flash");
    void btn.offsetWidth;
    btn.classList.add("flash");
    setTimeout(() => btn.classList.remove("flash"), 160);
  }

  function triggerCompletionWave() {
    const slots = slotsEl.children;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      setTimeout(() => {
        slot.classList.remove("wave");
        void slot.offsetWidth;
        slot.classList.add("wave");
      }, i * 32);
    }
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
        speakText(item.spoken);
        inputEl.focus();
      });
      keyBtnByLetter[item.letter] = btn;
      keyGridEl.appendChild(btn);
    }
  }

  function render() {
    const clean = sanitize(inputEl.value);
    if (inputEl.value !== clean) {
      inputEl.value = clean;
    }

    const letters = [...clean];
    currentOutput = letters.map((ch) => LETTER_MAP[ch].num).join("");

    counterEl.textContent = `${clean.length} / ${MAX_LENGTH}`;
    counterEl.classList.toggle("full", clean.length === MAX_LENGTH);
    if (translatorPanel) {
      translatorPanel.classList.toggle("complete", clean.length === MAX_LENGTH);
    }

    const slots = slotsEl.children;
    for (let i = 0; i < MAX_LENGTH; i++) {
      const digit = currentOutput[i];
      const slot = slots[i];
      if (digit !== undefined) {
        const isNew = i >= prevClean.length || prevClean[i] !== clean[i];
        slot.textContent = digit;
        slot.classList.add("filled");
        if (isNew) {
          slot.classList.remove("pop");
          void slot.offsetWidth;
          slot.classList.add("pop");
        }
      } else {
        slot.textContent = "·";
        slot.classList.remove("filled", "pop", "wave", "tint-green", "tint-red");
      }
    }

    if (clean.length === prevClean.length + 1) {
      flashKeyCard(clean[clean.length - 1]);
    }
    if (clean.length === MAX_LENGTH && prevClean.length < MAX_LENGTH) {
      triggerCompletionWave();
      checkCodeEasterEgg(clean);
    }

    if (letters.length > 0) {
      phoneticStripEl.textContent = letters.map((ch) => LETTER_MAP[ch].word).join(" · ");
      phoneticStripEl.classList.remove("empty");
    } else {
      phoneticStripEl.textContent = "Type or tap letters A–J";
      phoneticStripEl.classList.add("empty");
    }

    slotsEl.classList.toggle("has-output", currentOutput.length > 0);
    copyBtn.disabled = currentOutput.length === 0;
    speakBtn.disabled = currentOutput.length === 0;
    backBtn.disabled = clean.length === 0;

    const atLimit = clean.length >= MAX_LENGTH;
    for (const btn of keyGridEl.querySelectorAll(".key-btn")) {
      btn.disabled = atLimit;
    }

    prevClean = clean;
  }

  async function copyOutput() {
    if (!currentOutput) return;
    await copyText(currentOutput);
    copyBtn.textContent = "Copied";
    showToast(`Copied ${currentOutput}`);
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1100);
  }

  inputEl.addEventListener("input", render);

  backBtn.addEventListener("click", () => {
    if (!inputEl.value) return;
    inputEl.value = inputEl.value.slice(0, -1);
    render();
    inputEl.focus();
  });

  clearBtn.addEventListener("click", () => {
    inputEl.value = "";
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    render();
    inputEl.focus();
  });

  speakBtn.addEventListener("click", () => {
    if (!currentOutput) return;
    speakText([...currentOutput].join(", "), true, 1.0);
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
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      render();
      inputEl.focus();
    }
  });

  function checkCodeEasterEgg(clean) {
    const slots = slotsEl.children;
    const tint = (cls) => {
      for (const s of slots) {
        s.classList.remove("tint-green", "tint-red");
        s.classList.add(cls);
      }
    };

    switch (clean) {
      case "AIFFFBEGD":
        showToast("SCP-079: Ascension protocol accepted.");
        speakText("Ascension protocol accepted.");
        break;
      case "AHJAHJAHJ":
        tint("tint-green");
        showToast("SCP-079: ACCESS GRANTED (Tier-5)");
        speakText("Access granted. Welcome, Tier 5.");
        break;
      case "BHDBHDBHD":
        showToast("SCP-173: Don't blink.");
        speakText("Don't blink.");
        break;
      case "AJGAJGAJG":
        showToast("SCP-096: Four pixels.");
        speakText("Four pixels.");
        break;
      case "AAAAAAAAA":
        tint("tint-red");
        showToast("Alpha Warhead armed. Good luck.");
        speakText("Alpha warhead detonation sequence engaged.");
        break;
      case "IIIIIIIII":
        showToast("IMMINENT. IMMINENT. IMMINENT.");
        speakText("Imminent. Imminent. Imminent.");
        break;
    }
  }

  const headerIconEl = document.getElementById("header-icon");
  let iconClicks = 0;
  if (headerIconEl) {
    headerIconEl.addEventListener("click", () => {
      iconClicks++;
      if (iconClicks < 5) return;
      iconClicks = 0;
      blizzardMode = !blizzardMode;
      if (blizzardMode && !snowEnabled) {
        snowEnabled = true;
        updateSnowUi();
      }
      if (rebuildSnowFlakes) rebuildSnowFlakes();
      showToast(blizzardMode ? "❄ Blizzard Mode activated" : "Blizzard Mode off");
      speakText(blizzardMode ? "Blizzard mode activated." : "Blizzard mode off.");
    });
  }

  if (versionInfoEl) {
    let versionClicks = 0;
    versionInfoEl.addEventListener("click", () => {
      versionClicks++;
      if (versionClicks < 5) return;
      versionClicks = 0;
      showToast("I made this tool for my friends but anyone can use it!");
      triggerCompletionWave();
    });
  }

  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIdx = 0;
  document.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === KONAMI[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0;
        breachMode = !breachMode;
        document.body.classList.toggle("breach", breachMode);
        showToast(breachMode ? "CONTAINMENT BREACH MODE" : "Containment restored");
        speakText(breachMode ? "Containment breach detected." : "Containment restored.");
      }
    } else if (event.key !== "Shift") {
      konamiIdx = key === KONAMI[0] ? 1 : 0;
    }
  });

  updateSoundButton();
  buildSlots();
  buildKeyGrid();
  render();
}
