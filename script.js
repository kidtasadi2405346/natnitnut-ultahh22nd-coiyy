/* =========================================================
   habede-NANATT — script.js
   Semua logika interaksi: typewriter, alur slide, verifikasi
   password, loading, fireworks canvas, dan musik instrumental
   "Happy Birthday" yang di-synth langsung lewat Web Audio API
   (tanpa file audio eksternal).
   ========================================================= */

/* ---------- 0. dekorasi background: hati & bintang mengambang ---------- */
(function spawnBgDecor() {
  const layer = document.getElementById("bgDecor");
  const symbols = ["💗", "✨", "⭐", "hbd nanatt", "💫", "🌸"];
  const total = 18;

  for (let i = 0; i < total; i++) {
    const el = document.createElement("span");
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + "vw";
    el.style.fontSize = 14 + Math.random() * 16 + "px";
    el.style.animationDuration = 9 + Math.random() * 10 + "s";
    el.style.animationDelay = Math.random() * 12 + "s";
    layer.appendChild(el);
  }
})();

/* ---------- 1. state & navigasi antar slide ---------- */
const slides = Array.from(document.querySelectorAll(".slide[data-slide]"));
const progressDotsWrap = document.getElementById("progressDots");
const totalNumberedSlides = 8; // slide "loading" tidak dihitung di progress dots

function goToSlide(slideKey) {
  slides.forEach((s) =>
    s.classList.toggle("active", s.dataset.slide === String(slideKey)),
  );

  // update progress dots (hanya untuk slide bernomor 1-8)
  const num = Number(slideKey);
  if (!Number.isNaN(num)) {
    progressDotsWrap.querySelectorAll("span").forEach((dot) => {
      dot.classList.toggle("done", Number(dot.dataset.dot) <= num);
    });
  }

  // trigger efek khusus tiap slide
  if (slideKey === 3) {
    setSlide3NextButtonEnabled(false);
    startFireworks();
    playHappyBirthdayMelody();
  } else {
    stopFireworks();
    if (slideKey !== "loading") {
      setSlide3NextButtonEnabled(true);
    }
  }
}

/* ---------- 2. efek ketik (typewriter) ---------- */
const activeTypewriters = new Map();

function typeText(el, text, speed = 50) {
  if (!el) return Promise.resolve();
  if (activeTypewriters.has(el)) {
    clearTimeout(activeTypewriters.get(el));
    activeTypewriters.delete(el);
  }
  return new Promise((resolve) => {
    el.textContent = "";
    let i = 0;
    function step() {
      if (i < text.length) {
        el.textContent += text.charAt(i);
        i++;
        const timerId = setTimeout(step, speed);
        activeTypewriters.set(el, timerId);
      } else {
        activeTypewriters.delete(el);
        resolve();
      }
    }
    step();
  });
}

/* ---------- 3. SLIDE 1 — pesan pembuka rahasia ---------- */
const type1El = document.getElementById("type1");
const btnPenasaran = document.getElementById("btnPenasaran");
const btnNgak = document.getElementById("btnNgak");
const ngakReaction = document.getElementById("ngakReaction");

typeText(
  type1El,
  "dinng doong... , ada pesan rahasia nih spesial buat nata hari ini 👀 mau tau isinya gak niiee?",
);

btnPenasaran.addEventListener("click", () => goToSlide(2));

btnNgak.addEventListener("click", () => {
  ngakReaction.classList.remove("hidden");
  btnNgak.classList.add("hidden"); // sisakan tombol "penasaran..." aja
});

/* ---------- 4. SLIDE 2 — verifikasi password (OTP 6 digit) ---------- */
const CORRECT_CODE = "220226";
const otpBoxes = Array.from(document.querySelectorAll(".otp-box"));
const otpRow = document.getElementById("otpRow");
const pwError = document.getElementById("pwError");
const btnUnlock = document.getElementById("btnUnlock");

otpBoxes.forEach((box, idx) => {
  box.addEventListener("input", () => {
    box.value = box.value.replace(/[^0-9]/g, "").slice(0, 1);
    if (box.value && idx < otpBoxes.length - 1) {
      otpBoxes[idx + 1].focus();
    }
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !box.value && idx > 0) {
      otpBoxes[idx - 1].focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      otpBoxes[idx - 1].focus();
    } else if (e.key === "ArrowRight" && idx < otpBoxes.length - 1) {
      otpBoxes[idx + 1].focus();
    }
    if (e.key === "Enter") btnUnlock.click();
  });
});

// Fitur Paste 6 digit sekaligus
otpRow.addEventListener("paste", (e) => {
  e.preventDefault();
  const pastedData =
    (e.clipboardData || window.clipboardData).getData("text") || "";
  const digits = pastedData.replace(/\D/g, "").slice(0, 6);
  digits.split("").forEach((char, i) => {
    if (otpBoxes[i]) otpBoxes[i].value = char;
  });
  if (digits.length > 0) {
    const focusIdx = Math.min(digits.length, otpBoxes.length - 1);
    otpBoxes[focusIdx].focus();
  }
});

btnUnlock.addEventListener("click", () => {
  const entered = otpBoxes.map((b) => b.value).join("");

  if (entered.length < 6) {
    triggerWrongPassword("kodenya belum lengkap nih, isi semua kotaknya ya ");
    return;
  }

  if (entered === CORRECT_CODE) {
    pwError.classList.add("hidden");
    unlockAudioContext(); // dibuat SAAT klik (user gesture) biar autoplay musik tidak diblokir browser
    goToSlide("loading");
    setTimeout(() => goToSlide(3), 2200); // durasi loading pakai gif5
  } else {
    triggerWrongPassword("yah salah tuh bubb, coba lagi dong ");
  }
});

function triggerWrongPassword(message) {
  pwError.textContent = message;
  pwError.classList.remove("hidden");
  otpRow.classList.remove("shake");
  void otpRow.offsetWidth; // reset animasi
  otpRow.classList.add("shake");
  otpBoxes.forEach((b) => (b.value = ""));
  otpBoxes[0].focus();
}

/* ---------- 5. SLIDE 3 -> 4 -> 5 -> 6 -> 7 -> 8 navigasi tombol ---------- */
const btnToSlide4 = document.getElementById("btnToSlide4");
let melodyEndTimer = null;

function setSlide3NextButtonEnabled(enabled) {
  btnToSlide4.disabled = !enabled;
}

// Slide 3 -> Slide 4 (Feed Sosmed)
document
  .getElementById("btnToSlide4")
  .addEventListener("click", () => goToSlide(4));

// Slide 4 (Feed Sosmed) -> Slide 5 (Wish)
document
  .getElementById("btnToSlide5")
  .addEventListener("click", () => goToSlide(5));

// Interaksi Slide 4 (Feed Sosmed)
const feedLikeBtn = document.getElementById("feedLikeBtn");
const feedLikeCount = document.getElementById("feedLikeCount");
const feedShareBtn = document.getElementById("feedShareBtn");
const feedCommentBtn = document.getElementById("feedCommentBtn");
const feedCommentCount = document.getElementById("feedCommentCount");
const feedRepostBtn = document.getElementById("feedRepostBtn");
const feedRepostCount = document.getElementById("feedRepostCount");
const feedComments = document.getElementById("feedComments");
const commentInputArea = document.getElementById("commentInputArea");
const commentInput = document.getElementById("commentInput");
const commentCharCount = document.getElementById("commentCharCount");
const commentSendBtn = document.getElementById("commentSendBtn");
const feedToast = document.getElementById("feedToast");
let isLiked = false;
let isReposted = false;
let baseCommentCount = 222;
let commentOpen = false;

if (feedLikeBtn && feedLikeCount) {
  feedLikeBtn.addEventListener("click", () => {
    isLiked = !isLiked;
    if (isLiked) {
      feedLikeCount.textContent = "22,223";
      feedLikeBtn.classList.add("liked");
      spawnHeartBurst();
    } else {
      feedLikeCount.textContent = "22,222";
      feedLikeBtn.classList.remove("liked");
    }
  });
}

let replyTo = null; // username yang sedang dibalas (jika ada)

if (feedCommentBtn) {
  feedCommentBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    commentOpen = !commentOpen;
    // Tampilkan daftar komentar + area input saat tombol komentar diklik (ala TikTok/IG)
    feedComments.classList.toggle("hidden", !commentOpen);
    commentInputArea.classList.toggle("hidden", !commentOpen);
    if (commentOpen) {
      commentInputArea.scrollIntoView({ behavior: "smooth", block: "nearest" });
      commentInput.focus();
    }
  });
}

// Hitung karakter komentar
if (commentInput && commentCharCount) {
  commentInput.addEventListener("input", () => {
    commentCharCount.textContent = `${commentInput.value.length} / 200`;
  });
}

// Menghapus mode balasan (saat input dikosongkan / diklik tombol)
function clearReplyMode() {
  replyTo = null;
  commentInput.placeholder = "Tulis komentar manismu di sini... 💬";
}
if (commentInput) {
  commentInput.addEventListener("focus", () => {});
  commentInput.addEventListener("input", () => {
    if (commentInput.value.trim() === "") clearReplyMode();
  });
}

// Kirim komentar / balasan
if (commentSendBtn && commentInput && feedComments) {
  commentSendBtn.addEventListener("click", () => {
    const text = commentInput.value.trim();
    if (!text) {
      showToast("tulis dulu komentarmu ya 💬");
      return;
    }
    const div = document.createElement("div");
    div.className = "comment-item";
    const replyPrefix = replyTo
      ? `<span class="reply-tag">balasan untuk ${escapeHtml(replyTo)}</span> `
      : "";
    div.innerHTML = `${replyPrefix}<p><strong>@nanaa</strong> ${escapeHtml(text)}</p><button class="btn-reply" type="button" data-reply-to="@nanaa">balas</button>`;
    feedComments.appendChild(div);
    commentInput.value = "";
    commentCharCount.textContent = "0 / 200";
    clearReplyMode();
    baseCommentCount += 1;
    feedCommentCount.textContent = baseCommentCount.toLocaleString("id-ID");
    showToast(
      replyTo
        ? "💬 Balasanmu terkirim!"
        : "✨ Komentarmu berhasil terkirim! 💖",
    );
    feedComments.scrollTop = feedComments.scrollHeight;
  });
}

// Fitur balas komentar (delegasi klik pada tombol .btn-reply)
if (feedComments) {
  feedComments.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-reply");
    if (!btn) return;
    const target = btn.getAttribute("data-reply-to") || "@nanaa";
    replyTo = target;
    commentInput.placeholder = `Balas ${target}...`;
    commentInputArea.classList.remove("hidden");
    commentInput.focus();
  });
}

// Repost
if (feedRepostBtn && feedRepostCount) {
  feedRepostBtn.addEventListener("click", () => {
    isReposted = !isReposted;
    const current =
      parseInt(feedRepostCount.textContent.replace(/[^0-9]/g, ""), 10) || 1024;
    if (isReposted) {
      feedRepostCount.textContent = (current + 1).toLocaleString("id-ID");
      feedRepostBtn.classList.add("reposted");
      showToast("🔄 repost berhasil");
    } else {
      feedRepostCount.textContent = (current - 1).toLocaleString("id-ID");
      feedRepostBtn.classList.remove("reposted");
      showToast("Batal repost 🚫");
    }
  });
}

if (feedShareBtn) {
  feedShareBtn.addEventListener("click", () => {
    alert("✨ Link pesona cece jember berhasil disalin! 💖");
  });
}

// Helper: tampilkan toast kecil
function showToast(message) {
  if (!feedToast) return;
  feedToast.textContent = message;
  feedToast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    feedToast.classList.add("hidden");
  }, 2200);
}

// Helper: amankan teks dari user sebelum dimasukkan ke innerHTML
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function spawnHeartBurst() {
  const count = 12;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.textContent = ["💖", "✨", "🌸", "👑"][Math.floor(Math.random() * 4)];
    heart.className = "heart-pop";
    heart.style.left = 35 + Math.random() * 30 + "%";
    heart.style.top = 35 + Math.random() * 30 + "%";
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1000);
  }
}

// Slide 7 (Surat Hal 2) -> 8 (Reply WA)
document
  .getElementById("btnToReply")
  .addEventListener("click", () => goToSlide(8));
document
  .getElementById("btnBackToSlide6")
  .addEventListener("click", () => goToSlide(6));
document
  .getElementById("btnBackFromReply")
  .addEventListener("click", () => goToSlide(7));

// Counter Karakter untuk Balasan WA
const replyMessageInput = document.getElementById("replyMessage");
const charCountEl = document.getElementById("charCount");
if (replyMessageInput && charCountEl) {
  replyMessageInput.addEventListener("input", () => {
    charCountEl.textContent = `${replyMessageInput.value.length} / 500`;
  });
}

document.getElementById("btnSendReply").addEventListener("click", () => {
  const message = replyMessageInput ? replyMessageInput.value.trim() : "";
  if (!message) {
    alert("Tulis pesan balasanmu dulu ya 😊");
    return;
  }

  const phone = "6281515189297";
  const text = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phone}?text=${text}`;
  window.open(whatsappUrl, "_blank");
});

/* ---------- SLIDE 5 — Interaksi Tiup Lilin & Cake ---------- */
const cakeContainer = document.getElementById("cakeContainer");
const blowHint = document.getElementById("blowHint");
const wishSuccessMsg = document.getElementById("wishSuccessMsg");
let candlesBlown = false;

function blowOutCandles() {
  if (candlesBlown) return;
  candlesBlown = true;

  const candles = document.querySelectorAll(".candle");
  candles.forEach((candle) => {
    candle.classList.add("blown-out");
  });

  if (blowHint) blowHint.classList.add("hidden");
  if (wishSuccessMsg) wishSuccessMsg.classList.remove("hidden");

  // Trigger efek ledakan confetti
  spawnConfettiBurst();
}

if (cakeContainer) cakeContainer.addEventListener("click", blowOutCandles);
if (blowHint) blowHint.addEventListener("click", blowOutCandles);

function spawnConfettiBurst() {
  const count = 55;
  const colors = [
    "#ff4d6d",
    "#ffb3c1",
    "#ffe5ec",
    "#fff3e0",
    "#ffd166",
    "#06d6a0",
    "#118ab2",
  ];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 2 + Math.random() * 4;
    particles.push({
      x: canvas.width / 2,
      y: canvas.height * 0.45,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      life: 75 + Math.random() * 30,
      age: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  if (!fireworksActive) {
    fireworksActive = true;
    animateFireworks();
  }
}

// Slide 5 -> 6: tunjukkan overlay loading 10 detik, putar audio pada detik ke-5,
// lalu pindah ke slide 6 dan jalankan typewriter.
const btnToSlide6 = document.getElementById("btnToSlide6");
btnToSlide6.addEventListener("click", () => {
  showSlide5Loader(10, 5, "assets/22taylor.mp3").then(() => {
    goToSlide(6);
    typeText(
      document.getElementById("type5"),
      "hehoooo nanatttt,\n\nToday is your birthday, right kannn...?? anjaayyy seumurann manehh kitaa.." +
        " tapii wee lo gamau ngasii tauu tanggal e amnjirrr ihhh😔😒 " +
        "\n\n selamattt ulang tahunn yaaa orang baikk....  Di hari seng special pake bgttt ikii, " +
        'i hope this new chapter brings you so much joy, peace, and endless smiles... selaluuu dikelilingi orang" baikk,' +
        " diberii kesehatannn, rezekinya lancarr, dipermudah dalam segala urusan," +
        "seng paling penting ikii sii, dipermudahh dalamm mengerjakann tugas akhirr " +
        ' dann bisa membanggakann orang" terdekatmu (terutama keluargamu)☺️✨🌸💖💖💖 \n\naminnnnn.... ' +
        "\n\n trusss iki,, hope your special day is as incredible as you are.. apalahhh anjayyyy😭😭😭 ",
      45,
    );
  });
});
document.getElementById("btnToSlide7").addEventListener("click", () => {
  goToSlide(7);
  typeText(
    document.getElementById("type6"),
    "jujurrr aku berterima kasihh bgtt ke awmuu natt.. mauu jadii jadi salah satu orang seng deket aku," +
      ' jugaa wess mauu dengerinn dan merespon keasbunanku seng kadang" gajelass (lek ilfeel bilang yahhh😭😭) ' +
      ' truss sering ngasii sarannn" seng bermanfaat bgtt buatkuu☺️' +
      " \n\n dan makasii jugaa wess percaya ke akuu, aku berharapp sii we juga bisa percaya ke aku" +
      " dan bisa saling support satu sama lainnnn anjayyyy✨💖💖💖 " +
      '\n\n truss awmuu nekk pingiin ceritaa" atau curhat" gausa sungkan wess, chat, vn, call, vcall buebasss pokok ga sibukk wkwk' +
      "\n\n semogaa kita ga asinng yeahh😭" +
      "\n\n btw wess puanjang anjirr, dan sorryy bjirr nek allayy wkwk" +
      "\n\nsekalii lagii happyy 22nd birthdayy yeahh nat ✨💖",

    45,
  );
});

/* typewriter untuk slide 5 dipicu saat slide 4 -> 5 */
let currentLoaderAudio = null;

// showSlide5Loader: creates a full-screen overlay, counts down, plays `src` at `playAt` seconds
function showSlide5Loader(totalSeconds = 10, playAt = 5, src) {
  return new Promise((resolve) => {
    if (currentLoaderAudio) {
      try {
        currentLoaderAudio.pause();
        currentLoaderAudio.currentTime = 0;
      } catch (err) {}
      currentLoaderAudio = null;
    }

    let overlay = document.getElementById("slide5LoadingOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "slide5LoadingOverlay";
      overlay.className = "slide5-loading-overlay";
      overlay.innerHTML = `
        <div class="loader-content">
          <div class="loader-spinner" aria-hidden="true"></div>
          <div class="music-wave">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="loader-text">Menyiapkan musik...</div>
          <div class="loader-music-title"></div>
          <div class="loader-countdown">${totalSeconds}</div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    overlay.classList.add("visible");
    const titleEl = overlay.querySelector(".loader-music-title");
    const countdownEl = overlay.querySelector(".loader-countdown");
    let remaining = totalSeconds;
    countdownEl.textContent = String(remaining);

    // prepare audio element
    if (src) {
      currentLoaderAudio = new Audio(src);
      currentLoaderAudio.preload = "auto";
      currentLoaderAudio.load();
    }

    // start interval
    const interval = setInterval(() => {
      remaining -= 1;
      countdownEl.textContent = String(Math.max(0, remaining));

      // play when we've elapsed `playAt` seconds (i.e. when remaining === totalSeconds - playAt)
      if (currentLoaderAudio && remaining === totalSeconds - playAt) {
        // ensure we attempt to play and catch any promise rejection
        const playPromise = currentLoaderAudio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.catch((err) =>
            console.warn("Audio play blocked or failed:", err),
          );
        }
        if (titleEl) {
          titleEl.textContent = "";
          typeText(titleEl, '"22" By: Taylor Swift', 145);
        }
      }

      if (remaining <= 0) {
        clearInterval(interval);
        overlay.classList.remove("visible");
        setTimeout(() => overlay.remove(), 350);
        resolve();
      }
    }, 1000);
  });
}

/* ---------- 6. fireworks canvas (slide 3) ---------- */
const canvas = document.getElementById("fxCanvas");
const ctx = canvas.getContext("2d");
let fireworksActive = false;
let particles = [];
let fireworkTimer = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const fwColors = ["#ff4d6d", "#ffb3c1", "#ffe5ec", "#fff3e0", "#ffffff"];

function spawnFirework() {
  const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
  const y = Math.random() * canvas.height * 0.45 + canvas.height * 0.08;
  const color = fwColors[Math.floor(Math.random() * fwColors.length)];
  const count = 34;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 1.6 + Math.random() * 2.4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 60 + Math.random() * 20,
      age: 0,
      color,
    });
  }
}

function animateFireworks() {
  if (!fireworksActive) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.035; // gravitasi ringan
    p.age++;

    const alpha = Math.max(0, 1 - p.age / p.life);
    ctx.beginPath();
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  particles = particles.filter((p) => p.age < p.life);
  requestAnimationFrame(animateFireworks);
}

function startFireworks() {
  if (fireworksActive) return;
  fireworksActive = true;
  spawnFirework();
  fireworkTimer = setInterval(spawnFirework, 650);
  animateFireworks();
}

function stopFireworks() {
  fireworksActive = false;
  clearInterval(fireworkTimer);
  particles = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* ---------- 7. musik instrumental "Happy Birthday" via Web Audio API ---------- */
let audioCtx = null;
let melodyPlayed = false; // hanya mainkan sekali per kunjungan slide 3

const NOTE_FREQ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

// melodi tradisional "Happy Birthday to You" (public domain), [nada, durasi-detik]
const MELODY = [
  ["G4", 0.35],
  ["G4", 0.25],
  ["A4", 0.6],
  ["G4", 0.6],
  ["C5", 0.6],
  ["B4", 1.1],
  ["G4", 0.35],
  ["G4", 0.25],
  ["A4", 0.6],
  ["G4", 0.6],
  ["D5", 0.6],
  ["C5", 1.1],
  ["G4", 0.35],
  ["G4", 0.25],
  ["G5", 0.6],
  ["E5", 0.6],
  ["C5", 0.6],
  ["B4", 0.6],
  ["A4", 1.1],
  ["F5", 0.35],
  ["F5", 0.25],
  ["E5", 0.6],
  ["C5", 0.6],
  ["D5", 0.6],
  ["C5", 1.3],
];

function playNote(freq, startTime, duration) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle"; // timbre lembut ala instrumental music box
  osc.frequency.value = freq;

  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.22, startTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain).connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function unlockAudioContext() {
  try {
    audioCtx =
      audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (err) {
    console.warn("AudioContext tidak tersedia:", err.message);
  }
}

function playHappyBirthdayMelody() {
  if (melodyPlayed) return;
  melodyPlayed = true;

  try {
    audioCtx =
      audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();

    let t = audioCtx.currentTime + 0.15;
    MELODY.forEach(([note, dur]) => {
      playNote(NOTE_FREQ[note], t, dur);
      t += dur;
    });

    const totalDuration =
      MELODY.reduce((sum, [, dur]) => sum + dur, 0) * 1000 + 150;
    clearTimeout(melodyEndTimer);
    melodyEndTimer = setTimeout(() => {
      setSlide3NextButtonEnabled(true);
    }, totalDuration);
  } catch (err) {
    console.warn("Audio tidak dapat diputar otomatis:", err.message);
    setSlide3NextButtonEnabled(true);
  }
}

/* ---------- init ---------- */
goToSlide(1);
