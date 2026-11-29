/* ==========================================================================
   VECTRA OS — PARTITION 1: SHELL PHYSICS + 180-MIN STOCKFISH EXAM SCRUBBER
   ========================================================================== */

(() => {
  const { getState, updateState, exportJSON, renderMathHTML, estimatePercentile, SFX } = window.VectraBrain;

  const ROUTE_TITLES = {
    stockfish: '180-Min Stockfish Replay & Cognitive ECG',
    arena: 'NTA Test Arena & CBT Engine [Partition 2]',
    dojo: 'First-20-Seconds Opening Move Dojo [Partition 3]',
    secondshot: 'Second Shot Skipped Trainer [Partition 3]',
    circuit: 'Upstream Concept Circuit [Partition 4]',
    ghosts: 'Parametric Ghost Error Vault 3-7-21 [Partition 4]',
    pyq: 'PYQ Vault & Offline OMR Bridge [Partition 5]'
  };

  // --- GLOBAL SHELL WIRING ---
  const railNav = document.getElementById('rail-nav');
  const railIndicator = document.getElementById('rail-indicator');
  const stageViewport = document.getElementById('stage-viewport');
  const routeTitleEl = document.getElementById('active-route-title');

  let activeRoute = 'stockfish';
  let activeEventIdx = 5; // Default spotlight on P-14 Ego Trap Blunder so value hits Frame 1
  let tmSkipCeilingSec = 150;
  let tmCutRush = true;
  let tmCutTilt = true;

  function moveIndicator(buttonEl) {
    if (!buttonEl || !railIndicator) return;
    const top = buttonEl.offsetTop;
    railIndicator.style.transform = `translateY(${top}px)`;
  }

  function syncProfileUI() {
    const { profile } = getState();
    const initials = profile.name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() || 'RP';
    document.getElementById('profile-initials').textContent = initials;
    document.getElementById('profile-name-display').textContent = profile.name;
    document.getElementById('profile-target-display').textContent = `JEE ${profile.targetYear} · ${profile.targetPercentile}`;
  }

  function renderFormulaDrawer() {
    const body = document.getElementById('formula-drawer-body');
    const { formulas } = getState();
    body.innerHTML = formulas.map(f => `
      <div class="formula-card">
        <div class="eyebrow mono">${f.subject} · ${f.chapter}</div>
        <div style="font-weight:600; margin-top:4px;">${f.title}</div>
        <div class="formula-math">${renderMathHTML(f.math)}</div>
        <div class="formula-note">${renderMathHTML(f.note)}</div>
      </div>
    `).join('');
  }

  // --- COUNTERFACTUAL TIME MACHINE ENGINE ---
  function computeTimeMachine(attempt) {
    let savedSeconds = 0;
    let recoveredMarks = 0;
    let fixedEgoCount = 0;
    let fixedRushCount = 0;
    let fixedTiltCount = 0;

    attempt.events.forEach(ev => {
      if (ev.status === 'wrong' && ev.timeSec > tmSkipCeilingSec) {
        savedSeconds += (ev.timeSec - 45);
        recoveredMarks += 1; // Avoid -1 negative
        fixedEgoCount++;
      }
      if (tmCutRush && ev.status === 'wrong' && ev.timeSec < 35 && ev.ecgState !== 'tilt') {
        recoveredMarks += 5; // Flip -1 to +4
        fixedRushCount++;
      }
      if (tmCutTilt && ev.status === 'wrong' && ev.ecgState === 'tilt' && ev.timeSec <= tmSkipCeilingSec) {
        recoveredMarks += 5; // Prevented panic cascade mistake
        fixedTiltCount++;
      }
    });

    // Convert saved minutes into unlocked unvisited easy questions (avg 90s/question)
    const unlockedEasy = Math.min(attempt.unvisitedEasyCount, Math.floor(savedSeconds / 90));
    recoveredMarks += unlockedEasy * 4;

    const baseScore = attempt.baseRawScore;
    const simulatedScore = Math.min(attempt.maxMarks, baseScore + recoveredMarks);
    const basePct = estimatePercentile(baseScore, attempt.maxMarks);
    const simPct = estimatePercentile(simulatedScore, attempt.maxMarks);

    return {
      baseScore,
      simulatedScore,
      recoveredMarks,
      savedMinutes: (savedSeconds / 60).toFixed(1),
      unlockedEasy,
      fixedEgoCount,
      fixedRushCount,
      fixedTiltCount,
      basePct,
      simPct,
      pctGain: (simPct - basePct).toFixed(2)
    };
  }

  // --- SVG GENERATOR: 180-MIN EVALUATION CURVE + COGNITIVE ECG ---
  function buildStockfishSVG(attempt, selectedIndex) {
    const W = 960;
    const H = 200;
    const padX = 36;
    const padY = 24;
    const plotW = W - padX * 2;
    const plotH = H - padY * 2;

    const xOfMin = (m) => padX + (m / 180) * plotW;

    // Build cumulative evaluation score curve
    let running = 120;
    const points = [{ x: xOfMin(0), y: padY + plotH * 0.55 }];
    const nodes = attempt.events.map((ev, i) => {
      if (ev.status === 'correct') running += 16;
      else if (ev.status === 'wrong') running -= (ev.grade === 'blunder' ? 22 : 11);
      else if (ev.grade === 'brilliant') running += 8;

      const clamped = Math.max(70, Math.min(220, running));
      const x = xOfMin(ev.minute);
      const y = padY + plotH - ((clamped - 70) / 150) * plotH;
      points.push({ x, y });
      return { ev, i, x, y };
    });

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${H - padY} L ${padX} ${H - padY} Z`;

    // Cognitive ECG Ribbon along bottom band
    const ecgSegments = nodes.map((n, i) => {
      const prevX = i === 0 ? padX : nodes[i - 1].x;
      const col = n.ev.ecgState === 'tilt' ? '#EF4444' : n.ev.ecgState === 'friction' ? '#F59E0B' : '#22C55E';
      const amp = n.ev.ecgState === 'tilt' ? 14 : n.ev.ecgState === 'friction' ? 8 : 4;
      const midX = (prevX + n.x) / 2;
      const baseY = H - 14;
      return `<path d="M ${prevX} ${baseY} L ${midX - 6} ${baseY} L ${midX} ${baseY - amp} L ${midX + 5} ${baseY + amp * 0.5} L ${midX + 10} ${baseY} L ${n.x} ${baseY}" fill="none" stroke="${col}" stroke-width="1.6" opacity="0.85" />`;
    }).join('');

    const activeNode = nodes[selectedIndex] || nodes[0];

    const dotsSVG = nodes.map(n => {
      const isSel = n.i === selectedIndex;
      const fill = n.ev.grade === 'brilliant' ? '#38BDF8'
        : n.ev.grade === 'blunder' ? '#EF4444'
        : n.ev.grade === 'inaccuracy' ? '#F59E0B' : '#22C55E';
      const symbol = n.ev.grade === 'brilliant' ? '!!'
        : n.ev.grade === 'blunder' ? '??'
        : n.ev.grade === 'inaccuracy' ? '?!' : '';

      return `
        <g class="ecg-node" data-idx="${n.i}" style="cursor:pointer;">
          ${isSel ? `<circle cx="${n.x}" cy="${n.y}" r="14" fill="${fill}" opacity="0.20" />` : ''}
          <circle cx="${n.x}" cy="${n.y}" r="${isSel ? 7 : 5}" fill="${fill}" stroke="#070709" stroke-width="2" />
          ${symbol ? `<text x="${n.x}" y="${n.y - 12}" text-anchor="middle" fill="${fill}" font-family="JetBrains Mono" font-size="10" font-weight="700">${symbol}</text>` : ''}
        </g>
      `;
    }).join('');

    return `
      <svg class="ecg-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="evalFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D97736" stop-opacity="0.26" />
            <stop offset="100%" stop-color="#D97736" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        <!-- Hour Grid Dividers (60m / 120m / 180m) -->
        ${[0, 60, 120, 180].map(min => `
          <line x1="${xOfMin(min)}" y1="${padY}" x2="${xOfMin(min)}" y2="${H - 26}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4" />
          <text x="${xOfMin(min)}" y="14" text-anchor="middle" fill="#71717A" font-family="JetBrains Mono" font-size="10">T+${min}m</text>
        `).join('')}

        <!-- Active Playhead Line -->
        <line x1="${activeNode.x}" y1="${padY}" x2="${activeNode.x}" y2="${H - 24}" stroke="#E88D4F" stroke-width="1.4" opacity="0.85" />

        <!-- Trajectory Area & Curve -->
        <path d="${areaD}" fill="url(#evalFill)" />
        <path d="${pathD}" fill="none" stroke="#E88D4F" stroke-width="2.2" stroke-linejoin="round" />

        <!-- Cognitive ECG Heartbeat Ribbon -->
        ${ecgSegments}

        <!-- Interactive Move Nodes -->
        ${dotsSVG}
      </svg>
    `;
  }

  // --- RENDER ANCHOR SCREEN: STOCKFISH REPLAY ---
  function renderStockfishScreen() {
    const attempt = getState().attempts[0];
    const ev = attempt.events[activeEventIdx];
    const tm = computeTimeMachine(attempt);

    const badgeClass = ev.grade === 'brilliant' ? 'badge-brilliant'
      : ev.grade === 'blunder' ? 'badge-blunder'
      : ev.grade === 'inaccuracy' ? 'badge-inaccuracy' : 'badge-clean';

    const badgeLabel = ev.grade === 'brilliant' ? '!! BRILLIANT SKIP'
      : ev.grade === 'blunder' ? '?? EGO / TILT BLUNDER'
      : ev.grade === 'inaccuracy' ? '?! RUSH INACCURACY' : '★ CLEAN EXECUTION';

    const mins = Math.floor(ev.timeSec / 60);
    const secs = String(ev.timeSec % 60).padStart(2, '0');

    stageViewport.innerHTML = `
      <!-- TOP TELEMETRY STRIP -->
      <section class="kpi-strip">
        <div class="glass-l1"><div class="card-surface kpi-tile">
          <div class="eyebrow mono">ACTUAL MOCK SCORE</div>
          <div class="kpi-value mono">${tm.baseScore}<span style="font-size:15px; color:var(--ink-tertiary)"> / 300</span></div>
          <div class="kpi-sub mono">Est. ${tm.basePct}%ile · Moderate Shift</div>
        </div></div>

        <div class="glass-l1"><div class="card-surface kpi-tile">
          <div class="eyebrow mono">SIMULATED POTENTIAL</div>
          <div class="kpi-value mono delta-copper">${tm.simulatedScore}<span style="font-size:15px;"> (+${tm.recoveredMarks})</span></div>
          <div class="kpi-sub mono delta-positive">→ ${tm.simPct}%ile (+${tm.pctGain}%ile)</div>
        </div></div>

        <div class="glass-l1"><div class="card-surface kpi-tile">
          <div class="eyebrow mono">TIME RECOVERED</div>
          <div class="kpi-value mono">${tm.savedMinutes}m</div>
          <div class="kpi-sub">Unlocks ${tm.unlockedEasy} unvisited easy Qs</div>
        </div></div>

        <div class="glass-l1"><div class="card-surface kpi-tile">
          <div class="eyebrow mono">TILT CASCADE LOSS</div>
          <div class="kpi-value mono delta-negative">-13<span style="font-size:14px;"> pts</span></div>
          <div class="kpi-sub">Triggered at Min 84 (P-14)</div>
        </div></div>

        <div class="glass-l1"><div class="card-surface kpi-tile">
          <div class="eyebrow mono">ACTIVE PAPER</div>
          <div style="font-size:13.5px; font-weight:600; margin-top:8px;">${attempt.title}</div>
          <div class="kpi-sub mono">${attempt.date} · 180 MIN</div>
        </div></div>
      </section>

      <!-- CENTERPIECE: 180-MINUTE STOCKFISH EVALUATION SCRUBBER -->
      <section class="glass-l1">
        <div class="card-surface scrubber-panel">
          <div class="panel-head">
            <div>
              <div class="eyebrow mono">SIGNATURE INSTRUMENT · PLAYABLE 3-HOUR TIMELINE</div>
              <h2 class="panel-title">Exam Evaluation Trajectory & Cognitive ECG</h2>
            </div>
            <div class="legend-row mono">
              <span class="legend-item"><span class="legend-swatch" style="background:var(--brilliant)"></span>!! Brilliant Skip</span>
              <span class="legend-item"><span class="legend-swatch" style="background:var(--flow)"></span>Flow Hit</span>
              <span class="legend-item"><span class="legend-swatch" style="background:var(--friction)"></span>?! Rush</span>
              <span class="legend-item"><span class="legend-swatch" style="background:var(--tilt)"></span>?? Blunder / Tilt</span>
            </div>
          </div>

          <div class="ecg-svg-wrap" id="ecg-svg-container">
            ${buildStockfishSVG(attempt, activeEventIdx)}
          </div>

          <div class="timeline-controls">
            <div class="scrub-btn-group">
              <button class="btn-secondary mono" id="prev-move-btn" type="button">← PREV</button>
              <button class="btn-secondary mono" id="next-move-btn" type="button">NEXT →</button>
            </div>
            <input
              type="range"
              class="scrub-range"
              id="timeline-scrubber"
              min="0"
              max="${attempt.events.length - 1}"
              value="${activeEventIdx}"
              aria-label="Scrub exam timeline"
            />
            <div class="mono" style="font-size:12px; color:var(--ink-secondary);">
              EVENT <span class="accent-text">${activeEventIdx + 1}/${attempt.events.length}</span> · T+${ev.minute}m
            </div>
          </div>
        </div>
      </section>

      <!-- ASYMMETRIC AUTOPSY + TIME MACHINE GRID -->
      <section class="autopsy-grid">
        <!-- LEFT: SYNCHRONIZED MOVE INSPECTOR -->
        <div class="glass-l1">
          <div class="card-surface inspector-card">
            <div class="panel-head" style="margin-bottom:10px;">
              <div>
                <div class="eyebrow mono">${ev.qCode} · ${ev.subject.toUpperCase()} · ${ev.chapter}</div>
                <h2 class="panel-title">Move Autopsy @ Minute ${ev.minute}</h2>
              </div>
              <span class="move-badge mono ${badgeClass}">${badgeLabel}</span>
            </div>

            <div class="question-box">${renderMathHTML(ev.stem)}</div>

            <div class="telemetry-pills">
              <div class="t-pill">
                <div class="eyebrow mono">TIME SPENT</div>
                <div class="t-pill-val mono ${ev.timeSec > 150 ? 'delta-negative' : ''}">${mins}m ${secs}s</div>
              </div>
              <div class="t-pill">
                <div class="eyebrow mono">SCORE IMPACT</div>
                <div class="t-pill-val mono ${ev.marks > 0 ? 'delta-positive' : ev.marks < 0 ? 'delta-negative' : ''}">${ev.marks > 0 ? '+4' : ev.marks}</div>
              </div>
              <div class="t-pill">
                <div class="eyebrow mono">DOUBT SWITCHES</div>
                <div class="t-pill-val mono">${ev.switches}×</div>
              </div>
              <div class="t-pill">
                <div class="eyebrow mono">ECG STATE</div>
                <div class="t-pill-val mono" style="text-transform:uppercase;">${ev.ecgState}</div>
              </div>
            </div>

            <div class="diagnosis-split">
              <div class="diag-box">
                <div class="eyebrow mono">YOUR ROUGH-WORK / BEHAVIOR LOG</div>
                <p class="diag-text">${renderMathHTML(ev.roughNote)}</p>
              </div>
              <div class="diag-box root-wire">
                <div class="eyebrow mono accent-text">UPSTREAM ROOT NODE & OPENING MOVE</div>
                <div style="font-size:12.5px; font-weight:600; margin-top:4px;">${renderMathHTML(ev.rootNode)}</div>
                <p class="diag-text">${renderMathHTML(ev.openingMove)}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT: COUNTERFACTUAL PERCENTILE TIME MACHINE -->
        <div class="glass-l1">
          <div class="card-surface timemachine-card">
            <div class="eyebrow mono">COUNTERFACTUAL ENGINE</div>
            <h2 class="panel-title">Percentile Time Machine</h2>

            <div class="tm-score-compare">
              <div>
                <div class="eyebrow mono">ACTUAL</div>
                <div class="mono" style="font-size:24px; font-weight:700;">${tm.baseScore}</div>
                <div class="mono" style="font-size:11.5px; color:var(--ink-secondary);">${tm.basePct}%ile</div>
              </div>
              <div class="tm-arrow mono">→</div>
              <div style="text-align:right;">
                <div class="eyebrow mono accent-text">SIMULATED</div>
                <div class="mono delta-copper" style="font-size:24px; font-weight:700;">${tm.simulatedScore}</div>
                <div class="mono delta-positive" style="font-size:11.5px;">${tm.simPct}%ile (+${tm.pctGain})</div>
              </div>
            </div>

            <div class="tm-control-block">
              <div class="tm-control-head">
                <span>Hard Skip Ceiling (Ego-Trap Guard)</span>
                <span class="mono accent-text">${Math.floor(tmSkipCeilingSec / 60)}m ${String(tmSkipCeilingSec % 60).padStart(2, '0')}s</span>
              </div>
              <input
                type="range"
                class="scrub-range"
                id="tm-skip-slider"
                min="90"
                max="300"
                step="15"
                value="${tmSkipCeilingSec}"
              />
            </div>

            <label class="check-row">
              <div>
                <div style="font-size:13px; font-weight:500;">Eliminate Silly Rush Errors (&lt; 35s)</div>
                <div class="mono" style="font-size:11px; color:var(--ink-tertiary);">Forces 10s final sign/unit verify</div>
              </div>
              <input type="checkbox" id="tm-rush-check" ${tmCutRush ? 'checked' : ''} />
            </label>

            <label class="check-row">
              <div>
                <div style="font-size:13px; font-weight:500;">Break Tilt Cascades After Hard Traps</div>
                <div class="mono" style="font-size:11px; color:var(--ink-tertiary);">20s reset breath after skipping a trap</div>
              </div>
              <input type="checkbox" id="tm-tilt-check" ${tmCutTilt ? 'checked' : ''} />
            </label>

            <div class="tm-insight">
              <strong>Verdict:</strong> Without learning a single new chapter, enforcing a
              <span class="mono accent-text">${Math.floor(tmSkipCeilingSec / 60)}m ${String(tmSkipCeilingSec % 60).padStart(2, '0')}s</span>
              skip discipline recovers <strong class="mono">${tm.savedMinutes} min</strong>, unlocks
              <strong class="mono">${tm.unlockedEasy}</strong> unvisited easy questions, and jumps your rank trajectory by
              <strong class="mono delta-positive">+${tm.pctGain} percentile</strong>.
            </div>
          </div>
        </div>
      </section>
    `;

    // Bind Scrubber & SVG Click Events
    const scrubber = document.getElementById('timeline-scrubber');
    scrubber.addEventListener('input', (e) => {
      activeEventIdx = Number(e.target.value);
      SFX.playTick();
      renderStockfishScreen();
    });

    document.getElementById('prev-move-btn').addEventListener('click', () => {
      if (activeEventIdx > 0) {
        activeEventIdx--;
        SFX.playClick(540);
        renderStockfishScreen();
      }
    });

    document.getElementById('next-move-btn').addEventListener('click', () => {
      if (activeEventIdx < attempt.events.length - 1) {
        activeEventIdx++;
        SFX.playClick(680);
        renderStockfishScreen();
      }
    });

    document.querySelectorAll('.ecg-node').forEach(node => {
      node.addEventListener('click', () => {
        activeEventIdx = Number(node.dataset.idx);
        SFX.playClick(720);
        renderStockfishScreen();
      });
    });

    // Bind Time Machine Controls
    document.getElementById('tm-skip-slider').addEventListener('input', (e) => {
      tmSkipCeilingSec = Number(e.target.value);
      SFX.playTick();
      renderStockfishScreen();
    });

    document.getElementById('tm-rush-check').addEventListener('change', (e) => {
      tmCutRush = e.target.checked;
      SFX.playClick(640);
      renderStockfishScreen();
    });

    document.getElementById('tm-tilt-check').addEventListener('change', (e) => {
      tmCutTilt = e.target.checked;
      SFX.playClick(640);
      renderStockfishScreen();
    });
  }

  // --- RENDER ROUTER ---
  function renderRoute(route) {
    activeRoute = route;
    routeTitleEl.textContent = ROUTE_TITLES[route] || 'VECTRA OS';

    if (route === 'stockfish') {
      renderStockfishScreen();
      return;
    }

    // Clean architectural dock for Partitions 2–5
    const partitionMap = {
      arena: ['Partition 2', 'Clinical NTA CBT Engine, Pre-Flight Brain Ignition, Side-by-Side Rough Pad & Exam-Hall Pressure Simulator'],
      dojo: ['Partition 3', 'First-20-Seconds Opening Move Dojo (35 High-Level Pattern Openings in 12 Minutes)'],
      secondshot: ['Partition 3', 'Second Shot Hidden-Answer Skipped Elimination Arena'],
      circuit: ['Partition 4', 'Interactive Upstream Concept Circuit Board (Root Prerequisite Failure Tracing)'],
      ghosts: ['Partition 4', 'Parametric Living Ghost Error Vault + 3-7-21 Morning Drill Engine'],
      pyq: ['Partition 5', 'Topic-Wise PYQ Vault + 60-Second Offline Coaching OMR Bridge + Raw-Text/JSON Importer']
    };
    const [part, desc] = partitionMap[route];

    stageViewport.innerHTML = `
      <div class="glass-l1">
        <div class="card-surface partition-slot">
          <div class="eyebrow mono accent-text">MODULAR DOCK · ${part.toUpperCase()} READY</div>
          <h2 class="panel-title" style="font-size:22px; margin-top:6px;">${ROUTE_TITLES[route]}</h2>
          <p style="color:var(--ink-secondary); margin:12px 0 22px; line-height:1.6;">${desc}. This module connects directly into <code>VectraBrain</code> and inherits the exact Obsidian/Copper motion system established in Partition 1.</p>
          <button class="btn-copper" id="return-anchor-btn" type="button">Return to Live Stockfish Autopsy</button>
        </div>
      </div>
    `;
    document.getElementById('return-anchor-btn').addEventListener('click', () => {
      const firstBtn = railNav.querySelector('[data-route="stockfish"]');
      firstBtn.click();
    });
  }

  // --- EVENT LISTENERS: RAIL, PROFILE MODAL, FORMULA DRAWER, BACKUP ---
  railNav.querySelectorAll('.rail-item').forEach(btn => {
    btn.addEventListener('click', () => {
      railNav.querySelectorAll('.rail-item').forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      moveIndicator(btn);
      SFX.playClick(600);
      renderRoute(btn.dataset.route);
    });
  });

  // SFX Toggle
  document.getElementById('sfx-toggle-btn').addEventListener('click', () => {
    const next = !SFX.isEnabled();
    SFX.setEnabled(next);
    document.getElementById('sfx-state').textContent = next ? 'ON' : 'OFF';
    if (next) SFX.playClick(760);
  });

  // JSON Export
  document.getElementById('export-backup-btn').addEventListener('click', () => {
    SFX.playClick(700);
    exportJSON();
  });

  // Profile Modal
  const profileModal = document.getElementById('profile-modal');
  const openProfile = () => {
    const { profile } = getState();
    document.getElementById('input-name').value = profile.name;
    document.getElementById('input-year').value = profile.targetYear;
    document.getElementById('input-percentile').value = profile.targetPercentile;
    document.getElementById('input-institute').value = profile.institute;
    profileModal.classList.add('is-open');
    profileModal.setAttribute('aria-hidden', 'false');
    SFX.playClick(620);
  };
  const closeProfile = () => {
    profileModal.classList.remove('is-open');
    profileModal.setAttribute('aria-hidden', 'true');
  };

  document.getElementById('open-profile-btn').addEventListener('click', openProfile);
  document.getElementById('close-profile-btn').addEventListener('click', closeProfile);
  document.getElementById('cancel-profile-btn').addEventListener('click', closeProfile);
  profileModal.addEventListener('click', (e) => { if (e.target === profileModal) closeProfile(); });

  document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    updateState(s => {
      s.profile = {
        name: document.getElementById('input-name').value.trim() || 'JEE Aspirant',
        targetYear: document.getElementById('input-year').value,
        targetPercentile: document.getElementById('input-percentile').value.trim() || '99.50+',
        institute: document.getElementById('input-institute').value.trim()
      };
    });
    syncProfileUI();
    closeProfile();
    SFX.playClick(820);
  });

  // Formula Slide-Over Drawer + Keyboard Shortcut [F]
  const formulaDrawer = document.getElementById('formula-drawer');
  const toggleFormulaDrawer = (forceOpen) => {
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !formulaDrawer.classList.contains('is-open');
    if (shouldOpen) renderFormulaDrawer();
    formulaDrawer.classList.toggle('is-open', shouldOpen);
    formulaDrawer.setAttribute('aria-hidden', String(!shouldOpen));
    SFX.playClick(shouldOpen ? 680 : 480);
  };

  document.getElementById('formula-drawer-btn').addEventListener('click', () => toggleFormulaDrawer(true));
  document.getElementById('close-formula-btn').addEventListener('click', () => toggleFormulaDrawer(false));
  formulaDrawer.addEventListener('click', (e) => { if (e.target === formulaDrawer) toggleFormulaDrawer(false); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProfile();
      toggleFormulaDrawer(false);
    } else if (e.key.toLowerCase() === 'f' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      toggleFormulaDrawer();
    }
  });

  // Boot after KaTeX loads cleanly
  window.addEventListener('load', () => {
    syncProfileUI();
    moveIndicator(railNav.querySelector('.rail-item.is-active'));
    renderRoute('stockfish');
  });
})();