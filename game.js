// ==========================================================
//  PERSONALIZE YOUR BIRTHDAY GAME RIGHT HERE!
// ==========================================================
const CONFIG = {
  girlfriendName: "Birthday Queen",          // e.g., "Ananya"
  yourName: "Your Favorite Person",        // e.g., "Aarav"
  targetScore: 1500,                       // Score needed to unlock the final birthday letter
  finalBirthdayMessage:
    "Happy Birthday! Just like hot momos and sweet ice cream, you make every single day brighter and happier. Wishing you endless smiles, adventures, and dreams coming true this year! ❤️",
  milestones: [
    {
      score: 400,
      emoji: "🥟✨",
      title: "Momo Lover Unlocked!",
      text: "Fun fact: You're officially sweeter than extra spicy momo chutney!"
    },
    {
      score: 900,
      emoji: "🍦💖",
      title: "Double Scoop Bonus!",
      text: "Almost at the birthday cake! Keep catching treats to open your gift!"
    }
  ]
};

// ==========================================================
//  GAME ENGINE (Mobile Touch + Keyboard Ready)
// ==========================================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const heartsDisplay = document.getElementById("heartsDisplay");
const progressFill = document.getElementById("progressFill");
const startScreen = document.getElementById("startScreen");
const milestoneModal = document.getElementById("milestoneModal");
const winScreen = document.getElementById("winScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

// Apply personalized text
document.getElementById("gameTitle").textContent = `Happy Birthday, ${CONFIG.girlfriendName}!`;
document.getElementById("winTitle").textContent = `Happy Birthday, ${CONFIG.girlfriendName}! 🎂`;
document.getElementById("loveLetter").textContent = CONFIG.finalBirthdayMessage;
document.getElementById("signatureText").textContent = `— Love, ${CONFIG.yourName} 💕`;

// Load custom character sprite
const heroImg = new Image();
heroImg.src = "assets/character.png";

let width = 360;
let height = 600;

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = rect.width;
  height = rect.height;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Game State
let state = "START"; // START, PLAYING, PAUSED, WIN, GAMEOVER
let score = 0;
let lives = 3;
let triggeredMilestones = new Set();
let items = [];
let particles = [];
let floatingTexts = [];
let balloons = [];
let spawnTimer = 0;
let lastTime = 0;

const player = {
  x: width / 2,
  y: height - 95,
  w: 96,
  h: 122,
  vx: 0,
  vy: 0,
  speed: 360,
  grounded: true,
  facing: 1
};

const keys = { left: false, right: false };

// Collectible definitions
const COLLECTIBLES = [
  { type: "momo", emoji: "🥟", points: 100, weight: 40, good: true },
  { type: "icecream", emoji: "🍦", points: 120, weight: 32, good: true },
  { type: "sundae", emoji: "🍨", points: 150, weight: 14, good: true },
  { type: "heart", emoji: "💖", points: 200, weight: 10, good: true },
  { type: "chili", emoji: "🌶️", points: 0, weight: 12, good: false }
];

function initBalloons() {
  const colors = ["#ff8fab", "#ffd166", "#a0c4ff", "#bdb2ff", "#caffbf"];
  balloons = Array.from({ length: 7 }, (_, i) => ({
    x: (width / 7) * i + 25,
    y: height * (0.25 + (i % 3) * 0.14),
    r: 18 + (i % 2) * 4,
    color: colors[i % colors.length],
    phase: i * 1.1
  }));
}
initBalloons();

function resetGame() {
  score = 0;
  lives = 3;
  triggeredMilestones.clear();
  items = [];
  particles = [];
  floatingTexts = [];
  spawnTimer = 0;
  player.x = width / 2;
  player.y = height - 88;
  player.vy = 0;
  player.grounded = true;
  updateHUD();
}

function updateHUD() {
  scoreDisplay.textContent = score;
  heartsDisplay.textContent = "❤️".repeat(Math.max(0, lives)) + "🤍".repeat(Math.max(0, 3 - lives));
  const pct = Math.min(100, (score / CONFIG.targetScore) * 100);
  progressFill.style.width = `${pct}%`;
}

function spawnItem() {
  const totalWeight = COLLECTIBLES.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = COLLECTIBLES[0];
  for (const c of COLLECTIBLES) {
    if (r < c.weight) {
      chosen = c;
      break;
    }
    r -= c.weight;
  }

  items.push({
    ...chosen,
    x: 34 + Math.random() * (width - 68),
    y: -30,
    vy: 175 + Math.random() * 110 + (score / CONFIG.targetScore) * 90,
    size: 34,
    wobble: Math.random() * Math.PI * 2
  });
}

function addBurst(x, y, color, text) {
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * (60 + Math.random() * 70),
      vy: Math.sin(angle) * (60 + Math.random() * 70),
      life: 0.55,
      color
    });
  }
  if (text) {
    floatingTexts.push({ x, y, text, life: 0.9 });
  }
}

function jump() {
  if (state === "PLAYING" && player.grounded) {
    player.vy = -440;
    player.grounded = false;
  }
}

function checkMilestones() {
  if (score >= CONFIG.targetScore) {
    state = "WIN";
    winScreen.classList.add("active");
    return;
  }

  for (let i = 0; i < CONFIG.milestones.length; i++) {
    const m = CONFIG.milestones[i];
    if (score >= m.score && !triggeredMilestones.has(i)) {
      triggeredMilestones.add(i);
      state = "PAUSED";
      document.getElementById("milestoneEmoji").textContent = m.emoji;
      document.getElementById("milestoneTitle").textContent = m.title;
      document.getElementById("milestoneText").textContent = m.text;
      milestoneModal.classList.add("active");
      break;
    }
  }
}

function update(dt) {
  if (state !== "PLAYING") return;

  // Horizontal movement
  let moveDir = 0;
  if (keys.left) moveDir -= 1;
  if (keys.right) moveDir += 1;

  if (moveDir !== 0) {
    player.x += moveDir * player.speed * dt;
    player.facing = moveDir;
  }

  // Gravity & jump
  const groundY = height - 86;
  player.y += player.vy * dt;
  if (player.y < groundY) {
    player.vy += 1150 * dt;
    player.grounded = false;
  } else {
    player.y = groundY;
    player.vy = 0;
    player.grounded = true;
  }

  // Clamp inside stage
  const halfW = player.w * 0.42;
  player.x = Math.max(halfW, Math.min(width - halfW, player.x));

  // Spawn items
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnItem();
    spawnTimer = Math.max(0.45, 0.95 - (score / CONFIG.targetScore) * 0.35);
  }

  // Update falling items
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.y += it.vy * dt;
    it.wobble += dt * 4;

    // Collision box around character & basket
    const dx = Math.abs(it.x - player.x);
    const dy = Math.abs(it.y - (player.y - 10));

    if (dx < 46 && dy < 52) {
      if (it.good) {
        score += it.points;
        addBurst(it.x, it.y, "#ff8fab", `+${it.points}`);
        updateHUD();
        items.splice(i, 1);
        checkMilestones();
        continue;
      } else {
        lives -= 1;
        addBurst(it.x, it.y, "#ef476f", "Spicy! 🌶️");
        updateHUD();
        items.splice(i, 1);
        if (lives <= 0) {
          state = "GAMEOVER";
          gameOverScreen.classList.add("active");
        }
        continue;
      }
    }

    if (it.y > height + 30) {
      items.splice(i, 1);
    }
  }

  // Update particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 45 * dt;
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }
}

function drawBackground(time) {
  // Bunting flags at top
  const flagColors = ["#ffadad", "#ffd6a5", "#fdffb6", "#caffbf", "#9bf6ff", "#bdb2ff"];
  const flagCount = 9;
  const flagW = width / flagCount;
  for (let i = 0; i < flagCount; i++) {
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(i * flagW, 0);
    ctx.lineTo((i + 1) * flagW, 0);
    ctx.lineTo((i + 0.5) * flagW, 22);
    ctx.closePath();
    ctx.fill();
  }

  // Floating decorative balloons
  balloons.forEach((b) => {
    const by = b.y + Math.sin(time * 0.002 + b.phase) * 8;
    ctx.strokeStyle = "rgba(141,110,99,0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(b.x, by + b.r);
    ctx.lineTo(b.x, by + b.r + 28);
    ctx.stroke();

    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.ellipse(b.x, by, b.r * 0.85, b.r, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cute grass strip at bottom
  ctx.fillStyle = "#b7dfa0";
  ctx.fillRect(0, height - 34, width, 34);
  ctx.fillStyle = "#95c97a";
  ctx.fillRect(0, height - 34, width, 6);
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  drawBackground(performance.now());

  // Shadow under player
  ctx.fillStyle = "rgba(74, 53, 49, 0.16)";
  ctx.beginPath();
  ctx.ellipse(player.x, height - 26, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw custom character sprite
  if (heroImg.complete && heroImg.naturalWidth > 0) {
    ctx.save();
    ctx.translate(player.x, player.y);
    if (player.facing < 0) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(heroImg, -player.w / 2, -player.h / 2, player.w, player.h);
    ctx.restore();
  }

  // Draw falling treats
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  items.forEach((it) => {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.sin(it.wobble) * 0.12);
    ctx.font = `${it.size}px serif`;
    ctx.fillText(it.emoji, 0, 0);
    ctx.restore();
  });

  // Draw particles
  particles.forEach((p) => {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // Draw floating score popups
  floatingTexts.forEach((ft) => {
    ctx.font = "bold 18px Fredoka, sans-serif";
    ctx.fillStyle = "#e05772";
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.globalAlpha = 1;
  });
}

function loop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0.016);
  lastTime = timestamp;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ==========================================================
//  TOUCH, DRAG & BUTTON CONTROLS
// ==========================================================
let isDragging = false;

canvas.addEventListener("pointerdown", (e) => {
  if (state !== "PLAYING") return;
  isDragging = true;
  const rect = canvas.getBoundingClientRect();
  const touchX = e.clientX - rect.left;
  player.facing = touchX < player.x ? -1 : 1;
  player.x = touchX;
});

canvas.addEventListener("pointermove", (e) => {
  if (!isDragging || state !== "PLAYING") return;
  const rect = canvas.getBoundingClientRect();
  const touchX = e.clientX - rect.left;
  if (Math.abs(touchX - player.x) > 2) {
    player.facing = touchX < player.x ? -1 : 1;
  }
  player.x = touchX;
});

window.addEventListener("pointerup", () => {
  isDragging = false;
});

// On-screen buttons
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const jumpBtn = document.getElementById("jumpBtn");

leftBtn.addEventListener("pointerdown", () => (keys.left = true));
leftBtn.addEventListener("pointerup", () => (keys.left = false));
leftBtn.addEventListener("pointerleave", () => (keys.left = false));

rightBtn.addEventListener("pointerdown", () => (keys.right = true));
rightBtn.addEventListener("pointerup", () => (keys.right = false));
rightBtn.addEventListener("pointerleave", () => (keys.right = false));

jumpBtn.addEventListener("pointerdown", jump);

// Keyboard support (if opened on laptop)
window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a") keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d") keys.right = true;
  if (e.key === " " || e.key === "ArrowUp" || e.key === "w") jump();
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a") keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d") keys.right = false;
});

// UI Buttons
document.getElementById("startBtn").addEventListener("click", () => {
  startScreen.classList.remove("active");
  resetGame();
  state = "PLAYING";
});

document.getElementById("continueBtn").addEventListener("click", () => {
  milestoneModal.classList.remove("active");
  state = "PLAYING";
});

document.getElementById("replayBtn").addEventListener("click", () => {
  winScreen.classList.remove("active");
  resetGame();
  state = "PLAYING";
});

document.getElementById("retryBtn").addEventListener("click", () => {
  gameOverScreen.classList.remove("active");
  resetGame();
  state = "PLAYING";
});
