/* ==========================================================================
   LFT Landing Page Interactivity
   - Live Liquid Glass Theme & Accent Switcher (+ Long-Press Split Matching)
   - Community Feature Board (Upvote, Submit Own Ideas, Duplicate Finder, Comments, Filter/Sort)
   - Interactive Hero Phone Simulator + PR Confetti + Walking Kettle Canvas Mascot
   - Symmetric Olympic Plate Calculator + Fuzzy Alias Search + Waitlist Capture
   ========================================================================== */

(function () {
  'use strict';

  /* ── 1. PALETTES & ACCENTS (Mirrors lib/core/theme.dart) ── */
  const THEMES = [
    { id: 'midnight', name: 'Midnight', bg: '#09090B', orb: '#FFB6C1', light: false },
    { id: 'noir',     name: 'Noir',     bg: '#101010', orb: '#6F879C', light: false },
    { id: 'blush',    name: 'Blush',    bg: '#FFF6F8', orb: '#FF96C2', light: true  },
    { id: 'forest',   name: 'Forest',   bg: '#0B110E', orb: '#2F7D5B', light: false },
    { id: 'ocean',    name: 'Ocean',    bg: '#070B14', orb: '#2E6BFF', light: false },
    { id: 'ember',    name: 'Ember',    bg: '#120A0A', orb: '#FF6B3D', light: false },
  ];

  const ACCENTS = [
    { id: 'pink',     name: 'Baby Pink', hex: '#FFB6C1' },
    { id: 'beige',    name: 'Beige',     hex: '#E3C9A6' },
    { id: 'wine',     name: 'Wine',      hex: '#9E2B4A' },
    { id: 'blue',     name: 'Baby Blue', hex: '#89CFF0' },
    { id: 'red',      name: 'Red',       hex: '#FF3B30' },
    { id: 'sage',     name: 'Sage',      hex: '#9CAF88' },
    { id: 'lavender', name: 'Lavender',  hex: '#C3B1E1' },
    { id: 'mint',     name: 'Mint',      hex: '#8EDCC0' },
    { id: 'sunset',   name: 'Sunset',    hex: '#FF9F68' },
    { id: 'gold',     name: 'Gold',      hex: '#D9B44A' },
  ];

  const APPEARANCE_KEY = 'lft_landing_appearance_v1';
  let appearance = {
    theme: 'midnight',
    accentHex: '#FFB6C1',
    splitsMatchAccent: false,
  };

  try {
    const savedApp = JSON.parse(localStorage.getItem(APPEARANCE_KEY) || 'null');
    if (savedApp && savedApp.theme && savedApp.accentHex) {
      appearance = { ...appearance, ...savedApp };
    }
  } catch (_) {}

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [h * 360, s, l];
  }

  function hslToCss(h, s, l) {
    return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }

  function relativeLuminance(r, g, b) {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function applyAppearance() {
    const t = THEMES.find((x) => x.id === appearance.theme) || THEMES[0];
    const [r, g, b] = hexToRgb(appearance.accentHex);
    const lum = relativeLuminance(r, g, b);
    const onAccent = lum > 0.45 ? '#1F1A1D' : '#FFFFFF';

    let accentInk = appearance.accentHex;
    if (t.light) {
      const [h, s, l] = rgbToHsl(r, g, b);
      if (l > 0.50) {
        accentInk = hslToCss(h, Math.min(1, s + 0.14), 0.44);
      }
    }

    const root = document.documentElement;
    root.setAttribute('data-theme', t.id);
    root.style.setProperty('--accent', appearance.accentHex);
    root.style.setProperty('--accent-rgb', `${r}, ${g}, ${b}`);
    root.style.setProperty('--accent-ink', accentInk);
    root.style.setProperty('--on-accent', onAccent);

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', t.bg);

    const themeLbl = document.getElementById('active-theme-label');
    if (themeLbl) themeLbl.textContent = t.name;

    // Update long-press hint & split cards
    const splitHint = document.getElementById('popover-split-hint');
    if (splitHint) {
      splitHint.textContent = appearance.splitsMatchAccent
        ? '✓ Splits match accent'
        : 'Long-press: splits match';
      splitHint.classList.toggle('matched', appearance.splitsMatchAccent);
    }

    const splitToggleBtn = document.getElementById('sim-split-color-toggle');
    if (splitToggleBtn) {
      splitToggleBtn.classList.toggle('active', appearance.splitsMatchAccent);
      splitToggleBtn.textContent = appearance.splitsMatchAccent ? '✓ Accent matched' : 'Match accent';
    }

    document.querySelectorAll('.sim-split-card').forEach((card) => {
      const c = appearance.splitsMatchAccent
        ? appearance.accentHex
        : card.getAttribute('data-default-color');
      card.style.setProperty('--split-c', c);
    });

    // Update selected classes in theme & accent grids
    document.querySelectorAll('[data-theme-pick]').forEach((el) => {
      el.classList.toggle('selected', el.getAttribute('data-theme-pick') === t.id);
      el.classList.toggle('active', el.getAttribute('data-theme-pick') === t.id);
    });
    document.querySelectorAll('[data-accent-pick]').forEach((el) => {
      el.classList.toggle(
        'selected',
        el.getAttribute('data-accent-pick').toUpperCase() === appearance.accentHex.toUpperCase()
      );
    });

    try {
      localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance));
    } catch (_) {}
  }

  function initThemeControls() {
    const themeGrid = document.getElementById('theme-grid');
    const accentGrid = document.getElementById('accent-grid');
    const quickThemes = document.getElementById('hero-quick-themes');
    const trigger = document.getElementById('theme-trigger');
    const popover = document.getElementById('theme-popover');

    if (themeGrid) {
      THEMES.forEach((t) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-tile-btn';
        btn.setAttribute('data-theme-pick', t.id);
        btn.style.background = t.bg;
        btn.style.color = t.light ? '#2B2327' : '#F5F5F7';
        btn.innerHTML = `
          <span class="swatch-dot" style="background:${t.orb};box-shadow:0 0 8px ${t.orb}"></span>
          <span class="theme-tile-name">${t.name}</span>
        `;
        btn.addEventListener('click', () => {
          appearance.theme = t.id;
          applyAppearance();
        });
        themeGrid.appendChild(btn);
      });
    }

    if (quickThemes) {
      ['midnight', 'noir', 'blush', 'ocean', 'ember'].forEach((id) => {
        const t = THEMES.find((x) => x.id === id);
        if (!t) return;
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'glass-chip';
        pill.setAttribute('data-theme-pick', t.id);
        pill.innerHTML = `<span class="swatch-dot" style="background:${t.orb};box-shadow:none"></span>${t.name}`;
        pill.addEventListener('click', () => {
          appearance.theme = t.id;
          applyAppearance();
        });
        quickThemes.appendChild(pill);
      });
    }

    if (accentGrid) {
      ACCENTS.forEach((a) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'accent-swatch-btn';
        btn.setAttribute('data-accent-pick', a.hex);
        btn.title = `${a.name} — Long-press to match splits`;
        btn.innerHTML = `
          <span class="accent-circle" style="background:${a.hex}"></span>
          <span class="accent-name">${a.name.split(' ').pop()}</span>
        `;

        let pressTimer = null;
        let longPressed = false;

        const startPress = () => {
          longPressed = false;
          clearTimeout(pressTimer);
          pressTimer = setTimeout(() => {
            longPressed = true;
            const sameActive =
              appearance.accentHex.toUpperCase() === a.hex.toUpperCase() &&
              appearance.splitsMatchAccent;
            appearance.accentHex = a.hex;
            appearance.splitsMatchAccent = !sameActive;
            applyAppearance();
          }, 460);
        };

        const cancelPress = () => clearTimeout(pressTimer);

        btn.addEventListener('pointerdown', startPress);
        btn.addEventListener('pointerup', cancelPress);
        btn.addEventListener('pointerleave', cancelPress);
        btn.addEventListener('pointercancel', cancelPress);
        btn.addEventListener('contextmenu', (e) => e.preventDefault());

        btn.addEventListener('click', () => {
          if (longPressed) return;
          appearance.accentHex = a.hex;
          applyAppearance();
        });

        accentGrid.appendChild(btn);
      });
    }

    if (trigger && popover) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = popover.hasAttribute('hidden');
        if (open) {
          popover.removeAttribute('hidden');
          trigger.setAttribute('aria-expanded', 'true');
        } else {
          popover.setAttribute('hidden', '');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('click', (e) => {
        if (!popover.hasAttribute('hidden') && !popover.contains(e.target) && e.target !== trigger) {
          popover.setAttribute('hidden', '');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const splitToggleBtn = document.getElementById('sim-split-color-toggle');
    if (splitToggleBtn) {
      splitToggleBtn.addEventListener('click', () => {
        appearance.splitsMatchAccent = !appearance.splitsMatchAccent;
        applyAppearance();
      });
    }

    applyAppearance();
  }

  /* ── 2. ★ COMMUNITY FEATURE BOARD & ROADMAP ── */
  const BOARD_KEY = 'lft_feature_board_v1';

  const SEED_FEATURES = [
    {
      id: 'feat_watch',
      title: 'Wear OS & Apple Watch wrist companion (log sets + rest buzz)',
      desc: 'Glance at remaining rest seconds on my wrist, feel a tap when rest finishes, and confirm the current set without taking my phone off the gym floor.',
      category: 'Platforms & Sync',
      status: 'in-progress',
      votes: 142,
      author: 'Mikko · Upper/Lower',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 9,
      own: false,
      comments: [
        {
          author: 'Waltteri · WLTR',
          founder: true,
          text: 'Prototyping the rest countdown & quick set check right now! Watch haptics between heavy squats feel awesome.',
        },
        {
          author: 'Joonas K.',
          founder: false,
          text: 'Instant day-one Pro upgrade for me once Wear OS lands.',
        },
      ],
    },
    {
      id: 'feat_ios_live',
      title: 'iOS release + Dynamic Island / Live Activity rest timer',
      desc: 'Bring LFT to iPhone with the live rest timer and current exercise weight/reps pinned directly in Dynamic Island and on the iOS Lock Screen.',
      category: 'Platforms & Sync',
      status: 'in-progress',
      votes: 128,
      author: 'Sofia · Blush theme fan',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 12,
      own: false,
      comments: [
        {
          author: 'Waltteri · WLTR',
          founder: true,
          text: 'Flutter iOS build is already running cleanly — join the TestFlight waitlist at the top of the page for first wave invites!',
        },
      ],
    },
    {
      id: 'feat_set_tags',
      title: 'Warm-up, Drop-set, Myo-rep & Failure (RPE / RIR) set tags',
      desc: 'Tap the set number badge to mark a set as W (warm-up excluded from working volume), D (drop-set), or log optional RIR 0–3 without cluttering Focus view.',
      category: 'Workout Flow',
      status: 'planned',
      votes: 94,
      author: 'Roope · Hypertrophy',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      own: false,
      comments: [
        {
          author: 'Waltteri · WLTR',
          founder: true,
          text: 'Love keeping it hidden behind a single tap on the set pill so Focus mode stays ultra clean. Scheduled next!',
        },
      ],
    },
    {
      id: 'feat_health_connect',
      title: 'Health Connect & Apple Health two-way body weight & workout sync',
      desc: 'Automatically pull morning smart-scale weight into Body tab and write finished strength & cardio sessions to Health Connect.',
      category: 'Platforms & Sync',
      status: 'planned',
      votes: 81,
      author: 'Laura · 4×/wk',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 6,
      own: false,
      comments: [],
    },
    {
      id: 'feat_kettle_hats',
      title: 'Unlockable Kettle hats & gym accessories from milestones',
      desc: 'Let Kettle unlock a tiny headband at 4-week streak, lifting belt at 100 workouts, or winter beanie without ever charging microtransactions.',
      category: 'Widgets & Kettle',
      status: 'planned',
      votes: 76,
      author: 'Emma · Baby Pink Kettle',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
      own: false,
      comments: [
        {
          author: 'Waltteri · WLTR',
          founder: true,
          text: 'Zero microtransactions ever — tying tiny Kettle headbands to real lifting badges is 100% happening.',
        },
      ],
    },
    {
      id: 'feat_transparent_sticker',
      title: 'Transparent PNG workout overlay sticker for Instagram / TikTok',
      desc: 'Export workout recap + PR badge with a transparent background in Share Studio so we can slap it cleanly over gym videos.',
      category: 'Analytics & PRs',
      status: 'planned',
      votes: 63,
      author: 'Daniel · PPL',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
      own: false,
      comments: [],
    },
    {
      id: 'feat_barcode_fineli',
      title: 'Fast barcode scanner + Fineli Nordic staple foods in Nutrition',
      desc: 'Point camera at quark, skyr, oats, or protein bars for 1-second macro logging alongside the Open Food Facts search.',
      category: 'Nutrition & Body',
      status: 'review',
      votes: 52,
      author: 'Veeti · Cut phase',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      own: false,
      comments: [],
    },
    {
      id: 'feat_muscle_heatmap',
      title: 'Weekly anatomical muscle recovery & volume heatmap',
      desc: 'Visual front/back muscle glow showing which muscle groups are fresh vs. heavily trained over the last 7 days.',
      category: 'Analytics & PRs',
      status: 'review',
      votes: 47,
      author: 'Sami · Full Body',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
      own: false,
      comments: [],
    },
    {
      id: 'feat_split_accent_hold',
      title: 'Long-press any Accent colour to tint Push / Pull / Legs split cards',
      desc: 'Hold down any accent swatch in Settings → Appearance so all split cards match my aesthetic in one gesture.',
      category: 'Widgets & Kettle',
      status: 'shipped',
      votes: 69,
      author: 'Sonja · Blush aesthetic',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 14,
      own: false,
      comments: [
        {
          author: 'Waltteri · WLTR',
          founder: true,
          text: 'Shipped! Long-press any accent in Settings → Appearance (you can even test it in the Theme picker at the top of this page!).',
        },
      ],
    },
    {
      id: 'feat_lft_rewind',
      title: 'LFT Rewind — monthly Spotify-Wrapped style lifting story',
      desc: 'End-of-month animated story recap showing top exercise, PR breakthroughs, total tonnage lifted, and lifter archetype poster.',
      category: 'Analytics & PRs',
      status: 'shipped',
      votes: 115,
      author: 'Oskari · Powerbuilding',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20,
      own: false,
      comments: [],
    },
    {
      id: 'feat_hevy_strong_csv',
      title: 'Lossless 1-tap CSV import from Hevy & Strong',
      desc: 'Switch to LFT without losing years of workout logs, notes, or personal records.',
      category: 'Platforms & Sync',
      status: 'shipped',
      votes: 108,
      author: ' Niko · 4 yrs in Strong',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 25,
      own: false,
      comments: [],
    },
  ];

  const STATUS_META = {
    'in-progress': { label: 'In Progress', cls: 'status-in-progress' },
    'planned':     { label: 'Planned',     cls: 'status-planned' },
    'review':      { label: 'Under Review',cls: 'status-review' },
    'shipped':     { label: 'Shipped ✓',   cls: 'status-shipped' },
  };

  let boardState = {
    items: SEED_FEATURES,
    votedIds: [],
  };

  let uiFilter = {
    status: 'all',
    category: 'all',
    search: '',
    sort: 'votes',
    openThreads: {},
    justAddedId: null,
  };

  /* ── 2b. SHARED BOARD BACKEND (Firebase Firestore + Auth). Off until landing/firebase-config.js is filled in. ── */
  const FB_CFG = window.LFT_FIREBASE || {};
  const CLOUD = Boolean(FB_CFG.apiKey && FB_CFG.projectId);
  const ADMIN_EMAIL = 'hamalainenwaltteri@gmail.com';
  const cloud = { uid: null, email: null, isAdmin: false, db: null, auth: null, fs: null, au: null, comments: {}, voteChecked: new Set(), err: '' };

  function cloudAuthorName() {
    const v = (document.getElementById('feat-author')?.value || '').trim();
    return cloud.isAdmin ? 'Waltteri · WLTR' : v || 'Community Lifter';
  }

  function cloudMsg(text, ok) {
    const el = document.getElementById('composer-status');
    if (!el) return;
    el.removeAttribute('hidden');
    el.style.color = ok ? 'var(--success)' : 'var(--danger)';
    el.textContent = text;
    clearTimeout(cloudMsg.t);
    cloudMsg.t = setTimeout(() => el.setAttribute('hidden', ''), 5000);
  }

  function updateAdminUi() {
    document.body.classList.toggle('is-admin', cloud.isAdmin);
    const card = document.querySelector('.composer-card');
    const loginLink = document.getElementById('admin-login');
    if (loginLink) loginLink.textContent = cloud.isAdmin ? 'Admin: sign out' : 'Admin';
    if (!card) return;
    let bar = document.getElementById('admin-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'admin-bar';
      bar.className = 'admin-bar';
      bar.hidden = true;
      bar.innerHTML = '<strong>Admin mode</strong><span>You can delete anything, change status and reply as Founder.</span>' +
        '<div class="admin-bar-row"><button type="button" class="btn-glass btn-sm" id="admin-seed">Load starter roadmap</button></div>';
      card.insertBefore(bar, card.firstChild);
      bar.querySelector('#admin-seed').addEventListener('click', cloudSeedRoadmap);
      const grp = document.createElement('div');
      grp.className = 'field-group';
      grp.id = 'admin-status-group';
      grp.hidden = true;
      grp.innerHTML = '<label for="admin-status">Status (admin)</label><select id="admin-status" class="board-select">' +
        '<option value="review">Under Review</option><option value="planned">Planned</option>' +
        '<option value="in-progress">In Progress</option><option value="shipped">Shipped ✓</option></select>';
      const submit = card.querySelector('.composer-submit');
      submit.parentNode.insertBefore(grp, submit);
    }
    bar.hidden = !cloud.isAdmin;
    document.getElementById('admin-status-group').hidden = !cloud.isAdmin;
  }

  async function initCloud() {
    const base = 'https://www.gstatic.com/firebasejs/10.14.1/';
    try {
      const [appM, authM, fsM] = await Promise.all([
        import(base + 'firebase-app.js'),
        import(base + 'firebase-auth.js'),
        import(base + 'firebase-firestore.js'),
      ]);
      const app = appM.initializeApp(FB_CFG);
      cloud.auth = authM.getAuth(app);
      cloud.au = authM;
      cloud.fs = fsM;
      cloud.db = fsM.getFirestore(app);

      authM.onAuthStateChanged(cloud.auth, (u) => {
        cloud.uid = u ? u.uid : null;
        cloud.email = u ? u.email : null;
        cloud.isAdmin = Boolean(u && u.email === ADMIN_EMAIL && u.emailVerified);
        cloud.voteChecked = new Set();
        boardState.votedIds = [];
        boardState.items.forEach((it) => { it.own = it.ownerUid === cloud.uid; });
        updateAdminUi();
        cloudCheckVotes();
        renderBoard();
      });
      if (!cloud.auth.currentUser) await authM.signInAnonymously(cloud.auth);

      fsM.onSnapshot(fsM.collection(cloud.db, 'ideas'), (snap) => {
        boardState.items = snap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            title: x.title || '',
            desc: x.desc || '',
            category: x.category || 'Workout Flow',
            status: x.status || 'review',
            votes: Number(x.votes) || 0,
            author: x.author || '',
            ownerUid: x.ownerUid || '',
            own: x.ownerUid === cloud.uid,
            createdAt: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : Date.now(),
            comments: cloud.comments[d.id] || [],
          };
        });
        cloudCheckVotes();
        renderBoard();
      }, (err) => { cloud.err = err.message; cloudMsg('Board offline: ' + err.message, false); });

      fsM.onSnapshot(fsM.collectionGroup(cloud.db, 'comments'), (snap) => {
        const by = {};
        snap.docs.forEach((d) => {
          const x = d.data();
          const ideaId = d.ref.parent.parent.id;
          (by[ideaId] = by[ideaId] || []).push({
            id: d.id, author: x.author, text: x.text, founder: Boolean(x.founder),
            t: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : Date.now(),
          });
        });
        Object.values(by).forEach((a) => a.sort((m, n) => m.t - n.t));
        cloud.comments = by;
        boardState.items.forEach((it) => { it.comments = by[it.id] || []; });
        renderBoard();
      });
    } catch (e) {
      cloud.err = String(e && e.message || e);
      cloudMsg('Could not connect the board: ' + cloud.err, false);
    }
  }

  async function cloudCheckVotes() {
    if (!cloud.db || !cloud.uid) return;
    const { doc, getDoc } = cloud.fs;
    const uid = cloud.uid;
    const todo = boardState.items.filter((it) => !cloud.voteChecked.has(it.id));
    if (!todo.length) return;
    todo.forEach((it) => cloud.voteChecked.add(it.id));
    await Promise.all(todo.map(async (it) => {
      try {
        const s = await getDoc(doc(cloud.db, 'ideas', it.id, 'votes', uid));
        if (s.exists() && !boardState.votedIds.includes(it.id)) boardState.votedIds.push(it.id);
      } catch (_) {}
    }));
    if (cloud.uid === uid) renderBoard();
  }

  async function cloudVote(id) {
    if (!cloud.db || !cloud.uid) { cloudMsg('Still connecting, try again in a second.', false); return; }
    const { doc, writeBatch, increment, serverTimestamp } = cloud.fs;
    const uid = cloud.uid;
    const iRef = doc(cloud.db, 'ideas', id);
    const vRef = doc(cloud.db, 'ideas', id, 'votes', uid);
    const had = hasVoted(id);
    const item = boardState.items.find((x) => x.id === id);
    if (item) item.votes = Math.max(0, item.votes + (had ? -1 : 1));
    boardState.votedIds = had ? boardState.votedIds.filter((v) => v !== id) : boardState.votedIds.concat(id);
    renderBoard();
    try {
      const b = writeBatch(cloud.db);
      if (had) { b.delete(vRef); b.update(iRef, { votes: increment(-1) }); }
      else { b.set(vRef, { uid, createdAt: serverTimestamp() }); b.update(iRef, { votes: increment(1) }); }
      await b.commit();
    } catch (e) {
      cloudMsg('Vote failed: ' + e.message, false);
    }
  }

  async function cloudSubmit({ title, desc, author, category }) {
    if (!cloud.db || !cloud.uid) return 'Still connecting, try again in a second.';
    const { doc, collection, writeBatch, serverTimestamp } = cloud.fs;
    const uid = cloud.uid;
    try {
      const b = writeBatch(cloud.db);
      if (cloud.isAdmin) {
        const ref = doc(collection(cloud.db, 'ideas'));
        const status = document.getElementById('admin-status')?.value || 'review';
        b.set(ref, { title, desc, category, status, votes: 0, author: 'Waltteri · WLTR', ownerUid: uid, createdAt: serverTimestamp() });
      } else {
        if (boardState.items.some((it) => it.ownerUid === uid)) {
          return 'You already have an idea on the board. Delete it first to post a new one.';
        }
        b.set(doc(cloud.db, 'ideas', uid), { title, desc, category, status: 'review', votes: 1, author, ownerUid: uid, createdAt: serverTimestamp() });
        b.set(doc(cloud.db, 'ideas', uid, 'votes', uid), { uid, createdAt: serverTimestamp() });
      }
      await b.commit();
      return null;
    } catch (e) {
      return e.code === 'permission-denied' ? 'Not allowed (one idea per person, or the board rules block this).' : e.message;
    }
  }

  async function cloudDeleteIdea(id) {
    if (!cloud.db) return;
    const { doc, collection, getDocs, writeBatch } = cloud.fs;
    try {
      const [vs, cs] = await Promise.all([
        getDocs(collection(cloud.db, 'ideas', id, 'votes')),
        getDocs(collection(cloud.db, 'ideas', id, 'comments')),
      ]);
      const refs = vs.docs.map((d) => d.ref).concat(cs.docs.map((d) => d.ref));
      for (let i = 0; i < refs.length; i += 400) {
        const b = writeBatch(cloud.db);
        refs.slice(i, i + 400).forEach((r) => b.delete(r));
        await b.commit();
      }
      const b = writeBatch(cloud.db);
      b.delete(doc(cloud.db, 'ideas', id));
      await b.commit();
      cloud.voteChecked.delete(id);
    } catch (e) {
      cloudMsg('Delete failed: ' + e.message, false);
    }
  }

  async function cloudDeleteComment(ideaId, commentId) {
    try { await cloud.fs.deleteDoc(cloud.fs.doc(cloud.db, 'ideas', ideaId, 'comments', commentId)); }
    catch (e) { cloudMsg('Delete failed: ' + e.message, false); }
  }

  async function cloudComment(ideaId, text) {
    if (!cloud.db || !cloud.uid) return;
    const { addDoc, collection, serverTimestamp } = cloud.fs;
    try {
      await addDoc(collection(cloud.db, 'ideas', ideaId, 'comments'), {
        author: cloudAuthorName(), text, uid: cloud.uid, founder: cloud.isAdmin, createdAt: serverTimestamp(),
      });
    } catch (e) { cloudMsg('Comment failed: ' + e.message, false); }
  }

  async function cloudSetStatus(id, status) {
    try { await cloud.fs.updateDoc(cloud.fs.doc(cloud.db, 'ideas', id), { status }); }
    catch (e) { cloudMsg('Status change failed: ' + e.message, false); }
  }

  async function cloudSeedRoadmap() {
    if (!cloud.isAdmin) return;
    if (boardState.items.length && !confirm('Board already has items. Add the starter roadmap anyway?')) return;
    const { doc, collection, writeBatch, serverTimestamp } = cloud.fs;
    const b = writeBatch(cloud.db);
    SEED_FEATURES.forEach((f) => {
      const ref = doc(collection(cloud.db, 'ideas'));
      b.set(ref, {
        title: f.title, desc: f.desc, category: f.category, status: f.status,
        votes: Math.max(2, Math.ceil((Number(f.votes) || 0) / 10)),
        author: String(f.author || 'Waltteri · WLTR').slice(0, 32), ownerUid: cloud.uid, createdAt: serverTimestamp(),
      });
      (f.comments || []).forEach((c) => {
        b.set(doc(collection(ref, 'comments')), {
          author: String(c.author || 'Guest').slice(0, 32), text: String(c.text).slice(0, 240),
          uid: cloud.uid, founder: Boolean(c.founder), createdAt: serverTimestamp(),
        });
      });
    });
    try { await b.commit(); cloudMsg('Starter ideas added.', true); }
    catch (e) { cloudMsg('Seed failed: ' + e.message, false); }
  }

  async function cloudAdminToggle() {
    if (!cloud.auth) return;
    const { GoogleAuthProvider, signInWithPopup, signOut, signInAnonymously } = cloud.au;
    try {
      if (cloud.isAdmin) { await signOut(cloud.auth); await signInAnonymously(cloud.auth); }
      else await signInWithPopup(cloud.auth, new GoogleAuthProvider());
    } catch (e) { cloudMsg('Sign-in failed: ' + e.message, false); }
  }

  function loadBoardState() {
    if (CLOUD) { boardState.items = []; return; }
    try {
      const raw = JSON.parse(localStorage.getItem(BOARD_KEY) || 'null');
      if (raw && Array.isArray(raw.items)) {
        // Merge any newly added seed items while keeping user items, votes, and comments
        const existingMap = new Map(raw.items.map((it) => [it.id, it]));
        SEED_FEATURES.forEach((seed) => {
          if (!existingMap.has(seed.id)) {
            existingMap.set(seed.id, seed);
          }
        });
        boardState.items = Array.from(existingMap.values());
        boardState.votedIds = Array.isArray(raw.votedIds) ? raw.votedIds : [];
      }
    } catch (_) {}
  }

  function saveBoardState() {
    if (CLOUD) return;
    try {
      localStorage.setItem(BOARD_KEY, JSON.stringify(boardState));
    } catch (_) {}

    // Optional pluggable cloud webhook/REST hook if configured on window.LFT_BOARD_ENDPOINT
    if (typeof window.LFT_BOARD_ENDPOINT === 'string' && window.LFT_BOARD_ENDPOINT) {
      fetch(window.LFT_BOARD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(boardState),
      }).catch(() => {});
    }
  }

  function hasVoted(id) {
    return boardState.votedIds.includes(id);
  }

  function toggleVote(id) {
    if (CLOUD) { cloudVote(id); return; }
    const item = boardState.items.find((x) => x.id === id);
    if (!item) return;
    if (hasVoted(id)) {
      boardState.votedIds = boardState.votedIds.filter((v) => v !== id);
      item.votes = Math.max(0, item.votes - 1);
    } else {
      boardState.votedIds.push(id);
      item.votes += 1;
    }
    saveBoardState();
    renderBoard();
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    const days = Math.floor(diffSec / 86400);
    return days === 1 ? 'yesterday' : `${days}d ago`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str ?? '');
    return div.innerHTML;
  }

  function updateBoardMetrics() {
    const totalIdeas = boardState.items.length;
    const totalVotes = boardState.items.reduce((sum, it) => sum + (it.votes || 0), 0);
    const inProgress = boardState.items.filter((it) => it.status === 'in-progress').length;
    const shipped = boardState.items.filter((it) => it.status === 'shipped').length;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val.toLocaleString('en-US');
    };

    setTxt('stat-total-ideas', totalIdeas);
    setTxt('stat-total-votes', totalVotes);
    setTxt('stat-in-progress', inProgress);
    setTxt('stat-shipped', shipped);
    setTxt('nav-board-count', totalIdeas);
  }

  function renderBoard() {
    updateBoardMetrics();
    const listEl = document.getElementById('feature-list');
    if (!listEl) return;

    const q = uiFilter.search.trim().toLowerCase();

    const filtered = boardState.items
      .filter((it) => {
        if (uiFilter.status !== 'all' && it.status !== uiFilter.status) return false;
        if (uiFilter.category !== 'all' && it.category !== uiFilter.category) return false;
        if (q) {
          const hay = `${it.title} ${it.desc} ${it.category} ${it.author}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (uiFilter.sort === 'newest') return b.createdAt - a.createdAt;
        if (uiFilter.sort === 'comments') return (b.comments?.length || 0) - (a.comments?.length || 0) || b.votes - a.votes;
        return b.votes - a.votes || b.createdAt - a.createdAt;
      });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card empty-board-state">
          <strong>${CLOUD && !cloud.db ? 'Loading the board…' : 'No requests here yet.'}</strong>
          <p>${CLOUD && !cloud.db ? 'Connecting to the live board.' : 'Be the first to suggest something using the form on the left!'}</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = '';

    filtered.forEach((it) => {
      const voted = hasVoted(it.id);
      const st = STATUS_META[it.status] || STATUS_META.review;
      const comments = Array.isArray(it.comments) ? it.comments : [];
      const threadOpen = Boolean(uiFilter.openThreads[it.id]);

      const article = document.createElement('article');
      article.className = 'glass-card feat-card' + (uiFilter.justAddedId === it.id ? ' just-added' : '');

      article.innerHTML = `
        <button type="button" class="upvote-btn ${voted ? 'voted' : ''}" data-upvote="${escapeHtml(it.id)}" aria-pressed="${voted}" aria-label="Upvote ${escapeHtml(it.title)}">
          <span class="upvote-arrow">▲</span>
          <span class="upvote-count">${it.votes}</span>
        </button>

        <div class="feat-body">
          <div class="feat-meta-top">
            <span class="status-pill ${st.cls}">${st.label}</span>
            <span class="cat-badge">${escapeHtml(it.category)}</span>
            ${it.own ? '<span class="yours-badge">Your Idea</span>' : ''}
          </div>
          <h4 class="feat-title">${escapeHtml(it.title)}</h4>
          <p class="feat-desc">${escapeHtml(it.desc)}</p>

          <div class="feat-footer">
            <span>By ${escapeHtml(it.author || 'Anonymous Lifter')} · ${formatRelativeTime(it.createdAt)}</span>
            <div class="feat-actions">
              ${cloud.isAdmin ? `<select class="board-select status-edit" data-status-for="${escapeHtml(it.id)}" aria-label="Change status">${Object.keys(STATUS_META).map((k) => `<option value="${k}"${k === it.status ? ' selected' : ''}>${STATUS_META[k].label}</option>`).join('')}</select>` : ''}
              ${(it.own || cloud.isAdmin) ? `<button type="button" class="delete-own-btn" data-delete="${escapeHtml(it.id)}">Delete</button>` : ''}
              <button type="button" class="comment-toggle-btn" data-thread="${escapeHtml(it.id)}">
                💬 ${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}
              </button>
            </div>
          </div>

          ${threadOpen ? `
            <div class="feat-thread">
              ${comments.map((c) => `
                <div class="thread-comment ${c.founder ? 'founder' : ''}">
                  <div class="comment-head">
                    <span>${escapeHtml(c.author)}</span>
                    ${c.founder ? '<span class="founder-pill">FOUNDER</span>' : ''}
                    ${cloud.isAdmin && c.id ? `<button type="button" class="delete-own-btn" data-del-comment="${escapeHtml(c.id)}" data-del-idea="${escapeHtml(it.id)}">Remove</button>` : ''}
                  </div>
                  <div>${escapeHtml(c.text)}</div>
                </div>
              `).join('')}
              <form class="comment-form" data-comment-form="${escapeHtml(it.id)}">
                <input type="text" maxlength="240" placeholder="Add a quick thought or use-case..." required aria-label="Write a comment" />
                <button type="submit" class="btn-primary btn-sm">Reply</button>
              </form>
            </div>
          ` : ''}
        </div>
      `;

      listEl.appendChild(article);
    });

    uiFilter.justAddedId = null;
  }

  function initFeatureBoard() {
    loadBoardState();
    if (CLOUD) {
      initCloud();
      const lg = document.getElementById('admin-login');
      if (lg) { lg.hidden = false; lg.addEventListener('click', (e) => { e.preventDefault(); cloudAdminToggle(); }); }
    }

    const listEl = document.getElementById('feature-list');
    const form = document.getElementById('feature-form');
    const titleInput = document.getElementById('feat-title');
    const descInput = document.getElementById('feat-desc');
    const authorInput = document.getElementById('feat-author');
    const charCount = document.getElementById('feat-char-count');
    const statusMsg = document.getElementById('composer-status');
    const similarBox = document.getElementById('similar-box');
    const similarList = document.getElementById('similar-list');
    let selectedCat = 'Workout Flow';

    // Category picker in composer
    document.querySelectorAll('#composer-cats .cat-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#composer-cats .cat-pick').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        selectedCat = btn.getAttribute('data-cat') || 'Workout Flow';
      });
    });

    // Character counter
    if (descInput && charCount) {
      descInput.addEventListener('input', () => {
        charCount.textContent = String(descInput.value.length);
      });
    }

    // Live similar-idea detector while typing title
    if (titleInput && similarBox && similarList) {
      titleInput.addEventListener('input', () => {
        const words = titleInput.value
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length >= 3);
        if (words.length === 0) {
          similarBox.setAttribute('hidden', '');
          return;
        }
        const matches = boardState.items
          .filter((it) => {
            const hay = `${it.title} ${it.desc}`.toLowerCase();
            return words.some((w) => hay.includes(w));
          })
          .slice(0, 2);

        if (matches.length === 0) {
          similarBox.setAttribute('hidden', '');
          return;
        }

        similarBox.removeAttribute('hidden');
        similarList.innerHTML = matches
          .map(
            (m) => `
            <div class="similar-item">
              <span>${escapeHtml(m.title)}</span>
              <button type="button" data-similar-vote="${escapeHtml(m.id)}">
                ${hasVoted(m.id) ? '✓' : '▲'} ${m.votes}
              </button>
            </div>
          `
          )
          .join('');
      });

      similarList.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-similar-vote]');
        if (!btn) return;
        const id = btn.getAttribute('data-similar-vote');
        toggleVote(id);
        titleInput.dispatchEvent(new Event('input'));
      });
    }

    // Submit new feature request
    if (form && titleInput && descInput) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = titleInput.value.trim();
        const desc = descInput.value.trim();
        const author = (authorInput?.value || '').trim() || 'Community Lifter';

        if (title.length < 4 || desc.length < 6) {
          if (statusMsg) {
            statusMsg.removeAttribute('hidden');
            statusMsg.style.color = 'var(--danger)';
            statusMsg.textContent = 'Please add a short title and a quick description first.';
          }
          return;
        }

        if (CLOUD) {
          cloudSubmit({ title, desc, author, category: selectedCat }).then((err) => {
            if (err) { cloudMsg(err, false); return; }
            titleInput.value = '';
            descInput.value = '';
            if (charCount) charCount.textContent = '0';
            if (similarBox) similarBox.setAttribute('hidden', '');
            uiFilter.status = 'all'; uiFilter.category = 'all'; uiFilter.search = ''; uiFilter.sort = 'newest';
            const sortSel2 = document.getElementById('board-sort'); if (sortSel2) sortSel2.value = 'newest';
            cloudMsg('✓ Posted to the board for everyone to see!', true);
          });
          return;
        }

        const newId = 'usr_' + Date.now();
        const newItem = {
          id: newId,
          title,
          desc,
          category: selectedCat,
          status: 'review',
          votes: 1,
          author,
          createdAt: Date.now(),
          own: true,
          comments: [],
        };

        boardState.items.unshift(newItem);
        boardState.votedIds.push(newId);
        saveBoardState();

        // Reset composer & show new item immediately
        titleInput.value = '';
        descInput.value = '';
        if (charCount) charCount.textContent = '0';
        if (similarBox) similarBox.setAttribute('hidden', '');

        uiFilter.status = 'all';
        uiFilter.category = 'all';
        uiFilter.search = '';
        uiFilter.sort = 'newest';
        uiFilter.justAddedId = newId;

        const sortSel = document.getElementById('board-sort');
        if (sortSel) sortSel.value = 'newest';
        const catSel = document.getElementById('board-cat-filter');
        if (catSel) catSel.value = 'all';
        const searchIn = document.getElementById('board-search');
        if (searchIn) searchIn.value = '';
        document.querySelectorAll('#status-tabs .status-tab').forEach((t) => {
          t.classList.toggle('active', t.getAttribute('data-status') === 'all');
        });

        renderBoard();

        if (statusMsg) {
          statusMsg.removeAttribute('hidden');
          statusMsg.style.color = 'var(--success)';
          statusMsg.textContent = '✓ Posted to the live board & upvoted!';
          setTimeout(() => statusMsg.setAttribute('hidden', ''), 4000);
        }
      });
    }

    // Delegated clicks inside feed (upvote, toggle comments, delete own, submit comment)
    if (listEl) {
      listEl.addEventListener('click', (e) => {
        const upBtn = e.target.closest('[data-upvote]');
        if (upBtn) {
          toggleVote(upBtn.getAttribute('data-upvote'));
          return;
        }

        const threadBtn = e.target.closest('[data-thread]');
        if (threadBtn) {
          const id = threadBtn.getAttribute('data-thread');
          uiFilter.openThreads[id] = !uiFilter.openThreads[id];
          renderBoard();
          return;
        }

        const dcBtn = e.target.closest('[data-del-comment]');
        if (dcBtn && CLOUD) {
          cloudDeleteComment(dcBtn.getAttribute('data-del-idea'), dcBtn.getAttribute('data-del-comment'));
          return;
        }

        const delBtn = e.target.closest('[data-delete]');
        if (delBtn && CLOUD) {
          const id = delBtn.getAttribute('data-delete');
          if (confirm('Delete this idea together with its votes and comments?')) cloudDeleteIdea(id);
          return;
        }
        if (delBtn) {
          const id = delBtn.getAttribute('data-delete');
          boardState.items = boardState.items.filter((x) => !(x.id === id && x.own));
          boardState.votedIds = boardState.votedIds.filter((v) => v !== id);
          saveBoardState();
          renderBoard();
        }
      });

      listEl.addEventListener('change', (e) => {
        const sel = e.target.closest('[data-status-for]');
        if (sel && CLOUD && cloud.isAdmin) cloudSetStatus(sel.getAttribute('data-status-for'), sel.value);
      });

      listEl.addEventListener('submit', (e) => {
        const cForm = e.target.closest('[data-comment-form]');
        if (!cForm) return;
        e.preventDefault();
        const id = cForm.getAttribute('data-comment-form');
        const input = cForm.querySelector('input');
        const text = (input?.value || '').trim();
        if (!text) return;

        if (CLOUD) { cloudComment(id, text); input.value = ''; return; }
        const item = boardState.items.find((x) => x.id === id);
        if (!item) return;
        if (!Array.isArray(item.comments)) item.comments = [];
        item.comments.push({
          author: (authorInput?.value || '').trim() || 'Community Lifter',
          founder: false,
          text,
        });
        saveBoardState();
        renderBoard();
      });
    }

    // Toolbar filters
    document.querySelectorAll('#status-tabs .status-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#status-tabs .status-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        uiFilter.status = tab.getAttribute('data-status') || 'all';
        renderBoard();
      });
    });

    const searchIn = document.getElementById('board-search');
    if (searchIn) {
      searchIn.addEventListener('input', () => {
        uiFilter.search = searchIn.value;
        renderBoard();
      });
    }

    const catSel = document.getElementById('board-cat-filter');
    if (catSel) {
      catSel.addEventListener('change', () => {
        uiFilter.category = catSel.value;
        renderBoard();
      });
    }

    const sortSel = document.getElementById('board-sort');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        uiFilter.sort = sortSel.value;
        renderBoard();
      });
    }

    renderBoard();
  }

  /* ── 3. SYMMETRIC PLATE MATH (Used in Hero Phone + Plate Bento) ── */
  const PLATES_SPEC = [
    { kg: 25,   color: '#E03535', h: 88, w: 18, label: '25' },
    { kg: 20,   color: '#2563EB', h: 88, w: 16, label: '20' },
    { kg: 15,   color: '#D99B08', h: 78, w: 15, label: '15' },
    { kg: 10,   color: '#16A34A', h: 68, w: 14, label: '10' },
    { kg: 5,    color: '#64748B', h: 54, w: 12, label: '5'  },
    { kg: 2.5,  color: '#334155', h: 46, w: 11, label: '2.5'},
    { kg: 1.25, color: '#94A3B8', h: 38, w: 10, label: '1.25'},
  ];

  function computePlatesPerSide(totalKg, barKg) {
    let rem = Math.max(0, (totalKg - barKg) / 2);
    const out = [];
    for (const p of PLATES_SPEC) {
      while (rem + 0.001 >= p.kg) {
        out.push(p);
        rem -= p.kg;
      }
    }
    return out;
  }

  function initPlateCalculatorBento() {
    let barKg = 20;
    const slider = document.getElementById('plate-slider');
    const targetLbl = document.getElementById('plate-target-label');
    const platesWrap = document.getElementById('barbell-plates');
    const summary = document.getElementById('plate-summary');

    function update() {
      if (!slider || !platesWrap || !summary || !targetLbl) return;
      const total = Math.max(barKg, parseFloat(slider.value) || barKg);
      targetLbl.textContent = `${total} kg`;
      const discs = computePlatesPerSide(total, barKg);

      platesWrap.innerHTML = '';
      discs.forEach((d) => {
        const div = document.createElement('div');
        div.className = 'plate-disc';
        div.style.height = `${d.h}px`;
        div.style.width = `${d.w}px`;
        div.style.background = d.color;
        div.textContent = d.label;
        platesWrap.appendChild(div);
      });

      if (discs.length === 0) {
        summary.textContent = `Empty ${barKg} kg bar — ready to warm up`;
      } else {
        summary.textContent = `Each side (${barKg} kg bar): ` + discs.map((d) => `${d.kg} kg`).join(' + ');
      }
    }

    document.querySelectorAll('[data-bar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-bar]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        barKg = parseFloat(btn.getAttribute('data-bar')) || 20;
        if (slider) {
          slider.min = String(barKg);
          if (parseFloat(slider.value) < barKg) slider.value = String(barKg);
        }
        update();
      });
    });

    if (slider) slider.addEventListener('input', update);
    update();
  }

  /* ── 4. HERO INTERACTIVE PHONE SIMULATOR + PR CONFETTI ── */
  function initPhoneSimulator() {
    // Screen tabs
    document.querySelectorAll('.phone-segmented .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-screen');
        document.querySelectorAll('.phone-segmented .seg-btn').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
        });
        ['focus', 'splits', 'widget'].forEach((id) => {
          const pane = document.getElementById(`pane-${id}`);
          if (pane) {
            if (id === target) {
              pane.removeAttribute('hidden');
              pane.classList.add('active');
            } else {
              pane.setAttribute('hidden', '');
              pane.classList.remove('active');
            }
          }
        });
      });
    });

    let weight = 82.5;
    let reps = 6;
    let setNum = 3;
    let totalVol = 1440;
    let bestE1rm = 99;
    let restTimer = null;
    let restLeft = 90;

    const wEl = document.getElementById('sim-weight');
    const rEl = document.getElementById('sim-reps');
    const platesEl = document.getElementById('sim-plates');
    const e1rmEl = document.getElementById('sim-e1rm');
    const volEl = document.getElementById('sim-vol');
    const setLbl = document.getElementById('sim-set-label');
    const pillsEl = document.getElementById('sim-set-pills');
    const toastEl = document.getElementById('sim-toast');
    const restPill = document.getElementById('phone-rest-pill');

    function calcE1rm(w, r) {
      return Math.round(w * (1 + r / 30));
    }

    function refreshReadout() {
      if (wEl) wEl.textContent = weight % 1 === 0 ? String(weight) : weight.toFixed(1);
      if (rEl) rEl.textContent = String(reps);
      const discs = computePlatesPerSide(weight, 20);
      if (platesEl) {
        platesEl.textContent = discs.length
          ? 'Per side: ' + discs.map((d) => d.kg).join(' + ')
          : 'Empty 20 kg Olympic bar';
      }
      if (e1rmEl) {
        e1rmEl.textContent = `Est. 1RM · ${calcE1rm(weight, reps)} kg`;
      }
    }

    document.getElementById('sim-w-minus')?.addEventListener('click', () => {
      weight = Math.max(20, weight - 2.5);
      refreshReadout();
    });
    document.getElementById('sim-w-plus')?.addEventListener('click', () => {
      weight = Math.min(260, weight + 2.5);
      refreshReadout();
    });
    document.getElementById('sim-r-minus')?.addEventListener('click', () => {
      reps = Math.max(1, reps - 1);
      refreshReadout();
    });
    document.getElementById('sim-r-plus')?.addEventListener('click', () => {
      reps = Math.min(30, reps + 1);
      refreshReadout();
    });

    document.getElementById('sim-log-btn')?.addEventListener('click', () => {
      totalVol += Math.round(weight * reps);
      if (volEl) volEl.textContent = totalVol.toLocaleString('en-US');

      if (pillsEl) {
        const pill = document.createElement('span');
        pill.className = 'set-done-pill';
        pill.textContent = `${setNum} · ${weight} kg × ${reps} ✓`;
        pillsEl.appendChild(pill);
      }

      const currentE1rm = calcE1rm(weight, reps);
      const isPr = currentE1rm > bestE1rm || weight >= 85;
      if (currentE1rm > bestE1rm) bestE1rm = currentE1rm;

      setNum += 1;
      if (setLbl) setLbl.textContent = `Set ${setNum} of ${Math.max(4, setNum)}`;

      if (toastEl) {
        if (isPr) {
          toastEl.className = 'sim-logged-toast pr';
          toastEl.textContent = `🏆 NEW PERSONAL RECORD · ${weight} kg × ${reps}!`;
          firePrConfetti();
        } else {
          toastEl.className = 'sim-logged-toast';
          toastEl.textContent = `Set logged · Rest timer started (90s)`;
        }
      }

      // Live rest timer countdown pill
      clearInterval(restTimer);
      restLeft = 90;
      if (restPill) {
        restPill.classList.add('running');
        restPill.textContent = `${restLeft}s`;
        restTimer = setInterval(() => {
          restLeft -= 1;
          if (restLeft <= 0) {
            clearInterval(restTimer);
            restPill.classList.remove('running');
            restPill.textContent = 'Ready!';
          } else {
            restPill.textContent = `${restLeft}s`;
          }
        }, 1000);
      }
    });

    refreshReadout();
  }

  function firePrConfetti() {
    const canvas = document.getElementById('pr-confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const colors = ['#FFD60A', '#FF453A', '#30D158', '#89CFF0', '#FFB6C1', '#FFFFFF'];
    const pieces = Array.from({ length: 44 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 40,
      y: canvas.height * 0.52,
      vx: (Math.random() - 0.5) * 7.5,
      vy: -4.5 - Math.random() * 6.5,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 7,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - frame / 68);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame += 1;
      if (frame < 68) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  /* ── 5. WALKING & JUMPING KETTLE CANVAS (Port of KettlePainter in kettle_mascot.dart) ── */
  function initWalkingKettle() {
    const canvas = document.getElementById('kettle-canvas');
    const promenade = document.getElementById('kettle-promenade');
    const speechEl = document.getElementById('kettle-speech');
    if (!canvas || !promenade) return;

    const ctx = canvas.getContext('2d');
    const lines = [
      'Leg day? 🦵',
      'Lift with me!',
      'One more set!',
      'Absolute unit 🔥',
      'Hydrate! 💧',
      'No streak shame ♥',
    ];
    let lineIdx = 0;
    let jumpStartMs = -99999;
    let speechTimer = null;

    promenade.addEventListener('click', () => {
      jumpStartMs = performance.now();
      if (speechEl) {
        speechEl.textContent = lines[lineIdx++ % lines.length];
        speechEl.removeAttribute('hidden');
        clearTimeout(speechTimer);
        speechTimer = setTimeout(() => speechEl.setAttribute('hidden', ''), 2100);
      }
    });

    function shadeHex(hex, factor) {
      const [r, g, b] = hexToRgb(hex);
      const mix = (c) =>
        factor >= 0
          ? Math.round(c + (255 - c) * factor)
          : Math.round(c * (1 + factor));
      return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
    }

    function drawKettle(nowMs) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const secs = nowMs / 1000;
      const cycle = 14.0;
      const ph = (secs % cycle) / cycle;
      let pos = 0, walking = true, look = 1;

      const easeSine = (u) => -(Math.cos(Math.PI * u) - 1) / 2;

      if (ph < 0.42) {
        pos = easeSine(ph / 0.42);
        walking = true;
        look = 1;
      } else if (ph < 0.5) {
        pos = 1;
        walking = false;
        look = Math.sin(secs * 3) > 0 ? -0.8 : 0.4;
      } else if (ph < 0.92) {
        pos = 1 - easeSine((ph - 0.5) / 0.42);
        walking = true;
        look = -1;
      } else {
        pos = 0;
        walking = false;
        look = Math.sin(secs * 3) > 0 ? 0.8 : -0.4;
      }

      // Jump physics on tap
      let jumpY = 0, squash = 0;
      const jt = (nowMs - jumpStartMs) / 1000;
      if (jt >= 0 && jt < 0.12) {
        squash = (jt / 0.12) * 0.55;
      } else if (jt >= 0.12 && jt < 0.62) {
        const u = (jt - 0.12) / 0.5;
        jumpY = Math.sin(u * Math.PI) * 20;
        squash = -0.45 * Math.sin(u * Math.PI);
        walking = false;
      } else if (jt >= 0.62 && jt < 0.8) {
        squash = (1 - (jt - 0.62) / 0.18) * 0.4;
      }

      const step = (secs * 2.4) % 1.0;
      const bob = walking ? Math.abs(Math.sin(step * 4 * Math.PI)) * 2.4 : 0;
      const blinkPh = secs % 3.7;
      const blink = blinkPh < 0.14 ? Math.sin((blinkPh / 0.14) * Math.PI) : 0;

      const size = 54;
      const x = 10 + pos * (w - size - 20);
      const y = h - size - 3 - bob - jumpY;

      const bodyHex = appearance.accentHex;
      const outline = shadeHex(bodyHex, -0.52);
      const darkInk = '#23181C';

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(x + size / 2, h - 3, 15 * (1 - jumpY / 55), 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(x, y);
      const s = size / 100;
      ctx.scale(s, s);

      // Feet
      const lift = walking ? Math.sin(step * 2 * Math.PI) * 4.5 : 0;
      const feet = [
        [38, Math.max(0, lift)],
        [62, Math.max(0, -lift)],
      ];
      feet.forEach(([cx, up]) => {
        ctx.fillStyle = outline;
        ctx.beginPath();
        ctx.ellipse(cx, 93 - up, 10.2, 5.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = shadeHex(bodyHex, -0.18);
        ctx.beginPath();
        ctx.ellipse(cx, 93 - up, 8, 4.1, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Squash & stretch around base
      ctx.translate(50, 94);
      ctx.scale(1 + squash * 0.12, 1 - squash * 0.12);
      ctx.translate(-50, -94);

      // Handle
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, 52);
      ctx.bezierCurveTo(25.5, 27, 34, 11, 50, 11);
      ctx.bezierCurveTo(66, 11, 74.5, 27, 70, 52);
      ctx.strokeStyle = outline;
      ctx.lineWidth = 16;
      ctx.stroke();
      ctx.strokeStyle = shadeHex(bodyHex, -0.1);
      ctx.lineWidth = 11;
      ctx.stroke();

      // Bell body
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.ellipse(50, 62, 36.2, 34.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = bodyHex;
      ctx.beginPath();
      ctx.ellipse(50, 62, 33.8, 31.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Specular gloss
      ctx.save();
      ctx.translate(34, 43);
      ctx.rotate(-0.55);
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.2, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rosy cheeks
      ctx.fillStyle = 'rgba(255, 110, 140, 0.45)';
      ctx.beginPath();
      ctx.ellipse(27, 76, 5.6, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(73, 76, 5.6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      const dx = look * 2.2;
      [38.5, 61.5].forEach((cx) => {
        if (blink > 0.75) {
          ctx.strokeStyle = darkInk;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 8, 65);
          ctx.quadraticCurveTo(cx, 68, cx + 8, 65);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(cx, 64.5, 9, 10.2, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = darkInk;
          ctx.beginPath();
          ctx.ellipse(cx + dx, 65.5, 6.1, 6.9, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx + dx - 2.6, 62.6, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Smile / Happy jump mouth
      ctx.strokeStyle = darkInk;
      ctx.fillStyle = darkInk;
      ctx.lineWidth = 3;
      if (squash < -0.22) {
        ctx.beginPath();
        ctx.moveTo(50 + dx - 6.5, 78);
        ctx.quadraticCurveTo(50 + dx, 90, 50 + dx + 6.5, 78);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(45 + dx, 79);
        ctx.quadraticCurveTo(50 + dx, 84, 55 + dx, 79);
        ctx.stroke();
      }

      ctx.restore();
      requestAnimationFrame(drawKettle);
    }

    requestAnimationFrame(drawKettle);
  }

  /* ── 6. FUZZY EXERCISE SEARCH DEMO (Mirrors lib/data/exercise_search.dart) ── */
  const SAMPLE_EXERCISES = [
    { name: 'Barbell Bench Press', muscle: 'Chest', aliases: ['bp', 'bench', 'penkki', 'penkkipunnerrus', 'flat bench'] },
    { name: 'Romanian Deadlift', muscle: 'Hamstrings', aliases: ['rdl', 'suorin jaloin maastaveto', 'sjmv', 'romanian'] },
    { name: 'Overhead Barbell Press', muscle: 'Shoulders', aliases: ['ohp', 'military press', 'pystypunnerrus'] },
    { name: 'Incline Dumbbell Press', muscle: 'Upper Chest', aliases: ['db inc', 'incline db', 'vinopenkki käsipainoilla'] },
    { name: 'Barbell Back Squat', muscle: 'Quads', aliases: ['sq', 'squat', 'kyykky', 'takakyykky'] },
    { name: 'Conventional Deadlift', muscle: 'Back & Glutes', aliases: ['dl', 'deadlift', 'maastaveto', 'mave'] },
    { name: 'Lat Pulldown', muscle: 'Lats', aliases: ['lat pd', 'ylätalja', 'pulldown'] },
    { name: 'Weighted Pull-Up', muscle: 'Lats & Biceps', aliases: ['pullup', 'leuanveto', 'chin'] },
    { name: 'Bulgarian Split Squat', muscle: 'Quads & Glutes', aliases: ['bss', 'bulgarialainen', 'split squat'] },
    { name: 'Cable Lateral Raise', muscle: 'Side Delts', aliases: ['lat raise', 'vipunostot sivulle', 'delts'] },
  ];

  function initFuzzyDemo() {
    const input = document.getElementById('fuzzy-input');
    const results = document.getElementById('fuzzy-results');
    if (!input || !results) return;

    function runSearch() {
      const q = input.value.trim().toLowerCase();
      const ranked = SAMPLE_EXERCISES.filter((ex) => {
        if (!q) return true;
        if (ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q)) return true;
        return ex.aliases.some((a) => a.includes(q) || q.includes(a));
      }).slice(0, 4);

      results.innerHTML = ranked.length
        ? ranked
            .map(
              (ex) => `
              <li>
                <span>${escapeHtml(ex.name)}</span>
                <span class="fuzzy-muscle">${escapeHtml(ex.muscle)}</span>
              </li>
            `
            )
            .join('')
        : `<li><span>Custom exercise: "${escapeHtml(input.value)}"</span><span class="fuzzy-muscle">+ Create</span></li>`;
    }

    input.addEventListener('input', runSearch);
    document.querySelectorAll('.fuzzy-try').forEach((chip) => {
      chip.addEventListener('click', () => {
        input.value = chip.getAttribute('data-q') || '';
        runSearch();
      });
    });

    runSearch();
  }

  /* ── 7. KETTLE WIDGET COLOUR STUDIO & WAITLIST CAPTURE ── */
  function initMascotStudioAndWaitlist() {
    const showcaseImg = document.getElementById('showcase-mascot-img');
    const showcaseName = document.getElementById('showcase-mascot-name');
    const showcaseMood = document.getElementById('showcase-mascot-mood');
    const phoneMascot = document.getElementById('phone-widget-mascot');

    document.querySelectorAll('.mascot-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        document.querySelectorAll('.mascot-swatch').forEach((b) => b.classList.remove('active'));
        sw.classList.add('active');
        const img = sw.getAttribute('data-img');
        const name = sw.getAttribute('data-name');
        const mood = sw.getAttribute('data-mood');
        if (showcaseImg && img) showcaseImg.src = img;
        if (phoneMascot && img) phoneMascot.src = img;
        if (showcaseName && name) showcaseName.textContent = name;
        if (showcaseMood && mood) showcaseMood.textContent = mood;
      });
    });

    // Waitlist capture (Chris Raroque Step 0 / Step 3)
    const wForm = document.getElementById('waitlist-form');
    const wEmail = document.getElementById('waitlist-email');
    const wFeedback = document.getElementById('waitlist-feedback');

    if (wForm && wEmail && wFeedback) {
      wForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = wEmail.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          wFeedback.removeAttribute('hidden');
          wFeedback.style.color = 'var(--danger)';
          wFeedback.textContent = 'Enter a valid email address so we can send your invite.';
          return;
        }
        try {
          const list = JSON.parse(localStorage.getItem('lft_waitlist_v1') || '[]');
          if (!list.includes(email)) list.push(email);
          localStorage.setItem('lft_waitlist_v1', JSON.stringify(list));
        } catch (_) {}

        wEmail.value = '';
        wFeedback.removeAttribute('hidden');
        wFeedback.style.color = 'var(--success)';
        wFeedback.textContent = `✓ You're on the list (${email})! Watch for TestFlight & release notes from Waltteri.`;
      });
    }
  }


  /* ── 8. HERO WOW: tilt, parallax chips, spotlight, rest ring, counters, gallery reveal ── */
  function initHeroWow() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const hero = document.getElementById('hero');
    const showcase = document.getElementById('hero-showcase');
    const phone = document.querySelector('#phone-3d .real-phone');
    const spot = document.getElementById('hero-spotlight');
    const chips = showcase ? showcase.querySelectorAll('.float-chip') : [];

    if (hero && fine && !reduce) {
      let raf = 0, lx = 0, ly = 0;
      hero.addEventListener('pointermove', (e) => {
        lx = e.clientX; ly = e.clientY;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = hero.getBoundingClientRect();
          if (spot) {
            spot.style.setProperty('--sx', `${((lx - r.left) / r.width) * 100}%`);
            spot.style.setProperty('--sy', `${((ly - r.top) / r.height) * 100}%`);
          }
          if (showcase && phone) {
            const sr = showcase.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, (lx - (sr.left + sr.width / 2)) / (sr.width / 2)));
            const ny = Math.max(-1, Math.min(1, (ly - (sr.top + sr.height / 2)) / (sr.height / 2)));
            phone.style.setProperty('--ry', `${nx * 10}deg`);
            phone.style.setProperty('--rx', `${-ny * 8}deg`);
            chips.forEach((c) => { c.style.setProperty('--mx', String(-nx)); c.style.setProperty('--my', String(-ny)); });
          }
        });
      });
      hero.addEventListener('pointerleave', () => {
        if (phone) { phone.style.setProperty('--rx', '0deg'); phone.style.setProperty('--ry', '0deg'); }
        chips.forEach((c) => { c.style.setProperty('--mx', '0'); c.style.setProperty('--my', '0'); });
      });
    }

    // Rest ring countdown 1:30 → 0:00, then loops
    const ring = document.getElementById('hero-rest-ring');
    const timeEl = document.getElementById('hero-rest-time');
    if (ring && timeEl) {
      const C = 97.4, total = 90;
      let left = total;
      const tick = () => {
        const m = Math.floor(left / 60), sec = left % 60;
        timeEl.textContent = left === 0 ? 'Go!' : `${m}:${String(sec).padStart(2, '0')}`;
        ring.style.strokeDashoffset = String(C * (1 - left / total));
        left = left === 0 ? total : left - 1;
      };
      tick();
      if (!reduce) setInterval(tick, 1000);
    }

    // Count-up for trust numbers
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseInt(el.getAttribute('data-count'), 10) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      if (reduce) return;
      const start = performance.now() + 1300, dur = 1400;
      el.textContent = '0' + suffix;
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / dur));
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    // Store gallery reveal + mobile dots
    const shots = document.querySelectorAll('.store-shot');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.15 });
      shots.forEach((s) => io.observe(s));
    } else {
      shots.forEach((s) => s.classList.add('in'));
    }
    const gallery = document.getElementById('store-gallery');
    const dots = document.querySelectorAll('#store-dots i');
    if (gallery && dots.length) {
      gallery.addEventListener('scroll', () => {
        const w = gallery.scrollWidth - gallery.clientWidth;
        const idx = w > 0 ? Math.round((gallery.scrollLeft / w) * (dots.length - 1)) : 0;
        dots.forEach((d, i) => d.classList.toggle('on', i === idx));
      }, { passive: true });
    }
  }

  /* ── BOOTSTRAP ── */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeControls();
    initFeatureBoard();
    initPlateCalculatorBento();
    initPhoneSimulator();
    initWalkingKettle();
    initFuzzyDemo();
    initMascotStudioAndWaitlist();
    initHeroWow();
  });
})();
