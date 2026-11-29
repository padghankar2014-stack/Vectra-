/* ==========================================================================
   VECTRA OS — CORE DATA BRAIN, KATEX RENDERER & WEB AUDIO TACTILE ENGINE
   ========================================================================== */

window.VectraBrain = (() => {
  const STORAGE_KEY = 'vectra_os_v41_state';

  // --- 1. TACTILE WEB AUDIO ENGINE (Motion Master §2.6 Law) ---
  // Starts strictly on first user gesture; routed masterGain(0.25) -> compressor -> destination
  const SFX = (() => {
    let ctx = null;
    let master = null;
    let enabled = true;

    function init() {
      if (!enabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = 0.25;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 12;
        comp.ratio.value = 4;
        comp.attack.value = 0.003;
        comp.release.value = 0.25;
        master.connect(comp);
        comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && ctx && ctx.state === 'running') ctx.suspend();
    });

    function playClick(freq = 620, duration = 0.032) {
      const c = init();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + duration);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + duration + 0.005);
    }

    function playTick() {
      playClick(980, 0.016);
    }

    function setEnabled(val) {
      enabled = Boolean(val);
    }

    return { playClick, playTick, setEnabled, isEnabled: () => enabled };
  })();

  // --- 2. ZERO-LEAK KATEX MATH PARSER (Never leaves raw $...$ in UI) ---
  function renderMathHTML(rawText) {
    if (!rawText) return '';
    const text = String(rawText);
    if (!window.katex) return text;

    // Parse block $$...$$ first, then inline $...$
    let html = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
      try {
        return window.katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false });
      } catch {
        return expr;
      }
    });

    html = html.replace(/\$([^$\n]+?)\$/g, (_, expr) => {
      try {
        return window.katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false });
      } catch {
        return expr;
      }
    });

    return html;
  }

  // --- 3. JEE MAIN PERCENTILE ESTIMATION CURVE (Moderate Shift Benchmark) ---
  function estimatePercentile(rawMarks, maxMarks = 300) {
    const scaled = (rawMarks / maxMarks) * 300;
    const curve = [
      [0, 12.0], [40, 62.5], [75, 84.2], [105, 92.4], [130, 95.8],
      [155, 97.6], [175, 98.65], [195, 99.22], [215, 99.61],
      [235, 99.83], [260, 99.94], [300, 99.998]
    ];
    if (scaled <= 0) return 12.0;
    if (scaled >= 300) return 99.998;
    for (let i = 0; i < curve.length - 1; i++) {
      const [m1, p1] = curve[i];
      const [m2, p2] = curve[i + 1];
      if (scaled >= m1 && scaled <= m2) {
        const t = (scaled - m1) / (m2 - m1);
        return Number((p1 + t * (p2 - p1)).toFixed(2));
      }
    }
    return 95.0;
  }

  // --- 4. SEED DATA: REALISTIC 180-MIN MOCK TELEMETRY + FORMULA STARTER ---
  const SEED_STATE = {
    profile: {
      name: 'Rushikesh Padghankar',
      targetYear: '2028',
      targetPercentile: '99.50+',
      institute: 'PW Vidyapeeth'
    },
    attempts: [
      {
        id: 'mock-jee-main-01',
        title: 'JEE Main Full Simulator #01 (Moderate Shift)',
        date: '2026-11-22',
        maxMarks: 300,
        durationMin: 180,
        unvisitedEasyCount: 5,
        events: [
          {
            idx: 1, qCode: 'C-01', subject: 'Chemistry', chapter: 'Chemical Bonding',
            minute: 4, timeSec: 52, status: 'correct', marks: 4, switches: 0,
            grade: 'clean', ecgState: 'flow', rootNode: 'VSEPR Lone-Pair Repulsion',
            stem: 'The hybridisation and shape of $\\text{XeF}_4$ are respectively:',
            openingMove: 'Count valence $e^-$ on Xe ($8$), form $4$ bonds $\\rightarrow 2$ lone pairs $\\rightarrow sp^3d^2$ square planar.',
            roughNote: 'Steric = 4 BP + 2 LP = 6 -> Square planar. Locked in 52s.'
          },
          {
            idx: 2, qCode: 'C-04', subject: 'Chemistry', chapter: 'Thermodynamics',
            minute: 12, timeSec: 78, status: 'correct', marks: 4, switches: 0,
            grade: 'clean', ecgState: 'flow', rootNode: 'First Law Sign Convention',
            stem: 'For an isothermal reversible expansion of $2\\text{ mol}$ ideal gas at $300\\text{ K}$ from $2\\text{ L}$ to $20\\text{ L}$, $\\Delta U$ and $w$ are:',
            openingMove: 'Isothermal ideal gas $\\Rightarrow \\Delta U = 0$ immediately; compute $w = -2.303 nRT\\log(V_2/V_1)$.',
            roughNote: 'ΔU=0 eliminated 2 options instantly. Clean hit.'
          },
          {
            idx: 3, qCode: 'C-11', subject: 'Chemistry', chapter: 'Chemical Equilibrium',
            minute: 24, timeSec: 28, status: 'wrong', marks: -1, switches: 0,
            grade: 'inaccuracy', ecgState: 'friction', rootNode: 'Stoichiometric Power in $K_p$',
            stem: 'If $K_p$ for $\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3$ is $K$, then $K_p$ for $\\frac{1}{2}\\text{N}_2 + \\frac{3}{2}\\text{H}_2 \\rightleftharpoons \\text{NH}_3$ is:',
            openingMove: 'Halving equation coefficients raises equilibrium constant to power $1/2$: $K' = \\sqrt{K}$.',
            roughNote: 'RUSH ERROR (28s): Divided K by 2 instead of taking √K.'
          },
          {
            idx: 4, qCode: 'P-02', subject: 'Physics', chapter: 'Kinematics',
            minute: 46, timeSec: 65, status: 'correct', marks: 4, switches: 0,
            grade: 'clean', ecgState: 'flow', rootNode: 'Relative Velocity Frame Shift',
            stem: 'A projectile is fired at angle $\\theta$ with speed $u$. Its radius of curvature at the highest point is:',
            openingMove: 'At top point, $v = u\\cos\\theta$ and $a_\\perp = g \\Rightarrow R = \\frac{v^2}{a_\\perp} = \\frac{u^2\\cos^2\\theta}{g}$.',
            roughNote: 'Direct centripetal relation. Zero oscillation.'
          },
          {
            idx: 5, qCode: 'P-09', subject: 'Physics', chapter: 'Rotational Motion',
            minute: 62, timeSec: 26, status: 'skipped', marks: 0, switches: 0,
            grade: 'brilliant', ecgState: 'flow', rootNode: 'Instantaneous Axis of Rotation',
            stem: 'A non-uniform hollow cone of semi-vertical angle $30^\\circ$ rolls on an inclined rough plank accelerating at $a_0$...',
            openingMove: 'Recognized 4-variable constraint coupling trap inside 26 seconds — strategic skip preserved 6 minutes.',
            roughNote: 'BRILLIANT SKIP (!!): Marked for Round 3 only. Protected momentum.'
          },
          {
            idx: 6, qCode: 'P-14', subject: 'Physics', chapter: 'Electrostatics',
            minute: 84, timeSec: 342, status: 'wrong', marks: -1, switches: 3,
            grade: 'blunder', ecgState: 'tilt', rootNode: 'Gauss Law Symmetry & Vector Decomposition',
            stem: 'A point charge $q$ sits at distance $d/2$ above the center of a square of side $d$. Find the flux through one triangular half.',
            openingMove: 'Complete a symmetric cube of side $d$ enclosing $q$: full face flux is $\\frac{q}{6\\varepsilon_0}$, half is $\\frac{q}{12\\varepsilon_0}$.',
            roughNote: 'EGO TRAP (5m 42s): Tried direct surface integration instead of cube symmetry. Switched B→C→D, lost -1 and triggered tilt.'
          },
          {
            idx: 7, qCode: 'P-15', subject: 'Physics', chapter: 'Current Electricity',
            minute: 88, timeSec: 31, status: 'wrong', marks: -1, switches: 1,
            grade: 'blunder', ecgState: 'tilt', rootNode: 'Wheatstone Bridge Symmetry',
            stem: 'Five resistors of $6\\ \\Omega$ each form a balanced bridge connected across $12\\text{ V}$. Current drawn from the battery is:',
            openingMove: 'Middle $6\\ \\Omega$ carries zero current $\\Rightarrow R_{\\text{eq}} = 6\\ \\Omega \\Rightarrow I = 2\\text{ A}$.',
            roughNote: 'TILT CASCADE: Still rattled from P-14; rushed in 31s and wrote 4 A.'
          },
          {
            idx: 8, qCode: 'P-16', subject: 'Physics', chapter: 'Modern Physics',
            minute: 92, timeSec: 34, status: 'wrong', marks: -1, switches: 0,
            grade: 'inaccuracy', ecgState: 'tilt', rootNode: 'Photoelectric Unit Conversion ($hc$)',
            stem: 'Light of wavelength $310\\text{ nm}$ strikes metal with work function $2.2\\text{ eV}$. Maximum kinetic energy of photoelectrons is:',
            openingMove: 'Use $E = \\frac{1240}{310} = 4.0\\text{ eV} \\Rightarrow K_{\\max} = 4.0 - 2.2 = 1.8\\text{ eV}$.',
            roughNote: 'TILT CASCADE: Subtracted 2.2 from 3.1 instead of 4.0.'
          },
          {
            idx: 9, qCode: 'M-03', subject: 'Mathematics', chapter: 'Quadratic Equations',
            minute: 118, timeSec: 112, status: 'correct', marks: 4, switches: 0,
            grade: 'clean', ecgState: 'flow', rootNode: 'Location of Roots ($a \\cdot f(k) < 0$)',
            stem: 'The value of $a$ for which $x^2 - 2ax + a^2 - 1 = 0$ has both roots strictly between $-2$ and $4$ is:',
            openingMove: 'Factor directly into $(x - (a-1))(x - (a+1)) = 0 \\Rightarrow -2 < a-1$ and $a+1 < 4 \\Rightarrow a \\in (-1, 3)$.',
            roughNote: 'Regained calm in Hour 2. Factoring beat discriminant grind.'
          },
          {
            idx: 10, qCode: 'M-11', subject: 'Mathematics', chapter: 'Definite Integration',
            minute: 146, timeSec: 295, status: 'wrong', marks: -1, switches: 2,
            grade: 'blunder', ecgState: 'tilt', rootNode: "King's Property Substitution",
            stem: 'Evaluate $I = \\int_0^{\\pi/2} \\frac{\\sin^{2026} x}{\\sin^{2026} x + \\cos^{2026} x}\\,dx$.',
            openingMove: "Apply King's property $x \\to \\frac{\\pi}{2} - x$, add $2I = \\int_0^{\\pi/2} 1\\,dx \\Rightarrow I = \\frac{\\pi}{4}$.",
            roughNote: 'EGO TRAP (4m 55s): Overcomplicated with Weierstrass substitution; forgot King property.'
          },
          {
            idx: 11, qCode: 'M-17', subject: 'Mathematics', chapter: 'Vectors & 3D',
            minute: 168, timeSec: 124, status: 'correct', marks: 4, switches: 0,
            grade: 'clean', ecgState: 'flow', rootNode: 'Shortest Distance Between Skew Lines',
            stem: 'If $|\\vec{a}| = 3, |\\vec{b}| = 4$ and $|\\vec{a} + \\vec{b}| = 5$, then $|\\vec{a} - \\vec{b}|$ equals:',
            openingMove: 'Parallelogram law: $|\\vec{a}+\\vec{b}|^2 + |\\vec{a}-\\vec{b}|^2 = 2(|\\vec{a}|^2 + |\\vec{b}|^2) \\Rightarrow |\\vec{a}-\\vec{b}| = 5$.',
            roughNote: 'Clean finish in final 15 minutes.'
          }
        ],
        // Baseline full-paper aggregates for realistic 300-mark percentile simulation
        baseRawScore: 158,
        baseCorrect: 43,
        baseWrong: 14,
        baseSkipped: 18
      }
    ],
    formulas: [
      { subject: 'Physics', chapter: 'Optics', title: 'Lens Maker Formula', math: '$$\\frac{1}{f} = (\\mu - 1)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right)$$', note: 'Valid for thin lenses in air; replace $\\mu$ with $\\mu_{\\text{lens}}/\\mu_{\\text{med}}$ inside liquid.' },
      { subject: 'Physics', chapter: 'Modern Physics', title: 'Photon Energy Shortcut', math: '$$E(\\text{eV}) = \\frac{1240}{\\lambda(\\text{nm})}$$', note: 'Use $hc = 1240\\ \\text{eV}\\cdot\\text{nm}$ to skip SI power-of-10 traps.' },
      { subject: 'Chemistry', chapter: 'Electrochemistry', title: 'Nernst Equation at 298 K', math: '$$E_{\\text{cell}} = E^\\circ_{\\text{cell}} - \\frac{0.0591}{n}\\log Q$$', note: 'At equilibrium $E_{\\text{cell}} = 0$ and $Q = K_c$.' },
      { subject: 'Mathematics', chapter: 'Definite Integration', title: "King's Property", math: '$$\\int_a^b f(x)\\,dx = \\int_a^b f(a+b-x)\\,dx$$', note: 'First opening move whenever symmetric trig powers appear in denominator.' }
    ]
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        save(SEED_STATE);
        return structuredClone(SEED_STATE);
      }
      return JSON.parse(raw);
    } catch {
      return structuredClone(SEED_STATE);
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('VECTRA persistence error:', err);
    }
  }

  let state = load();

  return {
    getState: () => state,
    updateState: (mutator) => {
      mutator(state);
      save(state);
    },
    exportJSON: () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vectra-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    renderMathHTML,
    estimatePercentile,
    SFX
  };
})();