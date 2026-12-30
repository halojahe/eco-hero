(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Data & Configuration
  // ---------------------------------------------------------------------------

  const STARTING_ECO_POINTS = 2;
  const DEFAULT_MIN_POINTS_TO_WIN = 20;
  const DEFAULT_QUIZ_DURATION_SECONDS = 15;
  const VALID_QUIZ_DURATIONS = [10, 15, 25];
  const VALID_WIN_TARGETS = [10, 15, 20];
  const SETTINGS_STORAGE_KEY = "eco_hero_settings_v1";
  const SPIN_DURATION_MS = 3200;

  // 26 exact tile centers (in % of map.png width & height) calibrated to Assets/map.png
  function interpolateSegment(start, end, steps, skipFirst) {
    const out = [];
    const begin = skipFirst ? 1 : 0;
    for (let i = begin; i <= steps; i++) {
      const t = i / steps;
      out.push({
        x: +(start.x + (end.x - start.x) * t).toFixed(2),
        y: +(start.y + (end.y - start.y) * t).toFixed(2),
      });
    }
    return out;
  }

  const BOARD_TILES = [
    ...interpolateSegment({ x: 18.2, y: 27.2 }, { x: 27.8, y: 35.1 }, 3, false), // 0..3
    ...interpolateSegment({ x: 27.8, y: 35.1 }, { x: 11.4, y: 48.6 }, 4, true),  // 4..7 (7 = Menanam Pohon)
    ...interpolateSegment({ x: 11.4, y: 48.6 }, { x: 29.8, y: 64.0 }, 4, true),  // 8..11 (11 = Limbah Plastik)
    ...interpolateSegment({ x: 29.8, y: 64.0 }, { x: 54.8, y: 44.0 }, 6, true),  // 12..17 (17 = Tenaga Surya)
    ...interpolateSegment({ x: 54.8, y: 44.0 }, { x: 73.6, y: 59.3 }, 4, true),  // 18..21 (21 = Limbah Plastik)
    ...interpolateSegment({ x: 73.6, y: 59.3 }, { x: 92.0, y: 44.4 }, 4, true),  // 22..25 (25 = Finish)
  ];

  const FINISH_TILE_INDEX = BOARD_TILES.length - 1; // 25

  // Special yellow tiles matching the printed text on map.png & road.png
  const SPECIAL_TILES = {
    7: {
      label: "Menanam Pohon",
      effectText: "+1 Eco-Point",
      type: "points",
      value: 1,
    },
    11: {
      label: "Limbah Plastik",
      effectText: "-1 Eco-Point",
      type: "points",
      value: -1,
    },
    17: {
      label: "Tenaga Surya",
      effectText: "Giliran Ekstra!",
      type: "extraTurn",
      value: 0,
    },
    21: {
      label: "Limbah Plastik",
      effectText: "-1 Eco-Point",
      type: "points",
      value: -1,
    },
  };

  // 4 Players: Hijau, Biru, Oranye, Merah (circular colored tokens with pawn icons)
  const PLAYER_TEMPLATES = [
    {
      id: "hijau",
      name: "Hijau",
      color: "#22a06b",
      bg: "linear-gradient(135deg, #4ade80, #16a34a)",
      icon: "Assets/pion_hijau.png",
    },
    {
      id: "biru",
      name: "Biru",
      color: "#2563eb",
      bg: "linear-gradient(135deg, #60a5fa, #2563eb)",
      icon: "Assets/pion_biru.png",
    },
    {
      id: "oranye",
      name: "Oranye",
      color: "#ea580c",
      bg: "linear-gradient(135deg, #fb923c, #ea580c)",
      icon: "Assets/pion_orange.png",
    },
    {
      id: "merah",
      name: "Merah",
      color: "#dc2626",
      bg: "linear-gradient(135deg, #f87171, #dc2626)",
      icon: "Assets/pion_merah.png",
    },
  ];

  // 2x2 offsets so multiple pawns on the same tile stay easy to see
  const STACK_OFFSETS = [
    { dx: -1.45, dy: -1.45 },
    { dx: 1.45, dy: -1.45 },
    { dx: -1.45, dy: 1.45 },
    { dx: 1.45, dy: 1.45 },
  ];

  // Track used question IDs per color/difficulty pool so cards don't repeat immediately
  function pickQuestionByTheme(theme) {
    if (typeof QUESTION_DECKS === "undefined") return null;

    const pool = [];
    theme.decks.forEach((deckNum) => {
      const cards = QUESTION_DECKS[deckNum];
      if (Array.isArray(cards)) {
        cards.forEach((card) => {
          pool.push({
            ...card,
            deckNumber: deckNum,
            level: theme.level,
            points: theme.points,
          });
        });
      }
    });

    if (pool.length === 0) return null;

    if (!state.usedQuestionsByDeck[theme.key]) {
      state.usedQuestionsByDeck[theme.key] = [];
    }
    const used = state.usedQuestionsByDeck[theme.key];
    let available = pool.filter((q) => !used.includes(q.id));

    // Once every card in this color tier has been drawn, reset history for this tier
    if (available.length === 0) {
      state.usedQuestionsByDeck[theme.key] = [];
      available = pool;
    }

    const picked = available[Math.floor(Math.random() * available.length)];
    state.usedQuestionsByDeck[theme.key].push(picked.id);
    return picked;
  }

  // ---------------------------------------------------------------------------
  // 2. Game State
  // ---------------------------------------------------------------------------

  const state = {
    players: [],
    currentPlayerIndex: 0,
    phase: "ready", // "ready" | "spinning" | "quiz" | "moving" | "gameover"
    needleAngle: 0,
    lastSpin: null,
    lastBonusPoints: 0,
    usedQuestionsByDeck: {},
    currentQuestion: null,
    timerId: null,
    timerDeadline: 0,
    lastResult: null, // { isCorrect, isTimeout, gainPoints, steps }
    soundEnabled: true,
    quizDuration: DEFAULT_QUIZ_DURATION_SECONDS,
    winTarget: DEFAULT_MIN_POINTS_TO_WIN,
    toastTimeout: null,
  };

  // ---------------------------------------------------------------------------
  // 3. DOM References
  // ---------------------------------------------------------------------------

  const els = {
    tilesLayer: document.getElementById("tilesLayer"),
    pawnsLayer: document.getElementById("pawnsLayer"),
    boardToast: document.getElementById("boardToast"),
    headerTurnDot: document.getElementById("headerTurnDot"),
    headerTurnLabel: document.getElementById("headerTurnLabel"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundIcon: document.getElementById("soundIcon"),
    menuBtn: document.getElementById("menuBtn"),
    mainMenuOverlay: document.getElementById("mainMenuOverlay"),
    menuStartBtn: document.getElementById("menuStartBtn"),
    menuSettingsBtn: document.getElementById("menuSettingsBtn"),
    menuExitBtn: document.getElementById("menuExitBtn"),
    settingsModal: document.getElementById("settingsModal"),
    settingsSoundToggle: document.getElementById("settingsSoundToggle"),
    settingsSoundLabel: document.getElementById("settingsSoundLabel"),
    timerSettingGroup: document.getElementById("timerSettingGroup"),
    targetSettingGroup: document.getElementById("targetSettingGroup"),
    rulesTimerText: document.getElementById("rulesTimerText"),
    rulesWinTargetText: document.getElementById("rulesWinTargetText"),
    settingsRulesBtn: document.getElementById("settingsRulesBtn"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    exitModal: document.getElementById("exitModal"),
    exitIcon: document.getElementById("exitIcon"),
    exitTitle: document.getElementById("exitTitle"),
    exitDesc: document.getElementById("exitDesc"),
    exitActions: document.getElementById("exitActions"),
    exitDoneActions: document.getElementById("exitDoneActions"),
    cancelExitBtn: document.getElementById("cancelExitBtn"),
    confirmExitBtn: document.getElementById("confirmExitBtn"),
    backToMenuAfterExitBtn: document.getElementById("backToMenuAfterExitBtn"),
    confirmMenuModal: document.getElementById("confirmMenuModal"),
    cancelReturnMenuBtn: document.getElementById("cancelReturnMenuBtn"),
    confirmReturnMenuBtn: document.getElementById("confirmReturnMenuBtn"),
    lobbyBackBtn: document.getElementById("lobbyBackBtn"),
    rulesBtn: document.getElementById("rulesBtn"),
    rulesModal: document.getElementById("rulesModal"),
    closeRulesBtn: document.getElementById("closeRulesBtn"),
    resetGameBtn: document.getElementById("resetGameBtn"),
    spinnerWheel: document.getElementById("spinnerWheel"),
    spinnerNeedle: document.getElementById("spinnerNeedle"),
    spinnerClickArea: document.getElementById("spinnerClickArea"),
    spinBtn: document.getElementById("spinBtn"),
    spinResultBadge: document.getElementById("spinResultBadge"),
    playerList: document.getElementById("playerList"),
    activityLog: document.getElementById("activityLog"),
    quizModal: document.getElementById("quizModal"),
    quizCard: document.querySelector(".quiz-card"),
    quizPlayerTag: document.getElementById("quizPlayerTag"),
    quizRewardTag: document.getElementById("quizRewardTag"),
    quizTimerPill: document.getElementById("quizTimerPill"),
    quizTimerText: document.getElementById("quizTimerText"),
    quizTimerBar: document.getElementById("quizTimerBar"),
    quizNumberLabel: document.getElementById("quizNumberLabel"),
    quizLevelBadge: document.getElementById("quizLevelBadge"),
    quizTopicBadge: document.getElementById("quizTopicBadge"),
    quizTitle: document.getElementById("quizTitle"),
    quizOptions: document.getElementById("quizOptions"),
    quizFeedback: document.getElementById("quizFeedback"),
    feedbackTitle: document.getElementById("feedbackTitle"),
    didYouKnowBox: document.getElementById("didYouKnowBox"),
    didYouKnowText: document.getElementById("didYouKnowText"),
    feedbackDesc: document.getElementById("feedbackDesc"),
    quizContinueBtn: document.getElementById("quizContinueBtn"),
    lobbyModal: document.getElementById("lobbyModal"),
    lobbyForm: document.getElementById("lobbyForm"),
    nameInputHijau: document.getElementById("nameInputHijau"),
    nameInputBiru: document.getElementById("nameInputBiru"),
    nameInputOranye: document.getElementById("nameInputOranye"),
    nameInputMerah: document.getElementById("nameInputMerah"),
    turnOrderModal: document.getElementById("turnOrderModal"),
    turnOrderIcon: document.getElementById("turnOrderIcon"),
    turnOrderTitle: document.getElementById("turnOrderTitle"),
    turnOrderSummary: document.getElementById("turnOrderSummary"),
    turnOrderList: document.getElementById("turnOrderList"),
    confirmOrderBtn: document.getElementById("confirmOrderBtn"),
    specialTileModal: document.getElementById("specialTileModal"),
    specialTileCard: document.getElementById("specialTileCard"),
    specialTileIcon: document.getElementById("specialTileIcon"),
    specialTileBadge: document.getElementById("specialTileBadge"),
    specialTileTitle: document.getElementById("specialTileTitle"),
    specialTileDesc: document.getElementById("specialTileDesc"),
    specialTileBtn: document.getElementById("specialTileBtn"),
    victoryModal: document.getElementById("victoryModal"),
    victorySubtitle: document.getElementById("victorySubtitle"),
    victoryStandings: document.getElementById("victoryStandings"),
    playAgainBtn: document.getElementById("playAgainBtn"),
  };

  // ---------------------------------------------------------------------------
  // 4. Optional Web Audio Feedback (zero external files)
  // ---------------------------------------------------------------------------

  let audioCtx = null;

  function playTone(freq, duration = 0.12, type = "sine", volume = 0.08, delay = 0) {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio restrictions silently
    }
  }

  function sfxSpin() {
    playTone(340, 0.08, "triangle", 0.06, 0);
    playTone(460, 0.08, "triangle", 0.06, 0.09);
  }

  function sfxStep() {
    playTone(520, 0.07, "sine", 0.05, 0);
  }

  function sfxShuffleTick(stepIndex = 0) {
    // Soft rising wooden tick during turn-order shuffle
    const baseFreq = 420 + (stepIndex % 6) * 32;
    playTone(baseFreq, 0.045, "triangle", 0.032, 0);
  }

  function sfxShuffleReveal() {
    // Short cheerful chime when final turn order locks in
    playTone(587.33, 0.13, "triangle", 0.075, 0);     // D5
    playTone(739.99, 0.13, "triangle", 0.075, 0.085); // F#5
    playTone(880.0, 0.24, "sine", 0.09, 0.17);        // A5
  }

  function sfxCorrect() {
    playTone(523, 0.14, "triangle", 0.08, 0);
    playTone(659, 0.14, "triangle", 0.08, 0.1);
    playTone(784, 0.22, "triangle", 0.09, 0.2);
  }

  function sfxWrong() {
    playTone(280, 0.18, "sawtooth", 0.05, 0);
    playTone(210, 0.24, "sawtooth", 0.05, 0.15);
  }

  function sfxWin() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      playTone(f, 0.24, "triangle", 0.09, idx * 0.11);
    });
  }

  function sfxSpecialBonus() {
    playTone(523.25, 0.12, "triangle", 0.08, 0);    // C5
    playTone(659.25, 0.12, "triangle", 0.08, 0.09); // E5
    playTone(783.99, 0.22, "sine", 0.09, 0.18);     // G5
  }

  function sfxSpecialPenalty() {
    playTone(392.0, 0.16, "sawtooth", 0.045, 0);    // G4
    playTone(311.13, 0.18, "sawtooth", 0.045, 0.12);// Eb4
    playTone(261.63, 0.26, "sawtooth", 0.05, 0.25); // C4
  }

  function sfxSpecialExtra() {
    playTone(587.33, 0.11, "triangle", 0.08, 0);     // D5
    playTone(739.99, 0.11, "triangle", 0.08, 0.08);  // F#5
    playTone(880.0, 0.12, "triangle", 0.085, 0.16);  // A5
    playTone(1174.66, 0.26, "sine", 0.095, 0.24);    // D6
  }

  // ---------------------------------------------------------------------------
  // 5. Pure Helpers
  // ---------------------------------------------------------------------------

  // Pure color-based rules matching spinner_wheel.png sectors:
  // Hijau (3, 6, 9)      -> Mudah,  +1 Eco-Point, Decks 1–3
  // Kuning (2, 5, 8)     -> Sedang, +2 Eco-Points, Decks 4–7
  // Merah (1, 4, 7, 10)  -> Sulit,  +3 Eco-Points, Decks 8–10
  function getCardThemeForSpin(spinNumber) {
    if ([1, 4, 7, 10].includes(spinNumber)) {
      return {
        key: "merah",
        label: "Merah",
        level: "Sulit",
        points: 3,
        decks: [8, 9, 10],
      };
    }
    if ([2, 5, 8].includes(spinNumber)) {
      return {
        key: "kuning",
        label: "Kuning",
        level: "Sedang",
        points: 2,
        decks: [4, 5, 6, 7],
      };
    }
    return {
      key: "hijau",
      label: "Hijau",
      level: "Mudah",
      points: 1,
      decks: [1, 2, 3],
    };
  }

  function calculateBonusPoints(spinNumber) {
    return getCardThemeForSpin(spinNumber).points;
  }

  function formatPlayerDisplay(player) {
    if (!player) return "";
    return player.name === player.colorName
      ? player.name
      : `${player.name} (${player.colorName})`;
  }

  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getActivePlayer() {
    return state.players[state.currentPlayerIndex];
  }

  function showToast(message, durationMs = 2600) {
    clearTimeout(state.toastTimeout);
    els.boardToast.textContent = message;
    els.boardToast.classList.add("is-visible");
    state.toastTimeout = setTimeout(() => {
      els.boardToast.classList.remove("is-visible");
    }, durationMs);
  }

  function addLog(message, variant = "normal") {
    const entry = document.createElement("div");
    entry.className = "log-entry";
    if (variant === "wrong") entry.classList.add("is-wrong");
    if (variant === "bonus") entry.classList.add("is-bonus");
    entry.textContent = message;
    els.activityLog.prepend(entry);
    while (els.activityLog.children.length > 10) {
      els.activityLog.lastElementChild.remove();
    }
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ---------------------------------------------------------------------------
  // 6. Rendering
  // ---------------------------------------------------------------------------

  function renderTileMarkers() {
    els.tilesLayer.innerHTML = "";
    BOARD_TILES.forEach((tile, index) => {
      const marker = document.createElement("div");
      marker.className = "tile-marker";
      marker.dataset.tileIndex = String(index);
      marker.style.left = `${tile.x}%`;
      marker.style.top = `${tile.y}%`;

      if (index === 0) {
        marker.classList.add("is-endpoint");
        marker.textContent = "S";
      } else if (index === FINISH_TILE_INDEX) {
        marker.classList.add("is-endpoint");
        marker.textContent = "F";
      } else if (SPECIAL_TILES[index]) {
        marker.classList.add("is-special");
        marker.textContent = SPECIAL_TILES[index].type === "extraTurn" ? "★" : String(index);
      } else {
        marker.textContent = String(index);
      }

      els.tilesLayer.appendChild(marker);
    });
  }

  function highlightTile(index) {
    const prev = els.tilesLayer.querySelector(".is-active-target");
    if (prev) prev.classList.remove("is-active-target");
    if (index >= 0 && index < BOARD_TILES.length) {
      const target = els.tilesLayer.querySelector(`[data-tile-index="${index}"]`);
      if (target) target.classList.add("is-active-target");
    }
  }

  function renderPawns() {
    if (els.pawnsLayer.children.length !== state.players.length) {
      els.pawnsLayer.innerHTML = "";
      state.players.forEach((player) => {
        const el = document.createElement("div");
        el.className = "pawn";
        el.dataset.playerId = player.id;
        el.style.background = player.bg;
        el.title = `${player.name} (${player.points} Eco-Points)`;

        const img = document.createElement("img");
        img.src = player.icon;
        img.alt = `Pion ${player.name}`;
        img.draggable = false;
        el.appendChild(img);

        els.pawnsLayer.appendChild(el);
      });
    }

    // Group players by tile position for clean non-overlapping stacking
    const groups = new Map();
    state.players.forEach((player, idx) => {
      if (!groups.has(player.position)) groups.set(player.position, []);
      groups.get(player.position).push({ player, idx });
    });

    groups.forEach((members, tileIndex) => {
      const base = BOARD_TILES[tileIndex];
      const count = members.length;

      members.forEach(({ player, idx }, slot) => {
        const el = els.pawnsLayer.querySelector(`[data-player-id="${player.id}"]`);
        if (!el) return;

        let offsetX = 0;
        let offsetY = 0;
        if (count === 2) {
          offsetX = slot === 0 ? -1.4 : 1.4;
        } else if (count >= 3) {
          offsetX = STACK_OFFSETS[slot % 4].dx;
          offsetY = STACK_OFFSETS[slot % 4].dy;
        }

        el.style.left = `${base.x + offsetX}%`;
        el.style.top = `${base.y + offsetY}%`;
        el.title = `${player.name} — Petak ${player.position} (${player.points} Eco-Points)`;
        el.classList.toggle("is-active", idx === state.currentPlayerIndex && state.phase !== "gameover");
      });
    });
  }

  function renderUI() {
    const active = getActivePlayer();

    // Header turn indicator
    els.headerTurnDot.style.background = active.color;
    els.headerTurnLabel.textContent =
      state.phase === "gameover"
        ? "Permainan Selesai!"
        : `Giliran: ${formatPlayerDisplay(active)}`;

    // Spinner enabled state
    const canSpin = state.phase === "ready";
    els.spinBtn.disabled = !canSpin;
    els.spinnerClickArea.disabled = !canSpin;
    els.spinBtn.textContent = canSpin
      ? `✨ Putar Spinner (${active.name})`
      : state.phase === "spinning"
        ? "🌀 Sedang Berputar..."
        : state.phase === "quiz"
          ? "❓ Jawab Kuis Dulu..."
          : state.phase === "moving"
            ? "🚶 Pion Melangkah..."
            : state.phase === "lobby"
              ? "🎮 Menunggu Pemain..."
              : "🏆 Permainan Selesai";

    // Player scoreboard
    els.playerList.innerHTML = "";
    state.players.forEach((player, idx) => {
      const isActive = idx === state.currentPlayerIndex && state.phase !== "gameover";
      const li = document.createElement("li");
      li.className = `player-row${isActive ? " is-active" : ""}`;

      const posLabel =
        player.position === 0
          ? "START"
          : player.position === FINISH_TILE_INDEX
            ? "FINISH"
            : `Petak ${player.position}`;

      const colorSub =
        player.name === player.colorName ? "" : ` • ${player.colorName}`;
      li.innerHTML = `
        <div class="player-info">
          <div class="player-avatar" style="background: ${player.bg};">
            <img src="${player.icon}" alt="Pion ${player.colorName}" draggable="false" />
          </div>
          <div>
            <div class="player-name">
              ${player.name}
              ${isActive ? '<span class="active-tag">Aktif</span>' : ""}
            </div>
            <div class="player-pos">${posLabel}${colorSub}</div>
          </div>
        </div>
        <div class="player-points" title="Eco-Points">
          <img src="Assets/echo_point.png" alt="" aria-hidden="true" />
          <span>${player.points}</span>
        </div>
      `;
      els.playerList.appendChild(li);
    });

    renderPawns();
  }

  // ---------------------------------------------------------------------------
  // 7. Spinner Logic (Accurate 1–10 Landing Under Top Needle)
  // ---------------------------------------------------------------------------

  async function handleSpin() {
    if (state.phase !== "ready") return;
    state.phase = "spinning";
    renderUI();
    sfxSpin();

    // Pick random integer 1..10
    const rolled = Math.floor(Math.random() * 10) + 1;
    const bonus = calculateBonusPoints(rolled);
    state.lastSpin = rolled;
    state.lastBonusPoints = bonus;

    // On spinner_wheel.png (stationary), sectors go clockwise:
    // 1 = 0deg, 2 = 36deg, 3 = 72deg, ..., 10 = 324deg (36deg per sector).
    // Rotate the needle clockwise so its tip lands squarely on sector `rolled`.
    const targetMod = ((rolled - 1) * 36) % 360;
    const jitter = (Math.random() - 0.5) * 16; // stay safely inside the 36deg wedge
    const desiredMod = (targetMod + jitter + 360) % 360;

    const currentMod = ((state.needleAngle % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const fullSpins = (5 + Math.floor(Math.random() * 2)) * 360;
    const nextAngle = state.needleAngle + fullSpins + deltaMod;

    els.spinnerNeedle.style.transition = `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.14, 0.84, 0.24, 1)`;
    els.spinnerNeedle.style.transform = `translate(-45%, -86.9%) rotate(${nextAngle}deg)`;
    state.needleAngle = nextAngle;

    els.spinResultBadge.className = "spin-badge";
    els.spinResultBadge.textContent = "Memutar...";

    await wait(SPIN_DURATION_MS + 120);

    const spinTheme = getCardThemeForSpin(rolled);
    els.spinResultBadge.className = "spin-badge is-rolled";
    els.spinResultBadge.textContent = `Angka ${rolled} • ${spinTheme.label} (+${bonus} poin)`;

    const active = getActivePlayer();
    showToast(`🎯 ${formatPlayerDisplay(active)} mendapat angka ${rolled} (${spinTheme.label} • ${spinTheme.level})!`);

    await wait(520);
    openQuizModal();
  }

  // ---------------------------------------------------------------------------
  // 8. Quiz Modal & 15-Second Countdown Timer
  // ---------------------------------------------------------------------------

  function stopQuizTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay(remainingMs) {
    const totalMs = state.quizDuration * 1000;
    const clamped = Math.max(0, remainingMs);
    const secs = Math.ceil(clamped / 1000);
    const pct = (clamped / totalMs) * 100;

    els.quizTimerText.textContent = String(secs);
    els.quizTimerBar.style.width = `${pct}%`;

    const isWarning = secs <= 8 && secs > 4;
    const isDanger = secs <= 4;

    els.quizTimerPill.classList.toggle("is-warning", isWarning);
    els.quizTimerPill.classList.toggle("is-danger", isDanger);
    els.quizTimerBar.classList.toggle("is-warning", isWarning);
    els.quizTimerBar.classList.toggle("is-danger", isDanger);
  }

  function openQuizModal() {
    state.phase = "quiz";
    state.lastResult = null;
    renderUI();

    const active = getActivePlayer();
    const spinNumber = state.lastSpin;
    const cardTheme = getCardThemeForSpin(spinNumber);
    const q = pickQuestionByTheme(cardTheme);
    if (!q) {
      showToast("⚠️ Bank soal belum termuat. Periksa questions.js.");
      state.phase = "ready";
      renderUI();
      return;
    }
    state.currentQuestion = q;
    const rewardPoints = cardTheme.points;
    state.lastBonusPoints = rewardPoints;

    if (els.quizCard) {
      els.quizCard.classList.remove("card-merah", "card-kuning", "card-hijau");
      els.quizCard.classList.add(`card-${cardTheme.key}`);
    }

    els.quizPlayerTag.textContent = `Pemain ${formatPlayerDisplay(active)}`;
    els.quizPlayerTag.style.background = active.color;
    els.quizRewardTag.textContent = `Spin ${spinNumber} (${cardTheme.label}) • Bobot +${rewardPoints} Eco-Point${rewardPoints > 1 ? "s" : ""}`;
    els.quizNumberLabel.textContent = `Deck ${q.deckNumber} • ${cardTheme.label} • Kartu ${q.id}`;

    const levelLower = cardTheme.level.toLowerCase();
    els.quizLevelBadge.textContent = cardTheme.level;
    els.quizLevelBadge.className = "quiz-level-badge";
    if (levelLower === "sulit") {
      els.quizLevelBadge.classList.add("level-sulit");
    } else if (levelLower === "sedang") {
      els.quizLevelBadge.classList.add("level-sedang");
    } else {
      els.quizLevelBadge.classList.add("level-mudah");
    }

    els.quizTopicBadge.textContent = q.topic || "Lingkungan";
    els.quizTitle.textContent = q.question;

    els.quizFeedback.hidden = true;
    els.quizFeedback.className = "quiz-feedback";
    els.didYouKnowBox.hidden = true;

    els.quizOptions.innerHTML = "";
    const letters = ["A", "B", "C", "D"];
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.innerHTML = `<span class="option-letter">${letters[idx]}</span><span>${optText}</span>`;
      btn.addEventListener("click", () => handleQuizAnswer(idx));
      els.quizOptions.appendChild(btn);
    });

    els.quizModal.hidden = false;

    // Start countdown using configured quiz duration
    stopQuizTimer();
    const totalMs = state.quizDuration * 1000;
    state.timerDeadline = Date.now() + totalMs;
    updateTimerDisplay(totalMs);

    state.timerId = setInterval(() => {
      const remaining = state.timerDeadline - Date.now();
      updateTimerDisplay(remaining);
      if (remaining <= 0) {
        stopQuizTimer();
        handleQuizAnswer(-1); // Timeout counts as wrong
      }
    }, 100);
  }

  function handleQuizAnswer(selectedIndex) {
    if (state.lastResult !== null) return;
    stopQuizTimer();

    const q = state.currentQuestion;
    const correctIndex = q.answer;
    const isTimeout = selectedIndex === -1;
    const isCorrect = selectedIndex === correctIndex;

    // Disable all option buttons and highlight correct/wrong
    const buttons = els.quizOptions.querySelectorAll(".option-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === correctIndex) {
        btn.classList.add("is-correct");
      } else if (idx === selectedIndex && !isCorrect) {
        btn.classList.add("is-wrong");
      }
    });

    state.lastResult = {
      isCorrect,
      isTimeout,
      gainPoints: isCorrect ? state.lastBonusPoints : 0,
      steps: isCorrect ? state.lastSpin : 0,
    };

    els.quizFeedback.hidden = false;
    if (isCorrect) {
      sfxCorrect();
      els.quizFeedback.className = "quiz-feedback is-correct";
      els.didYouKnowBox.hidden = true;
      els.feedbackTitle.textContent = `🎉 BENAR! +${state.lastBonusPoints} Eco-Points & Maju ${state.lastSpin} Langkah`;
      els.feedbackDesc.textContent = q.explanation;
      els.quizContinueBtn.textContent = "Gerakkan Pion →";
    } else {
      sfxWrong();
      els.quizFeedback.className = "quiz-feedback is-wrong";
      els.feedbackTitle.textContent = isTimeout
        ? "⏰ Waktu Habis! Jawaban Dianggap Salah"
        : "❌ Kurang Tepat! Pion Tetap di Tempat";
      els.didYouKnowBox.hidden = false;
      els.didYouKnowText.textContent = q.explanation;
      els.feedbackDesc.textContent = "Poin tidak bertambah dan giliran berpindah ke pemain berikutnya.";
      els.quizContinueBtn.textContent = "Giliran Berikutnya →";
    }
  }

  function waitForSpecialTileModal(special, player) {
    return new Promise((resolve) => {
      const displayName = formatPlayerDisplay(player);

      els.specialTileCard.className = "modal-card special-card";

      if (special.type === "points" && special.value > 0) {
        els.specialTileCard.classList.add("special-tree");
        els.specialTileIcon.textContent = "🌳";
        els.specialTileBadge.textContent = "+1 Eco-Point";
        els.specialTileTitle.textContent = "Kamu Menginjak Petak Menanam Pohon!";
        els.specialTileDesc.textContent = `${displayName} ikut menghijaukan lingkungan! Eco-Point kamu bertambah +1 (Total: ${player.points}).`;
        els.specialTileBtn.textContent = "Lanjutkan!";
        sfxSpecialBonus();
      } else if (special.type === "points" && special.value < 0) {
        els.specialTileCard.classList.add("special-waste");
        els.specialTileIcon.textContent = "☣️";
        els.specialTileBadge.textContent = "-1 Eco-Point";
        els.specialTileTitle.textContent = "Awas! Petak Limbah Plastik!";
        els.specialTileDesc.textContent = `${displayName} harus membersihkan limbah! Eco-Point kamu berkurang -1 (Total: ${player.points}).`;
        els.specialTileBtn.textContent = "Lanjutkan!";
        sfxSpecialPenalty();
      } else {
        els.specialTileCard.classList.add("special-solar");
        els.specialTileIcon.textContent = "☀️";
        els.specialTileBadge.textContent = "Ekstra Giliran";
        els.specialTileTitle.textContent = "Petak Pembangkit Listrik Tenaga Surya!";
        els.specialTileDesc.textContent = `Energi bersih memberi semangat baru! ${displayName} mendapatkan 1 kali giliran spin lagi.`;
        els.specialTileBtn.textContent = "Putar Lagi!";
        sfxSpecialExtra();
      }

      els.specialTileModal.hidden = false;

      const onClose = () => {
        els.specialTileModal.hidden = true;
        els.specialTileBtn.removeEventListener("click", onClose);
        resolve();
      };

      els.specialTileBtn.addEventListener("click", onClose);
    });
  }

  async function finishQuizTurn() {
    if (!state.lastResult) return;
    const result = state.lastResult;
    state.lastResult = null;
    els.quizModal.hidden = true;

    const active = getActivePlayer();

    if (!result.isCorrect) {
      const reason = result.isTimeout ? "kehabisan waktu" : "salah menjawab";
      addLog(`${formatPlayerDisplay(active)} ${reason} (spin ${state.lastSpin}). Pion tetap diam.`, "wrong");
      showToast(`❌ ${formatPlayerDisplay(active)} belum tepat. Giliran berikutnya!`);
      advanceTurn();
      return;
    }

    // Correct answer: add points and animate step-by-step pawn movement (with FINISH bounce-back)
    state.phase = "moving";
    active.points += result.gainPoints;
    renderUI();

    const startPos = active.position;
    const rawTarget = startPos + result.steps;
    let forwardSteps = result.steps;
    let bounceSteps = 0;
    let bounceReason = null; // "overshoot" | "lowPointsExact" | "lowPointsOvershoot"

    if (rawTarget > FINISH_TILE_INDEX) {
      forwardSteps = Math.max(0, FINISH_TILE_INDEX - startPos);
      bounceSteps = rawTarget - FINISH_TILE_INDEX;
      bounceReason =
        active.points < state.winTarget ? "lowPointsOvershoot" : "overshoot";
    } else if (rawTarget === FINISH_TILE_INDEX && active.points < state.winTarget) {
      forwardSteps = Math.max(0, FINISH_TILE_INDEX - startPos);
      bounceSteps = 1;
      bounceReason = "lowPointsExact";
    }

    // 1. Animate forward steps
    for (let s = 0; s < forwardSteps; s++) {
      active.position += 1;
      highlightTile(active.position);
      const pawnEl = els.pawnsLayer.querySelector(`[data-player-id="${active.id}"]`);
      if (pawnEl) pawnEl.classList.add("is-hopping");
      renderUI();
      sfxStep();
      await wait(240);
      if (pawnEl) pawnEl.classList.remove("is-hopping");
      await wait(80);
    }

    // 2. If bouncing back from FINISH, animate backward steps with clear feedback
    if (bounceSteps > 0) {
      const displayName = formatPlayerDisplay(active);
      const kurang = Math.max(0, state.winTarget - active.points);

      if (bounceReason === "overshoot") {
        const msg = `↩️ ${displayName} kelebihan langkah! Memantul mundur ${bounceSteps} langkah dari FINISH.`;
        showToast(msg, 3400);
        addLog(msg, "bonus");
      } else {
        const msg = `↩️ Poin belum cukup (perlu ${kurang} Eco-Points lagi)! Pion belum bisa masuk FINISH dan memantul mundur ${bounceSteps} langkah.`;
        showToast(msg, 3800);
        addLog(`${displayName}: ${msg}`, "bonus");
      }

      await wait(280);
      playTone(320, 0.11, "triangle", 0.06, 0);

      for (let b = 0; b < bounceSteps && active.position > 0; b++) {
        active.position -= 1;
        highlightTile(active.position);
        const pawnEl = els.pawnsLayer.querySelector(`[data-player-id="${active.id}"]`);
        if (pawnEl) pawnEl.classList.add("is-hopping");
        renderUI();
        sfxStep();
        await wait(240);
        if (pawnEl) pawnEl.classList.remove("is-hopping");
        await wait(80);
      }

      addLog(
        `${displayName} berhenti di petak ${active.position} (+${result.gainPoints} poin, total ${active.points}).`
      );
    } else {
      addLog(
        `${formatPlayerDisplay(active)} benar! Maju ${forwardSteps} langkah ke petak ${active.position} (+${result.gainPoints} poin).`
      );
    }

    // 3. Check Eco-Hero Master Win Condition: exact FINISH + >= configured win target
    if (active.position === FINISH_TILE_INDEX && active.points >= state.winTarget) {
      highlightTile(FINISH_TILE_INDEX);
      state.phase = "gameover";
      renderUI();
      sfxWin();
      showVictoryModal(active);
      return;
    }

    // 4. Check special yellow tile effect on final landed position (including after bounce!)
    let extraTurn = false;
    const special = active.position < FINISH_TILE_INDEX ? SPECIAL_TILES[active.position] : null;
    if (special) {
      await wait(240);
      if (special.type === "points") {
        active.points = Math.max(0, active.points + special.value);
        addLog(
          `Petak khusus ${special.label}: ${formatPlayerDisplay(active)} (${special.effectText}).`,
          special.value > 0 ? "bonus" : "wrong"
        );
      } else if (special.type === "extraTurn") {
        extraTurn = true;
        addLog(`Petak khusus ${special.label}: ${formatPlayerDisplay(active)} mendapat giliran ekstra!`, "bonus");
      }
      renderUI();
      // Hold turn progression until player acknowledges the special tile popup
      await waitForSpecialTileModal(special, active);
    }

    highlightTile(-1);
    if (extraTurn) {
      state.phase = "ready";
      renderUI();
    } else {
      advanceTurn();
    }
  }

  function advanceTurn() {
    highlightTile(-1);
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    state.phase = "ready";
    renderUI();
  }

  // ---------------------------------------------------------------------------
  // 9. Victory & Reset
  // ---------------------------------------------------------------------------

  function showVictoryModal(winner) {
    els.victorySubtitle.textContent = `${formatPlayerDisplay(winner)} mencapai petak FINISH dengan ${winner.points} Eco-Points dan dinobatkan sebagai Eco-Hero Master!`;

    const ranked = [...state.players].sort((a, b) => {
      if (b.position !== a.position) return b.position - a.position;
      return b.points - a.points;
    });

    els.victoryStandings.innerHTML = "";
    const medals = ["🥇", "🥈", "🥉", "4️⃣"];
    ranked.forEach((p, idx) => {
      const row = document.createElement("div");
      row.className = "standing-row";
      row.innerHTML = `
        <span>${medals[idx]} ${formatPlayerDisplay(p)} <small style="color: var(--ink-muted)">(Petak ${p.position})</small></span>
        <span>${p.points} Eco-Points</span>
      `;
      els.victoryStandings.appendChild(row);
    });

    els.victoryModal.hidden = false;
  }

  function createDefaultPlayers() {
    return PLAYER_TEMPLATES.map((tpl) => ({
      ...tpl,
      colorName: tpl.name,
      position: 0,
      points: STARTING_ECO_POINTS,
    }));
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          soundEnabled: state.soundEnabled,
          quizDuration: state.quizDuration,
          winTarget: state.winTarget,
        })
      );
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.soundEnabled === "boolean") {
        state.soundEnabled = parsed.soundEnabled;
      }
      if (VALID_QUIZ_DURATIONS.includes(Number(parsed.quizDuration))) {
        state.quizDuration = Number(parsed.quizDuration);
      }
      if (VALID_WIN_TARGETS.includes(Number(parsed.winTarget))) {
        state.winTarget = Number(parsed.winTarget);
      }
    } catch {
      // Ignore malformed stored settings
    }
  }

  function syncSettingsUI() {
    els.soundIcon.textContent = state.soundEnabled ? "🔊" : "🔇";
    if (els.settingsSoundToggle) {
      els.settingsSoundToggle.classList.toggle("is-on", state.soundEnabled);
      els.settingsSoundToggle.setAttribute("aria-checked", String(state.soundEnabled));
    }
    if (els.settingsSoundLabel) {
      els.settingsSoundLabel.textContent = state.soundEnabled ? "ON" : "OFF";
    }
    if (els.timerSettingGroup) {
      els.timerSettingGroup.querySelectorAll(".seg-btn").forEach((btn) => {
        const val = Number(btn.dataset.timer);
        btn.classList.toggle("is-active", val === state.quizDuration);
      });
    }
    if (els.targetSettingGroup) {
      els.targetSettingGroup.querySelectorAll(".seg-btn").forEach((btn) => {
        const val = Number(btn.dataset.target);
        btn.classList.toggle("is-active", val === state.winTarget);
      });
    }
    if (els.rulesTimerText) {
      els.rulesTimerText.textContent = `${state.quizDuration} detik`;
    }
    if (els.rulesWinTargetText) {
      els.rulesWinTargetText.textContent = `${state.winTarget} Eco-Points`;
    }
  }

  function setSoundEnabled(enabled) {
    state.soundEnabled = Boolean(enabled);
    syncSettingsUI();
    saveSettings();
  }

  function setQuizDuration(seconds) {
    if (!VALID_QUIZ_DURATIONS.includes(seconds)) return;
    state.quizDuration = seconds;
    syncSettingsUI();
    saveSettings();
  }

  function setWinTarget(points) {
    if (!VALID_WIN_TARGETS.includes(points)) return;
    state.winTarget = points;
    syncSettingsUI();
    saveSettings();
  }

  function hideAllModals() {
    els.mainMenuOverlay.hidden = true;
    els.settingsModal.hidden = true;
    els.exitModal.hidden = true;
    els.confirmMenuModal.hidden = true;
    els.lobbyModal.hidden = true;
    els.turnOrderModal.hidden = true;
    els.quizModal.hidden = true;
    els.specialTileModal.hidden = true;
    els.rulesModal.hidden = true;
    els.victoryModal.hidden = true;
  }

  function openMainMenu() {
    stopQuizTimer();
    hideAllModals();

    state.players = createDefaultPlayers();
    state.currentPlayerIndex = 0;
    state.phase = "lobby";
    state.lastSpin = null;
    state.lastBonusPoints = 0;
    state.lastResult = null;
    state.usedQuestionsByDeck = {};

    els.spinResultBadge.className = "spin-badge";
    els.spinResultBadge.textContent = "Siap Putar!";
    els.activityLog.innerHTML = "";
    highlightTile(-1);

    els.mainMenuOverlay.hidden = false;
    renderUI();
  }

  function openLobby() {
    stopQuizTimer();
    hideAllModals();

    state.players = createDefaultPlayers();
    state.currentPlayerIndex = 0;
    state.phase = "lobby";
    state.lastSpin = null;
    state.lastBonusPoints = 0;
    state.lastResult = null;
    state.usedQuestionsByDeck = {};

    els.spinResultBadge.className = "spin-badge";
    els.spinResultBadge.textContent = "Siap Putar!";
    els.activityLog.innerHTML = "";
    highlightTile(-1);

    els.lobbyModal.hidden = false;
    renderUI();
  }

  function renderOrderList(playersOrder, isFinal) {
    els.turnOrderList.innerHTML = "";
    playersOrder.forEach((p, idx) => {
      const li = document.createElement("li");
      li.className = `order-item${isFinal ? "" : " is-shuffling"}`;
      const firstBadge =
        isFinal && idx === 0
          ? '<span class="order-first-badge">Jalan Pertama!</span>'
          : "";
      li.innerHTML = `
        <span class="order-rank">${idx + 1}</span>
        <span class="lobby-pawn" style="background: ${p.bg}; width: 30px; height: 30px;">
          <img src="${p.icon}" alt="Pion ${p.colorName}" />
        </span>
        <strong>${p.name} (${p.colorName})</strong>
        ${firstBadge}
      `;
      els.turnOrderList.appendChild(li);
    });
  }

  async function startGameFromLobby(event) {
    if (event) event.preventDefault();

    const inputMap = {
      hijau: els.nameInputHijau.value.trim(),
      biru: els.nameInputBiru.value.trim(),
      oranye: els.nameInputOranye.value.trim(),
      merah: els.nameInputMerah.value.trim(),
    };

    const configuredPlayers = PLAYER_TEMPLATES.map((tpl) => ({
      ...tpl,
      colorName: tpl.name,
      name: inputMap[tpl.id] || tpl.name,
      position: 0,
      points: STARTING_ECO_POINTS,
    }));

    // Final random order computed via Fisher-Yates shuffle
    const finalOrder = shuffleArray(configuredPlayers);
    state.players = finalOrder;
    state.currentPlayerIndex = 0;
    state.phase = "lobby";
    state.lastSpin = null;
    state.lastBonusPoints = 0;
    state.lastResult = null;
    state.usedQuestionsByDeck = {};

    // Refresh pawns DOM for the new shuffled player order
    els.pawnsLayer.innerHTML = "";
    els.lobbyModal.hidden = true;

    // Show animated shuffle popup (~1.75 seconds)
    els.turnOrderModal.hidden = false;
    els.turnOrderIcon.classList.add("is-shuffling");
    els.turnOrderTitle.textContent = "Mengacak Urutan Giliran...";
    els.turnOrderSummary.textContent = "Menentukan siapa yang berjalan duluan...";
    els.confirmOrderBtn.disabled = true;
    els.confirmOrderBtn.textContent = "⏳ Mengacak...";

    const shuffleTicks = 14;
    for (let i = 0; i < shuffleTicks; i++) {
      const previewOrder = shuffleArray(configuredPlayers);
      renderOrderList(previewOrder, false);
      sfxShuffleTick(i);
      await wait(120);
    }

    // Reveal the true final Fisher-Yates order
    els.turnOrderIcon.classList.remove("is-shuffling");
    els.turnOrderTitle.textContent = "Urutan Giliran Bermain";
    const summaryText = finalOrder
      .map((p, idx) =>
        idx === 0
          ? `1. ${p.name} (${p.colorName}) — Jalan Pertama!`
          : `${idx + 1}. ${p.name} (${p.colorName})`
      )
      .join(" → ");
    els.turnOrderSummary.textContent = summaryText;

    renderOrderList(finalOrder, true);
    els.confirmOrderBtn.disabled = false;
    els.confirmOrderBtn.textContent = "🎮 Mulai Main!";

    addLog(`Urutan giliran diacak: ${summaryText}`);
    sfxShuffleReveal();
    renderUI();
  }

  function confirmTurnOrderAndPlay() {
    els.turnOrderModal.hidden = true;
    state.phase = "ready";
    const first = getActivePlayer();
    addLog(`Permainan dimulai! ${formatPlayerDisplay(first)} jalan pertama.`);
    showToast(`🌱 Giliran pertama: ${formatPlayerDisplay(first)}! Klik spinner untuk mulai.`, 2800);
    renderUI();
  }

  // ---------------------------------------------------------------------------
  // 10. Event Binding & Init
  // ---------------------------------------------------------------------------

  els.lobbyForm.addEventListener("submit", startGameFromLobby);
  els.confirmOrderBtn.addEventListener("click", confirmTurnOrderAndPlay);
  els.spinBtn.addEventListener("click", handleSpin);
  els.spinnerClickArea.addEventListener("click", handleSpin);
  els.quizContinueBtn.addEventListener("click", finishQuizTurn);
  els.resetGameBtn.addEventListener("click", openLobby);
  els.playAgainBtn.addEventListener("click", openLobby);

  function openRulesModal() {
    els.rulesModal.hidden = false;
  }

  function closeRulesModal() {
    els.rulesModal.hidden = true;
  }

  function openSettingsModal() {
    syncSettingsUI();
    els.settingsModal.hidden = false;
  }

  function closeSettingsModal() {
    els.settingsModal.hidden = true;
  }

  function openExitModal() {
    els.exitIcon.textContent = "👋";
    els.exitTitle.textContent = "Yakin ingin keluar dari Eco-Hero?";
    els.exitDesc.textContent = "Kamu bisa kembali bermain kapan saja untuk menyelamatkan lingkungan.";
    els.exitActions.hidden = false;
    els.exitDoneActions.hidden = true;
    els.exitModal.hidden = false;
  }

  function handleConfirmExit() {
    // Support Android / Capacitor native exit when available
    const capacitorApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (capacitorApp && typeof capacitorApp.exitApp === "function") {
      capacitorApp.exitApp();
      return;
    }

    // Fallback for standalone webview / popup window
    try {
      window.close();
    } catch {
      // Ignore if browser blocks window.close()
    }

    // Friendly browser message if tab remains open
    els.exitIcon.textContent = "🌱";
    els.exitTitle.textContent = "Terima Kasih Telah Bermain!";
    els.exitDesc.textContent = "Terima kasih telah bermain Eco-Hero! Silakan tutup tab atau aplikasi ini.";
    els.exitActions.hidden = true;
    els.exitDoneActions.hidden = false;
  }

  function isAnyBlockingModalOpen() {
    return (
      !els.mainMenuOverlay.hidden ||
      !els.settingsModal.hidden ||
      !els.exitModal.hidden ||
      !els.confirmMenuModal.hidden ||
      !els.rulesModal.hidden ||
      !els.lobbyModal.hidden ||
      !els.turnOrderModal.hidden ||
      !els.quizModal.hidden ||
      !els.specialTileModal.hidden ||
      !els.victoryModal.hidden
    );
  }

  els.menuStartBtn.addEventListener("click", openLobby);
  els.menuSettingsBtn.addEventListener("click", openSettingsModal);
  els.menuExitBtn.addEventListener("click", openExitModal);
  els.lobbyBackBtn.addEventListener("click", openMainMenu);

  els.settingsSoundToggle.addEventListener("click", () => {
    setSoundEnabled(!state.soundEnabled);
    if (state.soundEnabled) sfxStep();
  });
  els.timerSettingGroup.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-timer]");
    if (!btn) return;
    setQuizDuration(Number(btn.dataset.timer));
    sfxStep();
  });
  els.targetSettingGroup.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-target]");
    if (!btn) return;
    setWinTarget(Number(btn.dataset.target));
    sfxStep();
  });
  els.settingsRulesBtn.addEventListener("click", () => {
    closeSettingsModal();
    openRulesModal();
  });
  els.closeSettingsBtn.addEventListener("click", closeSettingsModal);
  els.settingsModal.addEventListener("click", (event) => {
    if (event.target === els.settingsModal) closeSettingsModal();
  });

  els.cancelExitBtn.addEventListener("click", () => {
    els.exitModal.hidden = true;
  });
  els.confirmExitBtn.addEventListener("click", handleConfirmExit);
  els.backToMenuAfterExitBtn.addEventListener("click", () => {
    els.exitModal.hidden = true;
    openMainMenu();
  });
  els.exitModal.addEventListener("click", (event) => {
    if (event.target === els.exitModal && !els.exitActions.hidden) {
      els.exitModal.hidden = true;
    }
  });

  els.menuBtn.addEventListener("click", () => {
    els.confirmMenuModal.hidden = false;
  });
  els.cancelReturnMenuBtn.addEventListener("click", () => {
    els.confirmMenuModal.hidden = true;
  });
  els.confirmReturnMenuBtn.addEventListener("click", () => {
    els.confirmMenuModal.hidden = true;
    openMainMenu();
  });
  els.confirmMenuModal.addEventListener("click", (event) => {
    if (event.target === els.confirmMenuModal) els.confirmMenuModal.hidden = true;
  });

  els.rulesBtn.addEventListener("click", openRulesModal);
  els.closeRulesBtn.addEventListener("click", closeRulesModal);
  els.rulesModal.addEventListener("click", (event) => {
    if (event.target === els.rulesModal) closeRulesModal();
  });

  els.soundToggleBtn.addEventListener("click", () => {
    setSoundEnabled(!state.soundEnabled);
    if (state.soundEnabled) sfxStep();
  });

  // Keyboard shortcuts: Escape closes active utility modal, Space spins when ready
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!els.rulesModal.hidden) {
        closeRulesModal();
        return;
      }
      if (!els.settingsModal.hidden) {
        closeSettingsModal();
        return;
      }
      if (!els.exitModal.hidden && !els.exitActions.hidden) {
        els.exitModal.hidden = true;
        return;
      }
      if (!els.confirmMenuModal.hidden) {
        els.confirmMenuModal.hidden = true;
        return;
      }
    }
    if (event.code === "Space" && state.phase === "ready" && !isAnyBlockingModalOpen()) {
      event.preventDefault();
      handleSpin();
    }
  });

  loadSettings();
  syncSettingsUI();
  renderTileMarkers();
  openMainMenu();
})();
