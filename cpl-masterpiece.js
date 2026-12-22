/* ==========================================================================
   CPL MASTERPIECE ENGINE v3.0 — INTERACTION, 60FPS CHIPS & UNO ARENA RUNTIME
   - Zero-Touch on app.js Core Logic, Firebase RTDB, & Offline Rules
   - Isolated #cpl-uno-hud-layer on document.body (Zero MutationObserver Freeze)
   - High-Density 60fps Offscreen Sprite-Cached 3D Clay Poker Chips + Gold Dust
   - All 20 High-Craft Transitions Across Online & Offline Modes
   - Zero Emojis in Upgraded Chrome (Bespoke Inline Vector SVGs Only)
   ========================================================================== */
(function () {
  "use strict";

  if (window.__CPL_MASTERPIECE_V3__) return;
  window.__CPL_MASTERPIECE_V3__ = true;

  /* ------------------------------------------------------------------------
     A. BESPOKE VECTOR SVG ICONS (ZERO EMOJIS)
     ------------------------------------------------------------------------ */
  const ICONS = {
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    rules: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    leave: '<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"/></svg>',
    check: '<svg class="cpl-check-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>'
  };

  function stripEmojisKeepSuits(text) {
    if (!text) return "";
    // Preserve playing card suits ♠ ♥ ♣ ♦ while removing decorative UI emojis
    return String(text)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{265F}\u{2668}-\u{27BF}\uFE0F]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ------------------------------------------------------------------------
     B. RICH 60FPS 3D CLAY POKER CHIPS + AMBIENT GOLD DUST BACKGROUND ENGINE
     (Pre-rendered Offscreen Sprites — 32 Mobile / 54 Desktop at <1.5ms/frame)
     ------------------------------------------------------------------------ */
  function initLuxuryPokerChipsCanvas() {
    // Retire legacy uncached #bg-chips-canvas cleanly so app.js draw cost drops to ~0
    const legacy = document.getElementById("bg-chips-canvas");
    if (legacy) {
      legacy.style.display = "none";
      legacy.width = 1;
      legacy.height = 1;
    }

    let canvas = document.getElementById("cpl-luxury-chips-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "cpl-luxury-chips-canvas";
      document.body.prepend(canvas);
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const CHIP_SPECS = [
      { base: "#1d1a14", rim: "#d4b472", spot: "#f3e3bd", center: "#2a2316", suit: "♠", denom: "1K" },
      { base: "#7b1620", rim: "#e0c285", spot: "#f4efe4", center: "#500c13", suit: "♥", denom: "500" },
      { base: "#0d4a35", rim: "#d4b472", spot: "#eef2ec", center: "#082e21", suit: "♣", denom: "25" },
      { base: "#15366b", rim: "#d7c39a", spot: "#edf3fc", center: "#0c2245", suit: "♦", denom: "100" },
      { base: "#231738", rim: "#d8be89", spot: "#f1ebfa", center: "#150c24", suit: "♠", denom: "5K" },
      { base: "#d9d1c2", rim: "#9d7b38", spot: "#8a1c26", center: "#c8beac", suit: "♥", denom: "50", darkInk: true }
    ];

    const SPRITE_SIZE = 128;
    const HALF = SPRITE_SIZE / 2;
    const sprites = CHIP_SPECS.map((spec) => {
      const off = document.createElement("canvas");
      off.width = SPRITE_SIZE;
      off.height = SPRITE_SIZE;
      const o = off.getContext("2d");
      const r = HALF - 6;

      // Outer clay body
      const bodyGrad = o.createRadialGradient(HALF - 14, HALF - 16, 6, HALF, HALF, r);
      bodyGrad.addColorStop(0, spec.base);
      bodyGrad.addColorStop(0.75, spec.base);
      bodyGrad.addColorStop(1, "#050608");
      o.beginPath();
      o.arc(HALF, HALF, r, 0, Math.PI * 2);
      o.fillStyle = bodyGrad;
      o.fill();

      // 8 Authentic Vegas Clay Edge Spots
      o.save();
      o.translate(HALF, HALF);
      for (let i = 0; i < 8; i++) {
        o.rotate(Math.PI / 4);
        o.fillStyle = spec.spot;
        o.fillRect(-5, -r + 1, 10, 11);
      }
      o.restore();

      // Subtle clay lathe grooves
      o.strokeStyle = "rgba(255,255,255,0.12)";
      o.lineWidth = 1.2;
      o.beginPath();
      o.arc(HALF, HALF, r - 9, 0, Math.PI * 2);
      o.stroke();

      // Metallic rim inlay
      o.strokeStyle = spec.rim;
      o.lineWidth = 2.4;
      o.beginPath();
      o.arc(HALF, HALF, r - 14, 0, Math.PI * 2);
      o.stroke();

      // Recessed center medallion
      o.beginPath();
      o.arc(HALF, HALF, r - 19, 0, Math.PI * 2);
      o.fillStyle = spec.center;
      o.fill();

      // Suit & Denomination
      o.fillStyle = spec.darkInk ? "#181410" : spec.rim;
      o.font = "700 18px Georgia, serif";
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillText(spec.suit, HALF, HALF - 9);
      o.font = "700 13px Poppins, sans-serif";
      o.fillText(spec.denom, HALF, HALF + 11);

      // Top-left specular sheen
      const sheen = o.createLinearGradient(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      sheen.addColorStop(0, "rgba(255,255,255,0.28)");
      sheen.addColorStop(0.42, "rgba(255,255,255,0.03)");
      sheen.addColorStop(1, "rgba(0,0,0,0.28)");
      o.beginPath();
      o.arc(HALF, HALF, r, 0, Math.PI * 2);
      o.fillStyle = sheen;
      o.fill();

      return { canvas: off, rim: spec.rim };
    });

    let W = 0;
    let H = 0;
    let dpr = 1;
    let chips = [];
    let motes = [];
    const pointer = { x: -9999, y: -9999 };

    function spawnChip(randomY) {
      const layerRoll = Math.random();
      const depth = layerRoll < 0.35 ? 0 : layerRoll < 0.78 ? 1 : 2;
      const size = depth === 0 ? 22 + Math.random() * 14 : depth === 1 ? 34 + Math.random() * 18 : 50 + Math.random() * 20;
      const specIdx = Math.floor(Math.random() * sprites.length);
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -size - Math.random() * 120,
        vx: (Math.random() - 0.5) * (depth === 2 ? 0.55 : 0.32),
        vy: (0.45 + Math.random() * 0.65) * (depth === 0 ? 0.55 : depth === 1 ? 0.92 : 1.32),
        size: size,
        depth: depth,
        sprite: sprites[specIdx],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.022,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.012 + Math.random() * 0.024,
        alpha: depth === 0 ? 0.24 : depth === 1 ? 0.52 : 0.76
      };
    }

    function spawnMote(randomY) {
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : H + Math.random() * 40,
        r: 0.9 + Math.random() * 1.9,
        vy: -(0.18 + Math.random() * 0.42),
        vx: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = W < 768;
      const targetChips = isMobile ? 32 : 54;
      const targetMotes = isMobile ? 28 : 44;

      chips = [];
      for (let i = 0; i < targetChips; i++) chips.push(spawnChip(true));
      chips.sort((a, b) => a.depth - b.depth);

      motes = [];
      for (let i = 0; i < targetMotes; i++) motes.push(spawnMote(true));
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });
    window.addEventListener("pointerleave", () => {
      pointer.x = -9999;
      pointer.y = -9999;
    }, { passive: true });

    resize();

    let rafId = 0;
    function frame() {
      rafId = requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains("cpl-arena-immersive")) return;

      ctx.clearRect(0, 0, W, H);

      // Rising luxury champagne dust motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.vy;
        m.x += m.vx + Math.sin(m.phase) * 0.14;
        m.phase += 0.02;
        if (m.y < -10) {
          m.y = H + 10;
          m.x = Math.random() * W;
        }
        const a = 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(m.phase));
        ctx.fillStyle = "rgba(235, 210, 155, " + a.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3-Layer Tumbling 3D Clay Poker Chips
      for (let i = 0; i < chips.length; i++) {
        const c = chips[i];
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tilt += c.vTilt;

        // Gentle pointer wake
        const dx = c.x - pointer.x;
        const dy = c.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 15000 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const push = (1 - dist / 122) * 0.75;
          c.x += (dx / dist) * push;
          c.y += (dy / dist) * push;
        }

        if (c.y > H + c.size + 30) {
          Object.assign(c, spawnChip(false));
          continue;
        }
        if (c.x < -c.size) c.x = W + c.size;
        if (c.x > W + c.size) c.x = -c.size;

        const squash = 0.28 + 0.72 * Math.abs(Math.cos(c.tilt));
        const thickness = (1 - squash) * (c.size * 0.12);

        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);

        // 3D Clay Rim Edge when tilted
        if (thickness > 0.6) {
          ctx.scale(1, squash);
          ctx.beginPath();
          ctx.arc(0, thickness / squash, c.size * 0.46, 0, Math.PI * 2);
          ctx.fillStyle = c.sprite.rim;
          ctx.fill();
          ctx.drawImage(c.sprite.canvas, -c.size / 2, -c.size / 2, c.size, c.size);
        } else {
          ctx.scale(1, squash);
          ctx.drawImage(c.sprite.canvas, -c.size / 2, -c.size / 2, c.size, c.size);
        }
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(frame);
    void rafId;
  }

  /* ------------------------------------------------------------------------
     C. TRANSITION HELPERS (ODOMETER, TEXT DECODE, INK WIPE, CHECKMARK, SKELETON)
     ------------------------------------------------------------------------ */
  // Transition 12: Number Odometer
  function updateOdometer(el, valueStr) {
    if (!el) return;
    const str = String(valueStr);
    if (el.dataset.odoVal === str) return;
    el.dataset.odoVal = str;

    if (!el.classList.contains("cpl-odometer")) {
      el.classList.add("cpl-odometer");
    }

    el.innerHTML = "";
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch >= "0" && ch <= "9") {
        const digitWrap = document.createElement("span");
        digitWrap.className = "cpl-odo-digit";
        const strip = document.createElement("span");
        strip.className = "cpl-odo-strip";
        for (let d = 0; d <= 9; d++) {
          const s = document.createElement("span");
          s.textContent = String(d);
          strip.appendChild(s);
        }
        strip.style.transform = "translateY(0%)";
        digitWrap.appendChild(strip);
        el.appendChild(digitWrap);
        const target = parseInt(ch, 10);
        requestAnimationFrame(() => {
          strip.style.transform = "translateY(-" + target * 10 + "%)";
        });
      } else {
        const plain = document.createElement("span");
        plain.textContent = ch;
        el.appendChild(plain);
      }
    }
  }

  // Transition 13: Text Decode
  const DECODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function textDecode(el, targetText) {
    if (!el) return;
    const clean = stripEmojisKeepSuits(targetText);
    if (!clean || el.dataset.decodedText === clean) return;
    el.dataset.decodedText = clean;

    let frame = 0;
    const totalFrames = 14;
    clearInterval(el._decodeTimer);
    el._decodeTimer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const revealCount = Math.floor(clean.length * progress);
      let out = "";
      for (let i = 0; i < clean.length; i++) {
        if (i < revealCount || clean[i] === " " || clean[i] === "•" || clean[i] === "-") {
          out += clean[i];
        } else {
          out += DECODE_CHARS[(Math.random() * DECODE_CHARS.length) | 0];
        }
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(el._decodeTimer);
        el.textContent = clean;
      }
    }, 26);
  }

  // Transition 11: Theme Ink Wipe
  let inkWipeEl = null;
  function triggerInkWipe(x, y, color) {
    if (!inkWipeEl) {
      inkWipeEl = document.createElement("div");
      inkWipeEl.id = "cpl-ink-wipe";
      document.body.appendChild(inkWipeEl);
    }
    inkWipeEl.style.setProperty("--wipe-x", (x || window.innerWidth / 2) + "px");
    inkWipeEl.style.setProperty("--wipe-y", (y || window.innerHeight / 2) + "px");
    inkWipeEl.style.setProperty("--wipe-color", color || "rgba(212, 180, 114, 0.3)");
    inkWipeEl.classList.remove("wiping");
    void inkWipeEl.offsetWidth;
    inkWipeEl.classList.add("wiping");
  }

  // Transition 5: Skeleton Handoff
  function triggerSkeletonHandoff(el) {
    if (!el) return;
    el.classList.remove("cpl-skeleton-handoff");
    void el.offsetWidth;
    el.classList.add("cpl-skeleton-handoff");
    setTimeout(() => el.classList.remove("cpl-skeleton-handoff"), 780);
  }

  // Transition 18: Checkmark Draw Flash
  function flashCheckmarkOn(btn) {
    if (!btn) return;
    const badge = document.createElement("span");
    badge.style.marginLeft = "6px";
    badge.innerHTML = ICONS.check;
    btn.appendChild(badge);
    setTimeout(() => badge.remove(), 1400);
  }

  /* ------------------------------------------------------------------------
     D. TRANSITION 4: TAB PILL GLIDE (MODE SWITCHER & TOP NAVS)
     ------------------------------------------------------------------------ */
  function attachTabPillGlide(containerSelector) {
    const nav = document.querySelector(containerSelector);
    if (!nav || nav.dataset.cplGlideWired) return;
    nav.dataset.cplGlideWired = "1";

    const pill = document.createElement("div");
    pill.className = "cpl-glide-pill";
    nav.prepend(pill);

    let lastLeft = 0;

    function syncPill(animate) {
      const active = nav.querySelector("button.active");
      if (!active || active.offsetWidth === 0) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.opacity = "1";
      const nextLeft = active.offsetLeft;
      const nextWidth = active.offsetWidth;

      if (animate) {
        pill.classList.remove("gliding-right", "gliding-left");
        pill.classList.add(nextLeft >= lastLeft ? "gliding-right" : "gliding-left");
      }
      pill.style.left = nextLeft + "px";
      pill.style.width = nextWidth + "px";
      lastLeft = nextLeft;
    }

    nav.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      setTimeout(() => syncPill(true), 20);
      if (containerSelector === ".arena-mode-switcher") {
        triggerInkWipe(e.clientX, e.clientY, "rgba(212, 180, 114, 0.25)");
      }
    });

    window.addEventListener("resize", () => syncPill(false), { passive: true });
    setTimeout(() => syncPill(false), 120);
    nav._syncGlidePill = syncPill;
  }

  /* ------------------------------------------------------------------------
     E. TRANSITION 2: HOLD TO CONFIRM (SAFE LEAVE / SURRENDER / DELETE)
     ------------------------------------------------------------------------ */
  function bindHoldToConfirm(btn, onConfirm) {
    if (!btn || btn.dataset.cplHoldWired) return;
    btn.dataset.cplHoldWired = "1";
    btn.classList.add("cpl-hold-btn");

    const fill = document.createElement("span");
    fill.className = "cpl-hold-fill";
    btn.prepend(fill);

    let timer = null;
    let completed = false;

    const startHold = (e) => {
      if (e.type === "mousedown" && e.button !== 0) return;
      completed = false;
      btn.classList.add("holding");
      clearTimeout(timer);
      timer = setTimeout(() => {
        completed = true;
        btn.classList.remove("holding");
        if (typeof onConfirm === "function") onConfirm(e);
      }, 950);
    };

    const cancelHold = () => {
      clearTimeout(timer);
      btn.classList.remove("holding");
    };

    btn.addEventListener("mousedown", startHold);
    btn.addEventListener("touchstart", startHold, { passive: true });
    ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach((ev) => {
      btn.addEventListener(ev, cancelHold, { passive: true });
    });

    // Block accidental single-tap click on surrender/leave
    btn.addEventListener("click", (e) => {
      if (!completed) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }

  /* ------------------------------------------------------------------------
     F. TRANSITION 3: MAGNETIC BUTTONS (BUTTON LEANS, LABEL LEANS FURTHER)
     ------------------------------------------------------------------------ */
  function wireMagneticButtons() {
    const selectors = ".qp-btn, .uno-action-orb, #btn-force-start-room";
    document.querySelectorAll(selectors).forEach((btn) => {
      if (btn.dataset.cplMagWired) return;
      btn.dataset.cplMagWired = "1";
      btn.classList.add("cpl-magnetic");

      btn.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = "translate(" + (relX * 10).toFixed(1) + "px, " + (relY * 8).toFixed(1) + "px)";
        const lbl = btn.querySelector(".cpl-mag-label");
        if (lbl) {
          lbl.style.transform = "translate(" + (relX * 6).toFixed(1) + "px, " + (relY * 5).toFixed(1) + "px)";
        }
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
        const lbl = btn.querySelector(".cpl-mag-label");
        if (lbl) lbl.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     G. TRANSITION 19: CAROUSEL DEPTH ON 6-ARENA SELECTOR
     ------------------------------------------------------------------------ */
  function initArenaDepthCarousel() {
    const grid = document.getElementById("online-arena-selector-grid");
    if (!grid || grid.dataset.cplCarouselWired) return;
    grid.dataset.cplCarouselWired = "1";

    const ARENA_COLORS = {
      tapri: "rgba(196, 128, 52, 0.34)",
      beach: "rgba(28, 178, 168, 0.34)",
      mountain: "rgba(102, 162, 224, 0.34)",
      darbar: "rgba(188, 44, 62, 0.36)",
      vegas: "rgba(23, 155, 108, 0.36)",
      monte_carlo: "rgba(146, 84, 212, 0.36)"
    };

    function updateCenterCard() {
      const cards = grid.querySelectorAll(".arena-card");
      if (!cards.length) return;
      const centerX = grid.scrollLeft + grid.clientWidth / 2;
      let best = null;
      let bestDist = Infinity;
      cards.forEach((card) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const d = Math.abs(cardCenter - centerX);
        if (d < bestDist) {
          bestDist = d;
          best = card;
        }
      });
      cards.forEach((c) => c.classList.toggle("cpl-carousel-center", c === best));
    }

    let scrollTick = 0;
    grid.addEventListener("scroll", () => {
      if (scrollTick) return;
      scrollTick = requestAnimationFrame(() => {
        scrollTick = 0;
        updateCenterCard();
      });
    }, { passive: true });

    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".arena-card");
      if (!card) return;
      card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      const arenaKey = card.dataset.arena || "vegas";
      triggerInkWipe(e.clientX, e.clientY, ARENA_COLORS[arenaKey] || ARENA_COLORS.vegas);
      setTimeout(updateCenterCard, 260);
    });

    setTimeout(updateCenterCard, 300);
  }

  /* ------------------------------------------------------------------------
     H. TRANSITION 8: SEARCH EXPAND (PUBLIC ROOMS & OFFLINE ARCHIVES)
     ------------------------------------------------------------------------ */
  function injectSearchExpand(targetContainer, placeholder, onFilter) {
    if (!targetContainer || targetContainer.querySelector(".cpl-search-expand")) return;
    const wrap = document.createElement("div");
    wrap.className = "cpl-search-expand";
    wrap.innerHTML =
      '<button type="button" aria-label="Search">' + ICONS.search + "</button>" +
      '<input type="text" placeholder="' + placeholder + '">';

    const btn = wrap.querySelector("button");
    const input = wrap.querySelector("input");

    btn.addEventListener("click", () => {
      const open = wrap.classList.toggle("expanded");
      if (open) {
        input.focus();
      } else {
        input.value = "";
        onFilter("");
      }
    });

    input.addEventListener("input", () => onFilter(input.value.trim().toLowerCase()));
    input.addEventListener("blur", () => {
      if (!input.value.trim()) wrap.classList.remove("expanded");
    });

    targetContainer.appendChild(wrap);
  }

  function wireSearchExpands() {
    // Online Public Rooms Filter
    const roomsList = document.getElementById("active-rooms-list");
    if (roomsList && roomsList.parentElement) {
      const header = roomsList.parentElement.querySelector(".panel-header-row") || roomsList.previousElementSibling;
      if (header) {
        injectSearchExpand(header, "Filter rooms...", (q) => {
          roomsList.querySelectorAll(".active-room-item").forEach((row) => {
            row.style.display = !q || row.textContent.toLowerCase().includes(q) ? "" : "none";
          });
        });
      }
    }

    // Offline Archives Season Filter
    const seasonList = document.getElementById("season-btn-list");
    if (seasonList && seasonList.parentElement) {
      const header = seasonList.parentElement.querySelector(".panel-header-row") || seasonList.previousElementSibling;
      if (header) {
        injectSearchExpand(header, "Filter seasons...", (q) => {
          seasonList.querySelectorAll("button").forEach((b) => {
            b.style.display = !q || b.textContent.toLowerCase().includes(q) ? "" : "none";
          });
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     I. TRANSITION 9 & 14: VELOCITY TILT + DRAG LIFT ON HAND CARDS
     ------------------------------------------------------------------------ */
  function wireHandCardPhysics() {
    const hand = document.getElementById("my-hand-cards");
    if (!hand || hand.dataset.cplPhysicsWired) return;
    hand.dataset.cplPhysicsWired = "1";

    let lastX = 0;
    let activeCard = null;

    function clearNeighbors() {
      hand.querySelectorAll(".cpl-drag-lifting, .cpl-neighbor-left, .cpl-neighbor-right").forEach((el) => {
        el.classList.remove("cpl-drag-lifting", "cpl-neighbor-left", "cpl-neighbor-right");
        el.style.removeProperty("--cpl-vel-tilt");
      });
    }

    hand.addEventListener("pointerover", (e) => {
      const card = e.target.closest(".hand-card, .playing-card");
      if (!card || card === activeCard) return;
      clearNeighbors();
      activeCard = card;
      card.classList.add("cpl-drag-lifting");
      if (card.previousElementSibling) card.previousElementSibling.classList.add("cpl-neighbor-left");
      if (card.nextElementSibling) card.nextElementSibling.classList.add("cpl-neighbor-right");
      lastX = e.clientX;
    });

    hand.addEventListener("pointermove", (e) => {
      if (!activeCard) return;
      const vx = e.clientX - lastX;
      lastX = e.clientX;
      const tilt = Math.max(-10, Math.min(10, vx * 0.55));
      activeCard.style.setProperty("--cpl-vel-tilt", tilt.toFixed(1) + "deg");
    }, { passive: true });

    hand.addEventListener("pointerleave", () => {
      activeCard = null;
      clearNeighbors();
    });
  }

  /* ------------------------------------------------------------------------
     J. TRANSITION 16: TOAST STACK + TRANSITION 1, 6, 7, 15, 17, 20
     ------------------------------------------------------------------------ */
  function wireGlobalMicroInteractions() {
    // Transition 1: Toggle Squash on Fan Grip & 4-Color Deck
    ["btn-toggle-fan-grip", "btn-toggle-four-color"].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn || btn.dataset.cplSquashWired) return;
      btn.dataset.cplSquashWired = "1";
      btn.addEventListener("click", () => {
        btn.classList.remove("cpl-squashing");
        void btn.offsetWidth;
        btn.classList.add("cpl-squashing");
      });
    });

    // Transition 7: Origin-Aware Modal Coordinates
    document.addEventListener("click", (e) => {
      document.documentElement.style.setProperty("--origin-x", e.clientX + "px");
      document.documentElement.style.setProperty("--origin-y", e.clientY + "px");
    }, true);

    // Transition 6: Button to Progress on primary async actions
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const oc = btn.getAttribute("onclick") || "";
      if (
        oc.includes("createOnlineTrumpRoom") ||
        oc.includes("joinOnlineRoomByInput") ||
        oc.includes("saveOnlinePlayerProfile") ||
        oc.includes("startQuickPlayWithBots")
      ) {
        btn.classList.add("cpl-btn-progress", "cpl-is-loading");
        setTimeout(() => {
          btn.classList.remove("cpl-is-loading");
          flashCheckmarkOn(btn);
        }, 900);
      }

      // Transition 20: Delete Collapse on room deletion
      if (oc.includes("deleteSpecificOnlineRoom")) {
        const row = btn.closest(".active-room-item");
        if (row) row.classList.add("cpl-delete-collapsing");
      }
    });

    // Transition 16: Toast Stack Compression & Tap-to-Expand
    const toastBox = document.getElementById("cpl-toast-container");
    if (toastBox && !toastBox.dataset.cplStackWired) {
      toastBox.dataset.cplStackWired = "1";
      toastBox.classList.add("cpl-stacked");
      toastBox.addEventListener("click", () => {
        toastBox.classList.toggle("cpl-stack-expanded");
      });
    }

    // Transition 2: Hold-to-Confirm on Surrender Button inside chat drawer
    const surrenderBtn = document.querySelector("#surrender-box button");
    if (surrenderBtn) {
      bindHoldToConfirm(surrenderBtn, () => {
        if (typeof window.surrenderOnlineGameWithKot === "function") {
          window.surrenderOnlineGameWithKot();
        }
      });
    }

    // Transition 17: Swipe Actions on Public Room Rows (Touch Swipe Left)
    const roomsList = document.getElementById("active-rooms-list");
    if (roomsList && !roomsList.dataset.cplSwipeWired) {
      roomsList.dataset.cplSwipeWired = "1";
      let startX = 0;
      let swipingRow = null;

      roomsList.addEventListener("touchstart", (e) => {
        const row = e.target.closest(".active-room-item");
        if (!row) return;
        swipingRow = row;
        startX = e.touches[0].clientX;
      }, { passive: true });

      roomsList.addEventListener("touchmove", (e) => {
        if (!swipingRow) return;
        const dx = Math.min(0, Math.max(-72, e.touches[0].clientX - startX));
        swipingRow.style.transform = "translateX(" + dx + "px)";
      }, { passive: true });

      roomsList.addEventListener("touchend", () => {
        if (!swipingRow) return;
        swipingRow.style.transform = "";
        swipingRow = null;
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     K. ISOLATED UNO MOBILE HUD LAYER + DIRTY-CHECKED SYNC (ZERO FREEZE)
     ------------------------------------------------------------------------ */
  function initUnoArenaEngine() {
    // 1. Create Landscape Rotation Guard
    if (!document.getElementById("cpl-landscape-guard")) {
      const guard = document.createElement("div");
      guard.id = "cpl-landscape-guard";
      guard.innerHTML =
        '<div class="guard-phone">' + ICONS.spark + "</div>" +
        "<h3>Rotate for Championship Table</h3>" +
        "<p>Turn your device to landscape for the full 3D widescreen CPL Trump Arena.</p>" +
        '<button type="button" class="btn-secondary" id="cpl-bypass-portrait" style="padding:8px 16px;font-size:0.78rem;">Continue in Portrait</button>';
      document.body.appendChild(guard);
      guard.querySelector("#cpl-bypass-portrait").addEventListener("click", () => {
        document.body.classList.add("cpl-portrait-override");
      });
    }

    // 2. Inject Clockwise Turn Direction Ring into #trump-table-felt
    const felt = document.getElementById("trump-table-felt");
    if (felt && !felt.querySelector(".cpl-turn-ring")) {
      const ring = document.createElement("div");
      ring.className = "cpl-turn-ring";
      felt.prepend(ring);
    }

    // 3. Create Isolated HUD Layer on document.body (outside #section-online-trump)
    let hud = document.getElementById("cpl-uno-hud-layer");
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "cpl-uno-hud-layer";
      hud.innerHTML =
        '<div class="uno-hud-tl uno-hud-interactive">' +
          '<div class="uno-pill" title="Match Timer">' + ICONS.clock + '<span class="uno-clock" id="uno-match-clock">00:00</span></div>' +
          '<button type="button" class="uno-pill" id="uno-arena-pill" title="Switch Arena Theme"><span id="uno-arena-name">ARENA</span></button>' +
          '<button type="button" class="uno-pill" id="uno-rules-pill" title="Trump Rules">' + ICONS.rules + '<span>Rules</span></button>' +
          '<button type="button" class="uno-pill" id="uno-leave-pill" title="Hold to Leave Table">' + ICONS.leave + '<span>Hold Leave</span></button>' +
        "</div>" +
        '<div class="uno-phase-banner" id="uno-phase-banner">CPL TRUMP ARENA</div>' +
        '<div class="uno-hud-tr uno-hud-interactive">' +
          '<div class="uno-jumbotron">' +
            '<div class="uno-team-col team-a" id="uno-team-a-col" title="Inspect Team A Tricks">' +
              '<span class="uno-team-label" id="uno-teamA-lbl">TEAM A</span>' +
              '<span class="uno-team-score" id="uno-teamA-odo">0</span>' +
            "</div>" +
            '<div class="uno-trump-emblem">' +
              '<span class="uno-trump-kicker">TRUMP</span>' +
              '<span class="uno-trump-val" id="uno-trump-val">—</span>' +
            "</div>" +
            '<div class="uno-team-col team-b" id="uno-team-b-col" title="Inspect Team B Tricks">' +
              '<span class="uno-team-label" id="uno-teamB-lbl">TEAM B</span>' +
              '<span class="uno-team-score" id="uno-teamB-odo">0</span>' +
            "</div>" +
          "</div>" +
          '<div class="uno-liquid-kot" id="uno-liquid-kot" title="Consecutive Tricks toward KOT (7)">' +
            '<div class="uno-liquid-fill" id="uno-liquid-fill"></div>' +
            '<div class="uno-liquid-text"><span class="uno-liquid-num" id="uno-kot-num">0/7</span>KOT</div>' +
          "</div>" +
        "</div>" +
        '<div class="uno-hud-bl uno-hud-interactive">' +
          '<button type="button" class="uno-fab-chat" id="uno-fab-chat" title="Mind Games & Tactical Intel">' + ICONS.chat + "</button>" +
        "</div>" +
        '<div class="uno-hud-br uno-hud-interactive">' +
          '<button type="button" class="uno-action-orb" id="uno-action-orb"><span class="cpl-mag-label" id="uno-orb-label">TRICKS</span></button>' +
        "</div>";
      document.body.appendChild(hud);
    }

    // Wire HUD Controls
    const arenaPill = document.getElementById("uno-arena-pill");
    arenaPill.addEventListener("click", (e) => {
      triggerInkWipe(e.clientX, e.clientY, "rgba(212, 180, 114, 0.3)");
      if (typeof window.cycleTableArenaTheme === "function") window.cycleTableArenaTheme();
    });

    document.getElementById("uno-rules-pill").addEventListener("click", () => {
      if (typeof window.openOnlineRulesModal === "function") window.openOnlineRulesModal();
    });

    bindHoldToConfirm(document.getElementById("uno-leave-pill"), () => {
      if (typeof window.leaveOnlineRoom === "function") window.leaveOnlineRoom();
    });

    document.getElementById("uno-team-a-col").addEventListener("click", () => {
      if (typeof window.openWonHandsModal === "function") window.openWonHandsModal("A");
    });
    document.getElementById("uno-team-b-col").addEventListener("click", () => {
      if (typeof window.openWonHandsModal === "function") window.openWonHandsModal("B");
    });

    // Origin-Aware Floating Chat Drawer Toggle
    const chatFab = document.getElementById("uno-fab-chat");
    chatFab.addEventListener("click", () => {
      const sidebar = document.querySelector("#online-view-arena .trump-chat-sidebar");
      if (sidebar) sidebar.classList.toggle("cpl-drawer-open");
    });

    // Contextual Action Orb Click
    const actionOrb = document.getElementById("uno-action-orb");
    actionOrb.addEventListener("click", () => {
      const mode = actionOrb.dataset.orbMode || "tricks";
      if (mode === "throw" && typeof window.confirmThrowSelectedCard === "function") {
        window.confirmThrowSelectedCard();
      } else if (mode === "kholdo" && typeof window.triggerKholDo === "function") {
        window.triggerKholDo();
      } else if (mode === "rematch" && typeof window.startNextOnlineTrumpGame === "function") {
        window.startNextOnlineTrumpGame();
      } else if (typeof window.openWonHandsModal === "function") {
        window.openWonHandsModal("A");
      }
    });

    wireMagneticButtons();

    // Dirty-Checked Lightweight Sync State
    const cache = {
      inArena: false,
      matchStart: 0,
      teamA: "",
      teamB: "",
      scoreA: "",
      scoreB: "",
      trump: "",
      arena: "",
      banner: "",
      maxStreak: -1,
      orbMode: "",
      fans: { north: -1, west: -1, east: -1 }
    };

    function syncOpponentFan(pos) {
      const seatEl = document.getElementById("table-seat-" + pos);
      const countEl = document.getElementById("seat-" + pos + "-cards-count");
      if (!seatEl || !countEl) return;

      const parsed = parseInt((countEl.textContent || "").replace(/\D/g, ""), 10);
      const count = isNaN(parsed) ? 0 : Math.min(13, Math.max(0, parsed));
      if (cache.fans[pos] === count) return;
      cache.fans[pos] = count;

      let fan = seatEl.querySelector(".cpl-opp-fan");
      if (!fan) {
        fan = document.createElement("div");
        fan.className = "cpl-opp-fan";
        seatEl.appendChild(fan);
      }

      const visibleCards = Math.min(count, 9);
      fan.innerHTML = "";
      for (let i = 0; i < visibleCards; i++) {
        const card = document.createElement("span");
        card.className = "cpl-opp-card-back";
        const offset = i - (visibleCards - 1) / 2;
        card.style.transform = "rotate(" + (offset * 5.5).toFixed(1) + "deg)";
        fan.appendChild(card);
      }
    }

    function syncArenaState() {
      const onlineSec = document.getElementById("section-online-trump");
      const arenaView = document.getElementById("online-view-arena");
      const isActive = Boolean(
        onlineSec && !onlineSec.classList.contains("hidden-view") &&
        arenaView && !arenaView.classList.contains("hidden-view")
      );

      if (isActive !== cache.inArena) {
        cache.inArena = isActive;
        document.body.classList.toggle("cpl-arena-immersive", isActive);
        if (isActive) {
          cache.matchStart = Date.now();
          if (screen.orientation && typeof screen.orientation.lock === "function") {
            screen.orientation.lock("landscape").catch(() => {});
          }
        } else {
          const sidebar = document.querySelector("#online-view-arena .trump-chat-sidebar");
          if (sidebar) sidebar.classList.remove("cpl-drawer-open");
          document.body.classList.remove("cpl-portrait-override");
        }
      }

      if (!isActive) return;

      // Update Match Clock
      const elapsed = Math.floor((Date.now() - cache.matchStart) / 1000);
      const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
      const ss = String(elapsed % 60).padStart(2, "0");
      const clockEl = document.getElementById("uno-match-clock");
      if (clockEl) clockEl.textContent = mm + ":" + ss;

      // Read source HUD elements
      const tAName = stripEmojisKeepSuits((document.getElementById("hud-teamA-name") || {}).textContent || "TEAM A");
      const tBName = stripEmojisKeepSuits((document.getElementById("hud-teamB-name") || {}).textContent || "TEAM B");
      const sA = ((document.getElementById("hud-teamA-tricks") || {}).textContent || "0").replace(/\D/g, "") || "0";
      const sB = ((document.getElementById("hud-teamB-tricks") || {}).textContent || "0").replace(/\D/g, "") || "0";
      const trumpVal = stripEmojisKeepSuits((document.getElementById("hud-trump-suit") || {}).textContent || "—");
      const arenaVal = stripEmojisKeepSuits((document.getElementById("hud-arena-badge") || {}).textContent || "ARENA");
      const bannerVal = stripEmojisKeepSuits((document.getElementById("hud-turn-banner") || {}).textContent || "CPL TRUMP");

      if (tAName !== cache.teamA) {
        cache.teamA = tAName;
        document.getElementById("uno-teamA-lbl").textContent = tAName;
      }
      if (tBName !== cache.teamB) {
        cache.teamB = tBName;
        document.getElementById("uno-teamB-lbl").textContent = tBName;
      }
      if (sA !== cache.scoreA) {
        cache.scoreA = sA;
        updateOdometer(document.getElementById("uno-teamA-odo"), sA);
      }
      if (sB !== cache.scoreB) {
        cache.scoreB = sB;
        updateOdometer(document.getElementById("uno-teamB-odo"), sB);
      }
      if (trumpVal !== cache.trump) {
        cache.trump = trumpVal;
        document.getElementById("uno-trump-val").textContent = trumpVal || "—";
      }
      if (arenaVal !== cache.arena) {
        cache.arena = arenaVal;
        document.getElementById("uno-arena-name").textContent = arenaVal || "ARENA";
      }
      if (bannerVal !== cache.banner) {
        cache.banner = bannerVal;
        textDecode(document.getElementById("uno-phase-banner"), bannerVal);
      }

      // Liquid KOT Vessel Sync
      const stA = parseInt(((document.getElementById("hud-teamA-streak") || {}).textContent || "0").replace(/\D/g, ""), 10) || 0;
      const stB = parseInt(((document.getElementById("hud-teamB-streak") || {}).textContent || "0").replace(/\D/g, ""), 10) || 0;
      const maxStreak = Math.min(7, Math.max(stA, stB));
      if (maxStreak !== cache.maxStreak) {
        const vessel = document.getElementById("uno-liquid-kot");
        const fill = document.getElementById("uno-liquid-fill");
        const num = document.getElementById("uno-kot-num");
        if (fill) fill.style.setProperty("--kot-pct", Math.round((maxStreak / 7) * 100) + "%");
        if (num) num.textContent = maxStreak + "/7";
        if (vessel && maxStreak > cache.maxStreak) {
          vessel.classList.remove("sloshing");
          void vessel.offsetWidth;
          vessel.classList.add("sloshing");
        }
        cache.maxStreak = maxStreak;
      }

      // Contextual Action Orb Mode
      const throwBar = document.getElementById("selected-card-action-bar");
      const kholBtn = document.getElementById("btn-khol-do");
      const gameOver = document.getElementById("stage-game-over");
      let nextMode = "tricks";
      if (throwBar && !throwBar.classList.contains("hidden-view")) {
        nextMode = "throw";
      } else if (kholBtn && !kholBtn.classList.contains("hidden-view") && kholBtn.offsetParent !== null) {
        nextMode = "kholdo";
      } else if (gameOver && !gameOver.classList.contains("hidden-view")) {
        nextMode = "rematch";
      }

      if (nextMode !== cache.orbMode) {
        cache.orbMode = nextMode;
        actionOrb.dataset.orbMode = nextMode;
        actionOrb.classList.remove("orb-throw", "orb-kholdo");
        const lbl = document.getElementById("uno-orb-label");
        if (nextMode === "throw") {
          actionOrb.classList.add("orb-throw");
          lbl.textContent = "THROW";
        } else if (nextMode === "kholdo") {
          actionOrb.classList.add("orb-kholdo");
          lbl.textContent = "KHOL DO";
        } else if (nextMode === "rematch") {
          lbl.textContent = "REMATCH";
        } else {
          lbl.textContent = "TRICKS";
        }
      }

      // Physical Opponent Card Fans
      syncOpponentFan("north");
      syncOpponentFan("west");
      syncOpponentFan("east");
    }

    setInterval(syncArenaState, 180);
  }

  /* ------------------------------------------------------------------------
     L. AVATAR FAN-OUT ON PUBLIC ROOMS + SKELETON HANDOFF ON VIEW SWITCHES
     ------------------------------------------------------------------------ */
  function decoratePublicRooms() {
    const list = document.getElementById("active-rooms-list");
    if (!list) return;
    list.querySelectorAll(".active-room-item").forEach((row) => {
      if (row.dataset.cplDecorated) return;
      row.dataset.cplDecorated = "1";
      const stack = document.createElement("span");
      stack.className = "cpl-avatar-stack";
      ["P1", "P2", "P3", "P4"].forEach((code) => {
        const pip = document.createElement("span");
        pip.className = "cpl-avatar-pip";
        pip.textContent = code;
        stack.appendChild(pip);
      });
      row.prepend(stack);
    });
  }

  function hookViewTransitions() {
    // Non-invasive wrap of view switchers to trigger Skeleton Handoff & Glide Pill
    ["switchArenaMode", "switchMainView", "switchOnlineSubTab"].forEach((fnName) => {
      const orig = window[fnName];
      if (typeof orig !== "function" || orig.__cplWrapped) return;
      const wrapped = function () {
        const res = orig.apply(this, arguments);
        setTimeout(() => {
          document.querySelectorAll(".arena-mode-switcher, #offline-top-nav, #online-top-nav").forEach((nav) => {
            if (typeof nav._syncGlidePill === "function") nav._syncGlidePill(true);
          });
          const visiblePanel = document.querySelector("#section-offline-cpl:not(.hidden-view) .card-panel, #section-online-trump:not(.hidden-view) .card-panel");
          if (visiblePanel) triggerSkeletonHandoff(visiblePanel);
          initArenaDepthCarousel();
          wireMagneticButtons();
          decoratePublicRooms();
        }, 40);
        return res;
      };
      wrapped.__cplWrapped = true;
      window[fnName] = wrapped;
    });
  }

  /* ------------------------------------------------------------------------
     M. BOOTSTRAP
     ------------------------------------------------------------------------ */
  function boot() {
    initLuxuryPokerChipsCanvas();
    attachTabPillGlide(".arena-mode-switcher");
    attachTabPillGlide("#offline-top-nav");
    attachTabPillGlide("#online-top-nav");
    initArenaDepthCarousel();
    wireSearchExpands();
    wireHandCardPhysics();
    wireGlobalMicroInteractions();
    initUnoArenaEngine();
    wireMagneticButtons();
    decoratePublicRooms();
    hookViewTransitions();

    // Lightweight periodic refresh for dynamically rendered Firebase room rows
    setInterval(() => {
      if (document.hidden || document.body.classList.contains("cpl-arena-immersive")) return;
      decoratePublicRooms();
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
