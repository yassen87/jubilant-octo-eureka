// =========================================================
// Apple of Fortune — Mobile Game Script
// =========================================================

const PLAYER_BALANCE = 30; // 30 EGP
const MULTIPLIERS = [
  'x349.68',
  'x69.93',
  'x27.97',
  'x11.18',
  'x6.71',
  'x4.02',
  'x2.41',
  'x1.93',
  'x1.54',
  'x1.23',
];

// DOM Elements
const boardGrid = document.getElementById('boardGrid');
const statusBanner = document.getElementById('statusBanner');
const betInput = document.getElementById('betInput');
const clearBetBtn = document.getElementById('clearBetBtn');
const stoneButtons = document.querySelectorAll('.stone-btn');
const startBtn = document.getElementById('startBtn');
const autoBtn = document.getElementById('autoBtn');
const soundBtn = document.getElementById('soundBtn');
const infoBtn = document.getElementById('infoBtn');
const settingsBtn = document.getElementById('settingsBtn');
const balanceDisplay = document.getElementById('balanceDisplay');

// Modals
const hoursModal = document.getElementById('hoursModal');
const closeHoursBtn = document.getElementById('closeHoursBtn');
const closeHoursX = document.getElementById('closeHoursX');
const currentTimeText = document.getElementById('currentTimeText');

const infoModal = document.getElementById('infoModal');
const closeInfoBtn = document.getElementById('closeInfoBtn');
const closeInfoX = document.getElementById('closeInfoX');

let isMuted = true;
let audioCtx = null;

// ---- Subtle Web Audio Click / Chime ----
function playTone(freq = 520, duration = 0.06, type = 'sine') {
  if (isMuted) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {
    // Audio not supported or blocked
  }
}

// ---- Build 10x5 Wooden Grid + Multiplier Column ----
function buildBoard() {
  boardGrid.innerHTML = '';

  MULTIPLIERS.forEach((mult, rowIndex) => {
    const row = document.createElement('div');
    row.className = 'board-row';
    row.dataset.row = String(MULTIPLIERS.length - rowIndex);

    for (let col = 0; col < 5; col++) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'wood-tile';
      tile.setAttribute('aria-label', `Row ${MULTIPLIERS.length - rowIndex}, Column ${col + 1}`);
      tile.addEventListener('click', () => {
        playTone(360, 0.05, 'triangle');
        statusBanner.textContent = 'Press Start to play';
        setTimeout(() => {
          statusBanner.textContent = 'Please place your bet';
        }, 1600);
      });
      row.appendChild(tile);
    }

    const multCell = document.createElement('div');
    multCell.className = 'multiplier-tile';
    multCell.textContent = mult;
    row.appendChild(multCell);

    boardGrid.appendChild(row);
  });
}

// ---- Bet Controls ----
function syncActiveStone(value) {
  stoneButtons.forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.amount) === Number(value));
  });
}

function setBetAmount(amount) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric) || numeric < 1) {
    betInput.value = '';
    syncActiveStone(null);
    return;
  }
  const clamped = Math.min(PLAYER_BALANCE, Math.max(1, Math.floor(numeric)));
  betInput.value = String(clamped);
  syncActiveStone(clamped);
}

stoneButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    playTone(620, 0.05, 'sine');
    setBetAmount(btn.dataset.amount);
  });
});

betInput.addEventListener('input', () => {
  if (betInput.value === '') {
    syncActiveStone(null);
    return;
  }
  const val = Number(betInput.value);
  if (val > PLAYER_BALANCE) {
    betInput.value = String(PLAYER_BALANCE);
  }
  syncActiveStone(betInput.value);
});

betInput.addEventListener('blur', () => {
  if (!betInput.value || Number(betInput.value) < 1) {
    setBetAmount(1);
  }
});

clearBetBtn.addEventListener('click', () => {
  playTone(420, 0.04, 'triangle');
  betInput.value = '';
  syncActiveStone(null);
  betInput.focus();
});

// ---- Sound Toggle ----
soundBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  soundBtn.dataset.muted = String(isMuted);
  soundBtn.querySelector('.sound-off').classList.toggle('hidden', !isMuted);
  soundBtn.querySelector('.sound-on').classList.toggle('hidden', isMuted);
  if (!isMuted) {
    playTone(740, 0.08, 'sine');
  }
});

// ---- Working Hours Modal (Triggered on Start / Auto) ----
function formatCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function openHoursModal() {
  playTone(440, 0.09, 'triangle');
  currentTimeText.textContent = formatCurrentTime();
  hoursModal.classList.remove('hidden');
}

function closeHoursModal() {
  playTone(540, 0.05, 'sine');
  hoursModal.classList.add('hidden');
}

startBtn.addEventListener('click', openHoursModal);
autoBtn.addEventListener('click', openHoursModal);
closeHoursBtn.addEventListener('click', closeHoursModal);
closeHoursX.addEventListener('click', closeHoursModal);

hoursModal.addEventListener('click', (e) => {
  if (e.target === hoursModal) closeHoursModal();
});

// ---- Info Modal ----
function openInfoModal() {
  playTone(580, 0.06, 'sine');
  infoModal.classList.remove('hidden');
}

function closeInfoModal() {
  playTone(500, 0.05, 'sine');
  infoModal.classList.add('hidden');
}

infoBtn.addEventListener('click', openInfoModal);
settingsBtn.addEventListener('click', openInfoModal);
closeInfoBtn.addEventListener('click', closeInfoModal);
closeInfoX.addEventListener('click', closeInfoModal);

infoModal.addEventListener('click', (e) => {
  if (e.target === infoModal) closeInfoModal();
});

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hoursModal.classList.add('hidden');
    infoModal.classList.add('hidden');
  }
});

// ---- Initialize ----
balanceDisplay.textContent = `${PLAYER_BALANCE} EGP`;
buildBoard();
setBetAmount(1);
