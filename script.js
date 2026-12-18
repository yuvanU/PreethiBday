/* =========================================================
   CUSTOMIZE SETTINGS FOR PREETHI'S BIRTHDAY WEBSITE
   ========================================================= */
const CONFIG = {
  // Dec 20, 2026 at 00:00:00 IST (+05:30)
  BIRTHDAY_TARGET_ISO: '2026-12-20T00:00:00+05:30',

  // Secret password Preethi needs to enter to unlock the site
  SECRET_PASSWORD: 'rasagulla',

  // PIN for Yuvan Raj to preview the site before Dec 20
  CREATOR_PREVIEW_PIN: 'yuvan',

  // Image paths checked in order when Preethi wins Tic Tac Toe
  WINNER_IMAGE_CANDIDATES: [
    'images/winner-surprise.jpg',
    'images/winner-surprise.png',
    'images/winner-surprise.jpeg',
    'images/winner-surprise.webp',
  ],
};

/* =========================================================
   DOM ELEMENTS
   ========================================================= */
const timerGate = document.getElementById('timer-gate');
const passwordGate = document.getElementById('password-gate');
const mainSite = document.getElementById('main-site');

const cdDays = document.getElementById('cd-days');
const cdHours = document.getElementById('cd-hours');
const cdMinutes = document.getElementById('cd-minutes');
const cdSeconds = document.getElementById('cd-seconds');

const previewModal = document.getElementById('preview-modal');
const openPreviewModalBtn = document.getElementById('open-preview-modal-btn');
const closePreviewModalBtn = document.getElementById('close-preview-modal-btn');
const previewForm = document.getElementById('preview-form');
const previewPinInput = document.getElementById('preview-pin-input');
const previewError = document.getElementById('preview-error');

const passwordForm = document.getElementById('password-form');
const secretPasswordInput = document.getElementById('secret-password-input');
const togglePwVisibilityBtn = document.getElementById('toggle-pw-visibility');
const passwordError = document.getElementById('password-error');
const toggleHintBtn = document.getElementById('toggle-hint-btn');
const hintText = document.getElementById('hint-text');

const bgMusic = document.getElementById('bg-music');
const musicToggleBtn = document.getElementById('music-toggle-btn');
const timerPlaySongBtn = document.getElementById('timer-play-song-btn');
const heroMusicBtn = document.getElementById('hero-music-btn');
const vinylDisc = document.getElementById('vinyl-disc');
const equalizer = document.getElementById('equalizer');
const musicStatusText = document.getElementById('music-status-text');
const volumeSlider = document.getElementById('volume-slider');
const pickAudioBtn = document.getElementById('pick-audio-btn');
const audioFileInput = document.getElementById('audio-file-input');

const traitCards = document.querySelectorAll('.trait-card');
const tttCells = document.querySelectorAll('.ttt-cell');
const tttStatus = document.getElementById('ttt-status');
const tttResetBtn = document.getElementById('ttt-reset-btn');
const tttPrizeBox = document.getElementById('ttt-prize-box');
const tttPrizeImage = document.getElementById('ttt-prize-image');
const tttImageFallback = document.getElementById('ttt-image-fallback');
const tttPickImageBtn = document.getElementById('ttt-pick-image-btn');
const tttImageInput = document.getElementById('ttt-image-input');
const wishBtn = document.getElementById('wish-btn');
const candleFlame = document.getElementById('candle-flame');
const wishResponse = document.getElementById('wish-response');

/* =========================================================
   STATE
   ========================================================= */
let previewUnlocked = new URLSearchParams(window.location.search).get('preview') === '1';
let isSiteUnlocked = false;
let hasAudioError = false;
let countdownTimerId = null;

/* =========================================================
   BACKGROUND MUSIC ("MUNBE VAA") CONTROLLER
   ========================================================= */
bgMusic.volume = Number(volumeSlider.value);

function updateMusicUI(isPlaying) {
  vinylDisc.classList.toggle('spinning', isPlaying);
  equalizer.classList.toggle('playing', isPlaying);

  if (hasAudioError) {
    musicStatusText.textContent = 'Add audio/munbe-vaa.mp3 or load file';
    pickAudioBtn.classList.remove('hidden');
  } else if (isPlaying) {
    musicStatusText.textContent = 'Playing across the site ♪';
    pickAudioBtn.classList.add('hidden');
  } else {
    musicStatusText.textContent = 'Paused • Tap disc to play ♪';
  }

  if (heroMusicBtn) {
    heroMusicBtn.textContent = isPlaying ? '♪ Munbe Vaa Playing' : '♪ Play Munbe Vaa';
  }
}

async function tryPlayMusic() {
  try {
    await bgMusic.play();
    hasAudioError = false;
    updateMusicUI(true);
  } catch (err) {
    if (err && err.name === 'NotSupportedError') {
      hasAudioError = true;
    }
    updateMusicUI(false);
  }
}

function toggleMusic() {
  if (bgMusic.paused) {
    tryPlayMusic();
  } else {
    bgMusic.pause();
    updateMusicUI(false);
  }
}

bgMusic.addEventListener('error', () => {
  hasAudioError = true;
  updateMusicUI(false);
});

bgMusic.addEventListener('playing', () => {
  hasAudioError = false;
  updateMusicUI(true);
});

bgMusic.addEventListener('pause', () => {
  updateMusicUI(false);
});

musicToggleBtn.addEventListener('click', toggleMusic);
timerPlaySongBtn.addEventListener('click', () => {
  if (hasAudioError) {
    audioFileInput.click();
  } else {
    tryPlayMusic();
  }
});

if (heroMusicBtn) {
  heroMusicBtn.addEventListener('click', toggleMusic);
}

volumeSlider.addEventListener('input', (e) => {
  bgMusic.volume = Number(e.target.value);
});

pickAudioBtn.addEventListener('click', () => {
  audioFileInput.click();
});

audioFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const objectUrl = URL.createObjectURL(file);
  bgMusic.src = objectUrl;
  hasAudioError = false;
  tryPlayMusic();
});

// Start Munbe Vaa gently on the first user interaction anywhere (without colliding with toggle buttons)
function handleFirstGesture(e) {
  document.removeEventListener('click', handleFirstGesture);
  if (e.target.closest('#music-player') || e.target.closest('#hero-music-btn')) {
    return;
  }
  if (bgMusic.paused && !hasAudioError) {
    tryPlayMusic();
  }
}
document.addEventListener('click', handleFirstGesture);

// Attempt autoplay on load in case browser allows it
tryPlayMusic();

/* =========================================================
   SCREEN TRANSITIONS & COUNTDOWN TIMER (DEC 20)
   ========================================================= */
function showGate(gateEl) {
  [timerGate, passwordGate].forEach((el) => el.classList.remove('active'));
  if (gateEl) {
    gateEl.classList.add('active');
  }
}

function padZero(num) {
  return String(num).padStart(2, '0');
}

function updateCountdown() {
  const targetTime = new Date(CONFIG.BIRTHDAY_TARGET_ISO).getTime();
  const now = Date.now();
  const diff = targetTime - now;

  if (diff <= 0 || previewUnlocked) {
    if (countdownTimerId) {
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
    if (!isSiteUnlocked) {
      showGate(passwordGate);
    }
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  cdDays.textContent = padZero(days);
  cdHours.textContent = padZero(hours);
  cdMinutes.textContent = padZero(minutes);
  cdSeconds.textContent = padZero(seconds);
}

updateCountdown();
if (!previewUnlocked && Date.now() < new Date(CONFIG.BIRTHDAY_TARGET_ISO).getTime()) {
  countdownTimerId = setInterval(updateCountdown, 1000);
}

/* =========================================================
   CREATOR PREVIEW MODAL (FOR YUVAN BEFORE DEC 20)
   ========================================================= */
openPreviewModalBtn.addEventListener('click', () => {
  previewModal.classList.remove('hidden');
  previewPinInput.value = '';
  previewError.textContent = '';
  previewPinInput.focus();
});

closePreviewModalBtn.addEventListener('click', () => {
  previewModal.classList.add('hidden');
});

previewForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const entered = previewPinInput.value.trim().toLowerCase();
  if (entered === CONFIG.CREATOR_PREVIEW_PIN.toLowerCase()) {
    previewUnlocked = true;
    previewModal.classList.add('hidden');
    updateCountdown();
    tryPlayMusic();
  } else {
    previewError.textContent = 'Wrong creator PIN.';
    previewPinInput.classList.remove('shake');
    void previewPinInput.offsetWidth;
    previewPinInput.classList.add('shake');
  }
});

/* =========================================================
   SECRET PASSWORD GATE
   ========================================================= */
togglePwVisibilityBtn.addEventListener('click', () => {
  const isPassword = secretPasswordInput.type === 'password';
  secretPasswordInput.type = isPassword ? 'text' : 'password';
});

toggleHintBtn.addEventListener('click', () => {
  hintText.classList.toggle('hidden');
});

passwordForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const normalizedInput = secretPasswordInput.value.trim().toLowerCase().replace(/\s+/g, '');
  const normalizedTarget = CONFIG.SECRET_PASSWORD.trim().toLowerCase().replace(/\s+/g, '');

  if (normalizedInput === normalizedTarget) {
    unlockWebsite();
  } else {
    passwordError.textContent = 'Aiyo thappu di! Yosichu podu... hint paaru 😉';
    const card = passwordGate.querySelector('.gate-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }
});

function unlockWebsite() {
  isSiteUnlocked = true;
  passwordError.textContent = '';
  showGate(null);
  mainSite.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  tryPlayMusic();
  spawnCelebrationBurst(window.innerWidth / 2, window.innerHeight / 2, 55);
}

/* =========================================================
   INTERACTIVE SENSORY CARDS & FINALE
   ========================================================= */
traitCards.forEach((card) => {
  card.addEventListener('click', () => {
    card.classList.toggle('revealed');
  });
});

wishBtn.addEventListener('click', () => {
  candleFlame.classList.add('blown-out');
  wishResponse.classList.remove('hidden');
  wishBtn.textContent = 'Happy Birthday, Preethi ❤️';
  wishBtn.disabled = true;

  const rect = wishBtn.getBoundingClientRect();
  spawnCelebrationBurst(rect.left + rect.width / 2, rect.top, 70);
});

/* =========================================================
   TIC TAC TOE (LETS PREETHI WIN + REVEALS SURPRISE IMAGE)
   ========================================================= */
const TTT_WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const TTT_PLAYER = '❤️';
const TTT_AI = '⭕';
let tttBoard = Array(9).fill('');
let tttGameOver = false;
let tttAiThinking = false;
let tttCustomImageUrl = '';

function checkTttWinner(boardState) {
  for (const line of TTT_WIN_LINES) {
    const [a, b, c] = line;
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return { winner: boardState[a], line };
    }
  }
  return null;
}

function chooseEasyWinMoveForYuvan(boardState) {
  const emptyIndices = [];
  for (let i = 0; i < 9; i += 1) {
    if (!boardState[i]) emptyIndices.push(i);
  }
  if (emptyIndices.length === 0) return -1;

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const idx of emptyIndices) {
    const simulated = [...boardState];
    simulated[idx] = TTT_AI;

    let score = 0;
    const aiWin = checkTttWinner(simulated);
    if (aiWin && aiWin.winner === TTT_AI) {
      // Never win for Yuvan if any other move exists
      score -= 10000;
    }

    for (const [a, b, c] of TTT_WIN_LINES) {
      const marks = [simulated[a], simulated[b], simulated[c]];
      const playerCount = marks.filter((m) => m === TTT_PLAYER).length;
      const aiCount = marks.filter((m) => m === TTT_AI).length;

      if (aiCount === 0) {
        // Keep Preethi's winning lines wide open, especially 2-in-a-row threats
        if (playerCount === 2) score += 500;
        else if (playerCount === 1) score += 25;
        else score += 5;
      } else if (playerCount === 0 && aiCount === 2) {
        // Avoid creating 2-in-a-row threats for Yuvan
        score -= 40;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function loadWinnerSurpriseImage() {
  if (tttCustomImageUrl) {
    tttPrizeImage.src = tttCustomImageUrl;
    tttPrizeImage.classList.remove('hidden');
    tttImageFallback.classList.add('hidden');
    return;
  }

  const candidates = CONFIG.WINNER_IMAGE_CANDIDATES || [];
  let attempt = 0;

  function tryNextCandidate() {
    if (attempt >= candidates.length) {
      tttPrizeImage.classList.add('hidden');
      tttImageFallback.classList.remove('hidden');
      return;
    }
    const candidate = candidates[attempt];
    attempt += 1;

    const probe = new Image();
    probe.onload = () => {
      tttPrizeImage.src = candidate;
      tttPrizeImage.classList.remove('hidden');
      tttImageFallback.classList.add('hidden');
    };
    probe.onerror = tryNextCandidate;
    probe.src = candidate;
  }

  tryNextCandidate();
}

function revealWinnerPrize(winningLine) {
  tttGameOver = true;
  winningLine.forEach((idx) => {
    tttCells[idx].classList.add('winning');
  });
  tttCells.forEach((cell) => {
    cell.disabled = true;
  });

  tttStatus.textContent = 'You won, Darling! ❤️ En heart-um unnodadhu thaan!';
  loadWinnerSurpriseImage();
  tttPrizeBox.classList.remove('hidden');

  const boardRect = document.getElementById('ttt-board').getBoundingClientRect();
  spawnCelebrationBurst(boardRect.left + boardRect.width / 2, boardRect.top + boardRect.height / 2, 65);
}

function handleTttCellClick(index) {
  if (tttGameOver || tttAiThinking || tttBoard[index]) return;

  tttBoard[index] = TTT_PLAYER;
  tttCells[index].textContent = TTT_PLAYER;
  tttCells[index].disabled = true;

  const result = checkTttWinner(tttBoard);
  if (result && result.winner === TTT_PLAYER) {
    revealWinnerPrize(result.line);
    return;
  }

  if (tttBoard.every(Boolean)) {
    tttGameOver = true;
    tttStatus.textContent = 'Aiyo draw aaiduchu! Play Again & win Darling 😉';
    return;
  }

  tttAiThinking = true;
  tttStatus.textContent = 'Yuvan is thinking... 🤔';

  setTimeout(() => {
    const aiIdx = chooseEasyWinMoveForYuvan(tttBoard);
    if (aiIdx !== -1) {
      tttBoard[aiIdx] = TTT_AI;
      tttCells[aiIdx].textContent = TTT_AI;
      tttCells[aiIdx].disabled = true;
    }

    tttAiThinking = false;
    const afterAi = checkTttWinner(tttBoard);
    if (afterAi && afterAi.winner === TTT_AI) {
      tttGameOver = true;
      tttStatus.textContent = 'Whoa, epdiyo naan jeichitten! Innoru round aadalaam 😉';
      return;
    }

    if (tttBoard.every(Boolean)) {
      tttGameOver = true;
      tttStatus.textContent = 'Aiyo draw aaiduchu! Play Again & win Darling 😉';
      return;
    }

    tttStatus.textContent = 'Your turn! Tap any box ❤️';
  }, 360);
}

function resetTttGame() {
  tttBoard = Array(9).fill('');
  tttGameOver = false;
  tttAiThinking = false;
  tttStatus.textContent = 'Your turn! Tap any box ❤️';
  tttCells.forEach((cell) => {
    cell.textContent = '';
    cell.disabled = false;
    cell.classList.remove('winning');
  });
}

tttCells.forEach((cell) => {
  cell.addEventListener('click', () => {
    const idx = Number(cell.dataset.index);
    handleTttCellClick(idx);
  });
});

if (tttResetBtn) {
  tttResetBtn.addEventListener('click', resetTttGame);
}

if (tttPickImageBtn && tttImageInput) {
  tttPickImageBtn.addEventListener('click', () => tttImageInput.click());
  tttImageInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    tttCustomImageUrl = URL.createObjectURL(file);
    loadWinnerSurpriseImage();
  });
}

/* =========================================================
   AMBIENT CANVAS (FLOATING PETALS & CELEBRATION SPARKS)
   ========================================================= */
const canvas = document.getElementById('ambient-canvas');
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
const ambientParticles = [];
const burstParticles = [];

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createAmbientParticle() {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 1.2 + Math.random() * 2.8,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.25 - Math.random() * 0.55,
    alpha: 0.2 + Math.random() * 0.55,
    color: Math.random() > 0.45 ? '244, 194, 161' : '232, 140, 165',
  };
}

for (let i = 0; i < 48; i += 1) {
  ambientParticles.push(createAmbientParticle());
}

function spawnCelebrationBurst(originX, originY, count = 45) {
  const colors = ['#f4c2a1', '#e88ca5', '#ffccd5', '#ffd166', '#ffffff'];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.8 + Math.random() * 5.2;
    burstParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 2 + Math.random() * 4,
      life: 1,
      decay: 0.012 + Math.random() * 0.015,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, width, height);

  // Ambient floating particles
  for (const p of ambientParticles) {
    p.x += p.vx;
    p.y += p.vy;

    if (p.y < -10) {
      p.y = height + 10;
      p.x = Math.random() * width;
    }
    if (p.x < -10) p.x = width + 10;
    if (p.x > width + 10) p.x = -10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
    ctx.fill();
  }

  // Burst sparks
  for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
    const b = burstParticles[i];
    b.x += b.vx;
    b.y += b.vy;
    b.vy += 0.08;
    b.life -= b.decay;

    if (b.life <= 0) {
      burstParticles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = b.life;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  requestAnimationFrame(animateCanvas);
}

animateCanvas();
