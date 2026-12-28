// =========================================
// 1. PHOTOS (43 photos)
// Put your files in assets/photos/
// =========================================
const PHOTOS = [
  { src: "assets/photos/01.jpg", caption: "golyabal_01" },
  { src: "assets/photos/02.jpg", caption: "golyabal_02" },
  { src: "assets/photos/03.jpg", caption: "halloween_01" },
  { src: "assets/photos/04.jpg", caption: "shadow" },
  { src: "assets/photos/05.jpg", caption: "halloween_02" },
  { src: "assets/photos/06.jpg", caption: "vac_01" },
  { src: "assets/photos/07.jpg", caption: "mandra" },
  { src: "assets/photos/08.jpg", caption: "golyabal_03" },
  { src: "assets/photos/09.jpg", caption: "vac_02" },
  { src: "assets/photos/10.jpg", caption: "golyabal_04" },
  { src: "assets/photos/11.jpg", caption: "vac_03" },
  { src: "assets/photos/12.jpg", caption: "mk_csuti_01" },
  { src: "assets/photos/13.jpg", caption: "vac_04" },
  { src: "assets/photos/14.jpg", caption: "haj" },
  { src: "assets/photos/15.jpg", caption: "vac_05" },
  { src: "assets/photos/16.jpg", caption: "regi_otthon_01" },
  { src: "assets/photos/17.jpg", caption: "transit_01" },
  { src: "assets/photos/18.jpg", caption: "regi_otthon_02" },
  { src: "assets/photos/19.jpg", caption: "mk_csuti_02" },
  { src: "assets/photos/20.jpg", caption: "orfu_01" },
  { src: "assets/photos/21.jpg", caption: "pesto" },
  { src: "assets/photos/22.jpg", caption: "mk_csuti_03" },
  { src: "assets/photos/23.jpg", caption: "valami" },
  { src: "assets/photos/24.jpg", caption: "bamulj" },
  { src: "assets/photos/25.jpg", caption: "mk_csuti_04" },
  { src: "assets/photos/26.jpg", caption: "golyabal_05" },
  { src: "assets/photos/27.jpg", caption: "a gyermek" },
  { src: "assets/photos/28.jpg", caption: "otthon_01" },
  { src: "assets/photos/29.jpg", caption: "otthon_02" },
  { src: "assets/photos/30.jpg", caption: "gyongy_01" },
  { src: "assets/photos/31.jpg", caption: "a festo" },
  { src: "assets/photos/32.jpg", caption: "transit_02" },
  { src: "assets/photos/33.jpg", caption: "gyongy_02" },
  { src: "assets/photos/34.jpg", caption: "vac_06" },
  { src: "assets/photos/35.jpg", caption: "vac_07" },
  { src: "assets/photos/36.jpg", caption: "orfu_02" },
  { src: "assets/photos/37.jpg", caption: "regi_otthon_03" },
  { src: "assets/photos/38.jpg", caption: "etterem" },
  { src: "assets/photos/39.jpg", caption: "orfu_03" },
  { src: "assets/photos/40.jpg", caption: "golyabal_06" },
  { src: "assets/photos/41.jpg", caption: "golyabal_07" },
  { src: "assets/photos/42.jpg", caption: "otthon_03" },
  { src: "assets/photos/43.jpg", caption: "saying goodbye" }
];

// =========================================
// Synthesized OS Sounds + Harsh Distortion DSP Engine
// (Zero bare saw waves — raw sample-by-sample feedback FM,
// bitcrush, wavefolding, hard-clipped freeze loops)
// =========================================
let sfxCtx = null;
let virusDrive = null;
let virusShaper = null;
let virusFilter = null;
let virusComp = null;
let virusOut = null;
let activeVirusNodes = [];

function makeWavefolderCurve(folds = 3.6) {
  const n = 2048;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    const folded = Math.sin(x * Math.PI * folds) + (x > 0.2 ? 0.28 : 0);
    curve[i] = Math.tanh(folded * 2.1);
  }
  return curve;
}

function getSfxCtx() {
  if (!sfxCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    sfxCtx = new AC();

    virusDrive = sfxCtx.createGain();
    virusDrive.gain.value = 0.85;

    virusShaper = sfxCtx.createWaveShaper();
    virusShaper.curve = makeWavefolderCurve(3.4);
    virusShaper.oversample = "2x";

    virusFilter = sfxCtx.createBiquadFilter();
    virusFilter.type = "peaking";
    virusFilter.frequency.value = 1800;
    virusFilter.Q.value = 1.4;
    virusFilter.gain.value = 6;

    virusComp = sfxCtx.createDynamicsCompressor();
    virusComp.threshold.value = -20;
    virusComp.knee.value = 6;
    virusComp.ratio.value = 16;
    virusComp.attack.value = 0.002;
    virusComp.release.value = 0.065;

    virusOut = sfxCtx.createGain();
    virusOut.gain.value = 0.24;

    virusDrive.connect(virusShaper);
    virusShaper.connect(virusFilter);
    virusFilter.connect(virusComp);
    virusComp.connect(virusOut);
    virusOut.connect(sfxCtx.destination);

    cleanBus = sfxCtx.createGain();
    cleanBus.connect(sfxCtx.destination);
  }
  if (sfxCtx && sfxCtx.state === "suspended") {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

function trackNode(node) {
  activeVirusNodes.push(node);
  node.onended = () => {
    const i = activeVirusNodes.indexOf(node);
    if (i !== -1) activeVirusNodes.splice(i, 1);
  };
}

function stopAllVirusAudio() {
  cureAudio();
  activeVirusNodes.forEach(n => {
    try { n.stop(); } catch (e) {}
    try { n.disconnect(); } catch (e) {}
  });
  activeVirusNodes = [];
}

function playTone(freq, duration, type = "sine", vol = 0.08, delay = 0) {
  const ctx = getSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(cleanBus);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

// =========================================
// Audio infection: live procedural noise + corruption of anything already playing.
// Every segment is rolled fresh sample by sample, so no two runs sound alike.
// =========================================
let cleanBus = null, playerBus = null;
let audioInfected = false;
let sfxInfector = null, playerInfector = null, jitterTimer = null;

function makeInfector(sr, generate) {
  const ring = new Float32Array(sr);
  let w = 0, left = 0, mode = 0, gmode = 0, gleft = 0;
  let hold = 3, held = 0, count = 0, slice = 400, start = 0, pos = 0, rate = 1;
  let ph = 0, ph2 = 0, freq = 200, ratio = 2, fb = 1, last = 0, reg = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  return (input, out, p) => {
    for (let i = 0; i < out.length; i++) {
      const dry = input ? input[i] : 0;
      ring[w] = dry;

      if (--left <= 0) { // new corruption for the incoming sound
        left = Math.floor(sr * rnd(0.03, 0.45 - p * 0.3));
        mode = Math.floor(Math.random() * 5);
        slice = Math.floor(sr * rnd(0.008, 0.12 - p * 0.08));
        start = (w - slice + sr) % sr;
        pos = 0;
        rate = mode === 2 ? rnd(0.4, 1.7) : 1;
        hold = 2 + Math.floor(Math.random() * (3 + p * 30));
        freq = rnd(60, 900 + p * 2500);
      }

      let s = dry;
      if (mode === 1 || mode === 2) {        // stuck / detuned repeat
        s = ring[(start + Math.floor(pos)) % sr];
        pos = (pos + rate) % slice;
      } else if (mode === 3) {               // ring modulation
        ph2 += (2 * Math.PI * freq) / sr;
        s = dry * Math.sin(ph2) * 1.6;
      } else if (mode === 4 && Math.random() < 0.3 + p * 0.5) {
        s = 0;                               // dropout
      }

      if (generate) {
        if (--gleft <= 0) { // new noise gesture
          gleft = Math.floor(sr * rnd(0.01, 0.5 - p * 0.35));
          gmode = Math.random() < 0.55 - p * 0.5 ? 0 : 1 + Math.floor(Math.random() * 4);
          freq = rnd(35, 300 + p * 3500);
          ratio = rnd(1.01, 7.3);
          fb = rnd(0.5, 2 + p * 4);
          reg = 1 + Math.floor(Math.random() * 65535);
        }
        ph += (2 * Math.PI * freq) / sr;
        let n = 0;
        if (gmode === 1) n = Math.sin(ph + fb * last + Math.sin(ph * ratio));
        else if (gmode === 2) n = Math.sin(ph) > 0 ? 0.6 : -0.6;
        else if (gmode === 3) {
          if (i % (1 + (reg & 15)) === 0) reg = (reg >> 1) ^ (-(reg & 1) & 0xb400);
          n = (reg / 32768) - 1;
        } else if (gmode === 4) n = last * 0.97 + (Math.random() - 0.5) * fb;
        last = Math.max(-1, Math.min(1, n));
        freq *= 1 + (ratio - 4) * 0.000004;
        s += last * (0.08 + p * 0.42);
      }

      // crush everything, clean parts included
      if (--count <= 0) {
        const levels = Math.max(4, Math.round(40 - p * 34));
        held = Math.round(Math.tanh(s * (1.4 + p * 3)) * levels) / levels;
        count = hold;
      }
      out[i] = held;
      w = (w + 1) % sr;
    }
  };
}

function createInfectorNode(ctx, generate) {
  const node = ctx.createScriptProcessor(1024, 1, 1);
  const process = makeInfector(ctx.sampleRate, generate);
  node.onaudioprocess = (e) => process(
    e.inputBuffer.getChannelData(0), e.outputBuffer.getChannelData(0), currentRunProgress);
  return node;
}

// reroute the song through (or back out of) the corruption
function routePlayer() {
  if (!playerBus) return;
  playerBus.disconnect();
  if (playerInfector) { playerInfector.disconnect(); playerInfector.onaudioprocess = null; playerInfector = null; }
  if (audioInfected) {
    playerInfector = createInfectorNode(playerAudioCtx, false);
    playerBus.connect(playerInfector);
    playerInfector.connect(analyser);
  } else {
    playerBus.connect(analyser);
  }
}

function infectAudio() {
  const ctx = getSfxCtx();
  audioInfected = true;
  if (ctx) {
    sfxInfector = createInfectorNode(ctx, true);
    cleanBus.disconnect();
    cleanBus.connect(sfxInfector);
    sfxInfector.connect(virusDrive);
  }
  routePlayer();
  // double-clicked file:// pages can't process the song, so warp the element itself
  if (!playerBus) {
    audio.preservesPitch = false;
    jitterTimer = setInterval(() => {
      audio.playbackRate = 0.5 + Math.random() * (0.6 + currentRunProgress);
      audio.volume = Math.random() * Number(volBar.value);
    }, 90);
  }
}

function cureAudio() {
  if (!audioInfected) return;
  audioInfected = false;
  if (sfxInfector) {
    sfxInfector.disconnect();
    sfxInfector.onaudioprocess = null;
    sfxInfector = null;
    cleanBus.disconnect();
    cleanBus.connect(sfxCtx.destination);
  }
  routePlayer();
  if (jitterTimer) {
    clearInterval(jitterTimer);
    jitterTimer = null;
    audio.playbackRate = 1;
    audio.preservesPitch = true;
    audio.volume = Number(volBar.value);
  }
}

function createChaosScreechBuffer(ctx, dur, intensity, style) {
  const sr = ctx.sampleRate;
  const len = Math.max(1024, Math.floor(sr * dur));
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);

  let phase1 = 0;
  let phase2 = 0;
  let yPrev = 0;
  let held = 0;
  const holdStep = Math.max(1, Math.floor(1 + Math.random() * (4 + (1 - intensity) * 5)));
  const bits = 3 + Math.floor(Math.random() * 4);
  const levels = Math.pow(2, bits);

  const fStart = style === "shriek"
    ? 680 + Math.random() * 1650 + intensity * 1550
    : 190 + Math.random() * 980 + intensity * 720;
  const fEnd = style === "shriek"
    ? fStart * (1.25 + Math.random() * 2.2)
    : 220 + Math.random() * 3900;
  const ratio = 1.37 + Math.random() * 5.2;
  const fbAmt = 1.5 + intensity * 3.9 + Math.random() * 2.4;
  const foldDrive = 2.4 + intensity * 5.0 + Math.random() * 2.0;

  for (let i = 0; i < len; i++) {
    const t = i / len;
    const freq = fStart * Math.pow(Math.max(50, fEnd) / Math.max(50, fStart), t);
    const modFreq = freq * ratio + Math.sin(t * (18 + intensity * 26)) * (220 * intensity);

    phase1 += (2 * Math.PI * freq) / sr;
    phase2 += (2 * Math.PI * modFreq) / sr;

    let raw;
    if (style === "metal") {
      const c1 = Math.sin(phase1 + yPrev * fbAmt);
      const c2 = Math.sin(phase2 + (Math.random() * 2 - 1) * (0.28 + intensity * 0.48));
      raw = c1 * c2 + (Math.random() < 0.09 ? (Math.random() * 2 - 1) * 1.9 : (Math.random() * 2 - 1) * 0.14);
    } else if (style === "shriek") {
      const jitter = (Math.random() * 2 - 1) * (0.12 + 0.3 * intensity);
      raw = Math.sin(phase1 + fbAmt * yPrev + 1.9 * Math.sin(phase2) + jitter);
    } else {
      const carrier = Math.sin(phase1 + 2.8 * yPrev);
      const burst = Math.random() < 0.14 + intensity * 0.18 ? (Math.random() * 2 - 1) * 1.55 : 0;
      raw = carrier * (Math.sin(phase2) > 0 ? 1 : -0.82) + burst;
    }

    let folded = Math.sin(raw * foldDrive);
    if (folded > 0.55) folded = 0.55 + (folded - 0.55) * 0.25;
    if (folded < -0.7) folded = -0.7;
    yPrev = yPrev * 0.28 + raw * 0.72;

    if (i % holdStep === 0) {
      held = Math.round(folded * levels) / levels;
    }

    const fadeIn = Math.min(1, i / 90);
    const fadeOut = Math.min(1, (len - i) / 280);
    const gate = (style === "data" && ((i >> 8) % 5 === 0)) ? 0.18 : 1.0;
    d[i] = Math.max(-1, Math.min(1, held * fadeIn * fadeOut * gate));
  }
  return buf;
}

function createCorruptErrorBuffer(ctx, intensity) {
  const sr = ctx.sampleRate;
  const dur = 0.26 + intensity * 0.16;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);

  const detune = (Math.random() - 0.5) * (18 + intensity * 140);
  const f1 = 261.6 + detune;
  const f2 = 329.6 - detune * 0.6;
  const f3 = 392.0 + detune * 1.2;
  const f4 = 196.0 + (Math.random() - 0.5) * 60 * intensity;
  const holdStep = 1 + Math.floor(intensity * 9);
  const bits = Math.max(3, 8 - Math.floor(intensity * 5));
  const levels = Math.pow(2, bits);
  let held = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const raw =
      Math.sin(2 * Math.PI * f1 * t + intensity * 1.3 * Math.sin(2 * Math.PI * f4 * t)) * 0.34 +
      Math.sin(2 * Math.PI * f2 * t) * 0.28 +
      Math.sin(2 * Math.PI * f3 * t) * 0.24 +
      (Math.random() * 2 - 1) * (0.04 + intensity * 0.32);

    const clipped = Math.tanh(raw * (1.8 + intensity * 4.2));
    if (i % holdStep === 0) {
      held = Math.round(clipped * levels) / levels;
    }
    const env = Math.max(0, 1 - t / dur);
    d[i] = held * Math.pow(env, 0.7);
  }
  return buf;
}

function createBsodCrashBuffer(ctx) {
  const sr = ctx.sampleRate;
  const dur = 1.1;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let ph = 0;
  let held = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const freq = 280 * Math.pow(34 / 280, Math.min(1, t * 2.2));
    ph += (2 * Math.PI * freq) / sr;
    const snap = t < 0.045 ? (Math.random() * 2 - 1) * (1 - t / 0.045) * 1.4 : 0;
    const buzz = Math.sin(ph + 1.8 * Math.sin(ph * 3.1)) * (1 - t / dur);
    const val = Math.tanh((buzz + snap) * 2.8);
    if (i % 4 === 0) held = Math.round(val * 6) / 6;
    d[i] = held * Math.max(0, 1 - t / dur);
  }
  return buf;
}

function setVirusMasterIntensity(p) {
  const ctx = getSfxCtx();
  if (!ctx || !virusDrive) return;
  const now = ctx.currentTime;
  const clamped = Math.max(0, Math.min(1, p));
  virusDrive.gain.setTargetAtTime(0.75 + Math.pow(clamped, 1.35) * 3.85, now, 0.09);
  virusFilter.frequency.setTargetAtTime(1350 + Math.pow(clamped, 1.4) * 3800, now, 0.12);
  virusFilter.Q.setTargetAtTime(1.1 + clamped * 4.6, now, 0.12);
  virusOut.gain.setTargetAtTime(0.2 + Math.pow(clamped, 1.15) * 0.22, now, 0.1);
}

const sfx = {
  open: () => {
    playTone(520, 0.06, "square", 0.03);
    playTone(760, 0.08, "square", 0.03, 0.045);
  },
  close: () => {
    playTone(440, 0.06, "square", 0.025);
    playTone(280, 0.08, "square", 0.025, 0.04);
  },
  click: () => {
    playTone(900, 0.025, "square", 0.02);
  },
  snow: () => {
    playTone(880, 0.07, "triangle", 0.04);
    playTone(1320, 0.12, "triangle", 0.03, 0.06);
  },
  error: (intensity = 0.25) => {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = createCorruptErrorBuffer(ctx, intensity);
    const g = ctx.createGain();
    g.gain.value = 0.36 + intensity * 0.3;
    src.connect(g);
    g.connect(virusDrive || ctx.destination);
    trackNode(src);
    src.start();
  },
  screech: (dur = 0.45, intensity = 0.6, style = null) => {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const chosen = style || pick(["shriek", "metal", "data"]);
    const src = ctx.createBufferSource();
    src.buffer = createChaosScreechBuffer(ctx, dur, intensity, chosen);
    const g = ctx.createGain();
    g.gain.value = 0.26 + intensity * 0.34;
    src.connect(g);
    g.connect(virusDrive || ctx.destination);
    trackNode(src);
    src.start();
  },
  codecTear: (dur = 0.22, intensity = 0.6) => {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const bufSize = Math.max(256, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    const hold = Math.max(2, Math.floor(3 + Math.random() * 24));
    let val = 0;
    for (let i = 0; i < bufSize; i++) {
      if (i % hold === 0) {
        const r = Math.random() * 2 - 1;
        val = Math.tanh(r * (2 + intensity * 5));
      }
      data[i] = val * (Math.random() < 0.16 ? 1.25 : 0.45);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = 0.34 + intensity * 0.25;
    src.connect(g);
    g.connect(virusDrive || ctx.destination);
    trackNode(src);
    src.start();
  },
  bsod: () => {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = createBsodCrashBuffer(ctx);
    const g = ctx.createGain();
    g.gain.value = 0.58;
    src.connect(g);
    g.connect(virusDrive || ctx.destination);
    trackNode(src);
    src.start();
  },
  recover: () => {
    playTone(523.25, 0.2, "triangle", 0.05);
    playTone(659.25, 0.22, "triangle", 0.05, 0.08);
    playTone(783.99, 0.35, "triangle", 0.045, 0.16);
  },
  shutdown: () => {
    playTone(659.25, 0.2, "sine", 0.04);
    playTone(523.25, 0.2, "sine", 0.04, 0.14);
    playTone(392.0, 0.22, "sine", 0.04, 0.28);
    playTone(261.63, 0.45, "sine", 0.04, 0.42);
  }
};

// =========================================
// Boot screen
// =========================================
const bootScreen = document.getElementById("boot-screen");
const bootLog = document.getElementById("boot-log");
const bootStatus = document.getElementById("boot-status");
const BOOT_LINES = [
  "[OK] LIGHT95 BIOS v1.995 ready",
  "[OK] mounting C:\\LIGHT95\\My Pictures (43 items)",
  "[OK] loading audio driver: moved_away.mp3",
  "[OK] meter.exe DSP pipeline ready",
  "[OK] calibrating pastel.sys & crt_scanlines.drv",
  "[OK] desktop ready."
];

let bootTimer = null;
const hideBoot = () => {
  if (bootScreen.classList.contains("hidden")) return;
  clearInterval(bootTimer);
  bootScreen.classList.add("hidden");
  if (!desktopUnlocked) focusLogin();
};
bootScreen.addEventListener("click", hideBoot);

let lineIdx = 0;
bootTimer = setInterval(() => {
  if (lineIdx < BOOT_LINES.length) {
    const line = document.createElement("div");
    line.textContent = BOOT_LINES[lineIdx];
    bootLog.appendChild(line);
    bootLog.scrollTop = bootLog.scrollHeight;
    bootStatus.textContent = BOOT_LINES[lineIdx].replace("[OK] ", "");
    lineIdx++;
  } else {
    clearInterval(bootTimer);
  }
}, 145);

setTimeout(hideBoot, 1050);

// =========================================
// Movable desktop icons (mouse + touch)
// =========================================
const desktopEl = document.getElementById("desktop");
const desktopIcons = Array.from(document.querySelectorAll(".desktop-icon"));
const originalLabels = desktopIcons.map(el => el.querySelector(".ico-label").textContent);

let iconsDetached = false;
let iconZ = 1;

function clampIconPositions() {
  if (!iconsDetached) return;
  const dRect = desktopEl.getBoundingClientRect();
  desktopIcons.forEach(el => {
    const r = el.getBoundingClientRect();
    const curLeft = parseFloat(el.style.left) || 0;
    const curTop = parseFloat(el.style.top) || 0;
    const maxX = Math.max(0, dRect.width - r.width);
    const maxY = Math.max(0, dRect.height - r.height);
    el.style.left = Math.min(maxX, Math.max(0, curLeft)) + "px";
    el.style.top = Math.min(maxY, Math.max(0, curTop)) + "px";
  });
}

function detachIconsToAbsolute() {
  if (iconsDetached) return;
  const dRect = desktopEl.getBoundingClientRect();
  const snapshot = desktopIcons.map(el => {
    const r = el.getBoundingClientRect();
    return { el, x: r.left - dRect.left, y: r.top - dRect.top };
  });
  snapshot.forEach(({ el, x, y }) => {
    el.classList.add("free-pos");
    el.style.left = Math.round(x) + "px";
    el.style.top = Math.round(y) + "px";
  });
  iconsDetached = true;
  clampIconPositions();
}

function layoutDesktopIcons() {
  if (window.innerWidth <= 700 || iconsDetached) return;
  const dRect = desktopEl.getBoundingClientRect();
  const pad = 16;
  const cellW = 106;
  const cellH = Math.max(80, Math.min(92, Math.floor((dRect.height - pad * 2) / desktopIcons.length)));
  const maxRows = Math.max(1, Math.floor((dRect.height - pad * 2) / cellH));
  desktopIcons.forEach((el, i) => {
    const col = Math.floor(i / maxRows);
    const row = i % maxRows;
    el.classList.add("free-pos");
    el.style.left = (pad + col * cellW) + "px";
    el.style.top = (pad + row * cellH) + "px";
  });
  iconsDetached = true;
}

desktopIcons.forEach(icon => {
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;
  let moved = false;
  let suppressNextClick = false;

  icon.addEventListener("click", (e) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  icon.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    moved = false;
    suppressNextClick = false;
  });

  icon.addEventListener("pointermove", (e) => {
    if (pointerId !== e.pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!moved) {
      if (Math.hypot(dx, dy) < 6) return;
      moved = true;
      detachIconsToAbsolute();
      origLeft = parseFloat(icon.style.left) || 0;
      origTop = parseFloat(icon.style.top) || 0;
      iconZ = (iconZ % 50) + 1;
      icon.style.zIndex = iconZ;
      icon.classList.add("dragging");
      startMenu.hidden = true;
      try { icon.setPointerCapture(e.pointerId); } catch (err) {}
    }

    const dRect = desktopEl.getBoundingClientRect();
    const maxX = Math.max(0, dRect.width - icon.offsetWidth);
    const maxY = Math.max(0, dRect.height - icon.offsetHeight);
    icon.style.left = Math.min(maxX, Math.max(0, origLeft + dx)) + "px";
    icon.style.top = Math.min(maxY, Math.max(0, origTop + dy)) + "px";
  });

  const endDrag = (e) => {
    if (pointerId !== e.pointerId) return;
    if (moved) {
      icon.classList.remove("dragging");
      suppressNextClick = true;
      setTimeout(() => { suppressNextClick = false; }, 120);
      try { icon.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    pointerId = null;
    moved = false;
  };

  icon.addEventListener("pointerup", endDrag);
  icon.addEventListener("pointercancel", endDrag);
});

window.addEventListener("resize", () => {
  if (iconsDetached) clampIconPositions();
  else if (desktopUnlocked && window.innerWidth > 700) layoutDesktopIcons();
});

// =========================================
// Window management + animations + dragging
// =========================================
let zIndexCounter = 10;
const taskTabs = document.getElementById("task-tabs");
const startMenu = document.getElementById("start-menu");

// on phones, windows keep the stock full-width spot until first moved or resized
function pinWindow(win) {
  if (win.classList.contains("moved")) return;
  const { offsetLeft: l, offsetTop: t, offsetWidth: w, offsetHeight: h } = win;
  Object.assign(win.style, { left: l + "px", top: t + "px", width: w + "px" });
  if (win.classList.contains("sized")) win.style.height = h + "px";
  win.classList.add("moved");
}

function blurEditor(keepWin) {
  const el = document.activeElement;
  if (el && el.isContentEditable && el.closest(".window") !== keepWin) el.blur();
}

function focusWindow(win) {
  blurEditor(win);
  document.querySelectorAll(".window").forEach(w => w.classList.remove("active"));
  win.classList.add("active");
  win.style.zIndex = ++zIndexCounter;
  renderTaskTabs();
}

function openWindow(id, silent = false) {
  const win = document.getElementById(id);
  if (!win) return;
  const wasOpen = win.classList.contains("open");
  win.classList.remove("closing");
  win.classList.add("open");

  if (window.innerWidth > 700) {
    const r = win.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight - 36;
    const curL = parseFloat(win.style.left) || r.left;
    const curT = parseFloat(win.style.top) || r.top;
    win.style.left = Math.min(Math.max(8, vw - r.width - 8), Math.max(8, curL)) + "px";
    win.style.top = Math.min(Math.max(8, vh - r.height - 8), Math.max(8, curT)) + "px";
  }

  if (!silent && !wasOpen) sfx.open();
  focusWindow(win);
  startMenu.hidden = true;

  if (id === "win-meter") {
    onMeterWindowOpened();
  }
}

function closeWindow(id) {
  const win = document.getElementById(id);
  if (!win || !win.classList.contains("open") || win.classList.contains("closing")) return;
  if (id === "win-player") {
    stopPlayer();
  }
  if (id === "win-meter") {
    stopMeterLoop();
  }
  sfx.close();
  blurEditor(null);
  win.classList.add("closing");
  win.classList.remove("active");
  setTimeout(() => {
    win.classList.remove("open", "closing");
    renderTaskTabs();
  }, 130);
}

function renderTaskTabs() {
  const scrolled = taskTabs.scrollLeft;
  taskTabs.innerHTML = "";
  document.querySelectorAll(".window.open").forEach(win => {
    if (win.classList.contains("closing")) return;
    const btn = document.createElement("button");
    btn.className = "task-tab" + (win.classList.contains("active") ? " active" : "");
    btn.textContent = win.dataset.title || "window";
    btn.addEventListener("click", () => {
      sfx.click();
      focusWindow(win);
    });
    taskTabs.appendChild(btn);
  });
  document.dispatchEvent(new Event("tabsrendered"));
  taskTabs.scrollLeft = scrolled;
}

document.querySelectorAll("[data-open]").forEach(el => {
  el.addEventListener("click", () => openWindow(el.dataset.open));
});

document.querySelectorAll("[data-close]").forEach(el => {
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    closeWindow(el.dataset.close);
  });
});

document.querySelectorAll(".window").forEach(win => {
  // only touch the page when focus actually changes (iOS Safari can drop the tap otherwise)
  win.addEventListener("pointerdown", () => {
    if (!win.classList.contains("active")) focusWindow(win);
  });
  const bar = win.querySelector(".title-bar");
  let dragId = null, offsetX = 0, offsetY = 0;

  bar.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".win-btn")) return;
    e.preventDefault();
    pinWindow(win);
    dragId = e.pointerId;
    offsetX = e.clientX - win.offsetLeft;
    offsetY = e.clientY - win.offsetTop;
    try { bar.setPointerCapture(e.pointerId); } catch (err) {}
  });

  bar.addEventListener("pointermove", (e) => {
    if (e.pointerId !== dragId) return;
    const maxX = Math.max(0, window.innerWidth - 120);
    const maxY = Math.max(0, window.innerHeight - 68);
    win.style.left = Math.min(maxX, Math.max(0, e.clientX - offsetX)) + "px";
    win.style.top = Math.min(maxY, Math.max(0, e.clientY - offsetY)) + "px";
  });

  const endDrag = (e) => { if (e.pointerId === dragId) dragId = null; };
  bar.addEventListener("pointerup", endDrag);
  bar.addEventListener("pointercancel", endDrag);
});

// =========================================
// Start menu & clock
// =========================================
document.getElementById("start-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  sfx.click();
  startMenu.hidden = !startMenu.hidden;
});

document.addEventListener("click", (e) => {
  if (!startMenu.contains(e.target) && e.target.id !== "start-btn") {
    startMenu.hidden = true;
  }
});

let clockCorrupted = false;
function updateClock() {
  if (clockCorrupted) return;
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  document.getElementById("clock").textContent = `${h}:${m}`;
}
updateClock();
setInterval(updateClock, 15000);

// Shutdown screen
const shutdownScreen = document.getElementById("shutdown-screen");
document.getElementById("menu-shutdown").addEventListener("click", () => {
  stopPlayer();
  if (surpriseRunning) {
    resetSystem();
    popupLayer.innerHTML = "";
    surpriseRunning = false;
  }
  sfx.shutdown();
  startMenu.hidden = true;
  shutdownScreen.hidden = false;
});
document.getElementById("btn-reboot").addEventListener("click", () => {
  sfx.open();
  shutdownScreen.hidden = true;
  desktopUnlocked = false;
  loginUser.value = "";
  loginPass.value = "";
  loginPass.type = "password";
  loginShowPass.checked = false;
  loginError.textContent = "";
  loginScreen.hidden = false;
  focusLogin();
});

// =========================================
// Shared Audio Engine (Player + Audio Monitor)
// 100% genuine FFT + time-domain data. Zero fake animations.
// Automatically works over http/https (localhost / light95.com),
// or offline on file:// when optional assets/moved_away_data.js is loaded.
// =========================================
const winPlayer = document.getElementById("win-player");
const playerScreen = document.getElementById("player-screen");
const audio = document.getElementById("audio");
const btnPlay = document.getElementById("btn-play");
const btnRestart = document.getElementById("btn-restart");
const seekBar = document.getElementById("seek-bar");
const volBar = document.getElementById("vol-bar");
const timeCurrent = document.getElementById("time-current");
const timeTotal = document.getElementById("time-total");
const playerState = document.getElementById("player-state");
const peakLed = document.getElementById("peak-led");
const vizCanvas = document.getElementById("viz-canvas");
const vizCtx = vizCanvas.getContext("2d");

// Audio Monitor DOM
const winMeter = document.getElementById("win-meter");
const meterBody = document.getElementById("meter-body");
const meterSource = document.getElementById("meter-source");
const meterLevels = document.getElementById("meter-levels");
const wfCanvas = document.getElementById("wf-canvas");
const wfCtx = wfCanvas.getContext("2d");
const specCanvas = document.getElementById("spec-canvas");
const specCtx = specCanvas.getContext("2d");
const oscCanvas = document.getElementById("osc-canvas");
const oscCtx = oscCanvas.getContext("2d");
const sgCanvas = document.getElementById("sg-canvas");
const sgCtx = sgCanvas.getContext("2d");

const VIZ_BARS = 28;
const vizPeaks = new Float32Array(VIZ_BARS);
const vizSmooth = new Float32Array(VIZ_BARS);
const isFileProto = window.location.protocol === "file:";

let playerAudioCtx = null;
let analyser = null;
let freqData = null;
let waveData = null;
let sourceConnected = false;
let vizRaf = null;
let meterRaf = null;
let isSeeking = false;
let prevBass = 0;

// Embedded base64 audio buffer (used ONLY on file:// when moved_away_data.js is loaded)
let embeddedAudioBuf = null;
let embeddedDecodePromise = null;
let pcmMono = null;
let pcmSampleRate = 44100;
let lastWfSample = 0;
const currentTrackName = "moved_away.mp3";
const pcmFftSize = 1024;
const pcmWindow = new Float32Array(pcmFftSize);
const pcmMag = new Float32Array(pcmFftSize >> 1);
const pcmReal = new Float32Array(pcmFftSize);
const pcmImag = new Float32Array(pcmFftSize);

function b64ToArrayBuffer(rawB64) {
  const clean = rawB64.includes(",") ? rawB64.split(",")[1] : rawB64;
  const bin = atob(clean.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

if (isFileProto && typeof window.MOVED_AWAY_B64 === "string" && window.MOVED_AWAY_B64.length > 0) {
  try {
    embeddedAudioBuf = b64ToArrayBuffer(window.MOVED_AWAY_B64);
    const blob = new Blob([embeddedAudioBuf], { type: "audio/mpeg" });
    audio.src = URL.createObjectURL(blob);
  } catch (e) {
    embeddedAudioBuf = null;
  }
}

async function ensureEmbeddedDecoded() {
  if (!embeddedAudioBuf || pcmMono) return;
  if (!embeddedDecodePromise) {
    embeddedDecodePromise = (async () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!playerAudioCtx) playerAudioCtx = new AC();
      if (playerAudioCtx.state === "suspended") {
        await playerAudioCtx.resume().catch(() => {});
      }
      const decoded = await playerAudioCtx.decodeAudioData(embeddedAudioBuf.slice(0));
      const len = decoded.length;
      const mono = new Float32Array(len);
      const chs = decoded.numberOfChannels;
      for (let c = 0; c < chs; c++) {
        const ch = decoded.getChannelData(c);
        for (let i = 0; i < len; i++) mono[i] += ch[i] / chs;
      }
      pcmMono = mono;
      pcmSampleRate = decoded.sampleRate;
      lastWfSample = Math.max(0, Math.floor(audio.currentTime * pcmSampleRate) - Math.floor(pcmSampleRate / 60));
    })().catch(() => {
      embeddedDecodePromise = null;
    });
  }
  await embeddedDecodePromise;
  if (!audio.paused && !audio.ended) {
    playerState.textContent = "playing...";
    if (!vizRaf && winPlayer.classList.contains("open")) drawVisualizer();
    startMeterLoop();
  }
}

// Monitor state
const SPEC_POINTS = 114;
const specSmooth = new Float32Array(SPEC_POINTS);
const specPeak = new Float32Array(SPEC_POINTS);
let meterPeakDbSmooth = -90;
let meterRmsDbSmooth = -90;
const SG_COL_W = 2;
let sgColImg = sgCtx.createImageData(SG_COL_W, sgCanvas.height);

const SG_LUT = new Uint8Array(256 * 3);
(function buildSgLut() {
  const stops = [
    [0.00, [12, 10, 16]],
    [0.20, [30, 20, 62]],
    [0.42, [86, 68, 178]],
    [0.62, [142, 155, 255]],
    [0.78, [155, 232, 255]],
    [0.91, [255, 122, 184]],
    [1.00, [255, 246, 250]]
  ];
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let a = stops[0];
    let b = stops[stops.length - 1];
    for (let k = 0; k < stops.length - 1; k++) {
      if (t >= stops[k][0] && t <= stops[k + 1][0]) {
        a = stops[k];
        b = stops[k + 1];
        break;
      }
    }
    const f = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
    SG_LUT[i * 3] = Math.round(a[1][0] + (b[1][0] - a[1][0]) * f);
    SG_LUT[i * 3 + 1] = Math.round(a[1][1] + (b[1][1] - a[1][1]) * f);
    SG_LUT[i * 3 + 2] = Math.round(a[1][2] + (b[1][2] - a[1][2]) * f);
  }
})();

audio.volume = Number(volBar.value);

const fileNeedsServer = () => isFileProto && !embeddedAudioBuf && !pcmMono;

function clearVizCanvas(showFileHint = false) {
  const w = vizCanvas.width;
  const h = vizCanvas.height;
  vizCtx.fillStyle = "#0c0a10";
  vizCtx.fillRect(0, 0, w, h);

  const gap = 2;
  const barW = Math.floor((w - 4 - gap * (VIZ_BARS - 1)) / VIZ_BARS);
  vizCtx.fillStyle = "#201a2a";
  for (let i = 0; i < VIZ_BARS; i++) {
    const bx = 2 + i * (barW + gap);
    vizCtx.fillRect(bx, h - 4, barW, 2);
  }

  if (showFileHint && fileNeedsServer()) {
    vizCtx.fillStyle = "#8e9bff";
    vizCtx.font = '10px "Courier New", monospace';
    vizCtx.textAlign = "center";
    vizCtx.textBaseline = "middle";
    vizCtx.fillText("file:// blocks fft", w / 2, h / 2 - 7);
    vizCtx.fillStyle = "#6c657c";
    vizCtx.fillText("open via localhost or light95.com", w / 2, h / 2 + 7);
  }

  peakLed.classList.remove("hot");
}

function drawSpectrumGrid() {
  const w = specCanvas.width;
  const h = specCanvas.height;
  specCtx.fillStyle = "#0c0a10";
  specCtx.fillRect(0, 0, w, h);

  specCtx.strokeStyle = "#1f192b";
  specCtx.lineWidth = 1;
  [0.25, 0.5, 0.75].forEach(frac => {
    const y = Math.floor(frac * h) + 0.5;
    specCtx.beginPath();
    specCtx.moveTo(0, y);
    specCtx.lineTo(w, y);
    specCtx.stroke();
  });

  const freqs = [
    [50, "50"],
    [200, "200"],
    [1000, "1k"],
    [5000, "5k"],
    [14000, "14k"]
  ];
  const fMin = 36;
  const fMax = 16500;
  const logR = Math.log(fMax / fMin);

  specCtx.fillStyle = "rgba(155, 232, 255, 0.36)";
  specCtx.font = '8px "Courier New", monospace';
  specCtx.textBaseline = "bottom";
  freqs.forEach(([f, lbl]) => {
    const x = Math.floor((Math.log(f / fMin) / logR) * w) + 0.5;
    specCtx.beginPath();
    specCtx.moveTo(x, 0);
    specCtx.lineTo(x, h);
    specCtx.stroke();
    specCtx.textAlign = x > w - 24 ? "right" : "left";
    specCtx.fillText(lbl, x + (x > w - 24 ? -2 : 2), h - 2);
  });
}

function drawOscGrid() {
  const w = oscCanvas.width;
  const h = oscCanvas.height;
  oscCtx.fillStyle = "#0c0a10";
  oscCtx.fillRect(0, 0, w, h);

  oscCtx.strokeStyle = "#1f192b";
  oscCtx.lineWidth = 1;
  [0.25, 0.75].forEach(frac => {
    const y = Math.floor(frac * h) + 0.5;
    oscCtx.beginPath();
    oscCtx.moveTo(0, y);
    oscCtx.lineTo(w, y);
    oscCtx.stroke();
  });

  oscCtx.strokeStyle = "#2d2540";
  const mid = Math.floor(h / 2) + 0.5;
  oscCtx.beginPath();
  oscCtx.moveTo(0, mid);
  oscCtx.lineTo(w, mid);
  oscCtx.stroke();
}

function clearWaveformCanvas() {
  const w = wfCanvas.width;
  const h = wfCanvas.height;
  wfCtx.fillStyle = "#0c0a10";
  wfCtx.fillRect(0, 0, w, h);
  wfCtx.strokeStyle = "#241d32";
  wfCtx.lineWidth = 1;
  const mid = Math.floor(h / 2) + 0.5;
  wfCtx.beginPath();
  wfCtx.moveTo(0, mid);
  wfCtx.lineTo(w, mid);
  wfCtx.stroke();
}

function clearSpectrogramCanvas() {
  sgCtx.fillStyle = "#0c0a10";
  sgCtx.fillRect(0, 0, sgCanvas.width, sgCanvas.height);
}

function resetMeterDisplays(statusText = "idle — play moved_away.mp3") {
  specSmooth.fill(0);
  specPeak.fill(0);
  meterPeakDbSmooth = -90;
  meterRmsDbSmooth = -90;
  clearWaveformCanvas();
  drawSpectrumGrid();
  drawOscGrid();
  clearSpectrogramCanvas();
  meterSource.textContent = statusText;
  meterLevels.textContent = "PK -inf dB · RMS -inf dB";
  if (fileNeedsServer()) {
    specCtx.fillStyle = "#8e9bff";
    specCtx.font = '9px "Courier New", monospace';
    specCtx.textAlign = "center";
    specCtx.textBaseline = "middle";
    specCtx.fillText("file:// blocks fft", specCanvas.width / 2, specCanvas.height / 2 - 6);
    specCtx.fillStyle = "#6c657c";
    specCtx.fillText("use localhost", specCanvas.width / 2, specCanvas.height / 2 + 6);
  }
}

clearVizCanvas(false);
resetMeterDisplays();

function initAudioReactive() {
  if (sourceConnected || isFileProto) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    playerAudioCtx = new AC();
    const source = playerAudioCtx.createMediaElementSource(audio);
    analyser = playerAudioCtx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.3;
    analyser.minDecibels = -84;
    analyser.maxDecibels = -10;
    playerBus = playerAudioCtx.createGain();
    source.connect(playerBus);
    analyser.connect(playerAudioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
    waveData = new Uint8Array(analyser.fftSize);
    sourceConnected = true;
    routePlayer();
  } catch (err) {
    sourceConnected = false;
  }
}

function computePcmFFT(startSample) {
  const N = pcmFftSize;
  const maxStart = Math.max(0, pcmMono.length - N);
  const s0 = Math.max(0, Math.min(maxStart, startSample));

  for (let i = 0; i < N; i++) {
    const sample = pcmMono[s0 + i] || 0;
    pcmWindow[i] = sample;
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
    pcmReal[i] = sample * hann;
    pcmImag[i] = 0;
  }

  let j = 0;
  for (let i = 1; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = pcmReal[i]; pcmReal[i] = pcmReal[j]; pcmReal[j] = tr;
    }
  }

  for (let len = 2; len <= N; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenR = Math.cos(ang);
    const wlenI = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < N; i += len) {
      let wr = 1, wi = 0;
      for (let k = 0; k < half; k++) {
        const uR = pcmReal[i + k];
        const uI = pcmImag[i + k];
        const vR = pcmReal[i + k + half] * wr - pcmImag[i + k + half] * wi;
        const vI = pcmReal[i + k + half] * wi + pcmImag[i + k + half] * wr;
        pcmReal[i + k] = uR + vR;
        pcmImag[i + k] = uI + vI;
        pcmReal[i + k + half] = uR - vR;
        pcmImag[i + k + half] = uI - vI;
        const nwr = wr * wlenR - wi * wlenI;
        wi = wr * wlenI + wi * wlenR;
        wr = nwr;
      }
    }
  }

  const bins = N >> 1;
  for (let i = 0; i < bins; i++) {
    const mag = Math.hypot(pcmReal[i], pcmImag[i]) / (N * 0.25);
    const db = 20 * Math.log10(Math.max(1e-5, mag));
    pcmMag[i] = Math.max(0, Math.min(1, (db + 78) / 64));
  }
}

function sampleInterpolatedSpectrum(freq, binHz, numBins, useLiveAnalyser) {
  const pos = Math.max(0, Math.min(numBins - 1.001, freq / binHz));
  const i0 = Math.floor(pos);
  const i1 = Math.min(numBins - 1, i0 + 1);
  const frac = pos - i0;
  const v0 = useLiveAnalyser ? freqData[i0] / 255 : pcmMag[i0];
  const v1 = useLiveAnalyser ? freqData[i1] / 255 : pcmMag[i1];
  const raw = v0 + (v1 - v0) * frac;
  const tilt = 0.72 + Math.log2(Math.max(1, freq / 60)) * 0.085;
  return Math.max(0, Math.min(1, raw * tilt));
}

function getLiveAnalysisFrame() {
  if (analyser && freqData && waveData && sourceConnected) {
    analyser.getByteFrequencyData(freqData);
    analyser.getByteTimeDomainData(waveData);
    return {
      ok: true,
      useLiveAnalyser: true,
      binHz: playerAudioCtx.sampleRate / analyser.fftSize,
      numBins: freqData.length,
      sampleRate: playerAudioCtx.sampleRate
    };
  }
  if (pcmMono) {
    const currSample = Math.floor(audio.currentTime * pcmSampleRate);
    computePcmFFT(currSample - (pcmFftSize >> 1));
    return {
      ok: true,
      useLiveAnalyser: false,
      binHz: pcmSampleRate / pcmFftSize,
      numBins: pcmMag.length,
      sampleRate: pcmSampleRate,
      currSample
    };
  }
  return { ok: false };
}

function drawVisualizer() {
  if (
    audio.paused ||
    audio.ended ||
    !winPlayer.classList.contains("open") ||
    winPlayer.classList.contains("closing")
  ) {
    vizRaf = null;
    vizPeaks.fill(0);
    vizSmooth.fill(0);
    prevBass = 0;
    clearVizCanvas(false);
    return;
  }

  if (fileNeedsServer()) {
    clearVizCanvas(true);
    vizRaf = null;
    return;
  }

  const frame = getLiveAnalysisFrame();
  if (!frame.ok) {
    vizRaf = null;
    return;
  }

  const w = vizCanvas.width;
  const h = vizCanvas.height;
  vizCtx.fillStyle = "#0c0a10";
  vizCtx.fillRect(0, 0, w, h);

  let bassEnergy = 0;
  const fMin = 36;
  const fMax = Math.min(15500, (frame.numBins - 1) * frame.binHz);
  const logRatio = Math.log(fMax / fMin);

  for (let i = 0; i < VIZ_BARS; i++) {
    const f0 = fMin * Math.exp((i / VIZ_BARS) * logRatio);
    const f1 = fMin * Math.exp(((i + 1) / VIZ_BARS) * logRatio);
    const b0 = Math.max(0, Math.min(frame.numBins - 1, Math.floor(f0 / frame.binHz)));
    const b1 = Math.max(b0 + 1, Math.min(frame.numBins, Math.ceil(f1 / frame.binHz)));

    let peakVal = 0;
    let sumVal = 0;
    for (let b = b0; b < b1; b++) {
      const v = frame.useLiveAnalyser ? freqData[b] / 255 : pcmMag[b];
      sumVal += v;
      if (v > peakVal) peakVal = v;
    }
    const avg = sumVal / Math.max(1, b1 - b0);
    const tilt = 0.8 + (i / VIZ_BARS) * 0.62;
    const val = Math.min(1, (avg * 0.55 + peakVal * 0.45) * tilt);

    if (i < 4) bassEnergy += val;
    vizSmooth[i] = val >= vizSmooth[i] ? val : vizSmooth[i] * 0.72;
  }
  bassEnergy /= 4;

  const transient = bassEnergy - prevBass;
  prevBass = prevBass * 0.65 + bassEnergy * 0.35;
  peakLed.classList.toggle("hot", transient > 0.08 || bassEnergy > 0.72);

  vizCtx.strokeStyle = "rgba(155, 232, 255, 0.75)";
  vizCtx.lineWidth = 1;
  vizCtx.beginPath();
  if (frame.useLiveAnalyser) {
    const step = w / waveData.length;
    for (let i = 0; i < waveData.length; i += 4) {
      const v = (waveData[i] - 128) / 128;
      const x = i * step;
      const y = h * 0.42 + v * (h * 0.4);
      if (i === 0) vizCtx.moveTo(x, y);
      else vizCtx.lineTo(x, y);
    }
  } else {
    const step = w / pcmWindow.length;
    for (let i = 0; i < pcmWindow.length; i += 2) {
      const x = i * step;
      const y = h * 0.42 + pcmWindow[i] * (h * 0.4);
      if (i === 0) vizCtx.moveTo(x, y);
      else vizCtx.lineTo(x, y);
    }
  }
  vizCtx.stroke();

  const gap = 2;
  const barW = Math.floor((w - 4 - gap * (VIZ_BARS - 1)) / VIZ_BARS);
  const segH = 3;
  const segGap = 1;
  const maxSegs = Math.floor((h - 4) / (segH + segGap));

  for (let i = 0; i < VIZ_BARS; i++) {
    const level = vizSmooth[i];
    const activeSegs = Math.round(level * maxSegs);
    const bx = 2 + i * (barW + gap);

    if (level > vizPeaks[i]) vizPeaks[i] = level;
    else vizPeaks[i] = Math.max(0, vizPeaks[i] - 0.016);

    for (let s = 0; s < activeSegs; s++) {
      const by = h - 2 - (s + 1) * (segH + segGap) + segGap;
      const ratio = s / maxSegs;
      if (ratio > 0.72) vizCtx.fillStyle = "#ff7ab8";
      else if (ratio > 0.36) vizCtx.fillStyle = "#8e9bff";
      else vizCtx.fillStyle = "#9be8ff";
      vizCtx.fillRect(bx, by, barW, segH);
    }

    const peakSeg = Math.floor(vizPeaks[i] * maxSegs);
    if (peakSeg > 0) {
      const py = h - 2 - peakSeg * (segH + segGap);
      vizCtx.fillStyle = "#ffffff";
      vizCtx.fillRect(bx, Math.max(1, py), barW, 2);
    }
  }

  vizRaf = requestAnimationFrame(drawVisualizer);
}

// ---- MiniMeters-style 4-module monitor renderer ----
function formatDb(val) {
  if (val <= -68 || !isFinite(val)) return "-inf";
  return val.toFixed(1);
}

function drawMeterFrame() {
  if (
    audio.paused ||
    audio.ended ||
    !winMeter.classList.contains("open") ||
    winMeter.classList.contains("closing")
  ) {
    meterRaf = null;
    if (audio.paused && audio.currentTime > 0 && winMeter.classList.contains("open")) {
      meterSource.textContent = `paused · ${currentTrackName}`;
    }
    return;
  }

  if (fileNeedsServer()) {
    resetMeterDisplays("open via localhost for live fft");
    meterRaf = null;
    return;
  }

  const frame = getLiveAnalysisFrame();
  if (!frame.ok) {
    meterRaf = null;
    return;
  }

  meterSource.textContent = `live · ${currentTrackName}`;

  const fMin = 36;
  const fMax = Math.min(16500, (frame.numBins - 1) * frame.binHz);
  const logRatio = Math.log(fMax / fMin);

  // ---- 1. SPECTRUM (EQ curve + fill + peak-hold line) ----
  const sw = specCanvas.width;
  const sh = specCanvas.height;
  drawSpectrumGrid();

  for (let i = 0; i < SPEC_POINTS; i++) {
    const f = fMin * Math.exp((i / (SPEC_POINTS - 1)) * logRatio);
    const val = sampleInterpolatedSpectrum(f, frame.binHz, frame.numBins, frame.useLiveAnalyser);
    specSmooth[i] = val >= specSmooth[i] ? val : specSmooth[i] * 0.78;
    specPeak[i] = val >= specPeak[i] ? val : Math.max(0, specPeak[i] - 0.0055);
  }

  const grad = specCtx.createLinearGradient(0, 0, 0, sh);
  grad.addColorStop(0, "rgba(255, 122, 184, 0.48)");
  grad.addColorStop(0.5, "rgba(142, 155, 255, 0.28)");
  grad.addColorStop(1, "rgba(155, 232, 255, 0.06)");

  specCtx.beginPath();
  specCtx.moveTo(0, sh);
  for (let i = 0; i < SPEC_POINTS; i++) {
    const x = (i / (SPEC_POINTS - 1)) * sw;
    const y = sh - 2 - specSmooth[i] * (sh - 6);
    specCtx.lineTo(x, y);
  }
  specCtx.lineTo(sw, sh);
  specCtx.closePath();
  specCtx.fillStyle = grad;
  specCtx.fill();

  specCtx.strokeStyle = "rgba(255, 255, 255, 0.32)";
  specCtx.lineWidth = 1;
  specCtx.beginPath();
  for (let i = 0; i < SPEC_POINTS; i++) {
    const x = (i / (SPEC_POINTS - 1)) * sw;
    const y = sh - 2 - specPeak[i] * (sh - 6);
    if (i === 0) specCtx.moveTo(x, y);
    else specCtx.lineTo(x, y);
  }
  specCtx.stroke();

  specCtx.strokeStyle = "#ff7ab8";
  specCtx.lineWidth = 1.5;
  specCtx.beginPath();
  for (let i = 0; i < SPEC_POINTS; i++) {
    const x = (i / (SPEC_POINTS - 1)) * sw;
    const y = sh - 2 - specSmooth[i] * (sh - 6);
    if (i === 0) specCtx.moveTo(x, y);
    else specCtx.lineTo(x, y);
  }
  specCtx.stroke();

  // ---- 2. OSCILLOSCOPE (rising-edge zero-crossing triggered) ----
  const ow = oscCanvas.width;
  const oh = oscCanvas.height;
  drawOscGrid();

  const srcLen = frame.useLiveAnalyser ? waveData.length : pcmWindow.length;
  const getSample = frame.useLiveAnalyser
    ? (idx) => (waveData[idx] - 128) / 128
    : (idx) => pcmWindow[idx] || 0;

  const half = Math.floor(srcLen * 0.5);
  let trig = 0;
  for (let i = 1; i < half; i++) {
    const prev = getSample(i - 1);
    const curr = getSample(i);
    if (prev <= 0 && curr > 0.004) {
      trig = i;
      break;
    }
  }
  const drawLen = Math.min(srcLen - trig, Math.floor(frame.sampleRate * 0.015));

  for (let pass = 0; pass < 2; pass++) {
    oscCtx.strokeStyle = pass === 0 ? "rgba(155, 232, 255, 0.24)" : "#9be8ff";
    oscCtx.lineWidth = pass === 0 ? 3 : 1.25;
    oscCtx.beginPath();
    for (let x = 0; x < ow; x++) {
      const sIdx = trig + Math.floor((x / ow) * drawLen);
      const v = Math.max(-1, Math.min(1, getSample(Math.min(srcLen - 1, sIdx))));
      const y = oh / 2 - v * (oh * 0.44);
      if (x === 0) oscCtx.moveTo(x, y);
      else oscCtx.lineTo(x, y);
    }
    oscCtx.stroke();
  }

  // ---- 3. WAVEFORM (scrolling peak + RMS history) ----
  const wfw = wfCanvas.width;
  const wfh = wfCanvas.height;
  const mid = wfh / 2;

  wfCtx.drawImage(wfCanvas, 2, 0, wfw - 2, wfh, 0, 0, wfw - 2, wfh);
  wfCtx.fillStyle = "#0c0a10";
  wfCtx.fillRect(wfw - 2, 0, 2, wfh);
  wfCtx.fillStyle = "#241d32";
  wfCtx.fillRect(wfw - 2, Math.floor(mid), 2, 1);

  let minS = 0;
  let maxS = 0;
  let sumSq = 0;
  let countS = 0;

  if (frame.useLiveAnalyser) {
    const winN = Math.min(srcLen, Math.floor(frame.sampleRate / 55));
    const start = srcLen - winN;
    for (let i = start; i < srcLen; i++) {
      const v = getSample(i);
      if (v < minS) minS = v;
      if (v > maxS) maxS = v;
      sumSq += v * v;
      countS++;
    }
  } else {
    const curr = frame.currSample;
    if (curr < lastWfSample || curr - lastWfSample > pcmSampleRate * 0.5) {
      lastWfSample = Math.max(0, curr - Math.floor(pcmSampleRate / 60));
    }
    const end = Math.min(pcmMono.length, curr);
    const start = Math.max(0, Math.min(lastWfSample, end - 1));
    for (let i = start; i < end; i++) {
      const v = pcmMono[i];
      if (v < minS) minS = v;
      if (v > maxS) maxS = v;
      sumSq += v * v;
      countS++;
    }
    lastWfSample = end;
  }

  const rms = countS > 0 ? Math.sqrt(sumSq / countS) : 0;
  const peak = Math.max(Math.abs(minS), Math.abs(maxS));

  const yTop = Math.floor(mid - maxS * (mid - 2));
  const yBot = Math.ceil(mid - minS * (mid - 2));
  wfCtx.fillStyle = peak > 0.88 ? "#ff7ab8" : "#8e9bff";
  wfCtx.fillRect(wfw - 2, yTop, 2, Math.max(1, yBot - yTop));

  const rmsPx = Math.round(rms * (mid - 2));
  wfCtx.fillStyle = "#9be8ff";
  wfCtx.fillRect(wfw - 2, Math.floor(mid - rmsPx), 2, Math.max(1, rmsPx * 2));

  const peakDb = peak > 1e-4 ? 20 * Math.log10(peak) : -90;
  const rmsDb = rms > 1e-4 ? 20 * Math.log10(rms) : -90;
  meterPeakDbSmooth = peakDb > meterPeakDbSmooth ? peakDb : meterPeakDbSmooth * 0.9 + peakDb * 0.1;
  meterRmsDbSmooth = meterRmsDbSmooth * 0.84 + rmsDb * 0.16;
  meterLevels.textContent = `PK ${formatDb(meterPeakDbSmooth)} dB · RMS ${formatDb(meterRmsDbSmooth)} dB`;

  // ---- 4. SPECTROGRAM (scrolling logarithmic waterfall) ----
  const sgw = sgCanvas.width;
  const sgh = sgCanvas.height;
  sgCtx.drawImage(sgCanvas, SG_COL_W, 0, sgw - SG_COL_W, sgh, 0, 0, sgw - SG_COL_W, sgh);

  const imgD = sgColImg.data;
  for (let y = 0; y < sgh; y++) {
    const frac = 1 - y / Math.max(1, sgh - 1);
    const f = fMin * Math.exp(frac * logRatio);
    const val = sampleInterpolatedSpectrum(f, frame.binHz, frame.numBins, frame.useLiveAnalyser);
    const ci = Math.max(0, Math.min(255, Math.round(Math.pow(val, 1.15) * 255))) * 3;
    const r = SG_LUT[ci];
    const g = SG_LUT[ci + 1];
    const b = SG_LUT[ci + 2];
    const rowOff = y * SG_COL_W * 4;
    for (let x = 0; x < SG_COL_W; x++) {
      const idx = rowOff + x * 4;
      imgD[idx] = r;
      imgD[idx + 1] = g;
      imgD[idx + 2] = b;
      imgD[idx + 3] = 255;
    }
  }
  sgCtx.putImageData(sgColImg, sgw - SG_COL_W, 0);

  meterRaf = requestAnimationFrame(drawMeterFrame);
}

function startMeterLoop() {
  if (meterRaf) return;
  if (!winMeter.classList.contains("open") || winMeter.classList.contains("closing")) return;
  if (audio.paused || audio.ended) return;
  if (fileNeedsServer()) {
    resetMeterDisplays("open via localhost for live fft");
    return;
  }
  if (embeddedAudioBuf && !pcmMono) {
    meterSource.textContent = "decoding fft...";
    ensureEmbeddedDecoded();
    return;
  }
  meterRaf = requestAnimationFrame(drawMeterFrame);
}

function stopMeterLoop() {
  if (meterRaf) {
    cancelAnimationFrame(meterRaf);
    meterRaf = null;
  }
}

function onMeterWindowOpened() {
  if (!audio.paused && !audio.ended) {
    startMeterLoop();
  } else if (audio.currentTime > 0 && !fileNeedsServer()) {
    meterSource.textContent = `paused · ${currentTrackName}`;
  } else {
    resetMeterDisplays(fileNeedsServer() ? "open via localhost for live fft" : "idle — play moved_away.mp3");
  }
}

function stopPlayer() {
  audio.pause();
  try { audio.currentTime = 0; } catch (e) {}
  lastWfSample = 0;
  seekBar.value = 0;
  timeCurrent.textContent = "0:00";
  btnPlay.textContent = "▶\uFE0E PLAY";
  playerState.textContent = "stopped";
  if (vizRaf) {
    cancelAnimationFrame(vizRaf);
    vizRaf = null;
  }
  vizPeaks.fill(0);
  vizSmooth.fill(0);
  prevBass = 0;
  clearVizCanvas(false);
  stopMeterLoop();
  resetMeterDisplays(fileNeedsServer() ? "open via localhost for live fft" : "stopped — play moved_away.mp3");
}

function fmtTime(sec) {
  if (!isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

audio.addEventListener("loadedmetadata", () => {
  timeTotal.textContent = fmtTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  timeCurrent.textContent = fmtTime(audio.currentTime);
  if (!isSeeking && audio.duration) {
    seekBar.value = (audio.currentTime / audio.duration) * 100;
  }
});

audio.addEventListener("play", () => {
  btnPlay.textContent = "❚❚ PAUSE";
  if (fileNeedsServer()) {
    playerState.textContent = "playing (open via localhost for fft)";
    clearVizCanvas(true);
    resetMeterDisplays("open via localhost for live fft");
    return;
  }
  if (embeddedAudioBuf && !pcmMono) {
    playerState.textContent = "decoding fft...";
    ensureEmbeddedDecoded();
    return;
  }
  playerState.textContent = "playing...";
  if (!vizRaf && winPlayer.classList.contains("open")) drawVisualizer();
  startMeterLoop();
});

audio.addEventListener("pause", () => {
  btnPlay.textContent = "▶\uFE0E PLAY";
  if (!audio.ended && audio.currentTime > 0) {
    playerState.textContent = "paused";
    if (winMeter.classList.contains("open")) {
      meterSource.textContent = `paused · ${currentTrackName}`;
    }
  }
  if (vizRaf) {
    cancelAnimationFrame(vizRaf);
    vizRaf = null;
  }
  clearVizCanvas(false);
  stopMeterLoop();
});

audio.addEventListener("ended", () => {
  btnPlay.textContent = "▶\uFE0E PLAY";
  playerState.textContent = "ended";
  if (vizRaf) {
    cancelAnimationFrame(vizRaf);
    vizRaf = null;
  }
  vizPeaks.fill(0);
  vizSmooth.fill(0);
  prevBass = 0;
  clearVizCanvas(false);
  stopMeterLoop();
  if (winMeter.classList.contains("open")) {
    meterSource.textContent = `ended · ${currentTrackName}`;
  }
});

function startPlayback() {
  // lets iPhones play Web Audio even with the silent switch on
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  audio.play().catch(err => {
    playerState.textContent = `can't play: ${err.name}`;
  });
}

btnPlay.addEventListener("click", () => {
  initAudioReactive();
  if (embeddedAudioBuf && !pcmMono) ensureEmbeddedDecoded();
  if (playerAudioCtx && playerAudioCtx.state !== "running") {
    playerAudioCtx.resume().catch(() => {});
  }
  if (audio.paused) startPlayback();
  else audio.pause();
});

btnRestart.addEventListener("click", () => {
  initAudioReactive();
  if (embeddedAudioBuf && !pcmMono) ensureEmbeddedDecoded();
  if (playerAudioCtx && playerAudioCtx.state !== "running") {
    playerAudioCtx.resume().catch(() => {});
  }
  lastWfSample = 0;
  audio.currentTime = 0;
  startPlayback();
});

seekBar.addEventListener("pointerdown", () => { isSeeking = true; });
seekBar.addEventListener("pointerup", () => { isSeeking = false; });
seekBar.addEventListener("change", () => { isSeeking = false; });
seekBar.addEventListener("input", () => {
  if (audio.duration) {
    audio.currentTime = (seekBar.value / 100) * audio.duration;
    if (pcmMono) lastWfSample = Math.max(0, Math.floor(audio.currentTime * pcmSampleRate) - Math.floor(pcmSampleRate / 60));
  }
});

volBar.addEventListener("input", () => {
  audio.volume = Number(volBar.value);
});

// =========================================
// Gallery + Image viewer (REAL pixel mode via canvas downscale/upscale)
// Works cleanly on file:// without calling getImageData or toDataURL
// =========================================
const photoGrid = document.getElementById("photo-grid");
const photoCount = document.getElementById("photo-count");
const toggleDither = document.getElementById("toggle-dither");
const viewerImg = document.getElementById("viewer-img");
const viewerCanvas = document.getElementById("viewer-canvas");
const viewerCaption = document.getElementById("viewer-caption");
const viewerTitle = document.getElementById("viewer-title");
const viewerIndex = document.getElementById("viewer-index");

const pixScratch = document.createElement("canvas");
const pixScratchCtx = pixScratch.getContext("2d");

function pixelateThumb(img, targetCanvas) {
  if (!img.complete || img.naturalWidth === 0) return;
  const cols = 28;
  const outSize = 224; // exact 8x nearest-neighbor scale
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) * 0.5;
  const sy = (img.naturalHeight - side) * 0.5;

  pixScratch.width = cols;
  pixScratch.height = cols;
  pixScratchCtx.imageSmoothingEnabled = true;
  pixScratchCtx.clearRect(0, 0, cols, cols);
  pixScratchCtx.drawImage(img, sx, sy, side, side, 0, 0, cols, cols);

  targetCanvas.width = outSize;
  targetCanvas.height = outSize;
  const tctx = targetCanvas.getContext("2d");
  tctx.imageSmoothingEnabled = false;
  tctx.clearRect(0, 0, outSize, outSize);
  tctx.drawImage(pixScratch, 0, 0, cols, cols, 0, 0, outSize, outSize);
  targetCanvas.dataset.ready = "1";
}

function renderViewerPixel() {
  const pixelOn = photoGrid.classList.contains("pixelated");
  if (!pixelOn || !viewerImg.complete || viewerImg.naturalWidth === 0) {
    viewerCanvas.hidden = true;
    viewerImg.hidden = false;
    return;
  }

  const maxDim = 84;
  const nw = viewerImg.naturalWidth;
  const nh = viewerImg.naturalHeight;
  const ratio = nw / nh;
  const sw = ratio >= 1 ? maxDim : Math.max(16, Math.round(maxDim * ratio));
  const sh = ratio >= 1 ? Math.max(16, Math.round(maxDim / ratio)) : maxDim;
  const scale = 6;

  pixScratch.width = sw;
  pixScratch.height = sh;
  pixScratchCtx.imageSmoothingEnabled = true;
  pixScratchCtx.clearRect(0, 0, sw, sh);
  pixScratchCtx.drawImage(viewerImg, 0, 0, sw, sh);

  viewerCanvas.width = sw * scale;
  viewerCanvas.height = sh * scale;
  const vctx = viewerCanvas.getContext("2d");
  vctx.imageSmoothingEnabled = false;
  vctx.clearRect(0, 0, viewerCanvas.width, viewerCanvas.height);
  vctx.drawImage(pixScratch, 0, 0, sw, sh, 0, 0, viewerCanvas.width, viewerCanvas.height);

  viewerCanvas.dataset.ready = "1";
  viewerImg.hidden = true;
  viewerCanvas.hidden = false;
}

viewerImg.addEventListener("load", renderViewerPixel);

let currentPhoto = 0;
photoGrid.classList.add("pixelated");
photoCount.textContent = `${PHOTOS.length} items`;

PHOTOS.forEach((p, idx) => {
  const card = document.createElement("button");
  card.className = "photo-card";
  card.innerHTML = `
    <div class="photo-thumb-wrap">
      <img src="${p.src}" loading="lazy" alt="${p.caption}" />
      <canvas class="pixel-canvas" data-ready="0"></canvas>
    </div>
    <span>${p.caption}</span>
  `;
  const im = card.querySelector("img");
  const cv = card.querySelector(".pixel-canvas");
  const syncThumb = () => {
    if (photoGrid.classList.contains("pixelated")) {
      pixelateThumb(im, cv);
    }
  };
  im.addEventListener("load", syncThumb);
  if (im.complete && im.naturalWidth > 0) syncThumb();
  card.addEventListener("click", () => showPhoto(idx));
  photoGrid.appendChild(card);
});

toggleDither.addEventListener("click", () => {
  sfx.click();
  const on = photoGrid.classList.toggle("pixelated");
  toggleDither.textContent = `pixel mode: ${on ? "ON" : "OFF"}`;
  if (on) {
    photoGrid.querySelectorAll(".photo-card").forEach(card => {
      const im = card.querySelector("img");
      const cv = card.querySelector(".pixel-canvas");
      if (cv.dataset.ready !== "1" && im.complete && im.naturalWidth > 0) {
        pixelateThumb(im, cv);
      }
    });
  }
  renderViewerPixel();
});

function showPhoto(idx) {
  if (!PHOTOS.length) return;
  currentPhoto = (idx + PHOTOS.length) % PHOTOS.length;
  const p = PHOTOS[currentPhoto];
  viewerCanvas.dataset.ready = "0";
  viewerCanvas.hidden = true;
  viewerImg.hidden = false;
  viewerImg.src = p.src;
  viewerImg.alt = p.caption;
  viewerCaption.textContent = p.caption;
  viewerTitle.textContent = `photo_${String(currentPhoto + 1).padStart(2, "0")}.jpg`;
  viewerIndex.textContent = `${currentPhoto + 1} / ${PHOTOS.length}`;
  if (viewerImg.complete && viewerImg.naturalWidth > 0) {
    renderViewerPixel();
  }
  openWindow("win-viewer");
}

document.getElementById("btn-prev").addEventListener("click", () => showPhoto(currentPhoto - 1));
document.getElementById("btn-next").addEventListener("click", () => showPhoto(currentPhoto + 1));

window.addEventListener("keydown", (e) => {
  const viewerOpen = document.getElementById("win-viewer").classList.contains("open");
  if (!viewerOpen) return;
  if (e.target.closest && e.target.closest("[contenteditable], input, textarea")) return;
  if (e.key === "ArrowLeft") showPhoto(currentPhoto - 1);
  if (e.key === "ArrowRight") showPhoto(currentPhoto + 1);
});

// =========================================
// surprise.exe — escalating real datamosh + freeze-loop climax
// Randomized every run, strictly escalating intensity until BSOD
// =========================================
const popupLayer = document.getElementById("popup-layer");
const bsodScreen = document.getElementById("bsod-screen");
const bsodLine1 = document.getElementById("bsod-line-1");
const bsodFoot = document.getElementById("bsod-foot");
const moshCanvas = document.getElementById("mosh-canvas");
const moshCtx = moshCanvas.getContext("2d", { willReadFrequently: true });

let surpriseRunning = false;
let virusTimers = [];
let virusIntervals = [];
let moshRaf = null;
let virusZ = 600;
let replicaCount = 0;
let currentRunProgress = 0;

let moshScale = 1;
let moshCanRead = true;
let moshState = {
  archetype: "melt",
  secondary: "drag",
  active: false,
  frozen: false,
  intensity: 0,
  vx: 0,
  vy: 0,
  focalX: 0.5,
  focalY: 0.5,
  lastTick: 0
};

function resizeMosh() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  moshScale = Math.min(1, Math.max(0.48, 720 / Math.max(1, vw)));
  moshCanvas.width = Math.max(320, Math.floor(vw * moshScale));
  moshCanvas.height = Math.max(240, Math.floor(vh * moshScale));
}
resizeMosh();

function wrapCanvasText(c, text, x, y, maxW, lineH, maxLines = 18) {
  const paragraphs = text.split("\n");
  let cy = y;
  let linesDrawn = 0;
  for (const para of paragraphs) {
    if (linesDrawn >= maxLines) return;
    if (para.trim() === "") {
      cy += lineH * 0.7;
      linesDrawn++;
      continue;
    }
    const words = para.split(" ");
    let line = "";
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (c.measureText(test).width > maxW && line) {
        c.fillText(line, x, cy);
        cy += lineH;
        linesDrawn++;
        if (linesDrawn >= maxLines) return;
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) {
      c.fillText(line, x, cy);
      cy += lineH;
      linesDrawn++;
    }
  }
}

function captureDesktopToCanvas(c) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  c.save();
  c.setTransform(moshScale, 0, 0, moshScale, 0, 0);

  const grad = c.createLinearGradient(0, 0, vw, vh);
  grad.addColorStop(0, "#ffd6e8");
  grad.addColorStop(0.52, "#e3d5ff");
  grad.addColorStop(1, "#c9ecff");
  c.fillStyle = grad;
  c.fillRect(0, 0, vw, vh);

  desktopIcons.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const ico = el.querySelector(".ico");
    const lbl = el.querySelector(".ico-label");
    if (ico) {
      const ir = ico.getBoundingClientRect();
      c.font = "28px sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#111";
      c.fillText(ico.textContent, ir.left + ir.width / 2, ir.top + ir.height / 2);
    }
    if (lbl) {
      const lr = lbl.getBoundingClientRect();
      c.fillStyle = "rgba(255,255,255,0.78)";
      c.fillRect(lr.left, lr.top, lr.width, lr.height);
      c.strokeStyle = "#000";
      c.lineWidth = 1;
      c.strokeRect(lr.left + 0.5, lr.top + 0.5, lr.width - 1, lr.height - 1);
      c.fillStyle = "#111";
      c.font = 'bold 11px "Courier New", monospace';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(lbl.textContent, lr.left + lr.width / 2, lr.top + lr.height / 2);
    }
  });

  const openWins = Array.from(document.querySelectorAll(".window.open")).sort((a, b) => {
    return (parseInt(a.style.zIndex || "0", 10) || 0) - (parseInt(b.style.zIndex || "0", 10) || 0);
  });
  openWins.forEach(win => drawWindowBoxToCanvas(c, win, false));

  const popups = Array.from(popupLayer.querySelectorAll(".popup-dialog")).sort((a, b) => {
    return (parseInt(a.style.zIndex || "0", 10) || 0) - (parseInt(b.style.zIndex || "0", 10) || 0);
  });
  popups.forEach(p => drawWindowBoxToCanvas(c, p, true));

  document.querySelectorAll(".cat-pet").forEach(cat => {
    const k = cat.getBoundingClientRect();
    c.drawImage(cat, k.left, k.top, k.width, k.height);
  });

  const tb = document.getElementById("taskbar").getBoundingClientRect();
  c.fillStyle = "#d9d6dc";
  c.fillRect(tb.left, tb.top, tb.width, tb.height);
  c.fillStyle = "#000";
  c.fillRect(tb.left, tb.top, tb.width, 2);

  drawRetroButton(c, document.getElementById("start-btn").getBoundingClientRect(), "✦ Start", "#d9d6dc");
  document.querySelectorAll(".task-tab").forEach(tab => {
    drawRetroButton(c, tab.getBoundingClientRect(), tab.textContent, tab.classList.contains("active") ? "#ffd6e8" : "#d9d6dc");
  });

  const clk = document.getElementById("clock");
  const cr = clk.getBoundingClientRect();
  c.fillStyle = "#ece9f0";
  c.fillRect(cr.left, cr.top, cr.width, cr.height);
  c.strokeStyle = "#000";
  c.strokeRect(cr.left + 0.5, cr.top + 0.5, cr.width - 1, cr.height - 1);
  c.fillStyle = "#111";
  c.font = 'bold 11px "Courier New", monospace';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(clk.textContent, cr.left + cr.width / 2, cr.top + cr.height / 2);

  c.restore();

  try {
    c.getImageData(0, 0, 1, 1);
    moshCanRead = true;
  } catch (e) {
    moshCanRead = false;
  }
}

function drawRetroButton(c, r, text, bg) {
  c.fillStyle = bg;
  c.fillRect(r.left, r.top, r.width, r.height);
  c.strokeStyle = "#000";
  c.lineWidth = 1;
  c.strokeRect(r.left + 0.5, r.top + 0.5, r.width - 1, r.height - 1);
  c.fillStyle = "#111";
  c.font = 'bold 11px "Courier New", monospace';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, r.left + r.width / 2, r.top + r.height / 2);
}

function drawWindowBoxToCanvas(c, el, isPopup) {
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return;

  c.fillStyle = "rgba(0,0,0,0.28)";
  c.fillRect(r.left + 4, r.top + 4, r.width, r.height);
  c.fillStyle = "#d9d6dc";
  c.fillRect(r.left, r.top, r.width, r.height);
  c.strokeStyle = "#000";
  c.lineWidth = 1;
  c.strokeRect(r.left + 0.5, r.top + 0.5, r.width - 1, r.height - 1);

  const bar = el.querySelector(".title-bar");
  if (bar) {
    const br = bar.getBoundingClientRect();
    if (isPopup && el.classList.contains("cmd-popup")) c.fillStyle = "#222";
    else if (isPopup && !el.classList.contains("finale")) c.fillStyle = "#000080";
    else if (el.classList.contains("active") || el.classList.contains("finale")) {
      const tg = c.createLinearGradient(br.left, br.top, br.right, br.top);
      tg.addColorStop(0, "#ff7ab8");
      tg.addColorStop(1, "#8e9bff");
      c.fillStyle = tg;
    } else c.fillStyle = "#9c95a6";

    c.fillRect(br.left, br.top, br.width, br.height);
    c.fillStyle = "#000";
    c.fillRect(br.left, br.bottom - 1, br.width, 1);

    c.fillStyle = "#fff";
    c.font = 'bold 12px "Courier New", monospace';
    c.textAlign = "left";
    c.textBaseline = "middle";
    const tNode = bar.querySelector("span");
    if (tNode) {
      c.save();
      c.beginPath();
      c.rect(br.left + 4, br.top, br.width - 30, br.height);
      c.clip();
      c.fillText(tNode.textContent.trim(), br.left + 6, br.top + br.height / 2);
      c.restore();
    }
    const closeBtn = bar.querySelector(".win-btn");
    if (closeBtn) drawRetroButton(c, closeBtn.getBoundingClientRect(), "×", "#d9d6dc");
  }

  const body = el.querySelector(".win-body, .popup-body");
  if (!body) return;
  const yr = body.getBoundingClientRect();
  c.save();
  c.beginPath();
  c.rect(yr.left, yr.top, yr.width, yr.height);
  c.clip();

  if (el.id === "win-player") {
    const scr = playerScreen.getBoundingClientRect();
    c.fillStyle = "#141218";
    c.fillRect(scr.left, scr.top, scr.width, scr.height);
    c.fillStyle = "#ffd6e8";
    c.font = 'bold 12px "Courier New", monospace';
    c.textAlign = "left";
    c.textBaseline = "top";
    c.fillText("NOW PLAYING: moved away", scr.left + 10, scr.top + 10);
    c.fillStyle = "#8e9bff";
    c.font = '10px "Courier New", monospace';
    c.fillText(playerState.textContent, scr.left + 10, scr.top + 26);

    const vr = vizCanvas.getBoundingClientRect();
    try { c.drawImage(vizCanvas, vr.left, vr.top, vr.width, vr.height); } catch (e) {}

    c.fillStyle = "#ffd6e8";
    c.font = '11px "Courier New", monospace';
    c.fillText(timeCurrent.textContent, scr.left + 10, scr.bottom - 18);
    c.textAlign = "right";
    c.fillText(timeTotal.textContent, scr.right - 10, scr.bottom - 18);
  } else if (el.id === "win-meter") {
    c.fillStyle = "#141218";
    c.fillRect(yr.left, yr.top, yr.width, yr.height);
    const st = meterBody.querySelector(".meter-status").getBoundingClientRect();
    c.fillStyle = "#0c0a10";
    c.fillRect(st.left, st.top, st.width, st.height);
    c.fillStyle = "#9be8ff";
    c.font = '10px "Courier New", monospace';
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(meterSource.textContent, st.left + 4, st.top + st.height / 2);
    c.fillStyle = "#ffd6e8";
    c.textAlign = "right";
    c.fillText(meterLevels.textContent, st.right - 4, st.top + st.height / 2);

    [wfCanvas, specCanvas, oscCanvas, sgCanvas].forEach(cv => {
      const cr = cv.getBoundingClientRect();
      try { c.drawImage(cv, cr.left, cr.top, cr.width, cr.height); } catch (e) {}
    });
  } else if (el.classList.contains("cmd-popup")) {
    c.fillStyle = "#0c0c0c";
    c.fillRect(yr.left, yr.top, yr.width, yr.height);
    c.fillStyle = "#cfcfcf";
    c.font = '11px "Courier New", monospace';
    c.textAlign = "left";
    c.textBaseline = "top";
    wrapCanvasText(c, body.innerText || "", yr.left + 8, yr.top + 8, yr.width - 16, 14, 16);
  } else if (isPopup) {
    c.fillStyle = "#d9d6dc";
    c.fillRect(yr.left, yr.top, yr.width, yr.height);
    const txt = el.querySelector(".err-row span:last-child");
    const ico = el.querySelector(".err-icon");
    if (ico) {
      c.font = "20px sans-serif";
      c.textAlign = "left";
      c.textBaseline = "top";
      c.fillStyle = "#111";
      c.fillText(ico.textContent, yr.left + 10, yr.top + 12);
    }
    if (txt) {
      c.fillStyle = "#111";
      c.font = '12px "Courier New", monospace';
      c.textAlign = "left";
      c.textBaseline = "top";
      wrapCanvasText(c, txt.textContent, yr.left + 40, yr.top + 12, yr.width - 52, 15, 6);
    }
    const okBtn = el.querySelector(".retro-btn");
    if (okBtn) drawRetroButton(c, okBtn.getBoundingClientRect(), okBtn.textContent, "#d9d6dc");
  } else if (el.id === "win-gallery") {
    const pixelOn = photoGrid.classList.contains("pixelated");
    c.fillStyle = "#ffffff";
    c.fillRect(yr.left, yr.top, yr.width, yr.height);
    el.querySelectorAll(".photo-card").forEach(card => {
      const cr = card.getBoundingClientRect();
      if (cr.bottom < yr.top || cr.top > yr.bottom) return;
      c.fillStyle = "#f5f2f7";
      c.fillRect(cr.left, cr.top, cr.width, cr.height);
      c.strokeStyle = "#000";
      c.strokeRect(cr.left + 0.5, cr.top + 0.5, cr.width - 1, cr.height - 1);
      const wrap = card.querySelector(".photo-thumb-wrap");
      const im = card.querySelector("img");
      const cv = card.querySelector(".pixel-canvas");
      const wr = wrap.getBoundingClientRect();
      if (pixelOn && cv && cv.dataset.ready === "1") {
        try { c.drawImage(cv, wr.left, wr.top, wr.width, wr.height); } catch (e) {}
      } else if (im && im.complete && im.naturalWidth > 0) {
        try { c.drawImage(im, wr.left, wr.top, wr.width, wr.height); } catch (e) {}
      }
      const sp = card.querySelector("span");
      if (sp) {
        c.fillStyle = "#111";
        c.font = '10px "Courier New", monospace';
        c.textAlign = "left";
        c.textBaseline = "bottom";
        c.fillText(sp.textContent.slice(0, 14), cr.left + 4, cr.bottom - 3);
      }
    });
  } else if (el.id === "win-viewer") {
    const pixelOn = photoGrid.classList.contains("pixelated");
    c.fillStyle = "#ffffff";
    c.fillRect(yr.left, yr.top, yr.width, yr.height);
    if (pixelOn && !viewerCanvas.hidden && viewerCanvas.dataset.ready === "1") {
      const ir = containRect(viewerCanvas, viewerCanvas.width, viewerCanvas.height);
      try { c.drawImage(viewerCanvas, ir.left, ir.top, ir.width, ir.height); } catch (e) {}
    } else if (viewerImg.complete && viewerImg.naturalWidth > 0) {
      const ir = containRect(viewerImg, viewerImg.naturalWidth, viewerImg.naturalHeight);
      try { c.drawImage(viewerImg, ir.left, ir.top, ir.width, ir.height); } catch (e) {}
    }
    c.fillStyle = "#111";
    c.font = '12px "Courier New", monospace';
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillText(viewerCaption.textContent, yr.left + yr.width / 2, yr.bottom - 48);
  } else {
    c.fillStyle = "#ffffff";
    c.fillRect(yr.left, yr.top, yr.width, yr.height);
    c.fillStyle = "#111";
    c.font = '12px "Courier New", monospace';
    c.textAlign = "left";
    c.textBaseline = "top";
    wrapCanvasText(c, body.innerText || "", yr.left + 10, yr.top + 10 - body.scrollTop, body.clientWidth - 20, 17, 500);
  }

  c.restore();
}

function stampPopupToMosh(box) {
  if (!moshState.active) return;
  moshCtx.save();
  moshCtx.setTransform(moshScale, 0, 0, moshScale, 0, 0);
  drawWindowBoxToCanvas(moshCtx, box, true);
  moshCtx.restore();
}

function applyMotionFieldMosh(w, h, mode, p) {
  const blockSize = p > 0.65 ? (Math.random() < 0.5 ? 16 : 24) : 16;
  const iterations = Math.floor(8 + Math.pow(p, 1.35) * 62);
  const cx = moshState.focalX * w;
  const cy = moshState.focalY * h;
  const reach = 2 + p * 18;

  for (let i = 0; i < iterations; i++) {
    const bx = Math.floor(Math.random() * Math.ceil(w / blockSize)) * blockSize;
    const by = Math.floor(Math.random() * Math.ceil(h / blockSize)) * blockSize;
    const bw = blockSize * (1 + Math.floor(Math.random() * (mode === "drag" ? 4 : 2)));
    const bh = blockSize * (1 + Math.floor(Math.random() * (mode === "melt" ? 3 : 2)));

    let dx = 0;
    let dy = 0;
    if (mode === "melt") {
      dx = (Math.random() - 0.5) * 3;
      dy = 2 + Math.random() * reach;
    } else if (mode === "drag") {
      const dir = moshState.vx >= 0 ? 1 : -1;
      dx = dir * (4 + Math.random() * reach * 1.4);
      dy = (Math.random() - 0.5) * 3;
    } else if (mode === "vortex") {
      const vx = bx - cx;
      const vy = by - cy;
      const len = Math.max(1, Math.hypot(vx, vy));
      dx = ((-vy / len) * 6 + (vx / len) * 4 * moshState.vx) * (0.4 + p * 1.25);
      dy = ((vx / len) * 6 + (vy / len) * 4 * moshState.vy) * (0.4 + p * 1.25);
    } else {
      dx = moshState.vx * (2 + Math.random() * reach);
      dy = moshState.vy * (2 + Math.random() * reach);
    }

    try {
      moshCtx.drawImage(
        moshCanvas,
        bx, by, bw, bh,
        Math.round(bx + dx), Math.round(by + dy), bw, bh
      );
    } catch (e) {}
  }
}

function applyStripRepeat(w, h, horizontal, p) {
  const count = 1 + Math.floor(p * 4);
  for (let i = 0; i < count; i++) {
    try {
      if (horizontal) {
        const sy = Math.floor(Math.random() * h);
        const sw = 1 + Math.floor(Math.random() * 2);
        const sx = Math.floor(Math.random() * Math.max(1, w - 40));
        const sh = 12 + Math.floor(Math.random() * (40 + p * 110));
        const stretch = 24 + Math.floor(Math.random() * (90 + p * 280));
        const dir = Math.random() < 0.5 ? 1 : -1;
        moshCtx.drawImage(moshCanvas, sx, sy, sw, sh, dir > 0 ? sx : sx - stretch, sy, stretch, sh);
      } else {
        const sx = Math.floor(Math.random() * w);
        const sw = 14 + Math.floor(Math.random() * (40 + p * 95));
        const sy = Math.floor(Math.random() * Math.max(1, h - 40));
        const sh = 1 + Math.floor(Math.random() * 2);
        const stretch = 20 + Math.floor(Math.random() * (80 + p * 260));
        moshCtx.drawImage(moshCanvas, sx, sy, sw, sh, sx, sy, sw, stretch);
      }
    } catch (e) {}
  }
}

function applyHSyncWrap(w, h, p) {
  const bands = 1 + Math.floor(Math.random() * (2 + p * 5));
  for (let i = 0; i < bands; i++) {
    const sy = Math.floor(Math.random() * h);
    const sh = 2 + Math.floor(Math.random() * (8 + p * 36));
    const shift = Math.floor((Math.random() - 0.5) * w * (0.04 + p * 0.34));
    if (shift === 0) continue;
    try {
      if (shift > 0) {
        moshCtx.drawImage(moshCanvas, w - shift, sy, shift, sh, 0, sy, shift, sh);
        moshCtx.drawImage(moshCanvas, 0, sy, w - shift, sh, shift, sy, w - shift, sh);
      } else {
        const abs = -shift;
        moshCtx.drawImage(moshCanvas, 0, sy, abs, sh, w - abs, sy, abs, sh);
        moshCtx.drawImage(moshCanvas, abs, sy, w - abs, sh, 0, sy, w - abs, sh);
      }
    } catch (e) {}
  }
}

function applyPixelSort(w, h, vertical, strips) {
  if (!moshCanRead) return;
  try {
    for (let s = 0; s < strips; s++) {
      if (vertical) {
        const x = Math.floor(Math.random() * Math.max(1, w - 8));
        const sw = 4 + Math.floor(Math.random() * 12);
        const y0 = Math.floor(Math.random() * (h * 0.65));
        const len = Math.min(h - y0, 48 + Math.floor(Math.random() * 190));
        const img = moshCtx.getImageData(x, y0, sw, len);
        const d = img.data;
        const pixels = [];
        for (let col = 0; col < sw; col++) {
          pixels.length = 0;
          for (let row = 0; row < len; row++) {
            const idx = (row * sw + col) * 4;
            const lum = d[idx] * 0.3 + d[idx + 1] * 0.59 + d[idx + 2] * 0.11;
            pixels.push([lum, d[idx], d[idx + 1], d[idx + 2]]);
          }
          pixels.sort((a, b) => a[0] - b[0]);
          for (let row = 0; row < len; row++) {
            const idx = (row * sw + col) * 4;
            d[idx] = pixels[row][1];
            d[idx + 1] = pixels[row][2];
            d[idx + 2] = pixels[row][3];
          }
        }
        moshCtx.putImageData(img, x, y0);
      } else {
        const y = Math.floor(Math.random() * Math.max(1, h - 6));
        const sh = 2 + Math.floor(Math.random() * 6);
        const x0 = Math.floor(Math.random() * (w * 0.55));
        const len = Math.min(w - x0, 60 + Math.floor(Math.random() * 230));
        const img = moshCtx.getImageData(x0, y, len, sh);
        const d = img.data;
        const pixels = [];
        for (let row = 0; row < sh; row++) {
          pixels.length = 0;
          for (let col = 0; col < len; col++) {
            const idx = (row * len + col) * 4;
            const lum = d[idx] * 0.3 + d[idx + 1] * 0.59 + d[idx + 2] * 0.11;
            pixels.push([lum, d[idx], d[idx + 1], d[idx + 2]]);
          }
          pixels.sort((a, b) => b[0] - a[0]);
          for (let col = 0; col < len; col++) {
            const idx = (row * len + col) * 4;
            d[idx] = pixels[col][1];
            d[idx + 1] = pixels[col][2];
            d[idx + 2] = pixels[col][3];
          }
        }
        moshCtx.putImageData(img, x0, y);
      }
    }
  } catch (e) {
    moshCanRead = false;
  }
}

function applyChromaAndQuantize(w, h, p) {
  if (!moshCanRead) return;
  try {
    const sy = Math.floor(Math.random() * Math.max(1, h - 24));
    const sh = Math.min(h - sy, 18 + Math.floor(Math.random() * (40 + p * 120)));
    const img = moshCtx.getImageData(0, sy, w, sh);
    const d = img.data;
    const shift = (2 + Math.floor(Math.random() * (4 + p * 16))) * (Math.random() < 0.5 ? 1 : -1);

    const copy = new Uint8ClampedArray(d);
    for (let y = 0; y < sh; y++) {
      const rowStart = y * w;
      for (let x = 0; x < w; x++) {
        const i = (rowStart + x) * 4;
        const rx = (x + shift + w) % w;
        const bx = (x - shift + w) % w;
        d[i] = copy[(rowStart + rx) * 4];
        d[i + 2] = copy[(rowStart + bx) * 4 + 2];
      }
    }

    if (Math.random() < 0.35 + p * 0.5) {
      const mask = p > 0.72 ? 0xc0 : 0xe0;
      const xorVal = p > 0.5 && Math.random() < 0.45 ? (Math.random() < 0.5 ? 0x18 : 0x33) : 0;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = (d[i] & mask) ^ xorVal;
        d[i + 1] = d[i + 1] & mask;
        d[i + 2] = (d[i + 2] & mask) ^ (xorVal >> 1);
      }
    }

    if (p > 0.32 && Math.random() < 0.45) {
      const bs = p > 0.78 ? 12 : 8;
      for (let by = 0; by + bs <= sh; by += bs) {
        for (let bx = 0; bx + bs <= w; bx += bs) {
          if (Math.random() > 0.25 + p * 0.25) continue;
          const srcIdx = (by * w + bx) * 4;
          const r = d[srcIdx], g = d[srcIdx + 1], b = d[srcIdx + 2];
          for (let yy = 0; yy < bs; yy++) {
            for (let xx = 0; xx < bs; xx++) {
              const ti = ((by + yy) * w + (bx + xx)) * 4;
              d[ti] = r; d[ti + 1] = g; d[ti + 2] = b;
            }
          }
        }
      }
    }

    moshCtx.putImageData(img, 0, sy);
  } catch (e) {
    moshCanRead = false;
  }
}

function moshTick(now) {
  if (!surpriseRunning) return;
  const p = currentRunProgress;

  const minGap = Math.max(24, 92 - p * 68);
  if (!moshState.frozen && moshState.active && now - moshState.lastTick > minGap + Math.random() * (46 - p * 26)) {
    moshState.lastTick = now;
    const w = moshCanvas.width;
    const h = moshCanvas.height;

    const primary = moshState.archetype;
    const secondary = moshState.secondary;

    applyMotionFieldMosh(w, h, Math.random() < 0.7 ? primary : secondary, p);

    if (p > 0.16 && Math.random() < 0.22 + p * 0.52) {
      applyHSyncWrap(w, h, p);
    }
    if (p > 0.2 && Math.random() < 0.2 + p * 0.48) {
      applyChromaAndQuantize(w, h, p);
    }
    if (p > 0.3 && Math.random() < 0.18 + p * 0.48) {
      applyStripRepeat(w, h, primary === "drag" || Math.random() < 0.5, p);
    }
    if (p > 0.35 && Math.random() < 0.18 + p * 0.44) {
      applyPixelSort(w, h, primary === "melt" || Math.random() < 0.5, 1 + Math.floor(p * 4));
    }
  }

  moshRaf = requestAnimationFrame(moshTick);
}

const VIRUS_ERRORS = [
  { title: "surprise.exe - Application Error", icon: "⛔", text: "The instruction at \"0x00412f0c\" referenced memory at \"0x00000000\". The memory could not be \"read\"." },
  { title: "EXPLORER.EXE", icon: "⚠️", text: "This program has performed an illegal operation and will be shut down." },
  { title: "KERNEL32.DLL", icon: "⛔", text: "Cannot locate C:\\WINDOWS\\SYSTEM\\USER.DAT. File may be in use or deleted." },
  { title: "GDI32.DLL", icon: "⚠️", text: "Not enough free memory to render desktop. Close one or more programs and try again." },
  { title: "MSVCRT.DLL", icon: "⛔", text: "Stack overflow in module LIGHT95.SYS at 0137:bff7a138." },
  { title: "WINOLDAP", icon: "⚠️", text: "Unable to terminate process surprise.exe. Access is denied." },
  { title: "SYSTEM", icon: "⛔", text: "Disk write error on drive C:. Retry, Abort, or Ignore?" },
  { title: "RUNDLL32.EXE", icon: "⚠️", text: "Error loading C:\\LIGHT95\\SYS32\\AUDIO.DRV. Unexpected EOF." },
  { title: "EXPLORER.EXE", icon: "⛔", text: "EXPLORER caused an invalid page fault in module USER.EXE at 0004:0000289a." },
  { title: "LIGHT95", icon: "⚠️", text: "Fatal graphics buffer corruption detected. Attempting recovery..." },
  { title: "MMSYSTEM.DLL", icon: "⛔", text: "Device handle invalid. Audio buffer underrun at 0x7ff210a4." },
  { title: "USER32.DLL", icon: "⚠️", text: "Window station lost contact with display driver." },
  { title: "DDRAW.DLL", icon: "⛔", text: "Primary surface lost. Unable to restore keyframe buffer." },
  { title: "MPEG32.DRV", icon: "⚠️", text: "Header mismatch at offset 0x001A4F02. Skipping I-frame." },
  { title: "WINMM.DLL", icon: "⛔", text: "Waveform device busy or disconnected unexpectedly." }
];

const BSOD_MODULES = [
  "VXD VMM(01) + 00010E36",
  "DDRAW.VXD + 00004A1C",
  "VXD IOS(03) + 000021F0",
  "MPEGDEC.DRV + 00008D44",
  "SHELL32.DLL + 00019C20"
];

const FINALE_LINES = [
  "fixed it. youre welcome. love u"
];

function randHex(len = 8) {
  let s = "";
  const hex = "0123456789ABCDEF";
  for (let i = 0; i < len; i++) s += hex[Math.floor(Math.random() * 16)];
  return s;
}

function makeCmdDump() {
  return [
    `C:\\LIGHT95>surprise.exe /force /pid=${1000 + Math.floor(Math.random() * 8999)}`,
    `hooking GDI32.DLL ... [0x${randHex(6)}]`,
    `DMA audio pointer locked (no IRQ)`,
    `P-frame offset: 0x${randHex(8)} (corrupt)`,
    `buffer stall: ${randHex(2)} ${randHex(2)} ${randHex(2)} ${randHex(2)} ${randHex(2)} ${randHex(2)}`
  ].join("\n");
}

function schedule(fn, ms) {
  const id = setTimeout(fn, ms);
  virusTimers.push(id);
}

function clearVirusTimers() {
  virusTimers.forEach(clearTimeout);
  virusIntervals.forEach(clearInterval);
  virusTimers = [];
  virusIntervals = [];
  if (moshRaf) {
    cancelAnimationFrame(moshRaf);
    moshRaf = null;
  }
}

function corruptLabel(str) {
  const chars = "0123456789ABCDEF#?%$!_▓▒░";
  return str.split("").map(c => (c === "." || c === " " ? c : (Math.random() < 0.5 ? chars[Math.floor(Math.random() * chars.length)] : c))).join("");
}

function resetSystem() {
  clearVirusTimers();
  stopAllVirusAudio();
  currentRunProgress = 0;
  moshState.active = false;
  moshState.frozen = false;
  moshState.intensity = 0;
  moshCtx.clearRect(0, 0, moshCanvas.width, moshCanvas.height);
  moshCanvas.classList.remove("active");
  document.body.classList.remove("corrupt-invert", "corrupt-desat", "corrupt-hue", "corrupt-frozen");
  bsodScreen.hidden = true;
  clockCorrupted = false;
  updateClock();
  desktopIcons.forEach((el, i) => {
    el.classList.remove("corrupt-dim");
    el.querySelector(".ico-label").textContent = originalLabels[i];
  });
}

function spawnVirusDialog(err, opts = {}) {
  const { isCmd = false, isFinale = false, canMultiply = false, silent = false, bakeIntoMosh = false, intensity = 0.3 } = opts;
  const box = document.createElement("div");
  box.className = "popup-dialog" + (isCmd ? " cmd-popup" : "") + (isFinale ? " finale" : "");
  box.style.zIndex = ++virusZ;

  if (isFinale) {
    box.style.top = "50%";
    box.style.left = "50%";
    box.style.transform = "translate(-50%, -50%)";
  } else if (window.innerWidth <= 700) {
    box.style.top = `${14 + Math.floor(Math.random() * 62)}%`;
    box.style.left = `${2 + Math.floor(Math.random() * 10)}%`;
  } else {
    const maxX = Math.max(20, window.innerWidth - 350);
    const maxY = Math.max(20, window.innerHeight - 200);
    box.style.left = `${10 + Math.random() * maxX}px`;
    box.style.top = `${10 + Math.random() * maxY}px`;
  }

  if (isCmd) {
    box.innerHTML = `
      <div class="title-bar">
        <span>C:\\LIGHT95\\cmd.exe</span>
        <button class="win-btn">×</button>
      </div>
      <div class="popup-body"><pre style="margin:0;white-space:pre-wrap;font-family:inherit;">${makeCmdDump()}</pre></div>
    `;
  } else if (isFinale) {
    box.innerHTML = `
      <div class="title-bar">
        <span>surprise.exe</span>
        <button class="win-btn">×</button>
      </div>
      <div class="popup-body">
        <div class="err-row">
          <span class="err-icon">✓</span>
          <span>${pick(FINALE_LINES)}</span>
        </div>
        <div class="err-actions">
          <button class="retro-btn">OK</button>
        </div>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div class="title-bar">
        <span>${err.title}</span>
        <button class="win-btn">×</button>
      </div>
      <div class="popup-body">
        <div class="err-row">
          <span class="err-icon">${err.icon}</span>
          <span>${err.text}</span>
        </div>
        <div class="err-actions">
          <button class="retro-btn">OK</button>
        </div>
      </div>
    `;
  }

  box.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      if (isFinale) {
        sfx.click();
        popupLayer.innerHTML = "";
        resetSystem();
        surpriseRunning = false;
        return;
      }
      if (moshState.active && Math.random() < 0.6) {
        stampPopupToMosh(box);
      }
      box.remove();
      if (canMultiply && surpriseRunning && replicaCount < 16) {
        const spawnN = 1 + Math.floor(Math.random() * 2);
        replicaCount += spawnN;
        for (let k = 0; k < spawnN; k++) {
          schedule(() => {
            if (!surpriseRunning) return;
            spawnVirusDialog(pick(VIRUS_ERRORS), { canMultiply: true, bakeIntoMosh: true, intensity: currentRunProgress });
            if (Math.random() < 0.55) sfx.screech(0.18 + Math.random() * 0.35, Math.min(1, currentRunProgress + 0.25));
          }, 50 + Math.random() * 380);
        }
      }
    });
  });

  if (!silent) {
    if (isFinale) sfx.recover();
    else if (isCmd) sfx.codecTear(0.26, intensity);
    else sfx.error(intensity);
  }

  popupLayer.appendChild(box);
  if (bakeIntoMosh && moshState.active) {
    stampPopupToMosh(box);
    if (Math.random() < 0.45) {
      schedule(() => box.remove(), 40 + Math.random() * 140);
    }
  }
}

function corruptRandomIcons(count = 1) {
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * desktopIcons.length);
    const el = desktopIcons[idx];
    el.classList.add("corrupt-dim");
    el.querySelector(".ico-label").textContent = corruptLabel(originalLabels[idx]);
  }
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function runSurprise() {
  if (surpriseRunning) return;
  surpriseRunning = true;
  replicaCount = 0;
  currentRunProgress = 0;
  startMenu.hidden = true;
  popupLayer.innerHTML = "";
  resizeMosh();

  const climaxMs = 62000 + Math.random() * 14000;
  const bsodDur = 4000 + Math.random() * 1800;
  const startPerf = performance.now();

  const pool = ["melt", "drag", "vortex", "bitrot"];
  const archetype = pick(pool);
  const secondary = pick(pool.filter(x => x !== archetype));

  moshState = {
    archetype,
    secondary,
    active: false,
    frozen: false,
    intensity: 0,
    vx: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 1.2),
    vy: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 1.2),
    focalX: 0.2 + Math.random() * 0.6,
    focalY: 0.2 + Math.random() * 0.6,
    lastTick: 0
  };

  setVirusMasterIntensity(0.05);
  infectAudio();
  captureDesktopToCanvas(moshCtx);
  moshRaf = requestAnimationFrame(moshTick);

  schedule(() => {
    if (!surpriseRunning) return;
    spawnVirusDialog(pick(VIRUS_ERRORS), { canMultiply: true, intensity: 0.08 });
  }, 300 + Math.random() * 700);

  schedule(() => {
    if (!surpriseRunning) return;
    captureDesktopToCanvas(moshCtx);
    moshCanvas.classList.add("active");
    moshState.active = true;
    sfx.codecTear(0.18, 0.2);
  }, 2600 + Math.random() * 2400);

  let cmdSpawned = false;
  let clockStarted = false;
  let nextEventAt = 4800 + Math.random() * 1800;
  let nextShiftAt = 11000 + Math.random() * 5000;

  const driverId = setInterval(() => {
    if (!surpriseRunning) return;
    const elapsed = performance.now() - startPerf;
    const p = Math.min(1, elapsed / climaxMs);
    currentRunProgress = p;
    moshState.intensity = p;

    setVirusMasterIntensity(p);

    if (elapsed >= nextShiftAt && p < 0.96) {
      moshState.vx = (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 1.5);
      moshState.vy = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 1.4);
      moshState.focalX = 0.15 + Math.random() * 0.7;
      moshState.focalY = 0.15 + Math.random() * 0.7;

      document.body.classList.remove("corrupt-desat", "corrupt-hue");
      if (p > 0.3 && Math.random() < 0.45) {
        document.body.classList.add("corrupt-desat");
      } else if (p > 0.45 && Math.random() < 0.45) {
        document.documentElement.style.setProperty("--mosh-hue", `${Math.floor(35 + Math.random() * 260)}deg`);
        document.body.classList.add("corrupt-hue");
      }
      nextShiftAt = elapsed + Math.max(2600, 9500 - p * 6800) + Math.random() * 2400;
    }

    if (!clockStarted && p > 0.22) {
      clockStarted = true;
      clockCorrupted = true;
      const clockEl = document.getElementById("clock");
      virusIntervals.push(setInterval(() => {
        if (!surpriseRunning) return;
        if (Math.random() < 0.35 + currentRunProgress * 0.55) {
          clockEl.textContent = pick(["--:--", "88:88", "00:??", "99:12", `${Math.floor(Math.random() * 99)}:${String(Math.floor(Math.random() * 99)).padStart(2, "0")}`]);
        }
      }, 140 + Math.random() * 340));
    }

    if (!cmdSpawned && p > 0.28 + Math.random() * 0.12) {
      cmdSpawned = true;
      spawnVirusDialog(null, { isCmd: true, bakeIntoMosh: true, intensity: p });
    }

    if (elapsed >= nextEventAt && p < 0.99) {
      const r = Math.random();
      if (r < 0.36 + p * 0.32) {
        const dur = 0.22 + Math.random() * (0.35 + p * 1.15);
        sfx.screech(dur, Math.min(1, p + 0.12));
      } else if (r < 0.68) {
        sfx.codecTear(0.14 + Math.random() * (0.18 + p * 0.34), Math.min(1, p + 0.1));
      }

      if (Math.random() < 0.34 + p * 0.36) {
        spawnVirusDialog(pick(VIRUS_ERRORS), {
          canMultiply: p < 0.72,
          bakeIntoMosh: true,
          silent: Math.random() < 0.45,
          intensity: p
        });
      }

      if (Math.random() < 0.18 + p * 0.32) {
        corruptRandomIcons(p > 0.65 ? 2 : 1);
      }

      if (p > 0.55 && Math.random() < 0.12 + p * 0.22) {
        document.body.classList.add("corrupt-invert");
        schedule(() => document.body.classList.remove("corrupt-invert"), 50 + Math.random() * 140);
      }

      if (p > 0.35 && p < 0.92 && Math.random() < 0.12) {
        moshState.frozen = true;
        document.body.classList.add("corrupt-frozen");
        schedule(() => {
          moshState.frozen = false;
          document.body.classList.remove("corrupt-frozen");
        }, 450 + Math.random() * 1100);
      }

      const baseGap = Math.max(190, 2400 * Math.pow(1 - p, 1.35));
      nextEventAt = elapsed + baseGap * (0.55 + Math.random() * 0.9);
    }

    if (elapsed >= climaxMs) {
      clearInterval(driverId);
      audio.pause(); // the crash takes the music down with it
      stopAllVirusAudio();
      moshState.active = false;
      moshState.frozen = true;
      moshCanvas.classList.remove("active");
      popupLayer.innerHTML = "";
      document.body.classList.remove("corrupt-invert", "corrupt-desat", "corrupt-hue", "corrupt-frozen");

      bsodLine1.textContent = `A fatal exception 0${pick(["E", "D", "6", "C"])} has occurred at 0028:${randHex(8)} in ${pick(BSOD_MODULES)}. The current application will be terminated.`;
      bsodFoot.textContent = pick(["Press any key to continue _", "Wait a moment to restore display _", "Attempting recovery... _"]);
      bsodScreen.hidden = false;
      sfx.bsod();

      schedule(() => {
        resetSystem();
        popupLayer.innerHTML = "";
        spawnVirusDialog(null, { isFinale: true });
      }, bsodDur);
    }
  }, 80);

  virusIntervals.push(driverId);
}

document.getElementById("icon-surprise").addEventListener("click", runSurprise);
document.getElementById("menu-surprise").addEventListener("click", runSurprise);

// =========================================
// Prominent pixel snow (OFF until snow.exe is clicked)
// =========================================
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");
let snowOn = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const flakes = Array.from({ length: 120 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  s: Math.random() < 0.35 ? 5 : (Math.random() < 0.65 ? 4 : 3),
  v: 0.7 + Math.random() * 1.4,
  drift: Math.random() * Math.PI * 2
}));

function drawSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (snowOn) {
    flakes.forEach(f => {
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.fillRect(Math.floor(f.x), Math.floor(f.y), f.s, f.s);
      ctx.fillStyle = "rgba(142, 155, 255, 0.35)";
      ctx.fillRect(Math.floor(f.x) + f.s, Math.floor(f.y) + 1, 1, f.s);

      f.y += f.v;
      f.x += Math.sin(f.y * 0.018 + f.drift) * 0.45;
      if (f.y > canvas.height + 6) {
        f.y = -8;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = canvas.width + 6;
    });
  }
  requestAnimationFrame(drawSnow);
}
drawSnow();

function toggleSnow() {
  snowOn = !snowOn;
  sfx.snow();
  startMenu.hidden = true;
}
document.getElementById("icon-snow").addEventListener("click", toggleSnow);
document.getElementById("menu-snow").addEventListener("click", toggleSnow);

// =========================================
// Login gate
// =========================================
const LOGIN_USER = "BgnrTimi";
const LOGIN_PASS = "ily12345";

const loginScreen = document.getElementById("login-screen");
const loginBox = loginScreen.querySelector(".login-box");
const loginForm = document.getElementById("login-form");
const loginUser = document.getElementById("login-user");
const loginPass = document.getElementById("login-pass");
const loginShowPass = document.getElementById("login-show-pass");
const loginError = document.getElementById("login-error");
const loginClear = document.getElementById("login-clear");
let desktopUnlocked = false;

function focusLogin() {
  if (loginScreen.hidden) return;
  setTimeout(() => {
    if (!loginUser.value) loginUser.focus();
    else loginPass.focus();
  }, 40);
}

function triggerLoginError() {
  playTone(220, 0.09, "square", 0.035);
  playTone(165, 0.14, "square", 0.035, 0.08);
  loginBox.classList.remove("shake");
  void loginBox.offsetWidth;
  loginBox.classList.add("shake");
}

function unlockDesktop() {
  desktopUnlocked = true;
  loginScreen.hidden = true;
  loginError.textContent = "";
  loginPass.value = "";
  loginPass.type = "password";
  loginShowPass.checked = false;
  sfx.recover();

  if (window.innerWidth > 700) {
    layoutDesktopIcons();
    if (!document.querySelector(".window.open")) {
      openWindow("win-readme", true);
      openWindow("win-player", true);
    }
  }
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const u = loginUser.value.trim();
  const p = loginPass.value;

  if (!u || !p) {
    loginError.textContent = "enter both user name and password.";
    triggerLoginError();
    return;
  }

  if (u === LOGIN_USER && p === LOGIN_PASS) {
    unlockDesktop();
  } else {
    loginError.textContent = "invalid user name or password.";
    loginPass.value = "";
    loginPass.focus();
    triggerLoginError();
  }
});

loginShowPass.addEventListener("change", () => {
  loginPass.type = loginShowPass.checked ? "text" : "password";
});

loginClear.addEventListener("click", () => {
  sfx.click();
  loginUser.value = "";
  loginPass.value = "";
  loginError.textContent = "";
  loginUser.focus();
});

// =========================================
// Window resizing (8 handles, mouse + touch)
// =========================================
const MIN_SIZES = {
  "win-player": [280, 270],
  "win-meter": [340, 340],
  "win-gallery": [260, 240],
  "win-viewer": [300, 320],
  "win-readme": [240, 180],
  "win-lyrics": [240, 180]
};

document.querySelectorAll(".window").forEach(win => {
  const [baseW, minH] = MIN_SIZES[win.id] || [240, 180];
  const minW = window.innerWidth <= 700 ? Math.min(baseW, 260) : baseW;
  // windows that start with a fixed height (notepads) use the sized layout right away
  if (win.style.height) win.classList.add("sized");

  ["n", "s", "e", "w", "ne", "nw", "se", "sw"].forEach(dir => {
    const handle = document.createElement("div");
    handle.className = `rz rz-${dir}`;
    handle.setAttribute("aria-hidden", "true");
    win.appendChild(handle);
    let start = null;

    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      focusWindow(win);
      startMenu.hidden = true;
      pinWindow(win);
      start = {
        id: e.pointerId, x: e.clientX, y: e.clientY,
        l: win.offsetLeft, t: win.offsetTop, w: win.offsetWidth, h: win.offsetHeight
      };
      win.style.width = start.w + "px";
      win.style.height = start.h + "px";
      win.classList.add("sized");
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    });

    handle.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const maxW = desktopEl.clientWidth;
      const maxH = desktopEl.clientHeight;
      const clamp = (v, lo, hi) => Math.max(Math.min(lo, hi), Math.min(v, hi));
      let { l, t, w, h } = start;

      if (dir.includes("e")) w = clamp(start.w + dx, minW, maxW - start.l);
      if (dir.includes("s")) h = clamp(start.h + dy, minH, maxH - start.t);
      if (dir.includes("w")) {
        w = clamp(start.w - dx, minW, start.l + start.w);
        l = start.l + start.w - w;
      }
      if (dir.includes("n")) {
        h = clamp(start.h - dy, minH, start.t + start.h);
        t = start.t + start.h - h;
      }
      Object.assign(win.style, { left: l + "px", top: t + "px", width: w + "px", height: h + "px" });
    });

    const end = (e) => { if (start && e.pointerId === start.id) start = null; };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  });
});

// keep open windows reachable when the browser shrinks
window.addEventListener("resize", () => {
  if (window.innerWidth <= 700) return;
  document.querySelectorAll(".window.open").forEach(win => {
    const maxL = Math.max(0, window.innerWidth - win.offsetWidth - 4);
    const maxT = Math.max(0, desktopEl.clientHeight - win.offsetHeight - 4);
    if (win.offsetLeft > maxL) win.style.left = maxL + "px";
    if (win.offsetTop > maxT) win.style.top = maxT + "px";
  });
});

// plain-text paste inside notepads
document.querySelectorAll("[contenteditable]").forEach(el => {
  el.addEventListener("paste", (e) => {
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  });
});

// =========================================
// Keep canvas resolution matched to on-screen size
// =========================================
function fitCanvas(cv) {
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (!w || !h || (cv.width === w && cv.height === h)) return;

  const old = document.createElement("canvas");
  old.width = cv.width;
  old.height = cv.height;
  old.getContext("2d").drawImage(cv, 0, 0);
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(old, 0, 0, w, h);

  if (cv === sgCanvas) sgColImg = sgCtx.createImageData(SG_COL_W, h);

  const playing = !audio.paused && !audio.ended;
  if (playing) return;
  if (cv === vizCanvas) clearVizCanvas(fileNeedsServer());
  if (cv === specCanvas) drawSpectrumGrid();
  if (cv === oscCanvas) drawOscGrid();
}

if ("ResizeObserver" in window) {
  const canvasObserver = new ResizeObserver(entries => entries.forEach(en => fitCanvas(en.target)));
  [vizCanvas, wfCanvas, specCanvas, oscCanvas, sgCanvas].forEach(cv => canvasObserver.observe(cv));
}

// visible picture area inside an object-fit: contain element (used by surprise.exe)
function containRect(el, nw, nh) {
  const r = el.getBoundingClientRect();
  if (!nw || !nh) return r;
  const k = Math.min(r.width / nw, r.height / nh);
  const width = nw * k;
  const height = nh * k;
  return { left: r.left + (r.width - width) / 2, top: r.top + (r.height - height) / 2, width, height };
}

// =========================================
// cat.exe: a little desktop cat (Neko-style, original sprites)
// chases the pointer, sits, washes, yawns, naps, likes pets
// =========================================
(() => {
  const PX = 3, W = 48, H = 60, TOP = 18;

  const HEAD = [
    "...k........k...",
    "..kpk......kpk..",
    "..kwwkkkkkkwwk..",
    "..kwwwwwwllllk..",
    "..kwwkwwwwkllk..",
    "..kwwkwpwwkwwk..",
    "...kwwwkkwwwk..."
  ];
  const BODY = [
    "....kkwwwwkk....",
    "...kwwwwwwwwk...",
    "...kwwwwwwwwk.kk",
    "..kwwkwwwwkwwkwk",
    "..kwwkwwwwkwwklk",
    "..kwwkwwwwkwwlk.",
    "...kkkkkkkkkkk.."
  ];
  const sit = HEAD.concat(BODY);
  const swap = (rows, changes) => rows.map((r, i) => changes[i] || r);
  const shut = swap(sit, { 4: "..kwwwwwwwwllk..", 5: "..kwkkwpwwkkwk.." });
  const yawn = swap(shut, { 6: "...kwwkppkwwk..." });
  const wash = swap(shut, { 6: "...kwwwkkwkkk...", 7: "....kkwwwkwwk...", 8: "...kwwwwwwkk...." });
  const walkTop = [
    "................",
    "................",
    "................",
    ".........k....k.",
    ".k.......kpkkpk.",
    "klk......kwwwwk.",
    "klk......kwkwkk.",
    ".kwkkkkkkkwwpwk.",
    "..kwwllwwwwkkk..",
    "..kwwllwwwwwk...",
    "..kwwwwwwwwwk..."
  ];
  const walkA = walkTop.concat([".kwkkkkkkkkwk...", ".kwk.......kwk..", "..k.........k..."]);
  const walkB = walkTop.concat(["..kwkkkkkkwk....", "...kwk...kwk....", "....k.....k....."]);
  const nap = [
    "................", "................", "................", "................",
    "................", "................",
    "...k....k.......",
    "..kpkkkkpk......",
    "..kwwwwwwkkkk...",
    ".kwwwwwwwkllwk..",
    ".kwkkwkkwkllwwk.",
    ".kwwwpwwwkwwwwk.",
    "..kkkkkkkkkkklk.",
    "...kllllllllkk.."
  ];

  // coats: fur(i, j, patched) picks the colour of each fur pixel
  const COATS = [
    { name: "mochi", fur: (i, j, patch) => patch ? "#c9b8ff" : "#fffaf2" },
    { name: "mandarin", fur: (i, j, patch) => patch || (i % 3 === 1 && (j < 4 || j > 8)) ? "#e8792e" : "#ffb45e" },
    { name: "soot", fur: (i, j, patch) => patch ? "#57506a" : "#3b3547", eye: "#ffe066" },
    { name: "pebble", fur: (i, j, patch) => patch || (i % 3 === 0 && j < 4) ? "#85808f" : "#bdb8c6" },
    { name: "patches", fur: (i, j, patch) => patch ? "#f29a45" : (i < 6 && j < 5) || (i > 8 && j > 9) ? "#5a4a45" : "#fffaf2" },
    { name: "biscuit", fur: (i, j, patch) => patch || (j >= 4 && j <= 6 && i >= 5 && i <= 10) || j > 11 ? "#8a6250" : "#f3dfc1", eye: "#2878d0" },
    { name: "bubblegum", fur: (i, j, patch) => patch ? "#ff9ecb" : "#ffd6e8" },
    { name: "tux", fur: (i, j, patch) => patch || (j > 5 && i > 4 && i < 11) ? "#fffaf2" : "#3b3547", eye: "#9be86b" }
  ];

  // inside-the-face outline pixels count as eyes, so dark coats can have bright ones
  const isEye = (rows, i, j) => rows === sit && (j === 4 || j === 5) && (i === 5 || i === 10);

  const cats = [];
  let raf = 0, last = 0, pointerAt = 0;

  const bounds = () => ({ x: window.innerWidth - W, y: window.innerHeight - 36 - H });
  const clamp = (v, max) => Math.max(0, Math.min(v, max));
  function go(cat, next, ms = 2500) {
    cat.state = next;
    cat.since = performance.now();
    cat.hold = ms;
  }

  function onPointer(e) {
    if (e.target.closest && e.target.closest(".cat-pet, #taskbar, #start-menu, .desktop-icon")) return;
    pointerAt = performance.now();
    cats.forEach(cat => {
      if (Math.hypot(e.clientX - cat.x - W / 2, e.clientY - cat.y - H / 2) < 90) return;
      const b = bounds();
      // each cat has its own spot around the pointer, so they don't stack
      const side = e.clientX > cat.x + W / 2 ? -1 : 1;
      cat.target = {
        x: clamp(e.clientX - W / 2 + side * cat.gap, b.x),
        y: clamp(e.clientY - H + 30 + cat.lift, b.y)
      };
      if (cat.state === "nap") go(cat, "alert", 700);
      else if (cat.state !== "alert" && cat.state !== "love") go(cat, "walk");
    });
  }
  window.addEventListener("pointermove", onPointer);
  window.addEventListener("pointerdown", onPointer);

  function pet(cat) {
    cat.target = null;
    go(cat, "love", 1600);
    playTone(660 * cat.pitch, 0.09, "triangle", 0.05);
    playTone(880 * cat.pitch, 0.14, "triangle", 0.05, 0.09);
  }

  // what to do once the current mood runs out
  function decide(cat, now) {
    if (cat.state === "alert") return go(cat, "walk");
    if (cat.state === "yawn") return go(cat, "nap", 12000 + Math.random() * 20000);
    const r = Math.random();
    if (now - pointerAt > 20000 && r < 0.35) return go(cat, "yawn", 1200);
    if (r < 0.55) return go(cat, "sit", 2000 + Math.random() * 3000);
    if (r < 0.75) return go(cat, "wash", 2200);
    const b = bounds();
    cat.target = { x: Math.random() * b.x, y: Math.random() * b.y };
    go(cat, "walk");
  }

  function paint(cat, rows, flip, mark, bob) {
    const g = cat.g;
    g.clearRect(0, 0, W, H);
    rows.forEach((row, j) => {
      for (let i = 0; i < 16; i++) {
        const sx = flip ? 15 - i : i;
        const ch = row[sx];
        if (ch === ".") continue;
        if (ch === "p") g.fillStyle = "#ff7ab8";
        else if (ch === "k") g.fillStyle = cat.coat.eye && isEye(rows, sx, j) ? cat.coat.eye : "#111111";
        else g.fillStyle = cat.coat.fur(sx, j, ch === "l");
        g.fillRect(i * PX, TOP + j * PX, PX, PX);
      }
    });
    if (!mark) return;
    g.font = 'bold 14px "Courier New", monospace';
    g.textAlign = "center";
    g.fillStyle = mark === "♥" ? "#ff4f9e" : "#111";
    g.fillText(mark, 36, 24 - bob);
  }

  function step(cat, now, dt) {
    const b = bounds();
    if (cat.state === "walk" && cat.target) {
      const dx = cat.target.x - cat.x, dy = cat.target.y - cat.y;
      const dist = Math.hypot(dx, dy);
      const move = cat.speed * dt;
      if (Math.abs(dx) > 2) cat.dir = dx > 0 ? 1 : -1;
      if (dist <= move) {
        cat.x = cat.target.x;
        cat.y = cat.target.y;
        cat.target = null;
        go(cat, "sit");
      } else {
        cat.x += (dx / dist) * move;
        cat.y += (dy / dist) * move;
      }
    } else if (now - cat.since > cat.hold) {
      decide(cat, now);
    }

    cat.x = clamp(cat.x, b.x);
    cat.y = clamp(cat.y, b.y);
    cat.el.style.transform = `translate(${Math.round(cat.x)}px, ${Math.round(cat.y)}px)`;

    const beat = Math.floor(now / 180) % 2;
    const slow = Math.floor(now / 700) % 2;
    if (cat.state === "walk") paint(cat, beat ? walkA : walkB, cat.dir < 0, "", 0);
    else if (cat.state === "wash") paint(cat, beat ? wash : shut, false, "", 0);
    else if (cat.state === "yawn") paint(cat, yawn, false, "", 0);
    else if (cat.state === "nap") paint(cat, nap, false, slow ? "z" : "Z", slow * 6);
    else if (cat.state === "love") paint(cat, shut, false, "♥", beat * 4);
    else paint(cat, sit, false, cat.state === "alert" ? "!" : "", 0);
  }

  function tick(now) {
    const dt = Math.max(0, Math.min(50, now - last));
    last = now;
    cats.forEach(cat => step(cat, now, dt));
    raf = cats.length ? requestAnimationFrame(tick) : 0;
  }

  function spawn() {
    startMenu.hidden = true;
    const coat = pick(COATS);

    const el = document.createElement("canvas");
    el.className = "cat-pet";
    el.width = W;
    el.height = H;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `pet ${coat.name}`);
    document.body.appendChild(el);

    const b = bounds();
    const cat = {
      el, coat, g: el.getContext("2d"),
      x: b.x * (0.25 + Math.random() * 0.7), y: b.y * (0.7 + Math.random() * 0.3),
      dir: 1, target: null,
      gap: 40 + Math.random() * 55, lift: Math.random() * 60 - 30,
      speed: 0.1 + Math.random() * 0.06, pitch: 0.85 + Math.random() * 0.4
    };
    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      pet(cat);
    });
    cats.push(cat);
    go(cat, "sit");
    step(cat, performance.now(), 0);
    pet(cat);
    renderTaskTabs();
    if (!raf) {
      last = pointerAt = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function dismiss(cat) {
    cats.splice(cats.indexOf(cat), 1);
    cat.el.remove();
    sfx.close();
    renderTaskTabs();
  }

  // taskbar: one tab per cat. click the name to pet it, × to send it home
  document.addEventListener("tabsrendered", () => {
    cats.forEach(cat => {
      const tab = document.createElement("button");
      tab.className = "task-tab cat-tab";
      tab.innerHTML = `<i class="cat-swatch"></i>${cat.coat.name}<span class="cat-x" title="send home">×</span>`;
      tab.querySelector(".cat-swatch").style.background = cat.coat.fur(1, 8, false);
      tab.addEventListener("click", (e) => {
        if (e.target.classList.contains("cat-x")) dismiss(cat);
        else pet(cat);
      });
      taskTabs.appendChild(tab);
    });
  });

  document.getElementById("icon-cat").addEventListener("click", spawn);
  document.getElementById("menu-cat").addEventListener("click", spawn);

  // mouse wheel scrolls the taskbar sideways once the tabs overflow
  taskTabs.addEventListener("wheel", (e) => {
    taskTabs.scrollLeft += e.deltaY + e.deltaX;
    e.preventDefault();
  }, { passive: false });
})();

// =========================================
// iOS tap fix: press window buttons on touchend instead of waiting
// for Safari to send a click (it sometimes never does)
// =========================================
(() => {
  let startX = 0, startY = 0, moved = false;
  document.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    moved = e.touches.length > 1;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    if (Math.hypot(t.clientX - startX, t.clientY - startY) > 10) moved = true;
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    const btn = e.target.closest && e.target.closest(".window button");
    if (!btn || moved || !e.cancelable) return;
    e.preventDefault(); // stops a second, native click
    btn.click();
  }, { passive: false });
})();
